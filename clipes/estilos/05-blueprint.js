// Planta azul (blueprint): papel azul de planta com grão, grade e vincos; linhas brancas finas e grossas,
// tracejado para o que está escondido, carimbo de título (só as molduras, sem texto).
// Cena: a planta de uma mesa de trabalho se desenha traço a traço vista de cima (planta + elevação),
// depois as linhas sobem do papel e viram volume enquanto a câmera inclina para 3/4.
export const duracao = 6;
export function montar(THREE, { cena, camera, renderer }) {
  const AZUL = '#1d55b3';
  const rnd = (() => { let s = 5; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

  // ---- papel: canvas com grão, manchas, grade e vincos nas bordas do ladrilho (vira dobra do papel)
  const T = 1024, cv = document.createElement('canvas'); cv.width = cv.height = T; const g = cv.getContext('2d');
  g.fillStyle = AZUL; g.fillRect(0, 0, T, T);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * T, y = rnd() * T, r = 60 + rnd() * 220, a = 0.07 * rnd();
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rnd() < 0.5 ? `rgba(255,255,255,${a})` : `rgba(0,12,50,${a * 1.5})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  for (let i = 0; i < 60000; i++) { g.fillStyle = rnd() < 0.5 ? `rgba(255,255,255,${0.05 + rnd() * 0.08})` : `rgba(0,10,40,${0.08 + rnd() * 0.1})`; g.fillRect(rnd() * T, rnd() * T, 1.5, 1.5); }
  for (let k = 0; k <= T; k += 32) { // grade: fina a cada 0,25 e forte a cada 1 unidade
    g.strokeStyle = k % 128 === 0 ? 'rgba(200,225,255,0.22)' : 'rgba(200,225,255,0.10)'; g.lineWidth = k % 128 === 0 ? 1.6 : 1;
    g.beginPath(); g.moveTo(k, 0); g.lineTo(k, T); g.moveTo(0, k); g.lineTo(T, k); g.stroke();
  }
  const vinco = (horiz) => { // um lado claro, outro escuro: parece papel dobrado
    const a = horiz ? g.createLinearGradient(0, 0, 0, 14) : g.createLinearGradient(0, 0, 14, 0);
    a.addColorStop(0, 'rgba(255,255,255,0.10)'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; horiz ? g.fillRect(0, 0, T, 14) : g.fillRect(0, 0, 14, T);
    const b = horiz ? g.createLinearGradient(0, T - 18, 0, T) : g.createLinearGradient(T - 18, 0, T, 0);
    b.addColorStop(0, 'rgba(0,10,40,0)'); b.addColorStop(1, 'rgba(0,10,40,0.22)'); g.fillStyle = b; horiz ? g.fillRect(0, T - 18, T, 18) : g.fillRect(T - 18, 0, 18, T);
  };
  vinco(false); vinco(true);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(20, 20); tex.anisotropy = 8;
  const papel = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  papel.rotation.x = -Math.PI / 2; papel.position.set(4, 0, 2.7); cena.add(papel); // vincos em x=±4 e z=2,7
  cena.background = new THREE.Color(AZUL); cena.fog = new THREE.Fog(AZUL, 24, 55);
  // sombra leve dos volumes sobre o papel
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ color: 0x00103a, opacity: 0.28 }));
  sombra.rotation.x = -Math.PI / 2; sombra.position.y = 0.003; sombra.receiveShadow = true; cena.add(sombra);
  const luz = new THREE.DirectionalLight(0xffffff, 1); luz.position.set(-4, 10, 5); luz.castShadow = true;
  luz.shadow.mapSize.set(2048, 2048); luz.shadow.radius = 4; Object.assign(luz.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9 }); cena.add(luz);

  // ---- traços: cada trecho é uma barrinha que cresce do ponto A ao B (dá espessura real ao traço)
  const branco = new THREE.MeshBasicMaterial({ color: 0xf2f7ff, toneMapped: false });
  const fraco = new THREE.MeshBasicMaterial({ color: 0xd6e6ff, toneMapped: false, transparent: true, opacity: 0.6 });
  const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
  function linha(pai, pts, esp, mat, { traco = 0, vao = 0, fechada = false } = {}) {
    const P = pts.map(V); if (fechada) P.push(P[0].clone());
    const pecas = []; let acc = 0;
    const add = (A, B, s0, s1) => {
      if (A.distanceTo(B) < 1e-4) return;
      const gr = new THREE.Group(); gr.position.copy(A); gr.lookAt(B);
      const L = A.distanceTo(B), geo = new THREE.BoxGeometry(esp, esp, L + esp * 0.6); geo.translate(0, 0, L / 2);
      gr.add(new THREE.Mesh(geo, mat)); pai.add(gr); pecas.push({ gr, s0, s1 });
    };
    for (let i = 0; i < P.length - 1; i++) {
      const A = P[i], B = P[i + 1], l = A.distanceTo(B), at = u => A.clone().lerp(B, u / l);
      if (!traco) add(A, B, acc, acc + l);
      else for (let u = 0; u < l;) {
        const ph = (acc + u) % (traco + vao);
        if (ph < traco - 1e-5) { const e = Math.min(l, u + traco - ph); add(at(u), at(e), acc + u, acc + e); u = e + 1e-6; }
        else u = Math.min(l, u + Math.max(1e-5, traco + vao - ph)) + 1e-6; // passo mínimo: sem laço eterno por arredondamento
      }
      acc += l;
    }
    const set = p => { const d = p * acc; pecas.forEach(({ gr, s0, s1 }) => { const f = Math.min(1, Math.max(0, (d - s0) / (s1 - s0))); gr.visible = f > 0; gr.scale.z = Math.max(f, 1e-3); }); };
    set(0); return set;
  }
  const Y = 0.012; // traços do papel, rente à folha
  const ret = (x0, z0, x1, z1) => [[x0, Y, z0], [x1, Y, z0], [x1, Y, z1], [x0, Y, z1]];
  const circ = (cx, cz, r, n = 96) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * Math.PI * 2) * r, Y, cz + Math.sin(i / n * Math.PI * 2) * r]);
  const desenhos = []; // {set, ini, dur}
  const D = (set, ini, dur) => desenhos.push({ set, ini, dur });
  const folha = new THREE.Group(); cena.add(folha);

  // moldura da folha, cruzes de registro nos cantos e carimbo de título (sem texto)
  D(linha(folha, ret(-6.6, -3.6, 6.6, 3.6), 0.05, branco, { fechada: true }), 0.0, 0.8);
  D(linha(folha, ret(-6.45, -3.45, 6.45, 3.45), 0.02, fraco, { fechada: true }), 0.1, 0.8);
  [[-6.1, -3.1], [6.1, -3.1], [-6.1, 3.1], [6.1, 3.1]].forEach(([x, z], k) => {
    D(linha(folha, circ(x, z, 0.16, 32), 0.02, branco, { fechada: true }), 0.3 + k * 0.08, 0.4);
    D(linha(folha, [[x - 0.28, Y, z], [x + 0.28, Y, z]], 0.02, branco), 0.3 + k * 0.08, 0.3);
    D(linha(folha, [[x, Y, z - 0.28], [x, Y, z + 0.28]], 0.02, branco), 0.35 + k * 0.08, 0.3);
  });
  D(linha(folha, ret(3.7, 2.3, 6.45, 3.45), 0.035, branco, { fechada: true }), 2.1, 0.5);
  D(linha(folha, [[3.7, Y, 2.85], [6.45, Y, 2.85]], 0.02, branco), 2.35, 0.3);
  D(linha(folha, [[4.7, Y, 2.3], [4.7, Y, 3.45]], 0.02, branco), 2.4, 0.3);
  D(linha(folha, [[5.6, Y, 2.85], [5.6, Y, 3.45]], 0.02, branco), 2.5, 0.3);
  D(linha(folha, circ(4.2, 2.87, 0.3, 40), 0.02, fraco, { fechada: true }), 2.5, 0.35);

  // ---- planta (vista de cima) da mesa, centrada em OX
  const OX = -1.8;
  const M = { // medidas da mesa (x de -2.2 a 2.2, z de -1 a 1, tampo em 1.45–1.6)
    tampo: [-2.2, 1.45, -1.0, 2.2, 1.6, 1.0], perna: [-2.12, 0, -0.92, -1.96, 1.45, 0.92], gaveteiro: [0.95, 0, -0.92, 2.1, 1.45, 0.92],
  };
  D(linha(folha, [[OX, Y, -2.4], [OX, Y, 2.4]], 0.018, fraco, { traco: 0.45, vao: 0.12 }), 0.2, 1.0);
  D(linha(folha, [[OX - 3.4, Y, 0], [OX + 3.4, Y, 0]], 0.018, fraco, { traco: 0.45, vao: 0.12 }), 0.25, 1.0);
  D(linha(folha, ret(OX - 2.2, -1.0, OX + 2.2, 1.0), 0.055, branco, { fechada: true }), 0.4, 1.0);   // tampo (visível)
  D(linha(folha, ret(OX - 2.12, -0.92, OX - 1.96, 0.92), 0.025, branco, { fechada: true, traco: 0.12, vao: 0.08 }), 0.95, 0.8); // escondido: tracejado
  D(linha(folha, ret(OX + 0.95, -0.92, OX + 2.1, 0.92), 0.025, branco, { fechada: true, traco: 0.12, vao: 0.08 }), 1.05, 0.8);
  D(linha(folha, ret(OX - 0.5, -0.65, OX + 0.5, -0.2), 0.025, branco, { fechada: true, traco: 0.12, vao: 0.08 }), 1.15, 0.6);
  D(linha(folha, ret(OX - 1.3, -0.52, OX + 1.3, -0.4), 0.03, branco, { fechada: true }), 1.2, 0.6);  // tela do monitor
  // cotas: linhas de chamada, linha de cota e risquinhos nas pontas
  const cota = (a, b, ini) => {
    D(linha(folha, [a, b], 0.018, fraco), ini, 0.5);
    [a, b].forEach(p => D(linha(folha, [[p[0] - 0.1, Y, p[2] + 0.1], [p[0] + 0.1, Y, p[2] - 0.1]], 0.03, branco), ini + 0.4, 0.15));
  };
  D(linha(folha, [[OX - 2.2, Y, 1.1], [OX - 2.2, Y, 1.75]], 0.016, fraco), 1.5, 0.3);
  D(linha(folha, [[OX + 2.2, Y, 1.1], [OX + 2.2, Y, 1.75]], 0.016, fraco), 1.5, 0.3);
  cota([OX - 2.2, Y, 1.6], [OX + 2.2, Y, 1.6], 1.7);
  D(linha(folha, [[OX + 2.3, Y, -1.0], [OX + 2.95, Y, -1.0]], 0.016, fraco), 1.6, 0.3);
  D(linha(folha, [[OX + 2.3, Y, 1.0], [OX + 2.95, Y, 1.0]], 0.016, fraco), 1.6, 0.3);
  cota([OX + 2.8, Y, -1.0], [OX + 2.8, Y, 1.0], 1.8);
  D(linha(folha, circ(OX, 0, 3.05, 120), 0.02, fraco, { fechada: true, traco: 0.2, vao: 0.12 }), 1.9, 1.1);

  // ---- elevação (vista de frente) à direita: mesma mesa em escala 0,6
  const E = (x, y) => [4.7 + x * 0.6, Y, 0.3 - y * 0.6];
  const eret = (x0, y0, x1, y1) => [E(x0, y0), E(x1, y0), E(x1, y1), E(x0, y1)];
  D(linha(folha, [E(-2.9, 0), E(2.9, 0)], 0.045, branco), 1.1, 0.6);
  D(linha(folha, eret(-2.2, 1.45, 2.2, 1.6), 0.03, branco, { fechada: true }), 1.3, 0.6);
  D(linha(folha, eret(-2.12, 0, -1.96, 1.45), 0.025, branco, { fechada: true }), 1.45, 0.5);
  D(linha(folha, eret(0.95, 0, 2.1, 1.45), 0.025, branco, { fechada: true }), 1.55, 0.5);
  [0, 1, 2].forEach(k => {
    const y0 = 0.08 + k * 0.45; D(linha(folha, eret(1.03, y0, 2.02, y0 + 0.38), 0.018, branco, { fechada: true }), 1.7 + k * 0.1, 0.4);
    D(linha(folha, [E(1.35, y0 + 0.22), E(1.7, y0 + 0.22)], 0.03, branco), 1.85 + k * 0.1, 0.2);
  });
  D(linha(folha, eret(-1.3, 2.0, 1.3, 3.5), 0.03, branco, { fechada: true }), 1.9, 0.6);
  D(linha(folha, eret(-0.08, 1.6, 0.08, 2.0), 0.02, branco, { fechada: true }), 2.05, 0.3);
  D(linha(folha, eret(-0.5, 1.6, 0.5, 1.66), 0.02, branco, { fechada: true }), 2.1, 0.3);
  D(linha(folha, [E(-1.3, 2.75), E(1.3, 2.75)], 0.016, fraco, { traco: 0.1, vao: 0.07 }), 2.2, 0.4);
  D(linha(folha, [E(-2.6, 0), E(-2.6, 1.6)], 0.016, fraco), 2.2, 0.4);
  [0, 1.6].forEach(y => D(linha(folha, [[E(-2.6, y)[0] - 0.1, Y, E(-2.6, y)[2] + 0.1], [E(-2.6, y)[0] + 0.1, Y, E(-2.6, y)[2] - 0.1]], 0.03, branco), 2.5, 0.15));

  // ---- volume: as caixas sobem do papel (arestas brancas grossas + faces azul-claras translúcidas)
  const face = new THREE.MeshBasicMaterial({ color: 0x8fb8ff, transparent: true, opacity: 0.17, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
  function caixa(pai, [x0, y0, z0, x1, y1, z1], esp = 0.035) {
    const c = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]].map(p => [p[0] + OX, p[1], p[2]]);
    const t = c.map(p => [p[0], y1, p[2]]);
    linha(pai, c, esp, branco, { fechada: true })(1); linha(pai, t, esp, branco, { fechada: true })(1);
    for (let i = 0; i < 4; i++) linha(pai, [c[i], t[i]], esp, branco)(1);
    const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), face);
    m.position.set((x0 + x1) / 2 + OX, (y0 + y1) / 2, (z0 + z1) / 2); m.castShadow = true; pai.add(m);
  }
  const movel = new THREE.Group(); cena.add(movel);
  caixa(movel, M.tampo, 0.045); caixa(movel, M.perna); caixa(movel, M.gaveteiro);
  [0, 1, 2].forEach(k => { // frentes das gavetas e puxadores na face do gaveteiro
    const y0 = 0.08 + k * 0.45, z = 0.925;
    linha(movel, [[OX + 1.03, y0, z], [OX + 2.02, y0, z], [OX + 2.02, y0 + 0.38, z], [OX + 1.03, y0 + 0.38, z]], 0.022, branco, { fechada: true })(1);
    linha(movel, [[OX + 1.35, y0 + 0.22, z + 0.01], [OX + 1.7, y0 + 0.22, z + 0.01]], 0.04, branco)(1);
  });
  const monitor = new THREE.Group(); monitor.position.y = 1.6; cena.add(monitor);
  const MON = [[-0.5, 0, -0.65, 0.5, 0.06, -0.2], [-0.08, 0.06, -0.47, 0.08, 0.5, -0.38], [-1.3, 0.4, -0.52, 1.3, 1.9, -0.4]];
  MON.forEach(b => caixa(monitor, b, 0.035));
  linha(monitor, [[OX - 1.3, 1.15, -0.395], [OX + 1.3, 1.15, -0.395]], 0.018, fraco, { traco: 0.12, vao: 0.08 })(1);

  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const sai = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);
  camera.fov = 35; camera.updateProjectionMatrix();
  const c0 = new THREE.Vector3(0, 13.2, 1.3), a0 = new THREE.Vector3(0, 0, 0);
  const c1 = new THREE.Vector3(OX + 5.6, 5.4, 7.4), a1 = new THREE.Vector3(OX + 0.6, 1.2, 0);
  const cp = new THREE.Vector3(), ap = new THREE.Vector3();

  return t => {
    desenhos.forEach(d => d.set(sai((t - d.ini) / d.dur)));
    const s = Math.max(0.001, sai((t - 2.6) / 1.3)); movel.scale.y = s; movel.visible = t > 2.6;
    const m = Math.max(0.001, sai((t - 3.7) / 0.8)); monitor.scale.y = m; monitor.visible = t > 3.7;
    const p = ease((t - 2.2) / 3.0);
    cp.lerpVectors(c0, c1, p); ap.lerpVectors(a0, a1, p);
    cp.x += Math.max(0, t - 5.2) * 0.25; // deriva final para não parar seco
    camera.position.copy(cp); camera.lookAt(ap);
  };
}
