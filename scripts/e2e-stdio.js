import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import path from 'node:path';
import readline from 'node:readline';

const serverPath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/index.js');
const child = spawn(process.execPath, [serverPath], { stdio: ['pipe', 'pipe', 'pipe'] });
const rl = readline.createInterface({ input: child.stdout });
const pending = new Map();

rl.on('line', (line) => {
  const msg = JSON.parse(line);
  if (pending.has(msg.id)) {
    const resolve = pending.get(msg.id);
    pending.delete(msg.id);
    resolve(msg);
  }
});

function rpc(id, method, params) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout waiting for id=${id} (${method})`)), 5000);
    pending.set(id, (msg) => {
      clearTimeout(timer);
      resolve(msg);
    });
    child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
  });
}

try {
  const initResp = await rpc(1, 'initialize', {
    protocolVersion: '2025-03-26',
    capabilities: {},
    clientInfo: { name: 'e2e-smoke', version: '1.0.0' },
  });
  assert.equal(initResp.result.serverInfo.name, 'inkforge-mcp');

  child.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`);

  const listResp = await rpc(2, 'tools/list', {});
  assert.deepEqual(
    listResp.result.tools.map((t) => t.name),
    ['recommend_tattoo_placement_size', 'calculate_thermal_stencil_grid', 'audit_coverup_ink_checklist']
  );

  const sizeResp = await rpc(3, 'tools/call', {
    name: 'recommend_tattoo_placement_size',
    arguments: { placement: 'upper_arm_outer', style: 'neo_traditional', detail_level: 'high' },
  });
  assert.equal(sizeResp.result.isError, false);
  assert.equal(sizeResp.result.structuredContent.placement, 'upper_arm_outer');

  const gridResp = await rpc(4, 'tools/call', {
    name: 'calculate_thermal_stencil_grid',
    arguments: { design_width: 11, design_height: 16, unit: 'in', paper_size: 'letter_8.5x11' },
  });
  assert.equal(gridResp.result.isError, false);
  assert.equal(gridResp.result.structuredContent.grid.total_pages, 4);

  const coverResp = await rpc(5, 'tools/call', {
    name: 'audit_coverup_ink_checklist',
    arguments: { old_tattoo_width: 3.5, old_tattoo_height: 2.5, old_ink_density: 'solid_black_tribal_lettering', desired_style: 'japanese_irezumi' },
  });
  assert.equal(coverResp.result.isError, false);
  assert.equal(coverResp.result.structuredContent.style_assessment.compatibility, 'high');

  console.log('E2E_STDIO_PASS: inkforge-mcp initialize, tools/list (3 tools), and tools/call (3/3) verified cleanly.');
} finally {
  child.stdin.end();
  child.kill();
}
