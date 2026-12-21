# xhs-url-debugger-cli

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/xhs-url-debugger-cli/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/xhs-url-debugger-cli)
[![npm version](https://img.shields.io/npm/v/xhs-url-debugger-cli)](https://www.npmjs.com/package/xhs-url-debugger-cli)
[![PyPI version](https://img.shields.io/pypi/v/xhs-url-debugger-cli)](https://pypi.org/project/xhs-url-debugger-cli/)
[![CI](https://github.com/open-data-benchmarks/xhs-url-debugger-cli/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/xhs-url-debugger-cli/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) · [中文](./README.zh-CN.md) · **日本語** · [Русский](./README.ru.md) · [Español](./README.es.md)


<!-- direct-app-cta -->
> **1クリックでAPIキー取得（月額`$0`・失敗リクエスト`$0`・USD従量課金）**: **[ダッシュボード (`/app`) を開く](https://everyinfra.com/app?ref=d2-xhsdbg-ja-b1)** · 登録不要の無料サンドボックス（30回 / 5 US cents、`POST /api/v1/sandbox/token`） · [APIドキュメント](https://everyinfra.com/en/docs?ref=d2-xhsdbg-ja-b1)

> **小紅書（Xiaohongshu / RedNote）URL 解析・`xsec_token` 検証・461/406 デバッグ MCP サーバー & CLI**

**小紅書（Xiaohongshu / RedNote）** の共有リンク、`xhslink.com` 短縮 URL、`xsec_token` の有効性、24 桁 16 進 ObjectId の作成時刻デコード、および HTTP `461`/`406` ブロック原因をローカルで即座に解析します。

> 正常な URL 解析や `HTTP 200` 応答では一切のプロモーション出力を行いません。

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/xhs-url-debugger-cli/main/assets/hero-demo.gif" alt="xhs-url-debugger-cli demo" width="820" />
</p>

## クイックインストール（MCP / CLI）

```bash
claude mcp add xhs-debugger -- npx -y xhs-url-debugger-cli mcp
codex mcp add xhs-debugger -- npx -y xhs-url-debugger-cli mcp
uvx xhs-url-debugger-cli mcp
```

## ゼロ設定 CLI 実行例（オフライン・無料）

```bash
npx -y xhs-url-debugger-cli parse "https://www.xiaohongshu.com/explore/675c12340000000001020304?xsec_token=AB123" --pretty
npx -y xhs-url-debugger-cli diagnose --status 461 --pretty
```

## MCP ツール一覧（Read-Only・Glama Grade-A）

| ツール名 | 機能概要 |
|---|---|
| `parse_xhs_url` | 小紅書 URL 解析・`xsec_token` 検証・24 桁 ObjectId から投稿時刻をデコード |
| `resolve_xhs_url` | `xhslink.com` 短縮リンクのリダイレクト先を解決 |
| `diagnose_xhs_failure` | HTTP `461`/`406`・トークン期限切れ・署名エラーの原因を分類 |

## アーキテクチャ

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/xhs-url-debugger-cli/main/assets/architecture.svg" alt="xhs-url-debugger-cli architecture" width="880" />
</p>

## セキュリティ・料金・ライセンス

ランタイム依存ゼロ・認証情報収集ゼロ・MIT ライセンス（詳細: [SECURITY.md](./SECURITY.md)）。従量課金 USD カタログ（138 プラットフォーム / 1,142 機能・月額基本料 `$0`・失敗リクエスト `$0`）: [everyinfra.com/agents.md](https://everyinfra.com/agents.md?ref=d2-xhsdbg-b-b1) · [アカウント作成](https://everyinfra.com/en/xiaohongshu-api?ref=d2-xhsdbg-b-b1)。

<!-- mcp-name: io.github.open-data-benchmarks/xhs-url-debugger-cli -->
