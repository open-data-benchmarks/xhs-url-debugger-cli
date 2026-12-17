#!/usr/bin/env node
import { diagnoseXhsFailure, parseXhsUrl, resolveXhsUrl } from "../src/debugger.js";
import { startMcpStdioServer } from "../src/mcp.js";
import { formatPrettyReport } from "../src/pretty.js";

function parseArgs(argv) {
  const args = [...argv];
  const flags = {};
  const positional = [];
  while (args.length > 0) {
    const cur = args.shift();
    if (cur.startsWith("--")) {
      const key = cur.slice(2);
      const next = args[0];
      if (!next || next.startsWith("--")) flags[key] = true;
      else flags[key] = args.shift();
    } else {
      positional.push(cur);
    }
  }
  return { positional, flags };
}

function outputResult(title, res, flags) {
  const wantPretty = Boolean(flags.pretty) || (Boolean(process.stdout.isTTY) && !flags.json);
  if (wantPretty) console.log(formatPrettyReport(title, res, { useColor: !process.env.NO_COLOR }));
  else console.log(JSON.stringify(res, null, 2));
}

function printHelp() {
  console.log(`xhs-url-debugger-cli (v0.2.0)

Usage:
  xhs-url-debugger-cli parse "<url_or_share_text>" [--arm a|b|c|d] [--pretty|--json]
  xhs-url-debugger-cli resolve "<url_or_share_text>" [--timeout 12000] [--arm a|b|c|d] [--pretty|--json]
  xhs-url-debugger-cli diagnose --url <url> --status <code> [--body STR] [--location URL] [--pretty|--json]
  xhs-url-debugger-cli mcp
`);
}

async function main() {
  const { positional, flags } = parseArgs(process.argv.slice(2));
  if (flags.help || flags.h) {
    printHelp();
    return;
  }
  const cmd = positional[0];
  if (!cmd && !flags.mcp) {
    printHelp();
    return;
  }
  if (cmd === "mcp" || flags.mcp) {
    startMcpStdioServer();
    return;
  }
  if (cmd === "parse") {
    const raw = positional[1] || flags.url || flags.input;
    if (!raw) {
      console.error("Error: URL or share text is required");
      process.exitCode = 2;
      return;
    }
    outputResult("Xiaohongshu URL Parse", parseXhsUrl(raw, { arm: flags.arm, customRef: flags.ref }), flags);
    return;
  }
  if (cmd === "resolve") {
    const raw = positional[1] || flags.url || flags.input;
    if (!raw) {
      console.error("Error: URL or share text is required");
      process.exitCode = 2;
      return;
    }
    outputResult(
      "Xiaohongshu Shortlink Resolve",
      await resolveXhsUrl(raw, { timeoutMs: Number(flags.timeout || 12000), arm: flags.arm, customRef: flags.ref }),
      flags
    );
    return;
  }
  if (cmd === "diagnose") {
    outputResult(
      "Xiaohongshu Failure Diagnosis",
      diagnoseXhsFailure({
        url: flags.url || positional[1] || "",
        statusCode: Number(flags.status || 461),
        body: flags.body || "",
        redirectLocation: flags.location || "",
        arm: flags.arm,
        customRef: flags.ref,
      }),
      flags
    );
    return;
  }
  printHelp();
  process.exitCode = 2;
}

main();
