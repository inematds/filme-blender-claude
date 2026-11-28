// Renderiza o clipe de um estilo em MP4, quadro a quadro pelo tempo (sem gravar tela).
//   node clipes/render.mjs 01-lowpoly guia/assets/clipes/estilo-01.mp4 [--fps 30] [--w 960 --h 540]
// Precisa de Node 18+, playwright (npm i -g playwright && npx playwright install chromium) e ffmpeg.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright');
const aqui = path.dirname(fileURLToPath(import.meta.url));
const [, , nome, saida, ...resto] = process.argv;
if (!nome || !saida) { console.error('uso: node clipes/render.mjs <estilo> <saida.mp4>'); process.exit(2); }
const opt = (k, d) => { const i = resto.indexOf(k); return i >= 0 ? resto[i + 1] : d; };
const fps = Number(opt('--fps', 30)), L = Number(opt('--w', 960)), A = Number(opt('--h', 540));

// servidor local mínimo (módulos ES não carregam por file://)
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg' };
const srv = http.createServer((q, r) => {
  const f = path.join(aqui, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(aqui) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': tipos[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0);
const porta = srv.address().port;

const gl = (process.env.GL || '--use-angle=vulkan --enable-features=Vulkan').split(' ');
const browser = await chromium.launch({ args: gl.concat(['--ignore-gpu-blocklist']) });
const page = await browser.newPage({ viewport: { width: L, height: A } });
page.on('pageerror', e => console.error('pageerror', e.message));
page.on('console', m => { if (m.type() === 'error') console.error('console', m.text()); });
await page.goto(`http://127.0.0.1:${porta}/clipe.html?e=${nome}&w=${L}&h=${A}`);
await page.waitForFunction(() => window.pronto, null, { timeout: 60000 });
const dur = await page.evaluate(() => window.DURACAO);
const n = Math.round(dur * fps);

fs.mkdirSync(path.dirname(path.resolve(saida)), { recursive: true });
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-i', '-',
  '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-preset', 'slow', '-movflags', '+faststart', '-an', saida],
  { stdio: ['pipe', 'inherit', 'inherit'] });
let vazios = 0;
for (let i = 0; i < n; i++) {
  const media = await page.evaluate(t => {
    window.render(t);
    const c = document.querySelector('canvas'), g = c.getContext('webgl2');
    const px = new Uint8Array(4 * 64); g.readPixels(c.width / 2 - 32, c.height / 2, 64, 1, g.RGBA, g.UNSIGNED_BYTE, px);
    let s = 0; for (let k = 0; k < px.length; k += 4) s += px[k] + px[k + 1] + px[k + 2]; return s / 64;
  }, i / fps);
  if (media < 1) vazios++;
  const png = await page.locator('canvas').screenshot({ type: 'png' });
  if (!ff.stdin.write(png)) await new Promise(r => ff.stdin.once('drain', r));
  if (i % 30 === 0) process.stdout.write(`\r${nome} ${i}/${n}`);
}
ff.stdin.end();
await new Promise(r => ff.on('close', r));
await browser.close(); srv.close();
console.log(`\r${nome} ${n}/${n} -> ${saida}${vazios ? `  AVISO: ${vazios} quadros pretos no centro` : ''}`);
if (vazios > n / 4) process.exit(1);
