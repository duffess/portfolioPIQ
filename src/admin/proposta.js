// O gerador de proposta do /admin: um formulário e as páginas da proposta, em A4 deitado, na identidade piq.
// Páginas: capa, prévia (só com prévia), o plano, opcionais (só com algum marcado) e o fecho. O PDF sai pela
// impressão do navegador. Tudo fica neste navegador (localStorage); o print da prévia também, se couber.
import { dinheiro, dataLonga } from './extenso.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const hoje = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const lerReais = (v) => { const n = parseFloat(String(v).replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')); return isFinite(n) ? n : 0; };
const rs = (v) => `R$ ${v % 1 ? dinheiro(v) : v.toLocaleString('pt-BR')}`;

const PLANOS = {
  essencial: {
    nome: 'Essencial', valor: 997,
    itens: ['Site de página única, feito primeiro pro celular', 'Botão direto pro seu WhatsApp', 'Pronto pra aparecer no Google',
      'Desenhado e programado do zero', '3 rodadas de ajuste', 'Publicação e conexão com o seu domínio'],
  },
  completo: {
    nome: 'Completo', valor: 1397,
    itens: ['Site de até 5 páginas', 'Galeria de fotos e formulário de contato', 'Feito pro celular e pro computador',
      'Botão direto pro seu WhatsApp', 'Pronto pra aparecer no Google', '3 rodadas de ajuste', 'Publicação e conexão com o seu domínio'],
  },
};
// os opcionais sugeridos (preço é ponto de partida: vocês ajustam)
const OPCS = [
  { id: 'google', nome: 'Perfil no Google', desc: 'O seu negócio no Maps e na busca do Google, configurado e pronto pra verificar.', preco: 180 },
  { id: 'pagina', nome: 'Página extra', desc: 'Mais uma página no site, no mesmo padrão. Ex.: cardápio, equipe, serviços.', preco: 200 },
  { id: 'upgrade', nome: 'Do Essencial pro Completo', desc: 'Até 5 páginas, galeria de fotos e formulário de contato.', preco: 400, soEssencial: true },
  { id: 'insta', nome: 'Kit Instagram', desc: 'Foto de perfil, capas de destaque e 3 posts com a mesma cara do site.', preco: 250 },
];

const CHAVE = 'piq-proposta-rascunho', CHAVE_PRINT = 'piq-proposta-print';
const novo = () => ({
  cliente: '', apelido: '', cidade: '', titulo: 'Seu negócio\nno pique.',
  temPrevia: 'nao', link: '',
  plano: 'essencial', nomePlano: PLANOS.essencial.nome, valor: PLANOS.essencial.valor, valorDe: 0,
  itens: PLANOS.essencial.itens.join('\n'), prazo: 'No ar em 5 a 7 dias depois do pagamento da entrada.',
  cond: 'metade', parcelas: 6, validade: 7, data: hoje(),
  opcs: OPCS.map((o) => ({ ...o, on: false })),
});
const lê = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
let s = { ...novo(), ...(lê(CHAVE) || {}) };
let print = (() => { try { return localStorage.getItem(CHAVE_PRINT) || ''; } catch { return ''; } })();
const salva = () => { try { localStorage.setItem(CHAVE, JSON.stringify(s)); } catch {} };

// ---- formulário ----
function preencher() {
  $$('input[name], textarea[name]').forEach((el) => {
    const v = s[el.name];
    if (el.type === 'radio') el.checked = el.value === v;
    else if (el.name === 'valor' || el.name === 'valorDe') el.value = v ? dinheiro(v) : '';
    else el.value = v ?? '';
  });
  desenharOpcs();
}
function desenharOpcs() {
  $('[data-opcs]').innerHTML = s.opcs.map((o, i) => {
    const escondido = o.soEssencial && s.plano !== 'essencial';
    return `<div class="opc${o.on ? ' is-on' : ''}"${escondido ? ' hidden' : ''}>
      <label class="check"><input type="checkbox" data-opc="${i}"${o.on ? ' checked' : ''}><span><b>${esc(o.nome) || 'Opcional'}</b> · ${o.preco ? rs(o.preco) : 'sem preço'}</span></label>
      <div class="opc__campos">
        <input data-opc-campo="nome" data-i="${i}" value="${esc(o.nome)}" placeholder="Nome" aria-label="Nome do opcional">
        <textarea data-opc-campo="desc" data-i="${i}" rows="2" placeholder="Descrição" aria-label="Descrição do opcional">${esc(o.desc)}</textarea>
        <div class="linha"><span class="rs rs--cresce"><i>R$</i><input data-opc-campo="preco" data-i="${i}" inputmode="decimal" value="${o.preco ? dinheiro(o.preco) : ''}" aria-label="Preço do opcional"></span>
        ${o.id ? '' : `<button type="button" class="btn btn--fino" data-opc-tira="${i}">tirar</button>`}</div>
      </div></div>`;
  }).join('');
}

