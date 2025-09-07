# Bit Voice Recorder - UML Documentation

## システム概要
Bit Voice Recorderは、React/TypeScriptで構築された音声録音Webアプリケーションです。ユーザーはブラウザ上で音声を録音し、IndexedDBに保存、再生、削除、ダウンロードができます。また、多言語に対応しており、UIメッセージは自動的にユーザーのブラウザ言語に合わせるか、手動で切り替えることができます。

## 1. クラス図・インターフェース図

```mermaid
classDiagram
    class App {
        -recordings: Recording[]
        -setRecordings: function
        -handleRecordingComplete(recording: Omit<Recording, 'id'>): void
        +changeLanguage(lng: string): void
        +render(): JSX.Element
    }

    class Recording {
        +id: number
        +name: string
        +date: number
        +duration: number
        +size: number
        +blob: Blob
    }

    class RecorderControls {
        +isRecording: boolean
        +recordingTime: number
        +startRecording(): Promise<void>
        +stopRecording(): Promise<Blob | null>
        +audioBlob: Blob | null
        +resetRecorder(): void
    }

    class Recorder {
        -isSaving: boolean
        -visualizerCanvasRef: React.RefObject<HTMLCanvasElement>
        -onRecordingComplete: function
        +handleToggleRecording(): void
        +render(): JSX.Element
    }

    class RecordingList {
        -recordings: Recording[]
        -activeRecording: Recording | null
        -isLoading: boolean
        +fetchRecordings(): void
        +handleDelete(id: number): void
        +handleDownload(recording: Recording): void
        +render(): JSX.Element
    }

    class AudioPlayer {
        -isPlaying: boolean
        -duration: number
        -currentTime: number
        -audioRef: React.RefObject<HTMLAudioElement>
        +togglePlayPause(): void
        +handleProgressChange(): void
        +render(): JSX.Element
    }

    class DatabaseService {
        -DB_NAME: string = "VoiceRecorderDB"
        -STORE_NAME: string = "recordings"
        -DB_VERSION: number = 1
        -db: IDBDatabase
        +initDB(): Promise<IDBDatabase>
        +addRecording(recording: Omit<Recording, 'id'>): Promise<void>
        +getAllRecordings(): Promise<Recording[]>
        +deleteRecording(id: number): Promise<void>
    }

    class useRecorder {
        -isRecording: boolean
        -recordingTime: number
        -audioBlob: Blob | null
        -mediaRecorderRef: React.MutableRefObject<MediaRecorder | null>
        -audioChunksRef: React.MutableRefObject<Blob[]>
        -timerIntervalRef: React.MutableRefObject<number | null>
        -audioContextRef: React.MutableRefObject<AudioContext | null>
        -analyserRef: React.MutableRefObject<AnalyserNode | null>
        +startRecording(): Promise<void>
        +stopRecording(): Promise<Blob | null>
        +resetRecorder(): void
        +drawVisualizer(): void
        +return: RecorderControls
    }

    App --> Recorder : uses
    App --> RecordingList : uses
    App --> Recording : handles
    Recorder --> useRecorder : uses
    Recorder --> RecorderControls : implements
    RecordingList --> AudioPlayer : uses
    RecordingList --> DatabaseService : uses
    AudioPlayer --> Recording : plays
    useRecorder --> RecorderControls : returns
    DatabaseService --> Recording : stores
```

## 2. コンポーネント図

```mermaid
graph TB
    App[App Component]
    
    subgraph "録音機能"
        Recorder["Recorder Component"]
        useRecorder["useRecorder Hook"]
        RecorderControls["RecorderControls Interface"]
        Canvas["Audio Visualizer Canvas"]
    end
    
    subgraph "録音一覧・再生機能"
        RecordingList["RecordingList Component"]
        AudioPlayer["AudioPlayer Component"]
        PlayerControls["Audio Controls"]
    end
    
    subgraph "データ管理"
        DatabaseService["Database Service"]
        IndexedDB[("IndexedDB")]
        Recording["Recording Interface"]
    end
    
    subgraph "ブラウザAPI"
        MediaDevices["MediaDevices API"]
        MediaRecorder["MediaRecorder API"]
        AudioContext["AudioContext API"]
        WebAudio["Web Audio API"]
    end

    subgraph "国際化"
        i18nModule["i18n Module"]
        LanguageFiles["Language Files (en.json, ja.json)"]
    end
    
    App --> Recorder
    App --> RecordingList
    App --> i18nModule
    Recorder --> useRecorder
    Recorder --> RecorderControls
    Recorder --> Canvas
    Recorder --> MediaDevices
    Recorder --> MediaRecorder
    Recorder --> AudioContext
    Recorder --> WebAudio
    Recorder --> i18nModule
    RecordingList --> AudioPlayer
    RecordingList --> DatabaseService
    RecordingList --> i18nModule
    AudioPlayer --> PlayerControls
    
    DatabaseService --> IndexedDB
    DatabaseService --> Recording
    
    App --> Recording
    i18nModule --> LanguageFiles
```

