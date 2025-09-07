import React, { useState } from 'react'
import { AppError, errorHandler } from '../errors/errorHandler'
import { getErrorInfo } from '../errors/errorCodes'

interface ErrorDisplayProps {
  error: AppError
  onDismiss?: () => void
  showTechnicalDetails?: boolean
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({
  error,
  onDismiss,
  showTechnicalDetails = false
}) => {
  const [showDetails, setShowDetails] = useState(false)
  const [language, setLanguage] = useState<'en' | 'ja'>('ja')
  
  const errorInfo = getErrorInfo(error.code)
  
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'border-red-500 bg-red-50 text-red-800'
      case 'high':
        return 'border-orange-500 bg-orange-50 text-orange-800'
      case 'medium':
        return 'border-yellow-500 bg-yellow-50 text-yellow-800'
      case 'low':
        return 'border-green-500 bg-green-50 text-green-800'
      default:
        return 'border-gray-500 bg-gray-50 text-gray-800'
    }
  }

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return '🚨'
      case 'high':
        return '⚠️'
      case 'medium':
        return '⚡'
      case 'low':
        return 'ℹ️'
      default:
        return '❓'
    }
  }

  return (
    <div className={`border-l-4 p-4 rounded-r-lg ${getSeverityColor(error.severity)}`}>
      <div className="flex items-start justify-between">
        <div className="flex items-start space-x-3">
          <span className="text-2xl">{getSeverityIcon(error.severity)}</span>
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <h3 className="text-lg font-semibold">
                [{error.code}] {error.category}
              </h3>
              <span className="text-xs px-2 py-1 bg-white rounded-full opacity-75">
                {error.severity.toUpperCase()}
              </span>
            </div>
            
            <p className="text-base mb-3">
              {error.userMessage || error.message}
            </p>

            {errorInfo && (
              <div className="space-y-3">
                <div>
                  <h4 className="font-medium mb-1">
                    {language === 'ja' ? '説明:' : 'Description:'}
                  </h4>
                  <p className="text-sm">
                    {errorInfo.description[language]}
                  </p>
                </div>

                <div>
                  <h4 className="font-medium mb-1">
                    {language === 'ja' ? '主な原因:' : 'Main Causes:'}
                  </h4>
                  <ul className="text-sm list-disc list-inside space-y-1">
                    {errorInfo.causes[language].map((cause, index) => (
                      <li key={index}>{cause}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="font-medium mb-1">
                    {language === 'ja' ? '対処方法:' : 'Solutions:'}
                  </h4>
                  <ol className="text-sm list-decimal list-inside space-y-1">
                    {errorInfo.solutions[language].map((solution, index) => (
                      <li key={index}>{solution}</li>
                    ))}
                  </ol>
                </div>

                {errorInfo.userActions[language].length > 0 && (
                  <div>
                    <h4 className="font-medium mb-1">
                      {language === 'ja' ? '推奨アクション:' : 'Recommended Actions:'}
                    </h4>
                    <ul className="text-sm list-disc list-inside space-y-1">
                      {errorInfo.userActions[language].map((action, index) => (
                        <li key={index}>{action}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {showTechnicalDetails && showDetails && (
              <div className="mt-4 p-3 bg-white bg-opacity-50 rounded border">
                <h4 className="font-medium mb-2">Technical Details:</h4>
                <div className="text-xs space-y-1">
                  <p><strong>Timestamp:</strong> {error.timestamp.toISOString()}</p>
                  {error.technicalDetails && (
                    <p><strong>Details:</strong> {error.technicalDetails}</p>
                  )}
                  {error.context && (
                    <div>
                      <strong>Context:</strong>
                      <pre className="mt-1 text-xs bg-gray-100 p-2 rounded overflow-x-auto">
                        {JSON.stringify(error.context, null, 2)}
                      </pre>
                    </div>
                  )}
                  {error.stack && (
                    <div>
                      <strong>Stack Trace:</strong>
                      <pre className="mt-1 text-xs bg-gray-100 p-2 rounded overflow-x-auto">
                        {error.stack}
                      </pre>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-start space-x-2">
          <button
            onClick={() => setLanguage(language === 'ja' ? 'en' : 'ja')}
            className="text-xs px-2 py-1 bg-white rounded hover:bg-gray-100"
            title={language === 'ja' ? 'Switch to English' : '日本語に切り替え'}
          >
            {language === 'ja' ? 'EN' : 'JA'}
          </button>
          
          {showTechnicalDetails && (
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="text-xs px-2 py-1 bg-white rounded hover:bg-gray-100"
            >
              {showDetails ? '詳細を隠す' : '詳細を表示'}
            </button>
          )}
          
          {onDismiss && (
            <button
              onClick={onDismiss}
              className="text-lg hover:bg-white hover:bg-opacity-50 rounded px-1"
              title="閉じる / Close"
            >
              ✕
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

interface ErrorListProps {
  errors?: AppError[]
  maxErrors?: number
  showTechnicalDetails?: boolean
}

export const ErrorList: React.FC<ErrorListProps> = ({
  errors,
  maxErrors = 5,
  showTechnicalDetails = false
}) => {
  const [dismissedErrors, setDismissedErrors] = useState<Set<string>>(new Set())
  const displayErrors = errors || errorHandler.getErrorLog()
  
  const visibleErrors = displayErrors
    .filter(error => !dismissedErrors.has(error.code + error.timestamp.getTime()))
    .slice(-maxErrors)

  const handleDismiss = (error: AppError) => {
    const errorKey = error.code + error.timestamp.getTime()
    setDismissedErrors(prev => new Set(prev).add(errorKey))
  }

  if (visibleErrors.length === 0) {
    return null
  }

  return (
    <div className="space-y-3">
      {visibleErrors.map((error, index) => (
        <ErrorDisplay
          key={error.code + error.timestamp.getTime() + index}
          error={error}
          onDismiss={() => handleDismiss(error)}
          showTechnicalDetails={showTechnicalDetails}
        />
      ))}
    </div>
  )
}

export const ErrorBoundaryDisplay: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [errors, setErrors] = useState<AppError[]>([])

  React.useEffect(() => {
    const handleError = (error: AppError) => {
      setErrors(prev => [...prev.slice(-4), error])
    }

    errorHandler.addErrorListener(handleError)
    
    return () => {
      errorHandler.removeErrorListener(handleError)
    }
  }, [])

  return (
    <div>
      {errors.length > 0 && (
        <div className="mb-4">
          <ErrorList 
            errors={errors} 
            maxErrors={3}
            showTechnicalDetails={process.env.NODE_ENV === 'development'}
          />
        </div>
      )}
      {children}
    </div>
  )
}