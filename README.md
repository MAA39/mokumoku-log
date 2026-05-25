# もくもくログ

もくもく勉強会の参加回数と学習時間を記録する小さなログアプリ。

## 公開URL

https://maa39.github.io/mokumoku-log/

## 機能

- 日付・開始/終了時刻・勉強内容・メモを記録
- 自動で滞在時間を計算
- 集計表示: 累計参加回数 / 累計時間 / 今月の参加回数
- 記録の編集・削除・全削除
- データは `localStorage` に保存 (ブラウザを閉じても残る)

## ファイル構成

```
/
  index.html           Web版エントリ
  style.css            Web版スタイル
  script.js            Web版ロジック (localStorage)
  utils.js             共通ユーティリティ
  mokumoku-log-extension/
    manifest.json
    popup.html
    popup.css
    popup.js           Chrome拡張版 (chrome.storage.local)
    popup-utils.js
    vendor/jquery-3.7.1.min.js
    icons/icon{16,48,128}.png
  tests/
    popup-utils.test.js
```

Web版と拡張版は保存先 (`localStorage` vs `chrome.storage.local`) のみ差分、UI/ユーティリティは同等。

## ローカルで試す

### Web版

```sh
open index.html
# もしくは適当な静的サーバー
python3 -m http.server 8080
```

jQuery は CDN 参照。

### Chrome拡張版

1. Chrome で `chrome://extensions` を開く
2. デベロッパーモード ON
3. 「パッケージ化されていない拡張機能を読み込む」 → `mokumoku-log-extension/` を選択

## テスト

```sh
node tests/popup-utils.test.js
```

## GitHub Pages 有効化

リポ画面 → Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: `main` / Folder: `/(root)` → Save。数分後に公開URLでアクセス可能。
