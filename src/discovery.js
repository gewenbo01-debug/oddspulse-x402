/**
 * Machine-readable discovery documents: x402, MCP, A2A Agent Card, OpenAPI, llms.txt, robots.txt & sitemap.xml.
 */

import {
  CANONICAL_URL,
  GUIDE_SLUGS,
  PAYMENT_PORTAL,
  PAY_TO_ADDRESS,
  PRICING,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
} from "./config.js";
import { buildPaymentRequiredBody } from "./x402.js";

export function buildX402Discovery(baseUrl = CANONICAL_URL) {
  const paidChallenge = buildPaymentRequiredBody({
    amountAtomic: PRICING.marketAuditAtomic,
    resourceUrl: `${baseUrl}/api/market-audit`,
    description:
      "Live Polymarket L2 CLOB slippage, Kalshi cross-venue match, Kelly sizing & resolution-bond APY audit ($0.015 Base USDC).",
    routePath: "/api/market-audit",
  });

  return {
    x402Version: 2,
    service: SERVICE_NAME,
    serviceId: SERVICE_ID,
    version: SERVICE_VERSION,
    payTo: PAY_TO_ADDRESS,
    network: "eip155:8453",
    resources: [
      `${baseUrl}/api/market-audit`,
      `${baseUrl}/api/arb-scan`,
    ],
    endpoints: [
      { path: "/api/market-audit", method: "GET", priceUsd: "0.015", amountAtomic: PRICING.marketAuditAtomic },
      { path: "/api/arb-scan", method: "GET", priceUsd: "0.01", amountAtomic: PRICING.arbScanAtomic },
    ],
    freeEndpoints: ["/api/health", "/api/sample/market-audit", "/api/market-quick", "/api/kit-manifest", "/mcp"],
    sampleUrl: `${baseUrl}/api/sample/market-audit?slug=will-zohran-mamdani-be-time-person-of-the-year-2026&tradeSizeUsd=2500`,
    accepts: paidChallenge.accepts,
    extensions: paidChallenge.extensions,
    mcp: `${baseUrl}/mcp`,
    agentCard: `${baseUrl}/.well-known/agent-card.json`,
    openapi: `${baseUrl}/openapi.json`,
    llms: `${baseUrl}/llms.txt`,
  };
}

export function buildMcpDiscovery(baseUrl = CANONICAL_URL) {
  return {
    $schema: "https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json",
    name: SERVICE_ID,
    title: SERVICE_NAME,
    version: SERVICE_VERSION,
    description:
      "Real-time Polymarket L2 CLOB slippage, multi-outcome Dutch-book arbitrage & resolution-bond APY oracle.",
    url: baseUrl,
    remotes: [{ type: "streamable-http", url: `${baseUrl}/mcp` }],
  };
}

export function buildAgentCard(baseUrl = CANONICAL_URL) {
  return {
    name: SERVICE_NAME,
    description:
      "Autonomous prediction market execution & arbitrage oracle. Evaluates Polymarket L2 CLOB orderbook depth, Dutch-book multi-outcome overrounds, Kalshi cross-venue matches, and annualized resolution-bond APYs.",
    url: `${baseUrl}/api/market-audit`,
    version: SERVICE_VERSION,
    provider: { organization: "Psyverse", url: "https://psyverse.fun" },
    documentationUrl: `${baseUrl}/llms.txt`,
    capabilities: { streaming: false, pushNotifications: false },
    defaultInputModes: ["application/json", "text/plain"],
    defaultOutputModes: ["application/json"],
    skills: [
      {
        id: "prediction-market-clob-arb-audit",
        name: "Polymarket CLOB Slippage, Arbitrage & Bond APY Audit",
        description:
          "Simulate real orderbook slippage at $500/$2,500/$10,000, detect multi-outcome Dutch-book edges, and rank short-dated resolution bonds.",
        tags: ["polymarket", "arbitrage", "clob-slippage", "kalshi", "base-usdc"],
        examples: [
          "slug=will-zohran-mamdani-be-time-person-of-the-year-2026&tradeSizeUsd=2500",
          "limit=15&maxDays=60",
        ],
      },
    ],
    payment: {
      protocol: "x402",
      priceUsd: PRICING.marketAuditUsd,
      network: "eip155:8453",
      asset: "USDC",
      payTo: PAY_TO_ADDRESS,
    },
  };
}

