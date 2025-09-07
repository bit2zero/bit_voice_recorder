import React from 'react'
import { PermissionState } from '../hooks/usePermissions'
import { useTranslation } from 'react-i18next'; // useTranslationをインポート

interface PermissionPromptProps {
  permissionState: PermissionState
  isChecking: boolean
  onRequestPermission: () => Promise<void>
  error?: Error
}

export const PermissionPrompt: React.FC<PermissionPromptProps> = ({
  permissionState,
  isChecking,
  onRequestPermission,
  error
}) => {
  const { t } = useTranslation(); // useTranslationフックを使用

  if (permissionState === 'granted') {
    return null
  }

  const getIcon = () => {
    switch (permissionState) {
      case 'denied':
        return '🚫'
      case 'unknown':
      case 'prompt':
        return '🎙️'
      default:
        return '❓'
    }
  }

  const getTitle = () => {
    switch (permissionState) {
      case 'denied':
        return t('permission_prompt.title_required')
      case 'unknown':
      case 'prompt':
        return t('permission_prompt.title_allow')
      default:
        return t('permission_prompt.title_checking')
    }
  }

  const getMessage = () => {
    if (error) {
      return (
        <div className="text-red-200 text-sm">
          <p className="mb-2">⚠️ {t('permission_prompt.error_occurred')}</p>
          <p className="font-mono text-xs bg-red-900/30 p-2 rounded">
            {error.message}
          </p>
        </div>
      )
    }

    switch (permissionState) {
      case 'denied':
        return (
          <div className="text-yellow-200 space-y-2">
            <p>{t('permission_prompt.message_denied')}</p>
            <div className="text-sm space-y-1">
              <p><strong>{t('permission_prompt.steps')}</strong></p>
              <ol className="list-decimal list-inside space-y-1 ml-2">
                <li>{t('permission_prompt.step1_browser_icon')}</li>
                <li>{t('permission_prompt.step2_select_allow')}</li>
                <li>{t('permission_prompt.step3_reload_retry')}</li>
              </ol>
            </div>
          </div>
        )
      case 'unknown':
      case 'prompt':
        return (
          <div className="text-blue-200 space-y-2">
            <p>{t('permission_prompt.message_prompt')}</p>
            <p className="text-sm">{t('permission_prompt.message_click_button')}</p>
          </div>
        )
      default:
        return <p className="text-gray-200">{t('permission_prompt.title_checking')}</p>
    }
  }

  const getButtonText = () => {
    if (isChecking) return t('permission_prompt.button_checking')
    switch (permissionState) {
      case 'denied':
        return t('permission_prompt.button_check_settings')
      case 'unknown':
      case 'prompt':
        return t('permission_prompt.button_allow_microphone')
      default:
        return t('permission_prompt.button_retry')
    }
  }

  const shouldShowButton = () => {
    return permissionState !== 'granted' && !isChecking
  }

  const handleButtonClick = () => {
    if (permissionState === 'denied') {
      // For denied state, show instructions to manually enable
      alert(
        `${t('permission_prompt.message_denied')}\n\n` +
        `1. ${t('permission_prompt.step1_browser_icon')}\n` +
        `2. ${t('permission_prompt.step2_select_allow')}\n` +
        `3. ${t('permission_prompt.step3_reload_retry')}\n\n` +
        `${t('permission_prompt.or_browser_settings')}` // 新しいキーを追加
      )
    } else {
      onRequestPermission()
    }
  }

  return (
    <div className="bg-white/10 backdrop-blur-lg rounded-xl p-8 text-center max-w-2xl mx-auto">
      <div className="text-6xl mb-4">{getIcon()}</div>
      
      <h2 className="text-2xl font-semibold text-white mb-4">
        {getTitle()}
      </h2>
      
      <div className="mb-6">
        {getMessage()}
      </div>

      {shouldShowButton() && (
        <button
          onClick={handleButtonClick}
          disabled={isChecking}
          className={`px-8 py-3 rounded-full text-lg font-semibold transition-colors
            ${permissionState === 'denied' 
              ? 'bg-yellow-500 hover:bg-yellow-600 text-yellow-900' 
              : 'bg-blue-500 hover:bg-blue-600 text-white'
            }
            disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {getButtonText()}
        </button>
      )}

      {isChecking && (
        <div className="flex items-center justify-center mt-4">
          <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
          <span className="text-white/70">{t('permission_prompt.button_checking')}</span>
        </div>
      )}

      {/* Help Section */}
      <div className="mt-8 p-4 bg-white/5 rounded-lg text-left">
        <h3 className="text-lg font-medium text-white mb-3">🔧 {t('permission_prompt.troubleshooting_title')}</h3>
        <div className="text-sm text-white/80 space-y-2">
          <p><strong>{t('permission_prompt.browser_chrome')}</strong> {t('permission_prompt.instruction_chrome')}</p>
          <p><strong>{t('permission_prompt.browser_firefox')}</strong> {t('permission_prompt.instruction_firefox')}</p>
          <p><strong>{t('permission_prompt.browser_safari')}</strong> {t('permission_prompt.instruction_safari')}</p>
          <p><strong>{t('permission_prompt.browser_edge')}</strong> {t('permission_prompt.instruction_edge')}</p>
        </div>
      </div>
    </div>
  )
}
