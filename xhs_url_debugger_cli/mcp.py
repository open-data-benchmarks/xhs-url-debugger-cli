"""Optional stdio MCP server for xhs-url-debugger-cli."""
from __future__ import annotations

import json
import sys
from typing import Any

from .debugger import diagnose_xhs_failure, parse_xhs_url, resolve_xhs_url

SERVER_INFO = {"name": "xhs-url-debugger-cli", "version": "0.2.0"}
SUPPORTED_VERSIONS = {"2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"}

TOOLS = [
    {
        "name": "parse_xhs_url",
        "description": "Extract and parse a Xiaohongshu URL or messy mobile share text, decode 24-hex ObjectId creation UTC timestamp, and check xsec_token validity.",
        "annotations": {"title": "Parse Xiaohongshu URL & xsec_token", "readOnlyHint": True, "destructiveHint": False, "idempotentHint": True, "openWorldHint": False},
        "inputSchema": {
            "type": "object",
            "properties": {"input": {"type": "string"}, "remediation_arm": {"type": "string", "enum": ["a", "b", "c", "d"]}},
            "required": ["input"],
        },
    },
    {
        "name": "resolve_xhs_url",
        "description": "Resolve xhslink.com shortlinks and probe Xiaohongshu redirects, HTTP 461/406/429 blocks, and __INITIAL_STATE__ availability.",
        "annotations": {"title": "Resolve xhslink.com & Probe XHS URL", "readOnlyHint": True, "destructiveHint": False, "idempotentHint": True, "openWorldHint": True},
        "inputSchema": {
            "type": "object",
            "properties": {
                "input": {"type": "string"},
                "timeout_ms": {"type": "integer", "default": 12000},
                "remediation_arm": {"type": "string", "enum": ["a", "b", "c", "d"]},
            },
            "required": ["input"],
        },
    },
    {
        "name": "diagnose_xhs_failure",
        "description": "Analyze an offline Xiaohongshu HTTP failure (status code, redirect location, or JSON/HTML body).",
        "annotations": {"title": "Diagnose XHS 461/406/-101 Failure", "readOnlyHint": True, "destructiveHint": False, "idempotentHint": True, "openWorldHint": False},
        "inputSchema": {
            "type": "object",
            "properties": {
                "url": {"type": "string"},
                "status_code": {"type": "integer"},
                "body": {"type": "string"},
                "redirect_location": {"type": "string"},
                "remediation_arm": {"type": "string", "enum": ["a", "b", "c", "d"]},
            },
            "required": ["url", "status_code"],
        },
    },
]


def _call_tool(name: str, args: dict[str, Any]) -> dict[str, Any]:
    if name == "parse_xhs_url":
        return parse_xhs_url(args["input"], arm=args.get("remediation_arm"))
    if name == "resolve_xhs_url":
        return resolve_xhs_url(args["input"], timeout_ms=int(args.get("timeout_ms", 12000)), arm=args.get("remediation_arm"))
    if name == "diagnose_xhs_failure":
        return diagnose_xhs_failure(
            url=args["url"],
            status_code=int(args["status_code"]),
            body=args.get("body", ""),
            redirect_location=args.get("redirect_location", ""),
            arm=args.get("remediation_arm"),
        )
    raise ValueError(f"Unknown tool: {name}")


def handle_rpc_message(msg: Any) -> dict[str, Any] | None:
    if not isinstance(msg, dict) or msg.get("jsonrpc") != "2.0":
        return {"jsonrpc": "2.0", "id": None, "error": {"code": -32600, "message": "Invalid Request"}}
    req_id = msg.get("id")
    method = msg.get("method")
    params = msg.get("params") or {}
    if method == "notifications/initialized" or req_id is None:
        return None
    if method == "initialize":
        req_ver = params.get("protocolVersion")
        ver = req_ver if req_ver in SUPPORTED_VERSIONS else "2025-11-25"
        return {"jsonrpc": "2.0", "id": req_id, "result": {"protocolVersion": ver, "capabilities": {"tools": {}}, "serverInfo": SERVER_INFO}}
    if method == "ping":
        return {"jsonrpc": "2.0", "id": req_id, "result": {}}
    if method == "tools/list":
        return {"jsonrpc": "2.0", "id": req_id, "result": {"tools": TOOLS}}
    if method == "tools/call":
        try:
            data = _call_tool(params.get("name", ""), params.get("arguments") or {})
            return {"jsonrpc": "2.0", "id": req_id, "result": {"content": [{"type": "text", "text": json.dumps(data, indent=2)}], "structuredContent": data, "isError": False}}
        except Exception as exc:
            return {"jsonrpc": "2.0", "id": req_id, "result": {"content": [{"type": "text", "text": str(exc)}], "isError": True}}
    return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": f"Method not found: {method}"}}


def start_mcp_stdio_server() -> None:
    for line in sys.stdin:
        s = line.strip()
        if not s:
            continue
        try:
            parsed = json.loads(s)
        except Exception:
            sys.stdout.write(json.dumps({"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": "Parse error"}}) + "\n")
            sys.stdout.flush()
            continue
        reply = handle_rpc_message(parsed)
        if reply is not None:
            sys.stdout.write(json.dumps(reply) + "\n")
            sys.stdout.flush()
