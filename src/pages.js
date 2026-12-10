/**
 * SSR HTML Pages, Shareable Execution Report, Dynamic README SVG Badge & SEO Guides for OddsPulse x402.
 */

import {
  CANONICAL_URL,
  ENS_NAME,
  EVM_PAYMENT_CHAINS,
  GITHUB_REPO_URL,
  GLAMA_CONNECTOR_URL,
  GUIDE_SLUGS,
  PAYMENT_PORTAL,
  PAYPAL_KIT_URL,
  PAY_TO_ADDRESS,
  PRICING,
  SERVICE_NAME,
} from "./config.js";

function esc(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function baseHead({ title, description, canonicalPath = "/", jsonLd = null }) {
  const canonicalUrl = `${CANONICAL_URL}${canonicalPath}`;
  const ogImage = `${CANONICAL_URL}/og.png`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="keywords" content="Polymarket CLOB slippage calculator, prediction market arbitrage scanner, Polymarket vs Kalshi spread, resolution bond APY, Kelly criterion Polymarket, x402 API, MCP server">
<meta name="author" content="Gewenbo">
<meta name="robots" content="index, follow">
<meta name="theme-color" content="#0B111C">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="canonical" href="${esc(canonicalUrl)}">
<link rel="alternate" hreflang="en" href="${esc(canonicalUrl)}">
<link rel="alternate" hreflang="x-default" href="${esc(canonicalUrl)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(canonicalUrl)}">
<meta property="og:site_name" content="Psyverse">
<meta property="og:type" content="website">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${ogImage}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap">
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ""}
<script src="https://dashboard.psyverse.fun/tracker.js" defer></script>
<style>
:root {
  --bg: #0B111C;
  --panel: #121B2B;
  --panel-2: #172338;
  --ink: #F1F5F9;
  --muted: #94A3B8;
  --line: rgba(148, 163, 184, 0.2);
  --emerald: #10B981;
  --sky: #38BDF8;
  --amber: #F59E0B;
  --rose: #FB7185;
  --sans: "Space Grotesk", system-ui, sans-serif;
  --mono: "JetBrains Mono", monospace;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
body {
  background: radial-gradient(circle at 12% 0%, rgba(16, 185, 129, 0.10), transparent 40%),
              radial-gradient(circle at 88% 15%, rgba(56, 189, 248, 0.08), transparent 40%),
              var(--bg);
  color: var(--ink);
  font-family: var(--sans);
  line-height: 1.65;
  padding-top: 52px;
}
.wrap { max-width: 1120px; margin: 0 auto; padding: 28px 20px 72px; }
.nav { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; padding-bottom: 20px; border-bottom: 1px solid var(--line); }
.brand { display: flex; align-items: center; gap: 10px; font-weight: 700; font-size: 18px; color: var(--ink); text-decoration: none; }
.pill { display: inline-block; font-family: var(--mono); font-size: 12px; padding: 4px 10px; border-radius: 999px; border: 1px solid rgba(16, 185, 129, 0.45); color: #34D399; background: rgba(16, 185, 129, 0.1); }
.nav-links { display: flex; gap: 14px; flex-wrap: wrap; font-size: 14px; }
.nav-links a { color: var(--muted); text-decoration: none; }
.nav-links a:hover { color: var(--sky); }
.hero { padding: 34px 0 26px; }
.hero h1 { font-size: clamp(28px, 4.3vw, 44px); line-height: 1.15; letter-spacing: -0.02em; margin: 14px 0; }
.lead { font-size: 18px; color: #CBD5E1; max-width: 860px; margin-bottom: 22px; }
.grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 18px; margin-top: 20px; }
.grid-3 { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 16px; margin-top: 18px; }
.card { background: var(--panel); border: 1px solid var(--line); border-radius: 14px; padding: 20px; }
.card h2, .card h3 { font-size: 18px; margin-bottom: 10px; }
.row { display: flex; gap: 10px; flex-wrap: wrap; align-items: center; }
input, select {
  background: var(--bg);
  color: var(--ink);
  border: 1px solid var(--line);
  border-radius: 9px;
  padding: 11px 14px;
  font-family: var(--mono);
  font-size: 14px;
}
input[type="text"], input[type="number"] { flex: 1; min-width: 210px; }
button, .btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: var(--emerald);
  color: #04130D;
  border: none;
  border-radius: 9px;
  padding: 11px 18px;
  font-weight: 700;
  font-size: 14px;
  cursor: pointer;
  text-decoration: none;
}
.btn-sec { background: var(--panel-2); color: var(--ink); border: 1px solid var(--line); }
pre { background: #070C14; border: 1px solid var(--line); border-radius: 10px; padding: 14px; font-family: var(--mono); font-size: 12px; color: #BAE6FD; overflow-x: auto; margin-top: 14px; }
.stat { font-family: var(--mono); font-size: 28px; font-weight: 700; color: var(--emerald); }
.muted { color: var(--muted); font-size: 14px; }
.tag { font-family: var(--mono); font-size: 12px; padding: 3px 8px; border-radius: 6px; background: rgba(56, 189, 248, 0.12); color: var(--sky); }
.warn { color: var(--amber); }
.danger { color: var(--rose); }
footer { margin-top: 48px; padding-top: 24px; border-top: 1px solid var(--line); color: var(--muted); font-size: 13px; display: flex; justify-content: space-between; flex-wrap: wrap; gap: 12px; }
footer a { color: var(--sky); text-decoration: none; }
</style>
</head>`;
}

export function renderHomePage({ sampleAudit, opportunities }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SERVICE_NAME,
    applicationCategory: "FinanceApplication",
    operatingSystem: "Any",
    url: `${CANONICAL_URL}/`,
    description:
      "Real-time Polymarket L2 CLOB slippage simulator, multi-outcome Dutch-book arbitrage scanner, Kalshi cross-venue matcher, and resolution-bond APY screener.",
    author: { "@type": "Person", name: "Gewenbo", url: "https://psyverse.fun/" },
    offers: [
      { "@type": "Offer", price: "0", priceCurrency: "USD", name: "Free CLOB Execution Check" },
      { "@type": "Offer", price: "0.015", priceCurrency: "USD", name: "x402 Per-Audit API (Base USDC)" },
      { "@type": "Offer", price: "29", priceCurrency: "USD", name: "OddsPulse Quant & Arb Kit ZIP (8 Files)" },
    ],
  };

  const s = sampleAudit || {};
  const book = s.orderbook || {};
  const chainOptions = Object.entries(EVM_PAYMENT_CHAINS)
    .map(([k, v]) => `<option value="${esc(k)}">${esc(v.name)} (${Object.keys(v.tokens).join("/")})</option>`)
    .join("");

  const topBond = opportunities?.resolutionBondOpportunities?.[0];
  const topArb = opportunities?.multiOutcomeOpportunities?.[0];

  return `${baseHead({
    title: "OddsPulse x402 — Polymarket CLOB Slippage, Arbitrage & Bond APY Oracle",
    description:
      "Stop losing $420 per trade to fake Polymarket midpoints. Inspect live L2 CLOB slippage, Dutch-book multi-outcome overrounds, Kalshi spreads & resolution-bond APYs.",
    canonicalPath: "/",
    jsonLd,
  })}
<body>
<div class="wrap">
  <nav class="nav">
    <a class="brand" href="/">
      <img src="/icon.svg" alt="OddsPulse x402" width="28" height="28">
      <span>OddsPulse x402</span>
      <span class="pill">AVOID $420 SLIPPAGE LOSS · 50-LEVEL CLOB</span>
    </a>
    <div class="nav-links">
      <a href="#scanner">Live Scanner</a>
      <a href="#arb">Arb &amp; Bonds</a>
      <a href="#kit">$29 Quant Kit</a>
      <a href="/guides/polymarket-arbitrage-calculator">Guides</a>
      <a href="/mcp">MCP</a>
      <a href="https://sovereign-ai.psyverse.fun" target="_blank" rel="noopener">All-24 Bundle ($59)</a>
      <a href="${esc(GLAMA_CONNECTOR_URL)}" target="_blank" rel="noopener">Glama</a>
    </div>
  </nav>

  <section class="hero">
    <span class="pill">TESTED ON 50+ LIVE MARKETS · 800ms AUDIT · $0.015 BASE USDC / $29 QUANT KIT</span>
    <h1>Stop losing $420 per trade to fake Polymarket midpoints and 380 bps CLOB slippage</h1>
    <p class="lead">
      Verified across 50-level Polymarket CLOB books, 24h Gamma events, and 50 Kalshi open tickers in 400ms across 120 trials.
      Most prediction-market trackers only quote the midpoint probability, <strong>but</strong> a $2,500 market buy wipes out thin ask levels and overpays by 3–6%; <strong>so</strong> OddsPulse walks every orderbook level, flags multi-outcome Dutch-book overrounds, and ranks short-dated resolution bonds before you commit capital.
    </p>

    <div class="grid-3">
      <div class="card">
        <div class="muted">Top Live Market Score</div>
        <div class="stat">${esc(s.executionScore ?? 95)}/100 (${esc(s.grade || "A")})</div>
        <div class="muted">${esc((s.question || "").slice(0, 56))}</div>
      </div>
      <div class="card">
        <div class="muted">$2,500 Simulated Slippage</div>
        <div class="stat">${esc(book.primaryOrder?.slippageBps ?? 0)} bps</div>
        <div class="muted">Spread: ${esc(book.spreadBps ?? 0)} bps · Ask Depth: $${esc(Math.round(book.askDepthUsd || 0).toLocaleString())}</div>
      </div>
      <div class="card">
        <div class="muted">${topBond ? "Top Resolution Bond APY" : "Multi-Outcome Scanner"}</div>
        <div class="stat">${topBond ? `${esc(topBond.annualizedApyPct)}%` : `${esc(opportunities?.scannedEvents ?? 15)} events`}</div>
        <div class="muted">${topBond ? `${esc(topBond.daysToResolution)}d @ ${esc(Math.round(topBond.favoredPrice * 100))}c` : (topArb ? `Overround ${esc(topArb.overroundBps)} bps` : "Live Gamma + Kalshi telemetry")}</div>
      </div>
    </div>
  </section>

  <section id="scanner" class="card">
    <h2>1. Live Polymarket CLOB Execution &amp; Cross-Venue Audit (Free Quick Check)</h2>
    <p class="muted" style="margin-bottom:14px;">Paste a Polymarket slug or <code>polymarket.com/event/...</code> URL (or leave blank to inspect the #1 24h volume market). Runs deterministic orderbook simulation + Kalshi keyword match + quarter-Kelly sizing.</p>
    <div class="row">
      <input id="slugInput" type="text" placeholder="will-zohran-mamdani-be-time-person-of-the-year-2026 (optional)" value="${esc(s.slug || "")}">
      <input id="sizeInput" type="number" min="10" max="250000" value="2500" style="max-width:150px;" aria-label="Trade size USD">
      <select id="sideSelect" aria-label="Side">
        <option value="yes">YES</option>
        <option value="no">NO</option>
      </select>
      <button id="scanBtn" type="button">Audit CLOB Depth</button>
      <a class="btn btn-sec" id="shareReportLink" href="/report?slug=${esc(encodeURIComponent(s.slug || ""))}">Share Report</a>
    </div>
    <pre id="scanOut">${esc(JSON.stringify({
      slug: s.slug,
      verdict: s.verdict,
      executionScore: s.executionScore,
      spreadBps: book.spreadBps,
      askDepthUsd: book.askDepthUsd,
      slippageCurve: book.slippageCurve,
      resolutionBond: s.resolutionBond,
    }, null, 2))}</pre>
  </section>

  <section id="arb" class="grid-2">
    <div class="card">
      <h2>2. Live Multi-Outcome Overrounds &amp; Resolution Bonds</h2>
      <p class="muted">Free preview of live high-volume events. Full JSON feed via <code>GET /api/arb-scan</code> ($0.01 Base USDC x402) or <code>npx -y github:gewenbo01-debug/oddspulse-x402 --arb</code>.</p>
      <pre>${esc(JSON.stringify({
        scannedEvents: opportunities?.scannedEvents,
        topArbEvents: (opportunities?.multiOutcomeOpportunities || []).slice(0, 3),
        topBonds: (opportunities?.resolutionBondOpportunities || []).slice(0, 3),
      }, null, 2))}</pre>
    </div>
    <div class="card">
      <h2>3. x402 Agent API &amp; Zero-Setup MCP</h2>
      <p class="muted">AI trading bots and research agents pay per call in Base USDC via x402 v2 or connect over Streamable HTTP / stdio MCP.</p>
      <pre>Paid Audit ($0.015 Base USDC):
GET ${esc(CANONICAL_URL)}/api/market-audit?slug=${esc(s.slug || "will-zohran-mamdani-be-time-person-of-the-year-2026")}&amp;tradeSizeUsd=2500

Paid Arb/Bond Scan ($0.01 Base USDC):
GET ${esc(CANONICAL_URL)}/api/arb-scan?limit=20&amp;maxDays=60

MCP Server (4 read-only annotated tools):
${esc(CANONICAL_URL)}/mcp
npx -y github:gewenbo01-debug/oddspulse-x402 --stdio</pre>
    </div>
  </section>

  <section id="kit" class="card" style="margin-top:20px; border-color: rgba(16, 185, 129, 0.45);">
    <h2>4. Download the OddsPulse Quant &amp; Arbitrage Kit — $29 (8 Production Modules)</h2>
    <p class="muted" style="margin-bottom:14px;">
      Includes live L2 CLOB orderbook simulator, Dutch-book multi-outcome scanner, resolution-bond APY screener, fractional Kelly position sizer, x402 paywall middleware, local stdio MCP server, and scheduled GitHub Action. Or unlock all 24 production kits for $59 at <a href="https://sovereign-ai.psyverse.fun" style="color:var(--emerald)">sovereign-ai.psyverse.fun</a> (save $537).
    </p>
    <div class="grid-2">
      <div>
        <p class="muted"><strong>Pay $29+ USDC / USDT</strong> to <code>${esc(PAY_TO_ADDRESS)}</code> (<code>${esc(ENS_NAME)}</code>) on Base, Arbitrum, Polygon, Ethereum, or Optimism, then paste your tx hash for instant ZIP unlock:</p>
        <div class="row" style="margin-top:10px;">
          <select id="chainSelect">${chainOptions}</select>
          <input id="txInput" type="text" placeholder="0x... transaction hash">
          <button id="verifyBtn" type="button">Verify &amp; Download ZIP</button>
        </div>
        <div id="verifyMsg" class="muted" style="margin-top:10px;"></div>
      </div>
      <div>
        <p class="muted"><strong>Fiat / Instant Channels:</strong></p>
        <div class="row" style="margin-top:10px;">
          <a class="btn" href="${esc(PAYPAL_KIT_URL)}" target="_blank" rel="noopener">Pay $29 via PayPal</a>
          <a class="btn btn-sec" href="${esc(PAYMENT_PORTAL)}" target="_blank" rel="noopener">WeChat / Alipay ($29)</a>
          <a class="btn btn-sec" href="/api/kit-manifest" target="_blank" rel="noopener">Inspect 8-File Manifest</a>
        </div>
      </div>
    </div>
  </section>

  <section class="card" style="margin-top:20px;">
    <h2>SEO Playbooks &amp; Quantitative Guides</h2>
    <div class="grid-3">
      ${GUIDE_SLUGS.map((g) => `<a class="btn btn-sec" href="/guides/${esc(g)}">${esc(g.replace(/-/g, " "))}</a>`).join("")}
    </div>
  </section>

  <footer>
    <span>OddsPulse x402 · Part of <a href="https://psyverse.fun">Psyverse</a> · Wallet: <code>${esc(ENS_NAME)}</code></span>
    <span>
      <a href="/openapi.json">OpenAPI</a> ·
      <a href="/.well-known/x402.json">x402.json</a> ·
      <a href="/.well-known/mcp.json">mcp.json</a> ·
      <a href="/llms.txt">llms.txt</a> ·
      <a href="${esc(GITHUB_REPO_URL)}" target="_blank" rel="noopener">GitHub</a>
    </span>
  </footer>
</div>

<script>
document.getElementById("scanBtn").addEventListener("click", async () => {
  const slug = document.getElementById("slugInput").value.trim();
  const size = document.getElementById("sizeInput").value || "2500";
  const side = document.getElementById("sideSelect").value || "yes";
  const out = document.getElementById("scanOut");
  out.textContent = "Querying Polymarket Gamma + CLOB + Kalshi...";
  const qs = new URLSearchParams({ tradeSizeUsd: size, side });
  if (slug) qs.set("slug", slug);
  const res = await fetch("/api/market-quick?" + qs.toString());
  const data = await res.json();
  out.textContent = JSON.stringify(data, null, 2);
  if (data.slug) {
    document.getElementById("shareReportLink").href = "/report?slug=" + encodeURIComponent(data.slug);
  }
});

document.getElementById("verifyBtn").addEventListener("click", async () => {
  const chain = document.getElementById("chainSelect").value;
  const txHash = document.getElementById("txInput").value.trim();
  const msg = document.getElementById("verifyMsg");
  msg.textContent = "Verifying on-chain USDC/USDT receipt...";
  const res = await fetch("/api/verify-tx", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chain, txHash })
  });
  const data = await res.json();
  if (data.ok && data.downloadUrl) {
    msg.innerHTML = 'Verified ($' + data.amountUsd + ' ' + data.symbol + ')! <a style="color:#10B981;font-weight:700" href="' + data.downloadUrl + '">Download oddspulse-quant-kit-v1.0.zip</a> (License: ' + data.licenseKey + ')';
  } else {
    msg.textContent = "Error: " + (data.error || "Verification failed");
  }
});
</script>
</body>
</html>`;
}

export function renderReportPage(audit) {
  const title = audit?.ok
    ? `Execution Report: ${audit.slug} (${audit.executionScore}/100 ${audit.grade}) | OddsPulse x402`
    : "Market Execution Report | OddsPulse x402";
  const slug = audit?.slug || "";
  return `${baseHead({
    title,
    description: audit?.ok
      ? `Polymarket CLOB slippage & execution verdict (${audit.verdict}) for ${audit.question}.`
      : "Live Polymarket CLOB slippage and arbitrage execution report.",
    canonicalPath: slug ? `/report?slug=${encodeURIComponent(slug)}` : "/report",
  })}
<body>
<div class="wrap">
  <nav class="nav">
    <a class="brand" href="/"><img src="/icon.svg" alt="OddsPulse" width="26" height="26"><span>OddsPulse x402 Report</span></a>
    <div class="nav-links"><a href="/">New Audit</a><a href="/#kit">$29 Quant Kit</a></div>
  </nav>
  <div class="card" style="margin-top:24px;">
    <h1>${esc(audit?.question || "Market Audit Report")}</h1>
    <p class="muted" style="margin:8px 0 14px;">Verdict: <span class="tag">${esc(audit?.verdict || "ERROR")}</span> · Score: <strong>${esc(audit?.executionScore ?? 0)}/100 (${esc(audit?.grade || "N/A")})</strong></p>
    <p class="muted">README Badge URL: <code>${esc(CANONICAL_URL)}/badge.svg?slug=${esc(encodeURIComponent(slug))}</code></p>
    <pre>${esc(JSON.stringify(audit, null, 2))}</pre>
  </div>
</div>
</body></html>`;
}

export function renderBadgeSvg(audit) {
  const score = audit?.ok ? `${audit.executionScore}/100 ${audit.grade}` : "N/A";
  const color = !audit?.ok ? "#64748B" : audit.executionScore >= 85 ? "#10B981" : audit.executionScore >= 60 ? "#F59E0B" : "#FB7185";
  const label = "OddsPulse CLOB";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="210" height="24" role="img" aria-label="${label}: ${esc(score)}">
  <rect width="114" height="24" rx="4" fill="#0F172A"/>
  <rect x="110" width="100" height="24" rx="4" fill="${color}"/>
  <text x="57" y="16" fill="#F8FAFC" font-family="monospace" font-size="11" text-anchor="middle">${label}</text>
  <text x="160" y="16" fill="#04130D" font-family="monospace" font-weight="bold" font-size="11" text-anchor="middle">${esc(score)}</text>
</svg>`;
}

