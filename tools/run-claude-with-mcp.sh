#!/bin/bash

# Run Claude Code with MCP configuration
# This enables MCP tools for Figma and Playwright

echo "Starting Claude Code with MCP tools enabled..."
echo ""
echo "Available MCP tools will be:"
echo "- mcp__figma-context__* (Figma design extraction)"
echo "- mcp__playwright__* (Browser automation)"
echo ""
echo "To extract Figma assets, use commands like:"
echo 'mcp__figma-context__export_asset({"node_id": "3-2683", "format": "png", "scale": 2})'
echo ""

# Start Claude with MCP config
claude --mcp-config /home/ephrin/ws/pangeya-v2/.mcp/config.json "$@"