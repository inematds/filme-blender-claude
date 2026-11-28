// Voxel: tudo feito de cubinhos com leve chanfro; cada cubo num tom um pouco diferente do vizinho.
// Cena: uma horta se constrói aos poucos sobre um pedestal escuro — o chão sobe camada por camada,
// cerca e caminho se assentam, a árvore cresce cubo a cubo e as maçãs e a plantação aparecem.
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
export const duracao = 6;
export function montar(THREE, { cena, camera, renderer }) {
  cena.background = new THREE.Color(0x17181c);
  renderer.toneMappingExposure = 1.05;
  const rnd = (() => { let s = 13; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

  // ---- o desenho: lista de cubos {x, y, z, cor, ini}
  const NX = 16, NZ = 12, cubos = [], ocupado = new Set();
  const chave = (x, y, z) => `${x},${y},${z}`;
  const pos = (x, y, z, cor, ini) => { if (ocupado.has(chave(x, y, z))) return; ocupado.add(chave(x, y, z)); cubos.push({ x, y, z, cor, ini }); };
  const TERRA = [0x7a4a2a, 0x8a5631, 0x6e4126], GRAMA = [0x5cae3a, 0x6abf45, 0x4f9e33, 0x78c24e], SOLO = [0x5a3620, 0x4d2e1b, 0x643c24];
  const PEDRA = [0x9a9ca3, 0x8a8c93, 0xaaacb2], MADEIRA = [0xb07a4a, 0xa06c3e, 0xbf8853], TRONCO = [0x7a5030, 0x6c4529];
  const FOLHA = [0x3f9a35, 0x4fae3c, 0x5fbd45, 0x3a8a30, 0x6cc84e], MACA = 0xd8322a, CENOURA = [0xf07a1a, 0xe86d12], REPOLHO = [0x9ad24a, 0xa8de58, 0x8cc63e];
  const pega = a => a[Math.floor(rnd() * a.length)];
  const horta = (x, z) => x >= 6 && x <= 11 && z >= 2 && z <= 8;
  const caminho = (x, z) => x === 13 && z <= 10;
  // chão: duas camadas de terra e a de cima de grama (ou solo arado / pedra do caminho), varrendo em diagonal
  for (let y = 0; y < 3; y++) for (let x = 0; x < NX; x++) for (let z = 0; z < NZ; z++) {
    let cor = y < 2 ? pega(TERRA) : pega(GRAMA);
    if (y === 2 && horta(x, z)) cor = pega(SOLO);
    if (y === 2 && caminho(x, z)) cor = pega(PEDRA);
    pos(x, y, z, cor, 0.05 + y * 0.42 + (x + z) * 0.03); cubos[cubos.length - 1].cresce = true; // o chão brota no lugar
  }
  // cerca na borda: mourões de 3 cubos a cada 3 casas e travessa no meio, presa de mourão a mourão; portão no caminho
  const borda = [];
  for (let x = 0; x < NX; x++) borda.push([x, 0], [x, NZ - 1]);
  for (let z = 1; z < NZ - 1; z++) borda.push([0, z], [NX - 1, z]);
  borda.sort((a, b) => Math.atan2(a[1] - 5.5, a[0] - 7.5) - Math.atan2(b[1] - 5.5, b[0] - 7.5));
  const mourao = (x, z) => (x === 0 || x === NX - 1 || x % 3 === 0) && (z === 0 || z === NZ - 1 || z % 3 === 0) || (x === 12 || x === 14) && z === NZ - 1;
  borda.forEach(([x, z], k) => {
    if (x === 13 && z === NZ - 1) return; // portão aberto
    const ini = 1.7 + k * 0.01;
    if (mourao(x, z)) for (let y = 3; y <= 5; y++) pos(x, y, z, pega(MADEIRA), ini + (y - 3) * 0.08);
  });
  borda.forEach(([x, z], k) => { // travessa: nasce encostada nos mourões, sem cair do alto
    if (x === 13 && z === NZ - 1 || mourao(x, z)) return;
    pos(x, 4, z, pega(MADEIRA), 2.15 + k * 0.008); cubos[cubos.length - 1].cresce = true;
  });
  // árvore: tronco 2×2 e copa redonda que cresce de baixo para cima, sempre encostada no que já existe
  const TX = 2.5, TZ = 2.5;
  for (let y = 3; y <= 7; y++) for (const [dx, dz] of [[2, 2], [3, 2], [2, 3], [3, 3]]) pos(dx, y, dz, pega(TRONCO), 2.3 + (y - 3) * 0.13);
  const copa = [];
  for (let y = 7; y <= 12; y++) for (let x = -1; x <= 6; x++) for (let z = -1; z <= 6; z++) {
    if (x < 0 || z < 0) continue; // não passa da borda do pedestal
    const d = Math.hypot((x - TX) / 3.4, (y - 9.6) / 2.6, (z - TZ) / 3.4);
    if (d <= 1 && !(y === 7 && (x < 2 || x > 3 || z < 2 || z > 3)) || (y === 7 && x >= 1 && x <= 4 && z >= 1 && z <= 4)) copa.push([x, y, z, Math.hypot(x - TX, z - TZ)]);
  }
  copa.sort((a, b) => (a[1] - b[1]) * 10 + (a[3] - b[3]));
  copa.forEach(([x, y, z], k) => pos(x, y, z, pega(FOLHA), 3.0 + k * (1.4 / copa.length)));
  // maçãs: cubos vermelhos trocando folhas da superfície
  const superficie = copa.filter(([x, y, z]) => y >= 8 && y <= 10 && Math.hypot((x - TX) / 3.4, (y - 9.6) / 2.6, (z - TZ) / 3.4) > 0.72 && (x - TX) + (z - TZ) > 0);
  superficie.filter((_, i) => i % 3 === 0).slice(0, 9).forEach(([x, y, z], k) => { const c = cubos.find(q => q.x === x && q.y === y && q.z === z); c.cor = MACA; c.ini = Math.max(c.ini, 4.5 + k * 0.06); c.maca = true; });
  // plantação: fileiras de cenoura (laranja + rama verde) e repolhos na horta
  let n = 0;
  for (let z = 2; z <= 8; z += 2) for (let x = 6; x <= 11; x++) {
    const ini = 4.1 + n++ * 0.035;
    if (z % 4 === 2) { pos(x, 3, z, pega(CENOURA), ini); pos(x, 4, z, pega(FOLHA), ini + 0.12); }
    else if (x % 2 === 0) pos(x, 3, z, pega(REPOLHO), ini);
  }

  // ---- cubos chanfrados numa InstancedMesh; cada um com tom levemente diferente
  const geo = new RoundedBoxGeometry(0.97, 0.97, 0.97, 2, 0.09);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.78, metalness: 0 });
  const inst = new THREE.InstancedMesh(geo, mat, cubos.length); inst.castShadow = inst.receiveShadow = true;
  const c = new THREE.Color();
  cubos.forEach((q, i) => { c.set(q.cor); if (!q.maca) c.offsetHSL((rnd() - 0.5) * 0.015, (rnd() - 0.5) * 0.06, (rnd() - 0.5) * 0.07); inst.setColorAt(i, c); });
  const mundo = new THREE.Group(); mundo.position.set(-(NX - 1) / 2, 0.5, -(NZ - 1) / 2); mundo.add(inst); cena.add(mundo);

  // pedestal escuro e o chão do estúdio
  const ped = new THREE.Mesh(new RoundedBoxGeometry(NX + 1.6, 1.2, NZ + 1.6, 4, 0.25), new THREE.MeshStandardMaterial({ color: 0x23252b, roughness: 0.35, metalness: 0.2 }));
  ped.position.y = -0.6; ped.castShadow = ped.receiveShadow = true; cena.add(ped);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.MeshStandardMaterial({ color: 0x17181c, roughness: 0.9 }));
  chao.rotation.x = -Math.PI / 2; chao.position.y = -1.2; chao.receiveShadow = true; cena.add(chao);
  cena.fog = new THREE.Fog(0x17181c, 45, 90);

  const sol = new THREE.DirectionalLight(0xfff0dc, 3.0); sol.position.set(-12, 22, 14); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.02;
  Object.assign(sol.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 70 }); cena.add(sol);
  cena.add(new THREE.HemisphereLight(0xcfe0ff, 0x3a2a20, 1.0));
  const recorte = new THREE.DirectionalLight(0xb8c8ff, 0.8); recorte.position.set(14, 8, -12); cena.add(recorte);
  camera.fov = 30; camera.updateProjectionMatrix();

  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), p3 = new THREE.Vector3(), s3 = new THREE.Vector3();
  const cai = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);
  return t => {
    cubos.forEach((q, i) => {
      const f = (t - q.ini) / 0.28;
      if (f <= 0) { m4.makeScale(0, 0, 0); inst.setMatrixAt(i, m4); return; }
      const e = cai(f); // cai de cima e assenta; nasce um pouco menor (a travessa da cerca só cresce no lugar)
      if (q.cresce) { const m = Math.max(0.001, f >= 1 ? 1 : 1 - Math.cos(f * Math.PI * 1.5) * Math.exp(-f * 4) * 0.98); p3.set(q.x, q.y - (1 - Math.min(1, m)) * 0.45, q.z); s3.setScalar(m); }
      else { p3.set(q.x, q.y + (1 - e) * 1.1, q.z); s3.setScalar(0.75 + 0.25 * e); }
      m4.compose(p3, q4, s3); inst.setMatrixAt(i, m4);
    });
    inst.instanceMatrix.needsUpdate = true;
    const a = 0.62 + t * 0.06, R = 39 - t * 0.5;
    camera.position.set(Math.sin(a) * R, 22 - t * 0.3, Math.cos(a) * R); camera.lookAt(-0.5, 4.6, -0.5);
  };
}
