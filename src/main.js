// piq. (sobre o kit Aster): monta a rolagem, o hero, o palco (manifesto → cartaz → vitrine), o topo e as interações.
// Não há tela de carregamento: a entrada do hero é a própria montagem do título, assim que as duas fontes chegam.
// O resto da página (os cartazes do palco) baixa por trás e é decodificado no tempo livre, antes de a rolagem chegar.
import { gsap, ScrollTrigger } from './motion/ease.js';
import { criarRolagem } from './motion/rolagem.js';
import { revelacoes } from './motion/revela.js';
import { hero, giros } from './motion/hero.js';
import { palco, estadoPalco } from './motion/palco.js';
import { rastro, LIMITE } from './motion/rastro.js';
import { topo } from './motion/topo.js';
import { fecho } from './motion/fecho.js';
import { interacoes } from './motion/interacoes.js';
import { cases } from './motion/case.js';
import './motion/rolando.js';

const html = document.documentElement;
window.__asterVivo = true;

// --vh: a altura da janela em px, fixa enquanto a barra do navegador do celular sobe e desce
let altura = 0;
let largura = 0;
function medeTela() {
  const mudouLargura = innerWidth !== largura;
  if (!mudouLargura && Math.abs(innerHeight - altura) < 120 && altura) return false;
  altura = innerHeight;
  largura = innerWidth;
  html.style.setProperty('--vh', `${altura}px`);
  return true;
}
medeTela();

// sem transição no primeiro quadro (a trava sai depois de dois quadros)
requestAnimationFrame(() => requestAnimationFrame(() => html.classList.add('assentou')));

const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const FONTES = ['300 1em "Unbounded"', '800 1em "Unbounded"', '400 1em "Astralys"'];

/** baixa e decodifica, no tempo livre, as imagens que a rolagem vai precisar (o palco não paga isso no movimento) */
function adianta() {
  const imgs = [...document.querySelectorAll('.palco img, .clientes img')];
  const vez = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 500 }) : setTimeout(f, 40));
  const fila = imgs.slice();
  const proxima = () => {
    const img = fila.shift();
    if (!img) return;
    if (img.loading === 'lazy') img.loading = 'eager';
    (img.complete ? Promise.resolve() : new Promise((ok) => { img.addEventListener('load', ok, { once: true }); img.addEventListener('error', ok, { once: true }); }))
      .then(() => img.decode?.().catch(() => {}))
      .finally(() => vez(proxima));
  };
  vez(proxima);
}

async function iniciar() {
  history.scrollRestoration = 'manual';
  const lenis = criarRolagem();
  // as letras só se partem com a fonte certa na tela
  await Promise.race([Promise.all(FONTES.map((f) => document.fonts.load(f).catch(() => {}))), espera(2200)]);

  const h = hero();
  const p = palco();
  const t = topo();
  const r = rastro();
  const f = fecho();
  giros();
  interacoes();
  cases();
  revelacoes(document, {});

  // um desenho por quadro, lido da posição da rolagem (o palco, o topo e o rastro dependem dela)
  let rastroVivo = true;
  const quadro = () => {
    p?.desenha();
    t?.desenha();
    const pode = estadoPalco.dentro && estadoPalco.entra < LIMITE;
    if (!pode && rastroVivo) r?.recolhe();
    rastroVivo = pode;
  };
  gsap.ticker.add(quadro);

  const remede = () => {
    p?.mede();
    f?.mede();
    t?.mede();
    lenis?.resize();
    ScrollTrigger.refresh();
    p?.posicao();
    quadro();
  };
  let tempo = 0;
  addEventListener('resize', () => {
    if (!medeTela()) return;
    clearTimeout(tempo);
    tempo = setTimeout(remede, 80);
  });
  // a altura do palco muda a página: o Lenis e os gatilhos medem de novo; fontes e imagens que chegam também
  remede();
  document.fonts.ready.then(remede);
  addEventListener('load', remede, { once: true });

  t?.ancoraInicial();
  h.entra();
  // as peças do topo entram subindo: a posição delas só é a de verdade depois da entrada
  setTimeout(() => t?.mede(), 2600);
  adianta();
}

iniciar();
