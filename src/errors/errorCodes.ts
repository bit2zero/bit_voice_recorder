// Bit Voice Recorder - Error Code Definitions
// エラーコード体系: [カテゴリ][サブカテゴリ][連番]
// カテゴリ: 01=Audio, 02=Database, 03=Permission, 04=Network, 05=System, 06=UI, 07=Storage, 08=Platform

export interface ErrorInfo {
  code: string
  severity: 'low' | 'medium' | 'high' | 'critical'
  category: string
  message: {
    en: string
    ja: string
  }
  description: {
    en: string
    ja: string
  }
  causes: {
    en: string[]
    ja: string[]
  }
  solutions: {
    en: string[]
    ja: string[]
  }
  userActions: {
    en: string[]
    ja: string[]
  }
  techDetails?: {
    en: string
    ja: string
  }
}

export const ERROR_CODES: Record<string, ErrorInfo> = {
  // Audio Related Errors (01xx)
  'AUD-01-001': {
    code: 'AUD-01-001',
    severity: 'high',
    category: 'Audio Recording',
    message: {
      en: 'Microphone access denied',
      ja: 'マイクへのアクセスが拒否されました'
    },
    description: {
      en: 'The browser has blocked microphone access for this application',
      ja: 'ブラウザがこのアプリケーションのマイクアクセスをブロックしています'
    },
    causes: {
      en: [
        'User clicked "Block" on permission dialog',
        'Browser security settings prevent microphone access',
        'Site is not served over HTTPS (required for microphone)',
        'Privacy software blocking microphone access'
      ],
      ja: [
        'ユーザーが権限ダイアログで「ブロック」をクリックした',
        'ブラウザのセキュリティ設定でマイクアクセスが禁止されている',
        'サイトがHTTPS経由で提供されていない（マイクに必要）',
        'プライバシーソフトウェアがマイクアクセスをブロックしている'
      ]
    },
    solutions: {
      en: [
        'Click the microphone icon in browser address bar and allow access',
        'Check browser settings under Privacy & Security > Permissions',
        'Ensure site is accessed via HTTPS',
        'Temporarily disable privacy/security software'
      ],
      ja: [
        'ブラウザのアドレスバーにあるマイクアイコンをクリックしてアクセスを許可',
        'ブラウザ設定の「プライバシーとセキュリティ」>「権限」を確認',
        'サイトがHTTPS経由でアクセスされていることを確認',
        'プライバシー/セキュリティソフトウェアを一時的に無効にする'
      ]
    },
    userActions: {
      en: [
        'Refresh the page and allow microphone access',
        'Check browser microphone permissions',
        'Try using a different browser'
      ],
      ja: [
        'ページを更新してマイクアクセスを許可してください',
        'ブラウザのマイク権限を確認してください',
        '別のブラウザを試してみてください'
      ]
    }
  },

  'AUD-01-002': {
    code: 'AUD-01-002',
    severity: 'high',
    category: 'Audio Recording',
    message: {
      en: 'Microphone not available',
      ja: 'マイクが利用できません'
    },
    description: {
      en: 'No microphone device detected or microphone is in use by another application',
      ja: 'マイクデバイスが検出されないか、別のアプリケーションが使用中です'
    },
    causes: {
      en: [
        'No microphone connected to the device',
        'Microphone is being used by another application',
        'Microphone driver issues',
        'Hardware malfunction'
      ],
      ja: [
        'デバイスにマイクが接続されていない',
        '別のアプリケーションがマイクを使用している',
        'マイクドライバーの問題',
        'ハードウェアの故障'
      ]
    },
    solutions: {
      en: [
        'Connect a microphone to your device',
        'Close other applications using microphone',
        'Update microphone drivers',
        'Restart your device'
      ],
      ja: [
        'デバイスにマイクを接続してください',
        'マイクを使用している他のアプリケーションを閉じてください',
        'マイクドライバーを更新してください',
        'デバイスを再起動してください'
      ]
    },
    userActions: {
      en: [
        'Check microphone connection',
        'Close video conferencing apps',
        'Test microphone in system settings'
      ],
      ja: [
        'マイクの接続を確認してください',
        'ビデオ会議アプリを閉じてください',
        'システム設定でマイクをテストしてください'
      ]
    }
  },

  'AUD-01-003': {
    code: 'AUD-01-003',
    severity: 'medium',
    category: 'Audio Recording',
    message: {
      en: 'Recording failed to start',
      ja: '録音の開始に失敗しました'
    },
    description: {
      en: 'MediaRecorder could not initialize or start recording',
      ja: 'MediaRecorderの初期化または録音開始ができませんでした'
    },
    causes: {
      en: [
        'Browser does not support MediaRecorder API',
        'Unsupported audio format',
        'Insufficient system resources',
        'Audio context initialization failed'
      ],
      ja: [
        'ブラウザがMediaRecorder APIをサポートしていない',
        'サポートされていない音声フォーマット',
        'システムリソース不足',
        'AudioContextの初期化に失敗'
      ]
    },
    solutions: {
      en: [
        'Use a modern browser (Chrome 47+, Firefox 25+)',
        'Free up system memory',
        'Restart the browser',
        'Try a different audio format'
      ],
      ja: [
        'モダンなブラウザを使用（Chrome 47+、Firefox 25+）',
        'システムメモリを解放',
        'ブラウザを再起動',
        '別の音声フォーマットを試す'
      ]
    },
    userActions: {
      en: [
        'Update your browser',
        'Close unused browser tabs',
        'Restart the application'
      ],
      ja: [
        'ブラウザを更新してください',
        '使用していないブラウザタブを閉じてください',
        'アプリケーションを再起動してください'
      ]
    }
  },

  'AUD-01-004': {
    code: 'AUD-01-004',
    severity: 'medium',
    category: 'Audio Recording',
    message: {
      en: 'Recording interrupted',
      ja: '録音が中断されました'
    },
    description: {
      en: 'Audio recording stopped unexpectedly during recording session',
      ja: '録音セッション中に音声録音が予期せず停止しました'
    },
    causes: {
      en: [
        'Microphone was disconnected',
        'Another application took control of microphone',
        'System went into sleep mode',
        'Browser tab became inactive'
      ],
      ja: [
        'マイクが切断された',
        '別のアプリケーションがマイクを制御した',
        'システムがスリープモードになった',
        'ブラウザタブが非アクティブになった'
      ]
    },
    solutions: {
      en: [
        'Keep the recording tab active',
        'Prevent system sleep during recording',
        'Ensure stable microphone connection',
        'Close competing applications'
      ],
      ja: [
        '録音タブをアクティブに保つ',
        '録音中はシステムスリープを無効にする',
        'マイク接続の安定性を確保する',
        '競合するアプリケーションを閉じる'
      ]
    },
    userActions: {
      en: [
        'Start recording again',
        'Keep browser tab focused during recording',
        'Check microphone connection'
      ],
      ja: [
        '録音を再開してください',
        '録音中はブラウザタブにフォーカスを当ててください',
        'マイクの接続を確認してください'
      ]
    }
  },

  // Database Related Errors (02xx)
  'DB-02-001': {
    code: 'DB-02-001',
    severity: 'high',
    category: 'Database',
    message: {
      en: 'Database initialization failed',
      ja: 'データベースの初期化に失敗しました'
    },
    description: {
      en: 'IndexedDB could not be opened or initialized properly',
      ja: 'IndexedDBを開くか初期化することができませんでした'
    },
    causes: {
      en: [
        'Browser does not support IndexedDB',
        'Private browsing mode enabled',
        'Storage quota exceeded',
        'Database corruption'
      ],
      ja: [
        'ブラウザがIndexedDBをサポートしていない',
        'プライベートブラウジングモードが有効',
        'ストレージ容量制限を超過',
        'データベースの破損'
      ]
    },
    solutions: {
      en: [
        'Use a modern browser with IndexedDB support',
        'Disable private browsing mode',
        'Clear browser storage',
        'Reset application data'
      ],
      ja: [
        'IndexedDBをサポートするモダンなブラウザを使用',
        'プライベートブラウジングモードを無効にする',
        'ブラウザストレージをクリア',
        'アプリケーションデータをリセット'
      ]
    },
    userActions: {
      en: [
        'Try using regular browsing mode',
        'Clear browser data for this site',
        'Update your browser'
      ],
      ja: [
        '通常のブラウジングモードを使用してください',
        'このサイトのブラウザデータをクリアしてください',
        'ブラウザを更新してください'
      ]
    }
  },

  'DB-02-002': {
    code: 'DB-02-002',
    severity: 'medium',
    category: 'Database',
    message: {
      en: 'Failed to save recording',
      ja: '録音の保存に失敗しました'
    },
    description: {
      en: 'Recording could not be stored in the local database',
      ja: '録音をローカルデータベースに保存できませんでした'
    },
    causes: {
      en: [
        'Storage quota exceeded',
        'Large file size',
        'Database transaction failed',
        'Insufficient disk space'
      ],
      ja: [
        'ストレージ容量制限を超過',
        'ファイルサイズが大きすぎる',
        'データベーストランザクション失敗',
        'ディスク容量不足'
      ]
    },
    solutions: {
      en: [
        'Delete old recordings to free space',
        'Record shorter audio clips',
        'Clear browser cache',
        'Free up disk space'
      ],
      ja: [
        '古い録音を削除して容量を確保',
        'より短い音声クリップを録音',
        'ブラウザキャッシュをクリア',
        'ディスク容量を確保'
      ]
    },
    userActions: {
      en: [
        'Delete unnecessary recordings',
        'Try recording shorter clips',
        'Clear browser storage'
      ],
      ja: [
        '不要な録音を削除してください',
        'より短いクリップの録音を試してください',
        'ブラウザストレージをクリアしてください'
      ]
    }
  },

  // Permission Related Errors (03xx)
  'PERM-03-001': {
    code: 'PERM-03-001',
    severity: 'critical',
    category: 'Permissions',
    message: {
      en: 'Required permissions not granted',
      ja: '必要な権限が許可されていません'
    },
    description: {
      en: 'Application lacks necessary permissions to function properly',
      ja: 'アプリケーションが正常に機能するために必要な権限がありません'
    },
    causes: {
      en: [
        'User denied permission requests',
        'Browser security policies',
        'Administrative restrictions',
        'Parental controls'
      ],
      ja: [
        'ユーザーが権限リクエストを拒否した',
        'ブラウザセキュリティポリシー',
        '管理者による制限',
        'ペアレンタルコントロール'
      ]
    },
    solutions: {
      en: [
        'Grant required permissions in browser settings',
        'Contact system administrator',
        'Use a different device or browser',
        'Check parental control settings'
      ],
      ja: [
        'ブラウザ設定で必要な権限を許可',
        'システム管理者に連絡',
        '別のデバイスまたはブラウザを使用',
        'ペアレンタルコントロール設定を確認'
      ]
    },
    userActions: {
      en: [
        'Allow microphone access when prompted',
        'Check browser permission settings',
        'Contact administrator if on managed device'
      ],
      ja: [
        'プロンプトが表示されたらマイクアクセスを許可してください',
        'ブラウザの権限設定を確認してください',
        '管理対象デバイスの場合は管理者に連絡してください'
      ]
    }
  },

  // System Related Errors (05xx)
  'SYS-05-001': {
    code: 'SYS-05-001',
    severity: 'low',
    category: 'System',
    message: {
      en: 'Browser not supported',
      ja: 'ブラウザがサポートされていません'
    },
    description: {
      en: 'Current browser lacks features required by this application',
      ja: '現在のブラウザにこのアプリケーションが必要とする機能がありません'
    },
    causes: {
      en: [
        'Outdated browser version',
        'Missing WebAPI support',
        'Disabled browser features',
        'Legacy browser usage'
      ],
      ja: [
        'ブラウザバージョンが古い',
        'WebAPIサポートが欠如',
        'ブラウザ機能が無効',
        'レガシーブラウザの使用'
      ]
    },
    solutions: {
      en: [
        'Update to latest browser version',
        'Use Chrome 47+, Firefox 25+, Safari 14+',
        'Enable required browser features',
        'Switch to supported browser'
      ],
      ja: [
        '最新のブラウザバージョンに更新',
        'Chrome 47+、Firefox 25+、Safari 14+を使用',
        '必要なブラウザ機能を有効にする',
        'サポートされているブラウザに切り替え'
      ]
    },
    userActions: {
      en: [
        'Update your browser',
        'Try using Chrome or Firefox',
        'Enable JavaScript and WebAPI features'
      ],
      ja: [
        'ブラウザを更新してください',
        'ChromeまたはFirefoxを使用してください',
        'JavaScriptとWebAPI機能を有効にしてください'
      ]
    }
  },

  // UI Related Errors (06xx)
  'UI-06-001': {
    code: 'UI-06-001',
    severity: 'low',
    category: 'User Interface',
    message: {
      en: 'Display error occurred',
      ja: '表示エラーが発生しました'
    },
    description: {
      en: 'User interface component failed to render or update properly',
      ja: 'ユーザーインターフェースコンポーネントの描画または更新に失敗しました'
    },
    causes: {
      en: [
        'JavaScript execution error',
        'DOM manipulation failure',
        'CSS loading issues',
        'Component state corruption'
      ],
      ja: [
        'JavaScript実行エラー',
        'DOM操作の失敗',
        'CSS読み込み問題',
        'コンポーネント状態の破損'
      ]
    },
    solutions: {
      en: [
        'Refresh the page',
        'Clear browser cache',
        'Disable browser extensions',
        'Check console for errors'
      ],
      ja: [
        'ページを更新する',
        'ブラウザキャッシュをクリア',
        'ブラウザ拡張機能を無効化',
        'コンソールでエラーを確認'
      ]
    },
    userActions: {
      en: [
        'Reload the page',
        'Try clearing cache and reload',
        'Disable ad blockers temporarily'
      ],
      ja: [
        'ページをリロードしてください',
        'キャッシュをクリアしてリロードを試してください',
        '広告ブロッカーを一時的に無効にしてください'
      ]
    }
  },

  // Storage Related Errors (07xx)
  'STOR-07-001': {
    code: 'STOR-07-001',
    severity: 'medium',
    category: 'Storage',
    message: {
      en: 'Storage quota exceeded',
      ja: 'ストレージ容量制限を超過しました'
    },
    description: {
      en: 'Browser storage limit reached, cannot save more data',
      ja: 'ブラウザストレージ制限に達し、これ以上データを保存できません'
    },
    causes: {
      en: [
        'Too many recordings stored',
        'Large file sizes',
        'Low browser storage quota',
        'Other websites using storage'
      ],
      ja: [
        '保存された録音が多すぎる',
        'ファイルサイズが大きい',
        'ブラウザストレージ容量が少ない',
        '他のウェブサイトがストレージを使用'
      ]
    },
    solutions: {
      en: [
        'Delete old recordings',
        'Download and remove local recordings',
        'Use shorter recording sessions',
        'Clear browser data for other sites'
      ],
      ja: [
        '古い録音を削除する',
        '録音をダウンロードしてローカルから削除',
        'より短い録音セッションを使用',
        '他のサイトのブラウザデータをクリア'
      ]
    },
    userActions: {
      en: [
        'Delete unnecessary recordings',
        'Download important recordings first',
        'Clear browser storage for unused sites'
      ],
      ja: [
        '不要な録音を削除してください',
        '重要な録音を先にダウンロードしてください',
        '使用していないサイトのブラウザストレージをクリアしてください'
      ]
    }
  },

  // Platform Specific Errors (08xx)
  'PLAT-08-001': {
    code: 'PLAT-08-001',
    severity: 'medium',
    category: 'Platform',
    message: {
      en: 'Mobile platform limitation',
      ja: 'モバイルプラットフォームの制限'
    },
    description: {
      en: 'Feature not available or limited on current mobile platform',
      ja: '現在のモバイルプラットフォームで機能が利用できないか制限されています'
    },
    causes: {
      en: [
        'iOS Safari limitations',
        'Android browser restrictions',
        'Mobile hardware constraints',
        'Operating system restrictions'
      ],
      ja: [
        'iOS Safariの制限',
        'Androidブラウザの制限',
        'モバイルハードウェアの制約',
        'オペレーティングシステムの制限'
      ]
    },
    solutions: {
      en: [
        'Use the mobile app version',
        'Try desktop browser',
        'Update mobile browser',
        'Use Chrome mobile browser'
      ],
      ja: [
        'モバイルアプリ版を使用',
        'デスクトップブラウザを試す',
        'モバイルブラウザを更新',
        'Chrome モバイルブラウザを使用'
      ]
    },
    userActions: {
      en: [
        'Install the mobile app',
        'Switch to desktop version',
        'Try different mobile browser'
      ],
      ja: [
        'モバイルアプリをインストールしてください',
        'デスクトップ版に切り替えてください',
        '異なるモバイルブラウザを試してください'
      ]
    }
  }
}

// Helper function to get error by code
export const getErrorInfo = (code: string): ErrorInfo | null => {
  return ERROR_CODES[code] || null
}

// Helper function to get errors by category
export const getErrorsByCategory = (category: string): ErrorInfo[] => {
  return Object.values(ERROR_CODES).filter(error => error.category === category)
}

// Helper function to get errors by severity
export const getErrorsBySeverity = (severity: ErrorInfo['severity']): ErrorInfo[] => {
  return Object.values(ERROR_CODES).filter(error => error.severity === severity)
}

// Error categories for filtering
export const ERROR_CATEGORIES = [
  'Audio Recording',
  'Database', 
  'Permissions',
  'Network',
  'System',
  'User Interface',
  'Storage',
  'Platform'
] as const

// Error severity levels
export const ERROR_SEVERITIES = ['low', 'medium', 'high', 'critical'] as const