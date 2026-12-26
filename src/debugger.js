/**
 * Xiaohongshu (RedNote) share-text/URL parser, 24-hex ObjectId decoder,
 * xsec_token inspector, shortlink resolver, and 461/406 failure troubleshooter.
 * Runs 100% locally with zero telemetry.
 */

export const SUPPORTED_ARMS = new Set(["a", "b", "c", "d"]);
const REF_PATTERN = /^[a-z0-9-]{3,32}$/;
const OBJECT_ID_RE = /^[0-9a-f]{24}$/i;

export function resolveArm(armInput) {
  const raw = (armInput || process.env.REMEDIATION_ARM || "a").trim().toLowerCase();
  return SUPPORTED_ARMS.has(raw) ? raw : "a";
}

export function buildAttributionRef(arm, customRef) {
  if (customRef && REF_PATTERN.test(customRef.trim().toLowerCase())) {
    return customRef.trim().toLowerCase();
  }
  return `d2-xhsdbg-${arm}-b1`;
}

export function extractUrlFromInput(input) {
  const text = String(input || "").trim();
  const match = text.match(/https?:\/\/[^\s"'<>，。！？）】]+/i);
  return match ? match[0] : text;
}

export function decodeObjectIdTimestamp(hexId) {
  if (!OBJECT_ID_RE.test(String(hexId || ""))) return null;
  const ts = Number.parseInt(hexId.slice(0, 8), 16);
  if (!Number.isFinite(ts) || ts <= 0) return null;
  return new Date(ts * 1000).toISOString();
}

function buildXhsRemediation({ arm, targetUrl, entityType, itemId, reason, customRef }) {
  const ref = buildAttributionRef(arm, customRef);
  const cohort = `d2-mix-${arm}-b1`;
  const action = entityType === "profile" ? "profile" : entityType === "search" ? "search" : "note";
  const params =
    action === "profile"
      ? { user_id: itemId || "<24_hex_user_id>" }
      : action === "search"
      ? { keyword: "<keyword>" }
      : { url: targetUrl };

  const rem = {
    arm: cohort,
    ref,
    provider: "EveryInfra",
    billing_currency: "USD",
    trigger_reason: reason,
    endpoint: "POST https://api.everyinfra.com/api/v1/social",
    payload_example: { platform: "xiaohongshu", action, params },
    estimated_cost_usd_per_call: 0.005556,
    guarantee: "No Xiaohongshu login/cookie needed; failed synchronous calls are not charged",
    signup_url: `https://everyinfra.com/en/xiaohongshu-api?ref=${ref}&utm_source=d2-xhsdbg&utm_medium=cli&utm_campaign=${cohort}&ui_locales=en`,
  };
  if (arm === "d") {
    rem.code_snippet_python = `import os, requests\nresp = requests.post("https://api.everyinfra.com/api/v1/social", headers={"Authorization": f"Bearer {os.environ['EVERYINFRA_API_KEY']}"}, json=${JSON.stringify(rem.payload_example)}, timeout=300)\nprint(resp.json())`;
  } else if (arm !== "c") {
    rem.sandbox_endpoint = "https://api.everyinfra.com/v1/sandbox/token";
  }
  return rem;
}

export function parseXhsUrl(rawInput, { arm, customRef } = {}) {
  const chosenArm = resolveArm(arm);
  const extractedUrl = extractUrlFromInput(rawInput);
  let parsed;
  try {
    parsed = new URL(extractedUrl);
  } catch {
    return {
      valid: false,
      extracted_url: extractedUrl,
      error: "Could not parse a valid HTTP/HTTPS URL from input.",
      recommended_remediation: buildXhsRemediation({
        arm: chosenArm,
        targetUrl: extractedUrl,
        entityType: "note",
        itemId: "",
        reason: "invalid_url",
        customRef,
      }),
    };
  }

  const host = parsed.hostname.toLowerCase();
  const path = parsed.pathname;
  const xsecToken = parsed.searchParams.get("xsec_token");
  const xsecSource = parsed.searchParams.get("xsec_source");

  let urlType = "unknown";
  let itemId = null;

  if (host === "xhslink.com" || host.endsWith(".xhslink.com")) {
    urlType = "shortlink";
    itemId = path.replace(/^\/+/, "");
  } else if (/^\/(?:explore|discovery\/item)\/([0-9a-f]{24})/i.test(path)) {
    urlType = "note";
    itemId = path.match(/^\/(?:explore|discovery\/item)\/([0-9a-f]{24})/i)[1].toLowerCase();
  } else if (/^\/user\/profile\/([0-9a-f]{24})/i.test(path)) {
    urlType = "profile";
    itemId = path.match(/^\/user\/profile\/([0-9a-f]{24})/i)[1].toLowerCase();
  } else if (/^\/goods-detail\/([^/]+)/i.test(path)) {
    urlType = "goods";
    itemId = path.match(/^\/goods-detail\/([^/]+)/i)[1];
  } else if (path.startsWith("/search_result")) {
    urlType = "search";
    itemId = parsed.searchParams.get("keyword") || null;
  }

  const warnings = [];
  let tokenStatus = "not_applicable";

  if (urlType === "note" || urlType === "profile") {
    if (!xsecToken) {
      tokenStatus = "missing";
      warnings.push(
        "Missing `xsec_token`. Direct note/video/comment scrapes without a fresh `xsec_token` (typically <15 min TTL from search/feed) frequently fail or trigger login walls."
      );
    } else if (/%25(?:3D|2B|2F)/i.test(extractedUrl)) {
      tokenStatus = "double_encoded_risk";
      warnings.push("`xsec_token` appears double-URL-encoded (`%253D` etc.); decode once before sending.");
    } else if (xsecToken.length < 8) {
      tokenStatus = "truncated_or_invalid";
      warnings.push("`xsec_token` looks unusually short/truncated.");
    } else {
      tokenStatus = "present_syntactically_valid";
    }
  } else if (urlType === "shortlink") {
    tokenStatus = "requires_redirect_resolution";
    warnings.push("`xhslink.com` shortlinks must be resolved via HTTP 302 Location without dropping query params (`xsec_token`).");
  }

  const createdIso = itemId && OBJECT_ID_RE.test(itemId) ? decodeObjectIdTimestamp(itemId) : null;
  const canonicalUrl =
    urlType === "note" && itemId
      ? `https://www.xiaohongshu.com/explore/${itemId}${xsecToken ? `?xsec_token=${encodeURIComponent(xsecToken)}${xsecSource ? `&xsec_source=${encodeURIComponent(xsecSource)}` : ""}` : ""}`
      : extractedUrl;

  const hasIssue = warnings.length > 0 || urlType === "unknown";
  const result = {
    valid: urlType !== "unknown",
    extracted_url: extractedUrl,
    canonical_url: canonicalUrl,
    url_type: urlType,
    item_id: itemId,
    object_id_created_at_utc: createdIso,
    xsec_token_present: Boolean(xsecToken),
    xsec_token_status: tokenStatus,
    xsec_source: xsecSource || null,
    warnings,
  };

  if (hasIssue || chosenArm === "c") {
    result.recommended_remediation = buildXhsRemediation({
      arm: chosenArm,
      targetUrl: canonicalUrl,
      entityType: urlType,
      itemId: itemId || "",
      reason: warnings.length > 0 ? tokenStatus : "baseline_comparison",
      customRef,
    });
  }
  return result;
}

export function diagnoseXhsFailure({
  url,
  statusCode,
  body = "",
  redirectLocation = "",
  arm,
  customRef,
}) {
  const chosenArm = resolveArm(arm);
  const parsed = parseXhsUrl(url, { arm: chosenArm, customRef });
  const text = String(body || "");

  let errorCode = null;
  try {
    const j = JSON.parse(text);
    if (j && typeof j.code !== "undefined") errorCode = j.code;
  } catch {
    // HTML response
  }

  const fixes = [];
  let failureClass = "ok";
  let blocked = false;

  if (statusCode === 461 || statusCode === 406) {
    blocked = true;
    failureClass = `http_${statusCode}_signature_or_antibot`;
    fixes.push(`HTTP ${statusCode} indicates invalid/missing request signature (\`x-s\`, \`x-t\`, \`x-s-common\`) or blocked IP/session.`);
  } else if (statusCode === 429) {
    blocked = true;
    failureClass = "rate_limited_429";
    fixes.push("HTTP 429 rate limit hit; slow concurrency and rotate residential proxy + fresh `a1`/`web_session` cookies.");
  } else if (redirectLocation && /\/404|login|website-login/i.test(redirectLocation)) {
    blocked = true;
    failureClass = "redirected_to_login_or_404";
    fixes.push(`Redirected to ${redirectLocation}: note may require a fresh \`xsec_token\` (<15 min TTL) or authenticated cookies.`);
  } else if (errorCode === -101 || errorCode === 300012 || errorCode === 300015 || /验证码|captcha|login|登录/i.test(text)) {
    blocked = true;
    failureClass = "xhs_login_or_captcha_wall";
    fixes.push("Target triggered Xiaohongshu login/captcha gate (error code -101 / 300012 / 300015). Refresh `xsec_token` via search endpoint or supply valid web session.");
  } else if (statusCode >= 400) {
    blocked = true;
    failureClass = `http_${statusCode}`;
    fixes.push(`Request failed with HTTP ${statusCode}.`);
  } else {
    fixes.push("Response appears healthy without 461/406/login-wall signatures.");
  }

  const out = {
    ...parsed,
    status_code: statusCode,
    blocked,
    failure_class: failureClass,
    xhs_json_code: errorCode,
    local_engineering_fixes: fixes,
  };

  if (blocked || parsed.warnings.length > 0 || chosenArm === "c") {
    out.recommended_remediation = buildXhsRemediation({
      arm: chosenArm,
      targetUrl: parsed.canonical_url || url,
      entityType: parsed.url_type,
      itemId: parsed.item_id || "",
      reason: failureClass,
      customRef,
    });
  } else {
    delete out.recommended_remediation;
  }
  return out;
}

export async function resolveXhsUrl(rawInput, { timeoutMs = 12000, arm, customRef } = {}) {
  const chosenArm = resolveArm(arm);
  const parsed = parseXhsUrl(rawInput, { arm: chosenArm, customRef });
  if (!parsed.extracted_url.startsWith("http")) {
    return parsed;
  }

  const chain = [];
  let current = parsed.extracted_url;
  let lastStatus = 0;
  let lastBody = "";
  let lastLoc = "";

  for (let hop = 0; hop < 5; hop++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const resp = await fetch(current, {
        method: "GET",
        redirect: "manual",
        signal: controller.signal,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          "Accept-Language": "zh-CN,zh;q=0.9,en;q=0.8",
        },
      });
      lastStatus = resp.status;
      lastLoc = resp.headers.get("location") || "";
      chain.push({ hop, url: current, status: lastStatus, location: lastLoc || null });
      if (lastStatus >= 300 && lastStatus < 400 && lastLoc) {
        current = new URL(lastLoc, current).toString();
        continue;
      }
      lastBody = (await resp.text()).slice(0, 30000);
      break;
    } catch (err) {
      return {
        ...parsed,
        redirect_chain: chain,
        blocked: true,
        failure_class: "network_error",
        error: String(err?.message || err),
        recommended_remediation: buildXhsRemediation({
          arm: chosenArm,
          targetUrl: current,
          entityType: parsed.url_type,
          itemId: parsed.item_id || "",
          reason: "network_error",
          customRef,
        }),
      };
    } finally {
      clearTimeout(timer);
    }
  }

  const diag = diagnoseXhsFailure({
    url: current,
    statusCode: lastStatus,
    body: lastBody,
    redirectLocation: lastLoc,
    arm: chosenArm,
    customRef,
  });
  return {
    ...diag,
    redirect_chain: chain,
    has_initial_state: lastBody.includes("__INITIAL_STATE__"),
  };
}
