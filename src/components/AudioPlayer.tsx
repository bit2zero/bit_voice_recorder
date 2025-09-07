import React, { useState, useRef, useEffect } from 'react'
import { Recording } from '../types'
import { errorHandler } from '../errors/errorHandler'

interface AudioPlayerProps {
  recording: Recording
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({ recording }) => {
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(recording.duration)
  const [volume, setVolume] = useState(1)
  const [playbackRate, setPlaybackRate] = useState(1)
  const [isLoading, setIsLoading] = useState(false)
  
  const audioRef = useRef<HTMLAudioElement>(null)
  const progressRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return

    const url = URL.createObjectURL(recording.blob)
    audio.src = url

    const handleLoadedMetadata = () => {
      setDuration(audio.duration)
      setIsLoading(false)
    }

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime)
    }

    const handleEnded = () => {
      setIsPlaying(false)
      setCurrentTime(0)
    }

    const handleError = () => {
      const error = new Error('Audio playback error')
      errorHandler.handleError(error, { 
        component: 'AudioPlayer', 
        action: 'playback',
        recordingId: recording.id 
      })
      setIsLoading(false)
    }

    audio.addEventListener('loadedmetadata', handleLoadedMetadata)
    audio.addEventListener('timeupdate', handleTimeUpdate)
    audio.addEventListener('ended', handleEnded)
    audio.addEventListener('error', handleError)

    return () => {
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata)
      audio.removeEventListener('timeupdate', handleTimeUpdate)
      audio.removeEventListener('ended', handleEnded)
      audio.removeEventListener('error', handleError)
      URL.revokeObjectURL(url)
    }
  }, [recording.blob, recording.id])

  const handlePlayPause = async () => {
    const audio = audioRef.current
    if (!audio) return

    try {
      if (isPlaying) {
        audio.pause()
        setIsPlaying(false)
      } else {
        setIsLoading(true)
        await audio.play()
        setIsPlaying(true)
        setIsLoading(false)
      }
    } catch (error) {
      errorHandler.handleError(error as Error, { 
        component: 'AudioPlayer', 
        action: 'play',
        recordingId: recording.id 
      })
      setIsLoading(false)
    }
  }

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current
    if (!audio) return

    const newTime = parseFloat(e.target.value)
    audio.currentTime = newTime
    setCurrentTime(newTime)
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(e.target.value)
    const audio = audioRef.current
    
    if (audio) {
      audio.volume = newVolume
    }
    setVolume(newVolume)
  }

  const handlePlaybackRateChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRate = parseFloat(e.target.value)
    const audio = audioRef.current
    
    if (audio) {
      audio.playbackRate = newRate
    }
    setPlaybackRate(newRate)
  }

  const formatTime = (seconds: number) => {
    if (!isFinite(seconds)) return '0:00'
    
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const handleSkip = (seconds: number) => {
    const audio = audioRef.current
    if (!audio) return

    const newTime = Math.max(0, Math.min(audio.duration, audio.currentTime + seconds))
    audio.currentTime = newTime
    setCurrentTime(newTime)
  }

  return (
    <div className="bg-white/5 rounded-lg p-4 mt-3">
      <audio ref={audioRef} preload="metadata" />
      
      {/* Main Controls */}
      <div className="flex items-center space-x-4 mb-3">
        <button
          onClick={() => handleSkip(-10)}
          className="text-white/70 hover:text-white p-1"
          title="Skip back 10s"
          disabled={isLoading}
        >
          ⏪
        </button>
        
        <button
          onClick={handlePlayPause}
          disabled={isLoading}
          title={isPlaying ? 'Pause' : 'Play'}
          className="bg-white/20 hover:bg-white/30 text-white p-3 rounded-full transition-colors disabled:opacity-50"
        >
          {isLoading ? '⏳' : isPlaying ? '⏸️' : '▶️'}
        </button>
        
        <button
          onClick={() => handleSkip(10)}
          className="text-white/70 hover:text-white p-1"
          title="Skip forward 10s"
          disabled={isLoading}
        >
          ⏩
        </button>

        {/* Time Display */}
        <div className="text-white/70 text-sm font-mono">
          {formatTime(currentTime)} / {formatTime(duration)}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-3">
        <input
          ref={progressRef}
          type="range"
          min="0"
          max={duration}
          value={currentTime}
          onChange={handleProgressChange}
          className="w-full h-2 bg-white/20 rounded-lg appearance-none cursor-pointer slider"
          disabled={!duration || isLoading}
          aria-label="Seek"
        />
      </div>

      {/* Additional Controls */}
      <div className="flex items-center justify-between">
        {/* Volume Control */}
        <div className="flex items-center space-x-2">
          <span className="text-white/70 text-sm">🔊</span>
          <input
            type="range"
            min="0"
            max="1"
            step="0.1"
            value={volume}
            onChange={handleVolumeChange}
            className="w-16 h-2 bg-white/20 rounded-lg appearance-none cursor-pointer slider"
            aria-label="Volume"
          />
        </div>

        {/* Playback Speed */}
        <div className="flex items-center space-x-2">
          <span className="text-white/70 text-sm">Speed:</span>
          <select
            value={playbackRate}
            onChange={handlePlaybackRateChange}
            className="bg-white/20 text-white text-sm px-2 py-1 rounded border-0 focus:outline-none focus:ring-2 focus:ring-white/50"
          >
            <option value="0.5">0.5x</option>
            <option value="0.75">0.75x</option>
            <option value="1">1x</option>
            <option value="1.25">1.25x</option>
            <option value="1.5">1.5x</option>
            <option value="2">2x</option>
          </select>
        </div>
      </div>

      <style>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: white;
          cursor: pointer;
          box-shadow: 0 0 2px 0 rgba(0, 0, 0, 0.2);
        }

        .slider::-moz-range-thumb {
          height: 16px;
          width: 16px;
          border-radius: 50%;
          background: white;
          cursor: pointer;
          border: none;
          box-shadow: 0 0 2px 0 rgba(0, 0, 0, 0.2);
        }
      `}</style>
    </div>
  )
}