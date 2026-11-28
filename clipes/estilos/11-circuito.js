// Cidade de circuito: placa de circuito vista como cidade — chips são prédios, capacitores são torres,
// trilhas de cobre são as ruas. Pulsos de luz correm pelas trilhas; câmera de drone, baixa, voando pela avenida.
// Cena (como a informação viaja): sinais saem de um via, entram no barramento e descem a avenida até outro via.
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
export const duracao = 6;
export function montar(THREE, { cena, camera, renderer }) {
  const rnd = (() => { let s = 77; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const FUNDO = 0x08180f;
  cena.background = new THREE.Color(FUNDO);
  cena.fog = new THREE.Fog(FUNDO, 13, 30);
  renderer.toneMappingExposure = 1.15;
  const pm = new THREE.PMREMGenerator(renderer);
  const amb = pm.fromScene(new RoomEnvironment(), 0.04).texture; // só os metais recebem (envMap próprio)

  // ---------- a placa ----------
  const cvP = document.createElement('canvas'); cvP.width = cvP.height = 512; const gp = cvP.getContext('2d');
  gp.fillStyle = '#0d3a20'; gp.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { const v = rnd(); gp.fillStyle = v < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(60,140,80,0.10)'; gp.fillRect(rnd() * 512, rnd() * 512, 2, 2); }
  const tP = new THREE.CanvasTexture(cvP); tP.colorSpace = THREE.SRGBColorSpace; tP.wrapS = tP.wrapT = THREE.RepeatWrapping; tP.repeat.set(20, 20);
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(90, 120), new THREE.MeshPhysicalMaterial({ map: tP, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.3, envMap: amb, envMapIntensity: 0.25 }));
  placa.rotation.x = -Math.PI / 2; placa.position.z = -20; placa.receiveShadow = true; cena.add(placa);

  const cobre = new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 0.85, roughness: 0.32, envMap: amb, envMapIntensity: 0.9, emissive: 0x3a2200, emissiveIntensity: 0.6 });
  const prata = new THREE.MeshStandardMaterial({ color: 0xd8dade, metalness: 1, roughness: 0.25, envMap: amb, envMapIntensity: 1.1 });
  const aluminio = new THREE.MeshStandardMaterial({ color: 0xc9ccd2, metalness: 1, roughness: 0.2, envMap: amb, envMapIntensity: 1.3 });
  const preto = new THREE.MeshStandardMaterial({ color: 0x151517, roughness: 0.55, metalness: 0.1, envMap: amb, envMapIntensity: 0.25 });

  // ---------- trilhas: barramentos ao longo de z, com saídas a 45° até um via ----------
  const LARG = 0.075, rotas = [], segs = [], vias = [];
  const ruas = [-12, -6, 0, 6, 12];
  const ZMAX = 22, ZMIN = -46;
  ruas.forEach((x0, ri) => {
    [-1, 1].forEach(lado => {
      const xs = x0 + lado * 1.2, P = 12;
      for (let zc = ZMAX - 6 - (lado > 0 ? P / 2 : 0) - ri * 1.7; zc > ZMIN + 6; zc -= P) {
        [[0.1, 4.4], [0.3, 3.3], [0.5, 2.2]].forEach(([off, meio]) => {
          const xk = x0 + lado * off, dx = Math.abs(xs - xk);
          const xf = xs + lado * (0.35 + off), pts = [[xf, zc + meio + dx], [xs, zc + meio + dx], [xk, zc + meio], [xk, zc - meio], [xs, zc - meio - dx], [xf, zc - meio - dx]];
          rotas.push(rnd() < 0.5 ? pts : pts.slice().reverse()); vias.push(pts[0], pts[5]);
        });
      }
    });
  });
  rotas.forEach(r => { for (let i = 0; i < r.length - 1; i++) segs.push([r[i], r[i + 1]]); });
  // geometria das trilhas: um quadrilátero por segmento (pontas estendidas para fechar as quinas)
  const pos = [], idx = [];
  segs.forEach(([[ax, az], [bx, bz]]) => {
    const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l, px = -uz * LARG / 2, pz = ux * LARG / 2;
    const e = LARG * 0.45, a = [ax - ux * e, az - uz * e], b = [bx + ux * e, bz + uz * e], n = pos.length / 3;
    pos.push(a[0] + px, 0.004, a[1] + pz, a[0] - px, 0.004, a[1] - pz, b[0] + px, 0.004, b[1] + pz, b[0] - px, 0.004, b[1] - pz);
    idx.push(n, n + 2, n + 1, n + 1, n + 2, n + 3);
  });
  const gT = new THREE.BufferGeometry(); gT.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gT.setIndex(idx); gT.computeVertexNormals();
  const nrm = gT.attributes.normal; for (let i = 0; i < nrm.count; i++) nrm.setXYZ(i, 0, 1, 0);
  const trilhas = new THREE.Mesh(gT, cobre); trilhas.receiveShadow = true; cena.add(trilhas);
  const o3 = new THREE.Object3D();
  // vias: anel de cobre com furo escuro; parte deles brilha (luzinhas da cidade)
  const viaM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.11, 0.11, 0.012, 20), cobre, vias.length);
  const furoM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.045, 0.014, 12), new THREE.MeshBasicMaterial({ color: 0x050505 }), vias.length);
  vias.forEach(([x, z], i) => { o3.position.set(x, 0.006, z); o3.rotation.set(0, 0, 0); o3.scale.set(1, 1, 1); o3.updateMatrix(); viaM.setMatrixAt(i, o3.matrix); o3.position.y = 0.008; o3.updateMatrix(); furoM.setMatrixAt(i, o3.matrix); });
  cena.add(viaM, furoM);

  // ---------- quarteirões: chips (prédios), capacitores (torres), resistores ----------
  const MAXP = 30000; let np = 0;
  const pinos = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), prata, MAXP); pinos.castShadow = true; pinos.receiveShadow = true;
  const pino = (x, z, sx, sz) => { if (np >= MAXP) return; o3.position.set(x, 0.035, z); o3.rotation.set(0, 0, 0); o3.scale.set(sx, 0.07, sz); o3.updateMatrix(); pinos.setMatrixAt(np++, o3.matrix); };
  const add = m => { m.castShadow = m.receiveShadow = true; cena.add(m); return m; };
  function chip(cx, cz, w, d, h, todosLados) {
    const c = add(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, 0.04), preto)); c.position.set(cx, 0.03 + h / 2, cz);
    const passo = 0.17, L = 0.24;
    const nx = Math.floor((w - 0.3) / passo), nz = Math.floor((d - 0.3) / passo);
    for (let i = 0; i < nz; i++) { const z = cz - (nz - 1) * passo / 2 + i * passo; pino(cx - w / 2 - L / 2 + 0.06, z, L, 0.07); pino(cx + w / 2 + L / 2 - 0.06, z, L, 0.07); }
    if (todosLados) for (let i = 0; i < nx; i++) { const x = cx - (nx - 1) * passo / 2 + i * passo; pino(x, cz - d / 2 - L / 2 + 0.06, 0.07, L); pino(x, cz + d / 2 + L / 2 - 0.06, 0.07, L); }
  }
  function capacitor(cx, cz, r, h) {
    const corpo = add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 40), aluminio)); corpo.position.set(cx, h / 2 + 0.25, cz);
    const capa = add(new THREE.Mesh(new THREE.CylinderGeometry(r * 1.04, r * 1.04, 0.28, 40), preto)); capa.position.set(cx, 0.14, cz);
    const tampa = add(new THREE.Mesh(new THREE.TorusGeometry(r * 0.92, 0.03, 8, 40), aluminio)); tampa.rotation.x = Math.PI / 2; tampa.position.set(cx, h + 0.25, cz);
  }
  const nRes = 1400; let nr = 0;
  const resCorpo = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.12, 0.17), preto, nRes), resPonta = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.125, 0.18), prata, nRes * 2);
  resCorpo.castShadow = resPonta.castShadow = true;
  const resistor = (x, z, rot) => { if (nr >= nRes) return; o3.rotation.set(0, rot, 0); o3.scale.set(1, 1, 1); o3.position.set(x, 0.06, z); o3.updateMatrix(); resCorpo.setMatrixAt(nr, o3.matrix); [-1, 1].forEach((s, k) => { o3.position.set(x + Math.cos(rot) * s * 0.17, 0.062, z - Math.sin(rot) * s * 0.17); o3.updateMatrix(); resPonta.setMatrixAt(nr * 2 + k, o3.matrix); }); nr++; };
  for (let r = 0; r < ruas.length - 1; r++) {
    const xa = ruas[r] + 1.45, xb = ruas[r + 1] - 1.45, xm = (xa + xb) / 2, larg = xb - xa;
    for (let z = ZMAX; z > ZMIN; z -= 6) {
      const za = z - 0.6, zb = z - 5.4, zm = (za + zb) / 2, tipo = Math.floor(rnd() * 3);
      if (tipo === 0) { // um chip grande e duas torres
        const s = 2.3 + rnd() * 0.5; chip(xm, za - s / 2 - 0.1, s, s, 0.45, true);
        capacitor(xm - larg * 0.22, zb + 0.75, 0.42, 0.6 + rnd() * 0.4); if (rnd() < 0.5) capacitor(xm + larg * 0.24, zb + 0.6, 0.32, 0.45 + rnd() * 0.3);
        for (let k = 0; k < 3; k++) resistor(xm + (k - 1) * 0.45, zb + 1.75, Math.PI / 2);
      } else if (tipo === 1) { // dois chips médios e uma torre alta
        chip(xm - 0.5, za - 0.8, 1.5, 1.1, 0.36, false); chip(xm + 0.35, zm + 0.05, 1.8, 1.2, 0.4, true);
        capacitor(xm - 0.75, zb + 0.75, 0.5, 0.9 + rnd() * 0.4);
        for (let k = 0; k < 4; k++) resistor(xm + 0.6, zb + 0.4 + k * 0.32, 0);
      } else { // praça de torres e resistores
        capacitor(xm - 0.6, za - 0.7, 0.45, 0.8 + rnd() * 0.4); capacitor(xm - 0.3, zb + 0.9, 0.55, 1.0 + rnd() * 0.3);
        chip(xm + 0.75, za - 1.2, 1.1, 1.1, 0.34, true); chip(xm + 0.75, zb + 1.0, 1.0, 1.0, 0.3, true);
        for (let k = 0; k < 5; k++) resistor(xm - 1.0 + k * 0.4, zm, Math.PI / 2);
      }
    }
  }
  pinos.count = np; resCorpo.count = nr; resPonta.count = nr * 2; cena.add(pinos, resCorpo, resPonta);

  // ---------- pulsos de luz nas trilhas ----------
  const cvG = document.createElement('canvas'); cvG.width = cvG.height = 128; const gg = cvG.getContext('2d');
  const rg = gg.createRadialGradient(64, 64, 0, 64, 64, 64); rg.addColorStop(0, 'rgba(255,255,255,1)'); rg.addColorStop(0.25, 'rgba(255,255,255,0.55)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
  gg.fillStyle = rg; gg.fillRect(0, 0, 128, 128); const tG = new THREE.CanvasTexture(cvG);
  const brilhoMat = new THREE.MeshBasicMaterial({ map: tG, color: 0xff9a2a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const nucleoMat = new THREE.MeshBasicMaterial({ map: tG, color: 0xfff0c0, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const plano = new THREE.PlaneGeometry(1, 1); plano.rotateX(-Math.PI / 2);
  const comp = r => { const c = [0]; for (let i = 1; i < r.length; i++) c.push(c[i - 1] + Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1])); return c; };
  const pulsos = [];
  rotas.forEach((r, i) => {
    const c = comp(r), n = 1 + (rnd() < 0.45 ? 1 : 0);
    for (let k = 0; k < n; k++) {
      const brilho = new THREE.Mesh(plano, brilhoMat), nucleo = new THREE.Mesh(plano, nucleoMat), rastro = new THREE.Mesh(plano, brilhoMat);
      cena.add(brilho, nucleo, rastro);
      pulsos.push({ r, c, brilho, nucleo, rastro, v: 5 + rnd() * 4, f: rnd() * c[c.length - 1] + k * c[c.length - 1] / n });
    }
  });
  // algumas luzes de verdade presas aos pulsos da avenida da câmera (o brilho ilumina os chips vizinhos)
  const luzes = [];
  pulsos.filter(p => Math.abs(p.r[1][0]) < 1).slice(0, 8).forEach(p => { const l = new THREE.PointLight(0xffa040, 5, 3.2, 2); cena.add(l); luzes.push([l, p]); });
  const ponto = (p, s) => { const { r, c } = p; let i = 1; while (i < c.length - 1 && c[i] < s) i++; const a = r[i - 1], b = r[i], f = (s - c[i - 1]) / (c[i] - c[i - 1]); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, Math.atan2(b[0] - a[0], b[1] - a[1])]; };

  // ---------- luz: chave fria baixa (recorta os prédios) + quase nada de ambiente ----------
  const chave = new THREE.DirectionalLight(0xbcd2ff, 1.4); chave.castShadow = true; chave.shadow.mapSize.set(2048, 2048);
  Object.assign(chave.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 50 }); chave.shadow.bias = -0.0004; cena.add(chave, chave.target);
  const quente = new THREE.DirectionalLight(0xffb060, 0.5); quente.position.set(6, 3, -10); cena.add(quente);
  cena.add(new THREE.HemisphereLight(0x3a5a50, 0x050805, 0.35));

  return t => {
    // drone baixo descendo a avenida do meio, com leve balanço
    const z = 13 - t * 2.6, x = Math.sin(t * 0.7) * 0.35, y = 2.3 - t * 0.06;
    camera.position.set(x, y, z); camera.lookAt(x * 0.4 - 0.25, 0, z - 5.4); camera.rotateZ(Math.sin(t * 0.7 + 0.6) * 0.035);
    chave.position.set(x - 7, 9, z - 4); chave.target.position.set(x, 0, z - 6);
    pulsos.forEach(p => {
      const L = p.c[p.c.length - 1], s = (p.f + p.v * t) % L, [px, pz, a] = ponto(p, s);
      const borda = Math.min(1, s / 0.8, (L - s) / 0.8); // nasce e some nos vias
      const [qx, qz] = ponto(p, Math.max(0, s - 0.7));
      p.brilho.position.set(px, 0.02, pz); p.brilho.rotation.y = a; p.brilho.scale.set(0.8 * borda + 0.01, 1, 1.6 * borda + 0.01);
      p.rastro.position.set(qx, 0.018, qz); p.rastro.rotation.y = a; p.rastro.scale.set(0.4 * borda + 0.01, 1, 2.0 * borda + 0.01);
      p.nucleo.position.set(px, 0.024, pz); p.nucleo.rotation.y = a; p.nucleo.scale.set(0.16 * borda + 0.01, 1, 0.42 * borda + 0.01);
    });
    luzes.forEach(([l, p]) => { const L = p.c[p.c.length - 1], s = (p.f + p.v * t) % L, [px, pz] = ponto(p, s); l.position.set(px, 0.35, pz); l.intensity = 7 * Math.min(1, s / 0.8, (L - s) / 0.8); });
  };
}
