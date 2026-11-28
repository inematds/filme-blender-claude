// Vista explodida: o produto se abre ao longo do PRÓPRIO eixo e cada peça para no ar; material real do produto
// (latão, borracha, plástico transparente, metal), fundo claro sem emenda, círculo numerado com linha fina em cada peça.
// Cena: a caneta deitada na mesa sobe, se abre em 10 peças ("o que tem dentro"), as peças ganham número, e tudo volta.
// Só algarismos na imagem (iguais em PT/EN/ES), sem nome de peça.
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
export const duracao = 6;
export function montar(THREE, { cena, camera, renderer }) {
  const pm = new THREE.PMREMGenerator(renderer);
  cena.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  cena.environmentIntensity = 0.55;
  renderer.toneMappingExposure = 1.0;

  // fundo claro sem emenda: gradiente vertical atrás de tudo + chão que só recebe sombra
  const cv = document.createElement('canvas'); cv.width = 16; cv.height = 512; const g = cv.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#f4f5f7'); gr.addColorStop(1, '#d9dbdf');
  g.fillStyle = gr; g.fillRect(0, 0, 16, 512);
  const fundoTex = new THREE.CanvasTexture(cv); fundoTex.colorSpace = THREE.SRGBColorSpace; cena.background = fundoTex;
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ color: 0x3a3f4a, opacity: 0.28 }));
  chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.add(chao);

  // materiais "do produto"
  const latao = new THREE.MeshPhysicalMaterial({ color: 0xd9a441, metalness: 1, roughness: 0.22 });
  const aco = new THREE.MeshPhysicalMaterial({ color: 0xe4e7ea, metalness: 1, roughness: 0.12 });
  const azul = new THREE.MeshPhysicalMaterial({ color: 0x1f47c8, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.15 });
  const branco = new THREE.MeshPhysicalMaterial({ color: 0xf2f2ee, roughness: 0.35, clearcoat: 0.4 });
  const tinta = new THREE.MeshPhysicalMaterial({ color: 0x2a4fd8, roughness: 0.3, clearcoat: 0.6 });
  // borracha com sulcos diagonais (bumpMap desenhado)
  const cb = document.createElement('canvas'); cb.width = cb.height = 256; const gb = cb.getContext('2d');
  gb.fillStyle = '#808080'; gb.fillRect(0, 0, 256, 256); gb.strokeStyle = '#202020'; gb.lineWidth = 9;
  for (let k = -8; k < 16; k++) { gb.beginPath(); gb.moveTo(k * 26, 0); gb.lineTo(k * 26 + 120, 256); gb.stroke(); }
  const sulco = new THREE.CanvasTexture(cb); sulco.wrapS = sulco.wrapT = THREE.RepeatWrapping; sulco.repeat.set(3, 1);
  const borracha = new THREE.MeshPhysicalMaterial({ color: 0x1b1c1f, roughness: 0.7, bumpMap: sulco, bumpScale: 3 });
  // plástico transparente comum (sem transmission: o chão de sombra sumiria atrás dele)
  const claro = new THREE.MeshPhysicalMaterial({ color: 0xc9d8ea, roughness: 0.06, transparent: true, opacity: 0.5, depthWrite: false, clearcoat: 1, side: THREE.DoubleSide, envMapIntensity: 1.6 });
  const roscaMat = new THREE.MeshPhysicalMaterial({ color: 0xa9bdd4, roughness: 0.1, transparent: true, opacity: 0.75, depthWrite: false });

  // peças em grupos com o eixo da caneta em X; posição "montada" (a) e "explodida" (b) do centro
  const pecas = [];
  const peca = (grupo, a, b, alturaNumero) => { grupo.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = true; }); pecas.push({ grupo, a, b: 0.5 + (b - 0.5) * 0.9, h: alturaNumero }); cena.add(grupo); return grupo; };
  const cilX = (r1, r2, comp, mat, seg = 48, aberto = false) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r2, r1, comp, seg, 1, aberto), mat); m.rotation.z = -Math.PI / 2; return m; }; // r1 à esquerda, r2 à direita
  const roscas = (grupo, x0, x1, r) => { for (let x = x0; x <= x1; x += 0.07) { const an = new THREE.Mesh(new THREE.TorusGeometry(r, 0.012, 6, 40), roscaMat); an.rotation.y = Math.PI / 2; an.position.x = x; grupo.add(an); } };

  const aroMat = new THREE.MeshPhysicalMaterial({ color: 0xb8c9dc, roughness: 0.15, transparent: true, opacity: 0.85, depthWrite: false });
  const aros = (grupo, comp, r) => [-1, 1].forEach(sx => { const a = new THREE.Mesh(new THREE.TorusGeometry(r, 0.022, 8, 48), aroMat); a.rotation.y = Math.PI / 2; a.position.x = sx * comp / 2; grupo.add(a); });
  // 1 esfera da ponta
  { const G = new THREE.Group(); G.add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 24, 16), aco)); peca(G, -3.6, -6.5, 0.75); }
  // 2 ponteira de latão (cone)
  { const G = new THREE.Group(); G.add(cilX(0.07, 0.24, 0.48, latao)); const aro = cilX(0.25, 0.25, 0.05, latao); aro.position.x = 0.22; G.add(aro); peca(G, -3.32, -5.75, 1.2); }
  // 3 empunhadura de borracha
  { const G = new THREE.Group(); G.add(cilX(0.33, 0.34, 1.2, borracha, 64)); peca(G, -2.48, -4.5, 1.45); }
  // 4 bucha transparente com rosca
  { const G = new THREE.Group(); G.add(cilX(0.29, 0.29, 0.7, claro, 48, true)); roscas(G, -0.32, 0.32, 0.29); aros(G, 0.7, 0.29); peca(G, -1.53, -3.05, 1.35); }
  // 5 carga: tubo azul + ponta metálica
  { const G = new THREE.Group(); const tubo = cilX(0.07, 0.07, 2.9, tinta, 24); tubo.position.x = 0.15; G.add(tubo);
    const pt = cilX(0.015, 0.07, 0.3, aco, 24); pt.position.x = -1.45; G.add(pt); const fim = cilX(0.075, 0.075, 0.25, branco, 24); fim.position.x = 1.55; G.add(fim); peca(G, -0.2, -0.55, 1.2); }
  // 6 mola
  { const G = new THREE.Group(); const pts = []; for (let i = 0; i <= 240; i++) { const u = i / 240, a = u * Math.PI * 2 * 9; pts.push(new THREE.Vector3(-0.25 + u * 0.5, Math.cos(a) * 0.11, Math.sin(a) * 0.11)); }
    G.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, 0.014, 8), aco)); peca(G, -0.95, 1.65, 1.3); }
  // 7 corpo transparente
  { const G = new THREE.Group(); G.add(cilX(0.3, 0.3, 2.8, claro, 64, true)); const fundo = cilX(0.3, 0.3, 0.02, claro); fundo.position.x = 1.39; G.add(fundo); roscas(G, -1.38, -1.1, 0.305); aros(G, 2.8, 0.3); peca(G, 0.2, 3.7, 1.55); }
  // 8 tampa azul com clipe
  { const G = new THREE.Group(); G.add(cilX(0.32, 0.32, 0.7, azul, 64)); const ponte = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.14), azul); ponte.position.set(0.15, 0.36, 0); G.add(ponte);
    const clipe = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.06, 0.16), azul); clipe.position.set(-0.47, 0.41, 0); G.add(clipe);
    const pe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.07, 0.17), azul); pe.position.set(-1.12, 0.36, 0); G.add(pe); peca(G, 1.95, 5.85, 1.7); }
  // 9 êmbolo branco
  { const G = new THREE.Group(); G.add(cilX(0.13, 0.13, 0.45, branco, 32)); const fl = cilX(0.22, 0.22, 0.06, branco, 32); fl.position.x = 0.05; G.add(fl); peca(G, 2.52, 6.75, 1.5); }
  // 10 botão azul
  { const G = new THREE.Group(); G.add(cilX(0.18, 0.18, 0.42, azul, 32)); peca(G, 2.96, 7.55, 1.75); }

  // círculo numerado + linha fina até a peça (só algarismos)
  const marcas = pecas.map((p, i) => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const q = c.getContext('2d');
    q.fillStyle = '#1b3fae'; q.beginPath(); q.arc(64, 64, 58, 0, Math.PI * 2); q.fill();
    q.strokeStyle = '#ffffff'; q.lineWidth = 6; q.beginPath(); q.arc(64, 64, 52, 0, Math.PI * 2); q.stroke();
    q.fillStyle = '#ffffff'; q.font = `bold ${i === 9 ? 56 : 66}px sans-serif`; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(String(i + 1), 64, 68);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, toneMapped: false, transparent: true, depthWrite: false })); s.scale.setScalar(0.62); cena.add(s);
    const lg = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const l = new THREE.Line(lg, new THREE.LineBasicMaterial({ color: 0x1b3fae, transparent: true, toneMapped: false })); cena.add(l);
    return { s, l };
  });

  // luz de estúdio de produto: chave grande e suave + preenchimento
  const chave = new THREE.DirectionalLight(0xffffff, 2.2); chave.position.set(-3, 12, 6); chave.target.position.set(0.5, 0, 0);
  chave.castShadow = true; chave.shadow.mapSize.set(2048, 2048); chave.shadow.radius = 10; chave.shadow.blurSamples = 16;
  Object.assign(chave.shadow.camera, { left: -10, right: 10, top: 6, bottom: -6, near: 1, far: 30 }); chave.shadow.bias = -0.0004; cena.add(chave, chave.target);
  const fill = new THREE.DirectionalLight(0xe8f0ff, 0.8); fill.position.set(6, 3, 8); cena.add(fill);
  cena.add(new THREE.HemisphereLight(0xffffff, 0xd0d4da, 0.6));
  camera.fov = 30; camera.updateProjectionMatrix();

  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
  const easeIO = x => x <= 0 ? 0 : x >= 1 ? 1 : (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
  const R = 0.34; // raio da empunhadura: deitada, a caneta encosta no chão com o eixo a esta altura

  return t => {
    // altura do eixo: deitada no chão → sobe enquanto abre → desce e pousa de novo
    const sobe = easeIO((t - 0.7) / 0.9) * (1 - easeIO((t - 4.9) / 0.75));
    const y = R + sobe * 1.25;
    pecas.forEach((p, i) => {
      const d = Math.abs(i - 4.5);                              // de dentro para fora ao abrir, de fora para dentro ao fechar
      const abre = easeIO((t - 1.15 - d * 0.05) / 1.1);
      const fecha = easeIO((t - 3.95 - (4.5 - d) * 0.05) / 1.05);
      const e = abre * (1 - fecha);
      p.grupo.position.set(p.a + (p.b - p.a) * e, y, 0);
      p.e = e;
    });
    const nm = ease((t - 2.1) / 0.5) * (1 - ease((t - 3.75) / 0.35));
    marcas.forEach((m, i) => {
      const p = pecas[i], x = p.grupo.position.x, f = ease((nm * 1.6) - i * 0.06);
      const topo = new THREE.Vector3(x, y + p.h, 0), base = new THREE.Vector3(x, y + 0.36, 0);
      m.s.position.copy(topo); m.s.material.opacity = f; m.s.visible = f > 0.01; m.s.scale.setScalar(0.62 * (0.7 + 0.3 * f));
      const pos = m.l.geometry.attributes.position; pos.setXYZ(0, base.x, base.y, 0); pos.setXYZ(1, topo.x, topo.y - 0.3, 0); pos.needsUpdate = true;
      m.l.material.opacity = f; m.l.visible = f > 0.01;
    });
    // câmera: lente de produto, sobe e afasta um pouco quando a caneta abre, desliza de lado
    const ab = easeIO((t - 0.9) / 1.6) * (1 - easeIO((t - 4.3) / 1.3));
    const cx = -0.3 + 0.7 * ab + (t - 3) * 0.06;
    camera.position.set(cx - 3.6, 2.0 + ab * 1.5, 7.6 + ab * 7.8);
    camera.lookAt(cx + 0.1, 0.35 + ab * 1.1, 0);
  };
}
