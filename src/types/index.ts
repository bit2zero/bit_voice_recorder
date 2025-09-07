export interface Recording {
  id: string
  name: string
  blob: Blob
  duration: number
  timestamp: Date
  size: number
}

export interface RecordingState {
  isRecording: boolean
  isPaused: boolean
  duration: number
  audioLevel?: number
}

export interface AudioSettings {
  sampleRate?: number
  bitRate?: number
  mimeType?: string
}

export type RecordingStatus = 'idle' | 'recording' | 'paused' | 'processing' | 'error'

export interface ErrorContext {
  component?: string
  action?: string
  timestamp?: Date
  [key: string]: unknown
}