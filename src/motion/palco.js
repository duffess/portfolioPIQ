// O palco: a tela presa em que o manifesto vira o cartaz em tela cheia e o cartaz vira a vitrine.
// A posição da rolagem dentro da seção (p, em telas) dirige cinco fases, uma depois da outra:
//   parado   o manifesto assentado (é aqui que as imagens seguem o cursor)
//   entra    o cartaz entra da esquerda para a direita, por um corte reto, até cobrir a tela
//   cheio    o cartaz em tela cheia, com o nome do projeto
//   recua    a câmera se afasta: o cartaz encolhe até a vaga do meio da palavra, as outras telas e as letras
//            entram pelos lados (tudo é uma coisa só vista de mais longe)
//   fila     a fila de telas passa pela vaga, no passo da rolagem (no computador)
// No celular a vitrine fica de pé e a fila é um trilho que se arrasta de lado com o dedo (rolagem nativa): a rolagem
// da página não anda a fila, e o palco solta depois de uma pausa curta.
// Só imagem anda presa à rolagem; cada texto entra e sai por tempo, num marco. Tudo é recalculado da posição a
// cada quadro (sem estado acumulado): rolar rápido, voltar ou saltar por âncora cai sempre no desenho certo.
import { gsap, REDUZIDO, desktop, limita, mistura, senoide } from './ease.js';
import { anima } from './texto.js';
import { irPara } from './rolagem.js';

// duração de cada fase, em telas de rolagem (a da fila sai do tamanho da própria fila: ela anda 1 px por px rolado)
const FASE = { parado: 0.55, entra: 0.95, cheio: 0.42, recua: 0.95, folga: 0.1, pausa: 0.55 };

/** o que o resto da página precisa saber do palco (topo.js e rastro.js leem daqui) */
export const estadoPalco = { dentro: false, entra: 0, recua: 0, borda: 0, p: 0, topo: 0, altura: 0, marcos: {} };

