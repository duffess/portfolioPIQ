// Entradas presas à rolagem: cada peça marcada com data-revela="tipo" entra uma vez, quando o topo dela (ou do grupo
// data-revela-grupo em volta) cruza o pé da tela. Peças do mesmo grupo entram escalonadas, na ordem do HTML.
// Tab num bloco que ainda não entrou: o foco faz o grupo entrar na hora (nada de botão invisível com foco).
import { ScrollTrigger } from './ease.js';
import { anima } from './texto.js';

export function revelacoes(raiz = document, { atraso } = {}) {
  for (const tipo of Object.keys(anima)) {
    const grupos = new Map();
    raiz.querySelectorAll(`[data-revela="${tipo}"]`).forEach((el) => {
      const g = el.closest('[data-revela-grupo]') || el;
      if (!grupos.has(g)) grupos.set(g, []);
      grupos.get(g).push(el);
    });
    grupos.forEach((itens, gatilho) => {
      anima[tipo](itens, 'inicial');
      let entrou = false;
      const entra = () => {
        if (entrou) return;
        entrou = true;
        anima[tipo](itens, 'mostra', atraso);
      };
      ScrollTrigger.create({ trigger: gatilho, start: 'top 92%', once: true, onEnter: entra });
      gatilho.addEventListener('focusin', entra, { once: true });
    });
  }
}