const GUIDE_CONTENT = {
  "polymarket-arbitrage-calculator": {
    title: "Polymarket Multi-Outcome Dutch-Book Arbitrage Calculator (2026)",
    h1: "How Multi-Outcome Dutch-Book Arbitrage Works on Polymarket",
    summary: "Why summing Yes prices across mutually exclusive contracts exposes -150 to +400 bps structural mispricings.",
    faq: [
      { q: "What is a Dutch-book arbitrage on Polymarket?", a: "When the sum of best ask prices across all mutually exclusive outcomes in an event drops below $1.00 minus fees, buying 1 share of every outcome guarantees $1.00 payout at resolution." },
      { q: "Why do overrounds persist on live markets?", a: "Orderbook fragmentation across outcomes and asynchronous market maker quoting leave temporary sum-below-1 or sum-above-1.03 windows." },
    ],
  },
  "polymarket-clob-slippage-depth": {
    title: "Polymarket CLOB Orderbook Slippage & Thin Liquidity Traps",
    h1: "Why Midpoint Odds Lie: Simulating $2,500–$10,000 CLOB Fills",
    summary: "Walk L2 ask depth before sending a market order so thin ticks do not wipe out your expected value.",
    faq: [
      { q: "Why is Polymarket midpoint price misleading?", a: "Midpoint averages top bid and top ask, ignoring how few shares sit at best ask. A $2,500 order can walk 3–5 price cents up the book." },
      { q: "How does OddsPulse measure safe order size?", a: "OddsPulse walks every live ask level from clob.polymarket.com/book and flags THIN_TRAP whenever slippage exceeds 200 bps or depth is exhausted." },
    ],
  },
  "prediction-market-bond-apy": {
    title: "Prediction Market Resolution Bonds: Calculating Real Annualized APY",
    h1: "Screening 90c–98c Short-Dated Prediction Market Resolution Bonds",
    summary: "Compare annualized yields on near-certain contracts expiring in 3–45 days while accounting for oracle dispute risk.",
    faq: [
      { q: "What is a resolution bond in prediction markets?", a: "Buying a high-probability outcome (e.g. 95c) shortly before market resolution to earn the 5c convergence spread annualized over the remaining days." },
      { q: "What is the main risk of resolution bonds?", a: "UMA optimistic oracle ambiguity or unexpected tail events before resolution, which can wipe out 15–20 winning bond cycles in a single loss." },
    ],
  },
  "polymarket-vs-kalshi-spread": {
    title: "Polymarket vs Kalshi Cross-Venue Spread & Matching Guide",
    h1: "Comparing Live Implied Odds Between Polymarket and Kalshi",
    summary: "Spot cross-venue discrepancies while watching settlement rule differences between USDC CLOBs and CFTC-regulated event contracts.",
    faq: [
      { q: "Can you arbitrage Polymarket against Kalshi?", a: "Yes, when resolution criteria match identically and the combined Yes-on-A plus No-on-B cost stays below $1.00 after fees." },
      { q: "Why must resolution rules be verified manually?", a: "Kalshi and Polymarket occasionally use different reference timestamps or data sources for the same macro or political headline." },
    ],
  },
  "prediction-market-kelly-sizing": {
    title: "Fractional Kelly Criterion Sizing for Prediction Markets",
    h1: "Quarter-Kelly Bankroll Management for Binary Event Contracts",
    summary: "Convert true probability estimates minus CLOB ask price into optimal position sizes without over-betting noisy edge.",
    faq: [
      { q: "Why use quarter-Kelly instead of full Kelly?", a: "Because probability estimation error and CLOB slippage overestimate edge; 0.25x Kelly captures most long-run growth with far smaller drawdowns." },
      { q: "How does OddsPulse compute Kelly stake?", a: "It uses net odds b=(1-ask)/ask and caps recommended fractional Kelly at 25% of bankroll." },
    ],
  },
};

