const CM_PER_IN = 2.54;

const PAPER_SIZES_IN = {
  'letter_8.5x11': { label: 'US Letter / Spirit Standard (8.5 x 11 in)', width_in: 8.5, height_in: 11.0 },
  'a4_210x297': { label: 'ISO A4 Thermal Paper (210 x 297 mm)', width_in: 210 / 25.4, height_in: 297 / 25.4 },
  'spirit_long_8.5x14': { label: 'Spirit Thermal Long / Legal (8.5 x 14 in)', width_in: 8.5, height_in: 14.0 },
};

function round2(n) {
  return Math.round(n * 100) / 100;
}

function tileCount(designDim, printableDim, overlapIn) {
  if (designDim <= printableDim) return 1;
  const effectiveStep = printableDim - overlapIn;
  if (effectiveStep <= 0.5) {
    throw new Error('Printable tile step is too small after subtracting margins and overlap.');
  }
  return 1 + Math.ceil((designDim - printableDim) / effectiveStep);
}

function evaluateOrientation(designW, designH, sheetW, sheetH, marginIn, overlapIn, orientation) {
  const printableW = sheetW - 2 * marginIn;
  const printableH = sheetH - 2 * marginIn;
  if (printableW <= 1 || printableH <= 1) {
    throw new Error('Margin is too large for the selected paper size.');
  }
  const cols = tileCount(designW, printableW, overlapIn);
  const rows = tileCount(designH, printableH, overlapIn);
  return {
    orientation,
    sheet_width_in: round2(sheetW),
    sheet_height_in: round2(sheetH),
    printable_width_in: round2(printableW),
    printable_height_in: round2(printableH),
    cols,
    rows,
    total_pages: cols * rows,
  };
}

export function calculateThermalStencilGrid(args = {}) {
  const unit = args.unit ?? 'in';
  if (!['in', 'cm'].includes(unit)) {
    throw new Error(`Unsupported unit "${unit}". Expected in or cm.`);
  }
  const rawW = Number(args.design_width);
  const rawH = Number(args.design_height);
  if (!Number.isFinite(rawW) || rawW <= 0 || !Number.isFinite(rawH) || rawH <= 0) {
    throw new Error('design_width and design_height must be positive numbers.');
  }

  const paperKey = args.paper_size ?? 'letter_8.5x11';
  const paper = PAPER_SIZES_IN[paperKey];
  if (!paper) {
    throw new Error(`Unsupported paper_size "${paperKey}".`);
  }

  const dpi = args.dpi === undefined ? 300 : Number(args.dpi);
  if (!Number.isFinite(dpi) || dpi < 150 || dpi > 600) {
    throw new Error('dpi must be a number between 150 and 600 (300 DPI recommended for thermal printers).');
  }

  const marginIn = args.margin_in === undefined ? 0.35 : Number(args.margin_in);
  const overlapIn = args.overlap_in === undefined ? 0.5 : Number(args.overlap_in);
  if (!Number.isFinite(marginIn) || marginIn < 0 || marginIn > 2) {
    throw new Error('margin_in must be between 0 and 2 inches.');
  }
  if (!Number.isFinite(overlapIn) || overlapIn < 0 || overlapIn > 2) {
    throw new Error('overlap_in must be between 0 and 2 inches.');
  }

  const autoRotate = args.auto_rotate !== false;
  const horizontalMirror = args.horizontal_mirror !== false;

  const designWidthIn = unit === 'in' ? rawW : rawW / CM_PER_IN;
  const designHeightIn = unit === 'in' ? rawH : rawH / CM_PER_IN;

  const portrait = evaluateOrientation(designWidthIn, designHeightIn, paper.width_in, paper.height_in, marginIn, overlapIn, 'portrait');
  const landscape = evaluateOrientation(designWidthIn, designHeightIn, paper.height_in, paper.width_in, marginIn, overlapIn, 'landscape');

  const chosen = autoRotate && landscape.total_pages < portrait.total_pages ? landscape : portrait;
  const stepW = chosen.printable_width_in - overlapIn;
  const stepH = chosen.printable_height_in - overlapIn;

  const tiles = [];
  for (let r = 0; r < chosen.rows; r += 1) {
    for (let c = 0; c < chosen.cols; c += 1) {
      const originX = round2(c * stepW);
      const originY = round2(r * stepH);
      tiles.push({
        page_number: r * chosen.cols + c + 1,
        row: r + 1,
        col: c + 1,
        origin_in: { x: originX, y: originY },
        origin_px: { x: Math.round(originX * dpi), y: Math.round(originY * dpi) },
        crosshair_overlap_edges: {
          left: c > 0,
          right: c < chosen.cols - 1,
          top: r > 0,
          bottom: r < chosen.rows - 1,
        },
      });
    }
  }

  return {
    design: {
      input_unit: unit,
      width_in: round2(designWidthIn),
      height_in: round2(designHeightIn),
      width_cm: round2(designWidthIn * CM_PER_IN),
      height_cm: round2(designHeightIn * CM_PER_IN),
      dpi,
      width_px: Math.round(designWidthIn * dpi),
      height_px: Math.round(designHeightIn * dpi),
    },
    paper: {
      preset: paperKey,
      label: paper.label,
      margin_in: marginIn,
      overlap_in: overlapIn,
    },
    grid: {
      orientation: chosen.orientation,
      cols: chosen.cols,
      rows: chosen.rows,
      total_pages: chosen.total_pages,
      single_sheet_fit: chosen.total_pages === 1,
      printable_area_in: {
        width: chosen.printable_width_in,
        height: chosen.printable_height_in,
      },
      alternative_orientation_pages:
        chosen.orientation === 'portrait' ? landscape.total_pages : portrait.total_pages,
    },
    tiles,
    thermal_print_settings: {
      scale: '100% / Actual Size (disable Fit-to-Page, Shrink-to-Fit, and borderless auto-scaling)',
      horizontal_mirror: horizontalMirror ? 'ON (required so ink transfers right-side-up onto skin)' : 'OFF (warning: lettering and asymmetric art will appear reversed on skin)',
      color_mode: '1-bit Pure Black or Purple Carbon high-contrast outline',
      recommended_printers: ['Phomemo M08F', 'Brother PocketJet PJ-773 / PJ-863', 'Spirit Classic Thermal Copier'],
    },
    companion_tools: {
      tattoo_stencil_maker: 'https://www.inkforge.me/tattoo-stencil-maker',
      tattoo_sleeve_planner: 'https://www.inkforge.me/tattoo-sleeve-planner',
    },
  };
}
