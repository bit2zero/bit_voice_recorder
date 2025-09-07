# Bit Voice Recorder - エラーコード表 / Error Code Reference

この文書は、Bit Voice Recorderで発生するエラーコードの一覧と、それぞれの原因・対処方法を記載しています。
エラーメッセージは、アプリケーションの言語設定（日本語または英語）に基づいて自動的に表示されます。

This document provides a comprehensive reference for all error codes in Bit Voice Recorder, including their causes and solutions.
Error messages are displayed automatically based on the application's language settings (Japanese or English).

## エラーコードの構成 / Error Code Format

エラーコードは以下の形式で構成されています：
Error codes follow this format:

```
[カテゴリ]-[サブカテゴリ]-[番号]
[Category]-[SubCategory]-[Number]
```

例：`AUD-01-001` = Audio Recording - General - Error 001

## 重要度レベル / Severity Levels

- **Critical (致命的)**: アプリケーションの動作を停止させる重大なエラー
- **High (高)**: 主要機能が使用できなくなるエラー
- **Medium (中)**: 一部機能に影響があるが、アプリは継続使用可能
- **Low (低)**: 軽微な問題で、ユーザー体験にほとんど影響しない

---

## 🎙️ Audio Recording (AUD-01-xxx)

### AUD-01-001: マイクアクセス拒否
**Severity**: Critical | **Microphone Access Denied**

**原因 / Causes:**
- ユーザーがマイクへのアクセス許可を拒否した
- User denied microphone access permission
- ブラウザの設定でマイクがブロックされている
- Microphone is blocked in browser settings

**対処方法 / Solutions:**
1. ブラウザのアドレスバーにあるマイクアイコンをクリックして許可を有効にする
2. Click the microphone icon in the browser address bar and allow access
3. ブラウザの設定→プライバシー→マイクロフォンでサイトを許可する
4. Go to Browser Settings → Privacy → Microphone and allow the site
5. システムのプライバシー設定でマイクアクセスを確認する
6. Check system privacy settings for microphone access

**ユーザーアクション / User Actions:**
- ブラウザを再読み込みして再度許可を求める
- Refresh browser and grant permission again
- 他のアプリケーションがマイクを使用していないか確認する
- Check if other applications are using the microphone

### AUD-01-002: マイクロフォンが見つからない
**Severity**: Critical | **Microphone Not Found**

**原因 / Causes:**
- マイクロフォンデバイスが接続されていない
- No microphone device is connected
- デバイスドライバーの問題
- Device driver issues

**対処方法 / Solutions:**
1. マイクロフォンが正しく接続されているか確認する
2. Check if microphone is properly connected
3. デバイスマネージャーでオーディオデバイスの状態を確認する
4. Check audio device status in Device Manager
5. 別のマイクロフォンを試してみる
6. Try using a different microphone

### AUD-01-003: 録音開始エラー
**Severity**: High | **Recording Start Error**

**原因 / Causes:**
- MediaRecorder APIの初期化に失敗した
- MediaRecorder API initialization failed
- 対応していないオーディオ形式が指定された
- Unsupported audio format specified
- ブラウザがMediaRecorder APIに対応していない
- Browser doesn't support MediaRecorder API

**対処方法 / Solutions:**
1. ブラウザを最新バージョンに更新する
2. Update browser to the latest version
3. 対応ブラウザ（Chrome、Firefox、Safari）を使用する
4. Use supported browsers (Chrome, Firefox, Safari)
5. ページを再読み込みして再試行する
6. Refresh the page and try again

### AUD-01-004: 録音停止エラー
**Severity**: Medium | **Recording Stop Error**

**原因 / Causes:**
- 録音が開始されていない状態で停止が試行された
- Stop attempted without starting recording
- MediaRecorder の状態が不正
- Invalid MediaRecorder state

**対処方法 / Solutions:**
1. 録音を開始してから停止する
2. Start recording before attempting to stop
3. ページを再読み込みして再試行する
4. Refresh the page and try again

### AUD-01-005: 音声データ処理エラー
**Severity**: Medium | **Audio Data Processing Error**