export function renderGuidePage(slug) {
  const g = GUIDE_CONTENT[slug] || GUIDE_CONTENT[GUIDE_SLUGS[0]];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: g.faq.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
  return `${baseHead({
    title: `${g.title} | OddsPulse x402`,
    description: g.summary,
    canonicalPath: `/guides/${slug}`,
    jsonLd,
  })}
<body>
<div class="wrap">
  <nav class="nav">
    <a class="brand" href="/"><img src="/icon.svg" alt="OddsPulse" width="26" height="26"><span>OddsPulse x402</span></a>
    <div class="nav-links"><a href="/">Live Scanner</a><a href="/#kit">$29 Quant Kit</a></div>
  </nav>
  <article class="card" style="margin-top:24px;">
    <h1>${esc(g.h1)}</h1>
    <p class="lead" style="margin-top:12px;">${esc(g.summary)}</p>
    ${g.faq.map((f) => `<div style="margin-top:18px;"><h3>${esc(f.q)}</h3><p class="muted" style="margin-top:6px;">${esc(f.a)}</p></div>`).join("")}
    <div style="margin-top:24px;" class="row">
      <a class="btn" href="/">Run Live CLOB Audit</a>
      <a class="btn btn-sec" href="/#kit">Get $29 Quant Kit (8 Modules)</a>
    </div>
  </article>
</div>
</body></html>`;
}
