// Fecho e rodapé: os dois vídeos do título só carregam e tocam quando a folha chega perto; o mascote atravessa o
// nome gigante andando no passo da rolagem (gingando a cada passada) e o asterisco do nome gira junto.
// A última tela: com a rolagem no fim, o título do fecho ou aparece inteiro ou não aparece (mede(), no computador).
import { ScrollTrigger, REDUZIDO, desktop } from './ease.js';

const MARGEM = 40; // do título inteiro até a borda de cima da última tela (px)
const FOLGA = 6; // quanto o título passa da borda quando sai (px)

export function fecho() {
  const sec = document.querySelector('.fecho');
  if (!sec) return null;
  const titulo = sec.querySelector('.fecho__titulo');
  const videos = [...sec.querySelectorAll('[data-video-eco]')];
  const nome = sec.querySelector('[data-nome-gigante]');
  const mascote = sec.querySelector('[data-andarilho]');
  const astro = sec.querySelector('[data-gira-rolagem]');
  const ponto = sec.querySelector('[data-ponto]');
  const geada = sec.querySelector('[data-geada]');

  // o nome gigante entra desfocado e ganha foco quando chega à tela (uma vez)
  if (geada) {
    if (REDUZIDO) geada.classList.add('is-nitido');
    else new IntersectionObserver((es, io) => {
      if (es.some((e) => e.isIntersecting)) { geada.classList.add('is-nitido'); io.disconnect(); }
    }, { threshold: 0.2 }).observe(geada);
  }

  // onde fica o ponto (o círculo de tinta, não a caixa do caractere), em px dentro do nome
  const lapis = document.createElement('canvas').getContext('2d');
  function alvoDoPonto() {
    const fs = parseFloat(getComputedStyle(nome).fontSize);
    lapis.font = `800 ${fs}px Unbounded`;
    const m = lapis.measureText('.');
    const rn = nome.getBoundingClientRect(), rp = ponto.getBoundingClientRect();
    const base = rp.top - rn.top + 0.995 * fs; // a caixa do caractere começa uma ascendente acima da linha de base
    return {
      x: rp.left - rn.left + (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2,
      y: base - (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2,
      d: m.actualBoundingBoxRight + m.actualBoundingBoxLeft,
    };
  }
  const suave = (t) => t * t * (3 - 2 * t);
  const corte = (v) => Math.max(0, Math.min(1, v));
  // as fases da rolagem: anda até 0,72; pula até 0,95; amassa ao pousar até 0,99; daí em diante é o ponto
  const ANDA = 0.72, PULA = 0.95, POUSA = 0.99;
  function pingo(p) {
    const W = mascote.offsetWidth, H = mascote.offsetHeight;
    const a = alvoDoPonto();
    const corpo = W * 0.6; // a bola tem 240 de 400 do desenho
    const xFim = a.x - W / 2, yFim = a.y - (mascote.offsetTop + H * 0.4255);
    const xPe = Math.max(0, xFim - W * 0.9); // onde ele toma impulso, um pouco antes do ponto
    let x, y = 0, s = 1, sx = 1, sy = 1, giro = 0;
    if (p < ANDA) {
      x = W * 0.2 + (xPe - W * 0.2) * (p / ANDA);
      giro = Math.sin(p * Math.PI * 11) * 5.5;
    } else {
      const q = suave(corte((p - ANDA) / (PULA - ANDA)));
      x = xPe + (xFim - xPe) * q;
      y = yFim * q - Math.sin(Math.PI * q) * H * 0.55;
      s = 1 + (a.d / corpo - 1) * q;
      giro = q * 360;
      const r = corte((p - PULA) / (POUSA - PULA));
      const amassa = Math.sin(Math.PI * r);
      sx = s * (1 + 0.18 * amassa);
      sy = s * (1 - 0.22 * amassa);
    }
    if (p < ANDA) { sx = s; sy = s; }
    const st = mascote.style;
    st.setProperty('--x', `${x.toFixed(1)}px`);
    st.setProperty('--y', `${y.toFixed(1)}px`);
    st.setProperty('--sx', sx.toFixed(4));
    st.setProperty('--sy', sy.toFixed(4));
    st.setProperty('--ginga', `${(giro % 360).toFixed(2)}deg`);
    nome.classList.toggle('no-ponto', p >= POUSA);
  }

  // vídeos: carregam a uma tela de distância, tocam só à vista
  if (!REDUZIDO) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting) { v.preload = 'auto'; v.play?.().catch(() => {}); } else { v.pause(); }
    }), { rootMargin: '60% 0px' });
    videos.forEach((v) => io.observe(v));
  }

  if (nome && mascote && ponto) {
    if (REDUZIDO) {
      // sem movimento: ele já nasce no lugar do ponto, parado
      const pousa = () => pingo(1);
      const img = mascote.querySelector('img') || mascote;
      if (img.complete) pousa(); else img.addEventListener('load', pousa, { once: true });
      addEventListener('resize', pousa);
    } else {
      const st = ScrollTrigger.create({
        trigger: nome,
        start: 'top bottom',
        end: 'max', // o nome é cortado pela base: o fim da cena é o fim da página
        scrub: true,
        onUpdate: (s) => {
          pingo(s.progress);
          astro?.style.setProperty('--giro', `${(s.progress * 150 - 150).toFixed(1)}deg`);
        },
        onRefresh: (s) => pingo(s.progress),
      });
      (mascote.querySelector('img') || mascote).addEventListener('load', () => pingo(st.progress), { once: true });
    }
  }

  // ---------- a última tela ----------
  // A página termina no nome gigante, e o que sobra da tela acima dele é o fecho. Do topo do título ao pé da página
  // há uma altura fixa; conforme a tela, o título cairia cortado pelo meio. Então: se falta pouco para ele caber
  // inteiro, os vãos de baixo encolhem o que falta (--aperto); se falta mais do que eles têm para dar, o vão entre o
  // título e a linha de contato cresce até o título sair inteiro (--respiro). As medidas são do layout (offsetTop),
  // que não muda com as animações de entrada.
  const noDoc = (el) => { let y = 0; for (let e = el; e; e = e.offsetParent) y += e.offsetTop; return y; };
  function mede() {
    sec.style.setProperty('--aperto', '0');
    sec.style.setProperty('--respiro', '0px');
    if (!titulo || !desktop()) return;
    const pe = document.documentElement.scrollHeight;
    const doTopo = pe - noDoc(titulo); // do topo do título ao pé da página
    const falta = doTopo + MARGEM - innerHeight;
    if (falta <= 0) return; // cabe com sobra
    sec.style.setProperty('--aperto', '1');
    const cede = pe - document.documentElement.scrollHeight; // quanto os vãos têm para dar
    if (falta <= cede) {
      sec.style.setProperty('--aperto', (falta / cede).toFixed(4));
    } else {
      sec.style.setProperty('--aperto', '0');
      const doPe = doTopo - titulo.offsetHeight; // do pé do título ao pé da página
      sec.style.setProperty('--respiro', `${Math.max(0, Math.ceil(innerHeight + FOLGA - doPe))}px`);
    }
  }

  return { mede };
}