**原因 / Causes:**
- 録音データの変換に失敗した
- Failed to convert recording data
- メモリ不足
- Insufficient memory
- 録音データが破損している
- Recording data is corrupted

**対処方法 / Solutions:**
1. ブラウザのタブを閉じて、メモリを解放する
2. Close browser tabs to free up memory
3. 短時間で録音を分割して試す
4. Try recording in shorter segments
5. ブラウザを再起動する
6. Restart the browser

---

## 💾 Database (DB-02-xxx)

### DB-02-001: データベース接続エラー
**Severity**: High | **Database Connection Error**

**原因 / Causes:**
- IndexedDBが利用できない
- IndexedDB is not available
- ブラウザのストレージ容量不足
- Insufficient browser storage space
- プライベートブラウジングモードでの制限
- Private browsing mode restrictions

**対処方法 / Solutions:**
1. 通常のブラウジングモード（非プライベートモード）を使用する
2. Use normal browsing mode (not private/incognito)
3. ブラウザのストレージをクリアして容量を確保する
4. Clear browser storage to free up space
5. 対応ブラウザを使用する
6. Use a supported browser

### DB-02-002: データ保存エラー
**Severity**: High | **Data Save Error**

**原因 / Causes:**
- ストレージ容量不足
- Insufficient storage space
- データベースの権限問題
- Database permission issues
- データが大きすぎる
- Data size too large

**対処方法 / Solutions:**
1. 不要な録音データを削除する
2. Delete unnecessary recording data
3. ブラウザの一時ファイルをクリアする
4. Clear browser temporary files
5. 録音時間を短くする
6. Reduce recording duration

### DB-02-003: データ読み込みエラー
**Severity**: Medium | **Data Load Error**

**原因 / Causes:**
- データベースファイルが破損している
- Database file is corrupted
- データ形式が不正
- Invalid data format

**対処方法 / Solutions:**
1. ブラウザのデータをリセットする（注意：データが失われます）
2. Reset browser data (Warning: data will be lost)
3. データのバックアップから復元する
4. Restore from data backup

---

## 🔒 Permissions (PERM-03-xxx)

### PERM-03-001: 権限エラー
**Severity**: Critical | **Permission Error**

**原因 / Causes:**
- 必要な権限が付与されていない
- Required permissions not granted
- システムレベルでのアクセス制限
- System-level access restrictions

**対処方法 / Solutions:**
1. システム設定で該当アプリの権限を確認・許可する
2. Check and grant app permissions in system settings
3. ブラウザの設定でサイトの権限を確認する
4. Check site permissions in browser settings

---

## 🌐 Network (NET-04-xxx)

### NET-04-001: ネットワークエラー
**Severity**: Medium | **Network Error**

**原因 / Causes:**
- インターネット接続が不安定
- Unstable internet connection
- サーバーへの接続失敗
- Failed to connect to server

**対処方法 / Solutions:**
1. インターネット接続を確認する
2. Check internet connection
3. 少し時間をおいて再試行する
4. Wait a moment and try again

---

## ⚙️ System (SYS-05-xxx)

### SYS-05-001: 初期化エラー
**Severity**: Critical | **Initialization Error**

**原因 / Causes:**
- アプリケーションの初期化に失敗した
- Application initialization failed
- 必要なリソースの読み込みに失敗した
- Failed to load required resources

**対処方法 / Solutions:**
1. ページを再読み込みする
2. Reload the page
3. ブラウザのキャッシュをクリアする
4. Clear browser cache
5. ブラウザを再起動する
6. Restart the browser

### SYS-05-002: メモリ不足
**Severity**: High | **Memory Shortage**

**原因 / Causes:**
- 利用可能メモリが不足している
- Insufficient available memory
- 長時間の使用によるメモリリーク
- Memory leak from prolonged usage

**対処方法 / Solutions:**
1. 他のタブやアプリケーションを閉じる
2. Close other tabs and applications
3. ブラウザを再起動する
4. Restart the browser

### SYS-05-999: 不明なエラー
**Severity**: Medium | **Unknown Error**

**原因 / Causes:**
- 予期しないエラーが発生した
- Unexpected error occurred
- システムの一時的な問題
- Temporary system issue

