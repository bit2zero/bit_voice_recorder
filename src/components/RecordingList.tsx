import React, { useState, useEffect } from 'react'
import { Recording } from '../types'
import { getAllRecordings, deleteRecording, updateRecording } from '../services/db'
import { AudioPlayer } from './AudioPlayer'
import { errorHandler } from '../errors/errorHandler'
import { useTranslation } from 'react-i18next'; // useTranslationをインポート

export const RecordingList: React.FC = () => {
  const { t } = useTranslation(); // useTranslationフックを使用

  const [recordings, setRecordings] = useState<Recording[]>([])
  const [loading, setLoading] = useState(true)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  const loadRecordings = async () => {
    try {
      setLoading(true)
      const loadedRecordings = await getAllRecordings()
      setRecordings(loadedRecordings)
    } catch (error) {
      errorHandler.handleError(error as Error, { component: 'RecordingList', action: 'load' })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRecordings();

    const handleRecordingSaved = () => loadRecordings();
    window.addEventListener('recording-saved', handleRecordingSaved);

    return () => {
      window.removeEventListener('recording-saved', handleRecordingSaved);
    };
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm(t('recording_list.confirm_delete'))) {
      return
    }

    try {
      await deleteRecording(id)
      setRecordings(recordings.filter(r => r.id !== id))
    } catch (error) {
      errorHandler.handleError(error as Error, { 
        component: 'RecordingList', 
        action: 'delete',
        recordingId: id 
      })
    }
  }

  const handleStartEdit = (recording: Recording) => {
    setEditingId(recording.id)
    setEditName(recording.name)
  }

  const handleSaveEdit = async (id: string) => {
    try {
      const updatedRecording = await updateRecording(id, { name: editName })
      if (updatedRecording) {
        setRecordings(recordings.map(r => 
          r.id === id ? updatedRecording : r
        ))
      }
      setEditingId(null)
      setEditName('')
    } catch (error) {
      errorHandler.handleError(error as Error, { 
        component: 'RecordingList', 
        action: 'update',
        recordingId: id 
      })
    }
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditName('')
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const downloadRecording = (recording: Recording) => {
    const url = URL.createObjectURL(recording.blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${recording.name}.webm`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (loading) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto"></div>
        <p className="text-white/70 mt-4">{t('recording_list.loading')}</p>
      </div>
    )
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold text-white mb-6">{t('recording_list.title')}</h2>
      
      {recordings.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-white/70 text-lg">{t('recording_list.no_recordings_yet')}</p>
          <p className="text-white/50 text-sm mt-2">{t('recording_list.start_recording_prompt')}</p>
        </div>
      ) : (
        <div className="space-y-4">
          {recordings.map((recording) => (
            <div key={recording.id} className="bg-white/10 rounded-lg p-4 backdrop-blur-sm" data-testid={`recording-item-${recording.id}`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex-1">
                  {editingId === recording.id ? (
                    <div className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="bg-white/20 text-white px-3 py-1 rounded border-0 focus:outline-none focus:ring-2 focus:ring-white/50"
                        autoFocus
                        placeholder={t('recording_list.edit_name_placeholder')}
                      />
                      <button
                        onClick={() => handleSaveEdit(recording.id)}
                        className="text-green-400 hover:text-green-300"
                        title={t('recording_list.button_save')}
                      >
                        ✓
                      </button>
                      <button
                        onClick={handleCancelEdit}
                        className="text-red-400 hover:text-red-300"
                        title={t('recording_list.button_cancel')}
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2">
                      <h3 className="text-white font-medium">{recording.name}</h3>
                      <button
                        onClick={() => handleStartEdit(recording)}
                        className="text-white/50 hover:text-white/80 text-sm"
                        title={t('recording_list.button_edit_name')}
                      >
                        ✏️
                      </button>
                    </div>
                  )}
                  <div className="flex items-center space-x-4 text-white/60 text-sm mt-1">
                    <span>{formatDuration(recording.duration)}</span>
                    <span>{formatFileSize(recording.size)}</span>
                    <span>{recording.timestamp.toLocaleString()}</span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => downloadRecording(recording)}
                    className="text-white/70 hover:text-white p-2 rounded-full hover:bg-white/10"
                    title={t('recording_list.button_download')}
                  >
                    📥
                  </button>
                  <button
                    onClick={() => handleDelete(recording.id)}
                    className="text-red-400 hover:text-red-300 p-2 rounded-full hover:bg-white/10"
                    title={t('recording_list.button_delete')}
                  >
                    🗑️
                  </button>
                </div>
              </div>
              
              <AudioPlayer recording={recording} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}