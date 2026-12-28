---
name: verify
description: このアプリの変更を実ブラウザで検証する。app.js / data.js / style.css / index.html / sw.js / audio を変更したら、完了報告やコミットの前に必ず使う。
---

# 検証手順

1. `node_modules` がなければ `npm ci`
2. `npm test`（静的チェック → iPhone幅とPC幅のE2E）
3. 変更した機能がE2Eに含まれていなければ、その画面を実際に操作して確かめ、`test/test_suite.js` にも追加する
4. 見た目を変えたら 390px 幅と 1280px 幅でスクリーンショットを撮り、自分の目で確認する

Chrome は自動検出する。見つからない場合は `CHROME_PATH` を指定する。

## 自動テストでは分からないこと

次は合格していても「未確認」と報告する。

- iOS実機での音声再生（マナーモード、バックグラウンド再生、206 Range応答）
- Gemini API を使う機能（APIキーが必要）
- 英語・日本語音声の聞こえ方と、ニュアンス解説の正しさ
