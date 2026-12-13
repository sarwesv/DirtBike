// Ridgeline Moto · world.js
// Terrain height, Perlin noise trails, ramps and deterministic chunk contents.
// Plain scripts loaded in order by index.html; they share one global scope.
'use strict';

/* ---------- World shape ---------- */
const WATER = 0, CELL = 4, CN = 50, CS = CELL * CN, VIEW_R = 2;
/* Maps. Each one reshapes the same noise world: biome mix, mountain size, tree count, snow line and sky. */
const WORLD_DEFAULTS = { dunes: 1, rocks: 1, noGrass: false, lava: false, bushTint: null, hills: 1, terrace: 0, oak: 0.42, oakMax: 32, foliage: 'summer', ice: false, tint: [1, 1, 1], pal: {}, water: { deep: '#1d4f68', shallow: '#3b8aa0', ice: 0 } };
const WORLDS = [
  { id: 'open', name: 'Open Country', blurb: 'Meadows, pine stands, desert edges, lakes and snowy ridges.', swatch: '#7fa64a',
    desert: null, mount: 1, mountCover: 0, base: 0, forest: 0, trees: 120, bushes: 70, snowLine: 60, treeLine: 64,
    fog: 0.00125, horizon: '#c9d6db', top: '#3d78b6', below: '#97a39a', sun: '#fff1d8' },
  { id: 'forest', name: 'Deep Forest', blurb: 'Dense pines and oaks split by narrow trails. Mind the trunks.', swatch: '#2f5a2c',
    desert: 0, mount: 0.45, mountCover: 0, base: 1.5, forest: 0.6, trees: 400, bushes: 150, snowLine: 90, treeLine: 80,
    fog: 0.0024, horizon: '#b4c4b8', top: '#5d86a4', below: '#7f8f80', sun: '#ffe7c2' },
  { id: 'desert', name: 'Red Desert', blurb: 'Endless dunes, cacti and rock ridges. No lakes, lots of air.', swatch: '#d9995a',
    desert: 1, mount: 0.8, mountCover: 0, base: 7, forest: -1, trees: 130, bushes: 0, snowLine: 200, treeLine: 200,
    fog: 0.0009, horizon: '#e6d2b4', top: '#4a8ac6', below: '#c9b08c', sun: '#fff0cf' },
  { id: 'alpine', name: 'Alpine Ridge', blurb: 'Big mountains, snowfields and steep pine slopes.', swatch: '#dfe8ee',
    desert: 0, mount: 1.6, mountCover: 0.28, base: 4, forest: 0.1, trees: 170, bushes: 40, snowLine: 36, treeLine: 46,
    fog: 0.001, horizon: '#d2dce3', top: '#2c6cb4', below: '#a6b1b6', sun: '#ffffff' }
,
  { id: 'autumn', name: 'Autumn Woods', blurb: 'Red and gold hardwoods over leaf-strewn hills.', swatch: '#c8642a',
    desert: 0, mount: 0.6, mountCover: 0, base: 2, forest: 0.35, trees: 300, bushes: 110, snowLine: 95, treeLine: 85,
    fog: 0.0016, horizon: '#e4d5bf', top: '#5a8cc0', below: '#9b8a70', sun: '#ffe2b0', oak: 0.8, oakMax: 70, foliage: 'autumn',
    pal: { grassA: '#5c5a2c', grassB: '#7a6630', dry: '#8f5a30', dirt: '#6e4a2a', forest: '#7a3c1c' } },
  { id: 'canyon', name: 'Canyonlands', blurb: 'Stepped red-rock mesas, sandstone walls and sandy washes.', swatch: '#b9542e',
    desert: 1, mount: 1.25, mountCover: 0.18, base: 6, forest: -1, trees: 90, bushes: 0, snowLine: 300, treeLine: 300, hills: 1.15, terrace: 0.85,
    fog: 0.0008, horizon: '#ebcaa6', top: '#3f86c8', below: '#c08e66', sun: '#fff0d0',
    pal: { dune: '#c9733e', duneB: '#a8552d', sand: '#d79a62', rock: '#a4553a', rockB: '#7c3b28', dirt: '#9a5a35' } },
  { id: 'tundra', name: 'Frozen Tundra', blurb: 'Snowfields, frosted pines and frozen lakes you can ride across.', swatch: '#e6f0f6',
    desert: 0, mount: 0.9, mountCover: 0.05, base: 1, forest: -0.1, trees: 110, bushes: 20, snowLine: -60, treeLine: 70,
    fog: 0.0019, horizon: '#dde6ee', top: '#6d97c4', below: '#b8c4cc', sun: '#f4f8ff', ice: true, foliage: 'frost', tint: [1.05, 1.08, 1.12],
    water: { deep: '#a9c8d8', shallow: '#d6e8f0', ice: 1 }, pal: { rock: '#7d8590', rockB: '#59606a', snow: '#eef3f8', dirt: '#6d6560' } },
  { id: 'swamp', name: 'Misty Wetlands', blurb: 'Low marsh, winding channels and mossy trees in the fog.', swatch: '#4d6a3a',
    desert: 0, mount: 0.15, mountCover: 0, base: -1.2, hills: 0.55, forest: 0.15, trees: 200, bushes: 160, snowLine: 200, treeLine: 60,
    fog: 0.0032, horizon: '#aebaa8', top: '#7b98a8', below: '#7c8a74', sun: '#f0ead2', oak: 0.7, oakMax: 60, tint: [0.72, 0.82, 0.66],
    water: { deep: '#2a3624', shallow: '#4c5d36', ice: 0 }, pal: { grassA: '#3b5a24', grassB: '#55722c', dry: '#6f7a3a', sand: '#7c7350', wet: '#5a5638', bed: '#3d3a28' } }
,
  { id: 'volcano', name: 'Volcanic Badlands', blurb: 'Black ash plains, charred trees and glowing lava lakes. Do not touch the lava.', swatch: '#2b2522',
    desert: 0, mount: 1.1, mountCover: 0.12, base: -0.6, hills: 1.1, forest: -0.2, trees: 70, bushes: 10, rocks: 2.2, snowLine: 300, treeLine: 60,
    fog: 0.0017, horizon: '#8f7b72', top: '#4f5f78', below: '#5a4a44', sun: '#ffd7b0', lava: true, tint: [0.32, 0.28, 0.26],
    water: { deep: '#ff5a10', shallow: '#ffb030', ice: 0 },
    pal: { grassA: '#37322f', grassB: '#463f3a', dry: '#55483f', dirt: '#3a2f2a', rock: '#2f2c2b', rockB: '#1e1c1b', sand: '#4b3f38', wet: '#2a2220', bed: '#1a1414', forest: '#2a2522' } },
  { id: 'salt', name: 'Salt Flats', blurb: 'A blinding white plain, flat to the horizon. Open the throttle.', swatch: '#efece4',
    desert: 1, dunes: 0, noGrass: true, mount: 0.55, mountCover: -0.05, base: 4, hills: 0.12, forest: -1, trees: 0, bushes: 0, rocks: 0.3, snowLine: 300, treeLine: 300,
    fog: 0.0007, horizon: '#e4e9ee', top: '#3f86d0', below: '#d8d4ca', sun: '#fffaf0',
    pal: { dune: '#eeebe3', duneB: '#e2ded4', sand: '#f2efe8', dirt: '#cfc8b8', rock: '#9c8f80', rockB: '#7d7064' } },
  { id: 'tropical', name: 'Tropical Coast', blurb: 'Sandy islands, turquoise lagoons and palm groves.', swatch: '#2fc0c0',
    desert: 0, mount: 0.35, mountCover: 0, base: -2.6, hills: 0.85, forest: 0.1, trees: 170, bushes: 120, snowLine: 300, treeLine: 60, foliage: 'tropical',
    fog: 0.0011, horizon: '#cfe7ee', top: '#2f86d8', below: '#b9d4cc', sun: '#fff6e0',
    water: { deep: '#0f6f8f', shallow: '#3fd6cc', ice: 0 },
    pal: { grassA: '#4f8a2c', grassB: '#7aae3a', sand: '#f0dfae', wet: '#d8c48e', bed: '#c8b98a', dune: '#efdcaa', duneB: '#e2c98f' } },
  { id: 'highland', name: 'Highland Moor', blurb: 'Rolling heather moorland, misty hills and rocky tors.', swatch: '#7a5a7a',
    desert: 0, mount: 0.5, mountCover: 0.05, base: 2, hills: 1.45, forest: -0.35, trees: 50, bushes: 140, rocks: 2.4, snowLine: 120, treeLine: 70,
    fog: 0.002, horizon: '#c4c8cc', top: '#6b8aa8', below: '#8a8a84', sun: '#f6efe2', bushTint: [1.15, 0.72, 1.12],
    pal: { grassA: '#566a36', grassB: '#7a5878', dry: '#8a7a4a', dirt: '#5d4a3a', rock: '#7d7a74', rockB: '#5b5853' } }
  ,{ id: 'arena', name: 'Supercross Arena', blurb: 'Indoors under the lights: whoops, a rhythm lane and a finish-line triple, ringed by tuff blocks and a packed crowd.', swatch: '#3a3d48',
    arena: true, noGrass: true, desert: 0, dunes: 0, mount: 0, mountCover: 0, base: 0, hills: 0, forest: -1, trees: 0, bushes: 0, rocks: 0, snowLine: 999, treeLine: -99,
    fog: 0.0026, horizon: '#1b1c21', top: '#1b1c21', below: '#1b1c21', sun: '#fff3dc', spawn: [-306, 0, Math.PI / 2],
    pal: { dirt: '#5e422a', grassA: '#56402a', grassB: '#5e422a', dry: '#6a4c30' } }
].map(w => Object.assign({}, WORLD_DEFAULTS, w));
// Indoor arena: the floor rectangle the bike is kept inside (inside the hoardings) and its height.
const ARENA = { x0: -360, x1: -80, z0: -20, z1: 100 }, ARENA_Y = 9;
let W = WORLDS[0];
const worldHasNoGrass = () => W.noGrass; // for code that has its own local `W`
// Open Country keeps the original flag ids so earlier saves still count.
const flagPrefix = () => W.id === 'open' ? '' : W.id + '/';
function desertness(x, z) { return W.desert !== null ? W.desert : smooth(0.12, 0.38, noise(x * 0.0011 + 77.3, z * 0.0011 - 33.1)); }
function mountainMask(x, z) { return smooth(0.08 - W.mountCover, 0.42 - W.mountCover, noise(x * 0.0008 - 40.7, z * 0.0008 + 21.9)); }
function forestness(x, z) { return clamp(smooth(-0.15, 0.35, noise(x * 0.0045 + 5.2, z * 0.0045 - 8.4)) + W.forest, 0, 1); }
/* Trails: one contour line of domain-warped Perlin noise. Contours never end or branch, so the trail
   winds forever across the map. Dividing by the gradient turns the noise value into metres from the centre line. */
