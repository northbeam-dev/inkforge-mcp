const CM_PER_IN = 2.54;

const PLACEMENT_SPECS = {
  forearm_outer: {
    label: 'Outer Forearm',
    width_in: [3.5, 5.5],
    height_in: [6.0, 9.5],
    aspect_ratio: '2:3 or 9:16 (vertical taper)',
    curvature_risk: 'moderate',
    notes: 'Tapers toward the wrist; keep key focal faces or text in the wider upper two-thirds.',
  },
  forearm_inner: {
    label: 'Inner Forearm',
    width_in: [3.0, 4.5],
    height_in: [5.5, 8.5],
    aspect_ratio: '1:2 or 9:16 (vertical)',
    curvature_risk: 'low',
    notes: 'Flattest vertical panel on the arm; strong visibility for fine-line, script, and floral stems.',
  },
  upper_arm_outer: {
    label: 'Upper Outer Arm / Deltoid',
    width_in: [5.0, 7.0],
    height_in: [6.0, 8.5],
    aspect_ratio: '4:5 (portrait anchor)',
    curvature_risk: 'moderate',
    notes: 'Primary sleeve focal anchor (40-45% of a full sleeve); follows shoulder cap curve cleanly.',
  },
  inner_bicep: {
    label: 'Inner Bicep',
    width_in: [4.0, 5.5],
    height_in: [5.0, 7.0],
    aspect_ratio: '3:4 (portrait)',
    curvature_risk: 'moderate',
    notes: 'High-movement skin near armpit; leave 1 in buffer below axillary crease.',
  },
  half_sleeve: {
    label: 'Half Sleeve Wrap (Upper or Lower Arm)',
    width_in: [9.0, 12.5],
    height_in: [7.0, 9.5],
    aspect_ratio: '4:3 (horizontal wrap)',
    curvature_risk: 'high',
    notes: 'Exceeds single Letter sheet width; requires multi-page 300 DPI tiled stencil with alignment crosshairs.',
  },
  full_sleeve: {
    label: 'Full Arm Sleeve Wrap',
    width_in: [10.0, 14.0],
    height_in: [18.0, 24.0],
    aspect_ratio: '3:5 (4-zone wrap)',
    curvature_risk: 'high',
    notes: 'Plan across 4 anatomical zones (outer upper arm, inner bicep, elbow flex hinge, forearm); avoid rigid portraits over elbow joint.',
  },
  neck_side: {
    label: 'Side of Neck',
    width_in: [2.5, 4.5],
    height_in: [3.5, 6.0],
    aspect_ratio: '2:3 (vertical flow)',
    curvature_risk: 'high',
    notes: 'Thin, mobile skin that ages faster; avoid micro-detail under 0.15 in line spacing.',
  },
  neck_back: {
    label: 'Back of Neck / Nape',
    width_in: [2.5, 4.5],
    height_in: [2.5, 5.0],
    aspect_ratio: '1:1 or 4:5 (symmetrical)',
    curvature_risk: 'low',
    notes: 'Good symmetrical anchor aligned with cervical spine; verify hairline margin.',
  },
  chest: {
    label: 'Chest Panel (Single Side or Full)',
    width_in: [6.0, 13.0],
    height_in: [5.0, 8.0],
    aspect_ratio: '3:2 or 16:9 (horizontal)',
    curvature_risk: 'moderate',
    notes: 'Mirror symmetry across sternum works cleanly; check clavicle alignment with client standing relaxed.',
  },
  full_back: {
    label: 'Full Back Piece',
    width_in: [12.0, 16.0],
    height_in: [16.0, 22.0],
    aspect_ratio: '3:4 (large portrait canvas)',
    curvature_risk: 'moderate',
    notes: 'Requires 4 to 6 tiled thermal sheets at 300 DPI; anchor centerline to spine.',
  },
  calf: {
    label: 'Outer or Back Calf',
    width_in: [4.5, 6.5],
    height_in: [7.0, 10.5],
    aspect_ratio: '2:3 (vertical)',
    curvature_risk: 'moderate',
    notes: 'Strong vertical canvas; check muscle flex distortion when client stands on tiptoe.',
  },
  thigh: {
    label: 'Outer or Front Thigh',
    width_in: [6.0, 9.0],
    height_in: [8.0, 12.0],
    aspect_ratio: '3:4 (large portrait)',
    curvature_risk: 'low',
    notes: 'Broad low-distortion canvas ideal for high-detail realism, botanical, and Japanese compositions.',
  },
  ribcage: {
    label: 'Ribcage / Side Torso',
    width_in: [4.5, 7.5],
    height_in: [6.5, 11.0],
    aspect_ratio: '2:3 (vertical flow)',
    curvature_risk: 'moderate',
    notes: 'Align stencil while client stands with arm neutral; ribcage expands during breathing.',
  },
  wrist: {
    label: 'Inner Wrist',
    width_in: [1.5, 2.5],
    height_in: [1.5, 3.0],
    aspect_ratio: '1:1 or 3:4 (compact)',
    curvature_risk: 'moderate',
    notes: 'High-friction flex zone; keep linework simple and leave 0.5 in clearance from palm crease.',
  },
  shoulder_blade: {
    label: 'Shoulder Blade / Scapula',
    width_in: [4.5, 6.5],
    height_in: [5.0, 7.5],
    aspect_ratio: '4:5 (portrait)',
    curvature_risk: 'low',
    notes: 'Stable flat area for medium floral, ornamental, and traditional pieces.',
  },
};

