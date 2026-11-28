// As entradas de texto e de bloco do site, cada uma com a sua saída e o seu estado inicial:
//   h        títulos: cada letra nasce quase de perfil (80° no eixo Y), 40% da altura abaixo, e vira de frente subindo
//   p        parágrafos e legendas: cada linha sobe de dentro da própria máscara
//   ctn      blocos (botões, miniaturas, símbolo): sobem um pouco e acendem
//   janela   janelas de vídeo: abrem por uma diagonal, o vídeo de dentro desinflando
//   celulas  grade de células: cada célula acende em fila
// Entrada longa (1,3 s, a-out), saída curta (0,45 s, a-in). Peças do mesmo grupo entram escalonadas.
// Cada peça guarda a própria linha do tempo (el._tl): uma entrada nova mata a anterior inteira, inclusive os
// trechos que ainda estavam esperando o atraso (rolando rápido, o texto não volta sozinho depois).
import { gsap, SplitText, DUR, PASSO, ATRASO, REDUZIDO, desktop } from './ease.js';

const CLASSES = { charsClass: 'sp-letra', wordsClass: 'sp-palavra', linesClass: 'sp-linha', tag: 'span', aria: 'none' };
const CORTE = { h: { type: 'words,chars', smartWrap: true }, p: { type: 'lines', mask: 'lines' } };
const partidos = new Set();

/** parte o texto de um elemento (uma vez só) e devolve as peças: letras nos títulos, linhas nos parágrafos */
export function partir(el, tipo) {
  if (!el._sp) {
    el._sp = SplitText.create(el, { ...CORTE[tipo], ...CLASSES });
    el._tipo = tipo;
    partidos.add(el);
  }
  return el._sp;
}
const lista = (alvos) => gsap.utils.toArray(alvos).filter(Boolean);
function nova(el) {
  el._tl?.kill();
  el._tl = gsap.timeline();
  return el._tl;
}
const mostraJa = (els) => gsap.set(els, { visibility: 'visible' });

function letras(alvos, modo, atraso) {
  lista(alvos).forEach((el, i) => {
    if (!el.textContent.trim()) return;
    mostraJa(el);
    if (REDUZIDO) { gsap.set(el, { opacity: modo === 'mostra' ? 1 : 0 }); return; }
    const { chars } = partir(el, 'h');
    const tl = nova(el);
    el._estado = modo === 'mostra' ? 'visivel' : 'oculto';
    if (modo === 'mostra') {
      tl.fromTo(chars,
        { opacity: 0, yPercent: 40, rotateY: 80 },
        { opacity: 1, yPercent: 0, rotateY: 0, duration: DUR.l, stagger: PASSO * 0.55, ease: 'a-out' }, (atraso ?? ATRASO) + i * PASSO);
    } else if (modo === 'esconde') {
      tl.to(chars, { opacity: 0, yPercent: -40, rotateY: -80, duration: DUR.s, stagger: PASSO * 0.3, ease: 'a-in' }, atraso ?? 0);
    } else {
      gsap.set(chars, { opacity: 0, yPercent: 40, rotateY: 80 });
    }
  });
}

function linhas(alvos, modo, atraso) {
  lista(alvos).forEach((el, i) => {
    if (!el.textContent.trim()) return;
    mostraJa(el);
    if (REDUZIDO) { gsap.set(el, { opacity: modo === 'mostra' ? 1 : 0 }); return; }
    const { lines } = partir(el, 'p');
    const tl = nova(el);
    el._estado = modo === 'mostra' ? 'visivel' : 'oculto';
    if (modo === 'mostra') {
      tl.fromTo(lines, { yPercent: 112 }, { yPercent: 0, duration: DUR.l, stagger: PASSO, ease: 'a-out' }, (atraso ?? ATRASO) + i * PASSO);
    } else if (modo === 'esconde') {
      tl.to(lines, { yPercent: -112, duration: DUR.s, stagger: PASSO * 0.6, ease: 'a-in' }, atraso ?? 0);
    } else {
      gsap.set(lines, { yPercent: 112 });
    }
  });
}

