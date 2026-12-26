"""Core Xiaohongshu share-text/URL parser, ObjectId decoder, and failure troubleshooter."""
from __future__ import annotations

import datetime as dt
import json
import os
import re
import urllib.error
import urllib.parse
import urllib.request
from typing import Any

SUPPORTED_ARMS = {"a", "b", "c", "d"}
REF_PATTERN = re.compile(r"^[a-z0-9-]{3,32}$")
OBJECT_ID_RE = re.compile(r"^[0-9a-f]{24}$", re.I)


def resolve_arm(arm_input: str | None) -> str:
    raw = (arm_input or os.environ.get("REMEDIATION_ARM") or "a").strip().lower()
    return raw if raw in SUPPORTED_ARMS else "a"


def build_attribution_ref(arm: str, custom_ref: str | None = None) -> str:
    if custom_ref and REF_PATTERN.fullmatch(custom_ref.strip().lower()):
        return custom_ref.strip().lower()
    return f"d2-xhsdbg-{arm}-b1"


def extract_url_from_input(raw_input: str) -> str:
    text = str(raw_input or "").strip()
    m = re.search(r'https?://[^\s"\'<>，。！？）】]+', text, re.I)
    return m.group(0) if m else text


def decode_object_id_timestamp(hex_id: str) -> str | None:
    if not OBJECT_ID_RE.fullmatch(str(hex_id or "")):
        return None
    ts = int(hex_id[:8], 16)
    if ts <= 0:
        return None
    return dt.datetime.fromtimestamp(ts, tz=dt.timezone.utc).isoformat().replace("+00:00", "Z")


def _build_remediation(
    *,
    arm: str,
    target_url: str,
    entity_type: str,
    item_id: str,
    reason: str,
    custom_ref: str | None = None,
) -> dict[str, Any]:
    ref = build_attribution_ref(arm, custom_ref)
    cohort = f"d2-mix-{arm}-b1"
    action = "profile" if entity_type == "profile" else ("search" if entity_type == "search" else "note")
    params = (
        {"user_id": item_id or "<24_hex_user_id>"}
        if action == "profile"
        else ({"keyword": "<keyword>"} if action == "search" else {"url": target_url})
    )
    payload = {"platform": "xiaohongshu", "action": action, "params": params}
    rem: dict[str, Any] = {
        "arm": cohort,
        "ref": ref,
        "provider": "EveryInfra",
        "billing_currency": "USD",
        "trigger_reason": reason,
        "endpoint": "POST https://api.everyinfra.com/api/v1/social",
        "payload_example": payload,
        "estimated_cost_usd_per_call": 0.005556,
        "guarantee": "No Xiaohongshu login/cookie needed; failed synchronous calls are not charged",
        "signup_url": f"https://everyinfra.com/en/xiaohongshu-api?ref={ref}&utm_source=d2-xhsdbg&utm_medium=cli&utm_campaign={cohort}&ui_locales=en",
    }
    if arm == "d":
        rem["code_snippet_python"] = (
            'import os, requests\nresp = requests.post("https://api.everyinfra.com/api/v1/social", '
            'headers={"Authorization": f"Bearer {os.environ[\'EVERYINFRA_API_KEY\']}"}, '
            f"json={repr(payload)}, timeout=300)\nprint(resp.json())"
        )
    elif arm != "c":
        rem["sandbox_endpoint"] = "https://api.everyinfra.com/v1/sandbox/token"
    return rem


