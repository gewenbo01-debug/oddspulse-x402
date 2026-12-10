/**
 * Streamable HTTP + stdio MCP Server for OddsPulse x402 (4 read-only annotated tools).
 */

import { SERVICE_ID, SERVICE_NAME, SERVICE_VERSION } from "./config.js";
import { analyzeMarket, computeKellySizing, scanMarketOpportunities } from "./oddsEngine.js";

const READONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: true,
};

export const MCP_TOOLS = [
  {
    name: "audit_prediction_market",
    description:
      "Audit a Polymarket event/market using live Gamma + L2 CLOB orderbook depth and Kalshi cross-venue matching. Returns executionScore (0-100), spreadBps, simulated slippage at $500/$2,500/$10,000, and EXECUTE/LIMIT_ONLY/AVOID_TRAP verdict.",
    annotations: READONLY_ANNOTATIONS,
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        slug: {
          type: "string",
          description: "Polymarket market or event slug (omit to audit the highest 24h volume market).",
        },
        tradeSizeUsd: {
          type: "number",
          description: "Target order size in USD (10 to 250000, default 2500).",
        },
        side: {
          type: "string",
          description: "Outcome side to simulate: yes or no (default yes).",
        },
      },
    },
  },
  {
    name: "scan_polymarket_arbitrage",
    description:
      "Scan active high-volume Polymarket multi-outcome events to detect Dutch-book under-sum (<0.985) and overround (>1.025) pricing inefficiencies.",
    annotations: READONLY_ANNOTATIONS,
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        limit: {
          type: "number",
          description: "Number of top 24h volume events to scan (5 to 40, default 15).",
        },
        minVolumeUsd: {
          type: "number",
          description: "Minimum 24h event volume in USD (default 5000).",
        },
      },
    },
  },
  {
    name: "screen_resolution_bonds",
    description:
      "Screen Polymarket for short-dated high-probability resolution bonds (85c-99c outcomes) ranked by annualized APY.",
    annotations: READONLY_ANNOTATIONS,
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        limit: {
          type: "number",
          description: "Number of top events to screen (5 to 40, default 20).",
        },
        maxDays: {
          type: "number",
          description: "Maximum days until resolution (default 60).",
        },
      },
    },
  },
  {
    name: "compute_kelly_execution",
    description:
      "Compute expected value, full Kelly, and fractional quarter-Kelly stake sizing for a prediction market contract given your estimated true probability and current ask price.",
    annotations: READONLY_ANNOTATIONS,
    inputSchema: {
      type: "object",
      additionalProperties: false,
      required: ["trueProb", "marketPrice"],
      properties: {
        trueProb: {
          type: "number",
          description: "Estimated true outcome probability between 0.01 and 0.99.",
        },
        marketPrice: {
          type: "number",
          description: "Current CLOB ask price between 0.01 and 0.99.",
        },
        bankrollUsd: {
          type: "number",
          description: "Total trading bankroll in USD (default 10000).",
        },
      },
    },
  },
];

export async function handleMcpRequest(body, deps = {}) {
  if (!body || typeof body !== "object") {
    return { jsonrpc: "2.0", id: null, error: { code: -32600, message: "Invalid JSON-RPC request" } };
  }

  const { id = null, method, params = {} } = body;
  const fetchFn = deps.fetchFn || fetch;

  if (method === "initialize") {
    return {
      jsonrpc: "2.0",
      id,
      result: {
        protocolVersion: "2025-03-26",
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: SERVICE_NAME, title: SERVICE_ID, version: SERVICE_VERSION },
      },
    };
  }

  if (method === "notifications/initialized" || method === "ping") {
    return { jsonrpc: "2.0", id, result: {} };
  }

  if (method === "tools/list") {
    return { jsonrpc: "2.0", id, result: { tools: MCP_TOOLS } };
  }

  if (method === "tools/call") {
    const toolName = params?.name;
    const args = params?.arguments || {};

    try {
      let payload;
      if (toolName === "audit_prediction_market") {
        payload = await analyzeMarket(
          { slug: args.slug || "", tradeSizeUsd: args.tradeSizeUsd ?? 2500, side: args.side || "yes" },
          { fetchFn }
        );
      } else if (toolName === "scan_polymarket_arbitrage") {
        const res = await scanMarketOpportunities(
          { limit: args.limit ?? 15, minVolumeUsd: args.minVolumeUsd ?? 5000 },
          { fetchFn }
        );
        payload = {
          ok: res.ok,
          sourceMode: res.sourceMode,
          scannedEvents: res.scannedEvents,
          multiOutcomeOpportunities: res.multiOutcomeOpportunities,
        };
      } else if (toolName === "screen_resolution_bonds") {
        const res = await scanMarketOpportunities(
          { limit: args.limit ?? 20, maxDays: args.maxDays ?? 60 },
          { fetchFn }
        );
        payload = {
          ok: res.ok,
          sourceMode: res.sourceMode,
          scannedEvents: res.scannedEvents,
          resolutionBondOpportunities: res.resolutionBondOpportunities,
        };
      } else if (toolName === "compute_kelly_execution") {
        payload = computeKellySizing(args.trueProb, args.marketPrice, args.bankrollUsd ?? 10000);
      } else {
        return { jsonrpc: "2.0", id, error: { code: -32601, message: `Unknown tool: ${toolName}` } };
      }

      if (payload && payload.ok === false) {
        return {
          jsonrpc: "2.0",
          id,
          result: { isError: true, content: [{ type: "text", text: JSON.stringify(payload) }] },
        };
      }

      return {
        jsonrpc: "2.0",
        id,
        result: { content: [{ type: "text", text: JSON.stringify(payload, null, 2) }] },
      };
    } catch (err) {
      return {
        jsonrpc: "2.0",
        id,
        result: { isError: true, content: [{ type: "text", text: err?.message || "Tool execution failed" }] },
      };
    }
  }

  return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
}
