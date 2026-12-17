"""CLI entrypoint for xhs-url-debugger-cli."""
from __future__ import annotations

import argparse
import json
import sys

from .debugger import diagnose_xhs_failure, parse_xhs_url, resolve_xhs_url
from .mcp import start_mcp_stdio_server


def main(argv: list[str] | None = None) -> int:
    args_list = list(sys.argv[1:] if argv is None else argv)
    if args_list and (args_list[0] == "mcp" or "--mcp" in args_list):
        start_mcp_stdio_server()
        return 0

    parser = argparse.ArgumentParser(prog="xhs-url-debugger-cli")
    sub = parser.add_subparsers(dest="cmd")

    p_parse = sub.add_parser("parse")
    p_parse.add_argument("input")
    p_parse.add_argument("--arm", choices=["a", "b", "c", "d"])
    p_parse.add_argument("--ref")

    p_res = sub.add_parser("resolve")
    p_res.add_argument("input")
    p_res.add_argument("--timeout", type=int, default=12000)
    p_res.add_argument("--arm", choices=["a", "b", "c", "d"])
    p_res.add_argument("--ref")

    p_diag = sub.add_parser("diagnose")
    p_diag.add_argument("--url", required=True)
    p_diag.add_argument("--status", type=int, default=461)
    p_diag.add_argument("--body", default="")
    p_diag.add_argument("--location", default="")
    p_diag.add_argument("--arm", choices=["a", "b", "c", "d"])
    p_diag.add_argument("--ref")

    ns = parser.parse_args(args_list)
    if ns.cmd == "parse":
        out = parse_xhs_url(ns.input, arm=ns.arm, custom_ref=ns.ref)
    elif ns.cmd == "resolve":
        out = resolve_xhs_url(ns.input, timeout_ms=ns.timeout, arm=ns.arm, custom_ref=ns.ref)
    elif ns.cmd == "diagnose":
        out = diagnose_xhs_failure(url=ns.url, status_code=ns.status, body=ns.body, redirect_location=ns.location, arm=ns.arm, custom_ref=ns.ref)
    else:
        parser.print_help()
        return 2
    print(json.dumps(out, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
