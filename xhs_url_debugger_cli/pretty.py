from __future__ import annotations

from typing import Any


def _c(text: str, code: str, use_color: bool) -> str:
    return f"\033[{code}m{text}\033[0m" if use_color else text


def format_pretty_report(title: str, data: dict[str, Any], *, use_color: bool = True) -> str:
    lines: list[str] = [_c(_c(f"=== {title} ===", "36", use_color), "1", use_color)]
    if data.get("blocked"):
        badge = _c("[BLOCKED]", "31", use_color)
    elif data.get("warnings"):
        badge = _c("[WARN]", "33", use_color)
    else:
        badge = _c("[OK]", "32", use_color)
    lines.append(f"{badge} type={data.get('url_type', '-')}  id={data.get('item_id', '-')}")
    if data.get("object_id_created_at_utc"):
        lines.append(f"ObjectId Created (UTC): {data['object_id_created_at_utc']}")
    lines.append(f"xsec_token: {data.get('xsec_token_status', '-')} (source={data.get('xsec_source') or '-'})")
    if data.get("warnings"):
        lines.append(_c("Warnings:", "33", use_color))
        for w in data["warnings"]:
            lines.append(f"  ! {w}")
    if data.get("local_engineering_fixes"):
        lines.append(_c("Engineering Fixes:", "1", use_color))
        for f in data["local_engineering_fixes"]:
            lines.append(f"  * {f}")
    if (data.get("recommended_remediation") or {}).get("signup_url"):
        lines.append(f"Fallback API ($0.005556 USD/call, no XHS login): {data['recommended_remediation']['signup_url']}")
    lines.append(_c("Tip: pass --json for machine-readable output.", "2", use_color))
    return "\n".join(lines)
