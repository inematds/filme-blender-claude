// Pista de bolinhas: trilhos de madeira (nogueira e bordo envernizados), pinos e portinholas de latão,
// bolinha de vidro com espiral colorida. Luz de comercial de produto: recorte forte atrás, fundo escuro desfocado.
// Câmera de lente longa acompanha a bolinha e o foco corre junto. Movimento por física: a bolinha rola apoiada
// nos dois trilhos (energia + atrito de rolamento, integrada antes do primeiro quadro), empurra três portinholas
// (cada uma acende a lâmpada da sua etapa) e para encostada na fila de bolinhas no fim da pista.
export const duracao = 6;

// ---------- geometria da pista e física (puras: sem three.js, testáveis no node) ----------
export const P = { r: 0.25, rr: 0.05, meia: 0.15, g: 57, atrito: 0.4, arrasto: 0.06, rampa: 0.4 };
P.hc = Math.sqrt((P.r + P.rr) ** 2 - P.meia ** 2); // altura do centro da bola acima da linha dos centros dos trilhos

export function pista() {
  const pts = [];
  const reta = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.01); for (let i = pts.length ? 1 : 0; i <= n; i++) { const u = i / n; pts.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]); } };
  const arco = (cx, cz, R, a0, a1, y0, y1) => { const n = Math.ceil(Math.abs(a1 - a0) * R / 0.01); for (let i = 1; i <= n; i++) { const u = i / n, a = a0 + (a1 - a0) * u; pts.push([cx + Math.cos(a) * R, y0 + (y1 - y0) * u, cz + Math.sin(a) * R]); } };
  const R = 0.7;
  reta([-2.6, 2.05, -2.8], [2.5, 1.6, -2.8]);              // 1ª reta (fundo, mais alta)
  arco(2.5, -2.1, R, -Math.PI / 2, Math.PI / 2, 1.6, 1.5);  // curva da direita
  reta([2.5, 1.5, -1.4], [-2.5, 1.05, -1.4]);               // 2ª reta
  arco(-2.5, -0.7, R, -Math.PI / 2, -3 * Math.PI / 2, 1.05, 0.95); // curva da esquerda
  reta([-2.5, 0.95, 0], [1.9, 0.58, 0]);                     // 3ª reta (frente, mais baixa)
  reta([1.9, 0.58, 0], [3.2, 0.58 + P.rampa, 0]);           // rampa de freio
  reta([3.2, 0.58 + P.rampa, 0], [5.6, 0.58 + P.rampa, 0]); // bolso plano com a fila
  const s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
  return { pts, s, total: s[s.length - 1] };
}
export function amostra(pi, sq) { // ponto e tangente na abscissa sq
  const { pts, s } = pi; let lo = 0, hi = s.length - 1; sq = Math.max(0, Math.min(s[hi], sq));
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (s[m] <= sq) lo = m; else hi = m; }
  const u = (sq - s[lo]) / ((s[hi] - s[lo]) || 1), a = pts[lo], b = pts[hi];
  const p = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  const d = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1;
  return { p, tg: [(b[0] - a[0]) / d, (b[1] - a[1]) / d, (b[2] - a[2]) / d] };
}
export const PORTAS = [2.6, 9.9, 16.2];   // abscissas das portinholas (uma em cada reta)
export const SOLTA = 0.35, S0 = 0.3;      // a trava solta a bolinha em t = 0.35 s
export function simular(pi) {
  const dt = 1 / 600, N = Math.round(6 * 600) + 1, fila = 3;
  const sParada = pi.total - 0.12 - P.r - fila * 2 * P.r;  // encosta na última da fila
  const S = new Float32Array(N), V = new Float32Array(N), ANG = PORTAS.map(() => new Float32Array(N));
  let s = S0, v = 0; const th = PORTAS.map(() => 0), w = PORTAS.map(() => 0);
  const Lf = 0.42, hh = 0.5, meiaEsp = 0.025;
  // menor ângulo da portinhola que não atravessa a bola (bola a "a" da dobradiça, ao longo da pista)
  const thMin = a => { if (a < -0.6 || a > 0.6) return 0; for (let k = 0; k <= 160; k++) { const t = k / 160 * 1.6; const tx = Lf * Math.sin(t), ty = hh - Lf * Math.cos(t);
      // distância do centro da bola (a, 0) ao segmento dobradiça (0, hh) → ponta (tx, ty)
      const ux = tx, uy = ty - hh, l2 = ux * ux + uy * uy, q = Math.max(0, Math.min(1, ((a) * ux + (0 - hh) * uy) / l2));
      const dx = a - ux * q, dy = -hh - uy * q; if (Math.hypot(dx, dy) >= P.r + meiaEsp) return t; } return 1.6; };
  for (let i = 0; i < N; i++) {
    const t = i * dt;
    S[i] = s; V[i] = v; PORTAS.forEach((sp, k) => { ANG[k][i] = th[k]; });
    if (t < SOLTA) continue;
    const a0 = amostra(pi, s), a1 = amostra(pi, s + 0.02);
    const incl = (a1.p[1] - a0.p[1]) / 0.02;              // dy/ds
    let acc = -(5 / 7) * P.g * incl - P.atrito * Math.sign(v) - P.arrasto * v * Math.abs(v);
    PORTAS.forEach((sp, k) => {
      const m = thMin(s - sp);
      if (m > th[k]) { if (m > 0.02) acc -= 0.9; w[k] = Math.min(4, (m - th[k]) / dt); th[k] = m; }
      else { w[k] += (-9.0 * Math.sin(th[k]) - 1.6 * w[k]) * dt; th[k] = Math.min(1.45, th[k] + w[k] * dt); if (th[k] < m) { th[k] = m; w[k] = Math.max(0, w[k]); } }
    });
    const vn = v + acc * dt;
    v = (Math.abs(v) < 0.05 && Math.abs(incl) < 0.02) ? 0 : (Math.sign(vn) !== Math.sign(v) && Math.abs(incl) < 0.02 ? 0 : vn); // atrito para a bola no plano
    s += v * dt;
    if (s >= sParada && v > 0) { s = sParada; v = -0.25 * v; }  // bate na fila e volta um pouco
  }
  return { S, V, ANG, dt, sParada, fila };
}

