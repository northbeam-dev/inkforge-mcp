const CM_PER_IN = 2.54;

const DENSITY_MATRIX = {
  faded_gray_fine_line: {
    label: 'Faded Gray / Old Fine-Line',
    area_multiplier: [1.5, 2.0],
    linear_scale: [1.25, 1.45],
    stencil_contrast_pct: '45-55%',
    line_weight_px: '1.0-1.5 px (Clean Line)',
    recommended_styles: ['neo_traditional', 'heavy_floral', 'black_and_grey'],
    laser_note: 'Usually coverable without laser fading; dark shading pockets should sit directly over the old lines.',
  },
  medium_shaded: {
    label: 'Medium Shaded / Aged Black & Grey',
    area_multiplier: [1.8, 2.5],
    linear_scale: [1.35, 1.6],
    stencil_contrast_pct: '55-65%',
    line_weight_px: '1.5-2.0 px',
    recommended_styles: ['heavy_floral', 'neo_traditional', 'japanese_irezumi', 'blackwork'],
    laser_note: 'Optional 1 laser lightening pass expands color options, though dense botanical or Japanese layers work directly.',
  },
  solid_black_tribal_lettering: {
    label: 'Solid Black Lettering / Tribal',
    area_multiplier: [2.0, 3.0],
    linear_scale: [1.45, 1.75],
    stencil_contrast_pct: '60-75%',
    line_weight_px: '1.5-2.5 px (Bold structural outlines)',
    recommended_styles: ['blackwork', 'japanese_irezumi', 'neo_traditional', 'heavy_floral'],
    laser_note: '1 to 2 laser fade passes strongly recommended if targeting lighter styles; otherwise commit to high-density dark anchors.',
  },
  saturated_color_blob: {
    label: 'Saturated Color Blob / Blowout',
    area_multiplier: [2.0, 3.0],
    linear_scale: [1.45, 1.75],
    stencil_contrast_pct: '55-70%',
    line_weight_px: '1.5-2.0 px (Realism Guide / Stipple)',
    recommended_styles: ['heavy_floral', 'japanese_irezumi', 'blackwork'],
    laser_note: 'Cool dark pigments (deep blues, blacks, purples) neutralize warm reds/yellows better than light washes.',
  },
  scarred_raised_ink: {
    label: 'Scarred / Raised Ink Tissue',
    area_multiplier: [2.2, 3.0],
    linear_scale: [1.5, 1.75],
    stencil_contrast_pct: '55-70%',
    line_weight_px: '1.5-2.0 px (Textured organic camouflage)',
    recommended_styles: ['heavy_floral', 'japanese_irezumi', 'blackwork'],
    laser_note: 'Avoid rigid geometric straight lines across raised scar ridges; organic textures (petals, scales, waves) break up surface shadows.',
  },
};

function round2(n) {
  return Math.round(n * 100) / 100;
}

