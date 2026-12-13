// Ridgeline Moto · bikes.js
// Bike specs, 3D bike and rider model, garage picker.
// Plain scripts loaded in order by index.html; they share one global scope.
'use strict';

/* ---------- Bike model ---------- */
const R_WHEEL = 0.36;
const BIKES = [
  { id: 'trail', name: 'Trail 250', num: '27', blurb: 'The all-rounder. Forgiving landings, steady in the air.', spec: '250cc four-stroke · 106 kg',
    plastic: '#f2642a', plastic2: '#f2642a', jersey: '#23596a', accent: '#d9a441', plateBg: '#ffcf33', plateInk: '#15140f', numInk: '#15140f',
    scale: 1, top: 31, boostTop: 44, acc: 15, boostAcc: 24, turn: 1, air: 1, tough: 1 },
  { id: 'pit', name: 'Pit 125', num: '7', blurb: 'Tiny and twitchy. Flips and spins fastest, runs out of puff early.', spec: '125cc four-stroke · 74 kg',
    plastic: '#46b04a', plastic2: '#2d2f33', jersey: '#2b2d6e', accent: '#c4c9ce', plateBg: '#f4f1e8', plateInk: '#15140f', numInk: '#0f2a10',
    scale: 0.82, top: 24, boostTop: 34, acc: 17, boostAcc: 26, turn: 1.3, air: 1.45, tough: 0.85 },
  { id: 'enduro', name: 'Enduro 450', num: '45', blurb: 'Torquey and planted. Shrugs off hard landings.', spec: '450cc four-stroke · 112 kg',
    plastic: '#2f6fd6', plastic2: '#f4f1e8', jersey: '#ece7da', accent: '#d9a441', plateBg: '#f4f1e8', plateInk: '#1d3f86', numInk: '#ffffff',
    scale: 1.05, top: 36, boostTop: 50, acc: 18, boostAcc: 28, turn: 0.9, air: 0.85, tough: 1.35 },
  { id: 'rally', name: 'Rally 500', num: '1', blurb: 'Built for flat-out desert stages. Heavy to throw around.', spec: '500cc rally single · 148 kg',
    plastic: '#f1eee6', plastic2: '#d42b2b', jersey: '#d42b2b', accent: '#3a3d42', plateBg: '#f1eee6', plateInk: '#d42b2b', numInk: '#d42b2b',
    scale: 1.1, top: 42, boostTop: 56, acc: 16, boostAcc: 26, turn: 0.78, air: 0.7, tough: 1.2, rally: true },
  { id: 'super', name: 'Supermoto 690', num: '69', blurb: 'Road-bred and brutal. Highest top speed, clumsy off a jump.', spec: '690cc single · 147 kg',
    plastic: '#1e1f23', plastic2: '#ffcf33', jersey: '#1e1f23', accent: '#ffcf33', plateBg: '#ffcf33', plateInk: '#15140f', numInk: '#ffcf33',
    scale: 1.06, top: 46, boostTop: 60, acc: 17, boostAcc: 28, turn: 0.95, air: 0.75, tough: 1.0 },
  { id: 'volt', name: 'Volt E-MX', num: 'E1', blurb: 'Electric. Instant torque off every corner, light in the air.', spec: '42 kW electric · 99 kg',
    plastic: '#e9f1f2', plastic2: '#1fb8b0', jersey: '#1fb8b0', accent: '#1fb8b0', plateBg: '#1fb8b0', plateInk: '#f4f1e8', numInk: '#0d5c58',
    scale: 0.96, top: 33, boostTop: 47, acc: 21, boostAcc: 30, turn: 1.12, air: 1.2, tough: 0.95, electric: true },
  { id: 'scrambler', name: 'Scrambler 74', num: '74', blurb: 'A 1970s classic. Gentle power, soft and forgiving.', spec: '360cc two-stroke · 118 kg',
    plastic: '#e8dcc0', plastic2: '#7a3b22', jersey: '#7a3b22', accent: '#d6dade', plateBg: '#f1eadb', plateInk: '#7a3b22', numInk: '#7a3b22',
    scale: 1.02, top: 29, boostTop: 41, acc: 13, boostAcc: 21, turn: 1.05, air: 0.9, tough: 1.3, vintage: true },
  { id: 'trials', name: 'Trials 300', num: '3', blurb: 'Featherweight trials bike. The ultimate flip machine, slow on the flat.', spec: '300cc two-stroke · 69 kg',
    plastic: '#e43b2c', plastic2: '#f4f1e8', jersey: '#e43b2c', accent: '#c4c9ce', plateBg: '#f4f1e8', plateInk: '#e43b2c', numInk: '#ffffff',
    scale: 0.94, top: 22, boostTop: 32, acc: 18, boostAcc: 25, turn: 1.4, air: 1.65, tough: 0.9, trials: true },
  { id: 'factory', name: 'Factory 450R', num: '1', blurb: 'Works race bike. Quick, sharp and composed everywhere.', spec: '450cc works four-stroke · 102 kg',
    plastic: '#ff7a00', plastic2: '#1b2a4a', jersey: '#1b2a4a', accent: '#d9a441', plateBg: '#1b2a4a', plateInk: '#ff7a00', numInk: '#ffffff',
    scale: 1.03, top: 40, boostTop: 54, acc: 20, boostAcc: 30, turn: 1.08, air: 1.08, tough: 1.15 },
  { id: 'hog', name: 'Desert Hog 990', num: '99', blurb: 'Twin-cylinder adventure tank. Huge top speed, barely leaves the ground.', spec: '990cc V-twin · 215 kg',
    plastic: '#3f4a3a', plastic2: '#e0b04a', jersey: '#3f4a3a', accent: '#2a2c31', plateBg: '#e0b04a', plateInk: '#1d1d20', numInk: '#1d1d20',
    scale: 1.16, top: 50, boostTop: 64, acc: 15, boostAcc: 25, turn: 0.72, air: 0.55, tough: 1.55, rally: true },
  { id: 'spark', name: 'Spark Mini-E', num: 'E7', blurb: 'Pocket-sized electric. Silly agile, spins on a coin, tops out early.', spec: '6 kW electric · 47 kg',
    plastic: '#ffd23f', plastic2: '#1d1d20', jersey: '#1d1d20', accent: '#ffd23f', plateBg: '#1d1d20', plateInk: '#ffd23f', numInk: '#ffd23f',
    scale: 0.78, top: 21, boostTop: 31, acc: 19, boostAcc: 27, turn: 1.45, air: 1.5, tough: 0.8, electric: true, glow: '#ffd23f' },
  { id: 'surge', name: 'Surge SX-E', num: 'E9', blurb: 'Electric supermoto. Brutal launch and a huge top end, heavy in the air.', spec: '60 kW electric · 120 kg',
    plastic: '#16181d', plastic2: '#2f8cff', jersey: '#16181d', accent: '#2f8cff', plateBg: '#2f8cff', plateInk: '#f4f1e8', numInk: '#2f8cff',
    scale: 1.04, top: 47, boostTop: 62, acc: 23, boostAcc: 34, turn: 0.98, air: 0.8, tough: 1.0, electric: true, glow: '#3fa0ff' },
  { id: 'stealth', name: 'Stealth E-Trail', num: 'E4', blurb: 'Near-silent trail electric. Grippy, tough and easy to place.', spec: '30 kW electric · 92 kg',
    plastic: '#5b6066', plastic2: '#a6e22e', jersey: '#3a3e44', accent: '#a6e22e', plateBg: '#a6e22e', plateInk: '#1d1d20', numInk: '#3a4a10',
    scale: 1.0, top: 34, boostTop: 48, acc: 20, boostAcc: 29, turn: 1.15, air: 1.1, tough: 1.25, electric: true, glow: '#b6ff3a' },
  { id: 'cafe', name: 'Café 900', num: '9', blurb: 'Retro twin with a long seat and big torque. Fast and planted, lazy in the air.', spec: '900cc parallel twin · 196 kg',
    plastic: '#2d4a3a', plastic2: '#e8dcc0', jersey: '#3a2a1e', accent: '#d6dade', plateBg: '#e8dcc0', plateInk: '#2d4a3a', numInk: '#2d4a3a',
    scale: 1.08, top: 44, boostTop: 58, acc: 16, boostAcc: 26, turn: 0.86, air: 0.65, tough: 1.35, vintage: true },
  { id: 'bigfoot', name: 'Bigfoot E', num: 'E5', blurb: 'Fat-tyre electric. Floats over sand, snow and mud where others bog down.', spec: '24 kW electric, fat tyres · 88 kg',
    plastic: '#ff8a1f', plastic2: '#2a2c31', jersey: '#2a2c31', accent: '#ff8a1f', plateBg: '#2a2c31', plateInk: '#ff8a1f', numInk: '#ff8a1f',
    scale: 1.0, top: 30, boostTop: 43, acc: 19, boostAcc: 27, turn: 1.0, air: 0.95, tough: 1.3, electric: true, glow: '#ffa84a', fat: true },
  { id: 'ice', name: 'Ice Racer 450', num: '45i', blurb: 'Studded tyres that bite into frozen lakes and packed snow.', spec: '450cc, studded tyres · 114 kg',
    plastic: '#e9f2f8', plastic2: '#2a6fd6', jersey: '#2a6fd6', accent: '#c4c9ce', plateBg: '#2a6fd6', plateInk: '#f4f1e8', numInk: '#2a6fd6',
    scale: 1.02, top: 37, boostTop: 51, acc: 18, boostAcc: 28, turn: 1.05, air: 1.0, tough: 1.1, studs: true },
  { id: 'mini', name: 'Mini 65', num: '65', spec: '65cc two-stroke · 60 kg', blurb: 'A pint-sized race bike that wants to be thrown around. Slow on the straights, hilarious off jumps.',
    plastic: '#ff5fa2', plastic2: '#f4f1e8', jersey: '#2b2d6e', accent: '#c4c9ce', plateBg: '#f4f1e8', plateInk: '#ff5fa2', numInk: '#2b2d6e',
    scale: 0.74, top: 22, boostTop: 32, acc: 16, boostAcc: 25, turn: 1.4, air: 1.55, tough: 0.8 },
  { id: 'sx', name: 'Supercross 250F', num: '250', spec: '250cc race four-stroke · 101 kg', blurb: 'Built for stadium whoops and rhythm lanes. Light, sharp and hungry for big air.',
    plastic: '#2f6fd6', plastic2: '#ffcf33', jersey: '#ffcf33', accent: '#2f6fd6', plateBg: '#ffcf33', plateInk: '#15140f', numInk: '#15140f',
    scale: 1.0, top: 38, boostTop: 52, acc: 21, boostAcc: 31, turn: 1.15, air: 1.3, tough: 1.0 },
  { id: 'baja', name: 'Baja 500', num: '500', spec: '510cc desert single · 134 kg', blurb: 'Long-range desert racer with a big tank. Eats whoops and sand at full throttle, turns like a truck.',
    plastic: '#e9e5da', plastic2: '#ff8a1f', jersey: '#ff8a1f', accent: '#2a2c31', plateBg: '#1d1d20', plateInk: '#ff8a1f', numInk: '#ff8a1f',
    scale: 1.1, top: 48, boostTop: 62, acc: 17, boostAcc: 27, turn: 0.8, air: 0.75, tough: 1.45, rally: true },
  { id: 'hydro', name: 'Hydro H2', num: 'H2', spec: 'Hydrogen fuel cell, 38 kW · 108 kg', blurb: 'Fuel-cell prototype that only exhales water. Smooth, eerily quiet and quick out of corners.',
    plastic: '#f4f7f9', plastic2: '#7ae0ff', jersey: '#2a3a4a', accent: '#7ae0ff', plateBg: '#7ae0ff', plateInk: '#15140f', numInk: '#0d4a5c',
    scale: 1.0, top: 40, boostTop: 55, acc: 22, boostAcc: 32, turn: 1.05, air: 1.05, tough: 1.1, electric: true, glow: '#7ae0ff' },
  { id: 'thumper', name: 'Thumper 85', num: '85', spec: '600cc air-cooled single · 138 kg', blurb: 'A 1985 big-bore four-stroke. Lazy, torquey and nearly unbreakable; it lands anything.',
    plastic: '#d42b2b', plastic2: '#f1eadb', jersey: '#f1eadb', accent: '#d6dade', plateBg: '#ffcf33', plateInk: '#15140f', numInk: '#15140f',
    scale: 1.06, top: 35, boostTop: 47, acc: 14, boostAcc: 23, turn: 0.92, air: 0.8, tough: 1.6, vintage: true },
  { id: 'hard', name: 'Hard Enduro 300', num: '300', spec: '300cc two-stroke · 104 kg', blurb: 'Rock-crawling extreme enduro bike. Grippy, light and tough, made for climbing where others give up.',
    plastic: '#1fb84a', plastic2: '#1d1d20', jersey: '#1d1d20', accent: '#1fb84a', plateBg: '#1d1d20', plateInk: '#1fb84a', numInk: '#1fb84a',
    scale: 1.0, top: 33, boostTop: 46, acc: 19, boostAcc: 28, turn: 1.25, air: 1.15, tough: 1.45 },
  { id: 'beast', name: 'Beast 1290', num: '1290', spec: '1290cc V-twin · 228 kg', blurb: 'The biggest adventure bike made. Ridiculous top speed and a lot of bike to wrestle in the air.',
    plastic: '#ff7a00', plastic2: '#1d1d20', jersey: '#1d1d20', accent: '#ff7a00', plateBg: '#ff7a00', plateInk: '#15140f', numInk: '#15140f',
    scale: 1.18, top: 58, boostTop: 72, acc: 18, boostAcc: 30, turn: 0.66, air: 0.5, tough: 1.6, rally: true }
];
let bikeSpec = BIKES[0];
// Per-bike colours that are not part of the handling spec.
const LOOKS = {
  trail:  { frame: '#2a2c31', pants: '#2c3a44', helmet: '#f4f1e8', lens: '#ff9a3c', rim: '#1d1d20' },
  pit:    { frame: '#c4c9ce', pants: '#2b2d6e', helmet: '#46b04a', lens: '#7ad8ff', rim: '#c4c9ce' },
  enduro: { frame: '#2f6fd6', pants: '#1f2f55', helmet: '#2f6fd6', lens: '#ffd84a', rim: '#d9a441' },
  rally:  { frame: '#c4c9ce', pants: '#e9e5da', helmet: '#f1eee6', lens: '#ff5a3c', rim: '#1d1d20' },
  super:  { frame: '#c8323a', pants: '#1e1f23', helmet: '#ffcf33', lens: '#9a6bff', rim: '#ffcf33' },
  volt:   { frame: '#2a2c31', pants: '#2a2c31', helmet: '#e9f1f2', lens: '#7ad8ff', rim: '#1fb8b0' },
  scrambler: { frame: '#1d1d20', pants: '#3b4a5a', helmet: '#e8dcc0', lens: '#c7a24a', rim: '#d6dade' },
  trials: { frame: '#c4c9ce', pants: '#1d1d20', helmet: '#f4f1e8', lens: '#7ad8ff', rim: '#1d1d20' },
  factory: { frame: '#ff7a00', pants: '#1b2a4a', helmet: '#ff7a00', lens: '#ffd84a', rim: '#d9a441' },
  hog: { frame: '#2a2c31', pants: '#5a5446', helmet: '#e0b04a', lens: '#ff9a3c', rim: '#2a2c31' },
  spark: { frame: '#1d1d20', pants: '#1d1d20', helmet: '#ffd23f', lens: '#7ad8ff', rim: '#ffd23f' },
  surge: { frame: '#2a2c31', pants: '#16181d', helmet: '#16181d', lens: '#2f8cff', rim: '#2f8cff' },
  stealth: { frame: '#3a3e44', pants: '#3a3e44', helmet: '#5b6066', lens: '#a6e22e', rim: '#1d1d20' },
  cafe: { frame: '#1d1d20', pants: '#3a3a40', helmet: '#e8dcc0', lens: '#c7a24a', rim: '#d6dade' },
  bigfoot: { frame: '#2a2c31', pants: '#2a2c31', helmet: '#ff8a1f', lens: '#ffd84a', rim: '#2a2c31' },
  ice: { frame: '#c4c9ce', pants: '#1d2a44', helmet: '#e9f2f8', lens: '#7ad8ff', rim: '#2a6fd6' },
  mini: { frame: '#c4c9ce', pants: '#2b2d6e', helmet: '#ff5fa2', lens: '#7ad8ff', rim: '#1d1d20' },
  sx: { frame: '#2f6fd6', pants: '#1b2a4a', helmet: '#ffcf33', lens: '#ff5a3c', rim: '#1d1d20' },
  baja: { frame: '#2a2c31', pants: '#5a5446', helmet: '#ff8a1f', lens: '#ffd84a', rim: '#1d1d20' },
  hydro: { frame: '#c4c9ce', pants: '#2a3a4a', helmet: '#f4f7f9', lens: '#7ae0ff', rim: '#7ae0ff' },
  thumper: { frame: '#1d1d20', pants: '#d42b2b', helmet: '#f1eadb', lens: '#c7a24a', rim: '#d6dade' },
  hard: { frame: '#1d1d20', pants: '#1d1d20', helmet: '#1fb84a', lens: '#ffd84a', rim: '#1d1d20' },
  beast: { frame: '#ff7a00', pants: '#1d1d20', helmet: '#1d1d20', lens: '#ff9a3c', rim: '#1d1d20' }
};
function plateTexture(spec, transparent) {
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 96;
  const x = cv.getContext('2d');
  if (!transparent) { x.fillStyle = spec.plateBg; x.fillRect(0, 0, 128, 96); }
  x.fillStyle = transparent ? '#f4f1e8' : spec.plateInk; x.font = '700 72px "Barlow Semi Condensed", "Arial Narrow", sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(spec.num, 64, 52);
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; return t;
}
// Canvas texture helper. `data` textures (masks, grip patterns) stay linear; artwork is sRGB.
function canvasTex(w, h, draw, srgb = true) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  if (srgb) t.encoding = THREE.sRGBEncoding;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}
const darker = (hex, k) => { const c = new THREE.Color(hex).multiplyScalar(k); return '#' + c.getHexString(); };
// Shroud graphics laid out in metres on the panel. The right-hand panel is drawn mirrored so its
// lettering reads correctly from that side.
function shroudTexture(spec, z0, z1, y0, y1, mirror) {
  const t = canvasTex(1024, 768, (x, W, H) => {
    if (mirror) { x.translate(W, 0); x.scale(-1, 1); }
    const two = spec.plastic2 === spec.plastic ? '#15140f' : spec.plastic2;
    x.fillStyle = spec.plastic; x.fillRect(0, 0, W, H);
    // Sweeping band from the lower rear up toward the front.
    const band = (off, wid, col) => {
      x.fillStyle = col; x.beginPath();
      x.moveTo(-40, H * 0.95 - off); x.bezierCurveTo(W * 0.3, H * 0.9 - off, W * 0.55, H * 0.25 - off, W + 40, H * 0.12 - off);
      x.lineTo(W + 40, H * 0.12 - off + wid); x.bezierCurveTo(W * 0.55, H * 0.25 - off + wid, W * 0.3, H * 0.9 - off + wid, -40, H * 0.95 - off + wid);
      x.closePath(); x.fill();
    };
    band(0, 170, two); band(-178, 18, '#f4f1e8'); band(14, 10, '#f4f1e8');
    // Lettering.
    x.save(); x.translate(W * 0.48, H * 0.62); x.rotate(-0.42); x.transform(1, 0, -0.25, 1, 0, 0);
    x.font = '900 110px "Barlow Semi Condensed", "Arial Narrow", Impact, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.lineWidth = 10; x.strokeStyle = '#15140f'; x.strokeText('RIDGELINE', 0, 0);
    x.fillStyle = '#f4f1e8'; x.fillText('RIDGELINE', 0, 0);
    x.restore();
    // Small sponsor blocks near the top.
    x.fillStyle = '#15140f'; x.fillRect(W * 0.08, H * 0.08, 220, 64);
    x.font = '800 44px "Barlow Semi Condensed", Arial, sans-serif'; x.fillStyle = spec.plastic; x.textAlign = 'left'; x.textBaseline = 'middle';
    x.fillText('MOTO ' + spec.num, W * 0.08 + 16, H * 0.08 + 33);
    x.fillStyle = '#f4f1e8'; x.fillRect(W * 0.08 + 232, H * 0.08 + 8, 120, 48);
    x.fillStyle = '#15140f'; x.font = '800 30px "Barlow Semi Condensed", Arial, sans-serif'; x.fillText('MX', W * 0.08 + 270, H * 0.08 + 33);
    // Soft shading toward the bottom edge.
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,0.08)'); g.addColorStop(1, 'rgba(0,0,0,0.22)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.repeat.set(1 / (z1 - z0), 1 / (y1 - y0)); t.offset.set(-z0 / (z1 - z0), -y0 / (y1 - y0));
  return t;
}
// Shared bike textures, built once.
let BIKE_TEX = null;
function bikeTextures() {
  if (BIKE_TEX) return BIKE_TEX;
  const rnd = mulberry32(404);
  BIKE_TEX = {
    // Tyre: tread zone plus raised sidewall lettering. u runs around the wheel, v around the tube.
    tyre: canvasTex(1024, 256, (x, W, H) => {
      x.fillStyle = '#1b1b1e'; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 4000; i++) { x.fillStyle = `rgba(255,255,255,${rnd() * 0.035})`; x.fillRect(rnd() * W, rnd() * H, 2, 2); }
      x.font = '700 19px "Barlow Semi Condensed", Arial, sans-serif'; x.fillStyle = '#76767c'; x.textBaseline = 'middle'; x.textAlign = 'center';
      for (const row of [H * 0.25, H * 0.75]) for (let k = 0; k < 3; k++) x.fillText('RIDGELINE  TRAIL MX  80/100-21', (k + 0.5) * W / 3, row);
    }),
    brushed: canvasTex(256, 256, (x, W, H) => {
      x.fillStyle = '#b9bec4'; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 900; i++) { const v = 150 + rnd() * 105; x.fillStyle = `rgba(${v},${v},${v + 4},0.35)`; x.fillRect(0, rnd() * H, W, 1); }
    }),
    carbon: canvasTex(128, 128, (x, W, H) => {
      for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
        const v = (i + j) % 2 ? 40 : 22; const g = x.createLinearGradient(i * 8, j * 8, i * 8 + 8, j * 8 + 8);
        g.addColorStop(0, `rgb(${v},${v},${v + 3})`); g.addColorStop(1, `rgb(${v + 22},${v + 22},${v + 26})`);
        x.fillStyle = g; x.fillRect(i * 8, j * 8, 8, 8);
      }
    }),
    heat: canvasTex(512, 8, (x, W, H) => {
      const g = x.createLinearGradient(0, 0, W, 0);
      [[0, '#c9a35a'], [0.18, '#a8683a'], [0.36, '#5b4a8a'], [0.52, '#3f6aa8'], [0.7, '#b8bec6'], [1, '#d6dade']].forEach(([s, c]) => g.addColorStop(s, c));
      x.fillStyle = g; x.fillRect(0, 0, W, H);
    }),
    grip: canvasTex(128, 128, (x, W, H) => {
      x.fillStyle = '#2a2a2f'; x.fillRect(0, 0, W, H);
      for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) { x.fillStyle = (i + j) % 2 ? '#1b1b1f' : '#34343a'; x.fillRect(i * 8 + 1, j * 8 + 1, 6, 6); }
    }),
    // Woven fabric for jersey and pants, used as a bump map.
    fabric: canvasTex(128, 128, (x, W, H) => {
      for (let j = 0; j < H; j += 2) for (let i = 0; i < W; i += 2) { const v = ((i + j) / 2) % 2 ? 150 : 105; const n = v + (rnd() - 0.5) * 40; x.fillStyle = `rgb(${n},${n},${n})`; x.fillRect(i, j, 2, 2); }
    }, false),
    grille: canvasTex(128, 128, (x, W, H) => {
      x.fillStyle = '#15161a'; x.fillRect(0, 0, W, H);
      for (let j = 0; j < H; j += 6) { x.fillStyle = '#3c3f46'; x.fillRect(0, j, W, 2); }
      for (let i = 0; i < W; i += 16) { x.fillStyle = '#26282d'; x.fillRect(i, 0, 2, H); }
    })
  };
  BIKE_TEX.fabric.repeat.set(16, 16);
  BIKE_TEX.carbon.repeat.set(3, 3); BIKE_TEX.grip.repeat.set(10, 10); BIKE_TEX.brushed.repeat.set(4, 4);
  return BIKE_TEX;
}
function gearTexture(base, accent, kind) {
  return canvasTex(512, 512, (x, W, H) => {
    x.fillStyle = base; x.fillRect(0, 0, W, H);
    if (kind === 'jersey') {
      // Shoulder yoke, chest sweep and cuffs (v runs hip to shoulder on the torso, shoulder to wrist on sleeves).
      x.fillStyle = darker(base, 0.55); x.fillRect(0, 0, W, H * 0.12);
      x.fillStyle = accent; x.beginPath(); x.moveTo(0, H * 0.55); x.lineTo(W, H * 0.3); x.lineTo(W, H * 0.42); x.lineTo(0, H * 0.67); x.fill();
      x.fillStyle = '#f4f1e8'; x.beginPath(); x.moveTo(0, H * 0.69); x.lineTo(W, H * 0.44); x.lineTo(W, H * 0.47); x.lineTo(0, H * 0.72); x.fill();
      x.fillStyle = darker(base, 0.6); x.fillRect(0, H * 0.9, W, H * 0.1);
    } else if (kind === 'pants') {
      x.fillStyle = darker(base, 0.65); x.fillRect(0, 0, W, H * 0.3);
      x.fillStyle = accent; x.fillRect(W * 0.18, 0, W * 0.07, H); x.fillRect(W * 0.68, 0, W * 0.07, H);
      x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(0, H * 0.62, W, H * 0.04);
    } else if (kind === 'helmet') {
      // Racing stripes over the crown run along u = 0.25 (front) and 0.75 (back).
      for (const u of [0.25, 0.75]) {
        x.fillStyle = accent; x.fillRect(W * (u - 0.045), 0, W * 0.09, H * 0.55);
        x.fillStyle = '#f4f1e8'; x.fillRect(W * (u - 0.06), 0, W * 0.012, H * 0.55); x.fillRect(W * (u + 0.048), 0, W * 0.012, H * 0.55);
      }
      x.fillStyle = darker(base, 0.5); x.fillRect(0, H * 0.62, W, H * 0.04);
    }
  });
}
function buildBike(spec) {
  const look = Object.assign({}, LOOKS[spec.id] || LOOKS.trail, spec.paintPants ? { pants: spec.paintPants, helmet: spec.paintHelmet } : {});
  const root = new THREE.Group();
  const wheelie = new THREE.Group(); wheelie.position.set(0, 0, -0.72); root.add(wheelie);
  const body = new THREE.Group(); body.position.set(0, 0, 0.72); wheelie.add(body);
  const steer = new THREE.Group(); steer.position.set(0, 0, 0.6); body.add(steer);

  const S = (c, rough = 0.55, metal = 0) => new THREE.MeshStandardMaterial({ color: lin(c), roughness: rough, metalness: metal });
  const G = (c, rough = 0.3) => new THREE.MeshPhysicalMaterial({ color: lin(c), roughness: rough + 0.14, metalness: 0, clearcoat: 0.4, clearcoatRoughness: 0.3 });
  const plastic = G(spec.plastic), plastic2 = G(spec.plastic2), plateMat = G(spec.plateBg, 0.4);
  plastic2.side = THREE.DoubleSide;
  const rubber = S('#18181b', 0.92), black = S('#1d1d20', 0.6), chrome = S('#d6dade', 0.18, 1), alu = S('#a7adb3', 0.32, 0.9);
  const darkMetal = S('#3a3d42', 0.45, 0.7), mag = S('#7d8075', 0.5, 0.6), frameMat = S(look.frame, 0.35, 0.6), accent = S(spec.accent, 0.3, 0.9);
  const T = bikeTextures();
  const rimMat = S(look.rim, 0.3, 0.9), spring = S('#e8b92e', 0.35, 0.6);
  const seatMat = new THREE.MeshStandardMaterial({ map: T.grip, roughness: 0.92 });
  const tyreMat = new THREE.MeshStandardMaterial({ map: T.tyre, roughness: 0.9 });
  const brushed = new THREE.MeshStandardMaterial({ map: T.brushed, roughness: 0.35, metalness: 0.95 });
  const carbon = new THREE.MeshPhysicalMaterial({ map: T.carbon, roughness: 0.3, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.05 });
  const heatPipe = new THREE.MeshStandardMaterial({ map: T.heat, roughness: 0.25, metalness: 1 });
  const grille = new THREE.MeshStandardMaterial({ map: T.grille, roughness: 0.6, metalness: 0.4 });
  const caliper = S(spec.id === 'scrambler' ? '#9aa1a8' : '#c8323a', 0.35, 0.6), hose = S('#141416', 0.6), plugCap = S('#c8323a', 0.5);
  const tailLight = new THREE.MeshStandardMaterial({ color: lin('#5a0d0d'), emissive: lin('#ff2a1a'), emissiveIntensity: 1.4, roughness: 0.2 });
  const jersey = new THREE.MeshStandardMaterial({ map: gearTexture(spec.jersey, spec.plastic2 === spec.plastic ? spec.accent : spec.plastic2, 'jersey'), roughness: 0.85 });
  const pants = new THREE.MeshStandardMaterial({ map: gearTexture(look.pants, spec.plastic, 'pants'), roughness: 0.85 });
  const bootMat = G('#efece4', 0.45), glove = S('#202024', 0.8);
  const helmetMat = new THREE.MeshPhysicalMaterial({ map: gearTexture(look.helmet, spec.plastic2 === look.helmet ? spec.plastic : spec.plastic2, 'helmet'), roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06 });
  const lens = S(look.lens, 0.08, 1), strap = S('#151517', 0.7);

  const V = a => new THREE.Vector3(...a), Y = new THREE.Vector3(0, 1, 0);
  const put = (parent, geo, mat, p = [0, 0, 0], r = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); parent.add(m); return m; };
  // Closed outline in (forward z, up y), rounded with quadratic curves through edge midpoints.
  const outline = pts => {
    const s = new THREE.Shape(), n = pts.length, mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const m0 = mid(pts[0], pts[1]); s.moveTo(m0[0], m0[1]);
    for (let i = 1; i <= n; i++) { const p = pts[i % n], m = mid(p, pts[(i + 1) % n]); s.quadraticCurveTo(p[0], p[1], m[0], m[1]); }
    return s;
  };
  // Side-profile slab: outline extruded sideways with a soft bevel, centred on x.
  const slab = (parent, pts, width, mat, x = 0, bevel = 0.012) => {
    const d = Math.max(0.002, width - 2 * bevel);
    const g = new THREE.ExtrudeGeometry(outline(pts), { depth: d, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 8 });
    g.rotateY(-Math.PI / 2); g.translate(d / 2 + x, 0, 0);
    return put(parent, g, mat);
  };
  const tube = (parent, pts, r, mat, seg = 32) => put(parent, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(V)), seg, r, 8, false), mat);
  // Tapered capsule from a to b (radius r1 at a, r2 at b).
  const capsule = (parent, a, b, r1, r2, mat, sx = 1, sz = 1) => {
    const va = V(a), dir = V(b).sub(va), len = dir.length(), pts = [];
    for (let i = 0; i <= 5; i++) { const t = -Math.PI / 2 + i / 5 * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(1e-4, r1 * Math.cos(t)), r1 * Math.sin(t))); }
    for (let i = 0; i <= 5; i++) { const t = i / 5 * Math.PI / 2; pts.push(new THREE.Vector2(Math.max(1e-4, r2 * Math.cos(t)), len + r2 * Math.sin(t))); }
    const m = put(parent, new THREE.LatheGeometry(pts, 14), mat);
    m.position.copy(va); m.quaternion.setFromUnitVectors(Y, dir.normalize()); m.scale.set(sx, 1, sz);
    return m;
  };
  const disc = (parent, r, thick, mat, p, seg = 24) => put(parent, new THREE.CylinderGeometry(r, r, thick, seg), mat, p, [0, 0, Math.PI / 2]);

  /* Wheels: knobby tyre, coloured rim, 32 laced spokes, hub and wavy brake disc. */
  const wheel = (parent, z, front) => {
    const g = new THREE.Group();
    const tw = spec.fat ? 1.55 : 1;
    put(g, new THREE.TorusGeometry(R_WHEEL - 0.075, 0.082, 18, 72), tyreMat, [0, 0, 0], [0, Math.PI / 2, 0]).scale.set(1, 1, tw);
    if (spec.studs) {
      const studs = [];
      for (let k = 0; k < 64; k++) { const a = k / 64 * TAU, off = ((k % 3) - 1) * 0.05; studs.push([new THREE.CylinderGeometry(0.006, 0.006, 0.03, 5), '#e8ecef', mtx(off, Math.cos(a) * (R_WHEEL + 0.008), Math.sin(a) * (R_WHEEL + 0.008), -a, 0, 0)]); }
      put(g, mergeParts(studs), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.2, metalness: 1 }));
    }
    const knobs = [];
    for (let k = 0; k < 56; k++) {
      const a = k / 56 * TAU, rr = R_WHEEL - 0.004;
      // Staggered shoulder knobs angled onto the sidewall, with a centre row between them.
      for (const s of [-1, 1]) if ((k + (s > 0 ? 1 : 0)) % 2 === 0)
        knobs.push([new THREE.BoxGeometry(0.042, 0.028, 0.04), '#18181b', mtx(s * 0.055, Math.cos(a) * (rr - 0.012), Math.sin(a) * (rr - 0.012), -a, 0, -s * 0.5)]);
      if (k % 2 === 0) knobs.push([new THREE.BoxGeometry(0.05, 0.026, 0.036), '#18181b', mtx(0, Math.cos(a + 0.05) * rr, Math.sin(a + 0.05) * rr, -a - 0.05, 0, 0)]);
    }
    put(g, mergeParts(knobs), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 })).scale.set(tw, 1, 1);
    put(g, new THREE.TorusGeometry(R_WHEEL - 0.15, 0.022, 8, 64), rimMat, [0, 0, 0], [0, Math.PI / 2, 0]);
    put(g, new THREE.BoxGeometry(0.03, 0.03, 0.05), alu, [0, -(R_WHEEL - 0.165), 0]);
    put(g, new THREE.CylinderGeometry(0.006, 0.006, 0.05, 6), chrome, [0.01, R_WHEEL - 0.18, 0.02], [0.3, 0, 0]);
    const spokes = [];
    for (let k = 0; k < 32; k++) {
      const a = k / 32 * TAU, side = k % 2 ? 1 : -1, len = R_WHEEL - 0.16;
      spokes.push([new THREE.CylinderGeometry(0.0035, 0.0035, len, 4), '#d6dade', mtx(side * 0.025, Math.cos(a) * len / 2, Math.sin(a) * len / 2, a + side * 0.12, 0, side * 0.08)]);
    }
    put(g, mergeParts(spokes), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 1 }));
    disc(g, 0.045, 0.17, alu, [0, 0, 0], 14);
    disc(g, 0.07, 0.03, alu, [0.06, 0, 0], 16); disc(g, 0.07, 0.03, alu, [-0.06, 0, 0], 16);
    const rotor = new THREE.CylinderGeometry(front ? 0.13 : 0.11, front ? 0.13 : 0.11, 0.006, 24);
    const rp = rotor.attributes.position;
    for (let i = 0; i < rp.count; i++) { const x = rp.getX(i), z = rp.getZ(i), a = Math.atan2(z, x), r = Math.hypot(x, z); if (r > 0.05) { const k = 1 + Math.sin(a * 12) * 0.05; rp.setX(i, x * k); rp.setZ(i, z * k); } }
    put(g, rotor, chrome, [front ? -0.085 : 0.085, 0, 0], [0, 0, Math.PI / 2]);
    if (!front) {
      // Toothed rear sprocket.
      const sp = new THREE.Shape(), teeth = 42;
      for (let k = 0; k <= teeth * 2; k++) { const a = k / (teeth * 2) * TAU, r = k % 2 ? 0.112 : 0.122; k ? sp.lineTo(Math.cos(a) * r, Math.sin(a) * r) : sp.moveTo(r, 0); }
      for (let h = 0; h < 6; h++) { const a = h / 6 * TAU, hole = new THREE.Path(); hole.absarc(Math.cos(a) * 0.075, Math.sin(a) * 0.075, 0.022, 0, TAU, true); sp.holes.push(hole); }
      const sg = new THREE.ExtrudeGeometry(sp, { depth: 0.006, bevelEnabled: false, curveSegments: 6 });
      sg.rotateY(Math.PI / 2); put(g, sg, accent, [-0.095, 0, 0]);
    }
    g.position.set(0, R_WHEEL, z); parent.add(g); return g;
  };
  let rear = wheel(body, -0.72, false);
  let front = wheel(steer, 0.12, true);

  /* Frame: twin spars from the steering head, a cradle under the engine and a rear subframe. */
  for (const s of [-1, 1]) {
    tube(body, [[0, 1.0, 0.47], [s * 0.08, 0.95, 0.3], [s * 0.12, 0.86, 0.04], [s * 0.125, 0.66, -0.1], [s * 0.11, 0.42, -0.1], [s * 0.08, 0.3, 0.08], [s * 0.06, 0.32, 0.3]], 0.024, frameMat, 48);
    tube(body, [[s * 0.12, 0.84, -0.04], [s * 0.11, 0.9, -0.35], [s * 0.1, 0.93, -0.62]], 0.016, frameMat);
    tube(body, [[s * 0.12, 0.6, -0.12], [s * 0.11, 0.78, -0.4], [s * 0.1, 0.9, -0.58]], 0.013, frameMat);
  }
  tube(body, [[0, 1.0, 0.47], [0, 0.78, 0.43], [0.0, 0.52, 0.38], [0.04, 0.34, 0.32]], 0.026, frameMat);
  capsule(body, [0, 0.94, 0.5], [0, 1.1, 0.44], 0.04, 0.04, frameMat);

  /* Engine: crankcase, finned barrel, covers. The electric bike gets a battery pack and motor instead. */
  if (spec.electric) {
    slab(body, [[-0.14, 0.32], [0.3, 0.3], [0.4, 0.5], [0.34, 0.8], [0.02, 0.84], [-0.14, 0.62]], 0.24, darkMetal, 0, 0.025);
    for (const s of [-1, 1]) slab(body, [[-0.1, 0.36], [0.28, 0.34], [0.36, 0.5], [0.3, 0.76], [0.04, 0.78], [-0.1, 0.6]], 0.02, plastic2, s * 0.13, 0.006);
    disc(body, 0.1, 0.16, alu, [0, 0.42, -0.08], 24);
    // Glowing LED strips along the battery and a charge port with a lit ring.
    const led = new THREE.MeshStandardMaterial({ color: lin(spec.glow || spec.accent), emissive: lin(spec.glow || spec.accent), emissiveIntensity: 2.2, roughness: 0.3 });
    for (const s of [-1, 1]) {
      tube(body, [[s * 0.142, 0.4, -0.06], [s * 0.142, 0.42, 0.22], [s * 0.142, 0.6, 0.32], [s * 0.142, 0.74, 0.24]], 0.006, led, 24);
      put(body, new THREE.BoxGeometry(0.004, 0.02, 0.22), led, [s * 0.143, 0.7, 0.1]);
    }
    disc(body, 0.026, 0.02, darkMetal, [0.13, 0.62, -0.04], 16);
    put(body, new THREE.TorusGeometry(0.024, 0.004, 6, 20), led, [0.141, 0.62, -0.04], [0, Math.PI / 2, 0]);
    put(body, new THREE.BoxGeometry(0.18, 0.1, 0.12), darkMetal, [0, 0.9, 0.16]);
  } else {
  slab(body, [[-0.12, 0.33], [0.24, 0.3], [0.33, 0.42], [0.27, 0.57], [0.05, 0.62], [-0.12, 0.56]], 0.24, darkMetal);
  disc(body, 0.11, 0.05, mag, [0.135, 0.44, 0.06], 28);
  disc(body, 0.08, 0.04, mag, [-0.13, 0.46, 0.0], 24);
  capsule(body, [0, 0.55, 0.12], [0, 0.8, 0.22], 0.09, 0.08, alu);
  for (let k = 0; k < 6; k++) {
    const t = k / 5, p = [0, 0.6 + t * 0.18, 0.14 + t * 0.07];
    put(body, new THREE.CylinderGeometry(0.125, 0.125, 0.012, 20), alu, p, [-0.38, 0, 0]);
  }
  put(body, new THREE.BoxGeometry(0.2, 0.08, 0.18), darkMetal, [0, 0.84, 0.24], [-0.38, 0, 0]);
  }

  /* Drivetrain: front and rear sprockets with the chain run between them. */
  disc(body, 0.045, 0.02, darkMetal, [-0.115, 0.43, -0.02], 16);
  tube(body, [[-0.112, 0.475, -0.02], [-0.112, 0.476, -0.38], [-0.112, 0.475, -0.72]], 0.008, darkMetal, 8);
  tube(body, [[-0.112, 0.385, -0.02], [-0.112, 0.31, -0.38], [-0.112, 0.25, -0.72]], 0.008, darkMetal, 8);

  /* Swingarm and rear shock with a coil spring. */
  for (const s of [-1, 1]) slab(body, [[0.0, 0.5], [-0.3, 0.47], [-0.72, 0.41], [-0.79, 0.36], [-0.72, 0.31], [-0.3, 0.38], [-0.02, 0.41]], 0.035, brushed, s * 0.1);
  put(body, new THREE.BoxGeometry(0.22, 0.05, 0.08), alu, [0, 0.44, -0.3]);
  capsule(body, [0, 0.44, -0.27], [0, 0.88, -0.1], 0.024, 0.03, chrome);
  {
    const a = V([0, 0.5, -0.25]), b = V([0, 0.82, -0.12]), axis = b.clone().sub(a), pts = [];
    const u = new THREE.Vector3(1, 0, 0), w = new THREE.Vector3().crossVectors(axis.clone().normalize(), u);
    for (let i = 0; i <= 120; i++) { const t = i / 120, ang = t * TAU * 9; pts.push(a.clone().addScaledVector(axis, t).addScaledVector(u, Math.cos(ang) * 0.052).addScaledVector(w, Math.sin(ang) * 0.052).toArray()); }
    tube(body, pts, 0.009, spring, 360);
  }
  capsule(body, [0.06, 0.8, -0.18], [0.06, 0.86, -0.02], 0.03, 0.03, spring);

  /* Exhaust: heat-tinted header wraps the barrel and runs into a brushed silencer with a carbon end cap. */
  if (!spec.electric) {
  tube(body, [[0.04, 0.74, 0.27], [0.11, 0.64, 0.37], [0.16, 0.45, 0.32], [0.18, 0.4, 0.08], [0.18, 0.56, -0.2], [0.165, 0.74, -0.42]], 0.034, heatPipe, 64);
  capsule(body, [0.165, 0.74, -0.42], [0.165, 0.89, -0.92], 0.07, 0.062, brushed);
  capsule(body, [0.165, 0.89, -0.92], [0.165, 0.9, -0.97], 0.064, 0.04, carbon);
  for (const t of [0.15, 0.85]) put(body, new THREE.TorusGeometry(0.071, 0.006, 6, 24), darkMetal, [0.165, lerp(0.74, 0.89, t), lerp(-0.42, -0.92, t)], [Math.PI / 2 - 0.29, 0, 0]);
  slab(body, [[0.1, 0.5], [0.3, 0.42], [0.36, 0.5], [0.16, 0.6]], 0.012, carbon, 0.2, 0.003);
  }
  if (spec.vintage) {
    // Twin chrome pipes swept high along the side, plus a round headlamp.
    tube(body, [[0.06, 0.74, 0.27], [0.15, 0.7, 0.3], [0.2, 0.86, 0.0], [0.2, 0.92, -0.5]], 0.03, chrome, 32);
    capsule(body, [0.2, 0.92, -0.5], [0.2, 0.96, -0.86], 0.055, 0.05, chrome);
  }
  if (spec.rally) {
    tube(body, [[-0.04, 0.74, 0.27], [-0.12, 0.6, 0.3], [-0.18, 0.5, 0.0], [-0.18, 0.6, -0.25], [-0.165, 0.74, -0.42]], 0.032, chrome, 40);
    capsule(body, [-0.165, 0.74, -0.42], [-0.165, 0.89, -0.92], 0.07, 0.06, alu);
  }

  /* Radiators behind the shrouds, with louvred cores and coolant hoses to the head. */
  for (const s of [-1, 1]) {
    put(body, new THREE.BoxGeometry(0.05, 0.28, 0.22), black, [s * 0.125, 0.78, 0.31], [0.12, 0, 0]);
    put(body, new THREE.BoxGeometry(0.054, 0.24, 0.18), grille, [s * 0.13, 0.78, 0.31], [0.12, 0, 0]);
    if (!spec.electric) tube(body, [[s * 0.11, 0.9, 0.24], [s * 0.07, 0.92, 0.2], [s * 0.03, 0.85, 0.22]], 0.014, hose, 12);
  }

  /* Chain made of individual links, routed over both sprockets. */
  {
    const links = [], run = (a, b, n) => { for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, y = lerp(a[0], b[0], t), z = lerp(a[1], b[1], t), ang = Math.atan2(b[0] - a[0], b[1] - a[1]); links.push([new THREE.BoxGeometry(0.014, 0.012, 0.016), '#4a4c52', mtx(-0.112, y, z, -ang + Math.PI / 2, 0, 0)]); } };
    run([0.475, -0.02], [0.476, -0.72], 44); run([0.385, -0.02], [0.247, -0.72], 44);
    for (let i = 0; i < 12; i++) { const a = Math.PI / 2 + i / 11 * Math.PI; links.push([new THREE.BoxGeometry(0.014, 0.012, 0.016), '#4a4c52', mtx(-0.112, 0.36 + Math.sin(a) * 0.115, -0.72 + Math.cos(a) * 0.115, -a, 0, 0)]); }
    put(body, mergeParts(links), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.4, metalness: 0.9 }));
    slab(body, [[-0.08, 0.5], [-0.62, 0.45], [-0.66, 0.42], [-0.08, 0.46]], 0.012, carbon, -0.13, 0.003);
  }

  /* Controls and hardware: pegs, brake pedal, shifter, kickstand, calipers, plug cap, tank cap, tail light. */
  put(body, new THREE.BoxGeometry(0.03, 0.015, 0.16), brushed, [0.17, 0.47, 0.13], [0.15, 0, 0]);
  tube(body, [[0.15, 0.45, -0.02], [0.17, 0.46, 0.1], [0.18, 0.48, 0.17]], 0.009, brushed, 8);
  tube(body, [[-0.15, 0.5, 0.02], [-0.17, 0.52, 0.12], [-0.18, 0.55, 0.18]], 0.008, brushed, 8);
  tube(body, [[-0.1, 0.36, -0.05], [-0.16, 0.3, -0.28], [-0.17, 0.28, -0.4]], 0.01, darkMetal, 8);
  put(body, new THREE.BoxGeometry(0.03, 0.05, 0.08), caliper, [0.09, R_WHEEL - 0.08, -0.82], [0.4, 0, 0]);
  if (!spec.electric) {
    capsule(body, [0.0, 0.83, 0.25], [0.0, 0.9, 0.31], 0.022, 0.018, plugCap);
    tube(body, [[0.0, 0.9, 0.31], [0.05, 0.96, 0.24], [0.08, 0.9, 0.12]], 0.005, hose, 10);
    capsule(body, [0.0, 0.6, -0.02], [0.0, 0.66, -0.14], 0.045, 0.05, darkMetal);
  }
  disc(body, 0.03, 0.02, chrome, [0, spec.rally ? 1.1 : 1.04, 0.28], 16).rotation.set(0, 0, 0);
  put(body, new THREE.BoxGeometry(0.08, 0.035, 0.03), tailLight, [0, 1.0, -1.08], [-0.2, 0, 0]);
  for (const s of [-1, 1]) slab(body, [[0.1, 0.36], [0.24, 0.34], [0.26, 0.5], [0.12, 0.52]], 0.01, carbon, s * 0.105, 0.002);

  /* Bodywork: tank, shrouds with race graphics, seat, rear fender, number boards. */
  const tankPts = spec.rally
    ? [[-0.02, 0.84], [0.46, 0.84], [0.56, 0.98], [0.44, 1.1], [0.08, 1.07], [-0.06, 0.97]]
    : [[0.0, 0.86], [0.42, 0.9], [0.5, 0.98], [0.4, 1.04], [0.1, 1.02], [-0.04, 0.96]];
  slab(body, tankPts, spec.rally ? 0.44 : 0.3, spec.rally ? plastic2 : plastic, 0, 0.03);
  const shroudPts = [[0.08, 0.72], [0.44, 0.64], [0.62, 0.84], [0.58, 1.04], [0.3, 1.06], [0.06, 0.98]];
  for (const s of [-1, 1]) {
    const shroudMat = new THREE.MeshPhysicalMaterial({ map: shroudTexture(spec, 0.04, 0.64, 0.62, 1.08, s > 0), roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08 });
    slab(body, shroudPts, 0.03, shroudMat, s * 0.165, 0.008);
  }
  if (spec.trials) slab(body, [[-0.42, 0.96], [-0.46, 1.0], [-0.72, 0.99], [-0.76, 0.95], [-0.5, 0.93]], 0.18, seatMat, 0, 0.02); // trials: tiny perch, riders stand
  else slab(body, [[0.14, 0.98], [0.06, 1.05], [-0.3, 1.04], [-0.66, 1.0], [-0.7, 0.95], [-0.3, 0.93], [0.08, 0.92]], 0.25, seatMat, 0, 0.03);
  slab(body, [[-0.28, 0.93], [-0.7, 0.97], [-1.06, 1.04], [-1.1, 1.0], [-0.7, 0.92], [-0.36, 0.87]], 0.21, plastic, 0, 0.01);
  for (const s of [-1, 1]) {
    slab(body, [[-0.12, 0.92], [-0.62, 0.97], [-0.64, 0.8], [-0.26, 0.7]], 0.03, plateMat, s * 0.13, 0.008);
    put(body, new THREE.PlaneGeometry(0.24, 0.18), new THREE.MeshStandardMaterial({ map: plateTexture(spec), roughness: 0.4, transparent: true, polygonOffset: true, polygonOffsetFactor: -1 }), [s * 0.162, 0.86, -0.41], [0, s * Math.PI / 2, 0]);
  }
  for (const s of [-1, 1]) put(body, new THREE.BoxGeometry(0.1, 0.025, 0.06), alu, [s * 0.2, 0.5, 0.0]);

  /* Front end (turns with the bars): fork, clamps, fender, bars, plate. */
  for (const s of [-1, 1]) {
    capsule(steer, [s * 0.1, R_WHEEL, 0.12], [s * 0.1, 0.78, 0.0], 0.034, 0.034, accent);
    capsule(steer, [s * 0.1, 0.74, 0.01], [s * 0.1, 1.14, -0.12], 0.026, 0.026, chrome);
    slab(steer, [[0.17, 0.38], [0.11, 0.42], [0.0, 0.74], [-0.03, 0.72], [0.08, 0.4]], 0.02, plastic2, s * 0.135, 0.006);
  }
  put(steer, new THREE.BoxGeometry(0.3, 0.05, 0.1), brushed, [0, 0.98, -0.07], [-0.32, 0, 0]);
  put(steer, new THREE.BoxGeometry(0.3, 0.05, 0.1), brushed, [0, 1.13, -0.12], [-0.32, 0, 0]);
  for (const s of [-1, 1]) disc(steer, 0.028, 0.02, accent, [s * 0.1, 1.165, -0.125], 14).rotation.set(-0.32, 0, 0);
  put(steer, new THREE.BoxGeometry(0.035, 0.07, 0.06), caliper, [-0.1, R_WHEEL + 0.09, 0.02], [0.5, 0, 0]);
  tube(steer, [[-0.1, R_WHEEL + 0.13, 0.0], [-0.13, 0.7, 0.03], [-0.14, 1.0, -0.02], [-0.2, 1.22, -0.08], [-0.26, 1.2, -0.12]], 0.007, hose, 24);
  tube(steer, [[0.26, 1.2, -0.12], [0.2, 1.24, -0.06], [0.08, 1.12, 0.02], [0.02, 0.98, -0.02]], 0.005, hose, 16);
  for (const s of [-1, 1]) {
    // Wrap-around hand guards.
    const hg = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 8, 0, Math.PI, 0, Math.PI * 0.55), plastic2);
    hg.material = plastic2; hg.position.set(s * 0.37, 1.2, -0.16); hg.rotation.set(-1.1, s > 0 ? -0.4 : Math.PI + 0.4, 0); hg.scale.set(1, 1.4, 0.6);
    steer.add(hg);
  }
  slab(steer, [[-0.14, 0.82], [0.1, 0.87], [0.36, 0.85], [0.62, 0.74], [0.64, 0.69], [0.36, 0.79], [0.1, 0.82], [-0.12, 0.79]], 0.17, plastic, 0, 0.01);
  tube(steer, [[-0.37, 1.2, -0.2], [-0.22, 1.18, -0.13], [0, 1.16, -0.11], [0.22, 1.18, -0.13], [0.37, 1.2, -0.2]], 0.014, alu);
  put(steer, new THREE.BoxGeometry(0.2, 0.05, 0.05), plastic2, [0, 1.19, -0.11]);
  for (const s of [-1, 1]) {
    capsule(steer, [s * 0.29, 1.19, -0.165], [s * 0.4, 1.2, -0.21], 0.022, 0.022, rubber);
    tube(steer, [[s * 0.24, 1.19, -0.13], [s * 0.3, 1.18, -0.07], [s * 0.38, 1.17, -0.08]], 0.006, alu, 8);
  }
  // Front number board: outline drawn face-on, turned to face forward and tilted back.
  const plateG = new THREE.Group(); plateG.position.set(0, 1.02, 0.03); plateG.rotation.x = -0.3; steer.add(plateG);
  slab(plateG, [[-0.15, -0.14], [0.15, -0.14], [0.16, 0.12], [0, 0.17], [-0.16, 0.12]], 0.025, plateMat, 0, 0.006).rotation.y = Math.PI / 2;
  put(plateG, new THREE.PlaneGeometry(0.2, 0.15), new THREE.MeshStandardMaterial({ map: plateTexture(spec), roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -1 }), [0, 0, 0.02]);
  if (spec.rally || spec.vintage || spec.id === 'enduro' || spec.id === 'super') {
    put(steer, new THREE.CylinderGeometry(0.05, 0.055, 0.04, 18), new THREE.MeshStandardMaterial({ color: lin('#fff6d8'), emissive: lin('#fff1c2'), emissiveIntensity: 1.2, roughness: 0.1 }), [0, 0.98, 0.09], [Math.PI / 2 - 0.3, 0, 0]);
  }
  if (spec.rally) {
    put(steer, new THREE.BoxGeometry(0.38, 0.3, 0.02), new THREE.MeshPhysicalMaterial({ color: lin('#2b3540'), roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.55, clearcoat: 1 }), [0, 1.33, -0.03], [-0.45, 0, 0]);
    put(body, new THREE.BoxGeometry(0.16, 0.12, 0.14), black, [0, 1.2, 0.42], [-0.3, 0, 0]);
  }

  /* Detailed bike model (models/bike.glb, once loaded): swaps out everything built above, keeps the rider below. */
  const glb = BIKE_GLB.parts;
  if (glb) {
    for (const c of [...body.children]) if (c !== steer) body.remove(c);
    for (const c of [...steer.children]) steer.remove(c);
    // Steering turns about the raked fork axis: the steer group tilts back, and its geometry was exported untilted.
    steer.position.fromArray(BIKE_GLB.extras.front); steer.rotation.x = -BIKE_GLB.extras.rake;
    // Repaint: red plastics take the bike's colour, the grey tyres get real black rubber.
    const paint = new Map([['color_15277357', plastic], ['color_16448250', spec.plastic2 !== spec.plastic ? plastic2 : null], ['color_2828838', rubber]]);
    const part = name => {
      const g = glb[name].clone();
      g.traverse(o => { if (o.isMesh) { o.userData.shared = true; const p = paint.get(o.material.name); if (p) o.material = p; } });
      return g;
    };
    body.add(part('body'));
    steer.add(part('steer'));
    rear = new THREE.Group(); rear.position.fromArray(BIKE_GLB.extras.rear); rear.add(part('rear')); body.add(rear);
    // The front wheel sits at the steer pivot; undo the rake so it spins upright (both are turns about x).
    front = new THREE.Group(); front.rotation.x = BIKE_GLB.extras.rake; front.add(part('front')); steer.add(front);
  }

  /* Rider. Boots stay on the pegs and hands on the grips: arms and legs are re-solved every frame
     (see poseRider), so the knees flex with the suspension and the hands follow the bars. The kit is cut
     like real motocross gear: baggy jersey and pants, tall buckled boots, a long-chinned helmet. */
  const shell = new THREE.MeshPhysicalMaterial({ color: lin('#1c1d21'), roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2 });
  const sole = S('#141416', 0.85);
  // Lathe along +y from a radius profile [[t, r], ...], t = 0..1: limbs and boot shafts.
  const lathe = (prof, seg = 18) => new THREE.LatheGeometry(prof.map(([t, r]) => new THREE.Vector2(Math.max(1e-4, r), t)), seg);
  for (const s of [-1, 1]) {
    const bx = s * 0.215;
    // Shaft from the ankle to just under the knee, foot with a chunky sole, three buckles, a shin plate.
    const shaft = put(body, lathe([[0, 0.058], [0.2, 0.066], [0.75, 0.068], [0.95, 0.077], [1, 0.074]]), bootMat, [bx, 0.5, 0.01], [-0.08, 0, 0]);
    shaft.scale.set(0.88, 0.4, 1.12);
    slab(body, [[-0.08, 0.46], [0.13, 0.46], [0.19, 0.485], [0.17, 0.53], [0.05, 0.585], [-0.07, 0.6]], 0.095, bootMat, bx, 0.02);
    slab(body, [[-0.09, 0.432], [0.205, 0.432], [0.215, 0.468], [-0.09, 0.468]], 0.112, sole, bx, 0.008);
    for (let k = 0; k < 3; k++) {
      const y = 0.6 + k * 0.09;
      put(body, new THREE.BoxGeometry(0.012, 0.024, 0.14), black, [bx + s * 0.062, y, 0.012 - k * 0.004]);
      put(body, new THREE.BoxGeometry(0.018, 0.03, 0.036), alu, [bx + s * 0.068, y, 0.06]);
    }
    put(body, new THREE.BoxGeometry(0.105, 0.2, 0.026), plastic2, [bx, 0.73, 0.072], [-0.08, 0, 0]);
  }
  const rider = new THREE.Group(); rider.position.set(0, 1.02, -0.2); body.add(rider);
  const up = new THREE.Group(); up.position.set(0, -1.02, 0.2); rider.add(up);
  // Torso: hips, waist, chest and shoulders shaped from a cylinder, leaning forward into the bars.
  const torsoGeo = (() => {
    const g = new THREE.CylinderGeometry(1, 1, 1, 28, 18, true).translate(0, 0.5, 0), p = g.attributes.position;
    const Wd = [[0, 0.165], [0.22, 0.152], [0.55, 0.186], [0.8, 0.205], [0.93, 0.185], [1, 0.075]];
    const Dp = [[0, 0.112], [0.22, 0.1], [0.55, 0.128], [0.8, 0.116], [0.93, 0.1], [1, 0.068]];
    const at = (tab, t) => { for (let i = 1; i < tab.length; i++) if (t <= tab[i][0]) { const [t0, a] = tab[i - 1], [t1, b] = tab[i], k = (t - t0) / (t1 - t0); return a + (b - a) * k * k * (3 - 2 * k); } return tab[tab.length - 1][1]; };
    for (let i = 0; i < p.count; i++) { const t = p.getY(i); p.setXYZ(i, p.getX(i) * at(Wd, t), t * 0.5, p.getZ(i) * at(Dp, t) + t * 0.2); }
    g.computeVertexNormals(); return g;
  })();
  put(up, torsoGeo, jersey, [0, 1.02, -0.18]);
  capsule(up, [-0.11, 1.04, -0.19], [0.11, 1.04, -0.19], 0.095, 0.095, pants);
  put(up, new THREE.PlaneGeometry(0.2, 0.15), new THREE.MeshStandardMaterial({ map: plateTexture(spec, true), transparent: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 }), [0, 1.4, -0.148], [0.38, Math.PI, 0]);
  // Neck roll and brace.
  capsule(up, [0, 1.5, -0.01], [0, 1.68, 0.06], 0.058, 0.055, strap);
  put(up, new THREE.TorusGeometry(0.1, 0.032, 10, 24), shell, [0, 1.565, 0.0], [Math.PI / 2 - 0.35, 0, 0]);
  for (const s of [-1, 1]) {
    const cup = put(up, new THREE.SphereGeometry(0.072, 14, 10, 0, TAU, 0, Math.PI * 0.55), plastic2, [s * 0.185, 1.5, -0.01], [0, 0, -s * 0.55]);
    cup.scale.set(1, 0.75, 1.15);
  }
  // Limb segments live in the bike body's space; poseRider() stretches them between solved joints.
  const seg = (prof, mat) => { const m = new THREE.Mesh(lathe(prof), mat); body.add(m); return m; };
  const joint = (r, mat) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat); body.add(m); return m; };
  const limbs = { arms: [], legs: [] };
  for (const s of [-1, 1]) {
    limbs.legs.push({
      s, hip: [s * 0.11, 1.04, -0.2], ankle: [s * 0.215, 0.8, 0.0], l1: 0.38, l2: 0.33,
      thigh: seg([[0, 0.088], [0.25, 0.094], [0.7, 0.082], [1, 0.07]], pants), shin: seg([[0, 0.068], [0.4, 0.066], [1, 0.058]], pants), knee: joint(0.07, pants),
      brace: (() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 0.05), shell); body.add(m); return m; })(),
      cap: (() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10, 0, TAU, 0, Math.PI * 0.6), plastic2); m.scale.set(1, 0.42, 1.2); body.add(m); return m; })()
    });
    limbs.arms.push({
      s, shoulder: [s * 0.18, 1.5, -0.01], grip: glb ? [s * BIKE_GLB.extras.grip[0], BIKE_GLB.extras.grip[1], BIKE_GLB.extras.grip[2]] : [s * 0.34, 1.195, -0.185], l1: 0.31, l2: 0.29,
      upper: seg([[0, 0.06], [0.15, 0.064], [0.7, 0.056], [1, 0.05]], jersey), fore: seg([[0, 0.05], [0.3, 0.052], [0.72, 0.043], [0.86, 0.04], [0.9, 0.048], [1, 0.046]], jersey), elbow: joint(0.051, jersey),
      pad: (() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8, 0, TAU, 0, Math.PI * 0.55), shell); body.add(m); return m; })(),
      hand: (() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.044, 14, 10), glove); m.scale.set(1.35, 1, 1.15); body.add(m); return m; })(),
      knuckle: (() => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.066, 0.024, 0.05), plastic2); body.add(m); return m; })()
    });
  }
  // Helmet: long shell, a chin bar that juts forward and down with a mouth vent, a big peak, framed goggles.
  const head = new THREE.Group(); head.position.set(0, 1.8, 0.12); head.rotation.x = 0.18; up.add(head);
  put(head, new THREE.SphereGeometry(0.155, 32, 24), helmetMat).scale.set(0.94, 0.97, 1.12);
  const helmetPlain = G(look.helmet, 0.2);
  // Chin bar: an elongated ellipsoid blended into the shell, nose tapered by a second, smaller one.
  put(head, new THREE.SphereGeometry(0.1, 24, 16), helmetPlain, [0, -0.085, 0.08], [0.55, 0, 0]).scale.set(1.22, 0.78, 1.45);
  put(head, new THREE.SphereGeometry(0.06, 18, 12), helmetPlain, [0, -0.125, 0.175], [0.7, 0, 0]).scale.set(1.1, 0.8, 1.3);
  put(head, new THREE.BoxGeometry(0.05, 0.022, 0.02), grille, [0, -0.135, 0.226], [0.75, 0, 0]);
  slab(head, [[0.0, 0.1], [0.2, 0.118], [0.335, 0.082], [0.31, 0.05], [0.12, 0.066]], 0.25, plastic2, 0, 0.01);
  put(head, new THREE.TorusGeometry(0.163, 0.018, 6, 28, Math.PI * 1.2), strap, [0, 0.03, 0], [Math.PI / 2, 0, Math.PI * 0.4]);
  tube(head, [[-0.135, 0.028, 0.095], [-0.09, 0.032, 0.172], [0, 0.035, 0.196], [0.09, 0.032, 0.172], [0.135, 0.028, 0.095]], 0.037, black, 24);
  tube(head, [[-0.1, 0.03, 0.16], [-0.05, 0.033, 0.198], [0, 0.034, 0.21], [0.05, 0.033, 0.198], [0.1, 0.03, 0.16]], 0.026, lens, 20);
  // Next to the life-size bike model the rider was oversized: shrink about the hips (the rider pivot).
  if (glb) rider.scale.setScalar(0.92);

  root.scale.setScalar(spec.scale);
  root.rotation.order = 'YXZ';
  // Ridden-in look: mud on the lower bike, boots and wheels, light dust on the rider.
  const grimeU = { uRootInv: { value: new THREE.Matrix4() } }, variants = new Map();
  const wheelParts = new Set(); [rear, front].forEach(g => g.traverse(o => { if (o.isMesh) wheelParts.add(o); }));
  const riderMats = new Set([jersey, pants, glove, helmetMat, strap]);
  root.traverse(o => {
    if (!o.isMesh || o.material === lens || o.material.transparent) return;
    const isWheel = wheelParts.has(o), isRider = riderMats.has(o.material);
    const mode = isWheel ? 'wheel' : isRider ? 'rider' : 'body';
    const key = o.material.uuid + mode;
    if (!variants.has(key)) variants.set(key, grimeMaterial(o.material, mode, grimeU));
    o.material = variants.get(key);
  });
  root.traverse(o => { if (o.isMesh) o.castShadow = true; });
  scene.add(root);
  return { root, wheelie, steer, rear, front, rider, up, limbs, grimeU };
}
// Mud colour follows the map (dust in the desert, dark mud in the wetlands, slush on the tundra).
const grimeMud = new THREE.Color();
function setGrimeColor() { grimeMud.copy(lin({ desert: '#b4906a', canyon: '#a8714a', tundra: '#9aa1a8', swamp: '#3b3424', autumn: '#5a4430', forest: '#4e3c2a', volcano: '#2a2523', salt: '#d8d2c4', tropical: '#c9b48a', highland: '#4a3e30' }[W.id] || '#5f4a34')); }
setGrimeColor();
// Clone a material with dirt layered in. Noise comes from each part's own geometry so it sticks to the part;
// height (for "body") is measured in the bike's frame so mud collects low, around the wheels and engine.
function grimeMaterial(base, mode, shared) {
  const m = base.clone();
  const amount = mode === 'wheel' ? 0.42 : mode === 'rider' ? 0.1 : 0.7;
  m.onBeforeCompile = sh => {
    sh.uniforms.tGrime = { value: groundTex }; sh.uniforms.uMud = { value: grimeMud }; sh.uniforms.uRootInv = shared.uRootInv;
    sh.uniforms.uAmt = { value: amount }; sh.uniforms.uHeight = { value: mode === 'body' ? 1 : 0 };
    sh.vertexShader = 'uniform mat4 uRootInv;\nvarying vec3 vOP;\nvarying vec3 vRP;\n' + sh.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvOP = position;\nvRP = (uRootInv * modelMatrix * vec4(position, 1.0)).xyz;');
    sh.fragmentShader = 'uniform sampler2D tGrime; uniform vec3 uMud; uniform float uAmt; uniform float uHeight;\nvarying vec3 vOP;\nvarying vec3 vRP;\n' + sh.fragmentShader
      .replace('#include <color_fragment>', [
        '#include <color_fragment>',
        'float gn = texture2D(tGrime, vOP.xz * 2.3 + vOP.y * 1.7).g * 0.6 + texture2D(tGrime, vOP.zy * 3.7 + 0.3).r * 0.4;',
        'float gh = uHeight > 0.5 ? smoothstep(0.95, 0.25, vRP.y) : 1.0;',
        'float grime = clamp(gh * uAmt * smoothstep(0.42, 0.68, gn + gh * 0.12), 0.0, 1.0);',
        'diffuseColor.rgb = mix(diffuseColor.rgb, uMud * (0.7 + gn * 0.55), grime);'
      ].join('\n'))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 0.95, grime);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = mix(metalnessFactor, 0.0, grime);');
  };
  return m;
}
// Two-bone IK: place the middle joint (knee or elbow) so both segments keep their length,
// bending toward `pole`.
const _ik = { a: new THREE.Vector3(), c: new THREE.Vector3(), d: new THREE.Vector3(), pole: new THREE.Vector3(), b: new THREE.Vector3(), q: new THREE.Quaternion(), M: new THREE.Matrix4(), Y: new THREE.Vector3(0, 1, 0) };
function solve2(a, c, l1, l2, pole, out) {
  const d = _ik.d.copy(c).sub(a), len = Math.min(d.length(), (l1 + l2) * 0.999); d.normalize();
  const along = (l1 * l1 - l2 * l2 + len * len) / (2 * len), h = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  const perp = _ik.pole.copy(pole).addScaledVector(d, -pole.dot(d)).normalize();
  return out.copy(a).addScaledVector(d, along).addScaledVector(perp, h);
}
function stretch(mesh, a, b) {
  const dir = _ik.d.copy(b).sub(a), len = dir.length();
  mesh.position.copy(a); mesh.quaternion.setFromUnitVectors(_ik.Y, dir.normalize()); mesh.scale.set(1, len, 1);
}
const _v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
function poseRider(m) {
  m.rider.updateMatrix(); m.up.updateMatrix(); m.steer.updateMatrix();
  const toBody = _ik.M.multiplyMatrices(m.rider.matrix, m.up.matrix);
  for (const L of m.limbs.legs) {
    const hip = _v[0].set(...L.hip).applyMatrix4(toBody), ankle = _v[1].set(...L.ankle);
    const knee = solve2(hip, ankle, L.l1, L.l2, _v[2].set(L.s * 0.35, 0.3, 1), _v[3]);
    stretch(L.thigh, hip, knee); stretch(L.shin, knee, ankle); L.knee.position.copy(knee);
    L.brace.position.copy(knee).lerp(ankle, 0.35); L.brace.quaternion.copy(L.shin.quaternion);
    L.cap.position.copy(knee).add(_ik.c.set(0, 0.01, 0.03)); L.cap.quaternion.setFromUnitVectors(_ik.Y, _ik.c.set(L.s * 0.2, 0.3, 1).normalize());
  }
  for (const A of m.limbs.arms) {
    const sh = _v[0].set(...A.shoulder).applyMatrix4(toBody), hand = _v[1].set(...A.grip).applyMatrix4(m.steer.matrix);
    const elbow = solve2(sh, hand, A.l1, A.l2, _v[2].set(A.s, -0.35, -0.25), _v[3]);
    stretch(A.upper, sh, elbow); stretch(A.fore, elbow, hand); A.elbow.position.copy(elbow);
    A.pad.position.copy(elbow); A.pad.quaternion.setFromUnitVectors(_ik.Y, _ik.c.set(A.s * 0.6, -0.4, -0.7).normalize());
    A.hand.position.copy(hand); A.hand.rotation.set(0, m.steer.rotation.y, 0);
    A.knuckle.position.copy(hand).add(_ik.c.set(0, 0.035, 0.015)); A.knuckle.rotation.set(0, m.steer.rotation.y, 0);
  }
}
let model = null;
// The detailed bike loads in the background; until then (or if it fails) the built-in bike is used.
// Model: "Off-Road Motorcycle" by chancelandon07 on Sketchfab, CC BY 4.0, split into parts by tools/split-bike.mjs.
const BIKE_GLB = { parts: null, extras: null };
if (THREE.GLTFLoader) new THREE.GLTFLoader().load('models/bike.glb', g => {
  const parts = {};
  for (const name of ['body', 'steer', 'rear', 'front']) {
    const o = g.scene.getObjectByName(name);
    o.traverse(m => { if (m.isMesh) { m.geometry.computeVertexNormals(); m.material.roughness = 0.45; } });
    o.position.set(0, 0, 0); parts[name] = o;
  }
  BIKE_GLB.parts = parts; BIKE_GLB.extras = g.parser.json.asset.extras;
  if (model) setBike(bikeSpec.id);
}, undefined, e => console.warn('bike model failed to load', e && (e.message || e)));
function setBike(id) {
  bikeSpec = BIKES.find(b => b.id === id) || BIKES[0];
  if (model) {
    scene.remove(model.root);
    const shared = new Set(Object.values(bikeTextures()));
    model.root.traverse(o => { if (o.isMesh && !o.userData.shared) { o.geometry.dispose(); if (o.material.map && !shared.has(o.material.map)) o.material.map.dispose(); } });
  }
  model = buildBike(paintedSpec(bikeSpec));
  if ($('paints')) renderPaints();
  syncBike(0);
  document.querySelectorAll('.bike').forEach(e => e.setAttribute('aria-pressed', String(e.dataset.id === bikeSpec.id)));
  $('bikeNote').textContent = `${bikeSpec.name}: ${bikeSpec.spec}, ${Math.round(bikeSpec.top * 3.6)} km/h top.`;
  save();
}
function renderGarage() {
  const wrap = $('bikes');
  wrap.textContent = '';
  const stat = (label, v) => `<span>${label}</span><i style="--v:${clamp(v, 0.08, 1).toFixed(2)}"></i>`;
  for (const b of BIKES) {
    const btn = document.createElement('button');
    const locked = !owns('bikes', b.id), price = BIKE_PRICE[b.id] || 0;
    btn.type = 'button'; btn.className = 'bike' + (locked ? ' locked' : ''); btn.dataset.id = b.id;
    btn.setAttribute('aria-pressed', String(b.id === bikeSpec.id));
    btn.style.setProperty('--c', b.plastic); btn.style.setProperty('--n', b.numInk);
    btn.innerHTML = `<span class="swatch">${b.num}</span><span class="bname">${b.name}</span>${locked ? `<span class="lockprice">${price.toLocaleString()} coins</span>` : ''}<span class="blurb">${b.blurb}<em class="spec">${b.spec} · ${Math.round(b.top * 3.6)} km/h top</em></span>` +
      `<span class="bars">${stat('Speed', b.top / 50)}${stat('Accel', (b.acc - 11) / 12)}${stat('Handling', b.turn / 1.3)}${stat('Air', b.air / 1.65)}</span>`;
    btn.addEventListener('click', () => tryBuy('bikes', b.id, price, b.name, () => { setBike(b.id); renderGarage(); }));
    wrap.appendChild(btn);
  }
}

