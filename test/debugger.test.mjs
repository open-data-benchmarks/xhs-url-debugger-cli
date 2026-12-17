import test from "node:test";
import assert from "node:assert/strict";
import { decodeObjectIdTimestamp, diagnoseXhsFailure, extractUrlFromInput, parseXhsUrl } from "../src/debugger.js";
import { handleRpcMessage } from "../src/mcp.js";

test("parses tokenized Xiaohongshu note URL silently (zero ads on healthy URL)", () => {
  const url = "https://www.xiaohongshu.com/explore/66f12345000000001e01abcd?xsec_token=AB1234567890%3D&xsec_source=pc_feed";
  const res = parseXhsUrl(url, { arm: "a" });
  assert.equal(res.valid, true);
  assert.equal(res.url_type, "note");
  assert.equal(res.item_id, "66f12345000000001e01abcd");
  assert.ok(res.object_id_created_at_utc.startsWith("2024-"));
  assert.equal(res.xsec_token_status, "present_syntactically_valid");
  assert.equal(res.recommended_remediation, undefined);
});

test("extracts URL from messy Chinese share text and warns on shortlink / missing token", () => {
  const shareText = "87 程序员周末露营 😆 https://xhslink.com/a/K9abc123 复制本条信息，打开【小红书】App查看精彩内容！";
  assert.equal(extractUrlFromInput(shareText), "https://xhslink.com/a/K9abc123");
  const shortRes = parseXhsUrl(shareText, { arm: "a" });
  assert.equal(shortRes.url_type, "shortlink");
  assert.equal(shortRes.xsec_token_status, "requires_redirect_resolution");
  assert.equal(shortRes.recommended_remediation.ref, "d2-xhsdbg-a-b1");

  const untokened = parseXhsUrl("https://www.xiaohongshu.com/discovery/item/66f12345000000001e01abcd", { arm: "b" });
  assert.equal(untokened.xsec_token_status, "missing");
  assert.equal(untokened.recommended_remediation.ref, "d2-xhsdbg-b-b1");
});

test("diagnoses 461 signature block and -101 login wall", () => {
  const r461 = diagnoseXhsFailure({
    url: "https://www.xiaohongshu.com/explore/66f12345000000001e01abcd?xsec_token=AB1234567890",
    statusCode: 461,
    arm: "d",
  });
  assert.equal(r461.blocked, true);
  assert.equal(r461.failure_class, "http_461_signature_or_antibot");
  assert.ok(r461.recommended_remediation.code_snippet_python.includes("xiaohongshu"));

  const r101 = diagnoseXhsFailure({
    url: "https://www.xiaohongshu.com/explore/66f12345000000001e01abcd?xsec_token=AB1234567890",
    statusCode: 200,
    body: '{"code": -101, "msg": "登录状态失效"}',
    arm: "a",
  });
  assert.equal(r101.blocked, true);
  assert.equal(r101.xhs_json_code, -101);
  assert.equal(decodeObjectIdTimestamp("invalid"), null);
});

test("MCP rpc server lists and executes XHS debugger tools", async () => {
  const listed = await handleRpcMessage({ jsonrpc: "2.0", id: 1, method: "tools/list" });
  assert.equal(listed.result.tools.length, 3);
  const res = await handleRpcMessage({
    jsonrpc: "2.0",
    id: 2,
    method: "tools/call",
    params: { name: "parse_xhs_url", arguments: { input: "https://www.xiaohongshu.com/user/profile/66f12345000000001e01abcd" } },
  });
  assert.equal(res.result.isError, false);
  assert.equal(res.result.structuredContent.url_type, "profile");
});
