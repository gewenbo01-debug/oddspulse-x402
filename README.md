# OddsPulse x402 · Prediction Market CLOB Slippage & Arbitrage Oracle

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-gewenbo01-debug-oddspulse-x402-f7afa12f/badge.svg)](https://www.tensorblock.co/mcp/servers/github-gewenbo01-debug-oddspulse-x402-f7afa12f)

Real-time Polymarket L2 CLOB slippage simulator, multi-outcome Dutch-book overround scanner, Kalshi cross-venue matcher, fractional Kelly sizing, and short-dated resolution-bond APY screener.

## Links

- **Live:** [oddspulse.psyverse.fun](https://oddspulse.psyverse.fun)
- **GitHub:** [github.com/gewenbo01-debug/oddspulse-x402](https://github.com/gewenbo01-debug/oddspulse-x402)
- **MCP Endpoint:** `https://oddspulse.psyverse.fun/mcp`
- **Glama Connector:** [glama.ai/mcp/connectors/io.github.gewenbo01-debug/oddspulse-x402](https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/oddspulse-x402)
- **Sovereign Payment Portal:** [psyverse.fun/payment](https://psyverse.fun/payment)

## Quick Start

```bash
# Local stdio MCP server (Claude Code / Cursor / OpenClaw)
npx -y github:gewenbo01-debug/oddspulse-x402 --stdio

# Audit live CLOB depth for top market or specific slug
npx -y github:gewenbo01-debug/oddspulse-x402 --scan --size 2500

# Screen multi-outcome arbitrage & resolution bonds
npx -y github:gewenbo01-debug/oddspulse-x402 --arb --limit 20
```

## Paid Endpoints (x402 · Base USDC)

- `GET/POST /api/market-audit` (`$0.015` Base USDC) — L2 CLOB slippage curve (`$500`/`$2,500`/`$10,000`), Kalshi match, bond APY & Kelly sizing
- `GET/POST /api/arb-scan` (`$0.01` Base USDC) — Multi-outcome Dutch-book overrounds & resolution-bond rankings
- `$29` Quant & Arbitrage Kit ZIP (8 production ESM modules + GitHub Action) via 5-chain USDC/USDT or [PayPal](https://paypal.me/gewenbo888/29)

## About

Part of the [Psyverse](https://psyverse.fun) portfolio by [Gewenbo](https://psyverse.fun) (`gewenbo.eth`).
