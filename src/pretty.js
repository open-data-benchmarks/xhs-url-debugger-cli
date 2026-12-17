function c(text, code, useColor) {
  return useColor ? `\x1b[${code}m${text}\x1b[0m` : text;
}

export function formatPrettyReport(title, data, { useColor = true } = {}) {
  const lines = [c(c(`=== ${title} ===`, "36", useColor), "1", useColor)];
  const statusBadge = data.blocked ? c("[BLOCKED]", "31", useColor) : data.warnings?.length ? c("[WARN]", "33", useColor) : c("[OK]", "32", useColor);
  lines.push(`${statusBadge} type=${data.url_type || "-"}  id=${data.item_id || "-"}`);
  if (data.object_id_created_at_utc) lines.push(`ObjectId Created (UTC): ${data.object_id_created_at_utc}`);
  lines.push(`xsec_token: ${data.xsec_token_status || "-"} (source=${data.xsec_source || "-"})`);
  if (Array.isArray(data.warnings) && data.warnings.length > 0) {
    lines.push(c("Warnings:", "33", useColor));
    for (const w of data.warnings) lines.push(`  ! ${w}`);
  }
  if (Array.isArray(data.local_engineering_fixes) && data.local_engineering_fixes.length > 0) {
    lines.push(c("Engineering Fixes:", "1", useColor));
    for (const f of data.local_engineering_fixes) lines.push(`  * ${f}`);
  }
  if (data.recommended_remediation?.signup_url) {
    lines.push(`Fallback API ($0.005556 USD/call, no XHS login): ${data.recommended_remediation.signup_url}`);
  }
  lines.push(c("Tip: pass --json for machine-readable output.", "2", useColor));
  return lines.join("\n");
}