/* ---------- Map picker ---------- */
// Switching maps rebuilds everything the world generator made and sends the rider back to the start.
function setWorld(id, initial) {
  W = WORLDS.find(w => w.id === id) || WORLDS[0];
  applyWorldLook();
  document.querySelectorAll('.world').forEach(e => e.setAttribute('aria-pressed', String(e.dataset.id === W.id)));
  const note = $('worldNote'); if (note) note.textContent = W.blurb;
  if (typeof buildStadium === 'function') buildStadium(); // sits on this map's ground
  if (initial) return;
  endRace(false);
  dataCache.clear();
  for (const k of [...chunks.keys()]) disposeChunk(k);
  for (const t of grassTiles.values()) if (t.mesh) { scene.remove(t.mesh); t.mesh.dispose(); }
  grassTiles.clear();
  if (farMesh) { scene.remove(farMesh); farMesh.geometry.dispose(); farMesh = null; }
  farRegion = null; farJob = null;
  { const z = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < TRACKS; i++) trackMesh.setMatrixAt(i, z); trackMesh.instanceMatrix.needsUpdate = true; }
  hist.length = 0;
  bike.x = W.spawn ? W.spawn[0] : 0; bike.z = W.spawn ? W.spawn[1] : 5; bike.yaw = W.spawn ? W.spawn[2] : 0;
  if (typeof renderEvents === 'function') renderEvents();
  resetBike(false);
  updateFar(true); updateChunks(true); updateGrass(true);
  refreshMap(); findNearest();
  camera.position.set(bike.x, bike.y + 3, bike.z - 7);
  save();
}
function renderWorlds() {
  const wrap = $('worlds');
  wrap.textContent = '';
  for (const w of WORLDS) {
    const btn = document.createElement('button');
    const locked = !owns('worlds', w.id), price = WORLD_PRICE[w.id] || 0;
    btn.type = 'button'; btn.className = 'world' + (locked ? ' locked' : ''); btn.dataset.id = w.id;
    btn.setAttribute('aria-pressed', String(w.id === W.id));
    btn.title = w.blurb;
    btn.style.setProperty('--c', w.swatch); btn.style.setProperty('--sky', w.top);
    btn.innerHTML = `<i></i><span>${w.name}</span>${locked ? `<span class="lockprice">${price.toLocaleString()} coins</span>` : ''}`;
    btn.addEventListener('click', () => tryBuy('worlds', w.id, price, w.name, () => { if (w.id !== W.id) setWorld(w.id); renderWorlds(); }));
    wrap.appendChild(btn);
  }
}