export function palco() {
  const sec = document.querySelector('[data-palco]');
  if (!sec) return null;
  const tela = sec.querySelector('.palco__tela');
  const manifesto = sec.querySelector('[data-manifesto]');
  const vitrine = sec.querySelector('[data-vitrine]');
  const camera = sec.querySelector('[data-camera]');
  const fila = sec.querySelector('[data-fila]');
  const trilho = sec.querySelector('.vitrine__janela'); // no celular, é ele que rola de lado
  const telas = [...sec.querySelectorAll('[data-tela]')];
  const lado = sec.querySelector('[data-lado]');
  const destaque = sec.querySelector('[data-destaque]');
  const hastes = sec.querySelector('[data-hastes]');
  const caso = sec.querySelector('[data-caso]');
  const trocas = { nome: sec.querySelector('[data-troca="nome"]'), oque: sec.querySelector('[data-troca="oque"]') };

  const frase = [...manifesto.querySelectorAll('[data-parte="h"]')];
  const selecao = manifesto.querySelector('[data-parte="ctn"]');
  const casoH = caso.querySelectorAll('[data-parte="h"]');
  const casoP = caso.querySelectorAll('[data-parte="p"]');
  const ladoPartes = [...lado.children];

  let vw = 0, vh = 0, eixo = 'y';
  let vaga = { x: 0, y: 0, w: 0, h: 0, raio: 0, haste: 0, raioFora: 0 }; // a área do cartaz na tela do meio, com a câmera em 1
  let passoFila = 0; // distância entre duas telas, no eixo da fila
  let total = 0;
  const T = {}; // o começo de cada fase, em telas
  let ativo = -1, casoOn = null, ladoOn = null, vitrineOn = null, destaqueOn = null, hastesOn = null, voando = null, manifestoOn = false;

  // ---------- medidas ----------
  function mede() {
    vw = tela.clientWidth;
    vh = tela.clientHeight;
    eixo = desktop() ? 'y' : 'x';
    // mede com a câmera e a fila no lugar de descanso
    const cam = camera.style.transform;
    camera.style.transform = 'none';
    fila.style.setProperty('--anda', '0px');
    const rolado = trilho.scrollLeft;
    if (rolado) trilho.scrollLeft = 0;
    const base = tela.getBoundingClientRect();
    const img = telas[0].querySelector('.tela__img');
    const r = img.getBoundingClientRect();
    const r1 = telas[1].getBoundingClientRect();
    const r0 = telas[0].getBoundingClientRect();
    vaga = {
      x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height,
      raio: parseFloat(getComputedStyle(img).borderTopLeftRadius) || 0,
      haste: r.left - r0.left, // a largura de cada haste
      raioFora: parseFloat(getComputedStyle(telas[0]).borderTopLeftRadius) || 0,
    };
    passoFila = eixo === 'y' ? r1.top - r0.top : r1.left - r0.left;
    hastes.style.background = getComputedStyle(telas[0]).backgroundColor; // as hastes que voam têm a cor das da primeira tela
    camera.style.transform = cam;
    if (rolado) trilho.scrollLeft = rolado;

    // no computador a fila anda 1 px por px rolado; no celular ela é do dedo, e o palco só espera um pouco
    const filaTelas = eixo === 'y' ? ((telas.length - 1) * passoFila) / vh : 0;
    T.entra = FASE.parado;
    T.cheio = T.entra + FASE.entra;
    T.recua = T.cheio + FASE.cheio;
    T.fila = T.recua + FASE.recua;
    T.fim = T.fila + filaTelas;
    total = T.fim + (eixo === 'y' ? FASE.folga : FASE.pausa);
    sec.style.setProperty('--palco-telas', (total + 1).toFixed(3));
  }
  function posicao() {
    const r = sec.getBoundingClientRect();
    estadoPalco.topo = r.top + scrollY;
    estadoPalco.altura = r.height;
    // marcos de rolagem para as âncoras do menu (px da página)
    estadoPalco.marcos = {
      manifesto: estadoPalco.topo + 0.04 * vh,
      projetos: estadoPalco.topo + (T.fila + 0.01) * vh,
    };
  }

  // ---------- textos por marco ----------
  function ligaManifesto() {
    if (manifestoOn) return;
    manifestoOn = true;
    frase.forEach((f, i) => anima.h(f, 'mostra', 0.05 + i * 0.14));
    anima.ctn(selecao, 'mostra', 0.55);
  }
  function ligaCaso(on, jaPronto) {
    if (on === casoOn) return;
    casoOn = on;
    if (jaPronto) { anima.h(casoH, on ? 'mostra' : 'esconde', 0); anima.p(casoP, on ? 'mostra' : 'esconde', 0); [...casoH, ...casoP].forEach((el) => el._tl?.progress(1)); return; }
    if (on) { anima.h(casoH, 'mostra', 0.05); anima.p(casoP, 'mostra', 0.3); } else { anima.h(casoH, 'esconde', 0); anima.p(casoP, 'esconde', 0); }
  }
  function ligaLado(on, jaPronto) {
    if (on === ladoOn) return;
    ladoOn = on;
    anima.ctn(ladoPartes, on ? 'mostra' : 'esconde', on ? 0.05 : 0);
    if (jaPronto) ladoPartes.forEach((el) => el._tl?.progress(1));
    lado.style.pointerEvents = on ? '' : 'none';
  }
  // O nome e o tipo do projeto da vez são fitas: os textos de todas as telas empilhados dentro de uma máscara de uma
  // linha. A fita anda até o da vez no mesmo sentido da fila de telas, e só o texto da vez fica aceso (os outros
  // apagam). As duas coisas são transições do CSS, que mudam de alvo no meio do caminho sem reiniciar: rolando
  // depressa, a fita corre até o último nome e ele acende, sem tranco e sem meia palavra parada.
  for (const [chave, caixa] of Object.entries(trocas)) {
    if (!caixa) continue;
    const fita = document.createElement('span');
    fita.className = 'troca__fita';
    fita.setAttribute('aria-hidden', 'true');
    fita.style.setProperty('--n', telas.length);
    telas.forEach((t) => {
      const linha = document.createElement('span');
      linha.className = 'troca__txt';
      linha.textContent = t.dataset[chave];
      fita.appendChild(linha);
    });
    fita.firstElementChild?.classList.add('is-vez');
    const voz = document.createElement('span'); // o leitor de tela ouve só o texto da vez
    voz.className = 'so-leitor';
    voz.textContent = caixa.textContent.trim();
    caixa.replaceChildren(fita, voz);
    caixa._fita = fita;
    caixa._voz = voz;
  }
  function troca(caixa, i, texto) {
    if (!caixa?._fita) return;
    caixa._fita.style.setProperty('--i', i);
    [...caixa._fita.children].forEach((el, k) => el.classList.toggle('is-vez', k === i));
    clearTimeout(caixa._fala);
    caixa._fala = setTimeout(() => { caixa._voz.textContent = texto; }, 400);
  }
  function ligaAtivo(i) {
    if (i === ativo) return;
    ativo = i;
    const t = telas[i];
    telas.forEach((el, k) => el.classList.toggle('is-ativa', k === i));
    troca(trocas.nome, i, t.dataset.nome);
    troca(trocas.oque, i, t.dataset.oque);
  }

  // ---------- o quadro: tudo sai de p ----------
  let primeiro = true;
  let ultimaMargem = 0;
  function desenha() {
    const y = scrollY - estadoPalco.topo;
    const p = limita(y / vh, -1, total + 1);
    const dentro = y > -vh && y < estadoPalco.altura;
    estadoPalco.dentro = dentro;
    estadoPalco.p = p;
    // longe do palco, do mesmo lado do quadro anterior: nada mudou, nada a fazer
    const margem = dentro ? 0 : y <= -vh ? -1 : 1;
    if (margem && margem === ultimaMargem && !primeiro) return;
    ultimaMargem = margem;

    const e = limita((p - T.entra) / FASE.entra); // o corte
    const c = limita((p - T.recua) / FASE.recua); // o recuo
    const f = limita((p - T.fila) / (T.fim - T.fila || 1)); // a fila
    estadoPalco.entra = e;
    estadoPalco.recua = c;

    // o manifesto entra quando a tela do palco chega perto de prender
    if (p > -0.45) ligaManifesto();

    // --- o cartaz ---
    const dOn = e > 0 && c < 1;
    if (dOn !== destaqueOn) { destaqueOn = dOn; destaque.classList.toggle('is-on', dOn); }
    const hOn = dOn && c > 0;
    if (hOn !== hastesOn) { hastesOn = hOn; hastes.classList.toggle('is-on', hOn); }
    const vOn = e >= 1;
    // a camada que não está à vista fica fora do teclado e do leitor de tela (inert)
    if (vOn !== vitrineOn) { vitrineOn = vOn; vitrine.classList.toggle('is-on', vOn); vitrine.inert = !vOn; manifesto.inert = vOn; }
    const vo = c < 1;
    if (vo !== voando) { voando = vo; telas[0].classList.toggle('is-voando', vo); }

    const ee = senoide(e);
    const corte = (1 - ee) * 100;
    tela.style.setProperty('--corte', `${corte.toFixed(3)}%`);
    estadoPalco.borda = ee * vw; // até onde o cartaz já cobriu (o topo troca de cor por aqui)

    if (dOn) {
      const s = tela.style;
      if (c <= 0) {
        s.setProperty('--x', '0px'); s.setProperty('--y', '0px'); s.setProperty('--w', `${vw}px`); s.setProperty('--h', `${vh}px`);
        s.setProperty('--raio', '0px');
        s.setProperty('--desliza', `${(-(1 - ee) * 0.13 * vw).toFixed(1)}px`);
        // um resto de zoom enquanto o cartaz está cheio, para ele não congelar
        const resp = limita((p - T.cheio) / FASE.cheio);
        s.setProperty('--infla', (1 + (1 - ee) * 0.1 + 0.035 * (1 - resp)).toFixed(4));
        s.setProperty('--grao', '0.5');
      } else {
        const t = senoide(c);
        // o tamanho encolhe em proporção constante (como um zoom), a posição acompanha
        const w = vw * Math.pow(vaga.w / vw, t);
        const h = vh * Math.pow(vaga.h / vh, t);
        const k = (w - vaga.w) / (vw - vaga.w || 1); // 1 → 0, linear no tamanho
        const cx = mistura(vaga.x + vaga.w / 2, vw / 2, k);
        const cy = mistura(vaga.y + vaga.h / 2, vh / 2, k);
        s.setProperty('--x', `${(cx - w / 2).toFixed(2)}px`); s.setProperty('--y', `${(cy - h / 2).toFixed(2)}px`);
        s.setProperty('--w', `${w.toFixed(2)}px`); s.setProperty('--h', `${h.toFixed(2)}px`);
        s.setProperty('--raio', `${(vaga.raio * t * t).toFixed(2)}px`);
        // as hastes e o canto de fora da tela, na escala em que o cartaz está
        const z = w / vaga.w;
        s.setProperty('--hz', `${(vaga.haste * z).toFixed(2)}px`);
        s.setProperty('--rz', `${(vaga.raioFora * z * Math.min(1, t * 1.6)).toFixed(2)}px`);
        s.setProperty('--desliza', '0px'); s.setProperty('--infla', '1');
        s.setProperty('--grao', (0.5 * (1 - t)).toFixed(3));
      }
    }

    // --- a câmera da vitrine: a mesma proporção do cartaz, em volta da vaga ---
    if (vOn) {
      if (c < 1) {
        const t = senoide(c);
        const z = Math.pow(vw / vaga.w, 1 - t);
        const z0 = vw / vaga.w;
        const k = (z - 1) / (z0 - 1 || 1);
        const ox = vaga.x + vaga.w / 2, oy = vaga.y + vaga.h / 2;
        const dx = (vw / 2 - ox) * k, dy = (vh / 2 - oy) * k;
        camera.style.transformOrigin = `${ox.toFixed(1)}px ${oy.toFixed(1)}px`;
        camera.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${z.toFixed(4)})`;
      } else if (camera.style.transform !== 'none') {
        camera.style.transform = 'none';
      }
      if (eixo === 'y') {
        fila.style.setProperty('--anda', `${(-f * (telas.length - 1) * passoFila).toFixed(2)}px`);
        ligaAtivo(Math.round(f * (telas.length - 1)));
      } else if (c < 1 && trilho.scrollLeft) {
        trilho.scrollLeft = 0; // voltando: o cartaz decola da primeira tela
        ligaAtivo(0);
      } else if (ativo < 0) {
        ligaAtivo(0);
      }
    }

    // --- marcos de texto ---
    ligaCaso(p >= T.cheio - 0.1 && p < T.recua + 0.03, primeiro);
    ligaLado(c >= (ladoOn ? 0.74 : 0.82), primeiro);
    primeiro = false;
  }

  // ---------- telas clicáveis: o clique leva a fila até ela; na tela da vez, abre o case (case.js) ----------
  const abreCase = (i) => document.dispatchEvent(new CustomEvent('case:abre', { detail: i }));
  lado.querySelector('[data-abre-case]')?.addEventListener('click', () => abreCase(Math.max(0, ativo)));
  telas.forEach((t, i) => {
    t.querySelector('button')?.addEventListener('click', () => {
      if (i === ativo) { abreCase(i); return; }
      if (eixo === 'x') { trilho.scrollTo({ left: i * passoFila, behavior: REDUZIDO ? 'instant' : 'smooth' }); return; }
      const alvo = estadoPalco.topo + (T.fila + (i / (telas.length - 1)) * (T.fim - T.fila)) * vh;
      irPara(alvo);
    });
  });
  // ---------- teclado ----------
  // O Tab que sai da última miniatura do manifesto leva a página até a vitrine e pousa na primeira tela (sem isso o
  // foco pularia o palco inteiro, porque a vitrine ainda não existe naquele ponto da rolagem); o Shift+Tab na
  // primeira tela faz o caminho de volta. Cada tela que recebe o foco pelo teclado vem para a vaga.
  const minis = [...manifesto.querySelectorAll('.mini')];
  const botoes = telas.map((t) => t.querySelector('button'));
  const quando = (teste, f) => {
    let n = 0;
    const olha = () => { if (teste()) f(); else if (n++ < 240) requestAnimationFrame(olha); };
    olha();
  };
  // durante a viagem o foco fica na própria tela do palco (a camada de onde ele saiu vai ficar inerte)
  const estaciona = () => { tela.tabIndex = -1; tela.focus({ preventScroll: true }); };
  minis.at(-1)?.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || e.shiftKey) return;
    e.preventDefault();
    estaciona();
    irPara(estadoPalco.marcos.projetos, { imediato: REDUZIDO });
    quando(() => vitrineOn && estadoPalco.recua >= 1, () => botoes[0]?.focus({ preventScroll: true }));
  });
  botoes[0]?.addEventListener('keydown', (e) => {
    if (e.key !== 'Tab' || !e.shiftKey) return;
    e.preventDefault();
    estaciona();
    irPara(estadoPalco.marcos.manifesto, { imediato: REDUZIDO });
    quando(() => !vitrineOn && estadoPalco.entra <= 0, () => minis.at(-1)?.focus({ preventScroll: true }));
  });
  botoes.forEach((bt, i) => bt?.addEventListener('focus', () => {
    if (!bt.matches(':focus-visible') || i === ativo) return;
    if (eixo === 'x') trilho.scrollTo({ left: i * passoFila, behavior: 'instant' });
    else irPara(estadoPalco.topo + (T.fila + (i / (telas.length - 1)) * (T.fim - T.fila)) * vh, { dur: 0.7 });
  }));

  // no celular, a tela que para no meio do trilho é a da vez
  trilho.addEventListener('scroll', () => {
    if (eixo !== 'x' || !passoFila) return;
    ligaAtivo(limita(Math.round(trilho.scrollLeft / passoFila), 0, telas.length - 1));
  }, { passive: true });

  // estados iniciais (escondidos) dos textos que entram por marco
  if (!REDUZIDO) {
    frase.forEach((f) => anima.h(f, 'inicial'));
    anima.ctn(selecao, 'inicial');
    anima.h(casoH, 'inicial');
    anima.p(casoP, 'inicial');
    anima.ctn(ladoPartes, 'inicial');
  } else {
    gsap.set([...frase, selecao, ...casoH, ...casoP, ...ladoPartes], { visibility: 'visible' });
  }

  mede();
  posicao();
  return {
    mede() { mede(); posicao(); },
    posicao,
    desenha,
  };
}
