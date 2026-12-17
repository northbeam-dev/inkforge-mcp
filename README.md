# Inkforge MCP Server (`inkforge-mcp`)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Node.js >= 18](https://img.shields.io/badge/Node.js-%3E%3D18-339933.svg)](https://nodejs.org/)
[![MCP](https://img.shields.io/badge/MCP-stdio-black.svg)](https://modelcontextprotocol.io/)

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-northbeam-dev-inkforge-mcp-19dbea2c/badge.svg)](https://www.tensorblock.co/mcp/servers/github-northbeam-dev-inkforge-mcp-19dbea2c)

[![inkforge-mcp MCP server](https://glama.ai/mcp/servers/northbeam-dev/inkforge-mcp/badges/card.svg)](https://glama.ai/mcp/servers/northbeam-dev/inkforge-mcp)

A lightweight, **free, zero-API-key, zero-dependency, read-only** [Model Context Protocol (MCP)](https://modelcontextprotocol.io/) server for tattoo artists, studios, and clients planning body placement sizing, 300 DPI Spirit thermal stencils, and tattoo cover-ups.

Built and maintained by [Inkforge](https://www.inkforge.me).

## Highlights

- **Zero API keys, zero runtime dependencies**: Pure Node.js ESM (`>= 18.0.0`) using built-in `node:readline` over `stdio` JSON-RPC 2.0.
- **Strictly read-only**: Every tool declares MCP `readOnlyHint: true`, `destructiveHint: false`, `idempotentHint: true`, and `openWorldHint: false`.
- **Built for real studio stencil and cover-up workflows**: Calculate anatomically proportioned placement sizes and aspect ratios, compute exact 1:1 300 DPI multi-page Spirit thermal transfer paper grids for Phomemo M08F / Brother PocketJet printers, and run structured cover-up area and ink density pre-checklists.
- **MIT licensed** open-source codebase.

---

## Available Tools

### 1. `recommend_tattoo_placement_size`

Recommends width and height ranges (in inches and centimeters), ideal aspect ratios, 300 DPI pixel canvas dimensions, curvature cautions, and long-term readability warnings across 15 body placements (`forearm_outer`, `upper_arm_outer`, `full_sleeve`, `neck_side`, `chest`, `full_back`, `thigh`, `wrist`, and more) and 8 tattoo styles.

- **Browser companion guides**: [Tattoo Placement Guide](https://www.inkforge.me/placement) and [4-Zone Tattoo Sleeve Planner](https://www.inkforge.me/tattoo-sleeve-planner).

### 2. `calculate_thermal_stencil_grid`

Calculates exact 1:1 physical-to-pixel 300 DPI dimensions and multi-page thermal transfer tiling grids for **US Letter (8.5 x 11 in)**, **ISO A4 (210 x 297 mm)**, and **Spirit Long (8.5 x 14 in)** paper.

- **Outputs**: Optimal portrait vs. landscape orientation to minimize pages, `cols x rows` sheet count, per-tile pixel origins, alignment crosshair overlap edges, and exact thermal print settings (`100% / Actual Size`, `Horizontal Mirror: ON`, 1-bit Pure Black or Purple Carbon).
- **Browser companion tool**: [Free 300 DPI Tattoo Stencil Maker](https://www.inkforge.me/tattoo-stencil-maker).

### 3. `audit_coverup_ink_checklist`

Estimates required cover-up expansion dimensions (`1.5x-2.0x` area for faded fine-line, `2.0x-3.0x` area for solid black tribal/lettering, saturated color, or scarred ink), checks style compatibility (flagging fine-line over solid black without laser fading), recommends thermal stencil contrast and line weights, and outputs a 6-step artist pre-consultation checklist.

- **Browser companion guides**: [Neck Tattoo Cover-Up Guide](https://www.inkforge.me/neck-tattoo-cover-up) and [Best AI Tattoo Stencil & Cover-Up Generators](https://www.inkforge.me/best-ai-tattoo-stencil-and-cover-up-generators).

---

## Quick Installation

Run directly from GitHub with `npx` (no API key or local install required):

### Claude Desktop (`claude_desktop_config.json`)

```json
{
  "mcpServers": {
    "inkforge": {
      "command": "npx",
      "args": ["-y", "github:northbeam-dev/inkforge-mcp"]
    }
  }
}
```

### Cursor (`.cursor/mcp.json`)

```json
{
  "mcpServers": {
    "inkforge": {
      "command": "npx",
      "args": ["-y", "github:northbeam-dev/inkforge-mcp"]
    }
  }
}
```

### Windsurf (`~/.codeium/windsurf/mcp_config.json`)

```json
{
  "mcpServers": {
    "inkforge": {
      "command": "npx",
      "args": ["-y", "github:northbeam-dev/inkforge-mcp"]
    }
  }
}
```

### Local Development & Testing

```bash
git clone https://github.com/northbeam-dev/inkforge-mcp.git
cd inkforge-mcp
npm test
npm run test:e2e
```

## Related Inkforge Browser Tools

- Homepage (AI Tattoo & Cover-Up Studio): [https://www.inkforge.me](https://www.inkforge.me)
- 300 DPI 1:1 Tattoo Stencil Maker: [https://www.inkforge.me/tattoo-stencil-maker](https://www.inkforge.me/tattoo-stencil-maker)
- 4-Zone Tattoo Sleeve Planner: [https://www.inkforge.me/tattoo-sleeve-planner](https://www.inkforge.me/tattoo-sleeve-planner)
- Tattoo Placement Sizing Guide: [https://www.inkforge.me/placement](https://www.inkforge.me/placement)
- Neck Tattoo Cover-Up Guide: [https://www.inkforge.me/neck-tattoo-cover-up](https://www.inkforge.me/neck-tattoo-cover-up)

## Glama Directory Listing

Browse tools, inspect the Glama quality score, or test this server online with [MCP Inspector](https://glama.ai/mcp/inspector) on the [inkforge-mcp Glama server page](https://glama.ai/mcp/servers/northbeam-dev/inkforge-mcp).

## License

MIT License. Maintained by Northbeam Labs (`support@inkforge.me`).
