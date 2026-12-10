/**
 * Unified HTTP Router for OddsPulse x402 (Vercel Serverless + Node HTTP).
 * Supports GET, HEAD, POST, OPTIONS cleanly. Paid endpoints enforce 402-first + pre-settlement validation.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CANONICAL_URL, GUIDE_SLUGS, PRICING, SERVICE_ID, SERVICE_VERSION } from "./config.js";
import {
  buildAgentCard,
  buildLlmsTxt,
  buildMcpDiscovery,
  buildOpenApiSpec,
  buildRobotsTxt,
  buildSitemapXml,
  buildX402Discovery,
} from "./discovery.js";
import { handleMcpRequest } from "./mcp.js";
import { analyzeMarket, scanMarketOpportunities, validateMarketInput } from "./oddsEngine.js";
import { renderBadgeSvg, renderGuidePage, renderHomePage, renderReportPage } from "./pages.js";
import { buildZipBuffer, getKitManifest, verifyOnChainStablecoinOrder, verifyOrderToken } from "./txVerifier.js";
import { buildPaymentRequiredBody, encodeBase64Json, extractPaymentHeader, verifyAndSettleX402 } from "./x402.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ICON_PATH = path.resolve(__dirname, "../public/icon.svg");
const OG_IMAGE_PATH = path.resolve(__dirname, "../public/og.png");

function corsHeaders(extra = {}) {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, HEAD, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, PAYMENT-SIGNATURE, X-PAYMENT, Authorization, Mcp-Session-Id",
    "Access-Control-Expose-Headers": "PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-PAYMENT-RESPONSE",
    ...extra,
  };
}

function sendJson(res, status, data, extraHeaders = {}, isHead = false) {
  res.writeHead(status, corsHeaders({ "Content-Type": "application/json; charset=utf-8", ...extraHeaders }));
  res.end(isHead ? undefined : JSON.stringify(data, null, 2));
}

function sendText(res, status, text, contentType = "text/plain; charset=utf-8", isHead = false) {
  res.writeHead(status, corsHeaders({ "Content-Type": contentType }));
  res.end(isHead ? undefined : text);
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

function getBaseUrl(req) {
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  if (!host) return CANONICAL_URL;
  const proto =
    req.headers["x-forwarded-proto"] ||
    (String(host).startsWith("127.0.0.1") || String(host).startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

export async function routeRequest(req, res, deps = {}) {
  const rawMethod = String(req.method || "GET").toUpperCase();
  if (rawMethod === "OPTIONS") {
    res.writeHead(204, corsHeaders());
    return res.end();
  }
  const isHead = rawMethod === "HEAD";
  const method = isHead ? "GET" : rawMethod;

  const fetchFn = deps.fetchFn || fetch;
  const baseUrl = getBaseUrl(req);
  const urlObj = new URL(req.url || "/", baseUrl);
  const pathname = urlObj.pathname;
  const query = Object.fromEntries(urlObj.searchParams.entries());

  if (pathname === "/icon.svg" && method === "GET") {
    return sendText(res, 200, fs.readFileSync(ICON_PATH, "utf8"), "image/svg+xml; charset=utf-8", isHead);
  }

  if (pathname === "/og.png" && method === "GET" && fs.existsSync(OG_IMAGE_PATH)) {
    res.writeHead(200, corsHeaders({ "Content-Type": "image/png" }));
    return res.end(isHead ? undefined : fs.readFileSync(OG_IMAGE_PATH));
  }

  if (pathname === "/api/health" && method === "GET") {
    return sendJson(res, 200, { ok: true, service: SERVICE_ID, version: SERVICE_VERSION }, {}, isHead);
  }

  if ((pathname === "/.well-known/x402.json" || pathname === "/.well-known/x402" || pathname === "/api/x402/catalog") && method === "GET") {
    return sendJson(res, 200, buildX402Discovery(baseUrl), {}, isHead);
  }

  if (pathname === "/.well-known/mcp.json" && method === "GET") {
    return sendJson(res, 200, buildMcpDiscovery(baseUrl), {}, isHead);
  }

  if ((pathname === "/.well-known/agent-card.json" || pathname === "/.well-known/agent.json") && method === "GET") {
    return sendJson(res, 200, buildAgentCard(baseUrl), {}, isHead);
  }

  if (pathname === "/openapi.json" && method === "GET") {
    return sendJson(res, 200, buildOpenApiSpec(baseUrl), {}, isHead);
  }

  if (pathname === "/llms.txt" && method === "GET") {
    return sendText(res, 200, buildLlmsTxt(baseUrl), "text/plain; charset=utf-8", isHead);
  }

  if (pathname === "/robots.txt" && method === "GET") {
    return sendText(res, 200, buildRobotsTxt(baseUrl), "text/plain; charset=utf-8", isHead);
  }

  if (pathname === "/sitemap.xml" && method === "GET") {
    return sendText(res, 200, buildSitemapXml(baseUrl), "application/xml; charset=utf-8", isHead);
  }

  if (pathname === "/api/kit-manifest" && method === "GET") {
    return sendJson(res, 200, getKitManifest(), {}, isHead);
  }

  if (pathname === "/api/sample/market-audit" && method === "GET") {
    const sample = await analyzeMarket(
      { slug: query.slug || "", tradeSizeUsd: Number(query.tradeSizeUsd || 2500), side: query.side || "yes" },
      { fetchFn }
    );
    return sendJson(res, sample.ok ? 200 : 400, sample, {}, isHead);
  }

  if (pathname === "/api/market-quick" && method === "GET") {
    const result = await analyzeMarket(
      { slug: query.slug || "", tradeSizeUsd: Number(query.tradeSizeUsd || 2500), side: query.side || "yes" },
      { fetchFn }
    );
    return sendJson(res, result.ok ? 200 : 400, result, {}, isHead);
  }

  // Paid x402 route #1: /api/market-audit ($0.015 Base USDC)
  if (pathname === "/api/market-audit" && (method === "GET" || method === "POST")) {
    let params = { ...query };
    if (method === "POST") {
      try {
        const body = await readJsonBody(req);
        params = { ...params, ...(body || {}) };
      } catch {
        // Defer invalid JSON handling until after 402 check unless payment is present
      }
    }

    const resourceUrl = `${baseUrl}/api/market-audit`;
    const payment = extractPaymentHeader(req.headers);
    if (!payment) {
      const challenge = buildPaymentRequiredBody({
        amountAtomic: PRICING.marketAuditAtomic,
        resourceUrl,
        description: "Live Polymarket L2 CLOB slippage, Kalshi cross-venue match & Kelly audit ($0.015 Base USDC).",
        routePath: "/api/market-audit",
      });
      return sendJson(res, 402, challenge, { "PAYMENT-REQUIRED": encodeBase64Json(challenge) }, isHead);
    }

    const settlement = await verifyAndSettleX402({
      headers: req.headers,
      amountAtomic: PRICING.marketAuditAtomic,
      resourceUrl,
      description: "Live Polymarket L2 CLOB slippage, Kalshi cross-venue match & Kelly audit ($0.015 Base USDC).",
      routePath: "/api/market-audit",
      preVerifyFn: async () => {
        const check = validateMarketInput(params);
        return check.ok ? { ok: true } : { ok: false, status: 400, error: check.error };
      },
      fetchFn,
    });

    if (!settlement.paid) {
      return sendJson(res, settlement.status, settlement.body, settlement.headers, isHead);
    }
    const result = await analyzeMarket(params, { fetchFn });
    return sendJson(res, result.ok ? 200 : 400, result, settlement.headers, isHead);
  }

  // Paid x402 route #2: /api/arb-scan ($0.01 Base USDC)
  if (pathname === "/api/arb-scan" && (method === "GET" || method === "POST")) {
    let params = { ...query };
    if (method === "POST") {
      try {
        const body = await readJsonBody(req);
        params = { ...params, ...(body || {}) };
      } catch {
        // ignore until after 402
      }
    }

    const resourceUrl = `${baseUrl}/api/arb-scan`;
    const payment = extractPaymentHeader(req.headers);
    if (!payment) {
      const challenge = buildPaymentRequiredBody({
        amountAtomic: PRICING.arbScanAtomic,
        resourceUrl,
        description: "Multi-outcome Dutch-book arbitrage & short-dated resolution bond APY scanner ($0.01 Base USDC).",
        routePath: "/api/arb-scan",
      });
      return sendJson(res, 402, challenge, { "PAYMENT-REQUIRED": encodeBase64Json(challenge) }, isHead);
    }

    const settlement = await verifyAndSettleX402({
      headers: req.headers,
      amountAtomic: PRICING.arbScanAtomic,
      resourceUrl,
      description: "Multi-outcome Dutch-book arbitrage & short-dated resolution bond APY scanner ($0.01 Base USDC).",
      routePath: "/api/arb-scan",
      fetchFn,
    });

    if (!settlement.paid) {
      return sendJson(res, settlement.status, settlement.body, settlement.headers, isHead);
    }
    const result = await scanMarketOpportunities(
      {
        limit: Number(params.limit || 15),
        maxDays: Number(params.maxDays || 60),
        minVolumeUsd: Number(params.minVolumeUsd || 5000),
      },
      { fetchFn }
    );
    return sendJson(res, 200, result, settlement.headers, isHead);
  }

  if (pathname === "/api/verify-tx" && method === "POST") {
    let body = {};
    try {
      body = await readJsonBody(req);
    } catch {
      return sendJson(res, 400, { ok: false, error: "Invalid JSON body" });
    }
    const result = await verifyOnChainStablecoinOrder(body, { fetchFn });
    return sendJson(res, result.ok ? 200 : 400, result);
  }

  if (pathname === "/api/download-kit" && method === "GET") {
    const claims = verifyOrderToken(query.token || "");
    if (!claims) {
      return sendJson(res, 403, { ok: false, error: "Invalid or missing license download token." }, {}, isHead);
    }
    const zip = buildZipBuffer();
    res.writeHead(200, corsHeaders({
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="oddspulse-quant-kit-v1.0.zip"',
      "Content-Length": String(zip.length),
    }));
    return res.end(isHead ? undefined : zip);
  }

  if (pathname === "/mcp" && method === "POST") {
    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      return sendJson(res, 400, { jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } });
    }
    const mcpRes = await handleMcpRequest(body, { fetchFn });
    return sendJson(res, 200, mcpRes);
  }

  if (pathname === "/mcp" && method === "GET") {
    return sendJson(res, 200, {
      ok: true,
      service: SERVICE_ID,
      transport: "streamable-http",
      endpoint: `${baseUrl}/mcp`,
      hint: "Send JSON-RPC 2.0 POST requests (initialize, tools/list, tools/call).",
    }, {}, isHead);
  }

  if (pathname === "/badge.svg" && method === "GET") {
    const audit = await analyzeMarket({ slug: query.slug || "" }, { fetchFn });
    return sendText(res, 200, renderBadgeSvg(audit), "image/svg+xml; charset=utf-8", isHead);
  }

  if (pathname === "/report" && method === "GET") {
    const audit = await analyzeMarket({ slug: query.slug || "", tradeSizeUsd: Number(query.tradeSizeUsd || 2500) }, { fetchFn });
    return sendText(res, 200, renderReportPage(audit), "text/html; charset=utf-8", isHead);
  }

  if (pathname.startsWith("/guides/") && method === "GET") {
    const guideSlug = pathname.replace("/guides/", "").replace(/\/+$/, "");
    if (!GUIDE_SLUGS.includes(guideSlug)) {
      return sendText(res, 404, "Guide not found", "text/plain; charset=utf-8", isHead);
    }
    return sendText(res, 200, renderGuidePage(guideSlug), "text/html; charset=utf-8", isHead);
  }

  if (pathname === "/" && method === "GET") {
    if (isHead) return sendText(res, 200, "", "text/html; charset=utf-8", true);
    const [sampleAudit, opportunities] = await Promise.all([
      analyzeMarket({}, { fetchFn }),
      scanMarketOpportunities({ limit: 15, maxDays: 60 }, { fetchFn }),
    ]);
    return sendText(res, 200, renderHomePage({ sampleAudit, opportunities }), "text/html; charset=utf-8", false);
  }

  return sendJson(res, 404, { ok: false, error: `Route not found: ${method} ${pathname}` }, {}, isHead);
}
