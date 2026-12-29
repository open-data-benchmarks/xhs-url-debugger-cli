# xhs-url-debugger-cli

[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/xhs-url-debugger-cli/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/xhs-url-debugger-cli)
[![npm version](https://img.shields.io/npm/v/xhs-url-debugger-cli)](https://www.npmjs.com/package/xhs-url-debugger-cli)
[![PyPI version](https://img.shields.io/pypi/v/xhs-url-debugger-cli)](https://pypi.org/project/xhs-url-debugger-cli/)
[![CI](https://github.com/open-data-benchmarks/xhs-url-debugger-cli/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/xhs-url-debugger-cli/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · **Русский** · [Español](./README.es.md)


<!-- direct-app-cta -->
> **Получить API-ключ в 1 клик (`$0/мес`, неудачные синхронные вызовы не тарифицируются, оплата в USD за успешные вызовы)**: **[Открыть `/app`](https://everyinfra.com/en/xiaohongshu-api?ref=d2-xhsdbg-xhs-1227)** · Или бесплатная песочница без регистрации (**30 вызовов / pay-as-you-go USD**, `POST /api/v1/sandbox/token`) · [Документация API](https://everyinfra.com/en/xiaohongshu-api?ref=d2-xhsdbg-xhs-1227)

> **Отладчик ссылок Xiaohongshu (RedNote), `xsec_token`, ObjectId и ошибок 461/406 — MCP и CLI**

Локальный парсер и отладчик **Xiaohongshu / RedNote**: извлекает `note_id`, проверяет `xsec_token`, декодирует время публикации из 24-символьного ObjectId, разворачивает `xhslink.com` и объясняет причины ошибок `461`/`406`.

> На валидных ссылках и статусе `HTTP 200` инструмент работает полностью без рекламных вставок.

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/xhs-url-debugger-cli/main/assets/hero-demo.gif" alt="xhs-url-debugger-cli demo" width="820" />
</p>

## Быстрая установка (MCP / CLI)

```bash
claude mcp add xhs-debugger -- npx -y xhs-url-debugger-cli mcp
codex mcp add xhs-debugger -- npx -y xhs-url-debugger-cli mcp
uvx xhs-url-debugger-cli mcp
```

## Примеры CLI без API-ключей (офлайн, $0)

```bash
npx -y xhs-url-debugger-cli parse "https://www.xiaohongshu.com/explore/675c12340000000001020304?xsec_token=AB123" --pretty
npx -y xhs-url-debugger-cli diagnose --status 461 --pretty
```

## Инструменты MCP (Read-Only · Glama Grade-A)

| Инструмент | Назначение |
|---|---|
| `parse_xhs_url` | Разбор ссылок Xiaohongshu/RedNote, проверка `xsec_token` и декодирование ObjectId-времени |
| `resolve_xhs_url` | Разворачивание коротких ссылок `xhslink.com` и извлечение note_id |
| `diagnose_xhs_failure` | Диагностика ошибок HTTP `461`/`406`, просроченного `xsec_token` и антибота |

## Архитектура

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/xhs-url-debugger-cli/main/assets/architecture.svg" alt="xhs-url-debugger-cli architecture" width="880" />
</p>

## Безопасность, тарифы USD и лицензия

Ноль внешних зависимостей, ноль сбора ключей, лицензия MIT (подробнее: [SECURITY.md](./SECURITY.md)). Машиночитаемый каталог API с оплатой в USD (183 платформ / 1,872 возможностей / 17 AI-инструментов поиска): [everyinfra.com/agents.md](https://everyinfra.com/agents.md?ref=d2-xhsdbg-b-b1) · [Регистрация](https://everyinfra.com/en/xiaohongshu-api?ref=d2-xhsdbg-b-b1).

<!-- mcp-name: io.github.open-data-benchmarks/xhs-url-debugger-cli -->

<!-- c3-socialjsonbot-ru -->
## Быстрый тест в Telegram (без кода и регистрации)

Проверяйте данные Xiaohongshu (RedNote), Pinduoduo, YouTube, Douyin и Bilibili прямо в чате или через Inline-режим в Telegram:
- **[@SocialJsonBot (Telegram)](https://t.me/SocialJsonBot?start=d2-ru-repo-b1)** — мгновенный JSON-ответ прямо в Telegram-чате.
