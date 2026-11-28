// Pop-up de papel: livro aberto, cada elemento é um cartão recortado em pé, em camadas, com vinco no meio.
// Papel fosco em cores chapadas, borda branca do corte, leve curvatura; abajur quente de um lado (a sombra
// entre as camadas dá a profundidade); câmera de cima a 45° empurrando devagar.
// Cena (receita): a página vira e o café da manhã se levanta com mola, peça por peça, de trás para a frente.
export const duracao = 6;
export function montar(THREE, { cena, camera, renderer }) {
  const rnd = (() => { let s = 23; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  cena.background = new THREE.Color(0x2a1d16);
  renderer.toneMappingExposure = 1.0;
  const PAPEL = '#fbf7ec';

  // grão do papel por cima de qualquer desenho
  const grao = (g, W, H, a = 0.05) => {
    for (let i = 0; i < W * H / 60; i++) { const v = rnd() < 0.5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${a})`; g.fillRect(rnd() * W, rnd() * H, 2, 2); }
  };
  // cartão recortado: desenha as formas com a borda branca do corte, vira plano levemente curvo com alphaTest
  const S = 170; // pixels por unidade
  function cartao(w, h, desenho, curva = 0.04) {
    const cv = document.createElement('canvas'); cv.width = Math.round(w * S); cv.height = Math.round(h * S);
    const g = cv.getContext('2d'); const W = cv.width, H = cv.height;
    const formas = desenho.formas(W, H);
    const borda = 0.045 * S;
    g.lineJoin = 'round'; g.lineCap = 'round';
    formas.forEach(f => { g.beginPath(); f.p(g); g.fillStyle = PAPEL; g.fill(); if (!f.semBorda) { g.lineWidth = borda * 2; g.strokeStyle = PAPEL; g.stroke(); } });
    formas.forEach(f => { g.beginPath(); f.p(g); if (f.cor) { g.fillStyle = f.cor; g.fill(); } if (f.depois) { g.save(); g.beginPath(); f.p(g); g.clip(); f.depois(g, W, H); g.restore(); } });
    g.globalCompositeOperation = 'source-atop'; grao(g, W, H); g.globalCompositeOperation = 'source-over';
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const geo = new THREE.PlaneGeometry(w, h, 16, 1); geo.translate(0, h / 2, 0);
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (w / 2); p.setZ(i, -curva * w * (u * u - 0.33)); }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.92 }));
    m.castShadow = m.receiveShadow = true; return m;
  }
  // atalhos de caminho (coordenadas do canvas, y para baixo)
  const elipse = (x, y, rx, ry) => g => g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  const ret = (x, y, w, h, r = 0) => g => g.roundRect(x, y, w, h, r);

  // ---------- mesa, abajur e livro ----------
  const cvM = document.createElement('canvas'); cvM.width = 1024; cvM.height = 1024; const gm = cvM.getContext('2d');
  gm.fillStyle = '#6b3f22'; gm.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) { const y = rnd() * 1024; gm.strokeStyle = `rgba(${rnd() < 0.5 ? 40 : 140},${rnd() < 0.5 ? 20 : 80},10,${0.08 + rnd() * 0.12})`; gm.lineWidth = 1 + rnd() * 3; gm.beginPath(); gm.moveTo(0, y); for (let x = 0; x <= 1024; x += 64) gm.lineTo(x, y + Math.sin(x * 0.01 + i) * 6); gm.stroke(); }
  const texM = new THREE.CanvasTexture(cvM); texM.colorSpace = THREE.SRGBColorSpace; texM.wrapS = texM.wrapT = THREE.RepeatWrapping; texM.repeat.set(3, 3);
  const mesa = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ map: texM, roughness: 0.6 }));
  mesa.rotation.x = -Math.PI / 2; mesa.receiveShadow = true; cena.add(mesa);

  const PY = 0.3; // altura do topo das páginas
  const capa = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.06, 4.6), new THREE.MeshStandardMaterial({ color: 0x2d4f9e, roughness: 0.8 }));
  capa.position.y = 0.03; capa.castShadow = capa.receiveShadow = true; cena.add(capa);
  const cvL = document.createElement('canvas'); cvL.width = 64; cvL.height = 64; const gl = cvL.getContext('2d');
  gl.fillStyle = '#efe4c8'; gl.fillRect(0, 0, 64, 64); for (let y = 0; y < 64; y += 3) { gl.fillStyle = '#cdbf9c'; gl.fillRect(0, y, 64, 1); }
  const texL = new THREE.CanvasTexture(cvL); texL.colorSpace = THREE.SRGBColorSpace;
  const lombo = new THREE.MeshStandardMaterial({ map: texL, roughness: 0.95 });
  // páginas: cada metade com a toalha xadrez impressa
  function pagina(lado) {
    const cv = document.createElement('canvas'); cv.width = 680; cv.height = 840; const g = cv.getContext('2d');
    g.fillStyle = '#f6ecd2'; g.fillRect(0, 0, 680, 840);
    // toalha xadrez com borda ondulada
    g.save(); g.beginPath(); g.moveTo(0, 300);
    for (let x = 0; x <= 680; x += 40) g.arc(x + 20, 300, 20, Math.PI, 0);
    g.lineTo(680, 760); for (let x = 680; x >= 0; x -= 40) g.arc(x - 20, 760, 20, 0, Math.PI);
    g.closePath(); g.fillStyle = '#fff6ec'; g.fill(); g.clip();
    for (let i = 0; i < 20; i++) { g.fillStyle = 'rgba(214,63,58,0.55)'; g.fillRect(i * 40, 0, 20, 840); g.fillRect(0, 280 + i * 40, 680, 20); }
    g.restore(); grao(g, 680, 840, 0.04);
    // sombra do vinco perto da lombada
    const gr = g.createLinearGradient(lado < 0 ? 680 : 0, 0, lado < 0 ? 600 : 80, 0);
    gr.addColorStop(0, 'rgba(60,40,20,0.35)'); gr.addColorStop(1, 'rgba(60,40,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, 680, 840);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  [-1, 1].forEach(lado => {
    const bloco = new THREE.Mesh(new THREE.BoxGeometry(3.38, PY - 0.06, 4.3), lombo); bloco.position.set(lado * 1.75, 0.06 + (PY - 0.06) / 2, 0);
    bloco.castShadow = bloco.receiveShadow = true; cena.add(bloco);
    const topo = new THREE.Mesh(new THREE.PlaneGeometry(3.38, 4.3), new THREE.MeshStandardMaterial({ map: pagina(lado), roughness: 0.95 }));
    topo.rotation.x = -Math.PI / 2; topo.position.set(lado * 1.75, PY + 0.001, 0); topo.receiveShadow = true; cena.add(topo);
  });
  // a folha que vira (da direita para a esquerda); frente lisa com uma vinheta, verso com a toalha
  const cvF = document.createElement('canvas'); cvF.width = 680; cvF.height = 840; const gf = cvF.getContext('2d');
  gf.fillStyle = '#f6ecd2'; gf.fillRect(0, 0, 680, 840); gf.strokeStyle = '#2d4f9e'; gf.lineWidth = 14; gf.strokeRect(50, 50, 580, 740);
  gf.fillStyle = '#f2a93b'; gf.beginPath(); gf.arc(340, 400, 110, 0, 7); gf.fill();
  gf.strokeStyle = '#f2a93b'; gf.lineWidth = 16; gf.lineCap = 'round';
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; gf.beginPath(); gf.moveTo(340 + Math.cos(a) * 140, 400 + Math.sin(a) * 140); gf.lineTo(340 + Math.cos(a) * 190, 400 + Math.sin(a) * 190); gf.stroke(); }
  grao(gf, 680, 840, 0.04);
  const texF = new THREE.CanvasTexture(cvF); texF.colorSpace = THREE.SRGBColorSpace;
  const folhaGeo = new THREE.PlaneGeometry(3.38, 4.3, 24, 1); folhaGeo.rotateX(-Math.PI / 2); folhaGeo.translate(1.75, 0, 0);
  const folhaBase = folhaGeo.attributes.position.array.slice();
  const folhaGeoV = folhaGeo.clone(); folhaGeoV.rotateX(Math.PI); // verso, virado para baixo
  const folhaBaseV = folhaGeoV.attributes.position.array.slice();
  const folha = new THREE.Group(); folha.position.y = PY + 0.02; cena.add(folha);
  const frente = new THREE.Mesh(folhaGeo, new THREE.MeshStandardMaterial({ map: texF, roughness: 0.95 }));
  const verso = new THREE.Mesh(folhaGeoV, new THREE.MeshStandardMaterial({ map: pagina(-1), roughness: 0.95 }));
  verso.material.map.rotation = Math.PI; verso.material.map.center.set(0.5, 0.5);
  frente.castShadow = verso.castShadow = true; frente.receiveShadow = verso.receiveShadow = true; folha.add(frente, verso);
  const curvar = (geo, base, k) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3]; const u = Math.max(0, x - 0.05) / 3.38; p.setY(i, base[i * 3 + 1] - k * u * u); } p.needsUpdate = true; geo.computeVertexNormals(); };

  // ---------- as peças de papel ----------
  const pecas = [];
  // ini = quando começa a subir; lado: -1 está no verso da folha (aparece quando ela pousa), 1 na página da direita
  function peca(m, x, z, ini, { camada = 0, lado = 1, fim = -0.18, deitada = Math.PI / 2 } = {}) {
    const g = new THREE.Group(); g.add(m);
    const y = PY + (lado < 0 ? 0.026 : 0.004) + camada * 0.003;
    g.position.set(x, y, z); cena.add(g); pecas.push({ g, ini, lado, fim, deitada }); return g;
  }
  // fundo azul com recorte ondulado e janela
  peca(cartao(6.4, 2.7, { formas: (W, H) => [{ cor: '#7eb2e3', p: g => { g.moveTo(10, H); g.lineTo(10, H * 0.42); const n = 6; for (let i = 0; i < n; i++) { const x0 = 10 + (W - 20) * i / n, x1 = 10 + (W - 20) * (i + 1) / n, hy = H * (i % 2 ? 0.2 : 0.06) + 12; g.bezierCurveTo(x0, hy, x1, hy, x1, i === n - 1 ? H * 0.42 : hy + H * 0.12); } g.lineTo(W - 10, H); g.closePath(); },
    depois: g => { const x = W * 0.2, y = H * 0.18, w = W * 0.24, h = H * 0.42; g.fillStyle = '#5fa868'; [[0.3, 0.75, 0.3], [0.65, 0.7, 0.35], [0.5, 0.95, 0.3]].forEach(([a, b, r]) => { g.beginPath(); g.arc(x + w * a, y + h * b, h * r, 0, 7); g.fill(); }); g.fillStyle = '#4a8f55'; g.beginPath(); g.arc(x + w * 0.85, y + h * 0.95, h * 0.35, 0, 7); g.fill(); g.strokeStyle = '#fbf7ec'; g.lineWidth = 22; g.strokeRect(x, y, w, h); g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.moveTo(x, y + h * 0.45); g.lineTo(x + w, y + h * 0.45); g.stroke(); } }] }), 0, -1.8, 1.3, { camada: 0, lado: -1, deitada: -1.25 });
  // segunda camada: nuvens azul-claras
  peca(cartao(5.2, 1.0, { formas: (W, H) => [{ cor: '#b8d6f2', p: g => { g.moveTo(12, H); [0.1, 0.3, 0.5, 0.7, 0.9].forEach((c, i) => g.arc(W * c, H * 0.62, H * (i % 2 ? 0.36 : 0.48), Math.PI, 0)); g.lineTo(W - 12, H); g.closePath(); } }] }), 0, -1.45, 1.5, { camada: 1, lado: -1, deitada: -1.25 });
  // copo de suco
  peca(cartao(0.95, 1.55, { formas: (W, H) => [{ cor: '#dfeaf1', p: g => { g.moveTo(W * 0.1, H * 0.08); g.lineTo(W * 0.9, H * 0.08); g.lineTo(W * 0.8, H * 0.96); g.lineTo(W * 0.2, H * 0.96); g.closePath(); },
    depois: g => { g.fillStyle = '#f5a02a'; g.fillRect(0, H * 0.3, W, H); g.fillStyle = '#fbc45a'; g.fillRect(0, H * 0.3, W, H * 0.06); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(W * 0.26, H * 0.15, W * 0.08, H * 0.7); } }] }), -0.7, -1.05, 1.75, { camada: 5, lado: -1 });
  // xícara com pires, vapor preso na borda
  const xic = peca(cartao(1.45, 1.35, { formas: (W, H) => [
    { cor: '#2d5aa8', p: elipse(W * 0.5, H * 0.86, W * 0.47, H * 0.11) },
    { cor: '#f4f0e6', p: g => { g.arc(W * 0.16, H * 0.45, W * 0.13, 0, 7); } , depois: g => { g.fillStyle = '#fbf7ec'; g.beginPath(); g.arc(W * 0.16, H * 0.45, W * 0.07, 0, 7); g.fill(); } },
    { cor: '#f4f0e6', p: g => { g.moveTo(W * 0.2, H * 0.18); g.lineTo(W * 0.8, H * 0.18); g.bezierCurveTo(W * 0.8, H * 0.7, W * 0.72, H * 0.82, W * 0.5, H * 0.82); g.bezierCurveTo(W * 0.28, H * 0.82, W * 0.2, H * 0.7, W * 0.2, H * 0.18); g.closePath(); },
      depois: g => { g.fillStyle = '#2d5aa8'; g.fillRect(0, H * 0.3, W, H * 0.09); g.fillStyle = '#5a3420'; g.beginPath(); g.ellipse(W * 0.5, H * 0.19, W * 0.29, H * 0.05, 0, 0, 7); g.fill(); } },
  ] }), -2.05, -0.35, 2.0, { camada: 3, lado: -1 });
  const vapor = cartao(0.6, 0.75, { formas: (W, H) => [0.32, 0.68].map(c => ({ cor: '#f3e2bd', p: g => { g.moveTo(W * c - 9, H); g.bezierCurveTo(W * (c - 0.25), H * 0.7, W * (c + 0.25), H * 0.45, W * c - 9, H * 0.08); g.lineTo(W * c + 9, H * 0.08); g.bezierCurveTo(W * (c + 0.25) + 18, H * 0.45, W * (c - 0.25) + 18, H * 0.7, W * c + 9, H); g.closePath(); } })) }, 0.0);
  vapor.position.set(0, 1.35 * 0.8, 0.0); xic.children[0].add(vapor);
  // vaso com flores
  peca(cartao(1.0, 1.6, { formas: (W, H) => [
    { cor: '#4c9a52', p: g => { g.moveTo(W * 0.48, H * 0.55); g.lineTo(W * 0.3, H * 0.15); g.lineTo(W * 0.36, H * 0.13); g.lineTo(W * 0.53, H * 0.55); g.moveTo(W * 0.5, H * 0.55); g.lineTo(W * 0.68, H * 0.08); g.lineTo(W * 0.74, H * 0.1); g.lineTo(W * 0.56, H * 0.55); g.closePath(); g.ellipse(W * 0.66, H * 0.34, W * 0.14, H * 0.04, -0.6, 0, 7); } },
    ...[[0.31, 0.14], [0.71, 0.1]].map(([x, y]) => ({ cor: '#e0473b', p: g => { for (let k = 0; k < 5; k++) { const a = k * 1.2566; g.moveTo(W * x + Math.cos(a) * W * 0.12 + W * 0.08, H * y + Math.sin(a) * W * 0.12); g.arc(W * x + Math.cos(a) * W * 0.12, H * y + Math.sin(a) * W * 0.12, W * 0.08, 0, 7); } }, depois: g => { g.fillStyle = '#f5c33b'; g.beginPath(); g.arc(W * x, H * y, W * 0.07, 0, 7); g.fill(); } })),
    { cor: '#f4f0e6', p: g => { g.moveTo(W * 0.34, H * 0.5); g.lineTo(W * 0.66, H * 0.5); g.bezierCurveTo(W * 0.66, H * 0.62, W * 0.86, H * 0.7, W * 0.84, H * 0.85); g.lineTo(W * 0.78, H * 0.98); g.lineTo(W * 0.22, H * 0.98); g.lineTo(W * 0.16, H * 0.85); g.bezierCurveTo(W * 0.14, H * 0.7, W * 0.34, H * 0.62, W * 0.34, H * 0.5); g.closePath(); } },
  ] }), 1.0, -1.25, 1.85, { camada: 4 });
  // torradas
  peca(cartao(1.3, 1.45, { formas: (W, H) => [[0.36, 0.08, -0.08], [0.62, 0.3, 0.06]].map(([cx, cy, rot]) => ({ cor: '#c4833f', p: g => { const w = W * 0.56, h = H * 0.62, x = W * cx - w / 2, y = H * cy; g.moveTo(x + w * 0.08, y + h); g.lineTo(x + w * 0.04, y + h * 0.3); g.bezierCurveTo(x - w * 0.1, y, x + w * 0.3, y - h * 0.08, x + w * 0.5, y + h * 0.06); g.bezierCurveTo(x + w * 0.7, y - h * 0.08, x + w * 1.1, y, x + w * 0.96, y + h * 0.3); g.lineTo(x + w * 0.92, y + h); g.closePath(); },
    depois: g => { const w = W * 0.56, h = H * 0.62, x = W * cx - w / 2, y = H * cy; g.fillStyle = '#f0d4a0'; g.beginPath(); g.roundRect(x + w * 0.14, y + h * 0.16, w * 0.72, h * 0.76, 30); g.fill(); } })) }), 2.3, -0.45, 2.15, { camada: 3 });
  // prato com ovos, bacon e tomate (inclinado para a câmera)
  peca(cartao(2.9, 1.55, { formas: (W, H) => [
    { cor: '#5aa24c', p: elipse(W * 0.66, H * 0.3, W * 0.15, H * 0.24) },
    { cor: '#2f5fb0', p: elipse(W * 0.5, H * 0.6, W * 0.48, H * 0.36), depois: g => { g.fillStyle = '#b9cde6'; g.beginPath(); g.ellipse(W * 0.5, H * 0.6, W * 0.41, H * 0.29, 0, 0, 7); g.fill(); g.fillStyle = '#cbdaee'; g.beginPath(); g.ellipse(W * 0.5, H * 0.62, W * 0.33, H * 0.2, 0, 0, 7); g.fill(); } },
    { cor: '#d8452f', p: g => { for (let k = 0; k < 3; k++) { const y = H * (0.4 + k * 0.1); g.moveTo(W * 0.14, y); for (let i = 0; i <= 8; i++) g.lineTo(W * (0.14 + i * 0.03), y + Math.sin(i * 1.4) * H * 0.03 - i * H * 0.01); for (let i = 8; i >= 0; i--) g.lineTo(W * (0.14 + i * 0.03), y + Math.sin(i * 1.4) * H * 0.03 - i * H * 0.01 + H * 0.06); g.closePath(); } }, depois: g => { g.fillStyle = 'rgba(245,170,110,0.8)'; g.fillRect(0, H * 0.43, W, H * 0.015); g.fillRect(0, H * 0.53, W, H * 0.015); } },
    ...[[0.43, 0.66], [0.6, 0.68]].map(([x, y]) => ({ cor: '#fdfbf5', p: g => { for (let k = 0; k < 6; k++) { const a = k * 1.047; g.moveTo(W * x + Math.cos(a) * W * 0.06 + W * 0.07, H * y + Math.sin(a) * H * 0.1); g.ellipse(W * x + Math.cos(a) * W * 0.06, H * y + Math.sin(a) * H * 0.1, W * 0.07, H * 0.11, 0, 0, 7); } }, depois: g => { g.fillStyle = 'rgba(170,160,140,0.35)'; g.fillRect(0, H * (y + 0.12), W, H); g.fillStyle = '#f7b21b'; g.beginPath(); g.ellipse(W * x, H * y, W * 0.045, H * 0.08, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(W * x - W * 0.015, H * y - H * 0.03, W * 0.012, H * 0.02, 0, 0, 7); g.fill(); } })),
    ...[[0.72, 0.42], [0.8, 0.52]].map(([x, y]) => ({ cor: '#e23b32', p: elipse(W * x, H * y, W * 0.07, H * 0.13), depois: g => { g.strokeStyle = '#f7a08f'; g.lineWidth = 6; for (let k = 0; k < 6; k++) { const a = k * 1.047; g.beginPath(); g.moveTo(W * x, H * y); g.lineTo(W * x + Math.cos(a) * W * 0.05, H * y + Math.sin(a) * H * 0.09); g.stroke(); } } })),
  ] }), 0.1, 0.5, 2.45, { camada: 0, lado: -1, fim: -0.7 });
  // manteiga
  peca(cartao(0.85, 0.55, { formas: (W, H) => [{ cor: '#f4f0e6', p: ret(W * 0.05, H * 0.45, W * 0.9, H * 0.5, 18), depois: g => { g.fillStyle = '#dcd5c4'; g.fillRect(0, H * 0.45, W, H * 0.06); } }, { cor: '#f9d24a', p: ret(W * 0.25, H * 0.08, W * 0.5, H * 0.5, 10), depois: g => { g.fillStyle = '#e8b92c'; g.fillRect(W * 0.6, 0, W, H); } }] }), 2.5, 1.15, 2.7, { camada: 1 });

  // abajur de mesa (a luz quente vem dele)
  const metal = new THREE.MeshStandardMaterial({ color: 0x8a8c90, roughness: 0.35, metalness: 0.8 });
  const abajur = new THREE.Group(); abajur.position.set(-5.6, 0, -2.6); abajur.rotation.y = 0.75; cena.add(abajur);
  const pe = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 0.15, 40), metal); pe.position.y = 0.075;
  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.4, 16), metal); haste.position.y = 1.8;
  const cupula = new THREE.Mesh(new THREE.ConeGeometry(0.75, 0.9, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0x6e7176, roughness: 0.4, metalness: 0.7, side: THREE.DoubleSide }));
  cupula.position.set(0.55, 3.35, 0); cupula.rotation.z = 0.9;
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.25, 20, 14), new THREE.MeshBasicMaterial({ color: 0xffe2a8 })); lamp.position.set(0.7, 3.2, 0);
  const braco = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 12), metal); braco.position.set(0.3, 3.45, 0); braco.rotation.z = 1.2;
  abajur.add(pe, haste, cupula, lamp, braco); abajur.traverse(o => { if (o.isMesh && o !== lamp) o.castShadow = true; });
  const pl = new THREE.Vector3(0.7, 3.2, 0); abajur.updateMatrixWorld(); abajur.localToWorld(pl);

  const luz = new THREE.SpotLight(0xffd59a, 70, 0, 0.95, 0.7, 1.6); luz.position.copy(pl); luz.target.position.set(1.0, 0.4, 0.2);
  luz.castShadow = true; luz.shadow.mapSize.set(2048, 2048); luz.shadow.bias = -0.0004; luz.shadow.normalBias = 0.02; luz.shadow.radius = 3;
  cena.add(luz, luz.target);
  cena.add(new THREE.HemisphereLight(0xfff1dc, 0x3a2414, 0.55));
  const preenche = new THREE.DirectionalLight(0xcfdcff, 0.35); preenche.position.set(6, 6, 6); cena.add(preenche);

  const mola = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.cos(x * Math.PI * 2.5) * Math.exp(-x * 5);
  const suave = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const POUSA = 1.25;
  return t => {
    // câmera: de cima a 45°, empurra devagar para dentro do livro
    const d = 10.0 - 2.6 * suave(t / 6);
    camera.position.set(-0.5 + t * 0.12, 0.6 + d * 0.72, d * 0.7); camera.lookAt(0.1, 0.8 + 0.25 * suave(t / 6), -0.55);
    // a folha vira (0,1 s → 1,25 s), curvando no meio do caminho
    const f = suave((t - 0.1) / (POUSA - 0.1));
    folha.rotation.z = f * Math.PI;
    const k = Math.sin(f * Math.PI) * 0.55;
    curvar(folhaGeo, folhaBase, k); curvar(folhaGeoV, folhaBaseV, k);
    pecas.forEach(p => {
      p.g.visible = p.lado > 0 || t >= POUSA;
      const s = mola((t - p.ini) / 0.75);
      p.g.rotation.x = p.deitada * (1 - s) + p.fim * s;
      if (p.deitada < 0) p.g.scale.y = 0.15 + 0.85 * Math.min(1, s);
      else p.g.children[0].scale.z = Math.max(0.02, Math.min(1, s)); // deitado, o cartão fica plano (a curvatura não atravessa a página)
    });
    vapor.rotation.z = Math.sin(t * 2.2) * 0.08;
  };
}