## 3. 状態遷移図

### 録音機能の状態遷移

```mermaid
stateDiagram-v2
    [*] --> Idle : アプリケーション開始
    
    state Idle {
        [*] --> Ready
        state Ready {
            Ready_desc : 録音待機状態
            Ready_desc : isRecording = false
            Ready_desc : recordingTime = 0
            Ready_desc : audioBlob = null
        }
    }
    
    state Recording {
        [*] --> Active
        state Active {
            Active_desc : 録音中
            Active_desc : isRecording = true
            Active_desc : recordingTime = 増加中
            Active_desc : 音声可視化表示
            Active_desc : MediaRecorder動作中
        }
    }
    
    state Saving {
        [*] --> Processing
        state Processing {
            Processing_desc : 保存処理中
            Processing_desc : isSaving true
            Processing_desc : Blob作成
            Processing_desc : IndexedDB保存
        }
    }
    
    Idle --> Recording : 録音開始ボタン押下
    Recording --> Saving : 停止ボタン押下
    Saving --> Idle : 保存完了
    Saving --> Idle : 保存エラー
    
    note right of Recording
        タイマーが1秒ごとに
        recordingTimeを更新
        音声可視化も更新
    end note
    
    note right of Saving
        MediaRecorderのonstop
        イベント後にBlob生成
        IndexedDBに非同期保存
    end note
```

### 再生機能の状態遷移

```mermaid
stateDiagram-v2
    [*] --> NoSelection : アプリ開始
    
    state NoSelection {
        NoSelection_desc : 何も選択されていない状態
        NoSelection_desc : activeRecording = null
    }
    
    state AudioPlayerActive {
        [*] --> Loading
        
        state Loading {
            Loading_desc : 音声ファイル読み込み中
            Loading_desc : duration = 0
            Loading_desc : currentTime = 0
        }
        
        Loading --> Playing : 自動再生開始
        
        state Playing {
            Playing_desc : 再生中
            Playing_desc : isPlaying = true
            Playing_desc : currentTime = 更新中
        }
        
        Playing --> Paused : 一時停止ボタン
        
        state Paused {
            Paused_desc : 一時停止中
            Paused_desc : isPlaying = false
        }
        
        Paused --> Playing : 再生ボタン
        
        Playing --> Ended : 再生完了
        Paused --> Ended : 再生完了
        
        state Ended {
            Ended_desc : 再生終了
            Ended_desc : currentTime = duration
        }
    }
    
    NoSelection --> AudioPlayerActive : 録音選択
    AudioPlayerActive --> NoSelection : 再生終了 / onEnd()
    AudioPlayerActive --> NoSelection : 別の録音選択
    
    note right of AudioPlayerActive
        プログレスバーで
        シーク操作可能
        時間表示を更新
    end note
```

### データベース操作の状態遷移

```mermaid
stateDiagram-v2
    [*] --> Uninitialized : アプリ起動
    
    Uninitialized --> Initializing : DB初期化要求
    
    state Initializing {
        Initializing_desc : IndexedDBオープン中
    }
    
    Initializing --> Ready : 初期化成功
    Initializing --> Error : 初期化失敗
    
    Ready --> Adding : 録音追加要求
    Ready --> Reading : 録音一覧取得要求
    Ready --> Deleting : 録音削除要求
    
    state Adding {
        Adding_desc : レコード追加中
    }
    
    Adding --> Ready : 追加完了
    Adding --> Error : 追加失敗
    
    state Reading {
        Reading_desc : レコード読み取り中
    }
    
    Reading --> Ready : 読み取り完了
    Reading --> Error : 読み取り失敗
    
    state Deleting {
        Deleting_desc : レコード削除中
    }
    
    Deleting --> Ready : 削除完了
    Deleting --> Error : 削除失敗
    
    Error --> Ready : エラー回復
    
    note right of Ready
        トランザクション完了後
        常にReady状態に戻る
    end note
```

## 4. シーケンス図

### 録音から保存までのフロー

```mermaid
sequenceDiagram
    participant User
    participant Recorder
    participant useRecorder
    participant MediaDevices
    participant MediaRecorder
    participant App
    participant DB as DatabaseService
    participant IDB as IndexedDB
    
    User->>Recorder: 録音開始ボタンクリック
    Recorder->>useRecorder: handleToggleRecording()
    useRecorder->>MediaDevices: getUserMedia({audio: true})
    MediaDevices-->>useRecorder: MediaStream
    
    useRecorder->>useRecorder: AudioContext作成
    useRecorder->>useRecorder: 音声可視化セットアップ
    useRecorder->>MediaRecorder: new MediaRecorder(stream)
    useRecorder->>MediaRecorder: start()
    
    loop "毎秒"
        useRecorder->>useRecorder: recordingTime更新
        useRecorder->>useRecorder: 音声可視化更新
    end
    
    User->>Recorder: 録音停止ボタンクリック
    Recorder->>useRecorder: handleToggleRecording()
    useRecorder->>MediaRecorder: stop()
    MediaRecorder-->>useRecorder: ondataavailable イベント
    MediaRecorder-->>useRecorder: onstop イベント
    useRecorder->>useRecorder: Blob作成
    useRecorder-->>Recorder: audioBlob
    
    Recorder->>App: onRecordingComplete(recordingData)
    App->>DB: addRecording(recording)
    DB->>IDB: transaction.add(recording)
    IDB-->>DB: success
    DB-->>App: Promise resolved
    App->>App: setUpdateToken() - 一覧更新トリガー
```

