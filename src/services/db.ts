import { Recording } from '../types'
import { errorHandler } from '../errors/errorHandler'

const DB_NAME = 'BitVoiceRecorderDB'
const DB_VERSION = 1
const RECORDINGS_STORE = 'recordings'

let dbInstance: IDBDatabase | null = null

export const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    if (dbInstance) {
      resolve(dbInstance)
      return
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => {
      const error = new Error('Failed to open database')
      errorHandler.handleError(error, { component: 'db', action: 'init' })
      reject(error)
    }

    request.onsuccess = () => {
      dbInstance = request.result
      resolve(dbInstance)
    }

    request.onupgradeneeded = () => {
      const db = request.result
      
      if (!db.objectStoreNames.contains(RECORDINGS_STORE)) {
        const recordingsStore = db.createObjectStore(RECORDINGS_STORE, { 
          keyPath: 'id', 
          autoIncrement: true 
        })
        recordingsStore.createIndex('timestamp', 'timestamp', { unique: false })
        recordingsStore.createIndex('name', 'name', { unique: false })
      }
    }
  })
}

export const saveRecording = async (recording: Omit<Recording, 'id'>): Promise<Recording> => {
  const db = await initDB()
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([RECORDINGS_STORE], 'readwrite')
    const store = transaction.objectStore(RECORDINGS_STORE)
    
    const request = store.add(recording)
    
    request.onsuccess = () => {
      const savedRecording: Recording = {
        ...recording,
        id: request.result.toString()
      }
      resolve(savedRecording)
    }
    
    request.onerror = () => {
      const error = new Error('Failed to save recording')
      errorHandler.handleError(error, { 
        component: 'db', 
        action: 'save',
        recordingName: recording.name 
      })
      reject(error)
    }
  })
}

export const getAllRecordings = async (): Promise<Recording[]> => {
  const db = await initDB()
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([RECORDINGS_STORE], 'readonly')
    const store = transaction.objectStore(RECORDINGS_STORE)
    const index = store.index('timestamp')
    
    const request = index.getAll()
    
    request.onsuccess = () => {
      const recordings = request.result.map(rec => ({
        ...rec,
        id: rec.id.toString(),
        timestamp: new Date(rec.timestamp)
      }))
      
      // Sort by timestamp, newest first
      recordings.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      resolve(recordings)
    }
    
    request.onerror = () => {
      const error = new Error('Failed to load recordings')
      errorHandler.handleError(error, { component: 'db', action: 'load' })
      reject(error)
    }
  })
}

export const getRecording = async (id: string): Promise<Recording | null> => {
  const db = await initDB()
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([RECORDINGS_STORE], 'readonly')
    const store = transaction.objectStore(RECORDINGS_STORE)
    
    const request = store.get(parseInt(id))
    
    request.onsuccess = () => {
      if (request.result) {
        const recording: Recording = {
          ...request.result,
          id: request.result.id.toString(),
          timestamp: new Date(request.result.timestamp)
        }
        resolve(recording)
      } else {
        resolve(null)
      }
    }
    
    request.onerror = () => {
      const error = new Error('Failed to get recording')
      errorHandler.handleError(error, { component: 'db', action: 'get', recordingId: id })
      reject(error)
    }
  })
}

export const deleteRecording = async (id: string): Promise<void> => {
  const db = await initDB()
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([RECORDINGS_STORE], 'readwrite')
    const store = transaction.objectStore(RECORDINGS_STORE)
    
    const request = store.delete(parseInt(id))
    
    request.onsuccess = () => {
      resolve()
    }
    
    request.onerror = () => {
      const error = new Error('Failed to delete recording')
      errorHandler.handleError(error, { component: 'db', action: 'delete', recordingId: id })
      reject(error)
    }
  })
}

export const updateRecording = async (id: string, updates: Partial<Omit<Recording, 'id'>>): Promise<Recording | null> => {
  const db = await initDB()
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([RECORDINGS_STORE], 'readwrite')
    const store = transaction.objectStore(RECORDINGS_STORE)
    
    const getRequest = store.get(parseInt(id))
    
    getRequest.onsuccess = () => {
      if (!getRequest.result) {
        resolve(null)
        return
      }
      
      const updatedRecording = {
        ...getRequest.result,
        ...updates
      }
      
      const putRequest = store.put(updatedRecording)
      
      putRequest.onsuccess = () => {
        resolve({
          ...updatedRecording,
          id: updatedRecording.id.toString(),
          timestamp: new Date(updatedRecording.timestamp)
        })
      }
      
      putRequest.onerror = () => {
        const error = new Error('Failed to update recording')
        errorHandler.handleError(error, { component: 'db', action: 'update', recordingId: id })
        reject(error)
      }
    }
    
    getRequest.onerror = () => {
      const error = new Error('Failed to find recording for update')
      errorHandler.handleError(error, { component: 'db', action: 'update', recordingId: id })
      reject(error)
    }
  })
}

export const clearAllRecordings = async (): Promise<void> => {
  const db = await initDB()
  
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([RECORDINGS_STORE], 'readwrite')
    const store = transaction.objectStore(RECORDINGS_STORE)
    
    const request = store.clear()
    
    request.onsuccess = () => {
      resolve()
    }
    
    request.onerror = () => {
      const error = new Error('Failed to clear recordings')
      errorHandler.handleError(error, { component: 'db', action: 'clear' })
      reject(error)
    }
  })
}