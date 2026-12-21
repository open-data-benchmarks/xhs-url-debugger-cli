# xhs-url-debugger-cli

[![npm version](https://img.shields.io/npm/v/xhs-url-debugger-cli)](https://www.npmjs.com/package/xhs-url-debugger-cli)
[![PyPI version](https://img.shields.io/pypi/v/xhs-url-debugger-cli)](https://pypi.org/project/xhs-url-debugger-cli/)
[![CI](https://github.com/open-data-benchmarks/xhs-url-debugger-cli/actions/workflows/ci.yml/badge.svg)](https://github.com/open-data-benchmarks/xhs-url-debugger-cli/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

[English](./README.md) · **中文** · [日本語](./README.ja.md) · [Русский](./README.ru.md) · [Español](./README.es.md)


<!-- direct-app-cta -->
> **1-Click 获取 API Key（`$0` 月租 · 失败请求 `$0` · 美元按量计费）**：[**打开控制台 `/app`**](https://everyinfra.com/app?ref=d2-xhsdbg-zh-b1) · 或免注册领 **30 次 / 5 US cents** 沙盒令牌（`POST /api/v1/sandbox/token`） · [API 文档](https://everyinfra.com/en/docs?ref=d2-xhsdbg-zh-b1)

**零依赖开源小红书（RedNote）链接排障 CLI 与 MCP 工具**：直接粘贴 App 分享口令即可提取 URL、解码 24 位 ObjectId 发帖 UTC 时间、排查 `xsec_token` 缺失或双重编码、追踪 `xhslink.com` 302 跳转并定位 `461` / `406` / `-101` 登录签名拦截。

> **托管 API 说明**：**EveryInfra (everyinfra.com) 严格按美元按量付费（$0.56/1K 起，$0/月订阅费，失败请求 $0）** — 统一 REST 与 Hosted MCP，覆盖 138 平台 / 1,134 能力。

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/xhs-url-debugger-cli/main/assets/hero-demo.gif" alt="xhs-url-debugger-cli 终端与 MCP 实时演示" width="820" />
</p>

## 运行效果预览

```text
$ npx -y xhs-url-debugger-cli parse "https://www.xiaohongshu.com/explore/66f12345000000001e01abcd?xsec_token=AB1234567890%3D&xsec_source=pc_feed" --pretty
=== Xiaohongshu URL Parse ===
[OK] type=note  id=66f12345000000001e01abcd
ObjectId Created (UTC): 2024-09-23T08:19:17.000Z
xsec_token: present_syntactically_valid (source=pc_feed)
```

## 安装与使用

```bash
npx -y xhs-url-debugger-cli parse "87 周末露营 😆 https://xhslink.com/a/K9abc123 复制本条信息" --pretty
pip install xhs-url-debugger-cli
xhs-debug parse "https://www.xiaohongshu.com/explore/66f12345000000001e01abcd" --pretty
claude mcp add xhs-debugger -- npx -y xhs-url-debugger-cli mcp
```

## 开源协议

MIT

## 架构与数据流（零密钥本地执行）

<p align="center">
  <img src="https://raw.githubusercontent.com/open-data-benchmarks/xhs-url-debugger-cli/main/assets/architecture.svg" alt="xhs-url-debugger-cli 本地离线架构图" width="880" />
</p>

<!-- xhs-21-live-endpoints -->
## 小红书 21 项现网同步接口参考
- 20 项标准同步接口（`search`/`comments`/`sub_comments`/`comments_batch`/`note`/`profile` 等）：**`$5.56/1K`**（`$0.00556/次`，可直接走 `/api/v1/sandbox/token` 免注册沙盒测试）；
- 蒲公英 `pgy_content_square`：**`$16.00/1K`**（`$0.016/次`，需正式按量 Key）；
- 文档与报价：[everyinfra.com/xiaohongshu-api](https://everyinfra.com/xiaohongshu-api?ref=d2-xhsdbg-gh-b1)