**対処方法 / Solutions:**
1. ページを再読み込みする
2. Reload the page
3. 時間をおいて再試行する
4. Try again after some time
5. 問題が継続する場合は、開発チームに報告する
6. If the problem persists, report to the development team

---

## 🎵 Audio Processing (AUD-06-xxx)

### AUD-06-001: オーディオ形式エラー
**Severity**: Medium | **Audio Format Error**

**原因 / Causes:**
- サポートされていないオーディオ形式
- Unsupported audio format
- エンコード処理の失敗
- Encoding process failed

**対処方法 / Solutions:**
1. 対応形式（WebM、MP4など）を使用する
2. Use supported formats (WebM, MP4, etc.)
3. ブラウザを更新する
4. Update the browser

### AUD-06-002: オーディオ品質エラー
**Severity**: Low | **Audio Quality Error**

**原因 / Causes:**
- 録音品質設定が不正
- Invalid recording quality settings
- マイクロフォンの品質問題
- Microphone quality issues

**対処方法 / Solutions:**
1. マイクロフォンの接続を確認する
2. Check microphone connection
3. 品質設定を調整する
4. Adjust quality settings

---

## 💿 Storage (STOR-07-xxx)

### STOR-07-001: ストレージ容量不足
**Severity**: Medium | **Storage Capacity Insufficient**

**原因 / Causes:**
- ディスク容量が不足している
- Insufficient disk space
- ブラウザストレージの上限に達した
- Browser storage limit reached

**対処方法 / Solutions:**
1. 不要なファイルを削除してディスク容量を確保する
2. Delete unnecessary files to free up disk space
3. 古い録音データを削除する
4. Delete old recording data
5. 外部ストレージにデータを移動する
6. Move data to external storage

---

## 🔧 Development (DEV-08-xxx)

### DEV-08-001: 開発モードエラー
**Severity**: Low | **Development Mode Error**

**原因 / Causes:**
- 開発環境特有の設定エラー
- Development environment configuration error
- デバッグ情報の表示エラー
- Debug information display error

**対処方法 / Solutions:**
1. 本番環境では発生しない問題です
2. This issue doesn't occur in production
3. 開発者に報告してください
4. Please report to developers

---

## 📱 Mobile (MOB-09-xxx)

### MOB-09-001: モバイルデバイス互換性エラー
**Severity**: Medium | **Mobile Device Compatibility Error**

**原因 / Causes:**
- デバイスがAPIに対応していない
- Device doesn't support the API
- モバイルブラウザの制限
- Mobile browser limitations

**対処方法 / Solutions:**
1. 対応デバイス・ブラウザを使用する
2. Use supported device/browser
3. アプリを最新バージョンに更新する
4. Update app to latest version

---

## トラブルシューティングガイド / Troubleshooting Guide

### 一般的な対処手順 / General Troubleshooting Steps

1. **ブラウザの再読み込み / Browser Refresh**
   - Ctrl+F5 (Windows) または Cmd+Shift+R (Mac)

2. **権限の確認 / Check Permissions**
   - ブラウザのアドレスバー左端のアイコンをクリック
   - Click the icon at the left end of the browser address bar

3. **ブラウザキャッシュのクリア / Clear Browser Cache**
   - ブラウザ設定 → プライバシーとセキュリティ → 閲覧履歴データの削除
   - Browser Settings → Privacy and Security → Clear Browsing Data

4. **異なるブラウザで試す / Try Different Browser**
   - Chrome、Firefox、Edge、Safariで動作確認
   - Test with Chrome, Firefox, Edge, Safari

5. **デバイスの再起動 / Restart Device**
   - システムレベルの問題解決のため
   - To resolve system-level issues

### サポート情報 / Support Information

問題が解決しない場合は、以下の情報と共に開発チームにお問い合わせください：
If the problem persists, please contact the development team with the following information:

- エラーコード / Error Code
- 発生した操作手順 / Steps that led to the error
- ブラウザとバージョン / Browser and version
- オペレーティングシステム / Operating system
- エラー発生時刻 / Time when error occurred

---

*このドキュメントは定期的に更新されます / This document is updated regularly*