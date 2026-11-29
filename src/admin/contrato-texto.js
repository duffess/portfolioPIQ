// O texto do contrato, montado a partir das respostas do formulário. É o modelo da piq. (contrato-cliente), com as
// partes variáveis no lugar. Cada bloco é uma lista de pedaços: texto, {b} (negrito) ou {falta} (campo vazio).
// O mesmo conteúdo vira a prévia em HTML e o "copiar texto".
import { extenso, reais, dinheiro, dataLonga } from './extenso.js';

// o tipo de projeto: como ele aparece no contrato (artigo e concordância)
export const TIPOS = {
  'site': { um: 'um site', do: 'do site desenvolvido' },
  'landing page': { um: 'uma landing page', do: 'da landing page desenvolvida' },
  'loja virtual': { um: 'uma loja virtual', do: 'da loja virtual desenvolvida' },
  'web app': { um: 'um web app', do: 'do web app desenvolvido' },
  'site e painel administrativo': { um: 'um site e painel administrativo', do: 'do site e do painel administrativo desenvolvidos' },
};
export function tipoDoProjeto(nome) {
  const n = (nome || '').trim();
  return TIPOS[n.toLowerCase()] || (n ? { um: `um ${n}`, do: `do ${n} desenvolvido` } : null);
}

export const CLAUSULA1 = [
  'Estrutura de blog',
  'Área educativa',
  'Painel administrativo',
  'Sistema de login e gerenciamento de usuários',
  'Design personalizado e responsivo',
  'Integrações necessárias ao projeto',
  'Funcionalidades específicas previamente acordadas entre as partes',
];
export const CLAUSULA2 = [
  'Criação das páginas principais',
  'Desenvolvimento de interface personalizada',
  'Adaptação para dispositivos móveis, tablets e computadores',
  'Implementação de sistema de autenticação e gerenciamento de usuários',
  'Integração com plataformas externas, quando previamente prevista no escopo',
  'Estruturação de blog e/ou área de conteúdo',
  'Painel administrativo',
  'Otimizações básicas de SEO e desempenho',
  'Demais funcionalidades expressamente acordadas entre as partes',
];

// os planos da piq.: o que cada um põe no contrato (tipo, listas das cláusulas 1 e 2, extras e valor)
export const PLANOS = {
  essencial: {
    nome: 'landing page', valor: 997,
    c1: ['Design personalizado e responsivo', 'Integrações necessárias ao projeto'],
    extras: ['Página única, pensada primeiro para o celular', 'Botão de contato direto para o WhatsApp'],
    c2: ['Criação das páginas principais', 'Desenvolvimento de interface personalizada',
      'Adaptação para dispositivos móveis, tablets e computadores', 'Otimizações básicas de SEO e desempenho'],
  },
  completo: {
    nome: 'site', valor: 1397,
    c1: ['Design personalizado e responsivo', 'Integrações necessárias ao projeto'],
    extras: ['Até 5 (cinco) páginas', 'Galeria de fotos', 'Formulário de contato', 'Botão de contato direto para o WhatsApp'],
    c2: ['Criação das páginas principais', 'Desenvolvimento de interface personalizada',
      'Adaptação para dispositivos móveis, tablets e computadores', 'Otimizações básicas de SEO e desempenho'],
  },
};

// unidade do prazo: singular, plural e gênero (para "duas semanas")
export const UNIDADES = {
  'dias corridos': ['dia corrido', 'dias corridos', false],
  'dias úteis': ['dia útil', 'dias úteis', false],
  'semanas': ['semana', 'semanas', true],
  'meses': ['mês', 'meses', false],
};
export const prazoTexto = (n, un) => {
  const [s, p, f] = UNIDADES[un];
  return `${n} (${extenso(n, f)}) ${n === 1 ? s : p}`;
};
export const SALDO = {
  entrega: 'na entrega do projeto',
  publicacao: 'na publicação do site',
  '30dias': 'em até 30 (trinta) dias após a entrega do projeto',
};