function blocos(alvos, modo, atraso) {
  const els = lista(alvos);
  if (!els.length) return;
  mostraJa(els);
  if (REDUZIDO) { gsap.set(els, { opacity: modo === 'mostra' ? 1 : 0 }); return; }
  const y = desktop() ? '2.6vw' : '8vw';
  els.forEach((el, i) => {
    const tl = nova(el);
    // no fim o transform sai do elemento: o hover e o clique do CSS voltam a valer
    if (modo === 'mostra') tl.fromTo(el, { opacity: 0, y }, { opacity: 1, y: 0, duration: DUR.l, ease: 'a-out', clearProps: 'transform' }, (atraso ?? ATRASO) + i * PASSO);
    else if (modo === 'esconde') tl.to(el, { opacity: 0, duration: DUR.s, ease: 'a-in' }, (atraso ?? 0) + i * PASSO * 0.5);
    else gsap.set(el, { opacity: 0, y });
  });
}

function janelas(alvos, modo, atraso) {
  const els = lista(alvos);
  if (!els.length) return;
  mostraJa(els);
  if (REDUZIDO) return;
  els.forEach((el, i) => {
    const dentro = el.firstElementChild;
    const tl = nova(el);
    if (modo === 'mostra') {
      tl.fromTo(el,
        { clipPath: 'polygon(0% 0%, 0% 0%, -24% 100%, -24% 100%)' },
        { clipPath: 'polygon(0% 0%, 124% 0%, 100% 100%, 0% 100%)', duration: DUR.l, ease: 'a-io', clearProps: 'clipPath' }, (atraso ?? ATRASO) + i * PASSO * 2);
      if (dentro) tl.fromTo(dentro, { scale: 1.42, xPercent: -18 }, { scale: 1, xPercent: 0, duration: DUR.l, ease: 'a-io', clearProps: 'transform' }, '<');
    } else if (modo === 'esconde') {
      tl.to(el, { clipPath: 'polygon(124% 0%, 124% 0%, 100% 100%, 100% 100%)', duration: DUR.m, ease: 'a-io' }, atraso ?? 0);
    } else {
      gsap.set(el, { clipPath: 'polygon(0% 0%, 0% 0%, -24% 100%, -24% 100%)' });
    }
  });
}

function celulas(alvos, modo, atraso) {
  lista(alvos).forEach((grade) => {
    mostraJa(grade);
    if (REDUZIDO) return;
    const cels = [...grade.children];
    const tl = nova(grade);
    if (modo === 'mostra') {
      tl.fromTo(cels, { opacity: 0, y: desktop() ? 28 : 18 }, { opacity: 1, y: 0, duration: DUR.l, stagger: PASSO * 0.7, ease: 'a-out', clearProps: 'transform' }, atraso ?? ATRASO);
    } else if (modo === 'esconde') {
      tl.to(cels, { opacity: 0, duration: DUR.s, ease: 'a-in' }, atraso ?? 0);
    } else {
      gsap.set(cels, { opacity: 0, y: desktop() ? 28 : 18 });
    }
  });
}

export const anima = { h: letras, p: linhas, ctn: blocos, janela: janelas, celulas };

// Mudou a largura: as linhas partidas dos parágrafos já não batem com a quebra nova. O que já entrou volta a ser
// texto corrido; o que ainda espera a vez é partido de novo, escondido.
let largura = innerWidth;
let espera = 0;
addEventListener('resize', () => {
  clearTimeout(espera);
  espera = setTimeout(() => {
    if (innerWidth === largura) return;
    largura = innerWidth;
    for (const el of partidos) {
      if (el._tipo !== 'p' || !el._sp) continue;
      const estado = el._estado;
      el._tl?.kill();
      el._sp.revert();
      el._sp = null;
      partidos.delete(el);
      if (estado === 'oculto') linhas(el, 'inicial');
    }
  }, 120);
});
