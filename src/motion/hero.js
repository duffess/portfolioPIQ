// Hero. A abertura é a composição se armando (não há tela de carregamento): as quatro linhas do título sobem de
// dentro das suas máscaras, só texto; em seguida as duas janelas de vídeo se abrem dentro das linhas e empurram as
// palavras para o lugar; o selo do mascote pousa por cima das letras, e a legenda e a apresentação sobem por último.
// Com a rolagem, as linhas se afastam de leve para lados opostos, o vídeo anda dentro das janelas e o selo gira como
// uma roda. Com o mouse em cima do título, as letras perto do cursor ganham peso sem sair do lugar.
import { gsap, ScrollTrigger, DUR, REDUZIDO, desktop } from './ease.js';
import { anima, partir } from './texto.js';

// a abertura: quando cada peça começa (s) e de quanto o texto sobe (% da própria altura: a máscara inteira)
const ABRE = { linhas: 0.15, passo: 0.11, arco: 0.78, faixa: 0.9, cauda: 1.02, selo: 1.5, legenda: 1.62, intro: 1.75, sobe: 145, espera: 0.09, acende: 0.2 };
// o peso das letras perto do cursor: o alcance (em alturas de maiúscula; na vertical ele é mais curto), o tempo que
// a letra leva para ganhar peso e para perder (s): chega depressa, solta devagar, sem passar do ponto; e o peso de
// repouso e o teto de cada fonte. O teto é baixo de propósito: acima de ~600 a serifa de título abre serifas em
// cunha, pontudas, e as letras passam a se encostar (a caixa de cada letra não cresce)
const PESO = { raio: 3.4, achata: 1.9, ganha: 0.09, perde: 0.32, serifa: [300, 700], sans: [800, 900] };

