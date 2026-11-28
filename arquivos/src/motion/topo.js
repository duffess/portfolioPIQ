// Topo fixo e transparente. Quatro coisas:
// 1) a saída: para nada ficar escrito por baixo dele, o topo sai da frente (sobe, some e fica inerte; .is-fora)
//    - sempre que a página desce. Quando ela sobe um pouco, volta só o menu, com fundo cheio, que se lê sobre
//      qualquer coisa (.is-flutua): no computador os cinco itens numa cápsula, no celular o botão "Menu" numa pílula.
//      O topo inteiro (marca, itens sem fundo, pílula de contato) só existe no alto da página;
//    - no fecho, enquanto o título do fecho está na altura dele (o rodapé leva a marca e os links);
// 2) a cor de cada peça: tinta sobre o papel, clara sobre o cartaz e a noite. A troca acompanha a borda do que
//    passa por baixo: o corte reto do cartaz que entra pela esquerda e o arco da folha do fecho que sobe (cada peça
//    troca quando a borda passa pelo meio dela);
// 3) o ponto embaixo do item da seção em que a página está;
// 4) as âncoras do menu: os dois destinos dentro do palco são posições de rolagem (não elementos).
import { estadoPalco } from './palco.js';
import { irPara } from './rolagem.js';

const DESCE = 16; // px descendo para o topo se recolher
const SOBE = 40; // px subindo para o menu voltar

