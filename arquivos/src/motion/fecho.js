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

  // vídeos: carregam a uma tela de distância, tocam só à vista
  if (!REDUZIDO) {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      const v = e.target;
      if (e.isIntersecting) { v.preload = 'auto'; v.play?.().catch(() => {}); } else { v.pause(); }
    }), { rootMargin: '60% 0px' });
    videos.forEach((v) => io.observe(v));
  }

  if (nome && mascote && !REDUZIDO) {
    ScrollTrigger.create({
      trigger: nome,
      start: 'top bottom',
      end: 'bottom bottom',
      scrub: true,
      onUpdate: (st) => {
        const p = st.progress;
        const curso = nome.clientWidth - mascote.offsetWidth;
        mascote.style.setProperty('--passo', `${(curso * (0.04 + 0.9 * p)).toFixed(1)}px`);
        mascote.style.setProperty('--ginga', `${(Math.sin(p * Math.PI * 11) * 5.5).toFixed(2)}deg`);
        astro?.style.setProperty('--giro', `${(p * 150 - 150).toFixed(1)}deg`);
      },
    });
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
