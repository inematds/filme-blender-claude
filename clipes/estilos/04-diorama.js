// Diorama minúsculo: um mundo inteiro sobre um bloco flutuante — casas arredondadas, van de brinquedo,
// árvores de pirulito; tinta fosca, poucas cores. Câmera de cima com foco raso (tilt-shift) seguindo a van.
// Cena: a van faz a entrega pela estrada que serpenteia entre as casinhas (jornada / etapas num mapa).
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
export const duracao = 6;
export function montar(THREE, { cena, camera, renderer, L, A }) {
  const rnd = (() => { let s = 41; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  cena.background = new THREE.Color(0xf3f3f6);
  renderer.toneMappingExposure = 1.0;
  const hash = (x, y, z) => { const v = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return v - Math.floor(v); };

  // relevo fino de "feltro" para grama e terra (tinta fosca, sem brilho)
  const cvR = document.createElement('canvas'); cvR.width = cvR.height = 256; const gr = cvR.getContext('2d');
  gr.fillStyle = '#808080'; gr.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6000; i++) { const v = 60 + rnd() * 140; gr.fillStyle = `rgb(${v},${v},${v})`; gr.fillRect(rnd() * 256, rnd() * 256, 1.5, 1.5); }
  const relevo = new THREE.CanvasTexture(cvR); relevo.wrapS = relevo.wrapT = THREE.RepeatWrapping; relevo.repeat.set(6, 6);
  const tinta = (cor, extra = {}) => new THREE.MeshStandardMaterial({ color: cor, roughness: 0.95, metalness: 0, ...extra });
  const grama = tinta(0x7cbf45, { bumpMap: relevo, bumpScale: 1.2 });
  const terra = tinta(0x8a5634, { bumpMap: relevo, bumpScale: 2.5 });
  const pedraM = tinta(0x9a9a9c), creme = tinta(0xf1e6d2), branco = tinta(0xf7f3ea), escuro = tinta(0x34384a);
  const add = (m, sombra = true) => { m.castShadow = sombra; m.receiveShadow = true; cena.add(m); return m; };

  // ---------- o bloco flutuante ----------
  const R = 5.2;
  add(new THREE.Mesh(new THREE.CylinderGeometry(R, R, 0.36, 96), grama)).position.y = -0.18;
  const borda = add(new THREE.Mesh(new THREE.TorusGeometry(R - 0.02, 0.2, 16, 96), grama)); borda.rotation.x = Math.PI / 2; borda.position.y = -0.2;
  // torrão de terra: perfil torneado, a parte de cima quase vertical (aparece por baixo da grama)
  const perfil = [[0.001, -2.9], [1.6, -2.7], [3.2, -2.15], [4.4, -1.45], [5.0, -0.65], [5.15, 0]].map(([r, y]) => new THREE.Vector2(r, y));
  const tg = new THREE.LatheGeometry(perfil, 72); const tp = tg.attributes.position;
  for (let i = 0; i < tp.count; i++) { // desloca pela posição: vértices repetidos andam juntos
    const x = tp.getX(i), y = tp.getY(i), z = tp.getZ(i); const a = Math.atan2(z, x);
    const k = 1 + (hash(Math.round(Math.cos(a) * 40), Math.round(y * 10), Math.round(Math.sin(a) * 40)) - 0.5) * 0.1 * (y < -0.1 ? 1 : 0);
    tp.setXYZ(i, x * k, y, z * k);
  }
  tg.computeVertexNormals();
  const torrao = add(new THREE.Mesh(tg, terra)); torrao.position.y = -0.34;
  for (let i = 0; i < 26; i++) { // pedras encravadas na terra
    const h = rnd(), a = rnd() * Math.PI * 2, y = -0.6 - h * 1.15, r = (y > -0.99 ? 5.1 - (-0.34 - y) * 0.25 : 5.0 - (-0.99 - y) * 0.75) - 0.08;
    const p = add(new THREE.Mesh(new THREE.SphereGeometry(0.16 + rnd() * 0.14, 14, 10), pedraM)); p.position.set(Math.cos(a) * r, y, Math.sin(a) * r); p.scale.set(1.2, 0.8, 1);
  }

  // ---------- a estrada ----------
  const curva = new THREE.CatmullRomCurve3([
    [3.4, 0.6], [2.5, 2.6], [0.2, 3.4], [-2.2, 2.5], [-1.5, 0.5], [-3.1, -1.4], [-1.4, -3.3], [1.3, -3.1], [2.1, -1.2],
  ].map(([x, z]) => new THREE.Vector3(x, 0, z)), true, 'centripetal');
  const N = 500, amostras = curva.getSpacedPoints(N);
  const lado = i => { const t = curva.getTangentAt(i / N); return new THREE.Vector3(-t.z, 0, t.x).normalize(); };
  const fita = (larg, y, mat, desloc = 0) => {
    const pos = [], idx = [];
    for (let i = 0; i <= N; i++) { const p = amostras[i % N], n = lado(i % N); [-1, 1].forEach(s => pos.push(p.x + n.x * (desloc + s * larg / 2), y, p.z + n.z * (desloc + s * larg / 2))); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return add(new THREE.Mesh(g, mat), false);
  };
  fita(0.9, 0.02, tinta(0x55585f));
  [-1, 1].forEach(s => { // meio-fio arredondado
    const pts = amostras.map((p, i) => p.clone().addScaledVector(lado(i), s * 0.5).setY(0.03));
    add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), N, 0.07, 8, true), tinta(0xd9d6cf)));
  });
  const nTr = 44, traco = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.01, 0.05), branco, nTr); const o3 = new THREE.Object3D();
  for (let i = 0; i < nTr; i++) { const u = i / nTr, p = curva.getPointAt(u), t = curva.getTangentAt(u); o3.position.set(p.x, 0.026, p.z); o3.rotation.set(0, Math.atan2(-t.z, t.x), 0); o3.updateMatrix(); traco.setMatrixAt(i, o3.matrix); }
  traco.receiveShadow = true; cena.add(traco);
  const longeEstrada = (x, z) => { let m = 1e9; for (const p of amostras) m = Math.min(m, Math.hypot(p.x - x, p.z - z)); return m; };

  // ---------- casas arredondadas ----------
  const telhados = [0xe25a4e, 0x4f8fd6, 0xf2b53a, 0x9b6fd0, 0xf08a3c];
  const ocupados = [];
  const livre = (x, z, r) => ocupados.every(([a, b, q]) => Math.hypot(a - x, b - z) > r + q);
  function casa(x, z, cor) {
    const g = new THREE.Group();
    const parede = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.64, 0.9, 40), creme); parede.position.y = 0.45;
    const tel = new THREE.Mesh(new THREE.SphereGeometry(0.76, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), tinta(cor)); tel.scale.y = 0.62; tel.position.y = 0.86;
    const beiral = new THREE.Mesh(new THREE.TorusGeometry(0.74, 0.07, 10, 40), tinta(cor)); beiral.rotation.x = Math.PI / 2; beiral.position.y = 0.87;
    const chamine = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.42, 0.2, 2, 0.04), tinta(0xe9a58f)); chamine.position.set(-0.26, 1.22, -0.15);
    const porta = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.42, 0.08, 3, 0.1), tinta(cor)); porta.position.set(0, 0.24, 0.62);
    g.add(parede, tel, beiral, chamine, porta);
    [-0.36, 0.36].forEach(dx => {
      const a = Math.asin(dx / 0.64), jan = new THREE.Group();
      const aro = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.03, 8, 20), branco), vidro = new THREE.Mesh(new THREE.CircleGeometry(0.11, 20), escuro);
      const cruz1 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.025, 0.02), branco), cruz2 = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.2, 0.02), branco); jan.add(aro, vidro, cruz1, cruz2); jan.position.set(Math.sin(a) * 0.625, 0.52, Math.cos(a) * 0.625); jan.rotation.y = a; g.add(jan);
    });
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    // a porta olha para a estrada
    let best = null, md = 1e9; for (const p of amostras) { const d = Math.hypot(p.x - x, p.z - z); if (d < md) { md = d; best = p; } }
    g.position.set(x, 0, z); g.rotation.y = Math.atan2(best.x - x, best.z - z); cena.add(g); ocupados.push([x, z, 0.95]);
    // caminho de pedrinhas até a estrada
    for (let k = 1; k <= 3; k++) { const f = 0.68 + k * 0.24; const px = x + Math.sin(g.rotation.y) * f, pz = z + Math.cos(g.rotation.y) * f; if (longeEstrada(px, pz) > 0.58) { const d = add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 16), tinta(0xe8dcc0))); d.position.set(px, 0.015, pz); } }
  }
  let ci = 0;
  [[-3.6, 0.6], [1.0, 1.1], [3.7, -2.0], [-0.4, -1.5], [-3.6, 2.9], [0.6, -4.4], [3.9, 2.4], [-3.3, -3.0], [1.6, 4.3], [-1.5, 4.2], [4.4, 0.2], [-4.4, -1.2], [2.9, -3.8], [-0.4, 1.4], [0.2, -0.2]].forEach(([x, z]) => {
    if (Math.hypot(x, z) < R - 0.9 && longeEstrada(x, z) > 1.08 && livre(x, z, 0.95)) casa(x, z, telhados[ci++ % telhados.length]);
  });
  // árvores de pirulito, arbustos, postes e florzinhas
  const tronco = tinta(0x8c5a36), copa = [tinta(0x8cc63f), tinta(0x6fb33a)];
  for (let i = 0; i < 120; i++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * (R - 0.55), x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (longeEstrada(x, z) < 0.95 || !livre(x, z, 0.45)) continue;
    const g = new THREE.Group(), h = 0.6 + rnd() * 0.5, rc = 0.4 + rnd() * 0.18;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, h, 10), tronco); tr.position.y = h / 2;
    const c1 = new THREE.Mesh(new THREE.SphereGeometry(rc, 28, 20), copa[i % 2]); c1.position.y = h + rc * 0.75;
    g.add(tr, c1);
    if (rnd() < 0.5) { const c2 = new THREE.Mesh(new THREE.SphereGeometry(rc * 0.6, 24, 16), copa[(i + 1) % 2]); c2.position.set(rc * 0.75, h + rc * 0.2, 0); g.add(c2); }
    g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); g.position.set(x, 0, z); g.rotation.y = rnd() * 6; cena.add(g);
    ocupados.push([x, z, 0.45]); if (ocupados.length > ci + 10) break;
  }
  const arbusto = tinta(0x5ea83a);
  for (let i = 0; i < 70; i++) {
    const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * (R - 0.4), x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (longeEstrada(x, z) < 0.75 || !livre(x, z, 0.12)) continue;
    const b = add(new THREE.Mesh(new THREE.SphereGeometry(0.14 + rnd() * 0.1, 16, 12), arbusto)); b.position.set(x, 0.06, z); b.scale.y = 0.8;
  }
  const nFl = 140, flor = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), branco, nFl); let fi = 0;
  while (fi < nFl) { const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * (R - 0.3), x = Math.cos(a) * r, z = Math.sin(a) * r; if (longeEstrada(x, z) < 0.6) continue; o3.position.set(x, 0.03, z); o3.rotation.set(0, 0, 0); o3.updateMatrix(); flor.setMatrixAt(fi++, o3.matrix); }
  cena.add(flor);
  for (let i = 0; i < 6; i++) { // postes ao lado da estrada
    const u = (i + 0.3) / 6, p = curva.getPointAt(u), n = lado(Math.round(u * N) % N), q = p.clone().addScaledVector(n, 0.68);
    if (!livre(q.x, q.z, 0.15) || Math.hypot(q.x, q.z) > R - 0.4) continue;
    const g = new THREE.Group();
    const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.045, 0.9, 10), escuro); haste.position.y = 0.45;
    const globo = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), tinta(0xfff6dc, { emissive: 0xffe9b0, emissiveIntensity: 0.6 })); globo.position.y = 0.95;
    g.add(haste, globo); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.position.copy(q); cena.add(g);
  }

  // ---------- a van de brinquedo ----------
  const van = new THREE.Group();
  const azul = tinta(0x4fb3b5), creme2 = tinta(0xf4eedf);
  const baixo = new THREE.Mesh(new RoundedBoxGeometry(1.0, 0.3, 0.52, 4, 0.1), azul); baixo.position.y = 0.3;
  const cima = new THREE.Mesh(new RoundedBoxGeometry(0.94, 0.3, 0.5, 4, 0.12), creme2); cima.position.y = 0.55;
  van.add(baixo, cima);
  const vid = tinta(0x2b3f5c, { roughness: 0.4 });
  [-0.25, 0.0, 0.25].forEach(x => [-1, 1].forEach(s => { const w = new THREE.Mesh(new RoundedBoxGeometry(0.2, 0.14, 0.02, 2, 0.008), vid); w.position.set(x - 0.03, 0.57, s * 0.252); van.add(w); }));
  const pb = new THREE.Mesh(new RoundedBoxGeometry(0.02, 0.15, 0.4, 2, 0.008), vid); pb.position.set(0.474, 0.57, 0); van.add(pb);
  [-1, 1].forEach(s => { const f = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), tinta(0xfffbe8, { emissive: 0xfff3c0, emissiveIntensity: 0.8 })); f.position.set(0.5, 0.3, s * 0.17); van.add(f); });
  const RODA = 0.12, rodas = [];
  [-0.32, 0.32].forEach(x => [-1, 1].forEach(s => {
    const r = new THREE.Mesh(new THREE.CylinderGeometry(RODA, RODA, 0.09, 20), escuro); r.rotation.x = Math.PI / 2; r.position.set(x, 0.02 + RODA, s * 0.23);
    const cubo = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.095, 12), branco); r.add(cubo); van.add(r); rodas.push(r);
  }));
  van.traverse(o => { if (o.isMesh) o.castShadow = true; }); cena.add(van);

  // luz: sol suave + céu claro
  const sol = new THREE.DirectionalLight(0xfff4e2, 2.3); sol.position.set(5, 10, 3); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 }); sol.shadow.radius = 4; sol.shadow.bias = -0.0005; cena.add(sol);
  cena.add(new THREE.HemisphereLight(0xffffff, 0x8aa070, 1.1));

  // ---------- tilt-shift: a cena vai para uma textura e um quadro de tela borra em cima e embaixo ----------
  const rt = new THREE.WebGLRenderTarget(L, A, { type: THREE.HalfFloatType, samples: 4 });
  const quadroMat = new THREE.ShaderMaterial({
    uniforms: { tDiffuse: { value: rt.texture }, foco: { value: 0.5 }, px: { value: new THREE.Vector2(1 / L, 1 / A) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse; uniform float foco; uniform vec2 px; varying vec2 vUv;
      void main(){
        float d = abs(vUv.y - foco);
        float r = smoothstep(0.07, 0.42, d) * 11.0;
        vec3 c = vec3(0.0); float w = 0.0;
        for (int i = 0; i < 40; i++) {
          float fi = float(i); float rr = sqrt((fi + 0.5) / 40.0) * r; float a = fi * 2.39996;
          vec3 s = texture2D(tDiffuse, vUv + vec2(cos(a), sin(a)) * rr * px).rgb; c += s; w += 1.0;
        }
        gl_FragColor = vec4(c / w, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    depthTest: false, depthWrite: false,
  });
  const telaCena = new THREE.Scene(); const telaCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  telaCena.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), quadroMat));
  window.posRender = () => { renderer.setRenderTarget(rt); renderer.render(cena, camera); renderer.setRenderTarget(null); renderer.render(telaCena, telaCam); };

  const v = new THREE.Vector3(), alvo = new THREE.Vector3();
  const U0 = 0.04, VOLTA = 0.5; // a van anda meia volta em 6 s
  return t => {
    const u = (U0 + VOLTA * t / 6) % 1;
    const p = curva.getPointAt(u), tg = curva.getTangentAt(u);
    van.position.set(p.x, 0, p.z); van.rotation.y = Math.atan2(-tg.z, tg.x);
    rodas.forEach(r => { r.rotation.y = -t * 10; });
    van.position.y = Math.abs(Math.sin(t * 14)) * 0.006; // sacolejo mínimo (rodas continuam no chão)
    // câmera de cima, seguindo a van (atrasada 0,4 s, sem estado entre quadros)
    const ua = (U0 + VOLTA * Math.max(0, t - 0.4) / 6) % 1, pa = curva.getPointAt(ua);
    alvo.set(pa.x * 0.35, -0.5, pa.z * 0.35);
    const az = 0.5 + t * 0.07, dist = 14.2 - t * 0.35;
    camera.position.set(alvo.x + Math.sin(az) * dist * 0.87, alvo.y + dist * 0.5, alvo.z + Math.cos(az) * dist * 0.87); camera.lookAt(alvo);
    camera.updateMatrixWorld();
    v.set(p.x, 0.3, p.z).project(camera); quadroMat.uniforms.foco.value = v.y * 0.5 + 0.5;
  };
}
