// O rastro do manifesto: as imagens dos projetos nascem onde o cursor passa e somem em seguida, formando um leque
// que acompanha o movimento. Só o movimento de verdade do mouse (a posição mudou) ou o dedo na tela solta imagem;
// a rolagem nunca solta nada. O cartaz que entra passa por cima das imagens; quando ele cobre um terço da tela, o
// rastro se recolhe.
import { gsap, DUR, REDUZIDO } from './ease.js';
import { estadoPalco } from './palco.js';

/** até quanto do corte do cartaz (0 a 1) o rastro ainda vive; depois disso ele se recolhe */
export const LIMITE = 0.35;

export function rastro() {
  const raiz = document.querySelector('[data-rastro]');
  if (!raiz || REDUZIDO) return;
  const area = raiz.closest('[data-manifesto]');
  const imgs = [...raiz.querySelectorAll('.rastro__img')];
  let vez = 0, z = 1, ux = NaN, uy = NaN, px = NaN, py = NaN, vivo = true;

  // pode soltar: o manifesto está chegando ou preso na tela e o cartaz ainda não cobriu um terço dela
  const pode = () => estadoPalco.dentro && estadoPalco.p > -0.4 && estadoPalco.entra < LIMITE;

  function solta(x, y, dx, dy) {
    const el = imgs[vez++ % imgs.length];
    const base = raiz.getBoundingClientRect();
    const w = el.offsetWidth, h = el.offsetHeight;
    if (!w) return; // a imagem ainda não chegou
    el._tl?.kill();
    const giro = gsap.utils.random(-12, 12);
    const d = Math.hypot(dx, dy) || 1;
    const empurra = Math.min(60, d * 0.45);
    const fx = x - base.left - w / 2, fy = y - base.top - h / 2;
    el._tl = gsap.timeline()
      .set(el, { visibility: 'visible', zIndex: ++z, x: fx - (dx / d) * empurra, y: fy - (dy / d) * empurra, rotation: giro - Math.sign(dx || 1) * 9, scale: 0.55, opacity: 0 })
      .to(el, { x: fx, y: fy, rotation: giro, scale: 1, duration: DUR.m, ease: 'a-out' }, 0)
      .to(el, { opacity: 1, duration: 0.2, ease: 'none' }, 0)
      .to(el, { scale: 0.78, opacity: 0, duration: DUR.s, ease: 'a-in' }, DUR.m + 0.42)
      .set(el, { visibility: 'hidden' });
  }
  function recolhe() {
    imgs.forEach((el) => {
      if (!el._tl || !el._tl.isActive()) return;
      el._tl.kill();
      el._tl = gsap.timeline().to(el, { opacity: 0, scale: 0.8, duration: 0.25, ease: 'a-in' }).set(el, { visibility: 'hidden' });
    });
  }

  function mexe(e, passo) {
    const x = e.clientX, y = e.clientY;
    if (x === px && y === py) return; // a posição não mudou: não foi o cursor que andou
    px = x; py = y;
    if (!pode()) { if (vivo) { vivo = false; recolhe(); } ux = NaN; return; }
    // em cima das miniaturas (que são links) e da parte que o cartaz já cobriu, o rastro descansa
    if (e.target.closest?.('.manifesto__selecao') || (estadoPalco.entra > 0 && x < estadoPalco.borda + 24)) { ux = NaN; return; }
    vivo = true;
    if (Number.isNaN(ux)) { ux = x; uy = y; return; }
    const dx = x - ux, dy = y - uy;
    if (Math.hypot(dx, dy) < passo) return;
    ux = x; uy = y;
    solta(x, y, dx, dy);
  }
  area.addEventListener('pointermove', (e) => mexe(e, e.pointerType === 'mouse' ? Math.max(84, innerWidth * 0.062) : 64), { passive: true });
  // no toque, o primeiro contato já solta uma imagem
  area.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' || !pode()) return;
    ux = e.clientX; uy = e.clientY; px = ux; py = uy;
    solta(ux, uy, 0, -1);
  }, { passive: true });
  area.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') ux = NaN; }, { passive: true });

  return { recolhe };
}