export function topo() {
  const barra = document.querySelector('[data-topo]');
  if (!barra) return null;
  const itens = [...barra.querySelectorAll('[data-topo-item]')];
  const nav = barra.querySelector('.topo__nav');
  const ponto = barra.querySelector('.topo__ponto');
  const links = [...barra.querySelectorAll('[data-nav]')];
  const folha = document.querySelector('[data-folha]');
  const clientes = document.querySelector('#clientes');
  const fecho = document.querySelector('#contato');
  const tituloFecho = fecho?.querySelector('.fecho__titulo');
  let caixas = [], vw = 0, secao = '', arco = 0, saida = 0, fora = false;
  const marca = barra.querySelector('.topo__marca');
  const cta = barra.querySelector('.topo__cta');
  let recolhido = false, flutua = false, flutuando = false, yAntes = scrollY, desceu = 0, subiu = 0, sumiu = 0;

  function mede() {
    vw = innerWidth;
    // a altura das peças é a do lugar delas na barra (a barra pode estar recolhida, fora da tela)
    const b = barra.getBoundingClientRect();
    // peça escondida (as do celular no computador, e vice-versa) fica de fora
    caixas = itens.map((el) => { const r = el.getBoundingClientRect(); return { el, cx: r.left + r.width / 2, cy: r.top - b.top + r.height / 2, claro: el.classList.contains('is-claro'), fora: !r.width }; }).filter((c) => !c.fora);
    saida = barra.offsetHeight + 28; // o título do fecho acima desta altura: o topo sai
    arco = folha ? parseFloat(getComputedStyle(folha).borderTopLeftRadius.split(' ').pop()) || 0 : 0;
    secao = '';
  }

  /** a altura da borda do arco da folha (px da tela) na coluna x; acima do arco ainda é noite */
  function bordaDoArco(x, topoFolha) {
    const rx = vw / 2;
    const k = Math.min(1, Math.abs(x - rx) / rx);
    return topoFolha + arco * (1 - Math.sqrt(1 - k * k));
  }

  function desenha() {
    const y = scrollY;
    const { entra, borda, topo: topoPalco } = estadoPalco;
    const noPalco = y >= topoPalco - 1;
    const passouCorte = noPalco && entra >= 1;
    const topoFolha = folha ? folha.getBoundingClientRect().top : Infinity;

    for (const c of caixas) {
      let claro;
      if (topoFolha < c.cy + arco) claro = bordaDoArco(c.cx, topoFolha) > c.cy; // a folha de papel do fecho chegou
      else if (passouCorte) claro = true;
      else if (noPalco && entra > 0) claro = c.cx < borda;
      else claro = false;
      if (claro !== c.claro) { c.claro = claro; c.el.classList.toggle('is-claro', claro); }
    }

    // o topo se recolhe quando a página desce e o menu volta quando ela sobe
    const dy = y - yAntes;
    yAntes = y;
    if (dy > 0) { desceu += dy; subiu = 0; } else if (dy < 0) { subiu -= dy; desceu = 0; }
    if (y < 24) { recolhido = false; flutua = false; } // no alto da página: o topo inteiro
    else if (!recolhido && desceu > DESCE && y > 48) { recolhido = true; sumiu = performance.now(); } // descendo: some
    else if (recolhido && subiu > SOBE) { recolhido = false; flutua = true; } // subindo: volta só o menu
    // o menu ganha o fundo com o topo já fora da tela (meio segundo depois de sumir): quando volta, já chega pronto
    if (recolhido && !flutua && performance.now() - sumiu > 500) flutua = true;
    // no fecho o topo sai de cena (e volta com uma folga, para não piscar na divisa)
    const menuAberto = document.documentElement.classList.contains('menu-aberto');
    const yTitulo = tituloFecho ? tituloFecho.getBoundingClientRect().top : Infinity;
    const sai = (recolhido || yTitulo < saida + (fora ? 24 : 0)) && !menuAberto;
    if (sai !== fora) {
      fora = sai;
      barra.classList.toggle('is-fora', sai);
      barra.inert = sai;
    }
    const pilula = flutua && !menuAberto; // com o menu aberto o topo é o do alto da página
    if (pilula !== flutuando) {
      flutuando = pilula;
      barra.classList.toggle('is-flutua', pilula);
      if (marca) marca.inert = pilula;
      if (cta) cta.inert = pilula;
    }

    // a seção atual, para o ponto do menu
    let atual = 'hero';
    if (fecho && fecho.getBoundingClientRect().top < innerHeight * 0.5) atual = 'contato';
    else if (clientes && clientes.getBoundingClientRect().top < innerHeight * 0.5) atual = 'clientes';
    else if (y >= topoPalco - innerHeight * 0.5) atual = entra >= 0.5 ? 'projetos' : 'manifesto';
    if (atual !== secao) {
      secao = atual;
      links.forEach((l) => l.classList.toggle('is-ativo', l.dataset.nav === atual));
      const l = links.find((el) => el.dataset.nav === atual);
      if (l && nav && ponto) {
        const r = l.getBoundingClientRect(), n = nav.getBoundingClientRect();
        ponto.style.setProperty('--px', `${(r.left + r.width / 2 - n.left).toFixed(1)}px`);
        const caixa = caixas.find((c) => c.el === l);
        ponto.style.setProperty('--ponto', caixa?.claro ? 'var(--claro)' : 'var(--tinta)');
      }
    }
    // o ponto acompanha a cor do item em que está
    if (ponto) {
      const caixa = caixas.find((c) => c.el.dataset.nav === secao);
      const cor = caixa?.claro ? 'var(--claro)' : 'var(--tinta)';
      if (ponto._cor !== cor) { ponto._cor = cor; ponto.style.setProperty('--ponto', cor); }
    }
  }

  // ---------- âncoras ----------
  function destino(id) {
    if (id === 'manifesto' || id === 'projetos') return estadoPalco.marcos[id];
    const el = document.getElementById(id);
    if (!el) return null;
    if (id === 'hero') return 0;
    return el.getBoundingClientRect().top + scrollY;
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-ancora]');
    if (!a) return;
    const id = (a.getAttribute('href') || '').replace('#', '');
    const y = destino(id);
    if (y == null) return;
    e.preventDefault();
    irPara(y);
    history.replaceState(null, '', id === 'hero' ? location.pathname + location.search : `#${id}`);
  });
  /** página aberta já com #âncora: vai direto ao destino certo */
  function ancoraInicial() {
    const id = location.hash.replace('#', '');
    const y = id ? destino(id) : null;
    if (y != null) irPara(y, { imediato: true });
  }

  mede();
  return { mede, desenha, ancoraInicial };
}
