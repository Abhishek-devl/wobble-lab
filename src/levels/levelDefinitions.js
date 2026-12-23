/**
 * levelDefinitions.js — All 12 fully playable, distinct, mathematically verified Wobble Lab levels.
 * Player flat jump distance ~8.1u (keep normal gaps <= 5.2u, hard gaps <= 6.2u).
 * Jump apex height ~2.6u (keep normal step-ups <= 1.8u).
 * Bounce pad apex height ~6.9u (keep bounce step-ups <= 5.6u).
 */

const THEMES = {
  mintLab: {
    skyTop: '#38bdf8',
    skyMid: '#bae6fd',
    skyBottom: '#ccfbf1',
    fogColor: 0xcffafe,
    fogDensity: 0.0072,
    tileBase: '#f8fafc',
    tileAccent: '#cbd5e1',
    tileDot: '#14b8a6',
    trimColor: 0x0f766e,
    underColor: 0x115e59,
    ringColor: 0x14b8a6,
    accent: 0x2dd4bf,
    accentAlt: 0xfde047,
    pillarColor: 0xe0f2fe,
    voidPlaneColor: 0x99f6e4,
    bumperColor: '#fb7185'
  },
  hammerLab: {
    skyTop: '#fb923c',
    skyMid: '#fed7aa',
    skyBottom: '#fef3c7',
    fogColor: 0xffedd5,
    fogDensity: 0.0072,
    tileBase: '#fffbeb',
    tileAccent: '#fcd34d',
    tileDot: '#ea580c',
    trimColor: 0x9a3412,
    underColor: 0x451a03,
    ringColor: 0xf59e0b,
    accent: 0xf97316,
    accentAlt: 0xfacc15,
    pillarColor: 0xffedd5,
    voidPlaneColor: 0xfde68a,
    bumperColor: '#ef4444'
  },
  vanishLab: {
    skyTop: '#818cf8',
    skyMid: '#ddd6fe',
    skyBottom: '#fce7f3',
    fogColor: 0xede9fe,
    fogDensity: 0.0074,
    tileBase: '#f5f3ff',
    tileAccent: '#c4b5fd',
    tileDot: '#7c3aed',
    trimColor: 0x4c1d95,
    underColor: 0x2e1065,
    ringColor: 0x8b5cf6,
    accent: 0xc084fc,
    accentAlt: 0xf472b6,
    pillarColor: 0xede9fe,
    voidPlaneColor: 0xddd6fe
  },
  iceLab: {
    skyTop: '#0284c7',
    skyMid: '#7dd3fc',
    skyBottom: '#e0f2fe',
    fogColor: 0xe0f2fe,
    fogDensity: 0.0076,
    tileBase: '#f0f9ff',
    tileAccent: '#7dd3fc',
    tileDot: '#0284c7',
    trimColor: 0x0369a1,
    underColor: 0x0c4a6e,
    ringColor: 0x38bdf8,
    accent: 0x0ea5e9,
    accentAlt: 0x67e8f9,
    pillarColor: 0xe0f2fe,
    voidPlaneColor: 0xbae6fd,
    bumperColor: '#38bdf8'
  },
  bounceLab: {
    skyTop: '#ec4899',
    skyMid: '#fbcfe8',
    skyBottom: '#fef08a',
    fogColor: 0xfce7f3,
    fogDensity: 0.0070,
    tileBase: '#fff1f2',
    tileAccent: '#fda4af',
    tileDot: '#e11d48',
    trimColor: 0xbe123c,
    underColor: 0x881337,
    ringColor: 0xf43f5e,
    accent: 0xfb7185,
    accentAlt: 0xfde047,
    pillarColor: 0xffe4e6,
    voidPlaneColor: 0xfda4af
  },
  laserLab: {
    skyTop: '#090d1f',
    skyMid: '#172554',
    skyBottom: '#312e81',
    fogColor: 0x172554,
    fogDensity: 0.0085,
    tileBase: '#1e293b',
    tileAccent: '#38bdf8',
    tileDot: '#f43f5e',
    trimColor: 0x0f172a,
    underColor: 0x020617,
    ringColor: 0x22d3ee,
    accent: 0x38bdf8,
    accentAlt: 0xf43f5e,
    pillarColor: 0x1e293b,
    voidPlaneColor: 0x1e1b4b,
    voidEmissive: 0x312e81
  },
  movingLab: {
    skyTop: '#f97316',
    skyMid: '#fda4af',
    skyBottom: '#fde68a',
    fogColor: 0xffedd5,
    fogDensity: 0.0068,
    tileBase: '#fff7ed',
    tileAccent: '#fdba74',
    tileDot: '#0d9488',
    trimColor: 0x0f766e,
    underColor: 0x134e4a,
    ringColor: 0x14b8a6,
    accent: 0xf97316,
    accentAlt: 0x2dd4bf,
    pillarColor: 0xffedd5,
    voidPlaneColor: 0xfed7aa
  },
  lavaLab: {
    skyTop: '#450a0a',
    skyMid: '#7c2d12',
    skyBottom: '#ea580c',
    fogColor: 0x7c2d12,
    fogDensity: 0.0085,
    tileBase: '#292524',
    tileAccent: '#f97316',
    tileDot: '#facc15',
    trimColor: 0x7c2d12,
    underColor: 0x1c1917,
    ringColor: 0xf97316,
    accent: 0xfacc15,
    accentAlt: 0xef4444,
    pillarColor: 0x44403c,
    voidPlaneColor: 0xea580c,
    voidEmissive: 0xc2410c,
    voidOpacity: 0.9
  },
  spinLab: {
    skyTop: '#65a30d',
    skyMid: '#d9f99d',
    skyBottom: '#ecfccb',
    fogColor: 0xecfccb,
    fogDensity: 0.0072,
    tileBase: '#f7fee7',
    tileAccent: '#bef264',
    tileDot: '#1d4ed8',
    trimColor: 0x365314,
    underColor: 0x1a2e05,
    ringColor: 0x84cc16,
    accent: 0x2563eb,
    accentAlt: 0xfacc15,
    pillarColor: 0xd9f99d,
    voidPlaneColor: 0xbef264,
    spinnerColor: '#84cc16'
  },
  targetLab: {
    skyTop: '#1d4ed8',
    skyMid: '#93c5fd',
    skyBottom: '#dbeafe',
    fogColor: 0xdbeafe,
    fogDensity: 0.0068,
    tileBase: '#eff6ff',
    tileAccent: '#60a5fa',
    tileDot: '#ef4444',
    trimColor: 0x1e3a8a,
    underColor: 0x172554,
    ringColor: 0x3b82f6,
    accent: 0xfacc15,
    accentAlt: 0xef4444,
    pillarColor: 0xdbeafe,
    voidPlaneColor: 0x93c5fd,
    bullseyeColor: '#ef4444'
  },
  chaosLab: {
    skyTop: '#3b0764',
    skyMid: '#701a75',
    skyBottom: '#14b8a6',
    fogColor: 0x4c1d95,
    fogDensity: 0.0076,
    tileBase: '#faf5ff',
    tileAccent: '#e879f9',
    tileDot: '#14b8a6',
    trimColor: 0x581c87,
    underColor: 0x2e1065,
    ringColor: 0x2dd4bf,
    accent: 0xf472b6,
    accentAlt: 0xfde047,
    pillarColor: 0x581c87,
    voidPlaneColor: 0x581c87,
    voidEmissive: 0x701a75,
    spinnerColor: '#ec4899'
  },
  finalLab: {
    skyTop: '#020617',
    skyMid: '#0f172a',
    skyBottom: '#1e293b',
    fogColor: 0x0f172a,
    fogDensity: 0.0078,
    tileBase: '#1e293b',
    tileAccent: '#f59e0b',
    tileDot: '#22d3ee',
    trimColor: 0xf59e0b,
    underColor: 0x020617,
    ringColor: 0xfacc15,
    accent: 0x22d3ee,
    accentAlt: 0xf43f5e,
    pillarColor: 0x1e293b,
    voidPlaneColor: 0x0f172a,
    voidEmissive: 0x1e3a8a,
    spinnerColor: '#f59e0b'
  }
};