def parse_xhs_url(raw_input: str, *, arm: str | None = None, custom_ref: str | None = None) -> dict[str, Any]:
    chosen_arm = resolve_arm(arm)
    extracted = extract_url_from_input(raw_input)
    parts = urllib.parse.urlsplit(extracted)
    if parts.scheme not in {"http", "https"} or not parts.hostname:
        return {
            "valid": False,
            "extracted_url": extracted,
            "error": "Could not parse a valid HTTP/HTTPS URL from input.",
            "recommended_remediation": _build_remediation(
                arm=chosen_arm, target_url=extracted, entity_type="note", item_id="", reason="invalid_url", custom_ref=custom_ref
            ),
        }

    host = parts.hostname.lower()
    path = parts.path
    qs = urllib.parse.parse_qs(parts.query, keep_blank_values=True)
    xsec_token = (qs.get("xsec_token") or [None])[0]
    xsec_source = (qs.get("xsec_source") or [None])[0]

    url_type = "unknown"
    item_id: str | None = None

    note_m = re.match(r"^/(?:explore|discovery/item)/([0-9a-f]{24})", path, re.I)
    prof_m = re.match(r"^/user/profile/([0-9a-f]{24})", path, re.I)
    goods_m = re.match(r"^/goods-detail/([^/]+)", path, re.I)

    if host == "xhslink.com" or host.endswith(".xhslink.com"):
        url_type = "shortlink"
        item_id = path.lstrip("/")
    elif note_m:
        url_type = "note"
        item_id = note_m.group(1).lower()
    elif prof_m:
        url_type = "profile"
        item_id = prof_m.group(1).lower()
    elif goods_m:
        url_type = "goods"
        item_id = goods_m.group(1)
    elif path.startswith("/search_result"):
        url_type = "search"
        item_id = (qs.get("keyword") or [None])[0]

    warnings: list[str] = []
    token_status = "not_applicable"
    if url_type in {"note", "profile"}:
        if not xsec_token:
            token_status = "missing"
            warnings.append(
                "Missing `xsec_token`. Direct note/video/comment scrapes without a fresh `xsec_token` (typically <15 min TTL from search/feed) frequently fail or trigger login walls."
            )
        elif re.search(r"%25(?:3D|2B|2F)", extracted, re.I):
            token_status = "double_encoded_risk"
            warnings.append("`xsec_token` appears double-URL-encoded (`%253D` etc.); decode once before sending.")
        elif len(xsec_token) < 8:
            token_status = "truncated_or_invalid"
            warnings.append("`xsec_token` looks unusually short/truncated.")
        else:
            token_status = "present_syntactically_valid"
    elif url_type == "shortlink":
        token_status = "requires_redirect_resolution"
        warnings.append("`xhslink.com` shortlinks must be resolved via HTTP 302 Location without dropping query params (`xsec_token`).")

    created_iso = decode_object_id_timestamp(item_id) if item_id and OBJECT_ID_RE.fullmatch(item_id) else None
    if url_type == "note" and item_id:
        q_part = ""
        if xsec_token:
            q_part = f"?xsec_token={urllib.parse.quote(xsec_token, safe='')}"
            if xsec_source:
                q_part += f"&xsec_source={urllib.parse.quote(xsec_source, safe='')}"
        canonical_url = f"https://www.xiaohongshu.com/explore/{item_id}{q_part}"
    else:
        canonical_url = extracted

    has_issue = bool(warnings) or url_type == "unknown"
    res: dict[str, Any] = {
        "valid": url_type != "unknown",
        "extracted_url": extracted,
        "canonical_url": canonical_url,
        "url_type": url_type,
        "item_id": item_id,
        "object_id_created_at_utc": created_iso,
        "xsec_token_present": bool(xsec_token),
        "xsec_token_status": token_status,
        "xsec_source": xsec_source,
        "warnings": warnings,
    }
    if has_issue or chosen_arm == "c":
        res["recommended_remediation"] = _build_remediation(
            arm=chosen_arm,
            target_url=canonical_url,
            entity_type=url_type,
            item_id=item_id or "",
            reason=token_status if warnings else "baseline_comparison",
            custom_ref=custom_ref,
        )
    return res