const TR_F = 0.0021, WARP_F = 0.0042, WARP_A = 38, TR_K = WARP_A * WARP_F, TR_HALF = 2.6;
let trailC = 0, trN = 0;
function trailSigned(x, z) {
  noiseD(x * WARP_F + 17.1, z * WARP_F - 3.3); const a0 = nd0, ax = nd1, az = nd2;
  noiseD(x * WARP_F - 9.7, z * WARP_F + 12.9); const b0 = nd0, bx = nd1, bz = nd2;
  noiseD((x + a0 * WARP_A) * TR_F, (z + b0 * WARP_A) * TR_F);
  trN = nd0;
  const nx = nd1 * TR_F, nz = nd2 * TR_F;
  const gx = nx * (1 + TR_K * ax) + nz * TR_K * bx, gz = nx * TR_K * az + nz * (1 + TR_K * bz);
  // Distance = value / slope. Where the noise flattens the slope collapses and the estimate overshoots,
  // pinching the trail to a thread; a floor on the slope keeps it full width (it widens a little instead).
  return (nd0 - trailC) / Math.max(0.55 * TR_F, Math.hypot(gx, gz));
}
trailSigned(20, 10); trailC = trN; // put a trail right through the starting meadow
// Signed metres from the trail centre. Trails run everywhere at full width; mountains are cut into
// a pass where one crosses them (see rawHeight).
function trailDistS(x, z) { return clamp(trailSigned(x, z), -99, 99); }
// Mountain height (before the world's scale): broad ridged massifs, plus sharper ridged detail that
// grows with altitude, so peaks get aretes, gullies and steep faces while the foothills stay rideable.
function mountainH(x, z, mm) {
  const r = 1 - Math.abs(fbm(x * 0.0026 + 3.1, z * 0.0026 + 9.4, 3)), base = r * r * r * 95;
  const k = Math.pow(base / 95, 0.7);
  if (k < 0.02) return mm * base;
  // Domain-warped ridged multifractal: each octave's crease sharpens where the previous one is high.
  const wx = x + noise(x * 0.004 + 5.2, z * 0.004 - 1.7) * 45, wz = z + noise(x * 0.004 - 8.1, z * 0.004 + 3.3) * 45;
  let d = 0, amp = 1, f = 0.009, wt = 1;
  for (let o = 0; o < 3; o++) {
    const n = 1 - Math.abs(noise(wx * f + o * 7.1, wz * f - o * 3.7)), v = n * n * wt;
    d += v * amp; wt = clamp(v * 1.6, 0, 1); amp *= 0.5; f *= 2.13;
  }
  return mm * Math.max(0, base + k * (d - 0.55) * 32);
}
const trailAt = (x, z) => trailDistS(x, z);
let lastTrailD = 99;
function rawHeight(x, z) {
  if (W.arena) {
    // The whole floor shades as groomed track dirt (distance capped), with ruts only on the racing line.
    lastTrailD = Math.min(1.5, Math.max(0, mxDist(x, z) - 2.2));
    return ARENA_Y + mxBank(x, z) + noise(x * 0.07 + 0.5, z * 0.07 + 0.5) * 0.08;
  }
  const hills = fbm(x * 0.0032 + 11.3, z * 0.0032 - 7.7, 4) * 24 * W.hills;
  const mm = mountainMask(x, z);
  const td = trailDistS(x, z), ad = Math.abs(td);
  let mount = 0;
  // Where the trail crosses a mountain, carve a pass: the mountain drops away along the trail into a
  // valley about 90 m wide with sloping walls, so the trail runs through instead of vanishing.
  if (mm > 0) mount = mountainH(x, z, mm) * W.mount * (1 - 0.85 * (1 - smooth(TR_HALF + 3, TR_HALF + 45, ad)));
  const des = desertness(x, z);
  let dunes = 0;
  if (des > 0) dunes = des * (Math.sin(x * 0.05 + z * 0.018 + noise(x * 0.008, z * 0.008) * 4) * 0.5 + 0.5) * 3.2 * W.dunes;
  const bumps = noise(x * 0.07 + .5, z * 0.07 + .5) * 0.45;
  let h = 6 + W.base + hills + mount + dunes + bumps, hs = 6 + W.base + hills + mount + dunes * 0.4;
  if (W.terrace) {
    // Mesas: squeeze height into flat benches separated by steep sandstone steps.
    const step = 7, q = (hs - W.base) / step, k = Math.floor(q), f = q - k, t = (k + smooth(0.55, 0.92, f)) * step + W.base;
    const dh = (t - hs) * W.terrace; h += dh; hs += dh;
  }
  const d2 = x * x + z * z;
  let padK = 1;
  if (d2 < 170 * 170) { padK = smooth(90, 170, Math.sqrt(d2)); h = lerp(9 + W.base + bumps * 0.4, h, padK); hs = lerp(9 + W.base, hs, padK); }
  // Grade the trail: drop the bumps and half the dunes, sink it a touch, fade it out where it fords a lake.
  lastTrailD = td;
  if (ad < TR_HALF + 6) h = lerp(h, hs - 0.18, (1 - smooth(TR_HALF, TR_HALF + 6, ad)) * smooth(WATER - 0.5, WATER + 1.5, hs));
  const mo = mxOutside(x, z);
  if (mo < 34) {
    h = lerp(h, 9 + W.base + mxBank(x, z) + bumps * 0.15, 1 - smooth(14, 34, mo));
    const md = mxDist(x, z);
    if (md < 8) { const m = Math.max(0, md - 2.2); if (m < Math.abs(lastTrailD)) lastTrailD = m; }
  }
  return h;
}
const gridH = (ix, iz) => rawHeight(ix * CELL, iz * CELL);
// Same triangle split as the rendered mesh, so wheels sit exactly on what you see.
function terrainH(x, z) {
  const gx = x / CELL, gz = z / CELL, ix = Math.floor(gx), iz = Math.floor(gz), fx = gx - ix, fz = gz - iz;
  const h00 = gridH(ix, iz), h11 = gridH(ix + 1, iz + 1);
  if (fx > fz) { const h10 = gridH(ix + 1, iz); return h00 + (h10 - h00) * fx + (h11 - h10) * fz; }
  const h01 = gridH(ix, iz + 1); return h00 + (h11 - h01) * fx + (h01 - h00) * fz;
}
function slopeAt(x, z) { return (Math.abs(rawHeight(x + 2, z) - rawHeight(x - 2, z)) + Math.abs(rawHeight(x, z + 2) - rawHeight(x, z - 2))) / 4; }

