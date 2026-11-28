// Interações que não cabem só no CSS:
// - toque: no celular não existe hover, então cada peça clicável acende por um instante quando o dedo encosta
//   (.is-tocado dispara a mesma animação do hover) e apaga sozinha;
// - teclado: a peça que recebe o foco pelo Tab vem para a tela;
// - menu do celular: abre e fecha a folha escura e devolve o foco ao botão.
import { trava, solta, irPara } from './rolagem.js';

const TOCAVEIS = '.rola, .pilula, .seta-link, .mini, .cel, .tela, .topo__marca, .fecho__email, .menu__link';

export function interacoes() {
  // ---------- toque ----------
  // 70 ms de espera: um arrasto que começa em cima da peça (rolando a página) não acende nada
  let espera = 0;
  addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    const alvo = e.target.closest?.(TOCAVEIS);
    if (!alvo) return;
    const x = e.clientX, y = e.clientY;
    clearTimeout(espera);
    const cancela = (ev) => { if (Math.hypot(ev.clientX - x, ev.clientY - y) > 8) { clearTimeout(espera); removeEventListener('pointermove', cancela); } };
    addEventListener('pointermove', cancela, { passive: true });
    espera = setTimeout(() => {
      removeEventListener('pointermove', cancela);
      alvo.classList.add('is-tocado');
      clearTimeout(alvo._apaga);
      alvo._apaga = setTimeout(() => alvo.classList.remove('is-tocado'), alvo.matches('.cel') ? 2200 : 720);
    }, 70);
  }, { passive: true });

  // ---------- teclado: a peça que recebe o foco vem para a tela ----------
  // (a rolagem suave pode estar no meio de uma corrida e passar por cima da rolagem que o navegador faz no foco;
  // dentro do palco quem cuida disso é o próprio palco)
  document.addEventListener('focusin', (e) => {
    const el = e.target;
    if (!el.matches?.(':focus-visible') || el.closest('[data-palco], [data-topo], [data-menu]')) return;
    requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      if (r.top < 96 || r.bottom > innerHeight - 32) irPara(scrollY + r.top - innerHeight * 0.38, { dur: 0.7 });
    });
  });

  // ---------- menu do celular ----------
  const menu = document.querySelector('[data-menu]');
  const botao = document.querySelector('[data-abre-menu]');
  if (menu && botao) {
    const txt = botao.querySelector('.topo__menu-txt');
    const abre = (v) => {
      menu.classList.toggle('is-aberto', v);
      menu.inert = !v;
      menu.setAttribute('aria-hidden', String(!v));
      botao.setAttribute('aria-expanded', String(v));
      if (txt) txt.textContent = v ? 'Fechar' : 'Menu';
      document.documentElement.classList.toggle('menu-aberto', v);
      if (v) { trava(); menu.querySelector('a')?.focus({ preventScroll: true }); } else { solta(); }
    };
    botao.addEventListener('click', () => abre(!menu.classList.contains('is-aberto')));
    menu.addEventListener('click', (e) => { if (e.target.closest('[data-fecha-menu]')) abre(false); });
    addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menu.classList.contains('is-aberto')) { abre(false); botao.focus(); }
    });
    matchMedia('(min-width: 900px)').addEventListener('change', (m) => { if (m.matches && menu.classList.contains('is-aberto')) abre(false); });
  }
}
