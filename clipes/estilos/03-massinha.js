// Massinha (stop-motion): tudo gordinho e sem aresta viva, marcas de dedo no relevo,
// luz de mesa (chave suave + rebatedor), câmera fixa, 12 poses por segundo com tremor mínimo entre poses.
// Cena: um bonequinho de massinha empilha moedas e as pilhas crescem (dinheiro que cresce).
import { RoundedBoxGeometry } from 'three/addons/RoundedBoxGeometry.js';
export const duracao = 6;
export function montar(THREE, { cena, camera, renderer }) {
  cena.background = new THREE.Color(0xe8d9c4);
  const rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();

  // relevo de "digitais": textura de ruído fino com arcos, vira bumpMap em todo material
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 9000; i++) { const v = 100 + rnd() * 60; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(rnd() * 512, rnd() * 512, 2, 2); }
  g.lineWidth = 1.4;
  for (let k = 0; k < 14; k++) {
    const cx = rnd() * 512, cy = rnd() * 512;
    for (let r = 6; r < 60; r += 4) { g.strokeStyle = `rgba(${rnd() < 0.5 ? 60 : 190},${rnd() < 0.5 ? 60 : 190},128,0.35)`; g.beginPath(); g.arc(cx, cy, r, rnd() * 3, rnd() * 3 + 2.5); g.stroke(); }
  }
  const relevo = new THREE.CanvasTexture(cv); relevo.wrapS = relevo.wrapT = THREE.RepeatWrapping; relevo.repeat.set(2, 2);
  const massa = cor => new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.62, bumpMap: relevo, bumpScale: 4.5, sheen: 0.4, sheenColor: new THREE.Color(0xffffff), sheenRoughness: 0.8 });
  // deforma um pouco a geometria para nada ficar perfeito
  const torto = (geo, f = 0.04) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (1 + (rnd() - 0.5) * f), p.getY(i) * (1 + (rnd() - 0.5) * f), p.getZ(i) * (1 + (rnd() - 0.5) * f)); geo.computeVertexNormals(); return geo; };

  // mesa e fundo de cartolina
  const mesa = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0xd9c3a3, roughness: 0.95, bumpMap: relevo, bumpScale: 0.6 }));
  mesa.rotation.x = -Math.PI / 2; mesa.receiveShadow = true; cena.add(mesa);
  const fundo = new THREE.Mesh(new THREE.PlaneGeometry(30, 12), new THREE.MeshStandardMaterial({ color: 0x9fc7c0, roughness: 1 }));
  fundo.position.set(0, 6, -6); cena.add(fundo);

  // moedas de massinha: 3 pilhas que crescem
  const moedaGeo = () => torto(new THREE.CylinderGeometry(0.42, 0.42, 0.16, 28), 0.06);
  const ouro = massa(0xf2b632);
  const pilhas = [[-0.2, 4], [1.0, 7], [2.2, 10]].map(([x, alvo], k) => ({ x, alvo, k, moedas: [] }));
  pilhas.forEach(p => { for (let i = 0; i < p.alvo; i++) { const m = new THREE.Mesh(moedaGeo(), ouro); m.castShadow = m.receiveShadow = true; m.position.set(p.x + (rnd() - 0.5) * 0.06, 0.08 + i * 0.165, (rnd() - 0.5) * 0.06); m.rotation.y = rnd() * 6; cena.add(m); p.moedas.push(m); } });

  // bonequinho: corpo de gota, olhos de bolinha, bracinho
  const boneco = new THREE.Group();
  const corpo = new THREE.Mesh(torto(new THREE.SphereGeometry(0.7, 40, 30)), massa(0xe8553f)); corpo.scale.set(1, 1.25, 0.95); corpo.position.y = 0.85;
  const olhoB = massa(0xfdfaf2), olhoP = massa(0x1d1a1a);
  [-0.22, 0.22].forEach(x => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.16, 24, 16), olhoB); o.position.set(x, 1.25, 0.55); const p = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), olhoP); p.position.set(x, 1.25, 0.69); boneco.add(o, p); });
  const braco = new THREE.Mesh(torto(new THREE.CapsuleGeometry(0.12, 0.5, 6, 12)), massa(0xe8553f)); braco.position.set(0.62, 0.95, 0.1); braco.rotation.z = -1.0;
  const base = new THREE.Mesh(torto(new RoundedBoxGeometry(1.3, 0.25, 1.1, 4, 0.12)), massa(0x4a7bd1)); base.position.y = 0.12;
  boneco.add(corpo, braco, base); boneco.traverse(o => { if (o.isMesh) o.castShadow = true; });
  boneco.position.set(-2.0, 0, 0.4); cena.add(boneco);

  // luz de mesa: chave suave + rebatedor
  const chave = new THREE.SpotLight(0xfff0dc, 60, 0, 0.6, 0.8); chave.position.set(-4, 7, 5); chave.target.position.set(0.5, 0.5, 0);
  chave.castShadow = true; chave.shadow.mapSize.set(2048, 2048); chave.shadow.radius = 6; cena.add(chave, chave.target);
  const rebate = new THREE.DirectionalLight(0xdfeeff, 0.7); rebate.position.set(5, 2, 4); cena.add(rebate);
  cena.add(new THREE.AmbientLight(0xffffff, 0.35));
  camera.fov = 30; camera.updateProjectionMatrix();

  return t0 => {
    const t = Math.floor(t0 * 12) / 12;            // 12 poses por segundo
    const pose = Math.floor(t0 * 12);
    const j = k => Math.sin(pose * 12.9898 + k * 78.233) * 0.004; // tremor de stop-motion
    camera.position.set(0.5 + j(1), 3.0 + j(2), 9.5); camera.lookAt(0.6, 1.0, 0);
    pilhas.forEach(p => p.moedas.forEach((m, i) => {
      const ini = 0.3 + p.k * 0.5 + i * 0.32, f = Math.min(1, Math.max(0, (t - ini) / 0.25));
      m.visible = f > 0; m.position.y = 0.08 + i * 0.165 + (1 - f) * 1.2; m.scale.setScalar(0.8 + 0.2 * f);
    }));
    const pulo = Math.abs(Math.sin(t * Math.PI * 2)) * 0.25;
    boneco.position.y = pulo; corpo.scale.set(1 + (0.25 - pulo) * 0.3, 1.25 - (0.25 - pulo) * 0.4, 0.95);
    braco.rotation.z = -1.0 + Math.sin(t * 6) * 0.35; boneco.rotation.y = 0.35 + j(3) * 10;
  };
}