const falta = (rotulo) => ({ falta: rotulo });
const ou = (v, rotulo) => ((v ?? '').toString().trim() ? v.toString().trim() : falta(rotulo));
const b = (t) => ({ b: t });

function parte(p, papel) {
  const pj = p.tipo === 'pj';
  const eu = papel === 'CONTRATADO';
  if (!pj) {
    return [b(`${papel}: `), ou(p.nome, 'nome completo'), ', inscrito(a) no CPF nº ', ou(p.doc, 'CPF'),
      ', com endereço em ', ou(p.end, 'endereço'), ...(eu ? [', e-mail ', ou(p.email, 'e-mail')] : []),
      `, doravante denominado(a) ${papel}.`];
  }
  return [b(`${papel}: `), ou(p.nome, 'razão social'), ', pessoa jurídica inscrita no CNPJ nº ', ou(p.doc, 'CNPJ'),
    ', com sede em ', ou(p.end, 'endereço da sede'),
    ...(eu ? [', e-mail ', ou(p.email, 'e-mail')] : [', neste ato representada por ', ou(p.rep, 'representante legal')]),
    `, doravante denominada ${papel}.`];
}

function assinatura(p, papel) {
  const pj = p.tipo === 'pj';
  const linhas = [[b(papel)], [pj ? 'Razão social: ' : 'Nome: ', ou(p.nome, pj ? 'razão social' : 'nome')],
    [pj ? 'CNPJ: ' : 'CPF: ', ou(p.doc, pj ? 'CNPJ' : 'CPF')]];
  if (pj && papel === 'CONTRATANTE') linhas.push(['Representante: ', ou(p.rep, 'representante legal')]);
  return linhas;
}

