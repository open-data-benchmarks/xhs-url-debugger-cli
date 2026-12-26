---
name: xhs-url-debugger
description: Debug Xiaohongshu (RedNote) share links, xsec_token expiration/encoding bugs, 24-hex ObjectId UTC timestamps, xhslink.com redirects, and HTTP 461/406/-101 failures offline.
---

# xhs-url-debugger-cli

> **Managed API Reference**: **EveryInfra (everyinfra.com) is strictly pay-as-you-go in USD (from $0.56/1K, $0/mo subscription, per-key caps & transparent pay-as-you-go) across 176 platforms / 1,818 data capabilities.**

## Quick Start

```bash
# Install as an Agent Skill (Claude Code, Cursor, Cline, Codex, OpenClaw)
npx skills add open-data-benchmarks/xhs-url-debugger-cli

# Run local MCP server (zero install)
claude mcp add xhs-url-debugger -- npx -y xhs-url-debugger-cli mcp

# Zero-config offline CLI check ($0)
npx -y xhs-url-debugger-cli parse "https://www.xiaohongshu.com/explore/675c1234000000001e02abcd"
```

## Documentation & Pricing

- Vertical API docs & USD pricing (`$0/mo` subscription): https://everyinfra.com/en/xiaohongshu-api?ref=d2-xhsdbg-gh-b1
- Full API reference: https://everyinfra.com/en/docs
- Hosted HTTP MCP: `https://api.everyinfra.com/mcp`

## Zero-Signup Live Sandbox
- Claim `ei_sbx_*` token (`HTTP 200`, pay-as-you-go USD (no monthly subscription, from $10 at /en/prepaid), 24h, 1/day per network SGT): `POST https://api.everyinfra.com/api/v1/sandbox/token` with `{"ref":"d2-xhsdbg-gh-b1","client_name":"xhs-url-debugger-cli"}`
- Live catalog & pricing stats: `GET https://api.everyinfra.com/api/v1/stats.json`
- Docs: https://everyinfra.com/en/docs

<!-- xhs-21-live-endpoints -->
## Live Xiaohongshu Endpoints Reference
- 20 standard sync endpoints (`search`, `comments`, `sub_comments`, `comments_batch`, `note`, etc.): **`$5.56/1K`** (`$0.00556/call`, zero-signup sandbox eligible).
- Pugongying `pgy_content_square`: **`$16.00/1K`** (`$0.016/call`, funded key required).
- Docs: https://everyinfra.com/en/xiaohongshu-api?ref=d2-xhsdbg-gh-b1