/* ---------- Ramps ---------- */
function makeRamp(x, z, a, L, W, H, kind = 'kick') {
  const sa = Math.sin(a), ca = Math.cos(a);
  const pts = [[-L / 2, -W / 2], [-L / 2, W / 2], [L / 2, -W / 2], [L / 2, W / 2], [0, 0]];
  let lo = Infinity, hi = -Infinity;
  for (const [u, w] of pts) { const h = terrainH(x + sa * u + ca * w, z + ca * u - sa * w); lo = Math.min(lo, h); hi = Math.max(hi, h); }
  return { x, z, a, sa, ca, L, W, H, kind, base: lo - 0.05, spread: hi - lo };
}
// Ramp shapes along their length t in 0..1: kicker, rounded whoop, tabletop, flat deck.
function rampProfile(kind, t) {
  if (kind === 'arch') return Math.sin(t * Math.PI);
  if (kind === 'whoop') return 0.5 - 0.5 * Math.cos(t * TAU); // smooth wave, no sharp crest
  if (kind === 'table') return t < 0.3 ? smooth(0, 0.3, t) : t > 0.75 ? 1 - smooth(0.75, 1, t) : 1;
  return 1 - Math.cos(t * Math.PI / 2);
}
function rampH(r, x, z) {
  const dx = x - r.x, dz = z - r.z, u = dx * r.sa + dz * r.ca, w = dx * r.ca - dz * r.sa;
  if (u < -r.L / 2 || u > r.L / 2 || w < -r.W / 2 || w > r.W / 2) return -Infinity;
  const t = (u + r.L / 2) / r.L;
  if (r.kind === 'deck') return lerp(r.h0, r.h1, t);
  return r.base + r.H * rampProfile(r.kind, t);
}
const PRESET_RAMPS = [
  [0, 40, 0, 12, 4.5, 3], [0, 72, Math.PI, 14, 5, 3], [-45, 25, -0.5, 10, 4, 2.2],
  [40, 15, 0.45, 15, 5, 4.4], [-20, -45, Math.PI, 9, 4, 1.6], [55, -35, 2.2, 11, 4.5, 2.8]
];
const PRESET_FLAGS = [[0, 104], [-72, 52], [66, 70]];