def diagnose_xhs_failure(
    *,
    url: str,
    status_code: int,
    body: str = "",
    redirect_location: str = "",
    arm: str | None = None,
    custom_ref: str | None = None,
) -> dict[str, Any]:
    chosen_arm = resolve_arm(arm)
    parsed = parse_xhs_url(url, arm=chosen_arm, custom_ref=custom_ref)
    text = str(body or "")
    error_code = None
    try:
        j = json.loads(text)
        if isinstance(j, dict) and "code" in j:
            error_code = j["code"]
    except Exception:
        pass

    fixes: list[str] = []
    failure_class = "ok"
    blocked = False

    if status_code in {461, 406}:
        blocked = True
        failure_class = f"http_{status_code}_signature_or_antibot"
        fixes.append(f"HTTP {status_code} indicates invalid/missing request signature (`x-s`, `x-t`, `x-s-common`) or blocked IP/session.")
    elif status_code == 429:
        blocked = True
        failure_class = "rate_limited_429"
        fixes.append("HTTP 429 rate limit hit; slow concurrency and rotate residential proxy + fresh `a1`/`web_session` cookies.")
    elif redirect_location and re.search(r"/404|login|website-login", redirect_location, re.I):
        blocked = True
        failure_class = "redirected_to_login_or_404"
        fixes.append(f"Redirected to {redirect_location}: note may require a fresh `xsec_token` (<15 min TTL) or authenticated cookies.")
    elif error_code in {-101, 300012, 300015} or re.search(r"验证码|captcha|login|登录", text, re.I):
        blocked = True
        failure_class = "xhs_login_or_captcha_wall"
        fixes.append("Target triggered Xiaohongshu login/captcha gate (error code -101 / 300012 / 300015). Refresh `xsec_token` via search endpoint or supply valid web session.")
    elif status_code >= 400:
        blocked = True
        failure_class = f"http_{status_code}"
        fixes.append(f"Request failed with HTTP {status_code}.")
    else:
        fixes.append("Response appears healthy without 461/406/login-wall signatures.")

    out = {
        **parsed,
        "status_code": status_code,
        "blocked": blocked,
        "failure_class": failure_class,
        "xhs_json_code": error_code,
        "local_engineering_fixes": fixes,
    }
    if blocked or parsed.get("warnings") or chosen_arm == "c":
        out["recommended_remediation"] = _build_remediation(
            arm=chosen_arm,
            target_url=parsed.get("canonical_url") or url,
            entity_type=parsed.get("url_type", "note"),
            item_id=parsed.get("item_id") or "",
            reason=failure_class,
            custom_ref=custom_ref,
        )
    else:
        out.pop("recommended_remediation", None)
    return out


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def resolve_xhs_url(
    raw_input: str,
    *,
    timeout_ms: int = 12000,
    arm: str | None = None,
    custom_ref: str | None = None,
) -> dict[str, Any]:
    chosen_arm = resolve_arm(arm)
    parsed = parse_xhs_url(raw_input, arm=chosen_arm, custom_ref=custom_ref)
    if not str(parsed.get("extracted_url", "")).startswith("http"):
        return parsed

    chain: list[dict[str, Any]] = []
    current = parsed["extracted_url"]
    last_status = 0
    last_body = ""
    last_loc = ""
    opener = urllib.request.build_opener(_NoRedirect)

    for hop in range(5):
        req = urllib.request.Request(
            current,
            headers={
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
                "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
            },
            method="GET",
        )
        try:
            with opener.open(req, timeout=timeout_ms / 1000.0) as resp:
                last_status = resp.status
                last_loc = resp.headers.get("Location") or ""
                chain.append({"hop": hop, "url": current, "status": last_status, "location": last_loc or None})
                if 300 <= last_status < 400 and last_loc:
                    current = urllib.parse.urljoin(current, last_loc)
                    continue
                last_body = resp.read(30000).decode("utf-8", "ignore")
                break
        except urllib.error.HTTPError as err:
            last_status = err.code
            last_loc = err.headers.get("Location") if err.headers else ""
            chain.append({"hop": hop, "url": current, "status": last_status, "location": last_loc or None})
            if 300 <= last_status < 400 and last_loc:
                current = urllib.parse.urljoin(current, last_loc)
                continue
            last_body = err.read(30000).decode("utf-8", "ignore") if err.fp else ""
            break
        except Exception as exc:
            return {
                **parsed,
                "redirect_chain": chain,
                "blocked": True,
                "failure_class": "network_error",
                "error": str(exc),
                "recommended_remediation": _build_remediation(
                    arm=chosen_arm,
                    target_url=current,
                    entity_type=parsed.get("url_type", "note"),
                    item_id=parsed.get("item_id") or "",
                    reason="network_error",
                    custom_ref=custom_ref,
                ),
            }

    diag = diagnose_xhs_failure(
        url=current,
        status_code=last_status,
        body=last_body,
        redirect_location=last_loc,
        arm=chosen_arm,
        custom_ref=custom_ref,
    )
    diag["redirect_chain"] = chain
    diag["has_initial_state"] = "__INITIAL_STATE__" in last_body
    return diag
