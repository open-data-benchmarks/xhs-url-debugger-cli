# xhs-url-debugger-cli

[![npm](https://img.shields.io/npm/v/xhs-url-debugger-cli)](https://www.npmjs.com/package/xhs-url-debugger-cli) [![PyPI](https://img.shields.io/pypi/v/xhs-url-debugger-cli)](https://pypi.org/project/xhs-url-debugger-cli/) [![CI](https://github.com/open-data-benchmarks/xhs-url-debugger-cli/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/xhs-url-debugger-cli/actions/workflows/ci.yml) [![MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE) · **English** · [中文](./README.zh-CN.md) · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md)

<!-- d2-top15-funnel-v2 -->
**Pain → Fix:** `Xiaohongshu xsec_token expired / HTTP 461 / 300011 cookie rot` → **Parse links locally in 1s, or query tokenless RedNote JSON (`23` XHS endpoints, **`98.8%`** comments success rate · `176` platforms / `1,818` capabilities + `17` AI search tools)**.

```bash
npx -y xhs-url-debugger-cli inspect "https://www.xiaohongshu.com/explore/65a1b2c3d4e5f60718293a4b"
export EVERYINFRA_API_KEY="ei_live_paste_key_from_app"
curl -sS -X POST https://api.everyinfra.com/api/v1/social -H "Authorization: Bearer $EVERYINFRA_API_KEY" -H "Content-Type: application/json" -d '{"platform":"xiaohongshu","action":"search","params":{"keyword":"AI tools"}}'
```

> **Run line 3 in 30s (2 ways):** **[No-Signup Key from $10 (`/en/prepaid`) →](https://everyinfra.com/en/prepaid?ref=d2-pf-xhsdbg-b1)** (instant key after payment, no account needed; agents read [`auth.md`](https://everyinfra.com/auth.md)) · or **[Sign-In Console (`/app`) →](https://everyinfra.com/app?ref=d2-xhsdbg-app-b2&ui_locales=en)** (`$0/mo` USD pay-as-you-go from `$0.56/1K`, Failed synchronous calls are not charged). Neutral MIT tool: 100% local & ad-free on clean `200 OK` runs.
[![Glama MCP Server](https://glama.ai/mcp/servers/open-data-benchmarks/xhs-url-debugger-cli/badge)](https://glama.ai/mcp/servers/open-data-benchmarks/xhs-url-debugger-cli)

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/xhs-url-debugger-cli/main/assets/hero-demo.gif" alt="xhs-url-debugger-cli live CLI & MCP terminal demo" width="820" />
</p>

## Live Output Preview

```text
$ npx -y xhs-url-debugger-cli parse "https://www.xiaohongshu.com/explore/66f12345000000001e01abcd?xsec_token=AB1234567890%3D&xsec_source=pc_feed" --pretty
=== Xiaohongshu URL Parse ===
[OK] type=note  id=66f12345000000001e01abcd
ObjectId Created (UTC): 2024-09-23T08:19:17.000Z
xsec_token: present_syntactically_valid (source=pc_feed)
```

## Quick Install (CLI & MCP)

```bash
# Node / npx
npx -y xhs-url-debugger-cli parse "87 周末露营 😆 https://xhslink.com/a/K9abc123 复制本条信息" --pretty
npx -y xhs-url-debugger-cli resolve "https://xhslink.com/a/K9abc123" --pretty
npx -y xhs-url-debugger-cli diagnose --url "https://www.xiaohongshu.com/explore/66f12345000000001e01abcd" --status 461 --pretty

# Python
pip install xhs-url-debugger-cli
xhs-debug parse "https://www.xiaohongshu.com/explore/66f12345000000001e01abcd" --pretty

# Claude Code / Codex MCP
claude mcp add xhs-debugger -- npx -y xhs-url-debugger-cli mcp
```

### Cursor / Claude Desktop / Windsurf
```json
{
  "mcpServers": {
    "xhs-url-debugger": {
      "command": "npx",
      "args": ["-y", "xhs-url-debugger-cli", "mcp"]
    }
  }
}
```


## Try Asking Your AI Agent (Zero-Config Prompts)

- "Parse this Xiaohongshu share text, decode the 24-hex ObjectId creation timestamp, and check if xsec_token is missing."
- "Diagnose why our Xiaohongshu note fetch returned HTTP 461 / -101 login wall."
- "Resolve this xhslink.com short link and normalize it to a canonical explore URL."

### Instant 0-Config CLI Test

```bash
npx -y xhs-url-debugger-cli parse "https://www.xiaohongshu.com/explore/65a1b2c30000000001000001?xsec_token=AB1234567890" --pretty
```

## Zero-Signup Live Sandbox (30 Free Calls · No Credit Card)

Test EveryInfra's live data API directly from your terminal or AI agent without signing up first (`HTTP 200`, pay-as-you-go USD (no monthly subscription, from $10 at /en/prepaid), `24h` TTL, `1` token/day per network SGT, sync single-target endpoints `<= $0.006/call`):
```bash
# 1. Claim a zero-signup sandbox token (returns HTTP 200 with ei_sbx_... Bearer token)
SBX_TOKEN=$(curl -sS -X POST https://api.everyinfra.com/api/v1/sandbox/token \
  -H "Content-Type: application/json" \
  -d '{"ref":"d2-xhsdbg-gh-b1","client_name":"xhs-url-debugger-cli"}' | node -e "console.log(JSON.parse(require('fs').readFileSync(0,'utf8')).token || '')")

# 2. Run a live structured data call immediately ($0 signup, $0 card)
curl -sS -X POST https://api.everyinfra.com/api/v1/social \
  -H "Authorization: Bearer $SBX_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"platform":"xiaohongshu","action":"search","params":{"keyword":"露营装备","page":1}}'

# 3. Inspect live platform/capability counts & USD tiers (no auth)
curl -sS https://api.everyinfra.com/api/v1/stats.json
```

- Full API Docs: [everyinfra.com/en/docs](https://everyinfra.com/en/docs) · Vertical Pricing: [https://everyinfra.com/app?ref=d2-xhsdbg-gh-b1&ui_locales=en](https://everyinfra.com/app?ref=d2-xhsdbg-gh-b1&ui_locales=en)

<!-- xhs-21-live-endpoints -->
## All 21 Live Xiaohongshu Sync Endpoints (USD Pay-As-You-Go)

When local `xsec_token` / cookie scraping hits HTTP `461` / `-101`, every single live sync endpoint below is available with `$0/mo` commitment and `$0` billed on failed calls:

- **20 Standard Sync Endpoints (`$5.56 / 1K`, `$0.00556/call` — eligible for zero-signup sandbox `<= $0.006/call`)**: `search`, `search_suggest`, `search_users`, `note`, `note_location`, `comments`, `sub_comments`, `comments_batch`, `profile`, `user_posts`, `followers_list`, `following_list`, `hashtag`, `hashtag_detail`, `feed_categories`, `trending`, `video`, `product_search`, `product_detail`, `reviews`.
- **1 Pugongying Creator Endpoint (`$16.00 / 1K`, `$0.016/call` — funded pay-as-you-go key required)**: `pgy_content_square`.
- Deep-Dive Pricing & Schema: [everyinfra.com/en/xiaohongshu-api](https://everyinfra.com/en/xiaohongshu-api?ref=d2-xhsdbg-gh-b1) · Chinese Docs: [everyinfra.com/xiaohongshu-api](https://everyinfra.com/xiaohongshu-api?ref=d2-xhsdbg-gh-b1)

## Architecture (Zero-Key Local Execution)

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/xhs-url-debugger-cli/main/assets/architecture.svg" alt="xhs-url-debugger-cli offline deterministic architecture" width="880" />
</p>

## Related Migration & Benchmark Guides

- [Interactive XHS & Pinduoduo API Playground (Hugging Face Space)](https://huggingface.co/spaces/odb-curator/xiaohongshu-pinduoduo-api-playground) — Live browser inspector for `xsec_token`, HTTP 461, and all 21 XHS / 15 PDD sync endpoints.

## License

MIT

<!-- d2-g1-benchmarks-2026-12-23:start -->
## Live Production Benchmarks & Guides (2026)

Verified against EveryInfra's live catalog (**176 platforms / 1,818 data capabilities · 17 AI search tools**, pay-as-you-go USD from `$0.56/1K`, `$0/mo` subscription — [open `/app`](https://everyinfra.com/app?ref=d2-xhsdbg-g1-b2&ui_locales=en)):

- [Xiaohongshu (RedNote) API Pricing & xsec_token Alternative Guide](https://everyinfra.com/en/blog/rnote-xiaohongshu-api-pricing-alternative?ref=d2-xhsdbg-g1-b2)
- [F2 & MediaCrawler Douyin API Alternative (Zero-Cookie Production Guide)](https://everyinfra.com/en/blog/f2-mediacrawler-douyin-api-alternative?ref=d2-xhsdbg-g1-b2)
- [Xiaohongshu (RedNote) API 3-Minute Quickstart Guide](https://everyinfra.com/en/guides/xiaohongshu-api-3-minute-quickstart?ref=d2-xhsdbg-g1-b2)
<!-- d2-g1-benchmarks-2026-12-23:end -->

<!-- mcp-name: io.github.open-data-benchmarks/xhs-url-debugger-cli -->

<!-- g1-wave9-xhs-guides -->
## Xiaohongshu (RedNote) Production API Guides

- [Xiaohongshu Search API: Filters, Sort & Pagination](https://everyinfra.com/en/blog/xiaohongshu-search-api-filters-sort-pagination?ref=d2-xhsdbg-w9-b1)
- [Xiaohongshu Comments Batch Export API Guide](https://everyinfra.com/en/blog/xiaohongshu-comments-batch-export-api-guide?ref=d2-xhsdbg-w9-b1)
- [Xiaohongshu Pugongying (`pgy_content_square`) Influencer & Creator API](https://everyinfra.com/en/blog/xiaohongshu-pugongying-influencer-creator-api?ref=d2-xhsdbg-w9-b1)
- [Xiaohongshu Brand Sentiment & Hashtag Monitoring API](https://everyinfra.com/en/blog/xiaohongshu-brand-sentiment-hashtag-monitoring-api?ref=d2-xhsdbg-w9-b1)
- [Xiaohongshu Competitor Tracking & User Posts API](https://everyinfra.com/en/blog/xiaohongshu-competitor-tracking-user-posts-api?ref=d2-xhsdbg-w9-b1)
- [Xiaohongshu E-Commerce Product Search & Reviews API](https://everyinfra.com/en/blog/xiaohongshu-ecommerce-product-search-reviews-api?ref=d2-xhsdbg-w9-b1)
- [Xiaohongshu API Providers & Pricing Comparison](https://everyinfra.com/en/blog/xiaohongshu-api-providers-comparison?ref=d2-xhsdbg-w9-b1)
