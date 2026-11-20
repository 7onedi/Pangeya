#!/bin/bash
# Start Playwright MCP server via Docker
cd "$(dirname "$0")/../.."
docker compose up -d playwright-mcp