export function buildOpenApiSpec(baseUrl = CANONICAL_URL) {
  return {
    openapi: "3.1.0",
    info: {
      title: `${SERVICE_NAME} API`,
      version: SERVICE_VERSION,
      description:
        "Zero-API-key prediction market CLOB orderbook slippage, Dutch-book arbitrage, Kalshi cross-venue & resolution-bond APY oracle.",
      "x-guidance":
        "Use FREE GET /api/sample/market-audit or GET /api/market-quick first. Use PAID GET/POST /api/market-audit ($0.015 Base USDC) or GET/POST /api/arb-scan ($0.01 Base USDC) via x402.",
      contact: {
        name: "Psyverse (gewenbo.eth)",
        url: PAYMENT_PORTAL,
        email: "libertarianweb3@gmail.com",
      },
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: {
          operationId: "healthCheck",
          summary: "Health check",
          security: [],
          responses: { 200: { description: "Service healthy", content: { "application/json": { schema: { type: "object" } } } } },
        },
      },
      "/api/sample/market-audit": {
        get: {
          operationId: "sampleMarketAudit",
          summary: "Free live sample market execution & bond report",
          security: [],
          parameters: [
            { name: "slug", in: "query", schema: { type: "string" } },
            { name: "tradeSizeUsd", in: "query", schema: { type: "number", default: 2500 } },
          ],
          responses: { 200: { description: "Live market execution telemetry", content: { "application/json": { schema: { type: "object" } } } } },
        },
      },
      "/api/market-quick": {
        get: {
          operationId: "marketQuickCheck",
          summary: "Free market slippage & execution check",
          security: [],
          parameters: [
            { name: "slug", in: "query", schema: { type: "string" } },
            { name: "tradeSizeUsd", in: "query", schema: { type: "number", default: 2500 } },
            { name: "side", in: "query", schema: { type: "string", default: "yes" } },
          ],
          responses: { 200: { description: "Market execution verdict", content: { "application/json": { schema: { type: "object" } } } } },
        },
      },
      "/api/market-audit": {
        get: {
          operationId: "marketAuditGet",
          summary: "Paid ($0.015 Base USDC x402) Full CLOB Depth, Kalshi Match & Kelly Audit",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.015", currency: "USD" },
          },
          parameters: [
            { name: "slug", in: "query", schema: { type: "string", default: "will-zohran-mamdani-be-time-person-of-the-year-2026" } },
            { name: "tradeSizeUsd", in: "query", schema: { type: "number", default: 2500 } },
            { name: "side", in: "query", schema: { type: "string", default: "yes" } },
          ],
          responses: {
            200: { description: "Full quantitative audit", content: { "application/json": { schema: { type: "object" } } } },
            402: { description: "x402 Payment Required ($0.015 Base USDC)" },
          },
        },
        post: {
          operationId: "marketAuditPost",
          summary: "Paid ($0.015 Base USDC x402) Full CLOB Depth, Kalshi Match & Kelly Audit (POST)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.015", currency: "USD" },
          },
          requestBody: {
            required: false,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    slug: { type: "string", default: "will-zohran-mamdani-be-time-person-of-the-year-2026" },
                    tradeSizeUsd: { type: "number", default: 2500 },
                    side: { type: "string", enum: ["yes", "no"], default: "yes" },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "Full quantitative audit", content: { "application/json": { schema: { type: "object" } } } },
            402: { description: "x402 Payment Required ($0.015 Base USDC)" },
          },
        },
      },
      "/api/arb-scan": {
        get: {
          operationId: "arbScanGet",
          summary: "Paid ($0.01 Base USDC x402) Multi-Outcome Dutch-Book & Resolution Bond Scanner",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.01", currency: "USD" },
          },
          parameters: [
            { name: "limit", in: "query", schema: { type: "integer", default: 15 } },
            { name: "maxDays", in: "query", schema: { type: "number", default: 60 } },
          ],
          responses: {
            200: { description: "Ranked arbitrage & resolution bond opportunities", content: { "application/json": { schema: { type: "object" } } } },
            402: { description: "x402 Payment Required ($0.01 Base USDC)" },
          },
        },
        post: {
          operationId: "arbScanPost",
          summary: "Paid ($0.01 Base USDC x402) Multi-Outcome Dutch-Book & Resolution Bond Scanner (POST)",
          "x-payment-info": {
            protocols: [{ x402: { network: "eip155:8453", asset: "USDC" } }],
            price: { mode: "fixed", amount: "0.01", currency: "USD" },
          },
          requestBody: {
            required: false,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    limit: { type: "integer", default: 15 },
                    maxDays: { type: "number", default: 60 },
                    minVolumeUsd: { type: "number", default: 5000 },
                  },
                },
              },
            },
          },
          responses: {
            200: { description: "Ranked arbitrage & resolution bond opportunities", content: { "application/json": { schema: { type: "object" } } } },
            402: { description: "x402 Payment Required ($0.01 Base USDC)" },
          },
        },
      },
      "/mcp": {
        post: {
          operationId: "mcpRpc",
          summary: "Streamable HTTP MCP server endpoint",
          security: [],
          responses: { 200: { description: "JSON-RPC 2.0 MCP response", content: { "application/json": { schema: { type: "object" } } } } },
        },
      },
    },
  };
}

export function buildLlmsTxt(baseUrl = CANONICAL_URL) {
  return `# ${SERVICE_NAME}
> Real-time Polymarket L2 CLOB slippage, Dutch-book arbitrage, Kalshi cross-venue & resolution-bond APY oracle.

## Endpoints
- Free quick audit: GET ${baseUrl}/api/market-quick?slug=will-zohran-mamdani-be-time-person-of-the-year-2026&tradeSizeUsd=2500
- Free sample JSON: GET ${baseUrl}/api/sample/market-audit
- Paid x402 audit ($0.015 Base USDC): GET/POST ${baseUrl}/api/market-audit
- Paid x402 arb & bond scanner ($0.01 Base USDC): GET/POST ${baseUrl}/api/arb-scan
- Remote Streamable HTTP MCP: ${baseUrl}/mcp
- Local stdio MCP / CLI: npx -y github:gewenbo01-debug/oddspulse-x402 --stdio
- $29 Quant & Arbitrage Kit ZIP: ${baseUrl}/#kit

## Payout Wallet
- Base / EVM USDC & USDT: ${PAY_TO_ADDRESS} (gewenbo.eth)
`;
}

export function buildRobotsTxt(baseUrl = CANONICAL_URL) {
  return `User-agent: *
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
`;
}

export function buildSitemapXml(baseUrl = CANONICAL_URL) {
  const urls = [
    `${baseUrl}/`,
    `${baseUrl}/report`,
    ...GUIDE_SLUGS.map((s) => `${baseUrl}/guides/${s}`),
  ];
  const entries = urls.map((u) => `  <url><loc>${u}</loc><changefreq>daily</changefreq></url>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}
