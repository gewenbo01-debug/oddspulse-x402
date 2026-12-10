#!/usr/bin/env node
/**
 * OddsPulse x402 CLI & Local stdio MCP Server.
 * Usage:
 *   npx -y github:gewenbo01-debug/oddspulse-x402 --stdio
 *   npx -y github:gewenbo01-debug/oddspulse-x402 --scan --size 2500
 *   npx -y github:gewenbo01-debug/oddspulse-x402 --arb --limit 20
 */

import readline from "node:readline";
import { handleMcpRequest } from "../src/mcp.js";
import { analyzeMarket, scanMarketOpportunities } from "../src/oddsEngine.js";

function parseArgs(argv) {
  const out = { stdio: false, arb: false, slug: "", size: 2500, side: "yes", limit: 15, maxDays: 60 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--stdio") out.stdio = true;
    else if (a === "--arb" || a === "--bonds") out.arb = true;
    else if (a === "--slug" && argv[i + 1]) out.slug = argv[++i];
    else if (a === "--scan" && argv[i + 1] && !argv[i + 1].startsWith("--")) out.slug = argv[++i];
    else if (a === "--size" && argv[i + 1]) out.size = Number(argv[++i]);
    else if (a === "--side" && argv[i + 1]) out.side = argv[++i];
    else if (a === "--limit" && argv[i + 1]) out.limit = Number(argv[++i]);
    else if (a === "--max-days" && argv[i + 1]) out.maxDays = Number(argv[++i]);
  }
  return out;
}

const args = parseArgs(process.argv.slice(2));

if (args.stdio) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const req = JSON.parse(trimmed);
      const res = await handleMcpRequest(req);
      process.stdout.write(`${JSON.stringify(res)}\n`);
    } catch (err) {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } })}\n`
      );
    }
  });
} else if (args.arb) {
  const out = await scanMarketOpportunities({ limit: args.limit, maxDays: args.maxDays });
  console.log(JSON.stringify(out, null, 2));
} else {
  const result = await analyzeMarket({ slug: args.slug, tradeSizeUsd: args.size, side: args.side });
  if (!result.ok) {
    console.error(JSON.stringify(result, null, 2));
    process.exit(1);
  }
  console.log(JSON.stringify(result, null, 2));
}
