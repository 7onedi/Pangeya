# Microsoft Playwright MCP Server

This directory contains the setup and configuration for the official Microsoft Playwright MCP (Model Context Protocol) server integration.

## Overview

The Microsoft Playwright MCP server provides AI assistants with browser automation capabilities using accessibility snapshots, making it fast, lightweight, and LLM-friendly without requiring vision models.

## Quick Start

### Docker Setup (Recommended)

The easiest way to use Playwright MCP is with Docker:

```bash
# Start with the main project
docker compose up -d

# The playwright-mcp service will be available as part of the stack
```

The Docker setup uses the official Microsoft image: `mcr.microsoft.com/playwright/mcp:latest`

### Local Installation

For local development or direct MCP client integration:

```bash
# Install globally
npm install -g @playwright/mcp

# Or run directly with npx
npx @playwright/mcp@latest
```

## MCP Client Configuration

### Claude Desktop

Add to your Claude Desktop configuration (`~/AppData/Roaming/Claude/claude_desktop_config.json` on Windows or `~/Library/Application Support/Claude/claude_desktop_config.json` on macOS):

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest"]
    }
  }
}
```

### VS Code/Cursor/Windsurf

For Docker-based setup:

```json
{
  "mcpServers": {
    "playwright": {
      "command": "docker",
      "args": [
        "run", "-i", "--rm", "--init", 
        "--pull=always", 
        "mcr.microsoft.com/playwright/mcp"
      ]
    }
  }
}
```

### Advanced Configuration

For more control, create a configuration file:

```json
{
  "mcpServers": {
    "playwright": {
      "command": "npx",
      "args": ["@playwright/mcp@latest"],
      "env": {
        "PLAYWRIGHT_BROWSER": "chromium",
        "PLAYWRIGHT_HEADLESS": "true"
      }
    }
  }
}
```

## Available Capabilities

The Playwright MCP server provides the following browser automation tools:

- **Page Navigation**: Navigate to URLs and interact with web pages
- **Element Interaction**: Click, type, and interact with page elements
- **Content Extraction**: Extract text, HTML, and other content from pages
- **Screenshot Capture**: Take screenshots for visual verification
- **Form Handling**: Fill out and submit forms
- **Accessibility Features**: Uses accessibility tree for better element identification

## Integration with Pangeya Project

### Testing the Flower Menu

You can use the MCP server to test the flower menu navigation:

```javascript
// Example MCP interaction
navigate_to("http://localhost:3000")
take_screenshot()
click_element("petal containing 'Tour'")
wait_for_page_load()
take_screenshot()
```

### Development Workflow

1. **Start the project**: `docker compose up -d`
2. **Connect MCP client**: Use Claude Desktop, VS Code, or Cursor
3. **Test interactions**: Navigate and interact with the Pangeya frontend
4. **Debug issues**: Use screenshots and element inspection

## File Structure

```
tools/playwright-mcp/
├── README.md              # This documentation
├── config/               # Configuration files
├── screenshots/          # Screenshot outputs
├── data/                # Server data and logs
└── examples/            # Usage examples
```

## Configuration Options

The server supports various configuration options:

- **Browser Type**: Chromium (default), Firefox, Safari (WebKit)
- **Headless Mode**: Run with or without browser UI
- **Network Settings**: Proxy, timeout, and connection settings
- **Capabilities**: Enable/disable specific browser features

## Troubleshooting

### Common Issues

1. **Docker Pull Issues**: Ensure you have internet access and Docker is running
2. **Permission Errors**: Check volume mount permissions for screenshots and data directories
3. **Network Connectivity**: Ensure the playwright-mcp service can reach the frontend service

### Debug Mode

Enable verbose logging by setting environment variables:

```bash
DEBUG=playwright:* docker compose up playwright-mcp
```

## Security Considerations

- The MCP server runs in a containerized environment
- It has access to the internal Docker network only
- Screenshots are stored locally in mounted volumes
- No external network access beyond the project scope

## Updates

To update to the latest version:

```bash
# For Docker setup
docker compose pull playwright-mcp
docker compose up -d --force-recreate playwright-mcp

# For local installation
npm update -g @playwright/mcp
```

## Support

- [Microsoft Playwright MCP GitHub](https://github.com/microsoft/playwright-mcp)
- [Playwright Documentation](https://playwright.dev/)
- [MCP Protocol Specification](https://modelcontextprotocol.io/)

## Project Integration Notes

This MCP server is specifically configured for the Pangeya v2 project to:

- Test the flower menu navigation system
- Verify responsive design across different screen sizes  
- Automate screenshot capture for visual regression testing
- Support AI-driven browser automation for development and testing

The server runs alongside the frontend and puppeteer services as part of the integrated development environment.