export function auditCoverupInkChecklist(args = {}) {
  const unit = args.unit ?? 'in';
  if (!['in', 'cm'].includes(unit)) {
    throw new Error(`Unsupported unit "${unit}". Expected in or cm.`);
  }
  const rawW = Number(args.old_tattoo_width);
  const rawH = Number(args.old_tattoo_height);
  if (!Number.isFinite(rawW) || rawW <= 0 || !Number.isFinite(rawH) || rawH <= 0) {
    throw new Error('old_tattoo_width and old_tattoo_height must be positive numbers.');
  }

  const densityKey = args.old_ink_density ?? 'solid_black_tribal_lettering';
  const profile = DENSITY_MATRIX[densityKey];
  if (!profile) {
    throw new Error(`Unsupported old_ink_density "${densityKey}".`);
  }

  const desiredStyle = args.desired_style ?? 'heavy_floral';
  const validStyles = ['heavy_floral', 'blackwork', 'japanese_irezumi', 'neo_traditional', 'black_and_grey', 'fine_line'];
  if (!validStyles.includes(desiredStyle)) {
    throw new Error(`Unsupported desired_style "${desiredStyle}".`);
  }

  const laserSessions = Math.max(0, Math.floor(Number(args.laser_fade_sessions ?? 0)));
  const laserReduction = Math.min(0.25, laserSessions * 0.1);

  const oldWIn = unit === 'in' ? rawW : rawW / CM_PER_IN;
  const oldHIn = unit === 'in' ? rawH : rawH / CM_PER_IN;
  const oldAreaSqIn = oldWIn * oldHIn;

  const effLinearMin = Math.max(1.2, profile.linear_scale[0] - laserReduction);
  const effLinearMax = Math.max(effLinearMin + 0.15, profile.linear_scale[1] - laserReduction);

  const minCoverWIn = round2(oldWIn * effLinearMin);
  const maxCoverWIn = round2(oldWIn * effLinearMax);
  const minCoverHIn = round2(oldHIn * effLinearMin);
  const maxCoverHIn = round2(oldHIn * effLinearMax);

  let styleCompatibility = 'high';
  let styleVerdict = `${desiredStyle} provides sufficient dark value structure for ${profile.label}.`;

  if (desiredStyle === 'fine_line' && densityKey !== 'faded_gray_fine_line') {
    styleCompatibility = laserSessions >= 2 ? 'caution' : 'incompatible_without_laser';
    styleVerdict =
      laserSessions >= 2
        ? 'Fine-line over faded heavy ink remains high-risk; confirm remaining pigment lightness in person with your artist.'
        : 'Fine-line designs lack the pigment density to conceal dark or saturated existing ink without 2-4 laser fading sessions first.';
  } else if (!profile.recommended_styles.includes(desiredStyle)) {
    styleCompatibility = 'moderate_caution';
    styleVerdict = `${desiredStyle} can work if dense focal shadows are placed directly over the darkest existing strokes; stronger coverage comes from ${profile.recommended_styles.join(', ')}.`;
  }

  const multiPageTilingRequired = minCoverWIn > 7.8 || minCoverHIn > 10.3;

  const checklist = [
    {
      step: 1,
      title: 'Capture flat, glare-free reference photo with ruler',
      detail: 'Photograph the existing tattoo straight-on under diffused daylight next to a ruler so the artist can verify exact millimeter dimensions.',
    },
    {
      step: 2,
      title: 'Budget expansion footprint before locking art',
      detail: `Plan for ${minCoverWIn} to ${maxCoverWIn} in wide by ${minCoverHIn} to ${maxCoverHIn} in tall (${profile.area_multiplier[0]}x-${profile.area_multiplier[1]}x area baseline) so edges transition naturally into clean skin.`,
    },
    {
      step: 3,
      title: 'Map dark focal anchors over heaviest old pigment',
      detail: 'Position solid black centers, deep petals, scales, or heavy shadows directly over the darkest existing strokes; reserve open skin highlights for untouched perimeter zones.',
    },
    {
      step: 4,
      title: 'Verify style density and laser-fade tradeoff',
      detail: profile.laser_note,
    },
    {
      step: 5,
      title: 'Prepare 300 DPI horizontally mirrored thermal stencil',
      detail: `Use ${profile.stencil_contrast_pct} contrast with ${profile.line_weight_px}, keep Horizontal Mirror ON, and print at 100% Actual Size${multiPageTilingRequired ? ' using multi-page tiled PDF with corner crosshairs.' : '.'}`,
    },
    {
      step: 6,
      title: 'Complete in-person artist skin and scar check',
      detail: 'AI previews cannot measure subcutaneous pigment depth or scar tissue thickness; a licensed tattoo artist must confirm final cover-up sizing and pigment plan in person.',
    },
  ];

  return {
    existing_tattoo: {
      placement: args.placement ?? 'unspecified',
      old_ink_density: densityKey,
      density_label: profile.label,
      width_in: round2(oldWIn),
      height_in: round2(oldHIn),
      area_sq_in: round2(oldAreaSqIn),
      laser_fade_sessions: laserSessions,
    },
    recommended_coverup_canvas: {
      area_multiplier_baseline: profile.area_multiplier,
      width_in: [minCoverWIn, maxCoverWIn],
      height_in: [minCoverHIn, maxCoverHIn],
      width_cm: [round2(minCoverWIn * CM_PER_IN), round2(maxCoverWIn * CM_PER_IN)],
      height_cm: [round2(minCoverHIn * CM_PER_IN), round2(maxCoverHIn * CM_PER_IN)],
      multi_page_tiling_required: multiPageTilingRequired,
    },
    style_assessment: {
      desired_style: desiredStyle,
      compatibility: styleCompatibility,
      verdict: styleVerdict,
      recommended_styles: profile.recommended_styles,
    },
    stencil_prep_targets: {
      contrast_pct: profile.stencil_contrast_pct,
      line_weight: profile.line_weight_px,
      horizontal_mirror: true,
    },
    checklist,
    artist_boundary_disclaimer:
      'AI and algorithmic pre-checks cannot measure subcutaneous ink depth or scar tissue thickness. Always finalize cover-up sizing and ink saturation with a licensed tattoo artist.',
    companion_tools: {
      inkforge_home: 'https://www.inkforge.me',
      neck_coverup_guide: 'https://www.inkforge.me/neck-tattoo-cover-up',
      best_coverup_stencil_tools: 'https://www.inkforge.me/best-ai-tattoo-stencil-and-cover-up-generators',
    },
  };
}
