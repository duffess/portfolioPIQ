// Números por extenso em português (valores do contrato, prazos, rodadas) e datas longas.

const UNI = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze',
  'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
const DEZ = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
const CEM = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos',
  'oitocentos', 'novecentos'];

// "um/dois" e "duzentos..." mudam no feminino (duas semanas, duzentas rodadas)
const fem = (w) => w.replace(/\bum$/, 'uma').replace(/\bdois$/, 'duas').replace(/entos\b/g, 'entas');

function ate999(n, f) {
  if (n === 100) return 'cem';
  const c = Math.floor(n / 100), r = n % 100, partes = [];
  if (c) partes.push(f ? fem(CEM[c]) : CEM[c]);
  if (r) {
    let w = r < 20 ? UNI[r] : DEZ[Math.floor(r / 10)] + (r % 10 ? ' e ' + UNI[r % 10] : '');
    partes.push(f ? fem(w) : w);
  }
  return partes.join(' e ');
}

// junta dois grupos: "mil e quinhentos", "mil novecentos e noventa e sete"
const liga = (resto) => (resto < 100 || resto % 100 === 0 ? ' e ' : ' ');

export function extenso(n, f = false) {
  n = Math.floor(Math.abs(n));
  if (n === 0) return 'zero';
  const mi = Math.floor(n / 1e6), mil = Math.floor((n % 1e6) / 1000), resto = n % 1000;
  let s = '';
  if (mi) s = mi === 1 ? 'um milhão' : `${ate999(mi)} milhões`;
  if (mil) {
    const w = mil === 1 ? 'mil' : `${ate999(mil, f)} mil`;
    s = s ? s + liga(mil * 1000) + w : w;
  }
  if (resto) s = s ? s + liga(resto) + ate999(resto, f) : ate999(resto, f);
  return s;
}

// R$ 997,00 -> "novecentos e noventa e sete reais"
export function reais(valor) {
  const centavos = Math.round(valor * 100);
  const r = Math.floor(centavos / 100), c = centavos % 100, partes = [];
  if (r) partes.push(`${extenso(r)}${r >= 1e6 && r % 1e6 === 0 ? ' de' : ''} ${r === 1 ? 'real' : 'reais'}`);
  if (c) partes.push(`${extenso(c)} ${c === 1 ? 'centavo' : 'centavos'}`);
  return partes.join(' e ') || 'zero real';
}

export const dinheiro = (v) => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro',
  'novembro', 'dezembro'];
// "2026-11-26" -> "26 de novembro de 2026"
export function dataLonga(iso) {
  const [a, m, d] = iso.split('-').map(Number);
  return `${d} de ${MESES[m - 1]} de ${a}`;
}
