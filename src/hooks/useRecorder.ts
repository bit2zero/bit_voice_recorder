import { useState, useRef, useCallback, useEffect } from 'react'
import { RecordingState, Recording } from '../types'
import { saveRecording } from '../services/db'
import { errorHandler } from '../errors/errorHandler'
import { usePermissions } from './usePermissions'

export const useRecorder = () => {
  const [recordingState, setRecordingState] = useState<RecordingState>({
    isRecording: false,
    isPaused: false,
    duration: 0,
    audioLevel: 0
  })

  const { microphone: microphonePermission } = usePermissions()
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const durationIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const durationRef = useRef(0)
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const animationFrameRef = useRef<number | null>(null)

  const updateDuration = useCallback(() => {
    setRecordingState(prev => {
      durationRef.current = prev.duration + 1;
      return {
        ...prev,
        duration: prev.duration + 1
      }
    });
  }, [])

  const updateAudioLevel = useCallback(() => {
    if (analyserRef.current) {
      const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount)
      analyserRef.current.getByteFrequencyData(dataArray)
      
      const average = dataArray.length > 0 ? dataArray.reduce((a, b) => a + b) / dataArray.length : 0;
      const level = (average / 255) * 100
      
      setRecordingState(prev => ({
        ...prev,
        audioLevel: level
      }))
    }
    
    if (recordingState.isRecording && !recordingState.isPaused) {
      animationFrameRef.current = requestAnimationFrame(updateAudioLevel)
    }
  }, [recordingState.isRecording, recordingState.isPaused])

  const startRecording = useCallback(async () => {
    try {
      // Check if microphone permission is available
      if (microphonePermission !== 'granted') {
        throw errorHandler.createError('AUD-01-001', 'マイクロフォンへのアクセスが許可されていません。')
      }
      
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw errorHandler.createError('SYS-05-001', 'お使いのブラウザは音声録音をサポートしていません')
      }

      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      })

      streamRef.current = stream
      chunksRef.current = []

      // Setup audio context for level monitoring
      audioContextRef.current = new AudioContext()
      const source = audioContextRef.current.createMediaStreamSource(stream)
      analyserRef.current = audioContextRef.current.createAnalyser()
      analyserRef.current.fftSize = 256
      source.connect(analyserRef.current)

      durationRef.current = 0;
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      })

      mediaRecorderRef.current = mediaRecorder

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data)
        }
      }

      mediaRecorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        const recording: Omit<Recording, 'id'> = {
          name: `Recording ${new Date().toLocaleString()}`,
          blob,
          duration: durationRef.current,
          timestamp: new Date(),
          size: blob.size
        }

        try {
          await saveRecording(recording);
          window.dispatchEvent(new CustomEvent('recording-saved'));
        } catch (error) {
          errorHandler.handleError(error as Error, { component: 'useRecorder', action: 'save' })
        }

        // Cleanup
        if (streamRef.current) {
          streamRef.current.getTracks().forEach(track => track.stop())
          streamRef.current = null
        }
        if (audioContextRef.current) {
          audioContextRef.current.close()
          audioContextRef.current = null
        }
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current)
          animationFrameRef.current = null
        }
      }

      mediaRecorder.start(100) // Record in 100ms chunks

      setRecordingState({
        isRecording: true,
        isPaused: false,
        duration: 0,
        audioLevel: 0
      })

      // Start duration timer
      durationIntervalRef.current = setInterval(updateDuration, 1000)
      
      // Start audio level monitoring
      updateAudioLevel()

    } catch (error) {
      errorHandler.handleError(error as Error, { component: 'useRecorder', action: 'start' })
      throw error
    }
  }, [microphonePermission, updateDuration, updateAudioLevel])

  const stopRecording = useCallback(async () => {
    if (mediaRecorderRef.current && recordingState.isRecording) {
      mediaRecorderRef.current.stop()
      
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current)
        durationIntervalRef.current = null
      }

      setRecordingState({
        isRecording: false,
        isPaused: false,
        duration: 0,
        audioLevel: 0
      })
    }
  }, [recordingState.isRecording])

  const pauseRecording = useCallback(() => {
    if (mediaRecorderRef.current && recordingState.isRecording && !recordingState.isPaused) {
      mediaRecorderRef.current.pause()
      
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current)
        durationIntervalRef.current = null
      }

      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
        animationFrameRef.current = null
      }

      setRecordingState(prev => ({ ...prev, isPaused: true }))
    }
  }, [recordingState.isRecording, recordingState.isPaused])

  const resumeRecording = useCallback(() => {
    if (mediaRecorderRef.current && recordingState.isRecording && recordingState.isPaused) {
      mediaRecorderRef.current.resume()
      
      durationIntervalRef.current = setInterval(updateDuration, 1000)
      updateAudioLevel()

      setRecordingState(prev => ({ ...prev, isPaused: false }))
    }
  }, [recordingState.isRecording, recordingState.isPaused, updateDuration, updateAudioLevel])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current)
      }
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current)
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
      }
      if (audioContextRef.current) {
        audioContextRef.current.close()
      }
    }
  }, [])

  return {
    ...recordingState,
    startRecording,
    stopRecording,
    pauseRecording,
    resumeRecording
  }
}