### 録音一覧表示・再生フロー

```mermaid
sequenceDiagram
    participant User
    participant RecordingList
    participant DB as DatabaseService
    participant IDB as IndexedDB
    participant AudioPlayer
    
    RecordingList->>DB: getAllRecordings()
    DB->>IDB: transaction.getAll()
    IDB-->>DB: Recording[]
    DB-->>RecordingList: sortedRecordings
    RecordingList->>RecordingList: setRecordings(recordings)
    
    User->>RecordingList: 再生ボタンクリック
    RecordingList->>RecordingList: setActiveRecording(recording)
    RecordingList->>AudioPlayer: 新しいblob prop
    
    AudioPlayer->>AudioPlayer: URL.createObjectURL(blob)
    AudioPlayer->>AudioPlayer: audio.src = audioUrl
    AudioPlayer->>AudioPlayer: audio.play() (自動再生)
    
    loop 再生中
        AudioPlayer->>AudioPlayer: timeupdate イベント
        AudioPlayer->>AudioPlayer: currentTime更新
        AudioPlayer->>AudioPlayer: プログレスバー更新
    end
    
    AudioPlayer->>RecordingList: onEnd() コールバック
    RecordingList->>RecordingList: setActiveRecording(null)
```

### 録音削除フロー

```mermaid
sequenceDiagram
    participant User
    participant RecordingList
    participant Browser
    participant DB as DatabaseService
    participant IDB as IndexedDB
    
    User->>RecordingList: 削除ボタンクリック
    RecordingList->>Browser: window.confirm()
    Browser-->>RecordingList: true (確認OK)
    
    RecordingList->>DB: deleteRecording(id)
    DB->>IDB: transaction.delete(id)
    IDB-->>DB: success
    DB-->>RecordingList: Promise resolved
    
    RecordingList->>RecordingList: activeRecording == id ? setActiveRecording(null)
    RecordingList->>RecordingList: fetchRecordings() - 一覧再取得
    
    RecordingList->>DB: getAllRecordings()
    DB->>IDB: transaction.getAll()
    IDB-->>DB: Recording[]
    DB-->>RecordingList: 更新された録音一覧
```

## 5. アーキテクチャの特徴

### 技術スタック
- **フロントエンド**: React 18, TypeScript
- **スタイリング**: Tailwind CSS
- **状態管理**: React Hooks (useState, useRef, useCallback)
- **データ永続化**: IndexedDB
- **音声処理**: Web Audio API, MediaRecorder API
- **ビルドツール**: Vite
- **国際化**: i18next, react-i18next, i18next-browser-languagedetector

### 設計パターン
1. **カスタムHooks**: `useRecorder`で録音ロジックをカプセル化
2. **Service Layer**: データベース操作を`services/db.ts`に分離
3. **Props Drilling回避**: コールバック関数による状態更新
4. **TypeScript Interface**: 型安全性を確保する`Recording`インターフェース
5. **国際化**: `i18next`と`react-i18next`を活用し、UIの多言語対応とエラーメッセージの動的な表示を実現。

### 状態管理戦略
- **Recorder**: `useRecorder`フックで録音状態を管理
- **RecordingList**: ローカル状態で録音一覧とアクティブな録音を管理
- **App**: 録音完了イベントのハンドリングとデータベース保存を担当
- **AudioPlayer**: 再生状態とプログレス管理

### データフロー
1. **録音**: User → Recorder → useRecorder → MediaRecorder API → IndexedDB
2. **一覧表示**: IndexedDB → DatabaseService → RecordingList → UI
3. **再生**: RecordingList → AudioPlayer → HTML Audio Element
4. **削除**: User → RecordingList → DatabaseService → IndexedDB → UI更新

## 6. セキュリティ・パフォーマンス考慮事項

### セキュリティ
- マイクアクセス権限のユーザー確認
- XSSを防ぐTypeScriptの型システム活用
- ローカルストレージ（IndexedDB）使用でプライバシー保護
- **Secure permissions**: Microphone access requires explicit user consent, with automated browser prompting and clear internationalized error messages for better user guidance.

### パフォーマンス
- `useCallback`による関数メモ化
- 音声可視化のrequestAnimationFrameによる効率的描画
- IndexedDBの非同期操作による UIブロック回避
- オーディオURLの適切なクリーンアップ（URL.revokeObjectURL）

この設計により、スケーラブルで保守性の高い音声録音アプリケーションが実現されています。