export function montar(THREE, { cena, camera, renderer, L, A }) {
  const rnd = (() => { let s = 5; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const pi = pista(), sim = simular(pi);
  const ip = t => Math.min(sim.S.length - 1, Math.max(0, Math.round(t / sim.dt)));
  const V3 = a => new THREE.Vector3(a[0], a[1], a[2]);
  const UP = new THREE.Vector3(0, 1, 0);
  const centro = sq => { const a = amostra(pi, sq); return V3(a.p).add(new THREE.Vector3(0, P.hc, 0)); };

  // ambiente de estúdio (caixas de luz) só para reflexos do verniz, do latão e do vidro
  const pm = new THREE.PMREMGenerator(renderer), est = new THREE.Scene();
  const caixa = (x, y, z, w, h, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 0.85, 0.65).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); est.add(m); };
  caixa(0, 6, -8, 10, 3, 3); caixa(-8, 4, 2, 4, 6, 1.2); caixa(6, 8, 6, 5, 2, 0.8);
  const amb = pm.fromScene(est, 0.02).texture;
  cena.environment = amb; cena.environmentIntensity = 0.35;
  renderer.toneMappingExposure = 1.1;

  // ---------- madeira procedural (nogueira e bordo) ----------
  const veio = (c1, c2, c3, n) => { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 256; const g = cv.getContext('2d');
    g.fillStyle = c1; g.fillRect(0, 0, 1024, 256);
    for (let k = 0; k < n; k++) { const y0 = rnd() * 256, a = 2 + rnd() * 10, f = 0.004 + rnd() * 0.01, ph = rnd() * 6;
      g.strokeStyle = rnd() < 0.5 ? c2 : c3; g.globalAlpha = 0.25 + rnd() * 0.4; g.lineWidth = 0.6 + rnd() * 2.6; g.beginPath();
      for (let x = 0; x <= 1024; x += 8) g.lineTo(x, y0 + Math.sin(x * f + ph) * a + Math.sin(x * f * 3.1) * a * 0.3); g.stroke(); }
    g.globalAlpha = 1; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
  const nogTex = veio('#5a341d', '#3a1f10', '#7a4a2a', 140), borTex = veio('#c98d55', '#a86e3c', '#e0a970', 90);
  const verniz = (tex, rep) => { const t = tex.clone(); t.repeat.set(rep[0], rep[1]); t.needsUpdate = true; return new THREE.MeshPhysicalMaterial({ map: t, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.12 }); };
  const nogueira = verniz(nogTex, [1, 1]), mesaMat = verniz(nogTex, [4, 6]), bordo = verniz(borTex, [70, 1]);
  bordo.clearcoat = 0.35; bordo.roughness = 0.5; bordo.color.set(0xfff0dc);
  const latao = new THREE.MeshPhysicalMaterial({ color: 0xd8a443, metalness: 1, roughness: 0.25, envMapIntensity: 3 });

  // ---------- fundo escuro com bokeh quente (já fora de foco) ----------
  const cf = document.createElement('canvas'); cf.width = 1024; cf.height = 512; const gf = cf.getContext('2d');
  gf.fillStyle = '#120a06'; gf.fillRect(0, 0, 1024, 512);
  for (let k = 0; k < 26; k++) { const x = rnd() * 1024, y = 80 + rnd() * 300, r = 40 + rnd() * 120, gg = gf.createRadialGradient(x, y, 0, x, y, r);
    gg.addColorStop(0, `rgba(${200 + rnd() * 55 | 0},${90 + rnd() * 60 | 0},${20 + rnd() * 30 | 0},${0.25 + rnd() * 0.35})`); gg.addColorStop(1, 'rgba(0,0,0,0)'); gf.fillStyle = gg; gf.fillRect(x - r, y - r, 2 * r, 2 * r); }
  const ft = new THREE.CanvasTexture(cf); ft.colorSpace = THREE.SRGBColorSpace;
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(90, 45), new THREE.MeshBasicMaterial({ map: ft })); fundo.position.set(0, 10, -24); cena.add(fundo);
  cena.background = new THREE.Color(0x120a06);

  // mesa de nogueira (bem maior que o enquadramento)
  const mesa = new THREE.Mesh(new THREE.BoxGeometry(70, 0.4, 44), mesaMat); mesa.position.set(0, -0.2, -8); mesa.receiveShadow = true; cena.add(mesa);

  // ---------- trilhos: dois cilindros de bordo seguindo a pista ----------
  const lado = (sq, sinal) => { const a = amostra(pi, sq); const n = new THREE.Vector3().crossVectors(V3(a.tg), UP).normalize(); return V3(a.p).addScaledVector(n, sinal * P.meia); };
  [-1, 1].forEach(sinal => { const pts = []; for (let sq = 0; sq <= pi.total; sq += 0.08) pts.push(lado(sq, sinal)); pts.push(lado(pi.total, sinal));
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), pts.length * 3, P.rr, 12), bordo); m.castShadow = m.receiveShadow = true; cena.add(m); });
  // berços e colunas de nogueira a cada ~0,9: a pista inteira se apoia na mesa
  for (let sq = 0.15; sq < pi.total; sq += 1.3) {
    const a = amostra(pi, sq), p = V3(a.p), tg = V3(a.tg), n = new THREE.Vector3().crossVectors(tg, UP).normalize();
    const ang = Math.atan2(-tg.z, tg.x);
    const berco = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.5), nogueira); berco.position.copy(p).add(new THREE.Vector3(0, -P.rr - 0.06, 0)); berco.rotation.y = ang; cena.add(berco);
    const h = p.y - P.rr - 0.12; const col = new THREE.Mesh(new THREE.BoxGeometry(0.16, h, 0.16), nogueira); col.position.set(p.x - n.x * 0.0, h / 2, p.z); col.rotation.y = ang; cena.add(col);
    // pinos de latão nos berços
    [-1, 1].forEach(sg => { const pino = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 12), latao); pino.position.copy(p).addScaledVector(n, sg * (P.meia + 0.11)).add(new THREE.Vector3(0, -0.01, 0)); cena.add(pino); });
    const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.04, 20), latao); pe.position.set(p.x, 0.02, p.z); pe.receiveShadow = true; cena.add(pe); // sapata de latão: a coluna pousa na mesa
    [berco, col].forEach(o => { o.castShadow = o.receiveShadow = true; });
  }
  // base da coluna de partida, trava e batente final
  const trava = new THREE.Group(); let travaY = 0; { const a = amostra(pi, S0 + P.r + 0.05), p = V3(a.p), tg = V3(a.tg), ang = Math.atan2(-tg.z, tg.x);
    const haste = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.4), latao); haste.position.y = 0.25; haste.castShadow = true; trava.add(haste); trava.position.copy(p).add(new THREE.Vector3(0, P.hc - 0.05, 0)); trava.rotation.y = ang; travaY = trava.position.y; cena.add(trava);
    const guia = new THREE.Group(); guia.position.copy(p); guia.rotation.y = ang; cena.add(guia);
    [-1, 1].forEach(sg => { const pe = new THREE.Mesh(new THREE.BoxGeometry(0.1, p.y + 0.9, 0.1), nogueira); pe.position.set(0, (0.9 - p.y) / 2, sg * 0.27); pe.castShadow = true; guia.add(pe); });
    const topo = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.64), nogueira); topo.position.y = 0.9; guia.add(topo); }
  { const a = amostra(pi, pi.total), p = V3(a.p); const bat = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.55, 0.5), nogueira); bat.position.copy(p).add(new THREE.Vector3(0.05, 0.12, 0)); bat.castShadow = true; cena.add(bat);
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.16, p.y, 0.16), nogueira); col.position.set(p.x + 0.05, p.y / 2 - 0.1, p.z); cena.add(col); }

  // ---------- portinholas de latão (dobradiça num arco de nogueira) + lâmpada da etapa ----------
  const portas = PORTAS.map(sp => {
    const a = amostra(pi, sp), c = centro(sp), tg = V3(a.tg), n = new THREE.Vector3().crossVectors(tg, UP).normalize(), ang = Math.atan2(-tg.z, tg.x);
    const arco = new THREE.Group(); arco.position.copy(c); arco.rotation.y = ang; cena.add(arco);
    const topoY = 0.5 + 0.06, base = -(c.y);
    // suporte em L só do lado de trás da pista (nada fica entre a câmera e a bolinha)
    const sg = tg.x > 0 ? -1 : 1;
    const pe = new THREE.Mesh(new THREE.BoxGeometry(0.12, topoY - base + 0.06, 0.12), nogueira); pe.position.set(0, (topoY + base) / 2, sg * 0.42); pe.castShadow = true; arco.add(pe);
    const trave = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.6), nogueira); trave.position.set(0, topoY + 0.02, sg * 0.18); trave.castShadow = true; arco.add(trave);
    const dob = new THREE.Group(); dob.position.y = 0.5; arco.add(dob);
    const eixo = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.6, 10), latao); eixo.rotation.x = Math.PI / 2; dob.add(eixo);
    const folha = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.42, 0.42), latao); folha.position.y = -0.21; folha.castShadow = true; dob.add(folha);
    const lampMat = new THREE.MeshStandardMaterial({ color: 0x3a2a18, emissive: 0xffa53a, emissiveIntensity: 0, roughness: 0.3 });
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), lampMat); lamp.position.set(0, topoY + 0.17, sg * 0.42); arco.add(lamp);
    const bocal = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.08, 12), latao); bocal.position.set(0, topoY + 0.1, sg * 0.42); arco.add(bocal);
    const brilho = new THREE.PointLight(0xffa040, 0, 2.5, 2); brilho.position.set(0, topoY + 0.3, sg * 0.42); arco.add(brilho);
    return { dob, lampMat, brilho };
  });
  // a portinhola gira em torno do eixo lateral; ângulo positivo = empurrada no sentido da pista
  // (no grupo do arco, x é o sentido da pista: rotação em torno de z leva a ponta para +x com ângulo negativo)

  // ---------- bolinhas de vidro com espiral ----------
  const vidro = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, thickness: 0.4, roughness: 0.02, ior: 1.5, envMapIntensity: 2.5, specularIntensity: 1 });
  const fita = (cor) => { const g = new THREE.PlaneGeometry(0.07, 0.4, 1, 40), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), a = y * 16; p.setXYZ(i, x * Math.cos(a), y, x * Math.sin(a)); } g.computeVertexNormals();
    return new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: cor, roughness: 0.3, side: THREE.DoubleSide })); };
  const bolinha = cor => { const g = new THREE.Group(); const casca = new THREE.Mesh(new THREE.SphereGeometry(P.r, 48, 32), vidro); casca.castShadow = true; g.add(casca);
    const f1 = fita(cor), f2 = fita(0xf4f1ea); f2.rotation.y = Math.PI / 2; g.add(f1, f2); cena.add(g); return g; };
  const bola = bolinha(0x1f5be0);
  // fila parada no fim (encostadas umas nas outras e no batente)
  [0xd6282b, 0x22a84a, 0xf2c21b].forEach((cor, k) => { const b = bolinha(cor); b.position.copy(centro(pi.total - 0.12 - P.r - k * 2 * P.r)); b.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); });

  // rolamento sem escorregar: a orientação é integrada junto com a posição (tabela por quadro)
  const nQ = 6 * 30 + 1, quats = []; { const q = new THREE.Quaternion(), dq = new THREE.Quaternion(), eixo = new THREE.Vector3(); let sAnt = sim.S[0];
    for (let f = 0; f < nQ; f++) { const sAt = sim.S[ip(f / 30)];
      for (let k = 1; k <= 8; k++) { const s0 = sAnt + (sAt - sAnt) * (k - 1) / 8, s1 = sAnt + (sAt - sAnt) * k / 8; const tg = V3(amostra(pi, s0).tg); eixo.crossVectors(UP, tg).normalize();
        dq.setFromAxisAngle(eixo, (s1 - s0) / P.r); q.premultiply(dq); }
      sAnt = sAt; quats.push(q.clone()); } }

  // ---------- luz de comercial: recorte forte atrás, chave suave, quase nada de preenchimento ----------
  const recorte = new THREE.SpotLight(0xffd2a0, 260, 0, 0.55, 0.6); recorte.position.set(1.5, 6, -9); recorte.target.position.set(0, 1, -1); cena.add(recorte, recorte.target);
  const recorte2 = new THREE.SpotLight(0xffe6c8, 120, 0, 0.5, 0.7); recorte2.position.set(-7, 4, -5); recorte2.target.position.set(0, 1, -1); cena.add(recorte2, recorte2.target);
  const chave = new THREE.SpotLight(0xfff1e0, 90, 0, 0.6, 0.8); chave.position.set(-3, 7, 6); chave.target.position.set(0, 0.8, -1.2);
  chave.castShadow = true; chave.shadow.mapSize.set(2048, 2048); chave.shadow.bias = -0.0003; chave.shadow.radius = 4; cena.add(chave, chave.target);
  cena.add(new THREE.HemisphereLight(0x664433, 0x110805, 0.8));
  camera.fov = 16; camera.near = 0.5; camera.far = 120; camera.updateProjectionMatrix();

  // câmera: segue a bolinha com atraso suave (filtro na tabela), lente longa
  const alvo = []; { let a = centro(sim.S[0]).clone(); for (let f = 0; f < nQ; f++) { const c = centro(sim.S[ip(f / 30)]); if (f === 0) a.copy(c); else a.lerp(c, 0.16); alvo.push(a.clone()); } }

  // ---------- foco que corre junto: desfoque por profundidade no pós ----------
  const rt = new THREE.WebGLRenderTarget(L, A, { type: THREE.HalfFloatType, samples: 4 });
  rt.depthTexture = new THREE.DepthTexture(L, A); rt.depthTexture.type = THREE.FloatType;
  const camO = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), cq = new THREE.Scene();
  const foco = new THREE.ShaderMaterial({ uniforms: { tC: { value: rt.texture }, tD: { value: rt.depthTexture }, res: { value: new THREE.Vector2(L, A) }, perto: { value: camera.near }, longe: { value: camera.far }, dist: { value: 8 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `
    #include <packing>
    uniform sampler2D tC, tD; uniform vec2 res; uniform float perto, longe, dist; varying vec2 vUv;
    float prof(vec2 uv){ return -perspectiveDepthToViewZ(texture2D(tD, uv).x, perto, longe); }
    float coc(float z){ return clamp(abs(z - dist) / z * 30.0, 0.0, 9.0); }
    void main(){
      float c0 = coc(prof(vUv));
      vec3 soma = texture2D(tC, vUv).rgb; float peso = 1.0;
      for (int i = 1; i < 40; i++) {
        float r = sqrt(float(i) / 40.0) * 9.0, a = float(i) * 2.39996;
        vec2 o = vec2(cos(a), sin(a)) * r;
        vec2 uv = vUv + o / res;
        float ci = coc(prof(uv));
        float w = clamp(min(ci, c0) - r + 1.0, 0.0, 1.0);
        soma += texture2D(tC, uv).rgb * w; peso += w;
      }
      gl_FragColor = vec4(soma / peso, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  cq.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), foco));
  window.posRender = () => { renderer.setRenderTarget(rt); renderer.render(cena, camera); renderer.setRenderTarget(null); renderer.render(cq, camO); };

  return t => {
    const i = ip(t), f = Math.min(nQ - 1, Math.round(t * 30));
    bola.position.copy(centro(sim.S[i])); bola.quaternion.copy(quats[f]);
    portas.forEach((p, k) => { const th = sim.ANG[k][i]; p.dob.rotation.z = th;
      const aceso = sim.S[i] > PORTAS[k] + 0.35 ? Math.min(1, (sim.S[i] - PORTAS[k] - 0.35) / 0.3) : 0; p.lampMat.emissiveIntensity = 4 * aceso; p.brilho.intensity = 1.5 * aceso; });
    trava.position.y = travaY + Math.min(1, Math.max(0, (t - SOLTA + 0.2) / 0.22)) * 0.5;
    const a = alvo[f];
    const giro = -0.35 + t * 0.06;
    camera.position.set(a.x + Math.sin(giro) * 9.5, a.y + 3.3, a.z + Math.cos(giro) * 9.5);
    camera.lookAt(a.x, a.y - 0.05, a.z);
    foco.uniforms.dist.value = camera.position.distanceTo(bola.position);
  };
}
