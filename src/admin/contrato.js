// O gerador de contrato do /admin: o formulário em cinco fases, a prévia ao vivo e o PDF (pela impressão do
// navegador). Nada sai deste navegador: o rascunho e os dados do contratado ficam só no localStorage.
import { montar, emHTML, emTexto, faltam, CLAUSULA1, CLAUSULA2, PLANOS, tipoDoProjeto, prazoTexto } from './contrato-texto.js';
import { extenso, reais, dinheiro, dataLonga } from './extenso.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const hoje = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const CHAVE = 'piq-contrato-rascunho', CHAVE_EU = 'piq-contratado';
// o padrão é a oferta da piq.: plano Essencial, no ar em 7 dias, 50% na entrada e 50% na entrega, hospedagem incluída
const doPlano = (k) => {
  const pl = PLANOS[k];
  return { nome: pl.nome, c1: [...pl.c1], extras: [...pl.extras], c2: [...pl.c2] };
};
const novo = () => ({
  ce: { tipo: 'pf', nome: '', doc: '', end: '', rep: '' },
  plano: 'essencial', proj: doPlano('essencial'), hosp: 'sim',
  prazo: { n: 7, un: 'dias corridos' },
  valor: 997, forma: 'Pix', parcelas: 6, cond: 'entrada', entrada: 498.5, saldo: 'entrega', rev: 3, aprova: 5,
  foro: 'Rio de Janeiro', cidade: 'Rio de Janeiro', data: hoje(),
});
const lê = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
let s = { ...novo(), ...(lê(CHAVE) || {}) };
s.co = { tipo: 'pf', nome: '', doc: '', end: '', email: '', ...(lê(CHAVE_EU) || {}) };
const salva = () => {
  const { co, ...resto } = s;
  try { localStorage.setItem(CHAVE, JSON.stringify(resto)); localStorage.setItem(CHAVE_EU, JSON.stringify(co)); } catch {}
};

// ---- CPF e CNPJ: máscara e dígitos verificadores ----
const digitos = (v) => (v || '').replace(/\D/g, '');
function mascara(v, pj) {
  const d = digitos(v).slice(0, pj ? 14 : 11);
  return pj
    ? d.replace(/^(\d{2})(\d)/, '$1.$2').replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3').replace(/\.(\d{3})(\d)/, '.$1/$2').replace(/(\d{4})(\d)/, '$1-$2')
    : d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}