/* Motocross park: a stadium-shaped loop west of the start. Straights run along x at z = 0 and z = 60,
   with banked turns of radius 30 at each end. */
const MX = { x0: -230, x1: -150, z0: 0, z1: 60, cz: 30, r: 30 };
// The Supercross Arena's track: the same stadium shape, twice as long with wider turns.
const SX = { x0: -300, x1: -140, z0: 0, z1: 80, cz: 40, r: 40 };
const trk = () => W.arena ? SX : MX;
function mxEnd(x) { const T = trk(); return x < T.x0 ? T.x0 : T.x1; }
function mxDist(x, z) {
  const T = trk();
  if (x >= T.x0 && x <= T.x1) return Math.min(Math.abs(z - T.z0), Math.abs(z - T.z1));
  return Math.abs(Math.hypot(x - mxEnd(x), z - T.cz) - T.r);
}
function mxOutside(x, z) {
  const T = trk();
  const s = x >= T.x0 && x <= T.x1 ? Math.abs(z - T.cz) - T.r : Math.hypot(x - mxEnd(x), z - T.cz) - T.r;
  return Math.max(0, s);
}
// Berms: the outside of each turn rises up to 1.8 m, eased in from the straights.
function mxBank(x, z) {
  const T = trk();
  if (x >= T.x0 && x <= T.x1) return 0;
  const cx = mxEnd(x), r = Math.hypot(x - cx, z - T.cz), into = Math.abs(x - cx);
  return smooth(T.r - 3, T.r + 6, r) * smooth(T.r + 15, T.r + 9, r) * 1.8 * smooth(0, 10, into);
}
const inMX = (x, z) => mxOutside(x, z) < 26;
const MX_RAMPS = [];
for (let k = 0; k < 8; k++) MX_RAMPS.push([-215 + k * 6, 0, Math.PI / 2, 6, 7, 0.7, 'arch']);
MX_RAMPS.push([-165, 60, -Math.PI / 2, 22, 7, 2.4, 'table'], [-188, 60, -Math.PI / 2, 8, 6, 2.0, 'kick'], [-206, 60, Math.PI / 2, 10, 6, 2.0, 'kick']);
/* Supercross Arena layout on the same loop. Eastbound (z = 0): a tight whoops section. Westbound (z = 60): a
   rhythm lane of three rollers to double, then the big finish-line triple (kicker and a landing facing it). */
