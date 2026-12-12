import assert from "node:assert/strict";
import http from "node:http";
import { analyzeMarket, computeBookExecution, computeKellySizing, computeMultiOutcomeArb, computeResolutionBondApy } from "../src/oddsEngine.js";
import { handleMcpRequest } from "../src/mcp.js";
import { routeRequest } from "../src/router.js";
import { buildZipBuffer, evaluateReceiptLogs, issueOrderToken, verifyOrderToken } from "../src/txVerifier.js";
import { EVM_PAYMENT_CHAINS, PAY_TO_ADDRESS } from "../src/config.js";

function makeMockFetch() {
  return async (url) => {
    const u = String(url);
    if (u.includes("gamma-api.polymarket.com/markets")) {
      return new Response(
        JSON.stringify([
          {
            slug: "test-election-market",
            question: "Will Candidate X win 2026 election?",
            endDate: new Date(Date.now() + 15 * 86400000).toISOString(),
            volume24hr: 420000,
            liquidity: 185000,
            outcomes: '["Yes","No"]',
            outcomePrices: '["0.92","0.08"]',
            clobTokenIds: '["tok1","tok2"]',
          },
        ]),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    if (u.includes("gamma-api.polymarket.com/events")) {
      return new Response(
        JSON.stringify([
          {
            slug: "multi-outcome-event",
            title: "Who wins the 2026 championship?",
            volume24hr: 310000,
            markets: [
              { slug: "team-a", outcomePrices: '["0.45","0.55"]', active: true, closed: false, volume24hr: 150000, endDate: new Date(Date.now() + 10 * 86400000).toISOString() },
              { slug: "team-b", outcomePrices: '["0.50","0.50"]', active: true, closed: false, volume24hr: 160000, endDate: new Date(Date.now() + 10 * 86400000).toISOString() },
            ],
          },
        ]),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    if (u.includes("clob.polymarket.com/book")) {
      return new Response(
        JSON.stringify({
          bids: [{ price: "0.91", size: "4000" }, { price: "0.90", size: "8000" }],
          asks: [{ price: "0.92", size: "2000" }, { price: "0.93", size: "5000" }, { price: "0.95", size: "10000" }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    if (u.includes("api.elections.kalshi.com")) {
      return new Response(
        JSON.stringify({
          markets: [{ ticker: "KX-CANDIDATE-2026", title: "Will Candidate X win 2026 election?", yes_bid: 90, yes_ask: 93, volume_24h: 12000 }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }
    return new Response("{}", { status: 404 });
  };
}

async function runTests() {
  // 1. Orderbook slippage & Dutch-book & bond & Kelly math
  const exec = computeBookExecution({
    bids: [{ price: "0.50", size: "1000" }],
    asks: [{ price: "0.51", size: "1000" }, { price: "0.55", size: "5000" }],
  }, 2500);
  assert.equal(exec.bestBid, 0.5);
  assert.equal(exec.bestAsk, 0.51);
  assert.ok(exec.primaryOrder.slippageBps > 0);
  assert.equal(exec.primaryOrder.unfilledUsd, 0);

  const arb = computeMultiOutcomeArb({
    negRisk: true,
    markets: [
      { outcomePrices: '["0.45","0.55"]', active: true, closed: false },
      { outcomePrices: '["0.50","0.50"]', active: true, closed: false },
    ],
  });
  assert.equal(arb.arbType, "DUTCH_BOOK_UNDER");
  assert.ok(arb.arbEdgePct > 4);

  const bond = computeResolutionBondApy(
    { outcomePrices: '["0.94","0.06"]', endDate: new Date(Date.now() + 20 * 86400000).toISOString() },
    Date.now()
  );
  assert.equal(bond.eligible, true);
  assert.ok(bond.annualizedApyPct > 50);

  const kelly = computeKellySizing(0.65, 0.55, 10000);
  assert.ok(kelly.quarterKellyPct > 0 && kelly.suggestedStakeUsd > 0);

  // 2. Market audit with mock upstream + Kalshi match
  const mockFetch = makeMockFetch();
  const audit = await analyzeMarket({ slug: "test-election-market", tradeSizeUsd: 2500 }, { fetchFn: mockFetch });
  assert.equal(audit.ok, true);
  assert.equal(audit.kalshiCrossVenueMatches.length, 1);
  assert.equal(audit.resolutionBond.eligible, true);

  // 3. Invalid slug rejected cleanly
  const bad = await analyzeMarket({ slug: "http://169.254.169.254/latest" }, { fetchFn: mockFetch });
  assert.equal(bad.ok, false);

  // 4. ZIP build & Arbitrum USDT receipt evaluation + HMAC token
  const zip = buildZipBuffer();
  assert.equal(zip.slice(0, 2).toString(), "PK");
  const arbCfg = EVM_PAYMENT_CHAINS.arbitrum;
  const paddedTo = "0x000000000000000000000000" + PAY_TO_ADDRESS.slice(2).toLowerCase();
  const paddedFrom = "0x000000000000000000000000" + "1111111111111111111111111111111111111111";
  const receiptEval = evaluateReceiptLogs({
    receipt: {
      status: "0x1",
      logs: [{
        address: arbCfg.tokens.USDT.address,
        topics: ["0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef", paddedFrom, paddedTo],
        data: "0x" + (29_000_000n).toString(16),
      }],
    },
    chainCfg: arbCfg,
  });
  assert.equal(receiptEval.matched, true);
  assert.equal(receiptEval.symbol, "USDT");
  assert.equal(receiptEval.amountUsd, 29);

  const tok = issueOrderToken({ payer: receiptEval.payer, chain: "arbitrum", txHash: "0x" + "a".repeat(64), amountUsd: 29 });
  assert.equal(verifyOrderToken(tok)?.amountUsd, 29);

  // 5. MCP tools/list & tools/call
  const toolsList = await handleMcpRequest({ jsonrpc: "2.0", id: 1, method: "tools/list" }, { fetchFn: mockFetch });
  assert.equal(toolsList.result.tools.length, 4);
  for (const t of toolsList.result.tools) {
    assert.equal(t.annotations.readOnlyHint, true);
    assert.equal(t.inputSchema.additionalProperties, false);
  }
  const mcpCall = await handleMcpRequest(
    { jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "audit_prediction_market", arguments: { slug: "test-election-market" } } },
    { fetchFn: mockFetch }
  );
  assert.ok(!mcpCall.result.isError);

  // 6. HTTP Router 402-first + HEAD + GET/POST + discovery routes
  const srv = http.createServer((req, res) => routeRequest(req, res, { fetchFn: mockFetch }));
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const port = srv.address().port;
  const base = `http://127.0.0.1:${port}`;
  try {
    const rHome = await fetch(`${base}/`);
    assert.equal(rHome.status, 200);
    const html = await rHome.text();
    assert.ok(html.includes("dashboard.psyverse.fun/tracker.js"));

    const rHead = await fetch(`${base}/sitemap.xml`, { method: "HEAD" });
    assert.equal(rHead.status, 200);

    const r402Get = await fetch(`${base}/api/market-audit`);
    assert.equal(r402Get.status, 402);
    assert.ok(r402Get.headers.get("payment-required"));
    assert.ok(r402Get.headers.get("access-control-expose-headers")?.includes("PAYMENT-REQUIRED"));

    const r402Post = await fetch(`${base}/api/arb-scan`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    assert.equal(r402Post.status, 402);

    const rDisc = await fetch(`${base}/.well-known/x402.json`);
    assert.equal(rDisc.status, 200);
    const disc = await rDisc.json();
    assert.equal(disc.accepts[0].amount, "15000");

    const rOa = await fetch(`${base}/openapi.json`);
    assert.equal(rOa.status, 200);
    const oa = await rOa.json();
    assert.ok(oa.info["x-guidance"]);
    assert.ok(oa.paths["/api/market-audit"].get["x-payment-info"]);
  } finally {
    srv.close();
  }

  console.log("OddsPulse x402 verification passed (6/6 suites).");
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
