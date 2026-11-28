// Palco de papel: teatro de brinquedo — cortina de veludo, palco de madeira, cenário de recortes em camadas;
// um holofote e o resto escuro; um cavalete na frente segura a "legenda" (aqui só um desenho, sem letras).
// Cena ("era uma vez"): a cortina abre e um biplano de papelão, preso por fios, cruza o céu sobre as colinas.
export const duracao = 6;
export function montar(THREE, { cena, camera, renderer }) {
  const rnd = (() => { let s = 5; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  cena.background = new THREE.Color(0x020203);
  renderer.toneMappingExposure = 1.15;
  const tex = (cv, srgb = true) => { const t = new THREE.CanvasTexture(cv); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  // pincelada: riscos curtos de tinta por cima, dá textura de cenário pintado à mão
  const pincel = (g, W, H, n, cores, comp = 40) => { for (let i = 0; i < n; i++) { g.strokeStyle = cores[i % cores.length]; g.lineWidth = 2 + rnd() * 6; g.beginPath(); const x = rnd() * W, y = rnd() * H, a = (rnd() - 0.5) * 0.8; g.moveTo(x, y); g.lineTo(x + Math.cos(a) * comp * (0.5 + rnd()), y + Math.sin(a) * comp * (0.5 + rnd())); g.stroke(); } };

  // recorte de papelão: forma pintada, borda do papelão à mostra, plano com alphaTest (sombra recortada)
  const S = 150;
  function recorte(w, h, desenha, { borda = '#d8b77c', espessura = 0.035 } = {}) {
    const [cv, g] = tela(Math.round(w * S), Math.round(h * S)); const W = cv.width, H = cv.height;
    g.lineJoin = 'round'; g.lineCap = 'round';
    desenha(g, W, H, (caminho, cor, detalhe) => {
      g.beginPath(); caminho(); g.lineWidth = espessura * S * 2; g.strokeStyle = borda; g.stroke(); g.fillStyle = borda; g.fill();
      g.save(); g.beginPath(); caminho(); g.clip(); g.fillStyle = cor; g.fillRect(0, 0, W, H);
      g.globalAlpha = 0.18; pincel(g, W, H, W * H / 900, ['#000', '#fff']); g.globalAlpha = 1; if (detalhe) detalhe(); g.restore();
    });
    const geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2, 0);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex(cv), alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 }));
    m.castShadow = m.receiveShadow = true; return m;
  }
  const fio = (x, y0, z, y1 = 10) => { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, y1 - y0, 6), new THREE.MeshStandardMaterial({ color: 0x9a9a9a, roughness: 0.4, metalness: 0.6 })); f.position.set(x, (y0 + y1) / 2, z); return f; };

  // ---------- palco de madeira ----------
  const [cvP, gp] = tela(1024, 1024);
  for (let r = 0; r < 16; r++) {
    const y = r * 64; let x = -rnd() * 400;
    while (x < 1024) { const len = 300 + rnd() * 500, v = 70 + rnd() * 40; gp.fillStyle = `rgb(${v + 30},${v - 5},${v - 40})`; gp.fillRect(x, y, len, 64); for (let k = 0; k < 10; k++) { gp.strokeStyle = `rgba(40,20,5,${0.15 + rnd() * 0.2})`; gp.lineWidth = 1 + rnd() * 2; gp.beginPath(); const yy = y + 4 + rnd() * 56; gp.moveTo(x, yy); gp.bezierCurveTo(x + len * 0.3, yy + (rnd() - 0.5) * 10, x + len * 0.6, yy + (rnd() - 0.5) * 10, x + len, yy); gp.stroke(); } gp.fillStyle = 'rgba(15,8,2,0.9)'; gp.fillRect(x, y, 3, 64); x += len; }
    gp.fillStyle = 'rgba(15,8,2,0.95)'; gp.fillRect(0, y, 1024, 3);
  }
  gp.globalAlpha = 0.25; pincel(gp, 1024, 1024, 900, ['#e8c590', '#2a1608'], 60); gp.globalAlpha = 1;
  const madeiraT = tex(cvP); madeiraT.wrapS = madeiraT.wrapT = THREE.RepeatWrapping; madeiraT.repeat.set(2.2, 1.2);
  const palco = new THREE.Mesh(new THREE.BoxGeometry(18, 4, 7.5), [0, 1, 2, 3, 4, 5].map(i => new THREE.MeshStandardMaterial({ map: madeiraT, roughness: 0.75, color: i === 2 ? 0xffffff : 0x6a4a30 })));
  palco.position.set(0, -2, -1.0); palco.receiveShadow = true; cena.add(palco);
  const beiradaPalco = new THREE.Mesh(new THREE.BoxGeometry(18, 0.12, 0.12), new THREE.MeshStandardMaterial({ color: 0x3a2412, roughness: 0.6 })); beiradaPalco.position.set(0, -0.06, 2.75); cena.add(beiradaPalco);

  // ---------- fundo pintado: céu da noite ----------
  const [cvC, gc] = tela(1600, 900);
  const gg = gc.createLinearGradient(0, 0, 0, 900); gg.addColorStop(0, '#0f1a3a'); gg.addColorStop(1, '#2b4377'); gc.fillStyle = gg; gc.fillRect(0, 0, 1600, 900);
  gc.globalAlpha = 0.35; pincel(gc, 1600, 900, 2600, ['#3b5a96', '#0a1430', '#4a6aa6'], 70); gc.globalAlpha = 1;
  const ceu = new THREE.Mesh(new THREE.PlaneGeometry(20, 11.25), new THREE.MeshStandardMaterial({ map: tex(cvC), roughness: 1 }));
  ceu.position.set(0, 4.2, -3.6); ceu.receiveShadow = true; cena.add(ceu);
  // lua e estrelas coladas no fundo
  const lua = recorte(1.6, 1.6, (g, W, H, f) => f(() => g.arc(W / 2, H / 2, W * 0.45, 0, 7), '#d9d4c2', () => { g.fillStyle = 'rgba(120,120,130,0.45)'; [[0.35, 0.4, 0.1], [0.6, 0.6, 0.13], [0.55, 0.3, 0.06], [0.4, 0.68, 0.07]].forEach(([x, y, r]) => { g.beginPath(); g.arc(W * x, H * y, W * r, 0, 7); g.fill(); }); }));
  lua.position.set(-3.2, 5.0, -3.5); cena.add(lua);
  const estrela = (g, W, H) => () => { for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = (k % 2 ? 0.2 : 0.46) * W; g.lineTo(W / 2 + Math.cos(a) * r, H / 2 + Math.sin(a) * r); } g.closePath(); };
  [[-1.4, 6.3], [0.6, 5.6], [2.4, 6.4], [-4.6, 3.8], [3.9, 5.0]].forEach(([x, y], k) => { const e = recorte(0.45, 0.45, (g, W, H, f) => f(estrela(g, W, H), '#d8c38a')); e.position.set(x, y, -3.52 + k * 0.002); cena.add(e); });

  // ---------- nuvens penduradas por fios ----------
  const nuvens = [[-2.6, 3.9, -2.9, 2.2], [2.8, 4.4, -2.7, 2.0], [0.4, 5.2, -3.1, 1.6]].map(([x, y, z, w], k) => {
    const n = recorte(w, w * 0.45, (g, W, H, f) => f(() => { g.moveTo(W * 0.08, H * 0.85); [[0.22, 0.6, 0.22], [0.42, 0.42, 0.3], [0.64, 0.5, 0.25], [0.82, 0.65, 0.18]].forEach(([cx, cy, r]) => g.arc(W * cx, H * cy, W * r * 0.55, Math.PI, 0)); g.lineTo(W * 0.92, H * 0.85); g.closePath(); }, '#b9c6d8', () => { g.strokeStyle = 'rgba(240,245,255,0.6)'; g.lineWidth = 6; g.beginPath(); g.arc(W * 0.42, H * 0.5, W * 0.12, Math.PI * 1.1, Math.PI * 1.7); g.stroke(); }));
    const grupo = new THREE.Group(); grupo.add(n, fio(-w * 0.28, w * 0.3, 0, 8), fio(w * 0.28, w * 0.3, 0, 8)); grupo.position.set(x, y, z); cena.add(grupo);
    return { grupo, y, k };
  });

  // ---------- colinas de papelão em camadas (de pé no palco, deslizam em trilhos) ----------
  const colinas = [['#d6a347', -2.4, 2.3, 0.3], ['#c58c35', -1.7, 1.7, 1.7], ['#a8722a', -0.9, 1.15, 3.1]].map(([cor, z, h, fase], k) => {
    const c = recorte(15, h + 0.2, (g, W, H, f) => f(() => { g.moveTo(0, H); g.lineTo(0, H * 0.55); for (let i = 0; i <= 60; i++) { const x = W * i / 60; g.lineTo(x, H * (0.18 + 0.32 * (0.5 + 0.5 * Math.sin(i * 0.33 + fase)) + 0.08 * Math.sin(i * 0.9 + k))); } g.lineTo(W, H); g.closePath(); }, cor, () => {
      g.globalAlpha = 0.25; g.strokeStyle = '#5a3a10'; g.lineWidth = 3; for (let y = 30; y < H; y += 46) { g.beginPath(); g.moveTo(0, y + 20); for (let x = 0; x < W; x += 40) g.lineTo(x, y + 20 + Math.sin(x * 0.01 + y) * 14); g.stroke(); } g.globalAlpha = 1;
    }), { borda: '#e9cf98', espessura: 0.05 });
    c.position.set(0, 0, z); cena.add(c); return { c, k };
  });

  // ---------- biplano de papelão, preso por dois fios ----------
  const aviao = new THREE.Group();
  const corpo = recorte(2.8, 1.35, (g, W, H, f) => {
    f(() => { g.roundRect(W * 0.18, H * 0.12, W * 0.62, H * 0.09, 8); }, '#c23a2a'); // asa de cima
    f(() => { g.roundRect(W * 0.2, H * 0.56, W * 0.58, H * 0.08, 8); }, '#b0301f'); // asa de baixo
    f(() => { g.moveTo(W * 0.28, H * 0.2); g.lineTo(W * 0.31, H * 0.6); g.lineTo(W * 0.34, H * 0.6); g.lineTo(W * 0.31, H * 0.2); g.closePath(); g.moveTo(W * 0.62, H * 0.2); g.lineTo(W * 0.6, H * 0.6); g.lineTo(W * 0.63, H * 0.6); g.lineTo(W * 0.65, H * 0.2); g.closePath(); }, '#7a5230');
    f(() => { g.moveTo(W * 0.04, H * 0.18); g.lineTo(W * 0.14, H * 0.18); g.lineTo(W * 0.22, H * 0.42); g.lineTo(W * 0.06, H * 0.46); g.closePath(); }, '#c23a2a'); // leme
    f(() => { g.moveTo(W * 0.06, H * 0.42); g.bezierCurveTo(W * 0.3, H * 0.3, W * 0.7, H * 0.28, W * 0.86, H * 0.34); g.lineTo(W * 0.88, H * 0.56); g.bezierCurveTo(W * 0.7, H * 0.62, W * 0.3, H * 0.6, W * 0.06, H * 0.5); g.closePath(); }, '#d24a32', () => { g.fillStyle = 'rgba(255,225,170,0.35)'; g.fillRect(0, H * 0.36, W, H * 0.04); g.fillStyle = '#2a1a10'; g.beginPath(); g.arc(W * 0.55, H * 0.36, W * 0.035, Math.PI, 0); g.fill(); });
    f(() => { g.arc(W * 0.87, H * 0.45, H * 0.13, 0, 7); }, '#9a9a8a', () => { g.strokeStyle = '#555'; g.lineWidth = 4; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.moveTo(W * 0.87, H * 0.45); g.lineTo(W * 0.87 + Math.cos(a) * H * 0.12, H * 0.45 + Math.sin(a) * H * 0.12); g.stroke(); } });
    f(() => { g.moveTo(W * 0.45, H * 0.62); g.lineTo(W * 0.4, H * 0.8); g.lineTo(W * 0.42, H * 0.8); g.lineTo(W * 0.48, H * 0.62); g.closePath(); g.moveTo(W * 0.52, H * 0.62); g.lineTo(W * 0.55, H * 0.8); g.lineTo(W * 0.57, H * 0.8); g.lineTo(W * 0.55, H * 0.62); g.closePath(); }, '#5a3a20');
    [0.41, 0.56].forEach(x => f(() => g.arc(W * x, H * 0.84, H * 0.08, 0, 7), '#3a2a20', () => { g.fillStyle = '#b8a888'; g.beginPath(); g.arc(W * x, H * 0.84, H * 0.03, 0, 7); g.fill(); }));
  });
  corpo.position.set(0, -0.6, 0); aviao.add(corpo);
  const helice = recorte(0.14, 1.0, (g, W, H, f) => f(() => g.roundRect(W * 0.2, 4, W * 0.6, H - 8, 20), '#8a6a40'));
  helice.geometry.translate(0, -0.5, 0); helice.position.set(-1.4 + 2.8 * 0.875, -0.6 + 1.35 * (1 - 0.45), 0.03); aviao.add(helice);
  aviao.add(fio(-0.5, 0.5, 0, 10), fio(0.7, 0.5, 0, 10));
  aviao.position.set(-6, 3.0, -1.35); cena.add(aviao);

  // ---------- cavalete na frente com o cartão (desenho, sem letras) ----------
  const pinho = new THREE.MeshStandardMaterial({ color: 0xa8743e, roughness: 0.8 });
  const cavalete = new THREE.Group();
  const perna = (x, inclZ, inclX, h) => { const g = new THREE.BoxGeometry(0.09, h, 0.07); g.translate(0, h / 2, 0); const m = new THREE.Mesh(g, pinho); m.position.set(x, 0, 0); m.rotation.set(inclX, 0, inclZ); m.castShadow = true; return m; };
  cavalete.add(perna(-0.45, -0.14, -0.12, 2.6), perna(0.45, 0.14, -0.12, 2.6), perna(0, 0, 0.42, 2.45));
  cavalete.children[2].position.z = -0.95;
  const travessa = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.2), pinho); travessa.position.set(0, 0.95, 0.12); travessa.castShadow = true; cavalete.add(travessa);
  const cartaz = recorte(1.25, 0.95, (g, W, H, f) => f(() => g.rect(0, 0, W, H), '#efe2c2', () => {
    g.strokeStyle = '#6a4a2a'; g.lineWidth = 5; g.strokeRect(14, 14, W - 28, H - 28);
    g.lineWidth = 4; g.beginPath(); g.moveTo(W * 0.25, H * 0.55); g.bezierCurveTo(W * 0.4, H * 0.45, W * 0.6, H * 0.45, W * 0.72, H * 0.5); g.lineTo(W * 0.72, H * 0.6); g.bezierCurveTo(W * 0.6, H * 0.64, W * 0.4, H * 0.64, W * 0.25, H * 0.6); g.closePath(); g.stroke();
    g.strokeRect(W * 0.32, H * 0.36, W * 0.34, H * 0.05); g.strokeRect(W * 0.34, H * 0.66, W * 0.3, H * 0.04);
    g.beginPath(); g.moveTo(W * 0.25, H * 0.56); g.lineTo(W * 0.2, H * 0.38); g.lineTo(W * 0.27, H * 0.4); g.stroke();
    g.setLineDash([10, 12]); g.beginPath(); g.moveTo(W * 0.12, H * 0.78); g.bezierCurveTo(W * 0.3, H * 0.7, W * 0.5, H * 0.86, W * 0.86, H * 0.74); g.stroke();
  }), { borda: '#cdb88f', espessura: 0.01 });
  cartaz.position.set(0, 0.99, 0.16); cartaz.rotation.x = -0.12; cavalete.add(cartaz);
  cavalete.position.set(2.5, 0, 0.9); cavalete.rotation.y = -0.35; cena.add(cavalete);

  // ---------- cortinas de veludo ----------
  const [cvV, gv] = tela(512, 512); gv.fillStyle = '#808080'; gv.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 2500; i++) { const v = 90 + rnd() * 80; gv.fillStyle = `rgba(${v},${v},${v},0.5)`; gv.beginPath(); gv.ellipse(rnd() * 512, rnd() * 512, 3 + rnd() * 10, 2 + rnd() * 6, rnd() * 3, 0, 7); gv.fill(); }
  const amassado = tex(cvV, false); amassado.wrapS = amassado.wrapT = THREE.RepeatWrapping; amassado.repeat.set(3, 3);
  const veludo = new THREE.MeshPhysicalMaterial({ color: 0x8c0f16, roughness: 0.85, sheen: 1, sheenColor: new THREE.Color(0xff6a60), sheenRoughness: 0.35, bumpMap: amassado, bumpScale: 1.5, side: THREE.DoubleSide });
  const LC = 7.8, ALT = 7.6;
  const cortinas = [-1, 1].map(s => {
    const geo = new THREE.PlaneGeometry(LC, ALT, 220, 1); geo.translate(LC / 2, ALT / 2, 0); const p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, 0.2 * Math.sin(x * 5.2) + 0.07 * Math.sin(x * 11.3 + 1)); }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, veludo); m.castShadow = m.receiveShadow = true;
    m.position.set(s * 8.0, 0, 2.1 + (s > 0 ? 0.02 : 0)); m.scale.x = -s; cena.add(m); return m;
  });
  // bambinela de cima com franja dourada
  const bg = new THREE.PlaneGeometry(18, 1.9, 300, 6); bg.translate(0, 0.95, 0); const bp = bg.attributes.position;
  const caimento = x => 0.42 * Math.abs(Math.sin(x * Math.PI / 3.0));
  for (let i = 0; i < bp.count; i++) { const x = bp.getX(i), y = bp.getY(i), f = 1 - y / 1.9; bp.setY(i, y - caimento(x) * f); bp.setZ(i, 0.12 * Math.sin(x * 6.5) * (0.4 + f) + 0.2 * f * (1 - caimento(x) / 0.42)); }
  bg.computeVertexNormals();
  const bambinela = new THREE.Mesh(bg, veludo); bambinela.position.set(0, 5.15, 2.3); bambinela.castShadow = true; cena.add(bambinela);
  const nFr = 900, franja = new THREE.InstancedMesh(new THREE.BoxGeometry(0.018, 0.26, 0.018), new THREE.MeshStandardMaterial({ color: 0xc9a24a, roughness: 0.45, metalness: 0.6 }), nFr); const o3 = new THREE.Object3D();
  for (let i = 0; i < nFr; i++) { const x = -9 + 18 * i / nFr; o3.position.set(x, 5.15 - caimento(x) - 0.12, 2.3 + 0.2 * (1 - caimento(x) / 0.42) + 0.12 * Math.sin(x * 6.5) * 1.4 + 0.02); o3.updateMatrix(); franja.setMatrixAt(i, o3.matrix); }
  cena.add(franja);

  // ---------- o holofote ----------
  const lata = new THREE.Group();
  const corpoL = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.75, 24), new THREE.MeshStandardMaterial({ color: 0x55555c, roughness: 0.45, metalness: 0.5, emissive: 0x2a2a2e }));
  const lente = new THREE.Mesh(new THREE.CircleGeometry(0.33, 24), new THREE.MeshBasicMaterial({ color: 0xfff0c8 })); lente.position.y = -0.38; lente.rotation.x = Math.PI / 2;
  const varao = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3, 8), corpoL.material); varao.position.y = 1.7;
  lata.add(corpoL, lente); const posL = new THREE.Vector3(4.1, 4.45, 1.5); lata.position.copy(posL); cena.add(lata, varao); varao.position.set(posL.x, posL.y + 1.6, posL.z);
  const alvoL = new THREE.Vector3(1.4, 0.2, 0.2); lata.lookAt(alvoL); lata.rotateX(-Math.PI / 2);
  const holofote = new THREE.SpotLight(0xffd9a0, 90, 0, 0.42, 0.45, 1.7); holofote.position.copy(posL); holofote.target.position.copy(alvoL);
  holofote.castShadow = true; holofote.shadow.mapSize.set(2048, 2048); holofote.shadow.bias = -0.0003; holofote.shadow.normalBias = 0.02; cena.add(holofote, holofote.target);
  // abas da lata e brilho da lente (o holofote aparece aceso no quadro)
  [-1, 1].forEach(sx => { const aba = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.32, 0.5), corpoL.material); aba.position.set(sx * 0.4, -0.5, 0); aba.rotation.z = sx * 0.5; lata.add(aba); });
  const [cvH, gh] = tela(128, 128); const rh = gh.createRadialGradient(64, 64, 0, 64, 64, 64); rh.addColorStop(0, 'rgba(255,240,200,1)'); rh.addColorStop(0.3, 'rgba(255,210,140,0.5)'); rh.addColorStop(1, 'rgba(255,200,120,0)'); gh.fillStyle = rh; gh.fillRect(0, 0, 128, 128);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(cvH), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  const pLente = new THREE.Vector3(0, -0.4, 0); lata.updateMatrixWorld(); lata.localToWorld(pLente); halo.position.copy(pLente); halo.scale.setScalar(1.1); cena.add(halo);
  // facho visível no ar
  const dist = posL.distanceTo(alvoL), cone = new THREE.ConeGeometry(Math.tan(0.42) * dist, dist, 48, 1, true); cone.translate(0, -dist / 2, 0);
  const [cvB, gb] = tela(4, 256); const gb2 = gb.createLinearGradient(0, 0, 0, 256); gb2.addColorStop(0, 'rgba(255,220,160,0.5)'); gb2.addColorStop(1, 'rgba(255,220,160,0)'); gb.fillStyle = gb2; gb.fillRect(0, 0, 4, 256);
  const facho = new THREE.Mesh(cone, new THREE.MeshBasicMaterial({ map: tex(cvB), transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  facho.position.copy(posL); facho.lookAt(alvoL); facho.rotateX(-Math.PI / 2); cena.add(facho);
  // quase nada de luz de fora: luar azulado no fundo e um resto de luz para o veludo não sumir
  const luar = new THREE.DirectionalLight(0x6f8fd0, 0.55); luar.position.set(-2, 6, 8); cena.add(luar);
  cena.add(new THREE.AmbientLight(0xffe0d0, 0.12));
  const ribalta = new THREE.PointLight(0xffb070, 6, 9, 2); ribalta.position.set(0, 0.4, 3.4); cena.add(ribalta);
  // rebatedor baixo e fraco nas cortinas (o veludo precisa ler vermelho, não preto)
  [-1, 1].forEach(s => { const r = new THREE.SpotLight(0xffc0a0, 30, 0, 0.5, 0.9, 2); r.position.set(s * 3.2, 0.8, 7); r.target.position.set(s * 5.6, 3.2, 2.1); cena.add(r, r.target); });

  const suave = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  return t => {
    const d = 12.6 - 1.3 * suave(t / 6);
    camera.position.set(0.25 - t * 0.05, 2.5, d); camera.lookAt(0.1, 2.45, 0);
    // a cortina abre (de fechada até presa nos cantos)
    const ab = suave((t - 0.15) / 1.9);
    cortinas.forEach(c => { c.scale.x = Math.sign(c.scale.x) * (1 - 0.53 * ab); });
    // o biplano cruza o céu, balançando
    aviao.position.set(-6.2 + t * 1.55, 3.0 + Math.sin(t * 2.1) * 0.12, -1.35); aviao.rotation.z = Math.sin(t * 2.1 + 1.2) * 0.06;
    helice.rotation.x = t * 22;
    nuvens.forEach(n => { n.grupo.rotation.y = Math.sin(t * 0.8 + n.k * 2) * 0.12; n.grupo.position.y = n.y + Math.sin(t * 1.1 + n.k) * 0.04; });
    colinas.forEach(c => { c.c.position.x = (c.k % 2 ? 1 : -1) * 0.12 * t; });
  };
}