const SX_RAMPS = [];
// Whoops: eighteen smooth waves end to end down the start straight (skim them; see the physics).
for (let k = 0; k < 18; k++) SX_RAMPS.push([-262 + k * 5, 0, Math.PI / 2, 5, 7, 0.7, 'whoop']);
// Rollers through the east turn, laid along the curve.
for (const a of [-0.9, -0.3, 0.3, 0.9]) SX_RAMPS.push([SX.x1 + Math.cos(a) * SX.r, SX.cz + Math.sin(a) * SX.r, Math.atan2(-Math.sin(a), Math.cos(a)), 6.5, 7, 1.4, 'arch']);
// Back straight: four rhythm rollers, the finish-line triple (about 16 m lip to landing), then a double.
SX_RAMPS.push([-152, 80, -Math.PI / 2, 7.5, 7, 1.9, 'arch'], [-161.5, 80, -Math.PI / 2, 7.5, 7, 1.9, 'arch'], [-171, 80, -Math.PI / 2, 7.5, 7, 1.9, 'arch'], [-180.5, 80, -Math.PI / 2, 7.5, 7, 1.9, 'arch'],
  [-200, 80, -Math.PI / 2, 9, 7, 3.0, 'kick'], [-227, 80, Math.PI / 2, 12, 7, 3.0, 'kick'],
  [-252, 80, -Math.PI / 2, 8, 7, 2.2, 'kick'], [-266, 80, Math.PI / 2, 9, 7, 2.2, 'kick']);
// A tabletop in the middle of the west turn.
SX_RAMPS.push([SX.x0 - SX.r, SX.cz, Math.PI, 16, 7, 2.2, 'table']);
// True when (x, z) is on a whoop: the bike skims those rather than taking off from each crest.
const whoopAt = (x, z) => nearRamps.some(r => r.kind === 'whoop' && rampH(r, x, z) > -Infinity);
// Tuff blocks every 2.6 m along both edges of the track, alternating colours (a: facing, c: colour).
const MX_BLOCKS = [];
{
  const L1 = SX.x1 - SX.x0, LT = Math.PI * SX.r, total = 2 * L1 + 2 * LT;
  for (let s = 0, i = 0; s < total; s += 2.6, i++) {
    let x, z, nx, nz;
    if (s < L1) { x = SX.x0 + s; z = SX.z0; nx = 0; nz = -1; }
    else if (s < L1 + LT) { const a = -Math.PI / 2 + (s - L1) / SX.r; x = SX.x1 + Math.cos(a) * SX.r; z = SX.cz + Math.sin(a) * SX.r; nx = Math.cos(a); nz = Math.sin(a); }
    else if (s < 2 * L1 + LT) { x = SX.x1 - (s - L1 - LT); z = SX.z1; nx = 0; nz = 1; }
    else { const a = Math.PI / 2 + (s - 2 * L1 - LT) / SX.r; x = SX.x0 + Math.cos(a) * SX.r; z = SX.cz + Math.sin(a) * SX.r; nx = Math.cos(a); nz = Math.sin(a); }
    for (const sd of [-1, 1]) MX_BLOCKS.push({ x: x + nx * 5.3 * sd, z: z + nz * 5.3 * sd, a: Math.atan2(nx, nz), c: (i + (sd > 0 ? 1 : 0)) % 2 });
  }
}
// The finish-arch posts are the only furniture on the arena floor (the hoardings keep the bike in).
const SX_ARCH_X = -290, SX_OBS = [{ x: SX_ARCH_X, z: -6.4, r: 0.4, top: 7, kind: 'post' }, { x: SX_ARCH_X, z: 6.4, r: 0.4, top: 7, kind: 'post' }];

