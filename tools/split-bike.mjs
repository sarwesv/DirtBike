// Split the Tinkercad bike (parts merged by colour) into body / steer / rear wheel / front wheel by position,
// convert to game space (metres, +z forward, +y up, wheels on the ground), simplify each part, write a glb.
import { Document, NodeIO } from '@gltf-transform/core';
import { weld, simplify, prune, dedup } from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';
const [,, , out, debug] = process.argv;
// Usage: node tools/split-bike.mjs <source scene.gltf from Sketchfab> www/models/bike.glb [debug]
// Needs @gltf-transform/core, @gltf-transform/functions and meshoptimizer.
const src = await new NodeIO().read(process.argv[2]);
const R_WHEEL = 0.36, RW = { x: -52.65, y: -24.45 }, FW = { x: 55.45, y: -25.15 }, BAR = { x: 19, y: -85.6 }, ZC = 10.6;
const S = R_WHEEL / 24.7, MIDX = (RW.x + FW.x) / 2;
// Steering axis: front axle -> bar clamp. n points forward, perpendicular to it in the side plane.
const ux = BAR.x - FW.x, uy = BAR.y - FW.y, ul = Math.hypot(ux, uy), u = [ux / ul, uy / ul], n = [-u[1], u[0]];
if (n[0] < 0) { n[0] *= -1; n[1] *= -1; }
const RAKE = Math.atan2(-ux, -uy); // tilt of the axis from vertical, top leaning back
const toGame = (x, y, z) => [(z - ZC) * S, (RW.y - y) * S + R_WHEEL, (x - MIDX) * S]; // [side, up, forward]
const classify = (x, y, z) => {
  // Each wheel only as wide as its own tyre (plus hub), so fork guards and swingarm stay put.
  if (Math.hypot(x - RW.x, y - RW.y) < 25.5 && Math.abs(z - 10.85) < 5.6) return 'rear';
  if (Math.hypot(x - FW.x, y - FW.y) < 25.5 && Math.abs(z - 10.25) < 4.2) return 'front';
  // Everything on or ahead of the steering axis turns with the bars: forks, clamps, bars, fender, plate.
  const d = (x - FW.x) * n[0] + (y - FW.y) * n[1];
  if (d > -4.5 || (d > -10 && Math.hypot(x - FW.x, y - FW.y) < 22)) return 'steer';
  return 'body';
};
const parts = {};
for (const node of src.getRoot().listNodes()) { const m = node.getMesh(); if (!m) continue;
  for (const p of m.listPrimitives()) {
    const P = p.getAttribute('POSITION').getArray(), I = p.getIndices().getArray(), mat = p.getMaterial(), key = mat.getName();
    for (let t = 0; t < I.length; t += 3) {
      let cx = 0, cy = 0, cz = 0; for (let k = 0; k < 3; k++) { const i = I[t + k] * 3; cx += P[i]; cy += P[i + 1]; cz += P[i + 2]; }
      const part = classify(cx / 3, cy / 3, cz / 3);
      const bucket = ((parts[part] ||= {})[key] ||= { color: mat.getBaseColorFactor(), pos: [] });
      for (let k = 0; k < 3; k++) { const i = I[t + k] * 3; bucket.pos.push(...toGame(P[i], P[i + 1], P[i + 2])); }
    }
  }
}
// Pivots in game space: wheels at their axles; steer at the front axle, in a frame whose y is the steering axis.
const rearP = toGame(RW.x, RW.y, ZC), frontP = toGame(FW.x, FW.y, ZC);
const cr = Math.cos(RAKE), sr = Math.sin(RAKE); // undo the rake: rotate by +RAKE about x (the game tilts it back by -RAKE)
const local = { rear: v => [v[0] - rearP[0], v[1] - rearP[1], v[2] - rearP[2]], front: v => [v[0] - frontP[0], v[1] - frontP[1], v[2] - frontP[2]], body: v => v,
  steer: v => { const y = v[1] - frontP[1], z = v[2] - frontP[2]; return [v[0], y * cr - z * sr, y * sr + z * cr]; } };
const doc = new Document(), buf = doc.createBuffer(), scn = doc.createScene();
const PALETTE = { body: [0.6, 0.6, 0.6, 1], steer: [0.2, 0.4, 1, 1], rear: [0.1, 0.8, 0.2, 1], front: [1, 0.3, 0.1, 1] };
for (const [part, mats] of Object.entries(parts)) {
  const mesh = doc.createMesh(part), node = doc.createNode(part).setMesh(mesh); scn.addChild(node);
  for (const [key, b] of Object.entries(mats)) {
    const arr = new Float32Array(b.pos.length);
    for (let i = 0; i < b.pos.length; i += 3) { const v = local[part]([b.pos[i], b.pos[i + 1], b.pos[i + 2]]); arr[i] = v[0]; arr[i + 1] = v[1]; arr[i + 2] = v[2]; }
    const mat = doc.createMaterial(key).setBaseColorFactor(debug ? PALETTE[part] : b.color).setRoughnessFactor(0.5).setMetallicFactor(0);
    mesh.addPrimitive(doc.createPrimitive().setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(arr).setBuffer(buf)).setMaterial(mat));
  }
}
await MeshoptSimplifier.ready;
await doc.transform(weld(), simplify({ simplifier: MeshoptSimplifier, ratio: 0.04, error: 0.003 }), dedup(), prune());
let tris = 0; for (const m of doc.getRoot().listMeshes()) { let t = 0; for (const p of m.listPrimitives()) t += p.getIndices().getCount() / 3; console.log(m.getName(), t); tris += t; }
doc.getRoot().getAsset().extras = { rake: RAKE, rear: rearP, front: frontP, grip: local.steer(toGame(BAR.x, BAR.y + 1.5, ZC + 23)), scale: S };
console.log('total', tris, JSON.stringify(doc.getRoot().getAsset().extras));
await new NodeIO().write(out, doc);
