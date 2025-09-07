import React, { useEffect } from 'react'
import { ErrorBoundaryDisplay } from './components/ErrorDisplay'
import { Recorder } from './components/Recorder'
import { RecordingList } from './components/RecordingList'
import { PermissionPrompt } from './components/PermissionPrompt'
import { usePermissions } from './hooks/usePermissions'
import { setupGlobalErrorHandling } from './errors/errorHandler'
import './i18n'; // i18n設定をインポート
import { useTranslation } from 'react-i18next'; // useTranslationをインポート

// Setup global error handling
setupGlobalErrorHandling()

function App() {
  const { t, i18n } = useTranslation(); // useTranslationフックを使用

  const { 
    microphone, 
    isChecking, 
    error, 
    requestMicrophonePermission 
  } = usePermissions()

  // アプリケーション起動時にパーミッションを自動的にリクエスト
  useEffect(() => {
    if (microphone === 'unknown' || microphone === 'prompt') {
      requestMicrophonePermission()
    }
  }, [microphone, requestMicrophonePermission])

  const handleRequestPermission = async () => {
    await requestMicrophonePermission()
  }

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
  };

  return (
    <ErrorBoundaryDisplay>
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900">
        <div className="container mx-auto px-4 py-8">
          <header className="text-center mb-8 relative"> {/* relativeを追加 */}
            <h1 className="text-4xl font-bold text-white mb-2">{t('app_name')}</h1>
            <p className="text-white/80 text-lg">
              {t('app_tagline')}
            </p>
            {/* 言語切り替えUI */}
            <div className="absolute top-0 right-0 mt-4 mr-4">
              <select
                onChange={(e) => changeLanguage(e.target.value)}
                value={i18n.language}
                className="bg-white/20 text-white rounded-md px-2 py-1 text-sm"
              >
                <option value="en" className="bg-gray-700 text-white">English</option>
                <option value="ja" className="bg-gray-700 text-white">日本語</option>
              </select>
            </div>
          </header>

          <main className="max-w-4xl mx-auto space-y-8">
            {microphone !== 'granted' ? (
              <PermissionPrompt
                permissionState={microphone}
                isChecking={isChecking}
                onRequestPermission={handleRequestPermission}
                error={error}
              />
            ) : (
              <>
                <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 shadow-xl">
                  <Recorder />
                </div>

                <div className="bg-white/10 backdrop-blur-lg rounded-xl p-6 shadow-xl">
                  <RecordingList />
                </div>
              </>
            )}
          </main>
        </div>
      </div>
    </ErrorBoundaryDisplay>
  )
}

export default App