/* ---------- Deterministic chunk contents ---------- */
const dataCache = new Map();
function getChunkData(cx, cz) {
  const key = cx + ',' + cz;
  let d = dataCache.get(key);
  if (d) return d;
  const seed = (Math.imul(cx, 73856093) ^ Math.imul(cz, 19349663) ^ 0x5bd1e995) >>> 0;
  const rng = mulberry32(seed);
  d = { trees: [], oaks: [], cacti: [], rocks: [], bushes: [], ramps: [], flags: [], obs: [], cabins: [], caches: [], keep: [] };
  const x0 = cx * CS, z0 = cz * CS;
  const inChunk = (x, z) => x >= x0 && x < x0 + CS && z >= z0 && z < z0 + CS;
  if (W.arena) {
    // Indoors there is only the supercross set: its jumps, tuff blocks and the finish arch.
    SX_RAMPS.forEach(p => { if (inChunk(p[0], p[1])) d.ramps.push(makeRamp(...p)); });
    MX_BLOCKS.forEach(b => { if (inChunk(b.x, b.z)) d.obs.push({ x: b.x, z: b.z, y: terrainH(b.x, b.z), r: 0.55, top: 0.62, kind: 'block' }); });
    SX_OBS.forEach(o => { if (inChunk(o.x, o.z)) d.obs.push(Object.assign({ y: terrainH(o.x, o.z) }, o)); });
    dataCache.set(key, d);
    return d;
  }
  PRESET_RAMPS.forEach(p => { if (inChunk(p[0], p[1])) d.ramps.push(makeRamp(...p)); });
  MX_RAMPS.forEach(p => { if (inChunk(p[0], p[1])) d.ramps.push(makeRamp(...p)); });
  PRESET_FLAGS.forEach((p, i) => { if (inChunk(p[0], p[1])) d.flags.push({ id: flagPrefix() + 'p' + i, x: p[0], z: p[1], y: terrainH(p[0], p[1]) }); });
  for (let i = 0; i < 2; i++) {
    const roll = rng(), x = x0 + 15 + rng() * (CS - 30), z = z0 + 15 + rng() * (CS - 30), a = rng() * TAU, L = 9 + rng() * 6, W = 4 + rng() * 1.5, H = 1.6 + rng() * 2.4;
    if (roll > 0.38 || Math.hypot(x, z) < 110 || inMX(x, z)) continue;
    if (rawHeight(x, z) < WATER + 1.5 || slopeAt(x, z) > 0.18) continue;
    const r = makeRamp(x, z, a, L, W, H);
    if (r.spread < H * 0.45 && r.base > WATER + 0.6) d.ramps.push(r);
  }
  addLandmarks(d, cx, cz, seed, inChunk);
  const nearRamp = (x, z) => inMX(x, z) || d.keep.some(k => (x - k[0]) ** 2 + (z - k[1]) ** 2 < k[2] * k[2]) || d.ramps.some(r => (x - r.x) ** 2 + (z - r.z) ** 2 < (r.L * 0.75 + 3) ** 2) ||
    PRESET_RAMPS.some(p => (x - p[0]) ** 2 + (z - p[1]) ** 2 < 144);
  const treeTries = Math.round(W.trees * (coarse ? 0.7 : 1));
  for (let i = 0; i < treeTries; i++) {
    const x = x0 + rng() * CS, z = z0 + rng() * CS, r = rng(), s = rng(), rot = rng(), tint = rng();
    if (x * x + z * z < 45 * 45 || nearRamp(x, z)) continue;
    const h = rawHeight(x, z);
    if (Math.abs(lastTrailD) < 5.5) continue;
    if (h < WATER + 1.4 || h > W.treeLine || slopeAt(x, z) > 0.6) continue;
    const des = desertness(x, z);
    if (des > 0.55) {
      if (r < (W.desert === 1 ? 0.11 : 0.07)) { const sc = 0.8 + s * 0.6; const o = { x, z, y: terrainH(x, z) - 0.1, s: sc, rot, tint }; d.cacti.push(o); d.obs.push({ x, z, y: o.y, r: 0.42 * sc, top: 3.2 * sc, kind: 'cactus' }); }
    } else if (r < forestness(x, z) * 0.75 + 0.025) {
      const oak = tint < W.oak && h < W.oakMax;
      const sc = oak ? 0.85 + s * 0.5 : 0.8 + s * 0.7;
      const o = { x, z, y: terrainH(x, z) - 0.15, s: sc, rot, tint: oak ? tint / W.oak : tint };
      (oak ? d.oaks : d.trees).push(o);
      d.obs.push({ x, z, y: o.y, r: (oak ? 0.42 : 0.38) * sc, top: 6.5 * sc, kind: 'tree' });
    }
  }
  for (let i = 0; i < 22; i++) {
    const x = x0 + rng() * CS, z = z0 + rng() * CS, r = rng(), s = rng(), rot = rng(), tint = rng(), sq = rng();
    if (x * x + z * z < 45 * 45 || nearRamp(x, z)) continue;
    const h = rawHeight(x, z);
    if (h < WATER - 0.5 || Math.abs(lastTrailD) < 5) continue;
    if (r > (0.18 + mountainMask(x, z) * 0.6) * W.rocks) continue;
    const sc = 0.6 + s * s * 2.2;
    const o = { x, z, y: terrainH(x, z) - sc * 0.25, s: sc, sy: sc * (0.55 + sq * 0.4), rot, tint, tilt: true };
    d.rocks.push(o); d.obs.push({ x, z, y: o.y, r: 0.85 * sc, top: o.sy * 0.9, kind: 'rock' });
  }
  if (rng() < 0.42) {
    for (let t = 0; t < 8; t++) {
      const x = x0 + 10 + rng() * (CS - 20), z = z0 + 10 + rng() * (CS - 20);
      if (Math.hypot(x, z) < 130 || rawHeight(x, z) < WATER + 1 || nearRamp(x, z)) continue;
      if (d.keep.some(k => (x - k[0]) ** 2 + (z - k[1]) ** 2 < (k[2] + 6) ** 2)) continue;
      if (d.obs.some(o => (o.x - x) ** 2 + (o.z - z) ** 2 < 25)) continue;
      d.flags.push({ id: flagPrefix() + key + ':' + t, x, z, y: terrainH(x, z) });
      break;
    }
  }
  // Decorative bushes use their own stream so they never shift flags or obstacles.
  const r2 = mulberry32(seed ^ 0xa5a5a5);
  for (let i = 0; i < W.bushes; i++) {
    const x = x0 + r2() * CS, z = z0 + r2() * CS, r = r2(), s = r2(), rot = r2(), tint = r2();
    if (x * x + z * z < 30 * 30 || nearRamp(x, z)) continue;
    const h = rawHeight(x, z);
    if (Math.abs(lastTrailD) < 4.5) continue;
    if (h < WATER + 1.2 || h > W.treeLine - 6 || desertness(x, z) > 0.45 || slopeAt(x, z) > 0.45) continue;
    if (r > 0.25 + forestness(x, z) * 0.5) continue;
    d.bushes.push({ x, z, y: terrainH(x, z) - 0.1, s: 0.6 + s * 0.9, sy: (0.6 + s * 0.9) * 0.75, rot, tint });
  }
  dataCache.set(key, d);
  return d;
}
/* ---------- Landmarks: bridges, cabins, hidden jump lines with coin caches ---------- */
// They use their own random stream so adding them never moves existing trees, rocks or flags.
function addLandmarks(d, cx, cz, seed, inChunk) {
  const r3 = mulberry32((seed ^ 0x3c3c3c3c) >>> 0), x0 = cx * CS, z0 = cz * CS, key = cx + ',' + cz;
  const trailDir = (x, z) => { const e = 0.7, gx = trailSigned(x + e, z) - trailSigned(x - e, z), gz = trailSigned(x, z + e) - trailSigned(x, z - e), l = Math.hypot(gx, gz) || 1; return [-gz / l, gx / l]; };
  // Bridges where the trail runs into a lake: find both banks along the trail and span them with a deck.
  if (!W.ice) {
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
      const x = x0 + (i + 0.5) * CS / 16, z = z0 + (j + 0.5) * CS / 16;
      if (Math.abs(trailSigned(x, z)) > 4 || rawHeight(x, z) > WATER + 0.2 || Math.abs(trailAt(x, z)) > 20) continue;
      const [tx, tz] = trailDir(x, z), bank = s => { for (let k = 1; k <= 35; k++) { if (rawHeight(x + tx * s * k * 2, z + tz * s * k * 2) > WATER + 0.8) return k * 2; } return null; };
      const da = bank(1), db = bank(-1);
      if (da === null || db === null) continue;
      const ax = x + tx * (da + 3), az = z + tz * (da + 3), bx = x - tx * (db + 3), bz = z - tz * (db + 3);
      const mx = (ax + bx) / 2, mz = (az + bz) / 2, L = Math.hypot(ax - bx, az - bz);
      if (L > 90 || !inChunk(mx, mz) || d.ramps.some(r => r.kind === 'deck' && (r.x - mx) ** 2 + (r.z - mz) ** 2 < 900)) continue;
      const a = Math.atan2(ax - bx, az - bz), h0 = Math.max(terrainH(bx, bz), WATER + 0.5) + 0.28, h1 = Math.max(terrainH(ax, az), WATER + 0.5) + 0.28;
      d.ramps.push({ kind: 'deck', x: mx, z: mz, a, sa: Math.sin(a), ca: Math.cos(a), L, W: 5, H: 0, h0, h1, base: Math.min(h0, h1) });
      d.keep.push([mx, mz, L / 2 + 4]);
    }
  }
  const okGround = (x, z) => { const h = rawHeight(x, z); return h > WATER + 1.5 && h < W.treeLine + 10 && !inMX(x, z) && Math.hypot(x, z) > 140 && Math.abs(lastTrailD) > 9; };
  // Log cabins on gentle, dry ground.
  if (r3() < 0.14) for (let t = 0; t < 4; t++) {
    const x = x0 + 20 + r3() * (CS - 40), z = z0 + 20 + r3() * (CS - 40), rot = r3();
    if (!okGround(x, z) || slopeAt(x, z) > 0.12 || d.keep.some(k => (x - k[0]) ** 2 + (z - k[1]) ** 2 < (k[2] + 8) ** 2)) continue;
    const y = Math.min(terrainH(x - 3, z - 3), terrainH(x + 3, z + 3), terrainH(x, z)) - 0.15;
    d.cabins.push({ x, z, y, rot }); d.obs.push({ x, z, y, r: 3.6, top: 6, kind: 'cabin' }); d.keep.push([x, z, 9]);
    break;
  }
  // Hidden jump line: kicker, landing, tabletop, then a glowing coin cache.
  if (r3() < 0.13) for (let t = 0; t < 4; t++) {
    const x = x0 + 40 + r3() * (CS - 80), z = z0 + 40 + r3() * (CS - 80), a = r3() * TAU, fx = Math.sin(a), fz = Math.cos(a);
    const pts = [0, 22, 44, 64].map(s => [x + fx * s, z + fz * s]);
    if (!pts.every(([px, pz]) => okGround(px, pz) && slopeAt(px, pz) < 0.2)) continue;
    const hs = pts.map(([px, pz]) => rawHeight(px, pz));
    if (Math.max(...hs) - Math.min(...hs) > 3) continue;
    d.ramps.push(makeRamp(pts[0][0], pts[0][1], a, 10, 5, 2.6, 'kick'), makeRamp(pts[1][0], pts[1][1], a + Math.PI, 12, 5.5, 2.6, 'kick'), makeRamp(pts[2][0], pts[2][1], a, 16, 5.5, 2.2, 'table'));
    const c = pts[3];
    d.caches.push({ id: flagPrefix() + 'c' + key, x: c[0], z: c[1], y: terrainH(c[0], c[1]) });
    for (const p of pts) d.keep.push([p[0], p[1], 9]);
    break;
  }
}
let nearRamps = [];
function rampsAround(x, z) {
  const cx = Math.floor(x / CS), cz = Math.floor(z / CS), out = [];
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) out.push(...getChunkData(cx + i, cz + j).ramps);
  return out;
}
function refreshNearRamps(x, z) { nearRamps = rampsAround(x, z); }
// Wheel ruts worn into trails, in metres (negative down in a rut): the same profile the ground shader
// draws, so the bike bumps across them and settles into them.
function rutOffset(x, z) {
  let td = W.arena ? 99 : Math.abs(trailAt(x, z));
  const md = mxDist(x, z);
  if (md < 8) td = Math.min(td, Math.max(0, md - 2.2));
  if (td > 2.6) return 0;
  const u = x / 5, v = z / 5;
  const rd = td + 0.16 * Math.sin(u * 1.3 + v * 0.9) + 0.1 * Math.sin(u * 0.45 - v * 1.7 + 1.3);
  const g = (c, w) => Math.exp(-(((rd - c) / w) ** 2));
  const rut = g(0.8, 0.2) + g(0.42, 0.1) * 0.45 + g(1.32, 0.13) * 0.5, lip = g(1.08, 0.12) * 0.5 + g(0.55, 0.1) * 0.25;
  return (lip * 0.35 - rut) * (1 - smooth(1.7, 2.6, td)) * (1 - smooth(2.0, 3.1, td)) * 0.09;
}
function groundH(x, z) {
  let h = terrainH(x, z) + rutOffset(x, z);
  if (W.ice && h < WATER) h = WATER; // frozen lakes carry the bike
  for (const r of nearRamps) { const rh = rampH(r, x, z); if (rh > h) h = rh; }
  return h;
}
