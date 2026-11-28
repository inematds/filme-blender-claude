// Pintura a óleo: a cena 3D comum (moinho, trigal, morros, pôr do sol) passa por um filtro de pinceladas
// grossas e direcionais (Kuwahara + tinta arrastada no sentido das formas) e as cristas de tinta pegam luz rasante.
// Cena: tom poético de paisagem — a câmera caminha por uma trilha no trigal em direção ao moinho, as pás giram.
export const duracao = 6;
export function montar(THREE, { cena, camera, renderer, L, A }) {
  const rnd = (() => { let s = 23; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  renderer.toneMappingExposure = 1.05;
  cena.fog = new THREE.Fog(0xe9a27a, 40, 190);

  // ---------- céu de fim de tarde (cúpula com gradiente) ----------
  const cv = document.createElement('canvas'); cv.width = 4; cv.height = 1024; const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 1024);
  [[0, '#2747a0'], [0.22, '#3f67c4'], [0.36, '#7f82cf'], [0.42, '#d58aa8'], [0.46, '#ff8c52'], [0.49, '#ffb14a'], [0.5, '#ffd77a'], [0.53, '#c9774a'], [1, '#6a3a2a']].forEach(([o, c]) => gr.addColorStop(o, c));
  g.fillStyle = gr; g.fillRect(0, 0, 4, 1024);
  const ceuTex = new THREE.CanvasTexture(cv); ceuTex.colorSpace = THREE.SRGBColorSpace;
  const ceu = new THREE.Mesh(new THREE.SphereGeometry(180, 48, 32), new THREE.MeshBasicMaterial({ map: ceuTex, side: THREE.BackSide, fog: false }));
  cena.add(ceu);
  // sol baixo no horizonte, à esquerda
  const solDir = new THREE.Vector3(-0.3, 0.085, -1).normalize();
  const sol = new THREE.Mesh(new THREE.SphereGeometry(5.5, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.0, 0.86, 0.55).multiplyScalar(2.2), fog: false }));
  sol.position.copy(solDir).multiplyScalar(170); cena.add(sol);

  // nuvens: cachos de esferas, base laranja (luz do sol baixo) e topo lilás/creme
  const nuvemMat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
  const baixo = new THREE.Color(0xff7d3f), meio = new THREE.Color(0xf2a0b0), topo = new THREE.Color(0xfff1d6), sombra = new THREE.Color(0x8d74b8);
  const nuvem = (cx, cy, cz, larg, n) => {
    for (let i = 0; i < n; i++) {
      const r = 3 + rnd() * 5, geo = new THREE.SphereGeometry(r, 16, 12), p = geo.attributes.position, cs = [];
      const ox = cx + (rnd() - 0.5) * larg, oy = cy + rnd() * 5 - (Math.abs(ox - cx) / larg) * 4, oz = cz + (rnd() - 0.5) * 8;
      for (let k = 0; k < p.count; k++) {
        const y = p.getY(k) / r, x = p.getX(k) / r, c = new THREE.Color();
        const lado = Math.max(0, -x) * 0.5; // lado que olha o sol fica mais claro
        if (y < -0.2) c.copy(baixo).lerp(sombra, Math.max(0, x) * 0.6); else c.copy(meio).lerp(topo, Math.min(1, y * 0.9 + lado)).lerp(sombra, Math.max(0, x - 0.3) * 0.5);
        cs.push(c.r, c.g, c.b);
      }
      geo.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3));
      const m = new THREE.Mesh(geo, nuvemMat); m.position.set(ox, oy, oz); m.scale.y = 0.62; cena.add(m);
    }
  };
  nuvem(-60, 34, -120, 70, 22); nuvem(-25, 52, -125, 40, 12); nuvem(30, 40, -130, 60, 16); nuvem(75, 30, -110, 40, 10); nuvem(-95, 22, -100, 30, 8);

  // ---------- terreno ----------
  const lambert = (cor, extra = {}) => new THREE.MeshLambertMaterial({ color: cor, ...extra });
  // morros distantes azulados e verdes do meio
  const morro = (x, z, rx, ry, rz, cor) => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), lambert(cor)); m.scale.set(rx, ry, rz); m.position.set(x, -ry * 0.1, z); cena.add(m); };
  morro(-70, -150, 70, 16, 30, 0x6f6fa8); morro(10, -165, 80, 12, 30, 0x7a73ad); morro(80, -150, 60, 18, 30, 0x6a6aa0);
  morro(-45, -90, 45, 7, 25, 0x5f8a5a); morro(40, -95, 50, 6, 25, 0x6c9a58); morro(-5, -70, 35, 4, 20, 0x88a85a);
  // chão: trigal dourado perto, campo verde longe; trilha de terra por onde a câmera anda
  const trilhaX = z => -1.2 + (11 - z) * 0.3;
  const cg = new THREE.PlaneGeometry(260, 260, 160, 160); cg.rotateX(-Math.PI / 2);
  const cp = cg.attributes.position, ccs = [];
  for (let i = 0; i < cp.count; i++) {
    const x = cp.getX(i), z = cp.getZ(i);
    const y = Math.sin(x * 0.07) * Math.cos(z * 0.05) * 0.6 * Math.min(1, Math.abs(z - 4) / 20) + (z < -25 ? (-25 - z) * 0.04 : 0) + 1.6 * Math.exp(-((x - 9) ** 2 + (z + 16) ** 2) / 60);
    cp.setY(i, y);
    const c = new THREE.Color(z > -9 ? 0xb5822e : 0x7f9a4a); if (z < -9 && z > -14) c.lerp(new THREE.Color(0xa98a3a), 0.5);
    if (Math.abs(x - trilhaX(z)) < 0.7 && z > -8) c.set(0x9a6a40);
    ccs.push(c.r, c.g, c.b);
  }
  cg.setAttribute('color', new THREE.Float32BufferAttribute(ccs, 3)); cg.computeVertexNormals();
  const chao = new THREE.Mesh(cg, lambert(0xffffff, { vertexColors: true })); chao.receiveShadow = true; cena.add(chao);
  const alturaChao = (x, z) => Math.sin(x * 0.07) * Math.cos(z * 0.05) * 0.6 * Math.min(1, Math.abs(z - 4) / 20) + (z < -25 ? (-25 - z) * 0.04 : 0) + 1.6 * Math.exp(-((x - 9) ** 2 + (z + 16) ** 2) / 60);

  // ---------- moinho no morrinho à direita ----------
  const MX = 9, MZ = -16, MY = alturaChao(MX, MZ) - 0.2;
  const moinho = new THREE.Group(); moinho.position.set(MX, MY, MZ); moinho.rotation.y = -0.35; cena.add(moinho);
  const pedra = new THREE.MeshStandardMaterial({ color: 0xf0e4cc, roughness: 0.95, emissive: 0x4a3626, emissiveIntensity: 0.5 });
  const torre = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.7, 7, 32), pedra); torre.position.y = 3.5; moinho.add(torre);
  const telhado = new THREE.Mesh(new THREE.ConeGeometry(2.55, 2.4, 32), new THREE.MeshStandardMaterial({ color: 0xb4482a, roughness: 0.8 })); telhado.position.y = 8.2; moinho.add(telhado);
  const madeira = new THREE.MeshStandardMaterial({ color: 0x7a4a26, roughness: 0.85 });
  const porta = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.9, 0.3), madeira); porta.position.set(0, 0.95, 2.55); moinho.add(porta);
  const alpendre = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.15, 0.8), telhado.material); alpendre.position.set(0, 2.1, 2.7); alpendre.rotation.x = 0.35; moinho.add(alpendre);
  const janela = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.7, 0.2), new THREE.MeshStandardMaterial({ color: 0x5a3a22 })); janela.position.set(0, 5.0, 2.27); janela.rotation.x = -0.09; moinho.add(janela);
  const eixo = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.4, 12), madeira); eixo.rotation.x = Math.PI / 2; eixo.position.set(0, 7.4, 2.3); moinho.add(eixo);
  const pas = new THREE.Group(); pas.position.set(0, 7.4, 3.0); moinho.add(pas);
  const lona = new THREE.MeshStandardMaterial({ color: 0xf3e6c8, roughness: 0.9, side: THREE.DoubleSide, emissive: 0x6a4a30, emissiveIntensity: 0.6 });
  for (let k = 0; k < 4; k++) {
    const braco = new THREE.Group(); braco.rotation.z = k * Math.PI / 2; pas.add(braco);
    const vara = new THREE.Mesh(new THREE.BoxGeometry(0.16, 6.2, 0.14), madeira); vara.position.y = 3.2; braco.add(vara);
    const vela = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 4.8), lona); vela.position.set(0.75, 3.7, 0.02); braco.add(vela);
    for (let j = 0; j < 7; j++) { const r = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.07, 0.08), madeira); r.position.set(0.72, 1.3 + j * 0.8, 0.07); braco.add(r); }
    const borda = new THREE.Mesh(new THREE.BoxGeometry(0.07, 4.9, 0.08), madeira); borda.position.set(1.42, 3.7, 0.07); braco.add(borda);
  }
  moinho.traverse(o => { if (o.isMesh) o.castShadow = true; });
  // flores lilás na base
  const flor = lambert(0xa77ad6);
  for (let i = 0; i < 40; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.28 + rnd() * 0.2, 8, 6), flor); const a = 0.2 + rnd() * 1.6, r = 3 + rnd() * 1.5; const x = MX + Math.cos(a) * r, z = MZ + Math.sin(a) * r; f.position.set(x, alturaChao(x, z) + 0.15, z); cena.add(f); }

  // ---------- árvores, ciprestes, cerca ----------
  const folha = lambert(0x3f6b34), folhaClara = lambert(0x5f8c3c), tronco = lambert(0x5a3b22);
  const arvore = (x, z, s) => { const y0 = alturaChao(x, z); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.2 * s, 0.3 * s, 2 * s, 8), tronco); tr.position.set(x, y0 + s, z); cena.add(tr);
    for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry((1.1 + rnd() * 0.6) * s, 14, 10), rnd() < 0.5 ? folha : folhaClara); b.position.set(x + (rnd() - 0.5) * 1.8 * s, y0 + (2.4 + rnd() * 1.4) * s, z + (rnd() - 0.5) * 1.4 * s); b.castShadow = true; cena.add(b); } };
  const cipreste = (x, z, s) => { const c = new THREE.Mesh(new THREE.ConeGeometry(0.7 * s, 5 * s, 12), folha); c.position.set(x, alturaChao(x, z) + 2.5 * s, z); cena.add(c); };
  arvore(15, -19, 1.3); arvore(18.5, -14, 1.1); arvore(3, -24, 0.9); arvore(-1, -26, 0.8);
  [[-14, -34], [-12.5, -36], [-17, -38], [-9, -40]].forEach(([x, z]) => cipreste(x, z, 1.1));
  arvore(-22, -40, 1.2); arvore(-30, -45, 1.4); arvore(-6, -46, 0.9);
  const cerca = lambert(0x6e4a2c);
  for (let x = -3; x <= 6; x += 1.5) { const z = -11 + x * 0.12; const y0 = alturaChao(x, z); const p = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.3, 0.15), cerca); p.position.set(x, y0 + 0.6, z); cena.add(p); }
  [0.5, 0.95].forEach(h => { const r = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.09, 0.09), cerca); r.position.set(1.5, alturaChao(1.5, -10.8) + h, -10.82); r.rotation.y = -0.12; cena.add(r); });

  // ---------- trigal (espigas instanciadas, balançam com o vento) ----------
  const espigaGeo = new THREE.SphereGeometry(0.055, 6, 5); espigaGeo.scale(1.35, 6.0, 1.35); espigaGeo.translate(0, 0.32, 0);
  const caule = new THREE.CylinderGeometry(0.018, 0.022, 1.0, 4); caule.translate(0, -0.5, 0);
  const trigoMat = new THREE.MeshStandardMaterial({ color: 0xe8b23e, roughness: 0.75 });
  const N = 11000, espigas = new THREE.InstancedMesh(espigaGeo, trigoMat, N), caules = new THREE.InstancedMesh(caule, new THREE.MeshStandardMaterial({ color: 0xc7943a, roughness: 0.9 }), N);
  const base = [];
  for (let i = 0; base.length < N && i < N * 4; i++) {
    const z = -9 + rnd() * 21, x = -16 + rnd() * 34;
    if (Math.abs(x - trilhaX(z)) < 1.7 && z > -8) continue;
    base.push({ x, z, y: alturaChao(x, z) + 0.95 + rnd() * 0.35, ry: rnd() * 6.28, inc: 0.15 + rnd() * 0.2, f: rnd() * 6.28 });
  }
  espigas.count = caules.count = base.length; cena.add(espigas, caules);
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), um = new THREE.Vector3(1, 1, 1);

  // pássaros
  const aves = [0, 1, 2, 3, 4].map(k => { const a = new THREE.Group(); const m = lambert(0x3a2a36, { fog: false });
    const asa1 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.3), m), asa2 = asa1.clone(); asa1.position.x = -0.55; asa2.position.x = 0.55; a.add(asa1, asa2); cena.add(a); return { a, asa1, asa2, k }; });

  // luz: sol baixo e quente vindo de trás à esquerda + céu
  const luzSol = new THREE.DirectionalLight(0xffb070, 2.6); luzSol.position.copy(solDir).multiplyScalar(60).add(new THREE.Vector3(0, 18, 0));
  luzSol.castShadow = true; luzSol.shadow.mapSize.set(2048, 2048); Object.assign(luzSol.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, near: 1, far: 140 }); cena.add(luzSol);
  const frente = new THREE.DirectionalLight(0xffd2a0, 2.0); frente.position.set(4, 10, 12); cena.add(frente);
  cena.add(new THREE.HemisphereLight(0x9bb0ff, 0x7a4a22, 1.0));
  camera.fov = 42; camera.far = 400; camera.updateProjectionMatrix();

  // ---------- filtro de pintura (pós-processamento) ----------
  const opt = { type: THREE.HalfFloatType, depthBuffer: true };
  const rtCena = new THREE.WebGLRenderTarget(L, A, opt), rtK = new THREE.WebGLRenderTarget(L, A, { type: THREE.HalfFloatType, depthBuffer: false });
  const camOrto = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), cenaQ = new THREE.Scene(); cenaQ.add(quad);
  const vert = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  // 1) Kuwahara: em cada pixel escolhe o quadrante de menor variação → manchas chapadas de tinta
  const kuwa = new THREE.ShaderMaterial({ uniforms: { tS: { value: rtCena.texture }, res: { value: new THREE.Vector2(L, A) } }, vertexShader: vert, toneMapped: false, fragmentShader: `
    uniform sampler2D tS; uniform vec2 res; varying vec2 vUv;
    void main(){
      vec3 m[4]; vec3 s[4];
      for (int k = 0; k < 4; k++) { m[k] = vec3(0.0); s[k] = vec3(0.0); }
      for (int j = 0; j <= 7; j++) for (int i = 0; i <= 7; i++) {
        vec3 c;
        c = texture2D(tS, vUv + vec2(-i, -j) / res).rgb; m[0] += c; s[0] += c * c;
        c = texture2D(tS, vUv + vec2( i, -j) / res).rgb; m[1] += c; s[1] += c * c;
        c = texture2D(tS, vUv + vec2( i,  j) / res).rgb; m[2] += c; s[2] += c * c;
        c = texture2D(tS, vUv + vec2(-i,  j) / res).rgb; m[3] += c; s[3] += c * c;
      }
      float n = 64.0, melhor = 1e9; vec3 cor = vec3(0.0);
      for (int k = 0; k < 4; k++) { vec3 mm = m[k] / n; vec3 vv = abs(s[k] / n - mm * mm); float var = vv.r + vv.g + vv.b; if (var < melhor) { melhor = var; cor = mm; } }
      gl_FragColor = vec4(cor, 1.0);
    }` });
  // 2) pinceladas: a tinta é arrastada no sentido das formas (perpendicular ao gradiente), vira relevo e pega luz rasante
  const tinta = new THREE.ShaderMaterial({ uniforms: { tK: { value: rtK.texture }, res: { value: new THREE.Vector2(L, A) } }, vertexShader: vert, fragmentShader: `
    uniform sampler2D tK; uniform vec2 res; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    vec3 K(vec2 px){ return texture2D(tK, px / res).rgb; }
    float lum(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
    vec2 direcao(vec2 px){
      float gx = lum(K(px + vec2(4, 0))) - lum(K(px - vec2(4, 0)));
      float gy = lum(K(px + vec2(0, 4))) - lum(K(px - vec2(0, 4)));
      vec2 gr = vec2(gx, gy); float m = length(gr);
      vec2 borda = vec2(-gr.y, gr.x) / (m + 1e-5);
      vec2 livre = normalize(vec2(1.0, 0.35 * sin(px.y * 0.045 + px.x * 0.01) + 0.2 * sin(px.x * 0.017)));
      float w = smoothstep(0.015, 0.08, m);
      return normalize(borda * w + livre * (1.0 - w) + 1e-4);
    }
    // pincelada = ruído comum integrado ao longo de d (LIC): vira faixas no sentido da forma, sem anéis
    float relevo(vec2 p, vec2 d){
      float h = 0.0;
      for (int i = -7; i <= 7; i++) { vec2 q = p + d * float(i) * 2.4; h += ruido(q / 5.0) + 0.4 * ruido(q / 2.2); }
      return smoothstep(0.32, 0.68, h / (15.0 * 1.4));
    }
    void main(){
      vec2 px = vUv * res;
      vec2 d = direcao(px), pp = vec2(-d.y, d.x);
      // cada pincelada carrega a cor de um ponto vizinho: a tinta se quebra em faixas
      float faixa = 0.0;
      for (int i = -6; i <= 6; i++) faixa += ruido((px + d * float(i) * 3.0) / 7.0);
      faixa = faixa / 13.0;
      vec2 desvio = pp * (faixa - 0.5) * 16.0;
      vec3 c = vec3(0.0);
      for (int i = -6; i <= 6; i++) c += K(px + desvio + d * float(i) * 2.4);
      c /= 13.0;
      // relevo das cristas de tinta e normal
      float h0 = relevo(px, d), hx = relevo(px + vec2(1.5, 0.0), d), hy = relevo(px + vec2(0.0, 1.5), d);
      vec3 n = normalize(vec3((h0 - hx) * 3.0, (h0 - hy) * 3.0, 1.0));
      vec3 Ld = normalize(vec3(-0.75, 0.6, 0.38));            // luz rasante do alto à esquerda
      float dif = dot(n, Ld);
      float esp = pow(max(dot(reflect(-Ld, n), vec3(0.0, 0.0, 1.0)), 0.0), 10.0);
      float l = lum(c);
      c = mix(vec3(l), c, 1.28);                                // tinta mais saturada
      c *= 0.8 + 0.4 * dif + 0.12 * (h0 - 0.5);
      c += vec3(1.0, 0.95, 0.85) * esp * (0.25 + 0.5 * l);
      // trama da tela, bem leve
      c *= 0.97 + 0.03 * (sin(px.x * 1.9) * sin(px.y * 1.9));
      gl_FragColor = vec4(max(c, 0.0), 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  window.posRender = () => {
    renderer.setRenderTarget(rtCena); renderer.render(cena, camera);
    quad.material = kuwa; renderer.setRenderTarget(rtK); renderer.render(cenaQ, camOrto);
    quad.material = tinta; renderer.setRenderTarget(null); renderer.render(cenaQ, camOrto);
  };

  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  return t => {
    // caminhada pela trilha: avança, sobe e desce de leve a cada passo, olha para o moinho
    const z = 12.5 - t * 1.05;
    const x = trilhaX(z) + 0.1;
    camera.position.set(x, alturaChao(x, z) + 1.65 + Math.sin(t * Math.PI * 2 * 0.9) * 0.025, z);
    camera.lookAt(1.8 + t * 0.35, 5.1 + t * 0.12, -16);
    pas.rotation.z = -t * 0.7;
    base.forEach((b, i) => {
      const vento = Math.sin(t * 1.8 + b.x * 0.35 + b.z * 0.2) * 0.12 + Math.sin(t * 3.1 + b.f) * 0.04;
      e.set(vento * 0.4, b.ry, b.inc * Math.cos(b.ry) + vento); q.setFromEuler(e);
      mtx.compose(v.set(b.x, b.y, b.z), q, um); espigas.setMatrixAt(i, mtx); caules.setMatrixAt(i, mtx);
    });
    espigas.instanceMatrix.needsUpdate = caules.instanceMatrix.needsUpdate = true;
    aves.forEach(({ a, asa1, asa2, k }) => {
      a.position.set(-12 + k * 3.2 + t * 1.4 + Math.sin(k * 2.1) * 2, 22 + Math.sin(k * 1.3) * 3 + Math.sin(t + k) * 0.3, -60 - k * 2);
      const bate = Math.sin(t * 7 + k * 1.7) * 0.45; asa1.rotation.z = bate; asa2.rotation.z = -bate;
      a.lookAt(camera.position);
    });
  };
}