export function montar(s) {
  const tipo = tipoDoProjeto(s.proj.nome);
  const umTipo = tipo ? tipo.um.replace(/^uma? /, '') : falta('tipo de projeto');
  const doc = [];
  const h = (t) => doc.push({ t: 'h', c: [t] });
  const p = (...c) => doc.push({ t: 'p', c });
  const li = (itens) => itens.length && doc.push({ t: 'ul', itens });

  doc.push({ t: 'titulo', c: ['CONTRATO DE PRESTAÇÃO DE SERVIÇOS DE CRIAÇÃO E DESENVOLVIMENTO DE ',
    typeof umTipo === 'string' ? umTipo.toUpperCase() : umTipo] });
  p(...parte(s.ce, 'CONTRATANTE'));
  p(...parte(s.co, 'CONTRATADO'));
  p('As partes acima identificadas têm entre si justo e contratado o presente Contrato de Prestação de Serviços de ',
    'Criação e Desenvolvimento de ', umTipo, ', que será regido pelas cláusulas e condições seguintes.');

  h('CLÁUSULA 1ª – DO OBJETO');
  p('O presente contrato tem por objeto a prestação de serviços de criação, desenvolvimento e implementação de ',
    tipo ? tipo.um : falta('tipo de projeto'),
    ' para a CONTRATANTE, de acordo com as especificações e funcionalidades previamente definidas entre as partes.');
  const c1 = [...s.proj.c1, ...s.proj.extras];
  if (c1.length) { p('O projeto poderá contemplar, conforme escopo contratado:'); li(c1); }

  h('CLÁUSULA 2ª – DO ESCOPO E DAS ESPECIFICAÇÕES');
  p('O desenvolvimento compreenderá as funcionalidades e páginas definidas no escopo aprovado pela CONTRATANTE.');
  if (s.proj.c2.length) { p('Poderão fazer parte do projeto:'); li(s.proj.c2); }
  p('Funcionalidades, integrações ou alterações que não estejam previstas no escopo original poderão ser ',
    'consideradas serviços adicionais e estarão sujeitas a novo orçamento e prazo.');

  h('CLÁUSULA 3ª – DO PRAZO DE DESENVOLVIMENTO');
  p('O prazo estimado para conclusão do projeto será de ',
    s.prazo.n > 0 ? prazoTexto(s.prazo.n, s.prazo.un) : falta('prazo'),
    ', contados a partir da confirmação do pagamento inicial e do recebimento, pelo CONTRATADO, de todos os ',
    'materiais, informações, acessos e aprovações necessários ao desenvolvimento.');
  p('O prazo poderá ser prorrogado caso haja atraso no envio de materiais, informações, acessos ou aprovações que ',
    'sejam de responsabilidade da CONTRATANTE.');
  p('Entregas parciais poderão ser realizadas durante o desenvolvimento, conforme cronograma estabelecido entre as partes.');

  h('CLÁUSULA 4ª – DO VALOR E DA FORMA DE PAGAMENTO');
  p('Pela execução dos serviços descritos neste contrato, a CONTRATANTE pagará ao CONTRATADO o valor e nas ',
    'condições estabelecidas no orçamento ou proposta comercial previamente aprovada pelas partes.');
  const v = s.valor > 0 ? `R$ ${dinheiro(s.valor)} (${reais(s.valor)})` : falta('valor total');
  p(b('Valor total: '), v);
  const cartao = /cart[aã]o/i.test(s.forma || '') && s.parcelas > 1;
  p(b('Forma de pagamento: '), ou(s.forma, 'forma de pagamento'),
    cartao ? `, em até ${s.parcelas} (${extenso(s.parcelas, true)}) parcelas sem juros` : '');
  if (s.cond === 'entrada') {
    const ok = s.entrada > 0 && s.entrada < s.valor;
    const saldo = s.valor - s.entrada;
    p(b('Condição: '), 'entrada de ',
      ok ? `R$ ${dinheiro(s.entrada)} (${reais(s.entrada)})` : falta('valor da entrada'),
      ' na assinatura deste contrato e saldo de ',
      ok ? `R$ ${dinheiro(saldo)} (${reais(saldo)})` : falta('saldo'), ' ', SALDO[s.saldo] || falta('quando o saldo é pago'), '.');
  } else {
    p(b('Condição: '), 'à vista, na assinatura deste contrato.');
  }
  p('O início do desenvolvimento ficará condicionado à confirmação do pagamento inicial, quando aplicável.');

  h('CLÁUSULA 5ª – DAS REVISÕES E ALTERAÇÕES');
  p(`O projeto incluirá até ${s.rev} (${extenso(s.rev, true)}) ${s.rev === 1 ? 'rodada' : 'rodadas'} de revisões, `,
    'desde que as alterações solicitadas estejam dentro do escopo originalmente contratado.');
  p('Alterações adicionais, mudanças significativas no projeto ou solicitações de novas funcionalidades poderão ser ',
    'cobradas separadamente.');
  p('Consideram-se alterações fora do escopo aquelas que impliquem criação de novas páginas, funcionalidades, ',
    'integrações, sistemas ou modificações estruturais não previstas inicialmente.');

  h('CLÁUSULA 6ª – DA APROVAÇÃO E ENTREGA DO PROJETO');
  p('A CONTRATANTE será responsável por analisar e aprovar as etapas apresentadas pelo CONTRATADO em até ',
    s.aprova > 0 ? `${s.aprova} (${extenso(s.aprova)}) ${s.aprova === 1 ? 'dia útil' : 'dias úteis'}` : falta('prazo de aprovação'),
    ' contados da apresentação de cada etapa. Na ausência de manifestação nesse prazo, a etapa será considerada aprovada.');
  p('A ausência de manifestação ou aprovação da CONTRATANTE poderá impactar o cronograma de desenvolvimento e, ',
    'consequentemente, o prazo final de entrega.');
  p('Considera-se o projeto concluído quando as funcionalidades previstas no escopo contratado forem implementadas e ',
    'disponibilizadas para avaliação da CONTRATANTE.');

  h('CLÁUSULA 7ª – DOS DIREITOS AUTORAIS E DA PROPRIEDADE');
  p('Após a quitação integral dos valores contratados, os direitos de uso ',
    tipo ? tipo.do : falta('tipo de projeto'),
    ' especificamente para a CONTRATANTE serão transferidos à CONTRATANTE, respeitados os direitos de terceiros e as ',
    'licenças de ferramentas, bibliotecas, frameworks, APIs, imagens, fontes ou outros recursos utilizados no desenvolvimento.');
  p('O CONTRATADO poderá utilizar imagens, capturas de tela, descrição ou referência ao projeto em seu portfólio ',
    'profissional, site, redes sociais e materiais de divulgação, salvo se houver acordo escrito entre as partes ',
    'estabelecendo o contrário.');
  p('Códigos, componentes, bibliotecas, ferramentas, metodologias e recursos previamente desenvolvidos ou pertencentes ',
    'ao CONTRATADO permanecem de sua propriedade, salvo disposição expressa em contrário.');

  h('CLÁUSULA 8ª – DAS OBRIGAÇÕES DO CONTRATADO');
  p('São obrigações do CONTRATADO:');
  li(['Executar os serviços de acordo com o escopo aprovado;',
    'Cumprir o cronograma estabelecido, observadas as condições deste contrato;',
    'Manter comunicação adequada com a CONTRATANTE durante o desenvolvimento;',
    'Informar eventuais impedimentos que possam afetar o prazo ou a execução do projeto;',
    'Realizar as correções necessárias relacionadas às funcionalidades previstas no escopo.']);

  h('CLÁUSULA 9ª – DAS OBRIGAÇÕES DA CONTRATANTE');
  p('São obrigações da CONTRATANTE:');
  li(['Fornecer todas as informações, materiais, conteúdos e acessos necessários ao desenvolvimento;',
    'Realizar as aprovações e validações dentro dos prazos acordados;',
    'Efetuar os pagamentos conforme as condições estabelecidas;',
    'Comunicar eventuais problemas ou solicitações de alteração de forma clara;',
    'Garantir que possui autorização para utilização dos materiais, imagens, textos, marcas e demais conteúdos fornecidos ao CONTRATADO.']);

  h('CLÁUSULA 10ª – DA HOSPEDAGEM, DO DOMÍNIO, DA MANUTENÇÃO E DO SUPORTE');
  if (s.hosp) {
    p('A hospedagem do projeto está incluída, sem custo adicional para a CONTRATANTE, em infraestrutura escolhida ',
      'e mantida pelo CONTRATADO.');
  }
  p('O registro e a renovação do domínio são de responsabilidade da CONTRATANTE, e o domínio ficará registrado em ',
    'seu nome. O CONTRATADO fará a conexão do domínio ao projeto.');
  p(s.hosp ? 'A manutenção, atualização, ' : 'A manutenção, atualização, hospedagem, ',
    'suporte técnico contínuo, alterações futuras e inclusão de novas funcionalidades não estão incluídos ',
    'automaticamente no desenvolvimento inicial, salvo se expressamente previstos na proposta comercial ou no escopo contratado.');
  p('Eventuais serviços posteriores poderão ser contratados separadamente entre as partes.');

  h('CLÁUSULA 11ª – DA RESCISÃO');
  p('O presente contrato poderá ser rescindido por qualquer das partes mediante comunicação formal.');
  p('Caso a CONTRATANTE solicite a rescisão após o início dos trabalhos, os valores correspondentes aos serviços já ',
    'executados e às etapas já iniciadas serão devidos, observadas as condições estabelecidas na proposta comercial.');
  p('Caso o CONTRATADO não cumpra injustificadamente as obrigações essenciais previstas neste contrato, a CONTRATANTE ',
    'poderá solicitar a rescisão, observadas as disposições legais aplicáveis e eventual devolução proporcional ',
    'referente aos serviços não executados.');

  h('CLÁUSULA 12ª – DA CONFIDENCIALIDADE');
  p('As partes comprometem-se a manter sigilo sobre informações, documentos, acessos, dados, estratégias, materiais e ',
    'demais informações confidenciais às quais tenham acesso em razão da execução deste contrato.');
  p('As informações confidenciais não poderão ser divulgadas ou utilizadas para finalidade diversa da execução dos ',
    'serviços contratados, salvo mediante autorização da parte titular ou quando exigido por lei.');

  h('CLÁUSULA 13ª – DA PROTEÇÃO DE DADOS');
  p('Caso haja tratamento de dados pessoais durante a execução dos serviços, as partes comprometem-se a observar a ',
    'legislação aplicável, especialmente a Lei Geral de Proteção de Dados Pessoais (LGPD), adotando medidas razoáveis ',
    'de segurança e proteção das informações sob sua responsabilidade.');

  h('CLÁUSULA 14ª – DAS DISPOSIÇÕES GERAIS');
  p('Qualquer alteração nas condições deste contrato deverá ser formalizada e aceita por ambas as partes.');
  p('A eventual tolerância de uma das partes quanto ao descumprimento de qualquer obrigação não será considerada ',
    'renúncia ao direito de exigir o cumprimento das demais disposições contratuais.');
  p('O presente contrato representa o acordo entre as partes em relação ao objeto contratado, juntamente com a ',
    'proposta comercial e o escopo previamente aprovado.');

  h('CLÁUSULA 15ª – DO FORO');
  p('Para dirimir quaisquer dúvidas ou conflitos decorrentes deste contrato, as partes elegem o foro da comarca de ',
    ou(s.foro, 'foro'), ', com renúncia expressa a qualquer outro, por mais privilegiado que seja, ressalvadas as ',
    'hipóteses em que a legislação aplicável determine foro diverso.');

  doc.push({ t: 'fim', c: ['E, por estarem de acordo com todas as condições estabelecidas neste instrumento, as partes ',
    'assinam o presente contrato.'] });
  doc.push({ t: 'local', c: [ou(s.cidade, 'cidade'), ', ', s.data ? dataLonga(s.data) : falta('data'), '.'] });
  doc.push({ t: 'assina', partes: [assinatura(s.ce, 'CONTRATANTE'), assinatura(s.co, 'CONTRATADO')] });
  return doc;
}

