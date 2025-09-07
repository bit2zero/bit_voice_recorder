# Bit Voice Recorder

![Version](https://img.shields.io/badge/version-0.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![React](https://img.shields.io/badge/React-18-61dafb.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue.svg)
![i18next](https://img.shields.io/badge/i18next-v23-blue.svg) <!-- NEW -->

[English](README.md) | [日本語](README.ja.md)

Bit Voice Recorderは、長時間の音声録音に対応したシンプルで信頼性の高いWebベースのアプリケーションです。ブラウザ上で直接、録音・再生・管理ができます。React、TypeScript、最新のWeb技術で構築されています。

## ✨ 機能

- 🎙️ **高品質音声録音** MediaRecorder APIを使用
- 📊 **リアルタイム音声可視化** Web Audio APIによる波形表示
- 💾 **ローカルストレージ** IndexedDBによる保存（サーバー不要）
- ▶️ **内蔵オーディオプレーヤー** プログレスバー付き
- 📱 **モバイル対応** CapacitorによるiOS/Androidアプリ
- 🎨 **モダンUI** Tailwind CSSによるデザイン
- 🌙 **ダークテーマ** カスタムブランドカラー
- ⬇️ **録音エクスポート** 音声ファイルとしてダウンロード
- 🗑️ **録音削除** 確認ダイアログ付き
- 🌐 **多言語対応** 自動言語検出と手動切り替え（英語、日本語） <!-- NEW -->

## 🚀 クイックスタート

### 前提条件

- Node.js (v16以上)
- npm または yarn

### インストール

1. リポジトリをクローン：
```bash
git clone <repository-url>
cd bit-voice-recorder
```

2. 依存関係をインストール（国際化ライブラリを含む）： <!-- MODIFIED -->
```bash
npm install
```

3. 開発サーバーを起動：
```bash
npm run dev
```

4. ブラウザで `http://localhost:5173` にアクセス

## 🛠️ ビルド手順

### Webビルド

```bash
# 本番用ビルド
npm run build

# 本番ビルドをプレビュー
npm run preview
```

ビルドファイルは `dist/` ディレクトリに出力されます。

### モバイルビルド（Capacitor）

#### iOSビルド

1. iOS依存関係をインストール：
```bash
npm install @capacitor/ios
npx cap add ios
```

2. ビルドと同期：
```bash
npm run build
npx cap sync ios
```

3. Xcodeで開く：
```bash
npx cap open ios
```

#### Androidビルド

1. Android依存関係をインストール：
```bash
npm install @capacitor/android
npx cap add android
```

2. ビルドと同期：
```bash
npm run build
npx cap sync android
```

3. Android Studioで開く：
```bash
npx cap open android
```

## 📁 プロジェクト構造

```
bit-voice-recorder/
├── src/
│   ├── components/           # Reactコンポーネント
│   │   ├── AudioPlayer.tsx   # 音声再生コンポーネント
│   │   ├── Recorder.tsx      # 録音コンポーネント
│   │   ├── RecordingList.tsx # 録音一覧コンポーネント
│   │   └── icons/           # アイコンコンポーネント
│   ├── hooks/               # カスタムReactフック
│   │   └── useRecorder.ts   # 録音ロジックフック
│   ├── services/            # サービス層
│   │   ├── db.ts           # IndexedDB操作
│   │   └── i18n.ts         # i18n設定と初期化 <!-- NEW -->
│   ├── App.tsx             # メインアプリケーションコンポーネント
│   ├── index.tsx           # アプリケーションエントリーポイント
│   └── types.ts            # TypeScriptインターフェース
├── android/                # Capacitor Androidプロジェクト
├── ios/                   # Capacitor iOSプロジェクト
├── dist/                  # ビルドファイル
├── public/               # 公開アセット
│   └── locales/          # 言語翻訳ファイル (en, ja) <!-- NEW -->
├── package.json
├── tsconfig.json
├── vite.config.ts
└── capacitor.config.ts
```

## 🎛️ 設定

### Capacitor設定

アプリはCapacitorを使用してモバイルデプロイメント用に設定されています。`capacitor.config.ts`の主要設定：

- **appId**: `com.example.bitvoicerecorder`
- **appName**: `Bit Voice Recorder`
- **webDir**: `dist`

### 権限

アプリはマイクアクセスが必要です。初回アクセス時に、ブラウザが自動的にマイク権限を要求します。権限が拒否された場合やデバイスが見つからない場合は、情報メッセージが表示されます。 <!-- MODIFIED -->
- **Web**: ブラウザがマイク権限をプロンプト
- **モバイル**: プラットフォーム固有の設定でマイク権限を追加

## 🧪 開発

### 利用可能なスクリプト

- `npm run dev` - 開発サーバー起動
- `npm run build` - 本番用ビルド
- `npm run preview` - 本番ビルドをプレビュー
- `npx cap sync` - Webアセットをネイティブプロジェクトに同期
- `npx cap run ios` - iOS端末/シミュレーターで実行
- `npx cap run android` - Android端末/エミュレーターで実行
- `npm test` - ユニットテストを実行
- `npm run test:all` - 全てのユニットテストと統合テストを実行 <!-- NEW -->

### 技術スタック

- **フロントエンド**: React 18、TypeScript
- **スタイリング**: Tailwind CSS
- **ビルドツール**: Vite
- **モバイル**: Capacitor
- **音声API**: MediaRecorder API、Web Audio API
- **ストレージ**: IndexedDB
- **状態管理**: React Hooks
- **国際化**: i18next, react-i18next, i18next-browser-languagedetector <!-- NEW -->

## 🎨 テーマ

アプリは以下の色を使用したカスタムダークテーマを使用：

```css
--brand-primary: #1E1F22     /* メイン背景 */
--brand-secondary: #2B2D31   /* カード背景 */
--brand-accent: #5865F2      /* アクセントカラー */
--brand-light: #F2F3F5       /* プライマリテキスト */
--brand-text: #D7DADD        /* セカンダリテキスト */
```

## 🔧 ブラウザ互換性

- Chrome/Edge 85+
- Firefox 79+
- Safari 14+
- MediaRecorder対応のモバイルブラウザ

## 📱 モバイル機能

- モバイルデバイスに最適化されたレスポンシブデザイン
- Capacitorによるネイティブモバイルアプリパッケージング
- タッチフレンドリーなコントロール
- デバイスマイクアクセス

## 🔒 プライバシー・セキュリティ

- **ローカルのみストレージ**: すべての録音はブラウザにローカル保存
- **サーバー通信なし**: アプリは完全にオフラインで動作
- **データ収集なし**: 個人データの送信・外部保存なし
- **安全な権限**: マイクアクセスには明示的なユーザー同意が必要

## 🐛 トラブルシューティング

### マイクアクセス問題

マイクアクセスに関する問題が発生した場合：
1. HTTPS使用を確認（一部のブラウザではマイクアクセスに必要）。
2. ブラウザのサイト設定でマイク権限を確認。
3. オペレーティングシステムの設定で、マイクデバイスが正しく接続され、有効になっていることを確認。
4. ページを更新して権限を再付与してみてください。 <!-- MODIFIED -->

### ビルド問題

1. node_modulesをクリアして再インストール：
```bash
rm -rf node_modules package-lock.json
npm install
```

2. Viteキャッシュをクリア：
```bash
npx vite --force
```

### モバイルビルド問題

1. Capacitorを同期：
```bash
npx cap sync
```

2. クリーンビルド：
```bash
npm run build
npx cap copy
```

## 🤝 コントリビューション

1. リポジトリをフォーク
2. 機能ブランチを作成：`git checkout -b feature/amazing-feature`
3. 変更をコミット：`git commit -m 'Add some amazing feature'`
4. ブランチにプッシュ：`git push origin feature/amazing-feature`
5. プルリクエストを作成

## 📄 ライセンス

このプロジェクトはMITライセンスの下で公開されています。詳細は[LICENSE](LICENSE)ファイルを参照してください。

## 🙏 謝辞

- 優れたフレームワークを提供するReactチーム
- 高速ビルドツールを提供するViteチーム
- モバイルアプリパッケージングを提供するCapacitorチーム
- スタイリングフレームワークを提供するTailwind CSSチーム
- 国際化フレームワークを提供するi18nextチーム <!-- NEW -->

## 📞 サポート

問題が発生した場合や質問がある場合は、GitHubで[issue を作成](https://github.com/your-username/bit-voice-recorder/issues)してください。

---

**React、TypeScript、そして最新のWeb技術で❤️を込めて作られました。**