function cpfOk(v) {
  const d = digitos(v);
  if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
  const dv = (n) => { let t = 0; for (let i = 0; i < n; i++) t += +d[i] * (n + 1 - i); const r = (t * 10) % 11; return r === 10 ? 0 : r; };
  return dv(9) === +d[9] && dv(10) === +d[10];
}
function cnpjOk(v) {
  const d = digitos(v);
  if (d.length !== 14 || /^(\d)\1+$/.test(d)) return false;
  const dv = (n) => { const p = n === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const t = p.reduce((a, w, i) => a + +d[i] * w, 0) % 11; return t < 2 ? 0 : 11 - t; };
  return dv(12) === +d[12] && dv(13) === +d[13];
}
const docOk = (p) => (p.tipo === 'pj' ? cnpjOk(p.doc) : cpfOk(p.doc));
const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v || '');
const lerReais = (v) => { const n = parseFloat(String(v).replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')); return isFinite(n) ? n : 0; };

// ---- o que vai para o texto: documento inválido conta como campo vazio ----
function paraOContrato() {
  const ce = { ...s.ce, doc: docOk(s.ce) ? s.ce.doc : '' };
  const co = { ...s.co, doc: docOk(s.co) ? s.co.doc : '', email: emailOk(s.co.email) ? s.co.email : '' };
  return { ...s, ce, co, hosp: s.hosp === 'sim' };
}

// ---- campos: estado -> formulário ----
const pega = (caminho) => caminho.split('.').reduce((o, k) => o?.[k], s);
const põe = (caminho, v) => { const ks = caminho.split('.'); const ult = ks.pop(); ks.reduce((o, k) => o[k], s)[ult] = v; };

function preencher() {
  $$('input[name], textarea[name], select[name]').forEach((el) => {
    const v = pega(el.name);
    if (el.type === 'radio') el.checked = el.value === v;
    else if (el.name === 'valor' || el.name === 'entrada') el.value = v ? dinheiro(v) : '';
    else el.value = v ?? '';
  });
  $('[data-rev-n]').textContent = s.rev;
  desenharChecks();
  desenharExtras();
}

function desenharChecks() {
  [['c1', CLAUSULA1], ['c2', CLAUSULA2]].forEach(([k, lista]) => {
    $(`[data-checks="${k}"]`).innerHTML = lista.map((t, i) =>
      `<label class="check"><input type="checkbox" data-c="${k}" value="${i}"${s.proj[k].includes(t) ? ' checked' : ''}><span>${t}</span></label>`).join('');
    const todos = s.proj[k].length === lista.length;
    $(`[data-todos="${k}"]`).textContent = todos ? 'Desmarcar todos' : 'Marcar todos';
  });
}
function desenharExtras() {
  $('[data-extras]').innerHTML = s.proj.extras.map((t, i) =>
    `<li><span>${t.replace(/</g, '&lt;')}</span><button type="button" class="link" data-tira="${i}" aria-label="Tirar ${t.replace(/"/g, '')}">tirar</button></li>`).join('');
}

// ---- desenho: rótulos, validação, dizeres por extenso, prévia ----
const REQ = [
  ['ce.nome', () => s.ce.nome.trim()], ['ce.doc', () => docOk(s.ce)], ['ce.end', () => s.ce.end.trim()],
  ['ce.rep', () => s.ce.tipo !== 'pj' || s.ce.rep.trim()],
  ['co.nome', () => s.co.nome.trim()], ['co.doc', () => docOk(s.co)], ['co.end', () => s.co.end.trim()], ['co.email', () => emailOk(s.co.email)],
  ['proj.nome', () => !!tipoDoProjeto(s.proj.nome)],
  ['prazo', () => s.prazo.n > 0], ['valor', () => s.valor > 0], ['forma', () => s.forma.trim()],
  ['entrada', () => s.cond !== 'entrada' || (s.entrada > 0 && s.entrada < s.valor)], ['saldo', () => true],
  ['parcelas', () => !/cart[aã]o/i.test(s.forma) || s.parcelas >= 1], ['aprova', () => s.aprova > 0],
  ['foro', () => s.foro.trim()], ['cidade', () => s.cidade.trim()], ['data', () => !!s.data],
];
const FASES = [['ce.'], ['co.'], ['proj.'], ['prazo', 'valor', 'forma', 'parcelas', 'entrada', 'saldo', 'aprova'], ['foro', 'cidade', 'data']];

let fase = 0;
function desenhar() {
  // rótulos que mudam entre pessoa física e jurídica
  ['ce', 'co'].forEach((k) => {
    const pj = s[k].tipo === 'pj';
    $$(`[data-campo^="${k}."] [data-pf]`).forEach((el) => { el.textContent = pj ? el.dataset.pj : el.dataset.pf; });
    const doc = $(`input[name="${k}.doc"]`);
    doc.placeholder = pj ? '00.000.000/0000-00' : '000.000.000-00';
    $$(`[data-campo^="${k}."][data-so-pj]`).forEach((el) => { el.hidden = !pj; });
  });
  $('[data-so-entrada]').hidden = s.cond !== 'entrada';
  $('[data-so-cartao]').hidden = !/cart[aã]o/i.test(s.forma);

  // ✓ e erro em cada campo
  const ok = {};
  REQ.forEach(([c, f]) => {
    ok[c] = !!f();
    const el = $(`[data-campo="${c}"]`);
    if (!el) return;
    el.classList.toggle('is-ok', ok[c]);
    const doc = c.endsWith('.doc');
    const comp = doc && digitos(pega(c)).length === (s[c.split('.')[0]].tipo === 'pj' ? 14 : 11);
    el.classList.toggle('is-erro', doc && comp && !ok[c]);
  });

  // as fases: atual, feita
  $$('[data-passos] li').forEach((li, i) => {
    const feita = REQ.filter(([c]) => FASES[i].some((p) => c.startsWith(p))).every(([c]) => ok[c]);
    li.classList.toggle('is-ok', feita);
    li.classList.toggle('is-atual', i === fase);
  });
  $$('[data-fase]').forEach((el) => { el.hidden = +el.dataset.fase !== fase; });

  // o que o contrato vai dizer
  const tipo = tipoDoProjeto(s.proj.nome);
  $('[data-no-contrato]').textContent = tipo ? `No contrato: "${tipo.um}".` : 'Escolha ou escreva o tipo de projeto.';
  $$('[data-chips="proj.nome"] button').forEach((b) => b.classList.toggle('is-on', b.textContent === s.proj.nome.trim().toLowerCase()));
  $$('[data-chips="forma"] button').forEach((b) => b.classList.toggle('is-on', b.textContent === s.forma.trim()));
  $$('[data-chips="cidade"] button').forEach((b) => b.classList.toggle('is-on', b.textContent === s.cidade.trim()));
  $('[data-diz="prazo"]').textContent = s.prazo.n > 0 ? `No contrato: ${prazoTexto(s.prazo.n, s.prazo.un)}.` : '';
  $('[data-diz="valor"]').textContent = s.valor > 0 ? reais(s.valor) : '';
  $('[data-diz="entrada"]').textContent = s.entrada > 0
    ? (s.entrada < s.valor ? `${reais(s.entrada)}. Saldo: R$ ${dinheiro(s.valor - s.entrada)}.` : 'A entrada precisa ser menor que o valor total.') : '';
  $('[data-diz="rev"]').textContent = `No contrato: até ${s.rev} (${extenso(s.rev, true)}).`;
  $('[data-diz="data"]').textContent = s.data ? `No contrato: ${dataLonga(s.data)}.` : '';

  // a prévia e o que falta
  const doc = montar(paraOContrato());
  $('[data-doc]').innerHTML = emHTML(doc);
  // conta campo por campo (o texto repete rótulos: "CPF" do contratante e do contratado são dois)
  const n = Math.max(REQ.filter(([c]) => !ok[c]).length, faltam(doc) ? 1 : 0);
  $$('[data-faltam]').forEach((el) => { el.textContent = n ? `Faltam ${n} ${n === 1 ? 'campo' : 'campos'}.` : 'Tudo preenchido.'; });
  $('[data-pdf]').disabled = n > 0;
  salva();
}

// ---- eventos ----
document.addEventListener('input', (e) => {
  const el = e.target;
  if (!el.name) return;
  if (el.name.endsWith('.doc')) {
    const k = el.name.split('.')[0];
    el.value = mascara(el.value, s[k].tipo === 'pj');
  }
  if (el.type === 'radio') return;
  let v = el.value;
  if (el.name === 'valor' || el.name === 'entrada') v = lerReais(v);
  else if (['prazo.n', 'parcelas', 'aprova'].includes(el.name)) v = Math.max(0, parseInt(v, 10) || 0);
  põe(el.name, v);
  desenhar();
});
document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.type === 'radio' && el.name) {
    põe(el.name, el.value);
    // trocou para entrada + saldo sem valor: já sugere 50%
    if (el.name === 'cond' && el.value === 'entrada' && !(s.entrada > 0 && s.entrada < s.valor)) {
      s.entrada = Math.round(s.valor * 50) / 100; $('[name="entrada"]').value = dinheiro(s.entrada);
    }
    // trocar de plano aplica o escopo e o valor
    if (el.name === 'plano' && PLANOS[el.value]) {
      s.proj = doPlano(el.value);
      s.valor = PLANOS[el.value].valor;
      if (s.cond === 'entrada') s.entrada = Math.round(s.valor * 50) / 100;
      preencher();
    }
    if (el.name.endsWith('.tipo')) { // trocou PF/PJ: o documento muda de formato
      const k = el.name.split('.')[0];
      s[k].doc = mascara(s[k].doc, el.value === 'pj');
      $(`input[name="${k}.doc"]`).value = s[k].doc;
    }
    desenhar();
  }
  if (el.dataset.c) {
    const lista = el.dataset.c === 'c1' ? CLAUSULA1 : CLAUSULA2;
    const marcados = new Set(s.proj[el.dataset.c]);
    el.checked ? marcados.add(lista[el.value]) : marcados.delete(lista[el.value]);
    s.proj[el.dataset.c] = lista.filter((t) => marcados.has(t)); // mantém a ordem do modelo
    sobMedida();
    desenharChecks();
    desenhar();
  }
  if (el.name === 'select' || el.tagName === 'SELECT') { põe(el.name, el.value); desenhar(); }
});
// o valor volta formatado quando sai do campo
document.addEventListener('focusout', (e) => {
  const el = e.target;
  if (el.name === 'valor' || el.name === 'entrada') el.value = pega(el.name) ? dinheiro(pega(el.name)) : '';
});

