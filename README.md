# Music Video Canvas (Static)

Vite + React Router で構成した静的フロントエンドです。Cloudflare Pages への配備を前提にしています。

## Stack

- Vite
- React
- React Router
- Cloudflare Pages (`wrangler pages deploy`)

## Local Development

```bash
npm install
npm run dev
```

ブラウザで `http://localhost:5173` を開きます。

## Build

```bash
npm run build
```

静的ファイルは `dist/` に出力されます。

## Deploy (Cloudflare Pages)

```bash
npm run deploy
```

このスクリプトは `dist/` を `audio-edit` プロジェクトへデプロイします。

## Routes

- `/` Editor
- `/guide` Setup guide

`public/_redirects` で SPA fallback を設定しています。

## Gemini (BYOK)

Gemini API Key は右パネルの入力欄から利用します。アプリ側の API プロキシは使用しません。