const STYLE_MIN_SCALE_FACTOR = {
  fine_line: { min_height_in: 2.0, detail_note: 'Needs generous negative space so tight 3RL lines do not blur as ink settles over 3-5 years.' },
  black_and_grey: { min_height_in: 4.0, detail_note: 'Requires enough surface area for smooth gray-wash transitions.' },
  traditional: { min_height_in: 3.0, detail_note: 'Bold outlines age cleanly at medium sizes; avoid overcrowding internal shading.' },
  neo_traditional: { min_height_in: 4.5, detail_note: 'Layered line weights and decorative framing read best at 4.5 in or taller.' },
  japanese_irezumi: { min_height_in: 6.0, detail_note: 'Flowing wind bars, waves, and scales require large cohesive panels.' },
  blackwork: { min_height_in: 3.0, detail_note: 'High contrast silhouettes hold crisp edges across most placements.' },
  cybersigilism: { min_height_in: 4.0, detail_note: 'Fine organic spikes benefit from elongated vertical or wrap proportions.' },
  realism: { min_height_in: 5.0, detail_note: 'Micro-portraits below 5 in risk losing facial contrast and subtle highlights over time.' },
};

function round2(n) {
  return Math.round(n * 100) / 100;
}

export function recommendTattooPlacementSize(args = {}) {
  const placement = args.placement ?? 'forearm_outer';
  const spec = PLACEMENT_SPECS[placement];
  if (!spec) {
    throw new Error(`Unsupported placement "${placement}".`);
  }
  const style = args.style ?? 'black_and_grey';
  const styleRule = STYLE_MIN_SCALE_FACTOR[style];
  if (!styleRule) {
    throw new Error(`Unsupported style "${style}".`);
  }
  const detailLevel = args.detail_level ?? 'medium';
  if (!['minimal', 'medium', 'high'].includes(detailLevel)) {
    throw new Error(`Unsupported detail_level "${detailLevel}". Expected minimal, medium, or high.`);
  }
  const unit = args.unit ?? 'in';
  if (!['in', 'cm'].includes(unit)) {
    throw new Error(`Unsupported unit "${unit}". Expected in or cm.`);
  }

  const detailMultiplier = detailLevel === 'high' ? 1.15 : detailLevel === 'minimal' ? 0.9 : 1.0;
  const recWidthIn = [
    round2(spec.width_in[0] * (detailLevel === 'high' ? 1.1 : 1.0)),
    round2(spec.width_in[1]),
  ];
  const minSafeHeightIn = Math.max(spec.height_in[0], styleRule.min_height_in * detailMultiplier);
  const recHeightIn = [
    round2(Math.min(minSafeHeightIn, spec.height_in[1])),
    round2(spec.height_in[1]),
  ];

  const warnings = [];
  if (styleRule.min_height_in > spec.height_in[1]) {
    warnings.push(
      `${style} typically needs at least ${styleRule.min_height_in} in height, which exceeds standard ${spec.label} space (${spec.height_in[1]} in max). Consider simplifying detail or choosing a larger placement.`
    );
  }
  if (detailLevel === 'high' && spec.height_in[1] <= 4.0) {
    warnings.push('High detail on a small placement (< 4 in) increases long-term ink spread risk.');
  }

  const midW = (recWidthIn[0] + recWidthIn[1]) / 2;
  const midH = (recHeightIn[0] + recHeightIn[1]) / 2;
  const needsMultiPageTiling = midW > 7.8 || midH > 10.3;

  return {
    placement,
    placement_label: spec.label,
    style,
    detail_level: detailLevel,
    preferred_unit: unit,
    recommended_dimensions: {
      width_in: recWidthIn,
      height_in: recHeightIn,
      width_cm: [round2(recWidthIn[0] * CM_PER_IN), round2(recWidthIn[1] * CM_PER_IN)],
      height_cm: [round2(recHeightIn[0] * CM_PER_IN), round2(recHeightIn[1] * CM_PER_IN)],
    },
    aspect_ratio: spec.aspect_ratio,
    canvas_300dpi_pixels_at_midpoint: {
      width_px: Math.round(midW * 300),
      height_px: Math.round(midH * 300),
    },
    curvature_risk: spec.curvature_risk,
    multi_page_tiling_likely: needsMultiPageTiling,
    placement_notes: spec.notes,
    style_longevity_note: styleRule.detail_note,
    warnings,
    companion_tools: {
      placement_guide: 'https://www.inkforge.me/placement',
      sleeve_planner: 'https://www.inkforge.me/tattoo-sleeve-planner',
      stencil_maker: 'https://www.inkforge.me/tattoo-stencil-maker',
    },
  };
}