export function hero() {
  const sec = document.querySelector('.hero');
  if (!sec) return { entra() {} };
  const html = document.documentElement;
  const linhas = [...sec.querySelectorAll('[data-linha]')];
  const titulos = [...sec.querySelectorAll('.hero__titulo [data-parte="h"]')];
  const janelas = [...sec.querySelectorAll('[data-janela]')];
  const videos = [...sec.querySelectorAll('.janela__video')];
  const legenda = sec.querySelector('.hero__legenda');
  const selo = sec.querySelector('[data-selo]');
  const seloVaga = sec.querySelector('.selo-vaga');
  const mascote = sec.querySelector('.selo__mascote');
  const topo = [...document.querySelectorAll('[data-parte="topo"]')];
  const astro = sec.querySelector('.hero__astro');
  const lede = sec.querySelector('.hero__lede');
  const conheca = sec.querySelector('.hero__intro .seta-link');

  // as letras do título ficam partidas desde o começo (o hover usa uma por uma; partir depois mexeria no espaçamento)
  titulos.forEach((t) => partir(t, 'h'));

  // ---------- abertura ----------
  const parado = html.classList.contains('sem-entrada') || REDUZIDO;
  let montado = false; // o título só reage ao mouse depois de montado
  function entra() {
    if (parado) {
      gsap.set([...titulos, ...janelas, legenda, seloVaga, astro, lede, conheca, ...topo], { visibility: 'visible' });
      montado = true;
      return;
    }
    anima.ctn(topo, 'mostra', 0.05);
    const tl = gsap.timeline({ onComplete: () => { montado = true; } });
    // 1 · as linhas sobem de dentro das máscaras, de cima para baixo. A linha só acende quando as maiúsculas chegam à
    //     borda da máscara (ABRE.espera): sem isso, o acento de uma letra como o Ú sairia sozinho na frente das outras
    titulos.forEach((t, i) => {
      const quando = ABRE.linhas + i * ABRE.passo;
      tl.set(t, { visibility: 'visible' }, 0);
      tl.to(t, { yPercent: 0, duration: DUR.l, ease: 'a-out', clearProps: 'transform' }, quando);
      tl.to(t, { opacity: 1, duration: ABRE.acende, ease: 'none', clearProps: 'opacity' }, quando + ABRE.espera);
    });
    // 2 · as janelas se abrem dentro das linhas e empurram as palavras; o vídeo de dentro aproxima e solta
    const solta = (el) => () => { el.style.removeProperty('--abre'); el.style.removeProperty('--zoom'); };
    janelas.forEach((j, i) => {
      const quando = i ? ABRE.faixa : ABRE.arco;
      tl.set(j, { visibility: 'visible' }, quando);
      tl.to(j, { '--abre': 1, '--zoom': 1, duration: DUR.m, ease: 'a-io', onComplete: solta(j) }, quando);
    });
    // a última linha abre espaço para a legenda e para o selo
    cauda.forEach((el) => tl.to(el, { '--abre': 1, duration: DUR.m, ease: 'a-io', onComplete: solta(el) }, ABRE.cauda));
    if (legenda) tl.to(legenda, { width: largLegenda, duration: DUR.m, ease: 'a-io', clearProps: 'width' }, ABRE.cauda);
    // 3 · o selo do mascote pousa como um adesivo
    if (selo) {
      tl.set(seloVaga, { visibility: 'visible' }, ABRE.selo);
      tl.fromTo(selo, { scale: 1.45, rotation: -16, opacity: 0 }, { scale: 1, rotation: 0, opacity: 1, duration: DUR.m, ease: 'a-out', clearProps: 'transform,opacity' }, ABRE.selo);
    }
    // 4 · a legenda e a apresentação, por último
    anima.p(legenda, 'mostra', ABRE.legenda);
    anima.ctn(astro, 'mostra', ABRE.intro - 0.05);
    anima.p(lede, 'mostra', ABRE.intro);
    anima.ctn(conheca, 'mostra', ABRE.intro + 0.25);
  }
  // o estado escondido de cada peça, antes de a abertura começar
  const cauda = [legenda, seloVaga].filter(Boolean);
  let largLegenda = 0;
  if (!parado) {
    anima.ctn(topo, 'inicial');
    gsap.set(titulos, { yPercent: ABRE.sobe, opacity: 0 });
    gsap.set(janelas, { '--abre': 0, '--zoom': 1.3 });
    anima.p(legenda, 'inicial');
    largLegenda = legenda ? legenda.getBoundingClientRect().width : 0;
    gsap.set(cauda, { '--abre': 0 });
    if (legenda) gsap.set(legenda, { width: 0 });
    anima.ctn([astro, conheca], 'inicial');
    anima.p(lede, 'inicial');
  }

  // ---------- com a rolagem ----------
  if (!REDUZIDO) {
    const desvio = [-1, 1, -1, 1]; // cada linha anda para um lado
    ScrollTrigger.create({
      trigger: sec,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      onUpdate: (st) => {
        const p = st.progress;
        const passo = (desktop() ? 0.034 : 0.05) * innerWidth;
        linhas.forEach((l, i) => { l.style.translate = `${(desvio[i] * p * passo).toFixed(1)}px 0`; });
        videos.forEach((v, i) => { v.style.translate = `0 ${((i ? 1 : -1) * (p * 2 - 0.5) * 7).toFixed(2)}%`; });
        selo?.style.setProperty('--giro', `${(p * 230).toFixed(1)}deg`);
      },
    });
  }

  // ---------- o título reage ao mouse: as letras perto do cursor ganham peso ----------
  // Só com mouse de verdade, só com o cursor em cima do título e nunca enquanto a página rola. O peso é o eixo wght
  // das duas fontes variáveis: máximo embaixo do cursor, caindo aos poucos nas letras vizinhas (e, bem menos, nas
  // linhas de cima e de baixo). Cada letra corre para o peso dela depressa e volta devagar, sem passar do ponto: o
  // cursor deixa um rastro de tinta que seca. A caixa de cada letra fica com a largura do peso normal e a letra
  // engorda por cima dela, centrada: nada na linha sai do lugar.
  const titulo = sec.querySelector('.hero__titulo');
  if (titulo && !REDUZIDO && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let letras = null, cx = 0, cy = 0, dentro = false, vivo = false, raio = 0;
    const monta = () => {
      letras = titulos.flatMap((t) => {
        const [base, teto] = t.classList.contains('hl__t--sans') ? PESO.sans : PESO.serifa;
        const corpo = parseFloat(getComputedStyle(t).fontSize);
        return partir(t, 'h').chars.map((el) => ({ el, base, teto, w: base, escrito: base, larg: el.getBoundingClientRect().width / corpo }));
      });
      // lidas todas as larguras, cada caixa é fixada (em em: acompanha o tamanho da tela)
      letras.forEach((l) => {
        l.el.style.width = `${l.larg.toFixed(4)}em`;
        l.el.style.display = 'inline-flex';
        l.el.style.justifyContent = 'center';
      });
    };
    const quadro = (_t, dt) => {
      const ativo = dentro && !html.classList.contains('is-scrolling');
      // lê a posição de todas as letras e só depois escreve os pesos
      const alvos = letras.map((l) => {
        if (!ativo) return l.base;
        const r = l.el.getBoundingClientRect();
        const d = Math.hypot(cx - (r.left + r.width / 2), (cy - (r.top + r.height * 0.42)) * PESO.achata);
        const f = Math.max(0, 1 - d / raio);
        return l.base + (l.teto - l.base) * f * f * (3 - 2 * f);
      });
      const s = Math.min(0.05, dt / 1000);
      let mexe = false;
      letras.forEach((l, i) => {
        l.w += (alvos[i] - l.w) * (1 - Math.exp(-s / (alvos[i] > l.w ? PESO.ganha : PESO.perde)));
        if (Math.abs(alvos[i] - l.w) > 0.5) mexe = true;
        const w = Math.round(l.w);
        if (w !== l.escrito) { l.escrito = w; l.el.style.fontWeight = w === l.base ? '' : w; }
      });
      if (!mexe && !ativo) {
        // assentou: tudo de volta ao peso do CSS
        vivo = false;
        gsap.ticker.remove(quadro);
        letras.forEach((l) => { l.w = l.base; l.escrito = l.base; l.el.style.fontWeight = ''; });
      }
    };
    titulo.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse' || !montado) return;
      cx = e.clientX; cy = e.clientY; dentro = true;
      if (!letras) monta();
      raio = PESO.raio * parseFloat(getComputedStyle(titulo).fontSize) * 0.715;
      if (!vivo) { vivo = true; gsap.ticker.add(quadro); }
    }, { passive: true });
    titulo.addEventListener('pointerleave', () => { dentro = false; });
  }

  // ---------- o mascote: um clique e ele dá uma volta com um pulinho ----------
  selo?.addEventListener('click', () => {
    if (REDUZIDO || gsap.isTweening(mascote)) return;
    gsap.timeline()
      .to(mascote, { rotation: '+=360', duration: DUR.l, ease: 'a-io' })
      .to(mascote, { yPercent: -16, duration: DUR.s, ease: 'a-out' }, 0)
      .to(mascote, { yPercent: 0, duration: DUR.m, ease: 'a-io' }, DUR.s)
      .set(mascote, { clearProps: 'transform' });
  });

  // ---------- vídeos: tocam só com o hero na tela; se o navegador recusar o autoplay, o pôster fica ----------
  const toca = (v) => v.play?.().catch(() => {});
  new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? toca(e.target) : e.target.pause?.())), { rootMargin: '10% 0px' })
    .observe(videos[0]);
  if (videos[1]) new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? toca(e.target) : e.target.pause?.())), { rootMargin: '10% 0px' }).observe(videos[1]);
  addEventListener('pointerdown', () => videos.forEach((v) => { if (v.paused && v.play && v.getBoundingClientRect().bottom > 0) toca(v); }), { once: true, passive: true });

  return { entra };
}

/** o asterisco que gira devagar (por tempo), só enquanto está na tela */
export function giros() {
  if (REDUZIDO) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-vivo', e.isIntersecting)));
  document.querySelectorAll('[data-gira]').forEach((el) => io.observe(el));
}