// ---- as páginas ----
const MESES = ['JANEIRO', 'FEVEREIRO', 'MARÇO', 'ABRIL', 'MAIO', 'JUNHO', 'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'];
const somaDias = (iso, n) => { const d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
const quebra = (t) => esc(t).replace(/\n/g, '<br>');
const marca = (cls = '') => `<span class="pq ${cls}">piq<i>.</i></span>`;
const ZAP = 'https://wa.me/5521992217782?text=' + encodeURIComponent('Oi! Vi a proposta da piq.');

function condicao() {
  if (s.cond === 'metade') return `50% na entrada (${rs(s.valor / 2)}) e 50% na entrega.`;
  if (s.cond === 'vista') return 'À vista, no Pix.';
  if (s.cond === 'cartao') return `Em até ${s.parcelas}x sem juros no cartão.`;
  return '';
}

function paginas() {
  const nome = s.apelido.trim() || s.cliente.trim() || '[cliente]';
  const cab = (n, rot) => `<header class="pg__cab">${marca('pq--p')}<span>${esc(s.cliente.trim().toUpperCase() || '[CLIENTE]')}</span><span>${String(n).padStart(2, '0')} / ${rot}</span></header>`;
  const pe = (extra = '') => `<footer class="pg__pe"><span>piq. · se fala pique</span><span>${extra}</span></footer>`;
  const [a, m] = s.data.split('-');
  const ops = s.opcs.filter((o) => o.on && o.nome.trim() && !(o.soEssencial && s.plano !== 'essencial'));
  const pags = [];
  let n = 0;

  // capa
  pags.push(`<section class="pg pg--tinta pg--capa">
    <div class="grao"></div>
    <header class="pg__topo"><span>${esc(s.cliente.trim().toUpperCase() || '[CLIENTE]')}</span><span>PROPOSTA / ${MESES[m - 1]} ${a}</span></header>
    <h1 class="capa__t">${quebra(s.titulo || ' ')}</h1>
    <div class="capa__pe">${marca('pq--capa')}<p>Preparado para ${esc(s.cliente.trim() || '[cliente]')}${s.cidade.trim() ? `<br>${esc(s.cidade.trim())}` : ''}</p></div>
  </section>`);

  // prévia
  if (s.temPrevia === 'sim') {
    n++;
    const url = s.link.trim();
    const curto = url.replace(/^https?:\/\//, '').replace(/\/$/, '') || '[link da prévia]';
    pags.push(`<section class="pg pg--papel">
      ${cab(n, 'PRÉVIA')}
      <div class="pv">
        <div class="pv__txt">
          <p class="rot">A PRÉVIA</p>
          <h2 class="t">O seu site,<br>já de pé.</h2>
          <p class="nota">Os textos e as fotos ainda podem mudar. Antes de publicar, a gente ajusta tudo com você.</p>
          ${url ? `<a class="cta" href="${esc(url)}">Abrir a prévia ↗</a>` : '<span class="cta cta--falta">[link da prévia]</span>'}
        </div>
        <figure class="nav">
          <div class="nav__barra"><i></i><i></i><i></i><span>${esc(curto)}</span></div>
          ${print ? `<img src="${print}" alt="Prévia do site de ${esc(nome)}">` : '<div class="nav__vazio">[print da prévia]</div>'}
        </figure>
      </div>
      ${pe()}
    </section>`);
  }

  // o plano
  n++;
  const itens = s.itens.split('\n').map((t) => t.trim()).filter(Boolean);
  const cond = condicao();
  const validade = dataLonga(somaDias(s.data, s.validade || 7));
  pags.push(`<section class="pg pg--papel">
    ${cab(n, 'PROPOSTA')}
    <div class="pl">
      <div class="pl__esq">
        <p class="rot">A PROPOSTA</p>
        <h2 class="t">O site da ${esc(nome)}.</h2>
        <p class="pl__plano">Plano ${esc(s.nomePlano || '')}</p>
        ${s.valorDe > s.valor ? `<p class="pl__de">${rs(s.valorDe)}</p>` : ''}
        <p class="pl__valor">${s.valor > 0 ? rs(s.valor) : 'R$ [valor]'}</p>
        ${cond ? `<p class="pl__cond">${esc(cond)}</p>` : ''}
        <p class="pl__val">Proposta válida até ${validade}.</p>
      </div>
      <div class="pl__dir">
        <p class="rot rot--fino">O QUE VEM JUNTO</p>
        <ul class="lista">${itens.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
        <div class="cards">
          <div class="card"><p class="rot rot--fino">PRAZO</p><p>${esc(s.prazo)}</p></div>
          <div class="card"><p class="rot rot--fino">DOMÍNIO</p><p>Fica no seu nome. Você registra, a gente conecta e publica.</p></div>
          <div class="card"><p class="rot rot--fino">HOSPEDAGEM</p><p>Por nossa conta, sem custo e sem mensalidade.</p></div>
        </div>
      </div>
    </div>
    ${pe()}
  </section>`);

  // opcionais
  if (ops.length) {
    n++;
    pags.push(`<section class="pg pg--tinta">
      <div class="grao"></div>
      ${cab(n, 'OPCIONAIS')}
      <div class="op">
        <p class="rot rot--claro">DAQUI PRA FRENTE, É OPCIONAL</p>
        <h2 class="t">O site fecha em ${s.valor > 0 ? rs(s.valor) : 'R$ [valor]'}.<br>O resto é pra quem quer ir além.</h2>
        <div class="op__grade op__grade--${Math.min(ops.length, 4)}">${ops.map((o) => `<div class="op__item">
          <p class="op__nome">${esc(o.nome)}</p><p class="op__preco">${o.preco ? rs(o.preco) : 'sob consulta'}</p><p class="op__desc">${esc(o.desc)}</p></div>`).join('')}</div>
      </div>
      ${pe('Opcional. Não muda o valor do site.')}
    </section>`);
  }

  // fecho
  pags.push(`<section class="pg pg--tinta pg--fecho">
    <div class="grao"></div>
    <h2 class="capa__t">Bora colocar<br>no ar? É só chamar.</h2>
    <a class="cta cta--acido" href="${ZAP}">Chamar no WhatsApp ↗</a>
    <ul class="fecho__contatos"><li>(21) 99221-7782</li><li>oi@somospiq.com</li><li>somospiq.com</li><li>@somospiq</li></ul>
    <img class="fecho__pingo" src="/img/mascote.svg" alt="" width="400" height="470">
    <div class="capa__pe">${marca('pq--capa')}<p>Seu negócio no pique.</p></div>
  </section>`);
  return pags.join('');
}

// ---- desenho ----
function desenhar() {
  $('[data-so-previa]').hidden = s.temPrevia !== 'sim';
  $('[data-sem-previa]').hidden = s.temPrevia === 'sim';
  $('[data-so-cartao]').hidden = s.cond !== 'cartao';
  $('[data-paginas]').innerHTML = paginas();
  const faltam = [!s.cliente.trim(), !(s.valor > 0), s.temPrevia === 'sim' && !s.link.trim()].filter(Boolean).length;
  $('[data-faltam]').textContent = faltam ? `Faltam ${faltam} ${faltam === 1 ? 'campo' : 'campos'}.` : 'Tudo pronto.';
  $('[data-pdf]').disabled = faltam > 0;
  $$('[data-campo]').forEach((el) => {
    const k = el.dataset.campo;
    const v = k === 'print' ? print : s[k];
    el.classList.toggle('is-ok', typeof v === 'number' ? v > 0 : !!String(v ?? '').trim());
  });
  escala();
  salva();
}
// a prévia das páginas cabe na coluna (cada página tem 1123 px de largura, o A4 deitado a 96 dpi)
function escala() {
  const caixa = $('.ct__previa');
  $('[data-paginas]').style.zoom = Math.min(1, (caixa.clientWidth - 2) / 1123);
}
addEventListener('resize', escala);

// ---- eventos ----
document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.dataset.opcCampo) {
    const o = s.opcs[el.dataset.i];
    o[el.dataset.opcCampo] = el.dataset.opcCampo === 'preco' ? lerReais(el.value) : el.value;
    const rot = el.closest('.opc').querySelector('.check span');
    rot.innerHTML = `<b>${esc(o.nome) || 'Opcional'}</b> · ${o.preco ? rs(o.preco) : 'sem preço'}`;
    desenhar(); return;
  }
  if (!el.name || el.type === 'radio' || el.type === 'file') return;
  let v = el.value;
  if (el.name === 'valor' || el.name === 'valorDe') v = lerReais(v);
  else if (el.name === 'parcelas' || el.name === 'validade') v = Math.max(0, parseInt(v, 10) || 0);
  s[el.name] = v;
  if (['valor', 'itens', 'nomePlano'].includes(el.name)) marcaSobMedida();
  desenhar();
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.type === 'radio' && el.name) {
    s[el.name] = el.value;
    if (el.name === 'plano' && PLANOS[el.value]) {
      const pl = PLANOS[el.value];
      Object.assign(s, { nomePlano: pl.nome, valor: pl.valor, itens: pl.itens.join('\n') });
      preencher();
    }
    if (el.name === 'plano') desenharOpcs();
    desenhar();
  }
  if (el.dataset.opc) { s.opcs[el.dataset.opc].on = el.checked; el.closest('.opc').classList.toggle('is-on', el.checked); desenhar(); }
  if (el.matches('[data-print]') && el.files[0]) lerPrint(el.files[0]);
});
document.addEventListener('focusout', (e) => {
  const el = e.target;
  if (el.name === 'valor' || el.name === 'valorDe') el.value = s[el.name] ? dinheiro(s[el.name]) : '';
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.hasAttribute('data-opc-add')) { s.opcs.push({ nome: '', desc: '', preco: 0, on: true }); desenharOpcs(); desenhar(); return; }
  if (b.dataset.opcTira) { s.opcs.splice(+b.dataset.opcTira, 1); desenharOpcs(); desenhar(); return; }
  if (b.hasAttribute('data-do-contrato')) { doContrato(b); return; }
  if (b.hasAttribute('data-pdf')) { baixar(); return; }
  if (b.hasAttribute('data-zerar')) {
    if (!confirm('Começar uma proposta nova? Os dados desta proposta são apagados.')) return;
    s = novo(); print = ''; try { localStorage.removeItem(CHAVE_PRINT); } catch {}
    $('[data-print-nome]').textContent = 'Escolher imagem (16:9 fica melhor)';
    preencher(); desenhar();
  }
});
function marcaSobMedida() {
  const pl = PLANOS[s.plano];
  if (pl && (s.valor !== pl.valor || s.itens !== pl.itens.join('\n') || s.nomePlano !== pl.nome)) {
    s.plano = 'livre';
    $$('[name="plano"]').forEach((r) => { r.checked = r.value === 'livre'; });
  }
}

