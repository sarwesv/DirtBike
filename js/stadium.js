// Ridgeline Moto · stadium.js
// The Supercross Arena map: an enclosed indoor stadium around the supercross track. Tuff blocks line the
// track, padded hoardings with sponsor boards ring the dirt floor, packed grandstands rise on all four
// sides, and walls meet a dark roof hung with trusses and light rigs. Built only on that map (the layout,
// collision and floor clamp live in world.js and physics.js).
'use strict';

let stadium = null;
const crowdTex = canvasTex(512, 128, (x, Wd, Ht) => {
  // Rows of fans: shirts and heads in team colours, a few flags and hands in the air.
  const rnd = mulberry32(31337), shirts = ['#ffcf33', '#2f6fd6', '#e9e5da', '#d42b2b', '#1d1d20', '#ff7a00', '#46b04a', '#7ae0ff'];
  x.fillStyle = '#2a2c31'; x.fillRect(0, 0, Wd, Ht);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 40; i++) {
    const cx = (i + rnd() * 0.6) * Wd / 40, by = Ht * (0.42 + row * 0.27) + rnd() * 4;
    x.fillStyle = shirts[Math.floor(rnd() * shirts.length)]; x.fillRect(cx - 5, by - 12, 10, 16);
    x.fillStyle = ['#f1c9a5', '#c68b59', '#8d5524', '#e0ac69'][Math.floor(rnd() * 4)];
    x.beginPath(); x.arc(cx, by - 17, 4.5, 0, TAU); x.fill();
    if (rnd() < 0.12) x.fillRect(cx + 3, by - 30, 2, 14);
  }
});
crowdTex.wrapS = THREE.RepeatWrapping;
const sponsorTex = canvasTex(1024, 64, (x, Wd, Ht) => {
  // Sponsor boards along the hoardings.
  const boards = [['#ffcf33', '#15140f', 'RIDGELINE'], ['#1d1d20', '#ff7a00', 'MOTO'], ['#2f6fd6', '#f4f1e8', 'SUPERCROSS'], ['#d42b2b', '#f4f1e8', 'RACE FUEL'], ['#f4f1e8', '#1d1d20', 'TUFF BLOCK'], ['#46b04a', '#f4f1e8', 'KNOBBY TYRES']];
  x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 30px "Barlow Semi Condensed", Arial, sans-serif';
  boards.forEach(([bg, ink, t], i) => { const w = Wd / boards.length; x.fillStyle = bg; x.fillRect(i * w, 0, w, Ht); x.fillStyle = ink; x.fillText(t, i * w + w / 2, Ht / 2 + 1); });
});
sponsorTex.wrapS = THREE.RepeatWrapping;
const checkerTex = canvasTex(512, 64, (x, Wd, Ht) => {
  for (let i = 0; i < 32; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#f4f1e8' : '#15140f'; x.fillRect(i * Wd / 32, j * Ht / 4, Wd / 32, Ht / 4); }
  x.fillStyle = 'rgba(255,207,51,.92)'; x.fillRect(Wd * 0.3, 6, Wd * 0.4, Ht - 12);
  x.fillStyle = '#15140f'; x.font = '800 34px "Barlow Semi Condensed", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('RIDGELINE SX', Wd / 2, Ht / 2 + 1);
});

function buildStadium() {
  if (stadium) { scene.remove(stadium); stadium.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map && o.material.map !== checkerTex) o.material.map.dispose(); } }); stadium = null; }
  if (!W.arena) return;
  stadium = new THREE.Group();
  const flat = ARENA_Y, A = ARENA, hx0 = A.x0 - 1.2, hx1 = A.x1 + 1.2, hz0 = A.z0 - 1.2, hz1 = A.z1 + 1.2;
  const cx = (hx0 + hx1) / 2, cz = (hz0 + hz1) / 2, OUT = 13, roofY = flat + 30;

  // Tuff blocks: two instanced batches, yellow and blue.
  const blockGeo = new THREE.BoxGeometry(1.15, 0.6, 0.55).translate(0, 0.3, 0);
  for (const [c, color] of [[0, '#ffcf33'], [1, '#2f6fd6']]) {
    const list = MX_BLOCKS.filter(b => b.c === c);
    const mesh = new THREE.InstancedMesh(blockGeo, new THREE.MeshStandardMaterial({ color: lin(color), roughness: 0.55 }), list.length);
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
    const st = sponsorTex.clone(); st.needsUpdate = true; st.repeat.set(sd.len / 40, 1);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(sd.len, 1.0), new THREE.MeshStandardMaterial({ map: st, roughness: 0.6 }));
    board.position.set(0, flat + 0.7, 0.01); g.add(board);
    // Grandstand: seven tiers of fans rising back from the hoarding.
    const parts = [];
    for (let k = 0; k < 7; k++) {
      const top = flat + 2 + k * 1.05, zk = -2 - k * 1.3;
      parts.push([new THREE.BoxGeometry(sd.len + 24, top - flat + 1, 1.3), '#6f6e6a', mtx(0, (top + flat - 1) / 2, zk)]);
      const tex = crowdTex.clone(); tex.needsUpdate = true; tex.repeat.set((sd.len + 24) / 12, 1);
      const riser = new THREE.Mesh(new THREE.PlaneGeometry(sd.len + 24, 1.0), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
      riser.position.set(0, top + 0.5, zk + 0.66); g.add(riser);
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
