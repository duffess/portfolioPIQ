// O painel de case: um <dialog> de tela cheia com um <article> por projeto (case.html), na ordem das telas da vitrine.
// Abre pelo evento 'case:abre' (o palco manda o índice da tela clicada) e sobe como o menu do celular; dentro dele
// o nome entra letra por letra, o resumo linha por linha, o cartaz abre pela diagonal e o resto sobe em blocos,
// tudo com as entradas da casa (texto.js). Fecha pelo botão, pelo Esc ou pelo clique no próprio painel fora do
// conteúdo; o foco volta para onde estava. A página fica parada por trás (trava/solta do rolagem.js).
import { DUR, REDUZIDO } from './ease.js';
import { anima } from './texto.js';
import { trava, solta } from './rolagem.js';

export function cases() {
  const dlg = document.querySelector('[data-case]');
  if (!dlg) return null;
  const folha = dlg.querySelector('[data-case-folha]');
  const itens = [...dlg.querySelectorAll('[data-case-item]')];
  const conta = dlg.querySelector('[data-case-conta]');
  const proxNome = dlg.querySelector('[data-case-prox-nome]');
  const fechar = dlg.querySelector('[data-fecha-case]');
  const dois = (n) => String(n).padStart(2, '0');
  let atual = -1;
  let origem = null;
  let saida = 0;

  function mostra(i, abrindo) {
    i = (i + itens.length) % itens.length;
    atual = i;
    itens.forEach((it, k) => { it.hidden = k !== i; });
    const it = itens[i];
    dlg.setAttribute('aria-labelledby', it.querySelector('.case__nome').id);
    conta.textContent = `${dois(i + 1)} / ${dois(itens.length)}`;
    proxNome.textContent = itens[(i + 1) % itens.length].dataset.nome;
    folha.scrollTop = 0;
    // abrindo, espera a folha subir até a metade; trocando de case, entra já
    const d = abrindo && !REDUZIDO ? DUR.m * 0.45 : 0.05;
    anima.h(it.querySelectorAll('[data-case-h]'), 'mostra', d);
    anima.p(it.querySelectorAll('[data-case-p]'), 'mostra', d + 0.18);
    anima.janela(it.querySelectorAll('[data-case-janela]'), 'mostra', d + 0.22);
    anima.ctn(it.querySelectorAll('[data-case-ctn]'), 'mostra', d + 0.42);
  }

  function abre(i) {
    if (!itens.length) return;
    clearTimeout(saida);
    if (!dlg.open) {
      origem = document.activeElement;
      dlg.showModal();
      trava();
    }
    mostra(i, true);
    fechar.focus({ preventScroll: true });
    // dois quadros com a folha embaixo, para o corte ter de onde subir
    requestAnimationFrame(() => requestAnimationFrame(() => dlg.classList.add('is-aberto')));
  }

  function fecha() {
    if (!dlg.open) return;
    dlg.classList.remove('is-aberto');
    clearTimeout(saida);
    saida = setTimeout(() => {
      dlg.close();
      solta();
      origem?.focus?.({ preventScroll: true });
    }, REDUZIDO ? 0 : DUR.m * 1000);
  }

  document.addEventListener('case:abre', (e) => abre(e.detail ?? 0));
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); fecha(); });
  dlg.addEventListener('click', (e) => {
    if (e.target.closest('[data-fecha-case]')) fecha();
    else if (e.target.closest('[data-case-prox]')) mostra(atual + 1);
    else if (e.target.closest('[data-case-ant]')) mostra(atual - 1);
  });
  dlg.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') mostra(atual + 1);
    else if (e.key === 'ArrowLeft') mostra(atual - 1);
  });

  return { abre, fecha };
}