// o print: reduzido para 1600 px de largura em WebP, para caber no localStorage e no PDF
function lerPrint(arq) {
  const img = new Image();
  img.onload = () => {
    const w = Math.min(1600, img.naturalWidth), h = Math.round(img.naturalHeight * (w / img.naturalWidth));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, w, h);
    print = c.toDataURL('image/webp', 0.82);
    try { localStorage.setItem(CHAVE_PRINT, print); } catch {}
    URL.revokeObjectURL(img.src);
    $('[data-print-nome]').textContent = arq.name;
    desenhar();
  };
  img.src = URL.createObjectURL(arq);
}

// puxa do rascunho do contrato: o cliente, o plano, o valor e a condição
function doContrato(b) {
  const c = (() => { try { return JSON.parse(localStorage.getItem('piq-contrato-rascunho')); } catch { return null; } })();
  if (!c) { b.textContent = 'Nenhum contrato neste navegador'; setTimeout(() => { b.textContent = 'Puxar cliente e plano do contrato'; }, 1800); return; }
  if (c.ce?.nome) s.cliente = c.ce.nome;
  if (PLANOS[c.plano]) { const pl = PLANOS[c.plano]; Object.assign(s, { plano: c.plano, nomePlano: pl.nome, itens: pl.itens.join('\n') }); }
  if (c.valor > 0) s.valor = c.valor;
  if (c.cond === 'vista') s.cond = 'vista';
  else if (c.cond === 'entrada' && Math.abs(c.entrada - c.valor / 2) < 0.01) s.cond = 'metade';
  if (/cart/i.test(c.forma || '') && c.parcelas > 1) { s.cond = 'cartao'; s.parcelas = c.parcelas; }
  marcaSobMedida();
  preencher(); desenhar();
  b.textContent = 'Puxado do contrato ✓'; setTimeout(() => { b.textContent = 'Puxar cliente e plano do contrato'; }, 1800);
}

function baixar() {
  const slug = (s.apelido || s.cliente || 'cliente').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const antes = document.title;
  document.title = `proposta-piq-${slug}-${s.data}`;
  addEventListener('afterprint', () => { document.title = antes; }, { once: true });
  print_();
}
const print_ = () => window.print();

if (print) $('[data-print-nome]').textContent = 'Imagem salva neste navegador';
preencher();
desenhar();
