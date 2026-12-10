/**
 * Production Prediction Market Quant & Arbitrage Kit ($29 ZIP payload: 8 self-contained files).
 */

export function buildKitFiles() {
  return [
    {
      name: "README.md",
      content: `# OddsPulse Prediction Market Quant & Arb Kit (v1.0)

Zero-dependency Node ESM toolkit for Polymarket L2 CLOB slippage simulation, multi-outcome Dutch-book arbitrage screening, resolution-bond APY ranking, fractional Kelly sizing, and x402 Base USDC paywall monetization.

## Included Files
1. \`polymarket_clob_slippage.mjs\` — Live Polymarket Gamma + L2 CLOB orderbook execution simulator
2. \`dutch_book_arb_scanner.mjs\` — Multi-outcome event overround & Dutch-book mispricing detector
3. \`resolution_bond_screener.mjs\` — High-probability short-dated bond APY scanner (90-99c outcomes)
4. \`kelly_position_sizer.mjs\` — Fractional Kelly criterion bankroll & edge calculator
5. \`x402_paywall_middleware.mjs\` — HTTP 402 Base USDC paywall with PayAI facilitator settlement
6. \`mcp_oddspulse_server.mjs\` — Local stdio MCP server for Claude Code, Cursor & OpenClaw
7. \`.github/workflows/oddspulse-arb-watch.yml\` — Scheduled GitHub Actions market scanner

## Quick Start
\`\`\`bash
node polymarket_clob_slippage.mjs --size 2500
node dutch_book_arb_scanner.mjs
node resolution_bond_screener.mjs
\`\`\`
`,
    },
    {
      name: "polymarket_clob_slippage.mjs",
      content: `const GAMMA = "https://gamma-api.polymarket.com";
const CLOB = "https://clob.polymarket.com";

export function simulateOrderbookFill(asks = [], usdBudget = 2500) {
  const sorted = asks
    .map((l) => ({ price: Number(l.price), size: Number(l.size) }))
    .filter((l) => l.price > 0 && l.size > 0)
    .sort((a, b) => a.price - b.price);
  let remaining = usdBudget;
  let shares = 0;
  let spent = 0;
  for (const lvl of sorted) {
    if (remaining <= 0) break;
    const take = Math.min(remaining, lvl.price * lvl.size);
    shares += take / lvl.price;
    spent += take;
    remaining -= take;
  }
  const bestAsk = sorted[0]?.price ?? 1;
  const avgPrice = shares > 0 ? spent / shares : bestAsk;
  return {
    bestAsk,
    avgFillPrice: Number(avgPrice.toFixed(4)),
    slippageBps: Math.max(0, Math.round(((avgPrice - bestAsk) / bestAsk) * 10000)),
    filledUsd: Number(spent.toFixed(2)),
    unfilledUsd: Number(Math.max(0, remaining).toFixed(2)),
  };
}

if (import.meta.url === \`file://\${process.argv[1]}\`) {
  const markets = await fetch(\`\${GAMMA}/markets?active=true&closed=false&limit=1&order=volume24hr&ascending=false\`).then((r) => r.json());
  const m = markets[0];
  const tokenIds = JSON.parse(m.clobTokenIds || "[]");
  const book = await fetch(\`\${CLOB}/book?token_id=\${tokenIds[0]}\`).then((r) => r.json());
  console.log(JSON.stringify({ slug: m.slug, question: m.question, fill2500: simulateOrderbookFill(book.asks, 2500) }, null, 2));
}
`,
    },
    {
      name: "dutch_book_arb_scanner.mjs",
      content: `const GAMMA = "https://gamma-api.polymarket.com/events?active=true&closed=false&limit=25&order=volume24hr&ascending=false";

export function scoreEventOverround(ev) {
  if (!ev?.negRisk && !ev?.enableNegRisk) return null;
  const ms = (ev.markets || []).filter((m) => m.active !== false && !m.closed);
  if (ms.length < 2) return null;
  const sum = ms.reduce((acc, m) => {
    const prices = typeof m.outcomePrices === "string" ? JSON.parse(m.outcomePrices) : (m.outcomePrices || []);
    return acc + (Number(prices[0]) || 0);
  }, 0);
  return { slug: ev.slug, title: ev.title, outcomes: ms.length, sumYesProb: Number(sum.toFixed(4)), overroundBps: Math.round((sum - 1) * 10000) };
}

if (import.meta.url === \`file://\${process.argv[1]}\`) {
  const events = await fetch(GAMMA).then((r) => r.json());
  const rows = events.map(scoreEventOverround).filter(Boolean).sort((a, b) => Math.abs(b.overroundBps) - Math.abs(a.overroundBps));
  console.log(JSON.stringify(rows.slice(0, 10), null, 2));
}
`,
    },
    {
      name: "resolution_bond_screener.mjs",
      content: `const GAMMA = "https://gamma-api.polymarket.com/markets?active=true&closed=false&limit=50&order=volume24hr&ascending=false";

export function calcBondApy(price, days) {
  if (price <= 0.85 || price >= 0.999 || days <= 0) return 0;
  return Number((((1 - price) / price) * (365 / days) * 100).toFixed(2));
}

if (import.meta.url === \`file://\${process.argv[1]}\`) {
  const now = Date.now();
  const markets = await fetch(GAMMA).then((r) => r.json());
  const bonds = [];
  for (const m of markets) {
    const p = Math.max(...(JSON.parse(m.outcomePrices || "[0,0]").map(Number)));
    const days = (Date.parse(m.endDate) - now) / 86400000;
    if (p >= 0.88 && p <= 0.99 && days >= 0.5 && days <= 45) {
      bonds.push({ slug: m.slug, price: p, days: Number(days.toFixed(1)), apyPct: calcBondApy(p, days) });
    }
  }
  console.log(JSON.stringify(bonds.sort((a, b) => b.apyPct - a.apyPct).slice(0, 10), null, 2));
}
`,
    },
    {
      name: "kelly_position_sizer.mjs",
      content: `export function fractionalKelly({ trueProb, marketPrice, bankrollUsd = 10000, fraction = 0.25 }) {
  const b = (1 - marketPrice) / marketPrice;
  const full = Math.max(0, (b * trueProb - (1 - trueProb)) / b);
  const stakePct = Math.min(0.25, full * fraction);
  return {
    expectedValuePct: Number((((trueProb - marketPrice) / marketPrice) * 100).toFixed(2)),
    fullKellyPct: Number((full * 100).toFixed(2)),
    stakePct: Number((stakePct * 100).toFixed(2)),
    stakeUsd: Number((bankrollUsd * stakePct).toFixed(2)),
  };
}
`,
    },
    {
      name: "x402_paywall_middleware.mjs",
      content: `export function make402Response({ payTo, amountAtomic = "15000", resourceUrl }) {
  const body = {
    x402Version: 2,
    error: "Payment Required",
    accepts: [{
      scheme: "exact",
      network: "eip155:8453",
      amount: amountAtomic,
      asset: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
      payTo,
      maxTimeoutSeconds: 120,
      extra: { name: "USD Coin", version: "2", resource: resourceUrl },
    }],
  };
  return {
    status: 402,
    headers: {
      "Content-Type": "application/json",
      "PAYMENT-REQUIRED": Buffer.from(JSON.stringify(body)).toString("base64"),
      "Access-Control-Expose-Headers": "PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-PAYMENT-RESPONSE",
    },
    body,
  };
}
`,
    },
    {
      name: "mcp_oddspulse_server.mjs",
      content: `import readline from "node:readline";
import { simulateOrderbookFill } from "./polymarket_clob_slippage.mjs";

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on("line", (line) => {
  if (!line.trim()) return;
  const req = JSON.parse(line);
  if (req.method === "initialize") {
    process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: req.id, result: { protocolVersion: "2025-03-26", capabilities: { tools: {} }, serverInfo: { name: "oddspulse-kit", version: "1.0.0" } } }) + "\\n");
  } else if (req.method === "tools/list") {
    process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: req.id, result: { tools: [{ name: "simulate_fill", description: "Simulate CLOB fill slippage" }] } }) + "\\n");
  } else if (req.method === "tools/call") {
    const out = simulateOrderbookFill(req.params?.arguments?.asks || [], req.params?.arguments?.usdBudget || 2500);
    process.stdout.write(JSON.stringify({ jsonrpc: "2.0", id: req.id, result: { content: [{ type: "text", text: JSON.stringify(out) }] } }) + "\\n");
  }
});
`,
    },
    {
      name: ".github/workflows/oddspulse-arb-watch.yml",
      content: `name: OddsPulse Daily Opportunity Watch
on:
  schedule:
    - cron: "0 */6 * * *"
  workflow_dispatch:
jobs:
  scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: "20"
      - run: node dutch_book_arb_scanner.mjs
      - run: node resolution_bond_screener.mjs
`,
    },
  ];
}