export const LEVELS = [
  // =========================================================================
  // LEVEL 1 — WELCOME TO WOBBLE LAB
  // =========================================================================
  {
    id: 1,
    name: 'Welcome to Wobble Lab',
    shortDesc: 'Warm up with smooth jumps, friendly gaps, and one bouncy block.',
    objective: 'Jump across the lab track and reach the green Finish Arch!',
    difficulty: 'Easy',
    mood: 'play',
    parTimes: [22, 15, 10], // 1, 2, 3 stars
    theme: THEMES.mintLab,
    spawn: [0, 1.4, 0],
    fallY: -12,
    courseLength: 64,
    platforms: [
      { pos: [0, 0, 0], size: [8, 1.2, 10], railGlow: true },
      { pos: [0, 0, -11.5], size: [6.5, 1.2, 6.5] },
      { pos: [0, 0.8, -21.5], size: [6.0, 1.2, 6.5] },
      { pos: [0, 0.8, -32.5], size: [8.5, 1.2, 9.5], railGlow: true }, // Bumper deck
      { pos: [0, 1.3, -43.5], size: [5.5, 1.2, 5.5] },
      { pos: [0, 1.3, -53.5], size: [8.5, 1.2, 9.0], railGlow: true }
    ],
    hazards: [
      { type: 'bumper', pos: [0, 2.2, -35.0], size: [2.2, 1.6, 1.5], moveOffset: [3.1, 0, 0], speed: 1.55 }
    ],
    coins: [
      [0, 2.0, -4.2], [0, 2.5, -7.8], [0, 2.2, -11.5],
      [0, 2.8, -16.5], [0, 2.8, -21.5],
      [-2.2, 2.4, -30.5], [2.2, 2.4, -34.5],
      [0, 3.0, -43.5], [0, 3.0, -48.5]
    ],
    checkpoints: [{ pos: [0, 1.4, -29.8] }],
    finish: { pos: [0, 1.9, -54.5] }
  },

  // =========================================================================
  // LEVEL 2 — GIANT HAMMER
  // =========================================================================
  {
    id: 2,
    name: 'Giant Hammer',
    shortDesc: 'Time your dash past three colossal swinging caution hammers!',
    objective: 'Dodge the swinging hammers without getting bonked off the bridge!',
    difficulty: 'Easy',
    mood: 'play',
    parTimes: [26, 18, 12],
    theme: THEMES.hammerLab,
    spawn: [0, 1.4, 0],
    fallY: -12,
    courseLength: 74,
    platforms: [
      { pos: [0, 0, 0], size: [8, 1.2, 9], railGlow: true },
      { pos: [0, 0, -19], size: [6.8, 1.2, 26], railGlow: true },
      { pos: [0, 0.5, -39.5], size: [8.5, 1.2, 8.5], railGlow: true },
      { pos: [0, 0.5, -54], size: [6.2, 1.2, 14] },
      { pos: [0, 0.8, -68], size: [8.5, 1.2, 9.0], railGlow: true }
    ],
    hazards: [
      { type: 'hammer', pos: [0, 0.6, -12], speed: 1.9, phase: 0.0, maxAngle: 1.05, headW: 2.9 },
      { type: 'hammer', pos: [0, 0.6, -24], speed: 2.15, phase: 1.9, maxAngle: 1.05, headW: 3.1 },
      { type: 'hammer', pos: [0, 1.1, -54], speed: 2.45, phase: 0.8, maxAngle: 1.08, headW: 3.3 }
    ],
    coins: [
      [-1.8, 1.9, -12], [1.8, 1.9, -18], [-1.8, 1.9, -24],
      [0, 2.2, -39.5],
      [0, 2.2, -49], [0, 2.2, -54], [0, 2.2, -59],
      [-2.0, 2.2, -64], [2.0, 2.2, -64]
    ],
    checkpoints: [{ pos: [0, 1.1, -39.5] }],
    finish: { pos: [0, 1.4, -69] }
  },

  // =========================================================================
  // LEVEL 3 — VANISHING FLOOR
  // =========================================================================
  {
    id: 3,
    name: 'Vanishing Floor',
    shortDesc: 'Fragile glass lab tiles crack and drop moments after you touch them!',
    objective: 'Keep moving across the disappearing tiles before they vanish!',
    difficulty: 'Easy-Med',
    mood: 'play',
    parTimes: [25, 17, 11],
    theme: THEMES.vanishLab,
    spawn: [0, 1.4, 0],
    fallY: -12,
    courseLength: 68,
    platforms: [
      { pos: [0, 0, 0], size: [8, 1.2, 8], railGlow: true },
      // Row 1
      { pos: [-3.2, 0, -8.5], size: [3.4, 0.8, 3.8], type: 'vanish', vanishDelay: 0.72 },
      { pos: [0.0, 0, -8.5], size: [3.4, 0.8, 3.8], type: 'vanish', vanishDelay: 0.72 },
      { pos: [3.2, 0, -8.5], size: [3.4, 0.8, 3.8], type: 'vanish', vanishDelay: 0.72 },
      // Row 2
      { pos: [-2.2, 0, -14.5], size: [3.4, 0.8, 3.8], type: 'vanish', vanishDelay: 0.68 },
      { pos: [2.2, 0, -14.5], size: [3.4, 0.8, 3.8], type: 'vanish', vanishDelay: 0.68 },
      // Row 3
      { pos: [-3.2, 0.4, -20.8], size: [3.2, 0.8, 3.6], type: 'vanish', vanishDelay: 0.65 },
      { pos: [0.0, 0.4, -20.8], size: [3.2, 0.8, 3.6], type: 'vanish', vanishDelay: 0.65 },
      { pos: [3.2, 0.4, -20.8], size: [3.2, 0.8, 3.6], type: 'vanish', vanishDelay: 0.65 },
      // Checkpoint island
      { pos: [0, 0.4, -28.5], size: [7.8, 1.2, 7.5], railGlow: true },
      // Zigzag fragile dash
      { pos: [0, 0.4, -36.5], size: [3.4, 0.8, 3.6], type: 'vanish', vanishDelay: 0.60 },
      { pos: [3.4, 0.8, -42.2], size: [3.4, 0.8, 3.6], type: 'vanish', vanishDelay: 0.60 },
      { pos: [0, 1.2, -47.8], size: [3.4, 0.8, 3.6], type: 'vanish', vanishDelay: 0.58 },
      { pos: [-3.4, 1.2, -53.2], size: [3.4, 0.8, 3.6], type: 'vanish', vanishDelay: 0.58 },
      { pos: [0, 1.2, -61.5], size: [8.5, 1.2, 8.5], railGlow: true }
    ],
    hazards: [],
    coins: [
      [0, 1.9, -8.5], [-2.2, 1.9, -14.5], [2.2, 1.9, -14.5], [0, 2.3, -20.8],
      [0, 2.1, -36.5], [3.4, 2.5, -42.2], [0, 2.9, -47.8], [-3.4, 2.9, -53.2]
    ],
    checkpoints: [{ pos: [0, 1.0, -28.5] }],
    finish: { pos: [0, 1.8, -62.5] }
  },

  // =========================================================================
  // LEVEL 4 — SLIPPERY MADNESS
  // =========================================================================
  {
    id: 4,
    name: 'Slippery Madness',
    shortDesc: 'Zero traction cryo-floors! Drift around sliding bumpers without skidding off!',
    objective: 'Control your momentum on the frozen lab track to reach the finish!',
    difficulty: 'Medium',
    mood: 'play',
    parTimes: [27, 19, 13],
    theme: THEMES.iceLab,
    spawn: [0, 1.4, 0],
    fallY: -12,
    courseLength: 78,
    platforms: [
      { pos: [0, 0, 0], size: [8, 1.2, 8], railGlow: true },
      { pos: [0, 0, -16], size: [7.6, 1.0, 22], type: 'ice' },
      { pos: [3.2, 0, -34], size: [8.0, 1.0, 12], type: 'ice' },
      { pos: [3.2, 0, -44], size: [7.5, 1.2, 7.0], railGlow: true },
      { pos: [-1.0, 0, -56], size: [7.8, 1.0, 14], type: 'ice' },
      { pos: [0, 0, -70], size: [8.5, 1.2, 9.0], railGlow: true }
    ],
    hazards: [
      { type: 'bumper', pos: [0, 1.35, -14], size: [2.2, 1.6, 1.5], moveOffset: [2.7, 0, 0], speed: 1.75 },
      { type: 'bumper', pos: [0, 1.35, -22], size: [2.2, 1.6, 1.5], moveOffset: [-2.7, 0, 0], speed: 1.9 },
      { type: 'bumper', pos: [-1.0, 1.35, -56], size: [2.4, 1.6, 1.5], moveOffset: [2.8, 0, 0], speed: 2.1 }
    ],
    coins: [
      [-1.8, 1.9, -10], [1.8, 1.9, -18], [0, 1.9, -25],
      [3.2, 1.9, -34], [3.2, 1.9, -44],
      [-2.8, 1.9, -53], [1.2, 1.9, -59], [0, 1.9, -66]
    ],
    checkpoints: [{ pos: [3.2, 0.6, -44] }],
    finish: { pos: [0, 0.6, -71] }
  },

  // =========================================================================
  // LEVEL 5 — BOUNCY TROUBLE
  // =========================================================================
  {
    id: 5,
    name: 'Bouncy Trouble',
    shortDesc: 'Boing skyward across spring pads and soaring mid-air coin arcs!',
    objective: 'Launch across the vertical bounce towers to reach the top deck!',
    difficulty: 'Medium',
    mood: 'play',
    parTimes: [26, 18, 12],
    theme: THEMES.bounceLab,
    spawn: [0, 1.4, 0],
    fallY: -12,
    courseLength: 68,
    platforms: [
      { pos: [0, 0, 0], size: [8, 1.2, 8], railGlow: true },
      { pos: [0, 0, -9], radius: 2.4, height: 1.0, type: 'bounce', bouncePower: 22.0 },
      { pos: [0, 4.4, -18.5], size: [6.8, 1.2, 6.8], railGlow: true },
      { pos: [3.4, 4.4, -27], radius: 2.3, height: 1.0, type: 'bounce', bouncePower: 22.5 },
      { pos: [-2.8, 8.6, -35.5], radius: 2.4, height: 1.0, type: 'bounce', bouncePower: 21.5 },
      { pos: [0, 11.4, -44], size: [7.5, 1.2, 7.2], railGlow: true },
      { pos: [0, 11.4, -52.5], radius: 2.4, height: 1.0, type: 'bounce', bouncePower: 23.0 },
      { pos: [0, 16.0, -63], size: [8.6, 1.2, 9.0], railGlow: true }
    ],
    hazards: [
      { type: 'bumper', pos: [0, 12.8, -46.2], size: [2.0, 1.5, 1.4], moveOffset: [2.8, 0, 0], speed: 1.8 }
    ],
    coins: [
      [0, 3.8, -12.5], [0, 6.0, -15.5],
      [3.4, 8.0, -29.5], [-0.5, 10.6, -33],
      [-2.8, 12.8, -38.5],
      [0, 15.8, -55.5], [0, 18.2, -59]
    ],
    checkpoints: [{ pos: [0, 12.0, -41.8] }],
    finish: { pos: [0, 16.6, -64] }
  },

  // =========================================================================
  // LEVEL 6 — LASER DASH
  // =========================================================================
  {
    id: 6,
    name: 'Laser Dash',
    shortDesc: 'Neon cyber room! Sprint through rhythmic laser gates and hop sweeping beams.',
    objective: 'Read the warning flicker and sprint through every laser gate!',
    difficulty: 'Medium',
    mood: 'intense',
    parTimes: [27, 19, 13],
    theme: THEMES.laserLab,
    spawn: [0, 1.4, 0],
    fallY: -12,
    courseLength: 78,
    platforms: [
      { pos: [0, 0, 0], size: [8, 1.2, 8], railGlow: true },
      { pos: [0, 0, -20], size: [7.6, 1.2, 30], railGlow: true },
      { pos: [0, 0, -41.5], size: [8.4, 1.2, 8.0], railGlow: true },
      { pos: [0, 0, -58], size: [7.4, 1.2, 22], railGlow: true },
      { pos: [0, 0, -73.5], size: [8.6, 1.2, 8.5], railGlow: true }
    ],
    hazards: [
      { type: 'laser', pos: [0, 0.6, -11], span: 7.4, height: 1.0, tall: true, cycle: 3.2, onTime: 1.3, phase: 0.0 },
      { type: 'laser', pos: [0, 0.6, -19], span: 7.4, height: 1.0, tall: true, cycle: 3.2, onTime: 1.3, phase: 1.4 },
      { type: 'laser', pos: [0, 0.6, -28], span: 7.4, height: 1.0, tall: false, cycle: 99, onTime: 99, moveZ: 3.2, moveSpeed: 1.85, color: 0x22d3ee },
      { type: 'laser', pos: [0, 0.6, -52], span: 7.4, height: 1.0, tall: true, cycle: 2.8, onTime: 1.25, phase: 0.4 },
      { type: 'laser', pos: [0, 0.6, -59], span: 7.4, height: 1.0, tall: true, cycle: 2.8, onTime: 1.25, phase: 1.8 },
      { type: 'laser', pos: [0, 0.6, -65], span: 7.4, height: 1.0, tall: false, cycle: 99, onTime: 99, moveZ: 2.2, moveSpeed: 2.2, color: 0xf472b6 }
    ],
    coins: [
      [0, 2.0, -8], [0, 2.0, -15], [0, 2.0, -23], [0, 3.0, -28],
      [0, 2.0, -41.5],
      [0, 2.0, -55.5], [0, 2.0, -62], [0, 3.0, -65]
    ],
    checkpoints: [{ pos: [0, 0.6, -41.5] }],
    finish: { pos: [0, 0.6, -74.5] }
  },

  // =========================================================================
  // LEVEL 7 — MOVING MADNESS
  // =========================================================================
  {
    id: 7,
    name: 'Moving Madness',
    shortDesc: 'Catch floating ferries, shifting bridges, and rising elevators!',
    objective: 'Ride the moving platforms smoothly to reach the finish gantry!',
    difficulty: 'Med-Hard',
    mood: 'play',
    parTimes: [30, 21, 14],
    theme: THEMES.movingLab,
    spawn: [0, 1.4, 0],
    fallY: -12,
    courseLength: 74,
    platforms: [
      { pos: [0, 0, 0], size: [8, 1.2, 8], railGlow: true },
      { pos: [0, 0, -10.5], size: [4.8, 1.0, 4.8], type: 'moving', moveOffset: [4.2, 0, 0], speed: 1.45, phase: 0 },
      { pos: [0, 0.4, -20.5], size: [4.8, 1.0, 4.8], type: 'moving', moveOffset: [-4.2, 0, 0], speed: 1.55, phase: 1.2 },
      { pos: [0, 2.2, -30.5], size: [4.8, 1.0, 4.8], type: 'moving', moveOffset: [0, 2.2, 0], speed: 1.65, phase: 0.4 },
      { pos: [0, 3.8, -40.5], size: [7.8, 1.2, 7.6], railGlow: true },
      { pos: [0, 3.8, -50.5], size: [4.6, 1.0, 4.8], type: 'moving', moveOffset: [3.8, 0, 2.2], speed: 1.7, phase: 0.7 },
      { pos: [0, 4.8, -61.5], size: [4.6, 1.0, 4.6], type: 'moving', moveOffset: [-3.8, 1.4, 0], speed: 1.85, phase: 2.0 },
      { pos: [0, 5.8, -71.5], size: [8.5, 1.2, 8.8], railGlow: true }
    ],
    hazards: [],
    coins: [
      [0, 2.2, -10.5], [2.4, 2.2, -10.5],
      [0, 2.6, -20.5], [-2.4, 2.6, -20.5],
      [0, 5.2, -30.5], [0, 5.6, -40.5],
      [0, 5.8, -50.5], [0, 7.2, -61.5]
    ],
    checkpoints: [{ pos: [0, 4.4, -40.5] }],
    finish: { pos: [0, 6.4, -72.5] }
  },

  // =========================================================================
  // LEVEL 8 — DON'T FALL
  // =========================================================================
  {
    id: 8,
    name: "Don't Fall",
    shortDesc: 'The volcanic chamber is collapsing! Sprint across fragile blocks & pushers!',
    objective: 'Outrun the collapsing tiles and dodge the bumpers above the lava!',
    difficulty: 'Hard',
    mood: 'intense',
    parTimes: [29, 20, 14],
    theme: THEMES.lavaLab,
    spawn: [0, 1.4, 0],
    fallY: -12,
    courseLength: 78,
    platforms: [
      { pos: [0, 0, 0], size: [8, 1.2, 8], railGlow: true },
      // Collapsing sprint
      { pos: [0, 0, -8.5], size: [3.2, 0.8, 4.2], type: 'vanish', vanishDelay: 0.50 },
      { pos: [0, 0, -14.2], size: [3.2, 0.8, 4.2], type: 'vanish', vanishDelay: 0.48 },
      { pos: [-2.8, 0.6, -19.8], size: [3.2, 0.8, 3.8], type: 'vanish', vanishDelay: 0.48 },
      { pos: [0, 1.2, -25.4], size: [3.2, 0.8, 3.8], type: 'vanish', vanishDelay: 0.48 },
      { pos: [2.8, 1.6, -31.0], size: [3.2, 0.8, 3.8], type: 'vanish', vanishDelay: 0.48 },
      // Checkpoint
      { pos: [0, 1.6, -39], size: [8.0, 1.2, 9.6], railGlow: true },
      // Narrow collapsing bridge with bumper
      { pos: [0, 1.6, -47.5], size: [3.4, 0.8, 3.8], type: 'vanish', vanishDelay: 0.46 },
      { pos: [0, 1.6, -53.2], size: [4.6, 1.0, 4.6], railGlow: true },
      { pos: [-2.6, 2.2, -59.5], size: [3.1, 0.8, 3.4], type: 'vanish', vanishDelay: 0.44 },
      { pos: [2.6, 2.6, -59.5], size: [3.1, 0.8, 3.4], type: 'vanish', vanishDelay: 0.44 },
      { pos: [0, 3.2, -65.8], size: [3.4, 0.8, 3.6], type: 'vanish', vanishDelay: 0.44 },
      { pos: [0, 3.2, -74], size: [8.5, 1.2, 8.8], railGlow: true }
    ],
    hazards: [
      { type: 'bumper', pos: [0, 2.9, -53.2], size: [1.8, 1.5, 1.4], moveOffset: [2.5, 0, 0], speed: 2.35 },
      { type: 'hammer', pos: [0, 2.2, -41.4], speed: 2.4, phase: 0.5, maxAngle: 0.98, headW: 2.6 }
    ],
    coins: [
      [0, 1.9, -8.5], [0, 1.9, -14.2], [-2.8, 2.5, -19.8], [0, 3.1, -25.4], [2.8, 3.5, -31.0],
      [0, 3.5, -47.5], [-2.6, 4.1, -59.5], [2.6, 4.5, -59.5], [0, 5.1, -65.8]
    ],
    checkpoints: [{ pos: [0, 2.2, -36.4] }],
    finish: { pos: [0, 3.8, -75] }
  },

  // =========================================================================
  // LEVEL 9 — THE SPIN ROOM
  // =========================================================================
  {
    id: 9,
    name: 'The Spin Room',
    shortDesc: 'Giant turntables and spinning sweeper arms try to fling you into space!',
    objective: 'Keep your balance on the spinning discs and jump the sweeper arms!',
    difficulty: 'Hard',
    mood: 'play',
    parTimes: [30, 21, 14],
    theme: THEMES.spinLab,
    spawn: [0, 1.4, 0],
    fallY: -12,
    courseLength: 74,
    platforms: [
      { pos: [0, 0, 0], size: [8, 1.2, 8], railGlow: true },
      { pos: [0, 0, -12.5], radius: 5.4, height: 1.1, type: 'spinner', spinSpeed: 0.9 },
      { pos: [0, 0, -27], radius: 5.6, height: 1.1, type: 'spinner', spinSpeed: -1.05, sweeperArms: 1, sweeperSpeed: 1.85 },
      { pos: [0, 0, -40.5], size: [7.8, 1.2, 6.8], railGlow: true },
      { pos: [0, 0.5, -53], radius: 5.8, height: 1.1, type: 'spinner', spinSpeed: 1.25, sweeperArms: 2, sweeperSpeed: -1.95 },
      { pos: [0, 0.8, -66.5], size: [8.6, 1.2, 8.8], railGlow: true }
    ],
    hazards: [],
    coins: [
      [-2.8, 2.1, -12.5], [2.8, 2.1, -12.5],
      [0, 2.8, -22.5], [0, 2.8, -31.5],
      [0, 2.1, -40.5],
      [-3.0, 2.9, -53], [3.0, 2.9, -53], [0, 3.0, -58]
    ],
    checkpoints: [{ pos: [0, 0.6, -40.5] }],
    finish: { pos: [0, 1.4, -67.5] }
  },

  // =========================================================================
  // LEVEL 10 — TINY TARGETS
  // =========================================================================
  {
    id: 10,
    name: 'Tiny Targets',
    shortDesc: 'Precision jumps onto small bullseye pads and narrow sky-beams!',
    objective: 'Take a deep breath and nail every tiny bullseye landing!',
    difficulty: 'Hard',
    mood: 'play',
    parTimes: [32, 22, 15],
    theme: THEMES.targetLab,
    spawn: [0, 1.4, 0],
    fallY: -12,
    courseLength: 74,
    platforms: [
      { pos: [0, 0, 0], size: [8, 1.2, 8], railGlow: true },
      { pos: [0, 0.4, -8.5], radius: 1.75, height: 1.0, type: 'bullseye' },
      { pos: [3.4, 1.0, -14.2], radius: 1.6, height: 1.0, type: 'bullseye' },
      { pos: [0, 1.6, -20.0], radius: 1.5, height: 1.0, type: 'bullseye' },
      { pos: [-3.2, 2.2, -25.8], radius: 1.6, height: 1.0, type: 'bullseye' },
      { pos: [0, 2.2, -33.8], size: [6.8, 1.2, 6.8], railGlow: true },
      // Narrow sky balance beam
      { pos: [0, 2.2, -45.2], size: [1.55, 1.0, 12.5] },
      { pos: [2.8, 2.8, -55.2], radius: 1.45, height: 1.0, type: 'bullseye' },
      { pos: [-2.4, 3.4, -61.0], radius: 1.4, height: 1.0, type: 'bullseye' },
      { pos: [0, 3.8, -69.5], size: [8.4, 1.2, 8.6], railGlow: true }
    ],
    hazards: [
      { type: 'bumper', pos: [0, 3.55, -45.2], size: [1.5, 1.4, 1.4], moveOffset: [2.6, 0, 0], speed: 1.7 }
    ],
    coins: [
      [0, 2.3, -8.5], [3.4, 2.9, -14.2], [0, 3.5, -20.0], [-3.2, 4.1, -25.8],
      [0, 4.1, -42.5], [0, 4.1, -48.0],
      [2.8, 4.7, -55.2], [-2.4, 5.3, -61.0]
    ],
    checkpoints: [{ pos: [0, 2.8, -33.8] }],
    finish: { pos: [0, 4.4, -70.5] }
  },

  // =========================================================================
  // LEVEL 11 — TOTAL CHAOS
  // =========================================================================
  {
    id: 11,
    name: 'Total Chaos',
    shortDesc: 'Every silly lab trap mashed together in one wildly fun gauntlet!',
    objective: 'Conquer hammers, vanishing tiles, bounce pads, lasers, and a spinner!',
    difficulty: 'Expert',
    mood: 'intense',
    parTimes: [36, 25, 18],
    theme: THEMES.chaosLab,
    spawn: [0, 1.4, 0],
    fallY: -12,
    courseLength: 88,
    platforms: [
      { pos: [0, 0, 0], size: [8, 1.2, 8], railGlow: true },
      // Hammer + Ice intro
      { pos: [0, 0, -13], size: [7.2, 1.0, 14], type: 'ice' },
      // Vanishing dash
      { pos: [-2.6, 0, -24], size: [3.2, 0.8, 3.6], type: 'vanish', vanishDelay: 0.52 },
      { pos: [2.6, 0, -24], size: [3.2, 0.8, 3.6], type: 'vanish', vanishDelay: 0.52 },
      { pos: [0, 0.6, -29.8], size: [3.2, 0.8, 3.6], type: 'vanish', vanishDelay: 0.52 },
      // Bounce launch up
      { pos: [0, 0.6, -37.2], radius: 2.3, height: 1.0, type: 'bounce', bouncePower: 22.8 },
      // Mid checkpoint with laser
      { pos: [0, 5.2, -47.5], size: [8.0, 1.2, 8.6], railGlow: true },
      // Moving platform + Spinner gauntlet
      { pos: [0, 5.2, -57.5], size: [4.8, 1.0, 4.8], type: 'moving', moveOffset: [3.8, 0, 0], speed: 1.85 },
      { pos: [0, 5.2, -70.5], radius: 5.5, height: 1.1, type: 'spinner', spinSpeed: 1.2, sweeperArms: 2, sweeperSpeed: -2.0 },
      { pos: [0, 5.6, -84], size: [8.6, 1.2, 8.8], railGlow: true }
    ],
    hazards: [
      { type: 'hammer', pos: [0, 0.6, -13], speed: 2.35, phase: 0.0, maxAngle: 1.06, headW: 3.0 },
      { type: 'laser', pos: [0, 5.8, -50], span: 7.6, height: 1.0, tall: true, cycle: 2.8, onTime: 1.25, phase: 0.5 }
    ],
    coins: [
      [-1.8, 1.9, -11], [1.8, 1.9, -16],
      [-2.6, 1.9, -24], [2.6, 1.9, -24], [0, 2.5, -29.8],
      [0, 5.6, -40.5], [0, 7.1, -57.5],
      [-3.0, 7.4, -70.5], [3.0, 7.4, -70.5]
    ],
    checkpoints: [{ pos: [0, 5.8, -46.0] }],
    finish: { pos: [0, 6.2, -85] }
  },

  // =========================================================================
  // LEVEL 12 — THE FINAL TEST
  // =========================================================================
  {
    id: 12,
    name: 'The Final Test',
    shortDesc: 'The ultimate Wobble Lab championship course. Claim the Golden Trophy!',
    objective: 'Master every mechanic to beat Wobble Lab once and for all!',
    difficulty: 'Master',
    mood: 'intense',
    parTimes: [42, 30, 22],
    theme: THEMES.finalLab,
    spawn: [0, 1.4, 0],
    fallY: -12,
    courseLength: 98,
    platforms: [
      { pos: [0, 0, 0], size: [8, 1.2, 8], railGlow: true },
      // Stage 1: Slippery Hammer Run
      { pos: [0, 0, -14], size: [7.0, 1.0, 16], type: 'ice' },
      // Stage 2: Moving + Laser Bridge
      { pos: [0, 0.5, -28], size: [4.6, 1.0, 4.8], type: 'moving', moveOffset: [3.6, 0, 0], speed: 1.85 },
      { pos: [0, 1.2, -37.5], size: [7.6, 1.2, 8.0], railGlow: true }, // Checkpoint 1
      // Stage 3: Tiny Bullseyes + Vanish
      { pos: [-2.8, 1.8, -45.5], radius: 1.5, height: 1.0, type: 'bullseye' },
      { pos: [2.4, 2.4, -51.0], size: [3.1, 0.8, 3.4], type: 'vanish', vanishDelay: 0.45 },
      { pos: [0, 2.4, -57.8], radius: 2.3, height: 1.0, type: 'bounce', bouncePower: 23.2 },
      // Stage 4: High Arena & Final Spinner Sprint
      { pos: [0, 7.2, -67.5], size: [8.0, 1.2, 7.8], railGlow: true }, // Checkpoint 2
      { pos: [0, 7.2, -79.5], radius: 5.8, height: 1.1, type: 'spinner', spinSpeed: -1.3, sweeperArms: 2, sweeperSpeed: 2.15 },
      { pos: [0, 7.6, -93.5], size: [9.4, 1.2, 10.0], railGlow: true }
    ],
    hazards: [
      { type: 'hammer', pos: [0, 0.6, -11], speed: 2.45, phase: 0.0, maxAngle: 1.08, headW: 3.1 },
      { type: 'hammer', pos: [0, 0.6, -18.5], speed: 2.65, phase: 1.7, maxAngle: 1.08, headW: 3.1 },
      { type: 'laser', pos: [0, 1.8, -39.8], span: 7.4, height: 1.0, tall: true, cycle: 2.5, onTime: 1.15, phase: 0.2 },
      { type: 'laser', pos: [0, 7.8, -69.8], span: 7.6, height: 1.0, tall: false, cycle: 99, onTime: 99, moveZ: 1.1, moveSpeed: 2.1, color: 0xfacc15 }
    ],
    coins: [
      [-1.8, 1.9, -11], [1.8, 1.9, -18.5],
      [0, 2.5, -28], [0, 3.0, -37.5],
      [-2.8, 3.8, -45.5], [2.4, 4.4, -51.0],
      [0, 7.4, -61.5],
      [-3.1, 9.4, -79.5], [3.1, 9.4, -79.5], [0, 9.6, -86.5]
    ],
    checkpoints: [
      { pos: [0, 1.8, -35.2] },
      { pos: [0, 7.8, -65.2] }
    ],
    finish: { pos: [0, 8.2, -94.5] }
  }
];
