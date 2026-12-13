// Ridgeline Moto · stadium.js
// The Supercross Arena map: an enclosed indoor stadium around the supercross track. Tuff blocks line the
// track, padded hoardings with sponsor boards ring the dirt floor, packed grandstands rise on all four
// sides, and walls meet a dark roof hung with trusses and light rigs. Built only on that map (the layout,
// collision and floor clamp live in world.js and physics.js).
'use strict';

let stadium = null;
// One row of seated fans, life size (16 people per 12 m tile, on a 1.6 m tall riser), in two frames:
// arms down, and with some of them cheering.
// Both frames place everyone identically, so swapping them reads as the crowd reacting.
function crowdFrame(cheer) {
  return canvasTex(1024, 128, (x, Wd, Ht) => {
    const rnd = mulberry32(4711), shirts = ['#ffcf33', '#2f6fd6', '#e9e5da', '#d42b2b', '#1d1d20', '#ff7a00', '#46b04a', '#7ae0ff', '#8a3fb8', '#f4f1e8'];
    const skins = ['#f1c9a5', '#e0ac69', '#c68b59', '#8d5524', '#5c3a1e'], hairs = ['#2b1d14', '#5a3a22', '#141414', '#c9a25e', '#8a5a2b'];
    x.fillStyle = '#1e2024'; x.fillRect(0, 0, Wd, Ht);
    const n = 16, w = Wd / n;
    for (let i = 0; i < n; i++) {
      const cx = (i + 0.5) * w + (rnd() - 0.5) * 6, empty = rnd() < 0.08, shirt = shirts[Math.floor(rnd() * shirts.length)];
      const skin = skins[Math.floor(rnd() * skins.length)], hair = hairs[Math.floor(rnd() * hairs.length)], cap = rnd() < 0.3 ? shirts[Math.floor(rnd() * shirts.length)] : null;
      const up = rnd() < 0.45, flag = rnd() < 0.08, lean = (rnd() - 0.5) * 4, tall = rnd() * 8;
      // Each fan is drawn 1.4x about their seat so they fill the row (heads near the top of the riser).
      x.save(); x.translate(cx, Ht); x.scale(1.4, 1.4); x.translate(-cx, -Ht);
      // Seat back.
      x.fillStyle = '#34373d'; x.fillRect(cx - 17, 70, 34, 58); x.fillStyle = '#2a2c31'; x.fillRect(cx - 17, 70, 34, 4);
      if (empty) { x.restore(); continue; }
      const sy = 64 - tall, hx = cx + lean;
      // Torso with rounded shoulders, shaded toward the bottom.
      const grd = x.createLinearGradient(0, sy + 18, 0, Ht); grd.addColorStop(0, shirt); grd.addColorStop(1, '#101114');
      x.fillStyle = grd; x.beginPath(); x.moveTo(cx - 17, Ht); x.lineTo(cx - 17, sy + 30); x.quadraticCurveTo(cx - 16, sy + 18, cx - 6, sy + 17);
      x.lineTo(cx + 6, sy + 17); x.quadraticCurveTo(cx + 16, sy + 18, cx + 17, sy + 30); x.lineTo(cx + 17, Ht); x.fill();
      // Arms: resting, or thrown up when cheering.
      x.strokeStyle = shirt; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath();
      if (cheer && up) { x.moveTo(cx - 14, sy + 24); x.lineTo(cx - 20, sy - 4); x.moveTo(cx + 14, sy + 24); x.lineTo(cx + 21, sy - 6); }
      else { x.moveTo(cx - 14, sy + 24); x.lineTo(cx - 15, sy + 52); x.moveTo(cx + 14, sy + 24); x.lineTo(cx + 15, sy + 52); }
      x.stroke();
      if (cheer && up) { x.fillStyle = skin; x.beginPath(); x.arc(cx - 20, sy - 7, 4, 0, TAU); x.arc(cx + 21, sy - 9, 4, 0, TAU); x.fill(); }
      if (flag) { const fy = cheer ? sy - 34 : sy - 14; x.fillStyle = '#d6dade'; x.fillRect(cx + 19, fy, 2, 34); x.fillStyle = shirt; x.fillRect(cx + 21, fy, 16, 11); }
      // Neck, head, hair or cap.
      x.fillStyle = skin; x.fillRect(hx - 3, sy + 10, 6, 9);
      x.beginPath(); x.ellipse(hx, sy + 4, 8, 9.5, 0, 0, TAU); x.fill();
      x.fillStyle = cap || hair; x.beginPath(); x.ellipse(hx, sy - 1, 8.4, 5.5, 0, Math.PI, TAU); x.fill();
      if (cap) x.fillRect(hx - 2, sy - 1, 12, 3);
      x.restore();
    }
  });
}
const crowdFrames = [crowdFrame(false), crowdFrame(true)];
crowdFrames.forEach(t => { t.wrapS = THREE.RepeatWrapping; });
// Tile a plane's texture along its length through its UVs, so every riser shares the same texture.
const tileU = (geo, n) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * n); return geo; };
const crowdRows = [];
let crowdT = 0;
// Called every frame: rows of fans flick between sitting and cheering, a few at a time.
function stadiumTick(dt) {
  if (!stadium || !crowdRows.length) return;
  crowdT -= dt;
  if (crowdT > 0) return;
  crowdT = 0.25;
  for (let k = 0; k < 3; k++) { const m = crowdRows[Math.floor(Math.random() * crowdRows.length)]; m.material = m.material === m.userData.a ? m.userData.b : m.userData.a; }
}
const sponsorTex = canvasTex(2048, 128, (x, Wd, Ht) => {
  // Sponsor boards along the hoardings: four 10 m boards per tile, lettering most of the board's height.
  const boards = [['#ffcf33', '#15140f', 'RIDGELINE'], ['#1d1d20', '#ff7a00', 'MOTO'], ['#2f6fd6', '#f4f1e8', 'SUPERCROSS'], ['#d42b2b', '#f4f1e8', 'RACE FUEL']];
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 88px "Barlow Semi Condensed", "Arial Black", sans-serif';
  boards.forEach(([bg, ink, t], i) => { const w = Wd / boards.length; x.fillStyle = bg; x.fillRect(i * w, 0, w, Ht); x.fillStyle = ink; x.fillText(t, i * w + w / 2, Ht / 2 + 4); });
});
// Tuff block faces: bold brand lettering like the real ones, black on yellow and white on blue.
const blockTex = ['#ffcf33', '#2f6fd6'].map((bg, i) => canvasTex(256, 128, (x, Wd, Ht) => {
  x.fillStyle = bg; x.fillRect(0, 0, Wd, Ht);
  x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 6; x.strokeRect(3, 3, Wd - 6, Ht - 6);
  x.fillStyle = i ? '#f4f1e8' : '#15140f'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '900 54px "Barlow Semi Condensed", "Arial Black", sans-serif'; x.fillText('TUFF', Wd / 2, Ht * 0.32);
  x.font = '900 44px "Barlow Semi Condensed", "Arial Black", sans-serif'; x.fillText('BLOCK', Wd / 2, Ht * 0.72);
}));
sponsorTex.wrapS = THREE.RepeatWrapping;
const checkerTex = canvasTex(512, 64, (x, Wd, Ht) => {
  for (let i = 0; i < 32; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#f4f1e8' : '#15140f'; x.fillRect(i * Wd / 32, j * Ht / 4, Wd / 32, Ht / 4); }
  x.fillStyle = 'rgba(255,207,51,.92)'; x.fillRect(Wd * 0.3, 6, Wd * 0.4, Ht - 12);
  x.fillStyle = '#15140f'; x.font = '800 34px "Barlow Semi Condensed", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('RIDGELINE SX', Wd / 2, Ht / 2 + 1);
});

function buildStadium() {
  if (stadium) { scene.remove(stadium); stadium.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); stadium = null; crowdRows.length = 0; }
  if (!W.arena) return;
  stadium = new THREE.Group();
  const flat = ARENA_Y, A = ARENA, hx0 = A.x0 - 1.2, hx1 = A.x1 + 1.2, hz0 = A.z0 - 1.2, hz1 = A.z1 + 1.2;
  const cx = (hx0 + hx1) / 2, cz = (hz0 + hz1) / 2, OUT = 13, roofY = flat + 30;
  const crowdMats = crowdFrames.map(t => new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }));
  const sponsorMat = new THREE.MeshStandardMaterial({ map: sponsorTex, roughness: 0.6 });

  // Tuff blocks: two instanced batches, yellow and blue.
  const blockGeo = new THREE.BoxGeometry(1.15, 0.6, 0.55).translate(0, 0.3, 0);
  for (const [c, color] of [[0, '#ffcf33'], [1, '#2f6fd6']]) {
    const list = MX_BLOCKS.filter(b => b.c === c);
    const mesh = new THREE.InstancedMesh(blockGeo, new THREE.MeshStandardMaterial({ map: blockTex[c], roughness: 0.55 }), list.length);
    list.forEach((b, i) => mesh.setMatrixAt(i, mtx(b.x, terrainH(b.x, b.z) - 0.04, b.z, 0, b.a, 0)));
    mesh.castShadow = mesh.receiveShadow = true; stadium.add(mesh);
  }

  // Each side of the arena: a padded hoarding with sponsor boards, then a stepped grandstand of fans
  // rising to the back wall. Built along local x, facing local +z (the floor), then turned into place.
  const sides = [
    { x: cx, z: hz0, len: hx1 - hx0, ry: 0 }, { x: cx, z: hz1, len: hx1 - hx0, ry: Math.PI },
    { x: hx0, z: cz, len: hz1 - hz0, ry: Math.PI / 2 }, { x: hx1, z: cz, len: hz1 - hz0, ry: -Math.PI / 2 }
  ];
  for (const sd of sides) {
    const g = new THREE.Group(); g.position.set(sd.x, 0, sd.z); g.rotation.y = sd.ry; stadium.add(g);
    const pad = new THREE.Mesh(new THREE.BoxGeometry(sd.len, 1.3, 0.4), new THREE.MeshStandardMaterial({ color: lin('#1d1d20'), roughness: 0.8 }));
    pad.position.set(0, flat + 0.65, -0.2); g.add(pad);
    const board = new THREE.Mesh(tileU(new THREE.PlaneGeometry(sd.len, 1.0), sd.len / 40), sponsorMat);
    board.position.set(0, flat + 0.7, 0.01); g.add(board);
    // Grandstand: six tiers of life-size fans rising back from the hoarding.
    const parts = [];
    for (let k = 0; k < 6; k++) {
      const top = flat + 2.2 + k * 1.6, zk = -2.2 - k * 1.75;
      parts.push([new THREE.BoxGeometry(sd.len + 24, top - flat + 1, 1.75), '#6f6e6a', mtx(0, (top + flat - 1) / 2, zk)]);
      // Each row of fans (one per tier) starts the tile at a different point so rows don't line up.
      const geo = tileU(new THREE.PlaneGeometry(sd.len + 24, 1.6), (sd.len + 24) / 12), uv = geo.attributes.uv, off = (k * 0.37) % 1;
      for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) + off);
      const riser = new THREE.Mesh(geo, crowdMats[0]); riser.userData = { a: crowdMats[0], b: crowdMats[1] };
      riser.position.set(0, top + 0.8, zk + 0.88); g.add(riser); crowdRows.push(riser);
    }
    // Back wall from the floor to the roof.
    parts.push([new THREE.BoxGeometry(sd.len + 2 * OUT, roofY - flat + 2, 0.8), '#2a2c31', mtx(0, (roofY + flat) / 2, -OUT)]);
    const m = new THREE.Mesh(mergeParts(parts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }));
    m.receiveShadow = true; g.add(m);
  }

  // Roof: a dark ceiling with steel trusses and banks of lights over the floor.
  const roof = new THREE.Mesh(new THREE.PlaneGeometry(hx1 - hx0 + 2 * OUT, hz1 - hz0 + 2 * OUT), new THREE.MeshStandardMaterial({ color: lin('#16171b'), roughness: 1, side: THREE.DoubleSide }));
  roof.rotation.x = Math.PI / 2; roof.position.set(cx, roofY, cz); stadium.add(roof);
  const truss = [], lampMat = new THREE.MeshStandardMaterial({ color: lin('#fffbe8'), emissive: lin('#fff3c4'), emissiveIntensity: 2.2, roughness: 0.3 });
  for (let x = hx0 + 10; x < hx1 - 5; x += 16) {
    truss.push([new THREE.BoxGeometry(0.6, 1.4, hz1 - hz0 + 2 * OUT), '#4a4d54', mtx(x, roofY - 1.2, cz)]);
    for (let z = hz0 + 12; z < hz1 - 6; z += 22) {
      truss.push([new THREE.BoxGeometry(3.2, 0.5, 2.2), '#2a2c31', mtx(x, roofY - 2.2, z)]);
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.15, 1.8), lampMat);
      lamp.position.set(x, roofY - 2.5, z); stadium.add(lamp);
    }
  }
  stadium.add(new THREE.Mesh(mergeParts(truss), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.5 })));

  // Finish arch over the whoops straight: two posts and a checkered banner.
  const ay = terrainH(SX_ARCH_X, 0);
  const arch = new THREE.Mesh(mergeParts([
    [new THREE.BoxGeometry(0.5, 6.4, 0.5), '#1d1d20', mtx(SX_ARCH_X, ay + 3.2, -6.4)],
    [new THREE.BoxGeometry(0.5, 6.4, 0.5), '#1d1d20', mtx(SX_ARCH_X, ay + 3.2, 6.4)]
  ]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5 }));
  arch.castShadow = true; stadium.add(arch);
  for (const side of [1, -1]) {
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(13.3, 1.6), new THREE.MeshStandardMaterial({ map: checkerTex, roughness: 0.7 }));
    banner.position.set(SX_ARCH_X + side * 0.26, ay + 5.6, 0); banner.rotation.y = side * Math.PI / 2; stadium.add(banner);
  }
  scene.add(stadium);
}
