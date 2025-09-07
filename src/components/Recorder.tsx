import React from 'react'
import { useRecorder } from '../hooks/useRecorder'
import { errorHandler } from '../errors/errorHandler'
import { useTranslation } from 'react-i18next'; // useTranslationをインポート

export const Recorder: React.FC = () => {
  const { t } = useTranslation(); // useTranslationフックを使用

  const {
    isRecording,
    isPaused,
    duration,
    audioLevel,
    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording
  } = useRecorder()

  const handleStartRecording = async () => {
    try {
      await startRecording()
    } catch (error) {
      errorHandler.handleError(error as Error, { component: 'Recorder', action: 'start' })
    }
  }

  const handleStopRecording = async () => {
    try {
      await stopRecording()
    } catch (error) {
      errorHandler.handleError(error as Error, { component: 'Recorder', action: 'stop' })
    }
  }

  const handlePauseRecording = () => {
    try {
      pauseRecording()
    } catch (error) {
      errorHandler.handleError(error as Error, { component: 'Recorder', action: 'pause' })
    }
  }

  const handleResumeRecording = () => {
    try {
      resumeRecording()
    } catch (error) {
      errorHandler.handleError(error as Error, { component: 'Recorder', action: 'resume' })
    }
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div className="text-center space-y-6">
      <h2 className="text-2xl font-semibold text-white mb-4">{t('recorder.title')}</h2>
      
      {/* Duration Display */}
      <div className="text-4xl font-mono text-white/90 bg-black/20 rounded-lg p-4">
        {formatDuration(duration)}
      </div>

      {/* Audio Level Indicator */}
      {isRecording && audioLevel !== undefined && (
        <div className="w-full max-w-md mx-auto">
          <div className="bg-gray-300 rounded-full h-2" role="progressbar" aria-valuenow={audioLevel} aria-valuemin="0" aria-valuemax="100">
            <div 
              className="bg-green-500 h-2 rounded-full transition-all duration-100"
              style={{ width: `${audioLevel}%` }}
            />
          </div>
        </div>
      )}

      {/* Control Buttons */}
      <div className="flex justify-center space-x-4">
        {!isRecording ? (
          <button
            onClick={handleStartRecording}
            className="bg-red-500 hover:bg-red-600 text-white px-8 py-3 rounded-full text-lg font-semibold transition-colors"
            title={t('recorder.button_record')}
          >
            🎙️ {t('recorder.button_record')}
          </button>
        ) : (
          <>
            {isPaused ? (
              <button
                onClick={handleResumeRecording}
                className="bg-green-500 hover:bg-green-600 text-white px-6 py-3 rounded-full text-lg font-semibold transition-colors"
                title={t('recorder.button_resume')}
              >
                ▶️ {t('recorder.button_resume')}
              </button>
            ) : (
              <button
                onClick={handlePauseRecording}
                className="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-3 rounded-full text-lg font-semibold transition-colors"
                title={t('recorder.button_pause')}
              >
                ⏸️ {t('recorder.button_pause')}
              </button>
            )}
            <button
              onClick={handleStopRecording}
              className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-full text-lg font-semibold transition-colors"
              title={t('recorder.button_stop')}
            >
              ⏹️ {t('recorder.button_stop')}
            </button>
          </>
        )}
      </div>

      {/* Status Indicator */}
      <div className="text-white/70">
        {isRecording ? (
          <span className="flex items-center justify-center space-x-2">
            <span className="animate-pulse w-3 h-3 bg-red-500 rounded-full"></span>
            <span>{isPaused ? t('recorder.status_paused') : t('recorder.status_recording')}</span>
          </span>
        ) : (
          <span>{t('recorder.status_ready')}</span>
        )}
      </div>
    </div>
  )
}