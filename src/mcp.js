import readline from "node:readline";
import { diagnoseXhsFailure, parseXhsUrl, resolveXhsUrl } from "./debugger.js";

const SERVER_INFO = { name: "xhs-url-debugger-cli", version: "0.2.0" };
const SUPPORTED_VERSIONS = new Set(["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"]);

const TOOLS = [
  {
    name: "parse_xhs_url",
    description: "Extract and parse a Xiaohongshu URL or messy mobile share text, decode 24-hex ObjectId creation UTC timestamp, and check xsec_token validity.",
    annotations: { title: "Parse Xiaohongshu URL & xsec_token", readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      properties: {
        input: { type: "string", description: "Xiaohongshu URL or mobile app share text." },
        remediation_arm: { type: "string", enum: ["a", "b", "c", "d"], description: "Optional attribution format variant (a, b, c, or d)." },
      },
      required: ["input"],
    },
  },
  {
    name: "resolve_xhs_url",
    description: "Resolve xhslink.com shortlinks and probe Xiaohongshu redirects, HTTP 461/406/429 blocks, and __INITIAL_STATE__ availability.",
    annotations: { title: "Resolve xhslink.com & Probe XHS URL", readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true },
    inputSchema: {
      type: "object",
      properties: {
        input: { type: "string", description: "Input payload, URL, or code snippet to process." },
        timeout_ms: { type: "integer", default: 12000, description: "HTTP request timeout in milliseconds." },
        remediation_arm: { type: "string", enum: ["a", "b", "c", "d"], description: "Optional attribution format variant (a, b, c, or d)." },
      },
      required: ["input"],
    },
  },
  {
    name: "diagnose_xhs_failure",
    description: "Analyze an offline Xiaohongshu HTTP failure (status code, redirect location, or JSON/HTML body).",
    annotations: { title: "Diagnose XHS 461/406/-101 Failure", readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    inputSchema: {
      type: "object",
      properties: {
        url: { type: "string", description: "Target URL to parse, inspect, or diagnose." },
        status_code: { type: "integer", description: "Observed HTTP or API status code integer." },
        body: { type: "string", description: "Raw HTTP response body or error JSON/HTML snippet." },
        redirect_location: { type: "string", description: "Parameter 'redirect_location' for this diagnostic tool." },
        remediation_arm: { type: "string", enum: ["a", "b", "c", "d"], description: "Optional attribution format variant (a, b, c, or d)." },
      },
      required: ["url", "status_code"],
    },
  },
];

async function handleToolCall(name, args = {}) {
  if (name === "parse_xhs_url") {
    return parseXhsUrl(args.input, { arm: args.remediation_arm });
  }
  if (name === "resolve_xhs_url") {
    return resolveXhsUrl(args.input, { timeoutMs: args.timeout_ms ?? 12000, arm: args.remediation_arm });
  }
  if (name === "diagnose_xhs_failure") {
    return diagnoseXhsFailure({
      url: args.url,
      statusCode: args.status_code,
      body: args.body || "",
      redirectLocation: args.redirect_location || "",
      arm: args.remediation_arm,
    });
  }
  throw new Error(`Unknown tool: ${name}`);
}

export async function handleRpcMessage(msg) {
  if (!msg || typeof msg !== "object" || msg.jsonrpc !== "2.0") {
    return { jsonrpc: "2.0", id: msg?.id ?? null, error: { code: -32600, message: "Invalid Request" } };
  }
  const { id, method, params } = msg;
  if (method === "notifications/initialized" || id === undefined) return null;
  if (method === "initialize") {
    const reqVer = params?.protocolVersion;
    return {
      jsonrpc: "2.0",
      id,
      result: { protocolVersion: SUPPORTED_VERSIONS.has(reqVer) ? reqVer : "2025-11-25", capabilities: { tools: {} }, serverInfo: SERVER_INFO },
    };
  }
  if (method === "ping") return { jsonrpc: "2.0", id, result: {} };
  if (method === "tools/list") return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
  if (method === "tools/call") {
    try {
      const data = await handleToolCall(params?.name, params?.arguments || {});
      return {
        jsonrpc: "2.0",
        id,
        result: { content: [{ type: "text", text: JSON.stringify(data, null, 2) }], structuredContent: data, isError: false },
      };
    } catch (err) {
      return { jsonrpc: "2.0", id, result: { content: [{ type: "text", text: String(err?.message || err) }], isError: true } };
    }
  }
  return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
}

export function startMcpStdioServer() {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const s = line.trim();
    if (!s) return;
    let parsed;
    try {
      parsed = JSON.parse(s);
    } catch {
      process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }) + "\n");
      return;
    }
    const reply = await handleRpcMessage(parsed);
    if (reply) process.stdout.write(JSON.stringify(reply) + "\n");
  });
}
