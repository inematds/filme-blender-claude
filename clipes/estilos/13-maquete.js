// Maquete branca: tudo em papel cartão e espuma brancos e foscos; UMA só cor, reservada para o que se
// explica (aqui o sol laranja e os raios dele). Cena: o bairro sobe do chão da maquete, casa por casa;
// o sol nasce, as sombras giram e os raios chegam ao telhado da casa do meio ("o caminho da energia").
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
export const duracao = 6;
export function montar(THREE, { cena, camera, renderer }) {
  const FUNDO = 0xd2d2d6;
  cena.background = new THREE.Color(FUNDO); cena.fog = new THREE.Fog(FUNDO, 26, 60);
  renderer.toneMappingExposure = 1.65;
  const rnd = (() => { let s = 31; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

  // grão fino de espuma/cartão como relevo
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 14000; i++) { const v = 90 + rnd() * 80; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(rnd() * 256, rnd() * 256, 1.5, 1.5); }
  const grao = new THREE.CanvasTexture(cv); grao.wrapS = grao.wrapT = THREE.RepeatWrapping; grao.repeat.set(3, 3);
  const branco = new THREE.MeshStandardMaterial({ color: 0xf3f3f1, roughness: 0.95, bumpMap: grao, bumpScale: 0.6 });
  const espuma = new THREE.MeshStandardMaterial({ color: 0xf6f6f4, roughness: 1, bumpMap: grao, bumpScale: 1.6 });
  const vao = new THREE.MeshStandardMaterial({ color: 0xc9c9cc, roughness: 0.9 });
  const sombras = o => { o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };

  // chão do estúdio + prancha da maquete com ruas (lotes um pouco mais altos que a rua)
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ color: 0x55555e, opacity: 0.22 })); // fundo infinito: só a sombra aparece
  chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.add(chao);
  const prancha = sombras(new THREE.Mesh(new RoundedBoxGeometry(11, 0.3, 7.6, 3, 0.04), branco)); prancha.position.y = 0.15; cena.add(prancha);
  const TOPO = 0.3, LOTE = 0.06;
  const lotes = [[-3.1, -1.9, 4.2, 3.0], [2.0, -1.9, 5.4, 3.0], [-3.1, 2.0, 4.2, 2.8], [2.0, 2.0, 5.4, 2.8]].map(([x, z, w, d]) => {
    const m = sombras(new THREE.Mesh(new RoundedBoxGeometry(w, LOTE * 2, d, 2, 0.03), branco)); m.position.set(x, TOPO, z); cena.add(m); return m;
  });
  const CHAO = TOPO + LOTE; // nível em cima do lote

  // peças do bairro: cada uma é um grupo que sobe de dentro da prancha
  const pecas = [];
  const peca = (grupo, x, z, h, ini, rot = 0) => { grupo.position.set(x, CHAO, z); grupo.rotation.y = rot; cena.add(sombras(grupo)); pecas.push({ grupo, h, ini }); return grupo; };
  function casa(w, d, hp, hr, { porta = true } = {}) {
    const gr = new THREE.Group();
    const corpo = new THREE.Mesh(new THREE.BoxGeometry(w, hp, d), branco); corpo.position.y = hp / 2; gr.add(corpo);
    const ov = 0.12, sh = new THREE.Shape(); sh.moveTo(-w / 2 - ov, 0); sh.lineTo(w / 2 + ov, 0); sh.lineTo(0, hr); sh.closePath();
    const tg = new THREE.ExtrudeGeometry(sh, { depth: d + ov * 2, bevelEnabled: false }); tg.translate(0, 0, -(d + ov * 2) / 2);
    const telhado = new THREE.Mesh(tg, branco); telhado.position.y = hp; gr.add(telhado);
    const nj = Math.max(1, Math.floor(w / 0.9));
    for (let i = 0; i < nj; i++) { // janelas: rebaixo cinza-claro na fachada
      const jx = -w / 2 + (i + 0.5) * w / nj; if (porta && i === Math.floor(nj / 2)) continue;
      const j = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.02), vao); j.position.set(jx, hp * 0.58, d / 2 + 0.005); gr.add(j);
    }
    if (porta) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.68, 0.02), vao); p.position.set(-w / 2 + (Math.floor(nj / 2) + 0.5) * w / nj, 0.34, d / 2 + 0.005); gr.add(p); }
    return { gr, telhado, h: hp + hr };
  }
  function predio(w, d, andares) {
    const gr = new THREE.Group(), ha = 0.42;
    const corpo = new THREE.Mesh(new THREE.BoxGeometry(w, andares * ha, d), branco); corpo.position.y = andares * ha / 2; gr.add(corpo);
    for (let a = 1; a <= andares; a++) { // laje saliente a cada andar
      const l = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.04, d + 0.08), branco); l.position.y = a * ha - 0.02; gr.add(l);
      if (a < andares) for (let i = 0; i < 3; i++) { const j = new THREE.Mesh(new THREE.BoxGeometry(w * 0.22, 0.2, 0.02), vao); j.position.set((i - 1) * w * 0.3, a * ha - 0.24, d / 2 + 0.005); gr.add(j); }
    }
    return { gr, h: andares * ha };
  }
  function arvore(esc = 1) {
    const gr = new THREE.Group();
    const tronco = new THREE.Mesh(new THREE.CylinderGeometry(0.05 * esc, 0.07 * esc, 0.7 * esc, 12), espuma); tronco.position.y = 0.35 * esc; gr.add(tronco);
    [[0, 0.95, 0, 0.42], [-0.28, 0.78, 0.1, 0.26], [0.26, 0.82, -0.05, 0.28]].forEach(([x, y, z, r]) => {
      const b = new THREE.Mesh(new THREE.SphereGeometry(r * esc, 28, 20), espuma); b.position.set(x * esc, y * esc, z * esc); gr.add(b);
    });
    return { gr, h: 1.4 * esc };
  }
  const moita = r => { const gr = new THREE.Group(); const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), espuma); gr.add(m); return { gr, h: r }; };

  // bairro: a casa do meio (alvo do sol) em destaque, vizinhos em volta
  const alvo = casa(2.2, 1.6, 1.0, 0.75); peca(alvo.gr, 2.0, -1.9, alvo.h, 1.1);
  const lista = [
    [casa(1.4, 1.2, 0.8, 0.55), -3.9, -2.0, 0.5],
    [casa(1.2, 1.1, 0.7, 0.5), -2.3, -1.6, 0.7],
    [predio(1.3, 1.3, 5), 4.1, -2.3, 0.9],
    [predio(1.6, 1.2, 3), -2.6, 2.1, 1.3],
    [casa(1.3, 1.1, 0.8, 0.5), -4.3, 2.0, 1.5, 0.0],
    [predio(1.2, 1.2, 4), 0.5, 2.1, 1.6],
    [casa(1.5, 1.2, 0.8, 0.55), 2.3, 2.1, 1.75],
    [casa(1.2, 1.0, 0.7, 0.45), 4.0, 2.2, 1.9],
  ];
  lista.forEach(([o, x, z, ini]) => peca(o.gr, x, z, o.h, ini));
  [[0.4, -1.0, 1.0], [-1.3, -2.6, 0.8], [3.8, -0.8, 0.8], [-0.9, 1.4, 0.9], [-1.2, 2.9, 0.7], [1.3, 2.9, 0.7], [-4.8, -0.9, 0.7]].forEach(([x, z, e], k) => { const a = arvore(e); peca(a.gr, x, z, a.h, 2.0 + k * 0.12); });
  [[0.9, -0.85, 0.22], [3.2, -0.75, 0.18], [-3.3, -0.85, 0.2], [3.3, 3.0, 0.2], [-3.5, 3.0, 0.18]].forEach(([x, z, r], k) => { const m = moita(r); peca(m.gr, x, z, m.h, 2.3 + k * 0.1); });

  // a única cor: o sol laranja e os raios que chegam ao telhado da casa do meio
  const LAR = 0xff7a12;
  const sol = new THREE.Mesh(new THREE.SphereGeometry(0.6, 40, 30), new THREE.MeshBasicMaterial({ color: LAR, toneMapped: false })); cena.add(sol);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.85, 32, 24), new THREE.MeshBasicMaterial({ color: 0xffa04a, transparent: true, opacity: 0.25, depthWrite: false, toneMapped: false })); cena.add(halo);
  const raioMat = new THREE.MeshBasicMaterial({ color: 0xff8a2a, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false });
  const telhadoAlvo = [[1.2, 1.62, -2.5], [1.6, 1.86, -2.15], [1.4, 1.74, -1.8], [1.2, 1.62, -1.45], [1.6, 1.86, -1.15]].map(v => new THREE.Vector3(...v));
  const raios = telhadoAlvo.map(() => { const gr = new THREE.Group(); const geo = new THREE.CylinderGeometry(0.05, 0.16, 1, 16, 1, true); geo.rotateX(Math.PI / 2); geo.translate(0, 0, 0.5); gr.add(new THREE.Mesh(geo, raioMat)); cena.add(gr); return gr; });
  const brasa = new THREE.SpotLight(LAR, 0, 0, 0.32, 0.8); brasa.target.position.set(2.0, 1.6, -1.9); cena.add(brasa, brasa.target);

  // luz: o sol direcional segue a bola laranja; céu branco suave de preenchimento
  const luz = new THREE.DirectionalLight(0xfff6ee, 2.3); luz.castShadow = true; luz.shadow.mapSize.set(2048, 2048); luz.shadow.radius = 5;
  luz.shadow.bias = -0.0004; Object.assign(luz.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 40 }); cena.add(luz, luz.target);
  cena.add(new THREE.HemisphereLight(0xffffff, 0xd8d8dc, 1.35));
  camera.fov = 32; camera.updateProjectionMatrix();

  const sobe = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);
  const mola = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.cos(x * Math.PI * 2.2) * Math.exp(-x * 6);
  const ps = new THREE.Vector3(), ds = new THREE.Vector3(), lado = new THREE.Vector3(), ini = new THREE.Vector3(), cima = new THREE.Vector3(0, 1, 0);
  return t => {
    pecas.forEach(({ grupo, h, ini }) => { const e = sobe((t - ini) / 0.9); grupo.position.y = CHAO - (1 - e) * (h + 0.6); grupo.visible = e > 0; });
    lotes.forEach((l, k) => { const e = sobe((t - 0.1 - k * 0.08) / 0.5); l.position.y = TOPO - (1 - e) * 0.08; });
    // sol: sobe num arco atrás à esquerda
    const u = Math.min(1, Math.max(0, (t - 0.2) / 5.6));
    const ang = 0.25 + u * 0.55;
    ps.set(-5.6 + u * 1.4, 1.9 + Math.sin(ang) * 3.2, -4.4); sol.position.copy(ps); halo.position.copy(ps);
    luz.position.copy(ps).multiplyScalar(2.2); luz.position.y = ps.y * 2.2 + 2; luz.target.position.set(0, 0, 0);
    // raios: crescem do sol até o telhado e o telhado esquenta de laranja
    raios.forEach((r, k) => {
      const f = Math.max(1e-3, sobe((t - 3.2 - k * 0.12) / 0.8));
      const alvoP = telhadoAlvo[k]; ds.copy(alvoP).sub(ps).normalize();
      lado.crossVectors(ds, cima).normalize(); // raios saem de pontos diferentes da borda do sol: leque
      ini.copy(ps).addScaledVector(lado, (k - 2) * 0.2).addScaledVector(ds, 0.5);
      const L = ini.distanceTo(alvoP); r.position.copy(ini); r.lookAt(alvoP); r.scale.set(1, 1, L * f); r.visible = t > 3.2 + k * 0.12;
    });
    brasa.position.copy(ps); brasa.intensity = 40 * sobe((t - 3.8) / 1.0);
    const a = 0.6 - t * 0.03, R = 15.2 - t * 0.28;
    camera.position.set(Math.sin(a) * R, 6.6 - t * 0.15, Math.cos(a) * R); camera.lookAt(-0.9, 1.9, -0.9);
  };
}
