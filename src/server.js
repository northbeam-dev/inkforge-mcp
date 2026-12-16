import { recommendTattooPlacementSize } from './tools/placementSize.js';
import { calculateThermalStencilGrid } from './tools/stencilGrid.js';
import { auditCoverupInkChecklist } from './tools/coverupChecklist.js';

export const SERVER_INFO = {
  name: 'inkforge-mcp',
  version: '1.0.0',
};

export const SUPPORTED_PROTOCOL_VERSIONS = [
  '2025-06-18',
  '2025-03-26',
  '2024-11-05',
];

const READ_ONLY_ANNOTATIONS = {
  readOnlyHint: true,
  destructiveHint: false,
  idempotentHint: true,
  openWorldHint: false,
};

export const TOOLS = [
  {
    name: 'recommend_tattoo_placement_size',
    description:
      'Recommend anatomically proportioned tattoo dimensions (in and cm), ideal aspect ratios, 300 DPI pixel canvas sizes, and minimum longevity sizing warnings by body placement and tattoo style.',
    annotations: READ_ONLY_ANNOTATIONS,
    inputSchema: {
      type: 'object',
      properties: {
        placement: {
          type: 'string',
          enum: [
            'forearm_outer',
            'forearm_inner',
            'upper_arm_outer',
            'inner_bicep',
            'half_sleeve',
            'full_sleeve',
            'neck_side',
            'neck_back',
            'chest',
            'full_back',
            'calf',
            'thigh',
            'ribcage',
            'wrist',
            'shoulder_blade',
          ],
          description: 'Target body placement zone (default: "forearm_outer").',
        },
        style: {
          type: 'string',
          enum: [
            'fine_line',
            'black_and_grey',
            'traditional',
            'neo_traditional',
            'japanese_irezumi',
            'blackwork',
            'cybersigilism',
            'realism',
          ],
          description: 'Tattoo artistic style used to check minimum readable height (default: "black_and_grey").',
        },
        detail_level: {
          type: 'string',
          enum: ['minimal', 'medium', 'high'],
          description: 'Line and shading complexity (default: "medium").',
        },
        unit: {
          type: 'string',
          enum: ['in', 'cm'],
          description: 'Preferred output display unit (default: "in").',
        },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'calculate_thermal_stencil_grid',
    description:
      'Calculate exact 1:1 true-size 300 DPI pixel dimensions and multi-page Spirit thermal transfer paper tiling grids (US Letter, A4, or 8.5x14 Long) with overlap crosshair coordinates for Phomemo M08F and Brother PocketJet printers.',
    annotations: READ_ONLY_ANNOTATIONS,
    inputSchema: {
      type: 'object',
      properties: {
        design_width: { type: 'number', description: 'Target physical tattoo stencil width.' },
        design_height: { type: 'number', description: 'Target physical tattoo stencil height.' },
        unit: {
          type: 'string',
          enum: ['in', 'cm'],
          description: 'Measurement unit for design_width and design_height (default: "in").',
        },
        paper_size: {
          type: 'string',
          enum: ['letter_8.5x11', 'a4_210x297', 'spirit_long_8.5x14'],
          description: 'Thermal stencil paper size preset (default: "letter_8.5x11").',
        },
        dpi: { type: 'number', description: 'Export print resolution between 150 and 600 DPI (default: 300).' },
        margin_in: { type: 'number', description: 'Non-printable margin per side in inches (default: 0.35).' },
        overlap_in: { type: 'number', description: 'Alignment crosshair overlap strip between adjacent tiles in inches (default: 0.5).' },
        auto_rotate: { type: 'boolean', description: 'Automatically choose portrait or landscape to minimize sheet count (default: true).' },
        horizontal_mirror: { type: 'boolean', description: 'Whether horizontal thermal mirror flip is enabled (default: true).' },
      },
      required: ['design_width', 'design_height'],
      additionalProperties: false,
    },
  },
  {
    name: 'audit_coverup_ink_checklist',
    description:
      'Compute recommended cover-up tattoo expansion dimensions (1.5x to 3x area), evaluate style compatibility against existing ink density or scarring, and output a 6-step studio pre-consultation and thermal stencil prep checklist.',
    annotations: READ_ONLY_ANNOTATIONS,
    inputSchema: {
      type: 'object',
      properties: {
        old_tattoo_width: { type: 'number', description: 'Width of the existing tattoo to cover.' },
        old_tattoo_height: { type: 'number', description: 'Height of the existing tattoo to cover.' },
        unit: {
          type: 'string',
          enum: ['in', 'cm'],
          description: 'Measurement unit (default: "in").',
        },
        old_ink_density: {
          type: 'string',
          enum: [
            'faded_gray_fine_line',
            'medium_shaded',
            'solid_black_tribal_lettering',
            'saturated_color_blob',
            'scarred_raised_ink',
          ],
          description: 'Existing pigment density and tissue condition (default: "solid_black_tribal_lettering").',
        },
        desired_style: {
          type: 'string',
          enum: ['heavy_floral', 'blackwork', 'japanese_irezumi', 'neo_traditional', 'black_and_grey', 'fine_line'],
          description: 'Intended cover-up art style (default: "heavy_floral").',
        },
        placement: { type: 'string', description: 'Optional body placement description (e.g., "neck_side", "forearm").' },
        laser_fade_sessions: { type: 'number', description: 'Completed laser fading sessions prior to cover-up (default: 0).' },
      },
      required: ['old_tattoo_width', 'old_tattoo_height'],
      additionalProperties: false,
    },
  },
];

function jsonRpcResult(id, result) {
  return { jsonrpc: '2.0', id, result };
}

function jsonRpcError(id, code, message) {
  return { jsonrpc: '2.0', id, error: { code, message } };
}

export function handleJsonRpcMessage(msg) {
  if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    return jsonRpcError(msg?.id ?? null, -32600, 'Invalid Request: expected JSON-RPC 2.0 object with method.');
  }

  const isNotification = msg.id === undefined;

  if (msg.method === 'initialize') {
    const requested = msg.params?.protocolVersion;
    const protocolVersion = SUPPORTED_PROTOCOL_VERSIONS.includes(requested)
      ? requested
      : SUPPORTED_PROTOCOL_VERSIONS[0];

    return jsonRpcResult(msg.id, {
      protocolVersion,
      capabilities: {
        tools: { listChanged: false },
      },
      serverInfo: SERVER_INFO,
    });
  }

  if (msg.method === 'notifications/initialized' || msg.method === 'notifications/cancelled') {
    return null;
  }

  if (msg.method === 'ping') {
    return jsonRpcResult(msg.id, {});
  }

  if (msg.method === 'tools/list') {
    return jsonRpcResult(msg.id, { tools: TOOLS });
  }

  if (msg.method === 'tools/call') {
    const toolName = msg.params?.name;
    const toolArgs = msg.params?.arguments ?? {};
    try {
      let data;
      if (toolName === 'recommend_tattoo_placement_size') {
        data = recommendTattooPlacementSize(toolArgs);
      } else if (toolName === 'calculate_thermal_stencil_grid') {
        data = calculateThermalStencilGrid(toolArgs);
      } else if (toolName === 'audit_coverup_ink_checklist') {
        data = auditCoverupInkChecklist(toolArgs);
      } else {
        return jsonRpcError(msg.id, -32602, `Unknown tool: "${toolName}".`);
      }

      return jsonRpcResult(msg.id, {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data,
        isError: false,
      });
    } catch (err) {
      return jsonRpcResult(msg.id, {
        content: [{ type: 'text', text: `Error: ${err.message}` }],
        isError: true,
      });
    }
  }

  if (isNotification) {
    return null;
  }
  return jsonRpcError(msg.id, -32601, `Method not found: "${msg.method}".`);
}
