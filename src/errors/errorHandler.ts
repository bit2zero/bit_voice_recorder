import { getErrorInfo } from './errorCodes'
import i18n from '../i18n'; // i18nをインポート

export interface AppError extends Error {
  code: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  category: string
  userMessage?: string
  technicalDetails?: string
  timestamp: Date
  context?: Record<string, unknown>
}

export class BitVoiceError extends Error implements AppError {
  public code: string
  public severity: 'low' | 'medium' | 'high' | 'critical'
  public category: string
  public userMessage?: string
  public technicalDetails?: string
  public timestamp: Date
  public context?: Record<string, unknown>

  constructor(
    code: string,
    message?: string,
    context?: Record<string, unknown>,
    originalError?: Error
  ) {
    const errorInfo = getErrorInfo(code)
    
    if (!errorInfo) {
      // Fallback for unknown error codes
      super(message || i18n.t('error_messages.unknown_error')) // i18nを使用
      this.code = 'SYS-05-999'
      this.severity = 'medium'
      this.category = 'System'
    } else {
      super(message || i18n.t(`error_messages.${code.toLowerCase().replace(/-/g, '_')}`)) // i18nを使用
      this.code = code
      this.severity = errorInfo.severity
      this.category = errorInfo.category
      this.userMessage = i18n.t(`error_messages.${code.toLowerCase().replace(/-/g, '_')}`) // i18nを使用
    }

    this.timestamp = new Date()
    this.context = context
    this.technicalDetails = originalError?.message || message

    // Maintain proper prototype chain for instanceof checks
    Object.setPrototypeOf(this, BitVoiceError.prototype)
  }
}

// Error Handler Service
export class ErrorHandlerService {
  private static instance: ErrorHandlerService
  private errorLog: AppError[] = []
  private errorListeners: Array<(error: AppError) => void> = []

  private constructor() {}

  public static getInstance(): ErrorHandlerService {
    if (!ErrorHandlerService.instance) {
      ErrorHandlerService.instance = new ErrorHandlerService()
    }
    return ErrorHandlerService.instance
  }

  // Handle and log errors
  public handleError(error: Error | AppError, context?: Record<string, unknown>): AppError {
    let appError: AppError

    if (error instanceof BitVoiceError) {
      appError = error
      if (context) {
        appError.context = { ...appError.context, ...context }
      }
    } else {
      // Convert regular Error to AppError
      appError = this.categorizeError(error, context)
    }

    // Log error
    this.logError(appError)

    // Notify listeners
    this.notifyListeners(appError)

    // Console log for development
    this.consoleLogError(appError)

    return appError
  }

  // Create error from code
  public createError(
    code: string, 
    customMessage?: string, 
    context?: Record<string, unknown>
  ): BitVoiceError {
    const message = customMessage || i18n.t(`error_messages.${code.toLowerCase().replace(/-/g, '_')}`);
    return new BitVoiceError(code, message, context);
  }

  // Categorize unknown errors
  private categorizeError(error: Error, context?: Record<string, unknown>): AppError {
    let code = 'SYS-05-999' // Default unknown error

    // Analyze error message and stack to categorize
    const errorMessage = error.message.toLowerCase()
    const stack = error.stack?.toLowerCase() || ''

    if (errorMessage.includes('permission') || errorMessage.includes('denied')) {
      code = 'PERM-03-001'
    } else if (errorMessage.includes('microphone') || errorMessage.includes('audio') || 
               errorMessage.includes('mediarecorder') || errorMessage.includes('getusermedia')) {
      code = 'AUD-01-003'
    } else if (errorMessage.includes('database') || errorMessage.includes('indexeddb') ||
               errorMessage.includes('storage') || stack.includes('db.ts')) {
      code = 'DB-02-001'
    } else if (errorMessage.includes('quota') || errorMessage.includes('storage limit')) {
      code = 'STOR-07-001'
    } else if (errorMessage.includes('network') || errorMessage.includes('fetch')) {
      code = 'NET-04-001'
    }

    return new BitVoiceError(code, error.message, context, error)
  }

