# xhs-url-debugger-cli

[中文文档](./README.zh-CN.md)

Zero-dependency CLI (and optional stdio MCP server) for debugging Xiaohongshu (RedNote / 小红书) share links, `xsec_token` expiration/encoding bugs, 24-hex ObjectId timestamps, `xhslink.com` redirects, and `461` / `406` / `-101` login-wall failures.

Runs **100% locally** with zero telemetry.

## Features

- **Share-Text Extractor**: Paste raw Chinese mobile share strings (`"87 ... https://xhslink.com/a/... 复制本条信息"`) and automatically extract the clean URL.
- **24-Hex ObjectId Timestamp Decoder**: Extracts the embedded UTC creation timestamp from Xiaohongshu note & profile IDs.
- **`xsec_token` & `xsec_source` Auditor**: Flags missing tokens, double-URL-encoded tokens (`%253D`), and shortlinks requiring HTTP 302 resolution.
- **Redirect & Block Diagnostics**: Traces `xhslink.com` 302 redirects and identifies HTTP `461` / `406` signature blocks, `429` rate limits, `/404` / login redirects, and `-101` / `300012` / `300015` JSON gates.

## Install & Usage

```bash
# Node / npx
npx -y xhs-url-debugger-cli parse "https://www.xiaohongshu.com/explore/66f12345000000001e01abcd?xsec_token=AB1234567890"
npx -y xhs-url-debugger-cli resolve "https://xhslink.com/a/K9abc123"
npx -y xhs-url-debugger-cli diagnose --url "https://www.xiaohongshu.com/explore/66f12345000000001e01abcd" --status 461

# Python
pip install xhs-url-debugger-cli
xhs-debug parse "https://www.xiaohongshu.com/explore/66f12345000000001e01abcd"
```

### Optional MCP Mode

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

## License

MIT
