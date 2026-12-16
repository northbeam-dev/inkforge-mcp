import test from 'node:test';
import assert from 'node:assert/strict';
import { recommendTattooPlacementSize } from '../src/tools/placementSize.js';
import { calculateThermalStencilGrid } from '../src/tools/stencilGrid.js';
import { auditCoverupInkChecklist } from '../src/tools/coverupChecklist.js';
import { handleJsonRpcMessage } from '../src/server.js';

test('recommend_tattoo_placement_size returns forearm ranges and 300 DPI pixels', () => {
  const res = recommendTattooPlacementSize({ placement: 'forearm_outer', style: 'black_and_grey', detail_level: 'medium' });
  assert.equal(res.placement, 'forearm_outer');
  assert.equal(res.recommended_dimensions.width_in[0], 3.5);
  assert.ok(res.canvas_300dpi_pixels_at_midpoint.height_px > 2000);
});

test('recommend_tattoo_placement_size flags realism on tiny wrist canvas', () => {
  const res = recommendTattooPlacementSize({ placement: 'wrist', style: 'realism', detail_level: 'high' });
  assert.ok(res.warnings.length >= 1);
});

test('calculate_thermal_stencil_grid fits standard 5x7 in stencil on 1 Letter sheet', () => {
  const res = calculateThermalStencilGrid({ design_width: 5, design_height: 7, unit: 'in', paper_size: 'letter_8.5x11' });
  assert.equal(res.grid.total_pages, 1);
  assert.equal(res.grid.single_sheet_fit, true);
  assert.equal(res.design.width_px, 1500);
  assert.equal(res.design.height_px, 2100);
});

test('calculate_thermal_stencil_grid tiles 12x18 in full sleeve across multiple sheets with crosshairs', () => {
  const res = calculateThermalStencilGrid({ design_width: 12, design_height: 18, unit: 'in', paper_size: 'letter_8.5x11' });
  assert.equal(res.grid.single_sheet_fit, false);
  assert.equal(res.grid.cols, 2);
  assert.equal(res.grid.rows, 2);
  assert.equal(res.grid.total_pages, 4);
  assert.equal(res.tiles.length, 4);
});

test('calculate_thermal_stencil_grid supports metric cm input on A4 thermal paper', () => {
  const res = calculateThermalStencilGrid({ design_width: 15, design_height: 22, unit: 'cm', paper_size: 'a4_210x297' });
  assert.equal(res.grid.total_pages, 1);
  assert.ok(res.design.width_in > 5.8 && res.design.width_in < 6.0);
});

test('audit_coverup_ink_checklist flags fine_line over solid_black_tribal_lettering without laser', () => {
  const res = auditCoverupInkChecklist({
    old_tattoo_width: 3,
    old_tattoo_height: 4,
    unit: 'in',
    old_ink_density: 'solid_black_tribal_lettering',
    desired_style: 'fine_line',
    laser_fade_sessions: 0,
  });
  assert.equal(res.style_assessment.compatibility, 'incompatible_without_laser');
  assert.equal(res.checklist.length, 6);
  assert.ok(res.recommended_coverup_canvas.width_in[0] >= 4.3);
});

test('audit_coverup_ink_checklist approves heavy_floral over faded_gray_fine_line', () => {
  const res = auditCoverupInkChecklist({
    old_tattoo_width: 3,
    old_tattoo_height: 4,
    old_ink_density: 'faded_gray_fine_line',
    desired_style: 'heavy_floral',
  });
  assert.equal(res.style_assessment.compatibility, 'high');
  assert.equal(res.stencil_prep_targets.horizontal_mirror, true);
});

test('JSON-RPC 2.0 server handles initialize, tools/list, tools/call, and errors', () => {
  const init = handleJsonRpcMessage({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-03-26' } });
  assert.equal(init.result.serverInfo.name, 'inkforge-mcp');
  const list = handleJsonRpcMessage({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} });
  assert.equal(list.result.tools.length, 3);
  const bad = handleJsonRpcMessage({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'missing', arguments: {} } });
  assert.equal(bad.error.code, -32602);
});
