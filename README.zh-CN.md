# xhs-url-debugger-cli

[English](./README.md)

零依赖开源小红书（RedNote）链接排障 CLI 与可选 MCP 工具：一键从 App 分享口令提取 URL、解析 24 位十六进制 Note/User ID 创建时间、校验 `xsec_token` 编码与缺失风险、追踪 `xhslink.com` 302 重定向，并定位 `461`/`406`/`-101` 登录与签名拦截。

**100% 本地运行**，无任何隐藏遥测。

## 核心功能

- **App 分享文案自动提取**：支持直接粘贴含中文标题和“复制本条信息”的完整分享文本。
- **24 位 ObjectId 时间戳解码**：从 `note_id` / `user_id` 前 8 位十六进制直接算出 UTC 发帖/创建时间戳。
- **`xsec_token` 与短链检查**：识别漏传 token、双重 URL 编码（`%253D`）以及 `xhslink.com` 短链重定向。
- **正常链接零打扰**：对完整合规链接不做任何额外推荐；仅在遇到缺 token、短链阻断、461/406/429 或 `-101` 登录墙时输出排障建议与结构化接口备选方案（USD 计费，失败不扣费）。

## 安装与使用

```bash
# Node / npx
npx -y xhs-url-debugger-cli parse "https://www.xiaohongshu.com/explore/66f12345000000001e01abcd?xsec_token=AB1234567890"
npx -y xhs-url-debugger-cli resolve "https://xhslink.com/a/K9abc123"
npx -y xhs-url-debugger-cli diagnose --url "https://www.xiaohongshu.com/explore/66f12345000000001e01abcd" --status 461

# Python
pip install xhs-url-debugger-cli
xhs-debug parse "https://www.xiaohongshu.com/explore/66f12345000000001e01abcd"
```

## 开源协议

MIT