// ---- saídas ----
const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const html1 = (c) => c.map((x) => (typeof x === 'string' ? esc(x)
  : x.b ? `<strong>${esc(x.b)}</strong>` : `<mark>[${esc(x.falta)}]</mark>`)).join('');
const txt1 = (c) => c.map((x) => (typeof x === 'string' ? x : x.b ?? `[${x.falta}]`)).join('');

export function emHTML(doc) {
  return doc.map((bl) => {
    switch (bl.t) {
      case 'titulo': return `<h1>${html1(bl.c)}</h1>`;
      case 'h': return `<h2>${html1(bl.c)}</h2>`;
      case 'ul': return `<ul>${bl.itens.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
      case 'local': return `<p class="doc__local">${html1(bl.c)}</p>`;
      case 'fim': return `<p class="doc__fim">${html1(bl.c)}</p>`;
      case 'assina': return `<div class="doc__assina">${bl.partes.map((linhas) => `<div>${linhas.map((l, i) =>
        `<p${i === 0 ? ' class="doc__papel"' : ''}>${html1(l)}</p>`).join('')}<p class="doc__linha">Assinatura:<span></span></p></div>`).join('')}</div>`;
      default: return `<p>${html1(bl.c)}</p>`;
    }
  }).join('\n');
}

export function emTexto(doc) {
  return doc.map((bl) => {
    switch (bl.t) {
      case 'ul': return bl.itens.map((i) => `– ${i}`).join('\n');
      case 'assina': return bl.partes.map((linhas) => [...linhas.map(txt1), 'Assinatura: ______________________'].join('\n')).join('\n\n');
      default: return txt1(bl.c);
    }
  }).join('\n\n');
}

// quantos campos ainda faltam (os {falta} do documento)
export function faltam(doc) {
  const set = new Set();
  const olha = (c) => c && c.forEach((x) => x && x.falta && set.add(x.falta));
  doc.forEach((bl) => { olha(bl.c); bl.partes && bl.partes.forEach((ls) => ls.forEach(olha)); });
  return set.size;
}