document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const chips = b.parentElement.dataset.chips;
  if (chips) { põe(chips, b.textContent); $(`[name="${chips}"]`).value = b.textContent; desenhar(); return; }
  if (b.dataset.ir) { fase = +b.dataset.ir; desenhar(); return; }
  if (b.hasAttribute('data-prox')) { fase = Math.min(4, fase + 1); desenhar(); topoDoForm(); return; }
  if (b.hasAttribute('data-volta')) { fase = Math.max(0, fase - 1); desenhar(); topoDoForm(); return; }
  if (b.dataset.todos) {
    const k = b.dataset.todos, lista = k === 'c1' ? CLAUSULA1 : CLAUSULA2;
    s.proj[k] = s.proj[k].length === lista.length ? [] : [...lista];
    desenharChecks(); desenhar(); return;
  }
  if (b.hasAttribute('data-extra-add')) { addExtra(); return; }
  if (b.dataset.tira) { s.proj.extras.splice(+b.dataset.tira, 1); sobMedida(); desenharExtras(); desenhar(); return; }
  if (b.hasAttribute('data-metade')) { s.entrada = Math.round(s.valor * 50) / 100; $('[name="entrada"]').value = dinheiro(s.entrada); desenhar(); return; }
  if (b.dataset.rev) { s.rev = Math.min(20, Math.max(1, s.rev + +b.dataset.rev)); $('[data-rev-n]').textContent = s.rev; desenhar(); return; }
  if (b.hasAttribute('data-hoje')) { s.data = hoje(); $('[name="data"]').value = s.data; desenhar(); return; }
  if (b.hasAttribute('data-pdf')) { baixar(); return; }
  if (b.hasAttribute('data-copiar')) { copiar(b); return; }
  if (b.hasAttribute('data-zerar')) {
    if (!confirm('Começar um contrato novo? Os dados do cliente e do projeto são apagados; os do contratado ficam.')) return;
    const co = s.co; s = { ...novo(), co }; fase = 0; preencher(); desenhar();
  }
});
$('[data-extra-txt]').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); addExtra(); } });
function addExtra() {
  const el = $('[data-extra-txt]'), t = el.value.trim();
  if (!t) return;
  s.proj.extras.push(t); el.value = ''; sobMedida(); desenharExtras(); desenhar();
}
// mexer no escopo à mão tira o plano: vira "sob medida"
function sobMedida() { s.plano = 'livre'; $$('[name="plano"]').forEach((r) => { r.checked = r.value === 'livre'; }); }
function topoDoForm() { if (innerWidth < 980) $('.ct__form').scrollIntoView({ block: 'start' }); }

// o PDF: o nome do arquivo sai do título da página ("contrato-fulano-2026-11-29")
function baixar() {
  const slug = (s.ce.nome || 'cliente').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const antes = document.title;
  document.title = `contrato-${slug}-${s.data}`;
  addEventListener('afterprint', () => { document.title = antes; }, { once: true });
  print();
}
async function copiar(b) {
  const txt = emTexto(montar(paraOContrato()));
  try { await navigator.clipboard.writeText(txt); b.textContent = 'Copiado!'; }
  catch { b.textContent = 'Não deu para copiar'; }
  setTimeout(() => { b.textContent = 'Copiar texto'; }, 1800);
}

preencher();
desenhar();
