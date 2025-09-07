import { useState, useEffect, useCallback } from 'react'
import { errorHandler } from '../errors/errorHandler'

export type PermissionState = 'unknown' | 'granted' | 'denied' | 'prompt'

export interface PermissionStatus {
  microphone: PermissionState
  isChecking: boolean
  error?: Error
}

export const usePermissions = () => {
  const [permissionStatus, setPermissionStatus] = useState<PermissionStatus>({
    microphone: 'unknown',
    isChecking: false,
    error: undefined
  })

  // Test microphone access without starting recording
  const testMicrophoneAccess = useCallback(async (): Promise<PermissionState> => {
    console.log('testMicrophoneAccess: Attempting to get user media...') // ADD LOG
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { echoCancellation: true, noiseSuppression: true } 
      })
      
      // Got permission, immediately stop the stream
      stream.getTracks().forEach(track => track.stop())
      
      setPermissionStatus(prev => ({
        ...prev,
        microphone: 'granted',
        isChecking: false
      }))
      console.log('testMicrophoneAccess: Granted') // ADD LOG
      return 'granted'
    } catch (error) {
      const err = error as Error
      let state: PermissionState = 'denied'
      console.error('testMicrophoneAccess: Error', err.name, err.message) // ADD LOG
      
      // Determine the specific permission state from error
      if (err.name === 'NotAllowedError') {
        state = 'denied'
      } else if (err.name === 'NotFoundError' || err.name === 'DeviceNotFoundError') {
        // No microphone device found
        errorHandler.handleError(
          errorHandler.createError('AUD-01-002', 'マイクロフォンが見つかりません'), 
          { component: 'usePermissions', originalError: err }
        )
        state = 'denied'
      } else if (err.name === 'NotSupportedError') {
        // Browser doesn't support getUserMedia
        errorHandler.handleError(
          errorHandler.createError('SYS-05-001', 'ブラウザがマイクロフォンをサポートしていません'), 
          { component: 'usePermissions', originalError: err }
        )
        state = 'denied'
      } else {
        // Unknown error
        errorHandler.handleError(err, { component: 'usePermissions', action: 'test' })
        state = 'denied'
      }
      
      setPermissionStatus(prev => ({
        ...prev,
        microphone: state,
        isChecking: false,
        error: err
      }))
      console.log('testMicrophoneAccess: State', state) // ADD LOG
      return state
    }
  }, [])

  // Check current permission status
  const checkPermissions = useCallback(async () => {
    console.log('checkPermissions: Starting check...') // ADD LOG
    setPermissionStatus(prev => ({ ...prev, isChecking: true, error: undefined }))

    try {
      // Check if Permissions API is available
      if ('permissions' in navigator) {
        try {
          const result = await navigator.permissions.query({ name: 'microphone' as PermissionName })
          setPermissionStatus(prev => ({
            ...prev,
            microphone: result.state as PermissionState,
            isChecking: false
          }))

          // Listen for permission changes
          result.addEventListener('change', () => {
            setPermissionStatus(prev => ({
              ...prev,
              microphone: result.state as PermissionState
            }))
          })
          console.log('checkPermissions: Permissions API result', result.state) // ADD LOG
          return result.state as PermissionState
        } catch (error) {
          console.warn('checkPermissions: Permission API query failed:', error)
          // Fallback to testing with getUserMedia
          const fallbackState = await testMicrophoneAccess()
          console.log('checkPermissions: Fallback to testMicrophoneAccess result', fallbackState) // ADD LOG
          return fallbackState
        }
      } else {
        // Permissions API not available, test with getUserMedia
        console.log('checkPermissions: Permissions API not available, falling back to testMicrophoneAccess') // ADD LOG
        const fallbackState = await testMicrophoneAccess()
        console.log('checkPermissions: Fallback to testMicrophoneAccess result', fallbackState) // ADD LOG
        return fallbackState
      }
    }
    catch (error) {
      const err = error as Error
      errorHandler.handleError(err, { component: 'usePermissions', action: 'check' })
      
      setPermissionStatus(prev => ({
        ...prev,
        microphone: 'denied',
        isChecking: false,
        error: err
      }))
      console.error('checkPermissions: Error during check', err.name, err.message) // ADD LOG
      return 'denied' as PermissionState
    }
  }, [testMicrophoneAccess])

  // Request microphone permission explicitly
  const requestMicrophonePermission = useCallback(async (): Promise<PermissionState> => {
    console.log('requestMicrophonePermission: Starting request...') // ADD LOG
    setPermissionStatus(prev => ({ ...prev, isChecking: true, error: undefined }))

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: { 
          echoCancellation: true, 
          noiseSuppression: true,
          autoGainControl: true
        } 
      })
      
      // Permission granted, stop the stream
      stream.getTracks().forEach(track => track.stop())
      
      setPermissionStatus(prev => ({
        ...prev,
        microphone: 'granted',
        isChecking: false
      }))
      console.log('requestMicrophonePermission: Granted') // ADD LOG
      return 'granted'
    } catch (error) {
      const err = error as Error
      console.error('requestMicrophonePermission: Error', err.name, err.message) // ADD LOG
      
      if (err.name === 'NotAllowedError') {
        errorHandler.handleError(
          errorHandler.createError('AUD-01-001', 'マイクロフォンへのアクセスが拒否されました'), 
          { component: 'usePermissions', originalError: err }
        )
        setPermissionStatus(prev => ({
          ...prev,
          microphone: 'denied',
          isChecking: false,
          error: errorHandler.createError('AUD-01-001')
        }))
      } else if (err.name === 'NotFoundError' || err.name === 'DeviceNotFoundError') {
        errorHandler.handleError(
          errorHandler.createError('AUD-01-002', 'マイクロフォンデバイスが見つかりません'), 
          { component: 'usePermissions', originalError: err }
        )
        setPermissionStatus(prev => ({
          ...prev,
          microphone: 'denied',
          isChecking: false,
          error: errorHandler.createError('AUD-01-002')
        }))
      } else {
        errorHandler.handleError(err, { component: 'usePermissions', action: 'request' })
        setPermissionStatus(prev => ({
          ...prev,
          microphone: 'denied',
          isChecking: false,
          error: err
        }))
      }
      
      console.log('requestMicrophonePermission: Denied') // ADD LOG
      return 'denied'
    }
  }, [])

  // Check permissions on mount and request if needed
  useEffect(() => {
    const checkAndRequest = async () => {
      const status = await checkPermissions()
      if (status === 'prompt') {
        // If permission is 'prompt', automatically request it
        await requestMicrophonePermission()
      }
    }

    checkAndRequest()
  }, [checkPermissions, requestMicrophonePermission])

  return {
    ...permissionStatus,
    checkPermissions,
    requestMicrophonePermission,
    testMicrophoneAccess
  }
}