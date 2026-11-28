// Vidro e luz: frascos e tubos com líquido (refração), tampo de pedra escura, fundo que brilha atrás do vidro,
// manchas de luz colorida no tampo. Cena: três frascos enchem em proporções diferentes ("quanto de cada").
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
export const duracao = 6;
export function montar(THREE, { cena, camera, renderer }) {
  const pm = new THREE.PMREMGenerator(renderer);
  const amb = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  cena.environment = amb; cena.environmentIntensity = 0.05; // só o vidro reflete o ambiente (envMap próprio)
  cena.background = new THREE.Color(0x05070b);
  renderer.toneMappingExposure = 1.05;

  // fundo que brilha: gradiente radial desenhado num canvas
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(512, 300, 20, 512, 300, 520);
  gr.addColorStop(0, '#fff4d8'); gr.addColorStop(0.25, '#f0a24a'); gr.addColorStop(0.6, '#3a1d3f'); gr.addColorStop(1, '#05070b');
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(26, 13), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv) }));
  tela.material.map.colorSpace = THREE.SRGBColorSpace; tela.position.set(0, 3.5, -7); cena.add(tela);

  // tampo de pedra escura, polido
  const pedra = new THREE.Mesh(new THREE.BoxGeometry(40, 0.4, 24), new THREE.MeshPhysicalMaterial({ color: 0x101114, roughness: 0.55, envMapIntensity: 0.08 }));
  pedra.position.y = -0.2; pedra.receiveShadow = true; cena.add(pedra);

  const vidro = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1, thickness: 0.35, roughness: 0.02, ior: 1.5, metalness: 0, envMap: amb, envMapIntensity: 1.4, specularIntensity: 1, side: THREE.DoubleSide });
  // perfil do frasco (torneado): base, bojo, gargalo
  const perfil = (r, h) => [[0.001, 0], [r * 0.95, 0], [r, 0.08], [r, h * 0.62], [r * 0.45, h * 0.82], [r * 0.32, h * 0.86], [r * 0.32, h], [r * 0.36, h * 1.02]].map(([x, y]) => new THREE.Vector2(x, y));
  const frascos = [
    { x: -2.2, r: 0.75, h: 2.6, cor: 0xff5a3c, alvo: 0.75 },
    { x: 0.0, r: 0.95, h: 3.0, cor: 0x2fd3c4, alvo: 0.45 },
    { x: 2.2, r: 0.6, h: 2.2, cor: 0xffc93c, alvo: 0.2 },
  ].map((f, k) => {
    const casca = new THREE.Mesh(new THREE.LatheGeometry(perfil(f.r, f.h), 64), vidro); casca.position.x = f.x; casca.castShadow = true; cena.add(casca);
    const liqMat = new THREE.MeshPhysicalMaterial({ color: f.cor, emissive: f.cor, emissiveIntensity: 0.5, roughness: 0.12, clearcoat: 1, envMap: amb, envMapIntensity: 0.8 }); // opaco: o three.js só enxerga o que é opaco através do vidro;
    const liq = new THREE.Mesh(new THREE.CylinderGeometry(f.r * 0.93, f.r * 0.93, 1, 64), liqMat); liq.position.x = f.x; cena.add(liq);
    // menisco: anel claro na superfície
    const men = new THREE.Mesh(new THREE.TorusGeometry(f.r * 0.9, 0.025, 8, 64), new THREE.MeshPhysicalMaterial({ color: f.cor, emissive: f.cor, emissiveIntensity: 0.4, roughness: 0.1 }));
    men.rotation.x = Math.PI / 2; men.position.x = f.x; cena.add(men);
    // mancha de luz colorida no tampo (a luz que atravessa o líquido)
    const luz = new THREE.SpotLight(f.cor, 0, 0, 0.32, 0.9); luz.position.set(f.x, 4.2, -2.2); luz.target.position.set(f.x + 0.3, 0, 1.6); cena.add(luz, luz.target);
    return { ...f, liq, men, luz, ini: 0.4 + k * 0.6 };
  });

  const contra = new THREE.DirectionalLight(0xffe2b8, 2.2); contra.position.set(0, 4, -6); cena.add(contra);
  const recorte = new THREE.SpotLight(0xffffff, 14, 0, 0.5, 0.7); recorte.position.set(-5, 6, 5); recorte.castShadow = true; cena.add(recorte);
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);

  return t => {
    const a = -0.25 + t * 0.05;
    camera.position.set(Math.sin(a) * 8.5, 3.4, Math.cos(a) * 8.5); camera.lookAt(0, 1.1, 0);
    frascos.forEach(f => {
      const nivel = Math.max(0.02, ease((t - f.ini) / 2.2) * f.alvo * f.h * 0.62);
      const onda = Math.sin(t * 9 + f.x) * 0.01 * (1 - ease((t - f.ini) / 2.6));
      f.liq.scale.y = nivel; f.liq.position.y = 0.06 + nivel / 2;
      f.men.position.y = 0.06 + nivel + onda; f.men.visible = nivel > 0.05;
      f.luz.intensity = 25 * ease((t - f.ini) / 2.2);
    });
  };
}
