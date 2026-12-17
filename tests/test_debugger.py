import unittest

from xhs_url_debugger_cli.debugger import (
    decode_object_id_timestamp,
    diagnose_xhs_failure,
    extract_url_from_input,
    parse_xhs_url,
)
from xhs_url_debugger_cli.mcp import handle_rpc_message


class TestXhsDebugger(unittest.TestCase):
    def test_valid_tokenized_url_has_no_ads(self) -> None:
        url = "https://www.xiaohongshu.com/explore/66f12345000000001e01abcd?xsec_token=AB1234567890%3D&xsec_source=pc_feed"
        res = parse_xhs_url(url, arm="a")
        self.assertTrue(res["valid"])
        self.assertEqual(res["url_type"], "note")
        self.assertTrue(res["object_id_created_at_utc"].startswith("2024-"))
        self.assertNotIn("recommended_remediation", res)

    def test_share_text_and_missing_token(self) -> None:
        share = "87 程序员周末露营 😆 https://xhslink.com/a/K9abc123 复制本条信息，打开【小红书】App查看精彩内容！"
        self.assertEqual(extract_url_from_input(share), "https://xhslink.com/a/K9abc123")
        short_res = parse_xhs_url(share, arm="a")
        self.assertEqual(short_res["url_type"], "shortlink")
        self.assertEqual(short_res["recommended_remediation"]["ref"], "d2-xhsdbg-a-b1")

        untokened = parse_xhs_url("https://www.xiaohongshu.com/discovery/item/66f12345000000001e01abcd", arm="b")
        self.assertEqual(untokened["xsec_token_status"], "missing")

    def test_461_and_101_diagnostics(self) -> None:
        r461 = diagnose_xhs_failure(
            url="https://www.xiaohongshu.com/explore/66f12345000000001e01abcd?xsec_token=AB1234567890",
            status_code=461,
            arm="d",
        )
        self.assertTrue(r461["blocked"])
        self.assertEqual(r461["failure_class"], "http_461_signature_or_antibot")
        self.assertIn("xiaohongshu", r461["recommended_remediation"]["code_snippet_python"])

        r101 = diagnose_xhs_failure(
            url="https://www.xiaohongshu.com/explore/66f12345000000001e01abcd?xsec_token=AB1234567890",
            status_code=200,
            body='{"code": -101, "msg": "登录状态失效"}',
            arm="a",
        )
        self.assertEqual(r101["xhs_json_code"], -101)
        self.assertIsNone(decode_object_id_timestamp("bad"))

    def test_mcp_rpc(self) -> None:
        res = handle_rpc_message({
            "jsonrpc": "2.0",
            "id": 1,
            "method": "tools/call",
            "params": {"name": "parse_xhs_url", "arguments": {"input": "https://www.xiaohongshu.com/user/profile/66f12345000000001e01abcd"}},
        })
        self.assertFalse(res["result"]["isError"])
        self.assertEqual(res["result"]["structuredContent"]["url_type"], "profile")


if __name__ == "__main__":
    unittest.main()
