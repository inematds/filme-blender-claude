// Néon na parede: tubos de vidro curvados (núcleo quase branco + brilho colorido em camadas aditivas),
// presos por suportes numa parede de tijolo escuro; chão molhado que reflete; quase nenhuma luz de fora.
// Cena: a lâmpada da ideia acende por partes — rosca, bulbo, filamento e depois os raios em volta —,
// cada parte com piscada curta, como ligada na tomada; a câmera faz um travelling lateral e o reflexo anda no chão.
export const duracao = 6;
export function montar(THREE, { cena, camera, renderer }) {
  cena.background = new THREE.Color(0x000000);
  renderer.toneMappingExposure = 1.0;
  const rnd = (() => { let s = 23; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

  // ---- parede de tijolo escuro (cor + relevo do rejunte), feita num canvas
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const g = cv.getContext('2d');
  const bv = document.createElement('canvas'); bv.width = 1024; bv.height = 512; const b = bv.getContext('2d');
  g.fillStyle = '#0b0b0c'; g.fillRect(0, 0, 1024, 512); b.fillStyle = '#000'; b.fillRect(0, 0, 1024, 512);
  const fil = 12, alt = 512 / fil, larg = 128;
  for (let r = 0; r < fil; r++) for (let c = -1; c < 9; c++) {
    const x = c * larg + (r % 2 ? larg / 2 : 0), y = r * alt, v = 34 + rnd() * 34;
    g.fillStyle = `rgb(${v},${v * 0.97},${v * 0.95})`; g.fillRect(x + 3, y + 3, larg - 6, alt - 6);
    for (let k = 0; k < 40; k++) { const w = 20 + rnd() * 30; g.fillStyle = `rgba(0,0,0,${rnd() * 0.25})`; g.fillRect(x + 3 + rnd() * (larg - 10), y + 3 + rnd() * (alt - 10), 3, 3); b.fillStyle = `rgb(${w * 5},${w * 5},${w * 5})`; }
    b.fillStyle = `rgb(${200 + rnd() * 40},${200 + rnd() * 40},${200 + rnd() * 40})`; b.fillRect(x + 4, y + 4, larg - 8, alt - 8);
  }
  for (let i = 0; i < 20000; i++) { const v = rnd() * 255; b.fillStyle = `rgba(${v},${v},${v},0.25)`; b.fillRect(rnd() * 1024, rnd() * 512, 2, 2); }
  const texCor = new THREE.CanvasTexture(cv), texRel = new THREE.CanvasTexture(bv);
  texCor.colorSpace = THREE.SRGBColorSpace;
  [texCor, texRel].forEach(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(7.5, 3); t.anisotropy = 8; });
  const parede = new THREE.Mesh(new THREE.PlaneGeometry(30, 6), new THREE.MeshStandardMaterial({ map: texCor, bumpMap: texRel, bumpScale: 3, roughness: 0.55 }));
  parede.position.set(0, 3, 0); cena.add(parede);

  // ---- chão molhado: escuro e meio transparente; por baixo dele fica a cópia espelhada do néon (o reflexo)
  const pv = document.createElement('canvas'); pv.width = pv.height = 512; const p = pv.getContext('2d');
  p.fillStyle = 'rgb(150,150,150)'; p.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 40; i++) { // poças: mais transparentes = refletem mais
    const x = rnd() * 512, y = rnd() * 512, r = 30 + rnd() * 110, gr = p.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(40,40,40,0.9)'); gr.addColorStop(1, 'rgba(40,40,40,0)'); p.fillStyle = gr; p.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  for (let i = 0; i < 9000; i++) { const v = 90 + rnd() * 120; p.fillStyle = `rgba(${v},${v},${v},0.3)`; p.fillRect(rnd() * 512, rnd() * 512, 2, 2); }
  const texPoca = new THREE.CanvasTexture(pv); texPoca.wrapS = texPoca.wrapT = THREE.RepeatWrapping; texPoca.repeat.set(4, 2);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(30, 14), new THREE.MeshStandardMaterial({ color: 0x1a1a1f, roughness: 0.3, metalness: 0.1, transparent: true, alphaMap: texPoca, depthWrite: true }));
  chao.rotation.x = -Math.PI / 2; chao.position.set(0, 0, 7); chao.renderOrder = 1; cena.add(chao);
  cena.add(new THREE.AmbientLight(0x8090ff, 0.12));

  // ---- desenho do néon: lâmpada de ideia (rosca, bulbo, filamento) e raios curtos em volta
  const Z = 0.2, V3 = (x, y) => new THREE.Vector3(x, y, Z), reta = (a, b) => new THREE.LineCurve3(V3(...a), V3(...b));
  const BX = 0, BY = 2.45, BR = 1.0; // centro e raio do bulbo
  const bulbo = [[-0.4, 1.3]];
  for (let k = 0; k <= 40; k++) { const a = (-120 - k * 300 / 40) * Math.PI / 180; bulbo.push([BX + Math.cos(a) * BR, BY + Math.sin(a) * BR]); }
  bulbo.push([0.4, 1.3]);
  const filamento = [[-0.28, 1.35], [-0.28, 2.0], [-0.17, 2.3], [-0.06, 2.0], [0.06, 2.3], [0.17, 2.0], [0.28, 2.3], [0.28, 1.35]];
  const partes = [ // { curva, cor, ini, raio, forca }
    { curva: reta([-0.44, 1.2], [0.44, 1.2]), cor: 0x6fd8ff, ini: 0.05, raio: 1 },          // rosca: acende já no começo
    { curva: reta([-0.4, 1.0], [0.4, 1.0]), cor: 0x6fd8ff, ini: 0.3, raio: 1 },
    { curva: reta([-0.34, 0.8], [0.34, 0.8]), cor: 0x6fd8ff, ini: 0.55, raio: 1 },
    { curva: reta([-0.16, 0.64], [0.16, 0.64]), cor: 0x6fd8ff, ini: 0.75, raio: 1 },
    { curva: new THREE.CatmullRomCurve3(bulbo.map(p => V3(...p)), false, 'centripetal'), cor: 0xffd23a, ini: 1.1, raio: 1.15, forte: true },
    { curva: new THREE.CatmullRomCurve3(filamento.map(p => V3(...p)), false, 'centripetal', 0.1), cor: 0xff7a1c, ini: 2.0, raio: 0.8 },
  ];
  const coresRaio = [0xff3df0, 0xffe12e, 0x22c8ff, 0x35ff5a, 0xff8a1c, 0xb43cff, 0xff2a5a];
  coresRaio.forEach((c, i) => { // raios curtos em leque por cima do bulbo
    const a = (165 - i * 25) * Math.PI / 180;
    partes.push({ curva: reta([BX + Math.cos(a) * 1.35, BY + Math.sin(a) * 1.35], [BX + Math.cos(a) * 1.8, BY + Math.sin(a) * 1.8]), cor: c, ini: 2.7 + i * 0.22, raio: 1 });
  });

  // camadas: núcleo opaco quase branco + cascas aditivas com brilho que some na borda (sem bloom)
  const brilho = (cor) => new THREE.ShaderMaterial({
    uniforms: { cor: { value: new THREE.Color(cor) }, op: { value: 0 }, pot: { value: 2 } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 cor; uniform float op; uniform float pot; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(abs(dot(normalize(vN), normalize(vV))), pot); gl_FragColor = vec4(cor * f * op, 1.0); }',
    transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
  });
  const camadas = [[1, 1, 0], [2.2, 0.9, 1.6], [5, 0.45, 2.2], [12, 0.22, 2.6]]; // [raio×, força, queda na borda]
  function montarNeon(pai, fator) {
    return partes.map(pt => {
      const r0 = 0.032 * pt.raio, seg = pt.fechada ? 160 : 90, its = [];
      camadas.forEach(([k, op, pot], j) => {
        const mat = j === 0 ? new THREE.MeshBasicMaterial({ color: 0x1a1a1e, toneMapped: false }) : brilho(pt.cor);
        if (j) mat.uniforms.pot.value = pot;
        const m = new THREE.Mesh(new THREE.TubeGeometry(pt.curva, seg, r0 * k, j === 0 ? 10 : 16, !!pt.fechada), mat);
        m.renderOrder = j === 0 ? 0 : 2; pai.add(m); its.push({ mat, op: op * fator * (pt.fraca ? 0.6 : 1), nucleo: j === 0 });
      });
      return its;
    });
  }
  const neon = new THREE.Group(); cena.add(neon);
  const reflexo = new THREE.Group(); reflexo.scale.y = -0.3; cena.add(reflexo); // reflexo no chão: só o brilho, achatado (o chão molhado borra e encurta)
  const mats = montarNeon(neon, 1), matsR = montarNeon(reflexo, 0.9);
  reflexo.children.forEach(m => { if (m.renderOrder === 0) m.visible = false; m.renderOrder = -1; }); // desenhado antes do chão // sem núcleo nítido no reflexo

  // suportes de acrílico com parafuso, encostados na parede
  const acrilico = new THREE.MeshStandardMaterial({ color: 0xcfd8e6, roughness: 0.15, transparent: true, opacity: 0.55 });
  const parafuso = new THREE.MeshStandardMaterial({ color: 0x9aa0a8, roughness: 0.3, metalness: 0.9 });
  const suporte = (x, y, e = 1) => {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.13 * e, 0.26 * e, Z + 0.06), acrilico); s.position.set(x, y, (Z + 0.06) / 2); cena.add(s);
    const pz = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.02, 12), parafuso); pz.rotation.x = Math.PI / 2; pz.position.set(x, y + 0.08, Z + 0.07); cena.add(pz);
  };
  suporte(BX, BY + BR + 0.02); suporte(BX - BR - 0.02, BY); suporte(BX + BR + 0.02, BY); suporte(0.47, 1.0); suporte(-0.47, 1.0);
  coresRaio.forEach((_, i) => { const a = (165 - i * 25) * Math.PI / 180; suporte(BX + Math.cos(a) * 1.575, BY + Math.sin(a) * 1.575, 0.6); }); // cada raio preso na parede
  // fio de força: do prisma até o chão (ligado na tomada), e um eletroduto na parede
  const fio = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.62, 0.17], [0.02, 0.4, 0.1], [0.06, 0.12, 0.07], [0.25, 0.03, 0.18], [1.4, 0.03, 0.4]].map(v => new THREE.Vector3(...v))), 40, 0.022, 8), new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.4 }));
  cena.add(fio);
  const tubo = new THREE.MeshStandardMaterial({ color: 0x3a3d44, roughness: 0.35, metalness: 0.8 });
  const eletro = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-4.0, 0, 0.06], [-4.0, 3.9, 0.06], [-3.85, 4.15, 0.06], [-3.6, 4.2, 0.06], [-1.6, 4.2, 0.06]].map(v => new THREE.Vector3(...v))), 60, 0.045, 10), tubo);
  cena.add(eletro);

  // a luz que os tubos jogam na parede e no chão
  const luzes = partes.map(pt => {
    const m = pt.curva.getPoint(0.5), l = new THREE.PointLight(pt.cor, 0, 7, 2);
    l.position.set(Math.min(m.x, 5.5), Math.max(m.y, 0.5), 0.7); cena.add(l); return { l, forca: pt.forte ? 4 : 1.6 };
  });

  // liga com piscada curta: acende, apaga, acende fraco, firma; depois um zumbido mínimo
  const ligado = (t, ini, k) => {
    const d = t - ini; if (d < 0) return 0;
    if (d < 0.05) return 1; if (d < 0.13) return 0.08; if (d < 0.18) return 0.9; if (d < 0.3) return 0.2;
    return Math.min(1, 0.55 + (d - 0.3) * 3) * (1 + Math.sin(t * 97 + k * 3.1) * 0.025);
  };
  const off = new THREE.Color(0x1a1a1e), quente = new THREE.Color();
  return t => {
    partes.forEach((pt, i) => {
      const k = ligado(t, pt.ini, i);
      quente.copy(off).lerp(new THREE.Color(pt.cor).lerp(new THREE.Color(0xffffff), 0.72), k);
      [mats[i], matsR[i]].forEach((lista, r) => lista.forEach(it => { if (it.nucleo) it.mat.color.copy(quente).multiplyScalar(r ? 0.7 : 1); else it.mat.uniforms.op.value = it.op * k; }));
      luzes[i].l.intensity = luzes[i].forca * k;
    });
    const x = -0.9 + t * 0.3;
    camera.position.set(x, 0.7, 8.2); camera.lookAt(x * 0.45, 1.85, 0);
  };
}
