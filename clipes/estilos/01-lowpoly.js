// Low-poly: facetas planas, cada triângulo um tom, paleta curta (areia, coral, verde-água), sem suavizar.
// Cena: uma ilha que cresce — árvores nascem com mola, nuvem passa, a câmera gira devagar.
export const duracao = 6;
export function montar(THREE, { cena, camera, renderer }) {
  const pal = { areia: 0xe9c98f, coral: 0xef7f6a, agua: 0x3fb5a8, verde: 0x6dbb7a, escuro: 0x2f6f6a, ceu: 0xf6e3c9 };
  cena.background = new THREE.Color(pal.ceu);
  cena.fog = new THREE.Fog(pal.ceu, 18, 40);
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

  // pinta cada triângulo com um tom levemente diferente do vizinho
  function facetar(geo, cor, varia = 0.08) {
    const g = geo.toNonIndexed(); const n = g.attributes.position.count;
    const cs = new Float32Array(n * 3); const c = new THREE.Color();
    for (let i = 0; i < n; i += 3) {
      c.set(cor); c.offsetHSL((rnd() - 0.5) * 0.02, 0, (rnd() - 0.5) * varia);
      for (let k = 0; k < 3; k++) cs.set([c.r, c.g, c.b], (i + k) * 3);
    }
    g.setAttribute('color', new THREE.BufferAttribute(cs, 3)); g.computeVertexNormals(); return g;
  }
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9 });

  // mar
  const mg0 = new THREE.PlaneGeometry(60, 60, 30, 30); const mp = mg0.attributes.position;
  for (let i = 0; i < mp.count; i++) { const x = mp.getX(i), y = mp.getY(i); mp.setXY(i, x + Math.sin(y * 3.1 + x) * 0.6, y + Math.cos(x * 2.7 - y) * 0.6); mp.setZ(i, Math.sin(x * 1.7) * Math.cos(y * 1.3) * 0.08); }
  const mar = new THREE.Mesh(facetar(mg0, pal.agua, 0.1), mat);
  mar.rotation.x = -Math.PI / 2; mar.position.y = -0.05; mar.receiveShadow = true; cena.add(mar);
  // ilha: cone achatado com vértices tortos
  const ig = new THREE.CylinderGeometry(3.2, 4.2, 1, 9, 2);
  const p = ig.attributes.position;
  // deslocamento pela posição (não por vértice): vértices repetidos andam juntos e a malha não racha
  const h = (x, z) => { const v = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return v - Math.floor(v); };
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), k = 0.9 + h(Math.round(x * 100), Math.round(z * 100)) * 0.2;
    if (p.getY(i) > 0.4) p.setY(i, 0.5 + h(Math.round(x * 50) + 3, Math.round(z * 50)) * 0.35);
    p.setX(i, x * k); p.setZ(i, z * k);
  }
  const ilha = new THREE.Mesh(facetar(ig, pal.areia, 0.12), mat); ilha.castShadow = ilha.receiveShadow = true; cena.add(ilha);
  // morro verde no meio
  const mg = new THREE.ConeGeometry(1.8, 1.6, 7, 2); mg.translate(0.4, 1.3, -0.5);
  const morro = new THREE.Mesh(facetar(mg, pal.verde, 0.14), mat); morro.castShadow = true; cena.add(morro);

  // árvores que nascem com mola
  const arvores = [];
  const lugares = [[-1.8, 0.8], [-1.2, -1.4], [1.9, 1.2], [2.3, -0.6], [-2.4, -0.2], [0.9, 2.0], [-0.4, 1.9]];
  lugares.forEach(([x, z], k) => {
    const a = new THREE.Group();
    const tronco = new THREE.Mesh(facetar(new THREE.CylinderGeometry(0.08, 0.12, 0.5, 5), 0x8a5a3c), mat); tronco.position.y = 0.25;
    const copa = new THREE.Mesh(facetar(new THREE.ConeGeometry(0.45, 1.1, 6), k % 3 ? pal.escuro : pal.coral, 0.16), mat); copa.position.y = 0.95;
    tronco.castShadow = copa.castShadow = true; a.add(tronco, copa); a.position.set(x, 0.75, z); cena.add(a);
    arvores.push({ a, ini: 0.4 + k * 0.45 });
  });
  // nuvem de icosaedros
  const nuvem = new THREE.Group();
  [[0, 0, 0, 0.8], [0.8, -0.1, 0.2, 0.6], [-0.8, -0.15, 0, 0.55]].forEach(([x, y, z, r]) => {
    const m = new THREE.Mesh(facetar(new THREE.IcosahedronGeometry(r, 0), 0xffffff, 0.06), mat); m.position.set(x, y, z); m.castShadow = true; nuvem.add(m);
  });
  cena.add(nuvem);

  const sol = new THREE.DirectionalLight(0xfff1dc, 2.6); sol.position.set(6, 10, 4); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 }); cena.add(sol);
  cena.add(new THREE.HemisphereLight(0xfff6e8, 0x3a8f88, 1.1));
  renderer.toneMappingExposure = 1.0;

  const mola = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.cos(x * Math.PI * 2.5) * Math.exp(-x * 5);
  return t => {
    const ang = 0.6 + t * 0.09;
    camera.position.set(Math.sin(ang) * 9.5, 4.0, Math.cos(ang) * 9.5); camera.lookAt(0, 1.0, 0);
    arvores.forEach(({ a, ini }) => { const s = Math.max(0.001, mola((t - ini) / 0.8)); a.scale.setScalar(s); });
    nuvem.position.set(-6 + t * 2.0, 4.2, -1.5);
  };
}