  // Log error to internal storage
  private logError(error: AppError): void {
    this.errorLog.push(error)
    
    // Keep only last 50 errors to prevent memory issues
    if (this.errorLog.length > 50) {
      this.errorLog = this.errorLog.slice(-50)
    }
  }

  // Console logging for development
  private consoleLogError(error: AppError): void {
    const style = this.getConsoleStyle(error.severity)
    
    console.group(`%c[${error.code}] ${error.category}`, style)
    console.error('Message:', error.message)
    console.error('User Message:', error.userMessage)
    console.error('Severity:', error.severity)
    console.error('Timestamp:', error.timestamp)
    if (error.context) {
      console.error('Context:', error.context)
    }
    if (error.technicalDetails) {
      console.error('Technical Details:', error.technicalDetails)
    }
    if (error.stack) {
      console.error('Stack:', error.stack)
    }
    console.groupEnd()
  }

  // Get console style based on severity
  private getConsoleStyle(severity: string): string {
    switch (severity) {
      case 'critical':
        return 'color: white; background-color: #d32f2f; font-weight: bold; padding: 2px 5px;'
      case 'high':
        return 'color: white; background-color: #f57c00; font-weight: bold; padding: 2px 5px;'
      case 'medium':
        return 'color: black; background-color: #ffc107; font-weight: bold; padding: 2px 5px;'
      case 'low':
        return 'color: black; background-color: #4caf50; font-weight: bold; padding: 2px 5px;'
      default:
        return 'color: black; background-color: #9e9e9e; font-weight: bold; padding: 2px 5px;'
    }
  }

  // Add error listener
  public addErrorListener(listener: (error: AppError) => void): void {
    this.errorListeners.push(listener)
  }

  // Remove error listener
  public removeErrorListener(listener: (error: AppError) => void): void {
    const index = this.errorListeners.indexOf(listener)
    if (index > -1) {
      this.errorListeners.splice(index, 1)
    }
  }

  // Notify all listeners
  private notifyListeners(error: AppError): void {
    this.errorListeners.forEach(listener => {
      try {
        listener(error)
      } catch (e) {
        console.error('Error in error listener:', e)
      }
    })
  }

  // Get error log
  public getErrorLog(): AppError[] {
    return [...this.errorLog]
  }

  // Clear error log
  public clearErrorLog(): void {
    this.errorLog = []
  }

  // Export error log as JSON
  public exportErrorLog(): string {
    return JSON.stringify(this.errorLog.map(error => ({
      code: error.code,
      message: error.message,
      userMessage: error.userMessage,
      severity: error.severity,
      category: error.category,
      timestamp: error.timestamp,
      context: error.context,
      technicalDetails: error.technicalDetails
    })), null, 2)
  }
}

// Global error handler instance
export const errorHandler = ErrorHandlerService.getInstance()

// Utility functions for common error scenarios
export const createMicrophoneError = (originalError?: Error) => 
  errorHandler.createError('AUD-01-001', undefined, { originalError })

export const createRecordingError = (originalError?: Error) => 
  errorHandler.createError('AUD-01-003', undefined, { originalError })

export const createDatabaseError = (operation: string, originalError?: Error) => 
  errorHandler.createError('DB-02-001', undefined, { operation, originalError })

export const createPermissionError = (permission: string, originalError?: Error) => 
  errorHandler.createError('PERM-03-001', undefined, { permission, originalError })

export const createStorageError = (originalError?: Error) => 
  errorHandler.createError('STOR-07-001', undefined, { originalError })

// Global error boundary for unhandled errors
export const setupGlobalErrorHandling = () => {
  // Handle unhandled errors
  window.addEventListener('error', (event) => {
    errorHandler.handleError(event.error || new Error(event.message), {
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno
    })
  })

  // Handle unhandled promise rejections
  window.addEventListener('unhandledrejection', (event) => {
    const error = event.reason instanceof Error ? event.reason : new Error(String(event.reason))
    errorHandler.handleError(error, { type: 'unhandledPromiseRejection' })
    
    // Prevent browser's default unhandled rejection behavior
    event.preventDefault()
  })
}