// Ridgeline Moto · stadium.js
// Supercross stadium dressing around the MX loop: tuff blocks lining the track, grandstands packed with a
// crowd along both straights, floodlight towers at the corners and a checkered finish arch. Rebuilt per
// map so it sits on that map's ground (the layout and the collision live in world.js).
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
    if (rnd() < 0.12) { x.fillRect(cx + 3, by - 30, 2, 14); }
  }
});
crowdTex.wrapS = THREE.RepeatWrapping;
const checkerTex = canvasTex(512, 64, (x, Wd, Ht) => {
  for (let i = 0; i < 32; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? '#f4f1e8' : '#15140f'; x.fillRect(i * Wd / 32, j * Ht / 4, Wd / 32, Ht / 4); }
  x.fillStyle = 'rgba(255,207,51,.92)'; x.fillRect(Wd * 0.3, 6, Wd * 0.4, Ht - 12);
  x.fillStyle = '#15140f'; x.font = '800 34px "Barlow Semi Condensed", Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('RIDGELINE SX', Wd / 2, Ht / 2 + 1);
});

function buildStadium() {
  if (stadium) { scene.remove(stadium); stadium.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); }
  stadium = new THREE.Group();
  const flat = 9 + W.base; // the MX area is graded to this height (see rawHeight)

  // Tuff blocks: two instanced batches, yellow and blue.
  const blockGeo = new THREE.BoxGeometry(1.15, 0.6, 0.55).translate(0, 0.3, 0);
  for (const [c, color] of [[0, '#ffcf33'], [1, '#2f6fd6']]) {
    const list = MX_BLOCKS.filter(b => b.c === c);
    const mesh = new THREE.InstancedMesh(blockGeo, new THREE.MeshStandardMaterial({ color: lin(color), roughness: 0.55 }), list.length);
    list.forEach((b, i) => mesh.setMatrixAt(i, mtx(b.x, terrainH(b.x, b.z) - 0.04, b.z, 0, b.a, 0)));
    mesh.castShadow = mesh.receiveShadow = true; stadium.add(mesh);
  }

  // Grandstands: stepped tiers facing the track, each riser showing the crowd, on a base down into the slope.
  const concrete = '#8b8a84', len = SX_X1 - SX_X0, mid = (SX_X0 + SX_X1) / 2;
  for (const st of SX_STANDS) {
    const parts = [], f = st.face, y0 = Math.min(flat, terrainH(mid, st.z - f * 10)) - 3;
    for (let k = 0; k < 7; k++) {
      const top = flat + 0.9 + k * 0.85, zk = st.z - f * k * 1.3;
      parts.push([new THREE.BoxGeometry(len, top - y0, 1.3), concrete, mtx(mid, (top + y0) / 2, zk)]);
      const tex = crowdTex.clone(); tex.needsUpdate = true; tex.repeat.set(len / 12, 1);
      const riser = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.85), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }));
      riser.position.set(mid, top + 0.42, zk + f * 0.66); riser.rotation.y = f > 0 ? 0 : Math.PI; stadium.add(riser);
    }
    // Back wall and a roof over the top rows.
    const back = st.z - f * 9.4, roofY = flat + 0.9 + 7 * 0.85 + 3.2;
    parts.push([new THREE.BoxGeometry(len, roofY - y0, 0.6), '#5c5f66', mtx(mid, (roofY + y0) / 2, back)]);
    parts.push([new THREE.BoxGeometry(len + 2, 0.4, 6), '#d6dade', mtx(mid, roofY, back + f * 2.6, f * 0.08, 0, 0)]);
    for (let x = SX_X0; x <= SX_X1; x += 15) parts.push([new THREE.CylinderGeometry(0.18, 0.18, roofY - flat, 8), '#5c5f66', mtx(x, (roofY + flat) / 2, st.z - f * 0.2)]);
    const m = new THREE.Mesh(mergeParts(parts), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }));
    m.castShadow = m.receiveShadow = true; stadium.add(m);
  }

  // Floodlight towers at the four corners, lamp banks glowing toward the track.
  const lampMat = new THREE.MeshStandardMaterial({ color: lin('#fffbe8'), emissive: lin('#fff3c4'), emissiveIntensity: 1.6, roughness: 0.3 });
  for (const [x, z] of [[SX_X0 - 12, -30], [SX_X1 + 12, -30], [SX_X0 - 12, 90], [SX_X1 + 12, 90]]) {
    const y = terrainH(x, z), face = Math.atan2(MX.x0 + (MX.x1 - MX.x0) / 2 - x, MX.cz - z);
    const pole = new THREE.Mesh(mergeParts([
      [new THREE.CylinderGeometry(0.35, 0.6, 28, 10), '#6d7076', mtx(0, 14, 0)],
      [new THREE.BoxGeometry(4.6, 2.8, 0.4), '#3a3d42', mtx(0, 28.5, 0.5)]
    ]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.4 }));
    pole.position.set(x, y, z); pole.rotation.y = face; pole.castShadow = true; stadium.add(pole);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.0, 0.2), lampMat);
      lamp.position.set(-1.5 + i * 1.5, 27.9 + j * 1.25, 0.76); pole.add(lamp);
    }
  }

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
