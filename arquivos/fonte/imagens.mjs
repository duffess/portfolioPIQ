// Converte as imagens de origem (os PNG da pasta bruto/, ao lado deste script) nos arquivos que o site usa
// (public/img/*.webp). uso, da raiz do projeto: node <pasta deste script>/imagens.mjs [nomes...]
//   p-<projeto>-640.webp     os nove cartazes do portfólio, no tamanho das telas da vitrine e das miniaturas
//   p-<projeto>-1280.webp    o mesmo cartaz, grande, para o painel do case
//   case-<projeto>-<n>.webp  os prints extras de cada case (bruto/case-<projeto>-<n>.png)
//   p-clico-1672 / -2880     o cartaz em destaque em tela cheia (a versão grande é ampliada e ganha grão fino de
//                            novo, porque a ampliação amacia o pontilhado)
//   r-1 … r-9.webp           os recortes que seguem o cursor no manifesto (em pé, quadrados e deitados)
//   mascote.webp             o mascote recortado (o fundo já vem transparente)
// Trocou um cartaz? Ponha o PNG novo em bruto/ com o mesmo nome (16:9, de preferência 1672 × 941) e rode de novo.
// Com nomes na linha de comando, só esses cartazes são convertidos (os recortes do rastro de cada um vão junto).
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BRUTO = join(dirname(fileURLToPath(import.meta.url)), 'bruto'); // os PNG de origem, ao lado deste script
const SAIDA = 'public/img'; // rode da raiz do projeto
await mkdir(SAIDA, { recursive: true });

const PROJETOS = ['clico', 'dash', 'garoa', 'caio', 'nado', 'seam', 'agulha', 'arena', 'reserva'];
const pedidos = process.argv.slice(2);
const quer = (nome) => !pedidos.length || pedidos.includes(nome);

// recortes do rastro: [arquivo, x, y, largura, altura] em fração do cartaz, e o lado maior da saída
const RASTRO = [
  ['garoa', 0.5, 0.08, 0.45, 0.92],     // MARRA: o olho vermelho, em pé
  ['clico', 0.53, 0.43, 0.27, 0.57],    // o lambe com o Pingo, em pé
  ['seam', 0.03, 0.14, 0.58, 0.44],     // Seam: "Seu modelo vai rachar." sobre a íris
  ['nado', 0.04, 0.33, 0.52, 0.45],     // Navalha: o nome gigante
  ['agulha', 0.03, 0.48, 0.45, 0.47],   // Laranjeira Vaz: "ponto final."
  ['caio', 0.56, 0.25, 0.3, 0.58],      // Caio Lemos: a atleta no fundo azul
  ['dash', 0.19, 0.54, 0.47, 0.44],     // DASH: o resumo da agência (investimento, conversões, CPC, CTR)
  ['garoa', 0.02, 0.35, 0.48, 0.32],    // MARRA: "Vira quem tu é"
  ['arena', 0.09, 0.44, 0.5, 0.26],     // Arena 807: "O jogo começa na areia."
];

const semente = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);

/** grão fino em tons de cinza, para compor em soft-light por cima de uma imagem ampliada */
function grao(largura, altura, forca = 16) {
  const r = semente(11);
  const buf = Buffer.alloc(largura * altura);
  for (let i = 0; i < buf.length; i++) {
    // soma de três sorteios: perto de uma curva normal, barato
    const n = (r() + r() + r() - 1.5) / 1.5;
    buf[i] = Math.max(0, Math.min(255, Math.round(128 + n * forca * 2.2)));
  }
  return sharp(buf, { raw: { width: largura, height: altura, channels: 1 } }).png().toBuffer();
}

for (const nome of PROJETOS) {
  if (!quer(nome)) continue;
  const origem = `${BRUTO}/${nome}.png`;
  if (!existsSync(origem)) { console.log('falta', origem); continue; }
  const i = await sharp(origem).resize(640, 360, { fit: 'cover' }).webp({ quality: 80, effort: 6 }).toFile(`${SAIDA}/p-${nome}-640.webp`);
  // o cartaz grande do painel do case
  const g = await sharp(origem).resize(1280, 720, { fit: 'cover' }).webp({ quality: 78, effort: 6 }).toFile(`${SAIDA}/p-${nome}-1280.webp`);
  console.log(`p-${nome}-640.webp`, Math.round(i.size / 1024), 'kB · 1280', Math.round(g.size / 1024), 'kB');
}

// os prints extras dos cases: bruto/case-<projeto>-<n>.png (16:9) → case-<projeto>-<n>.webp
for (const arq of readdirSync(BRUTO)) {
  const m = arq.match(/^case-([a-z]+)-(\d+)\.png$/);
  if (!m || !quer(m[1])) continue;
  const i = await sharp(`${BRUTO}/${arq}`).resize(1280, 720, { fit: 'cover', position: 'top' }).webp({ quality: 76, effort: 6 }).toFile(`${SAIDA}/case-${m[1]}-${m[2]}.webp`);
  console.log(`case-${m[1]}-${m[2]}.webp`, Math.round(i.size / 1024), 'kB');
}

// o cartaz em destaque em tela cheia: o tamanho da foto e uma versão ampliada com grão novo
if (quer('clico') && existsSync(`${BRUTO}/clico.png`)) {
  const origem = `${BRUTO}/clico.png`;
  const a = await sharp(origem).resize(1672, 941, { fit: 'cover' }).webp({ quality: 80, effort: 6 }).toFile(`${SAIDA}/p-clico-1672.webp`);
  const [W, H] = [2880, 1620];
  const base = await sharp(origem).resize(W, H, { fit: 'cover', kernel: 'lanczos3' }).toBuffer();
  const b = await sharp(base).composite([{ input: await grao(W, H, 15), blend: 'soft-light' }]).webp({ quality: 74, effort: 6 }).toFile(`${SAIDA}/p-clico-2880.webp`);
  console.log('p-clico-1672.webp', Math.round(a.size / 1024), 'kB · p-clico-2880.webp', Math.round(b.size / 1024), 'kB');
}
// os recortes do rastro
let n = 0;
for (const [nome, x, y, w, h] of RASTRO) {
  n++;
  const origem = `${BRUTO}/${nome}.png`;
  if (!quer(nome) || !existsSync(origem)) continue;
  const meta = await sharp(origem).metadata();
  const caixa = {
    left: Math.round(x * meta.width),
    top: Math.round(y * meta.height),
    width: Math.min(meta.width - Math.round(x * meta.width), Math.round(w * meta.width)),
    height: Math.min(meta.height - Math.round(y * meta.height), Math.round(h * meta.height)),
  };
  const maior = 560;
  const esc = maior / Math.max(caixa.width, caixa.height);
  const i = await sharp(origem).extract(caixa).resize(Math.round(caixa.width * esc), Math.round(caixa.height * esc)).webp({ quality: 78, effort: 6 }).toFile(`${SAIDA}/r-${n}.webp`);
  console.log(`r-${n}.webp`, `${i.width}×${i.height}`, Math.round(i.size / 1024), 'kB');
}

// o mascote: apara a sobra transparente e reduz
if (quer('doodle') && existsSync(`${BRUTO}/doodle.png`)) {
  const i = await sharp(`${BRUTO}/doodle.png`).trim().resize(520, 520, { fit: 'inside' }).webp({ quality: 88, alphaQuality: 92, effort: 6 }).toFile(`${SAIDA}/mascote.webp`);
  console.log('mascote.webp', `${i.width}×${i.height}`, Math.round(i.size / 1024), 'kB');
}
