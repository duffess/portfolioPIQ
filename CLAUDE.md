# Guia do projeto — Aster

(Salve como `CLAUDE.md` na raiz do projeto se você usa o Claude Code, ou como `AGENTS.md` se usa o Codex, o Cursor ou outro agente. O conteúdo é o mesmo.)

Landing page do Aster, um estúdio de design fictício (marca, site e campanha). Vite sem framework, GSAP (com ScrollTrigger e SplitText), Lenis, fontes Newsreader e Archivo. **O título é um desenho de quatro linhas com duas janelas de vídeo e um mascote; embaixo, numa tela presa só, o manifesto vira o cartaz de um projeto em tela cheia e o cartaz encolhe até virar uma letra da palavra PROJETOS, com a fila de projetos passando por dentro dela.** O código já vem pronto em `arquivos/src/`, a página no `arquivos/index.html` e as imagens e os vídeos em `arquivos/public/`: o trabalho é montar, conferir e, depois, personalizar. A régua é site de premiação: o movimento é o produto, e os tempos, as curvas e a ordem das entradas estão medidos. Se algo parece "ok", ainda não está pronto.

## Arquitetura
- **Uma seção por arquivo.** O `index.html` só tem o `<head>` e a ordem das seções (`<!-- @secao hero -->` etc.); o plugin `secoes` do `vite.config.js` troca cada marca pelo `src/sections/<nome>.html` no dev e no build. Os textos e os dados (frases, projetos, clientes, contatos) estão nesses HTML.
- **O CSS é uma folha só**, `src/styles/site.css` (por `@import`, nesta ordem: as fontes, `tokens.css`, `base.css` e uma folha por seção), ligada por `<link>` no `<head>`. Antes dela, inline: o script que escolhe o tema, a cor de fundo, a trava `html:not(.assentou)` sem transição e a regra que esconde o que vai entrar pelo motion. Nunca importe CSS pelo JS: no dev do Vite ele chega depois dos módulos e a página pinta crua por um instante a cada recarregamento.
- **Módulos** (`src/motion/`; cada um explica o que faz no cabeçalho):

  | arquivo | o que faz |
  |---|---|
  | `src/main.js` | mede a altura da tela, espera as duas fontes, liga a rolagem, o hero, o palco, o topo, o rastro, o fecho e as interações; põe um único desenho por quadro; adianta o download e a decodificação dos cartazes no tempo livre |
  | `ease.js` | as durações (0,45 / 0,85 / 1,3 s), o escalonamento, o atraso e as curvas da casa. Todo movimento sai daqui |
  | `texto.js`, `revela.js` | as cinco entradas (`h`, `p`, `ctn`, `janela`, `celulas`) com saída e estado inicial; a entrada por marco das peças com `data-revela` |
  | `rolagem.js`, `rolando.js` | o Lenis (duração 1,2 s, teto de velocidade `TETO`, toque nativo) e o `irPara` das âncoras; o hover que descansa enquanto a página rola |
  | `hero.js` | a abertura do hero (as linhas sobem, as janelas se abrem dentro delas, o selo pousa), o que anda com a rolagem (linhas, vídeo dentro das janelas, o disco do mascote), o peso das letras perto do cursor, o clique no mascote, o toca-e-pausa dos vídeos |
  | `palco.js` | o diretor da tela presa: as cinco fases (parado, entra, cheio, recua, fila), todas calculadas da posição da rolagem a cada quadro; os textos por marco; o trilho do celular; o Tab que atravessa o palco |
  | `rastro.js` | as imagens que nascem onde o cursor passa, no manifesto |
  | `topo.js` | a saída do topo quando a página desce e a volta do menu quando ela sobe, a cor de cada peça (pela borda do cartaz e pelo arco do fecho), o ponto da seção atual, as âncoras |
  | `fecho.js` | os dois vídeos do fecho (carregam ao chegar perto), o mascote que atravessa o nome gigante, o asterisco que gira, a medida da última tela |
  | `interacoes.js` | a resposta ao toque (`.is-tocado`), o foco do teclado que traz a peça para a tela, o menu do celular |
- **Parâmetros de URL**: `?pronto` abre com tudo já no lugar (sem a entrada do título); `?tema=nevoa|areia|salvia|lilas` troca a paleta.

## Design system
- **Cores em papéis**, nunca pelo nome (`tokens.css`): `--papel` (o fundo claro), `--tinta`, `--noite` (a vitrine e os clientes), `--claro` (texto sobre a noite), `--acento` (botões cheios), `--selo` (o disco do mascote). Quatro paletas: `nevoa` (padrão: `#e8e7e3`, `#1b1b19`, `#111110`, `#f1f0eb`, `#0065fe`), `areia`, `salvia` e `lilas`; o mapa de temas do `<head>` do `index.html` repete só a cor de fundo de cada uma.
- **Uma cor por projeto** (`--p-clico`, `--p-garoa`...): a cor de fundo do cartaz. Na vitrine, cada tela usa nas hastes a cor de **outro** projeto (`--haste-cor`), para contrastar com o cartaz de dentro. `--p-clico` é também a cor que completa o topo do cartaz em destaque em telas altas: tem de ser exatamente a cor chapada do topo da imagem.
- **Superfícies**: `s-papel`, `s-noite` e `s-acento` dizem a cor do texto, do apoio e dos fios de cada bloco.
- **Tipos**: Newsreader (`--serifa`, com tamanho óptico: títulos em caixa alta, o nome do projeto, o e-mail), Archivo (`--sans`) em três larguras: normal (a linha em grotesca do título, menu, corpo), `font-stretch: 125%` com peso 900 (a última palavra do manifesto) e `font-stretch: 62%` com peso 900 (PROJETOS e o nome do projeto). Rótulos em caixa alta de 12–13 px.
- **As duas famílias casam pela altura das maiúsculas.** `tokens.css` guarda quatro métricas (`--serifa-caixa`, `--serifa-base`, `--sans-caixa`, `--sans-base`); o título do hero calcula os corpos e o passo das linhas a partir delas (`--caixa`, `--vao`, `--vao-acento` em `hero.css`). As janelas de vídeo têm a altura das maiúsculas.
- **Escala**: `--u` é 1 px num quadro de 1440 × 810 e acompanha a tela nos dois eixos (hero, palco, rodapé); `--su` é a escala de site, 1 px de verdade a partir de 1280 de largura (clientes e fecho: título de 64 px, fecho de 80, corpo de 18). No celular, quadro de 390.

## Regras de movimento
- **Tudo sai de `ease.js` e `texto.js`.** Não invente curva nem duração nova: uma peça nova entra com uma das cinco entradas e as três durações. É isso que dá ao site uma assinatura só.
- **Texto entra por marco e por tempo, nunca escorregando com a rolagem.** O que acompanha a rolagem são imagens: o corte do cartaz, o recuo da câmera, a fila, o vídeo dentro das janelas, o mascote do rodapé. Rolar rápido nunca deixa meia palavra.
- **O palco não guarda estado.** `palco.js` lê a posição da rolagem e desenha o quadro inteiro (corte, tamanho do cartaz, câmera, fila) a partir dela; os textos ligam e desligam em limiares dessa posição. Não troque por linhas do tempo com `scrub`, não acumule progresso em variáveis e não mexa na ordem das camadas (`manifesto` → `vitrine` → hastes → `destaque` → `caso`).
- **O cartaz em destaque é um elemento só do começo ao fim**: ele entra, cobre a tela e encolhe até a vaga sem trocar de imagem; só quando pousa a tela de verdade da fila aparece no lugar dele (mesma posição, mesmo tamanho). A câmera da vitrine usa a mesma proporção do cartaz, então as letras e as outras telas chegam junto com ele.
- **O hero é uma tela só.** O título e a apresentação (o parágrafo e o link, numa faixa da largura do título, a um vão fixo abaixo dele) cabem inteiros na primeira tela e ficam centrados nela; em tela baixa o título encolhe para a faixa continuar inteira (o `--u` do hero em `hero.css`). Não ancore a apresentação no pé da tela nem em porcentagem da altura: ela anda com o título.
- **A abertura do hero é só dele** (`hero.js`, tempos em `ABRE`): as linhas do título sobem de dentro das máscaras (`.hl__m`) só com o texto, e cada uma só acende quando as maiúsculas chegam à borda da máscara (`ABRE.espera`: sem isso o acento de um Ú sai sozinho na frente das letras); depois as janelas se abrem dentro das linhas (a largura delas é `--abre`, de 0 a 1, em `hero.css`) e empurram as palavras para o lugar; a última linha abre espaço do mesmo jeito para a legenda e para o selo, que pousa como um adesivo. Não use a entrada `h` (letra a letra) no hero e não anime a posição das palavras: quem as leva ao lugar é a janela abrindo. Linha nova no título precisa da máscara `.hl__m` em volta do `.hl__t`.
- **O título reage ao mouse** (`hero.js`, `PESO`): com o cursor em cima dele, cada letra recebe um peso pelo quanto está perto do cursor (o alcance é `PESO.raio`, em alturas de maiúscula, mais curto na vertical), entre o peso normal e o teto de cada fonte (`PESO.serifa`, `PESO.sans`): uma colina suave, com o máximo embaixo do cursor. O teto é baixo de propósito (serifa 580, grotesca 720): acima disso a serifa de título abre serifas em cunha, pontudas, e as letras se encostam, porque a caixa não cresce. Ao trocar de fonte, olhe as letras de perto no teto antes de subir o valor. A letra chega ao peso dela depressa (`PESO.ganha`) e volta devagar (`PESO.perde`), por aproximação, sem mola e sem passar do ponto. A caixa de cada letra fica com a largura do peso normal e a letra engorda por cima, centrada: nada na linha sai do lugar (não solte essa largura, senão a linha inteira dança). Só com mouse (`hover: hover`), só em cima do título e nunca com a página rolando. Fonte nova precisa ser variável no peso, senão o efeito some (o resto continua igual).
- **Na vitrine, o nome e o tipo do projeto da vez são fitas** (`palco.js` monta, `.troca` em `palco.css`): os textos de todas as telas empilhados numa máscara de uma linha, a fita andando até o da vez por uma transição do CSS e só o texto da vez aceso. A transição muda de alvo no meio do caminho sem reiniciar; não troque por uma animação que recomeça a cada troca (rolando depressa ela dá tranco).
- **O rastro é do mouse.** Só o movimento de verdade do cursor (a posição mudou) ou o dedo solta imagem; a rolagem nunca solta, e em cima das miniaturas ele descansa. O cartaz que entra passa por cima das imagens; quando ele cobre um terço da tela, o rastro se recolhe.
- **O topo sai da frente.** Ele é transparente; para nada ficar escrito por baixo dele, `topo.js` liga `.is-fora` (o topo sobe, some e fica `inert`) sempre que a página desce. Quando ela sobe um pouco, volta só o menu, com fundo cheio (`.is-flutua`): no computador os cinco itens numa cápsula, no celular o botão "Menu" numa pílula; a cor acompanha o que está por baixo (`.is-claro`: escura sobre o papel, clara sobre o cartaz e as seções escuras). A marca, os itens sem fundo e a pílula de contato só existem no alto da página. No fecho, enquanto o título está na altura do topo, ele fica fora (o rodapé leva a marca e os links). Não troque isso por um topo sempre à vista (os itens ficariam escritos por cima dos títulos que passam) nem por uma barra com fundo (ela cortaria o arco do fecho e o cartaz).
- **A última tela é composta.** No computador, `fecho.js` mede a página a cada redimensionamento: se o título do fecho quase cabe inteiro na última tela, os vãos de baixo encolhem o que falta (`--aperto`, de 0 a 1); se não cabe nem assim, o vão entre o título e a linha de contato cresce (`--respiro`) até o título sair inteiro pela borda. Ao mudar a altura de qualquer coisa do fecho ou do rodapé, confira a página no fim da rolagem em 1440 × 900, 1440 × 810 e 1920 × 1080.
- **Rolagem**: Lenis em modo de duração (1,2 s, saída exponencial) com teto de 1,2 tela à frente (um gesto forte não atravessa o palco de uma vez). Nada de parada que engole o gesto.
- **Primeira pintura**: o CSS chega por `<link>`, o fundo vem inline e o `main.js` só marca `assentou` depois de dois quadros. O que entra pelo motion leva `data-parte` ou `data-revela` e nasce escondido; a marca do topo fica à vista desde o primeiro quadro.
- **Os vídeos nunca entram em fusão**: o pôster é o primeiro quadro do próprio arquivo e o vídeo toca a partir dele.
- `prefers-reduced-motion`: sem Lenis, entradas secas, sem rastro.

## Celular: regras que não se quebram
- **Nunca rolar para o lado**, em nenhum momento (entrada do título, menu aberto, palco). Se algo vazar, conserte a origem; `overflow-x: clip` no `html` e no `body` é só a rede de segurança (`clip`, não `hidden`, que quebra o `sticky`). O único lugar que rola de lado é o trilho da vitrine, dentro do próprio contêiner.
- **No toque, a rolagem é a do aparelho**: o filtro do Lenis devolve `true` para o toque. Nunca cancele o `touchend` (mata o clique nos botões) e nunca chame `scrollTo` na página enquanto o dedo rola.
- **A fila da vitrine é um trilho nativo** (`overflow-x: auto` com `scroll-snap`): a rolagem da página não anda a fila no celular. Rolagem vertical movendo coisa de lado no toque parece travada.
- **A altura do palco não muda no meio da rolagem**: a tela presa tem `100lvh` (a tela com a barra do navegador recolhida) e o que precisa ficar à vista com a barra aberta se ancora em `--vh` (a altura medida pelo JS, que ignora as mudanças de menos de 120 px). Nada de `100vh` nem `dvh` nas seções.
- Composição própria: o título em cinco fileiras (a faixa, a legenda e o mascote descem para a última); o manifesto em quatro linhas com as miniaturas embaixo; a vitrine de pé (a palavra em escrita vertical, a vaga a 57% da altura, o nome do projeto e um botão redondo no pé); clientes em duas colunas; no fecho, o arco vira uma janela maior em cima do título.
- Hover só com mouse (`html:not(.toque)`, e nunca enquanto rola); no toque, o toque dá a mesma resposta e desfaz sozinho. Alvos de toque de 44 px.
- Conferir em 390 × 844, 393 × 659 e 375 × 553.

## Como checar
- `npm run build` sem erro e sem aviso de arquivo faltando.
- `npx vite preview`: o primeiro quadro é o papel com a marca; o título monta, as janelas abrem, o mascote chega; recarregar nunca mostra a página crua; console limpo.
- Rolando de cima a baixo, devagar e depressa, e de volta: cada fase do palco faz o que o prompt descreve, nenhum título fica pela metade, o topo some quando a página desce e o menu volta numa cápsula quando ela sobe (nada escrito por cima de nada), no fim da página o título do fecho está inteiro ou fora da tela (nunca cortado), nenhuma faixa de outra cor aparece no topo do cartaz nem no pé do palco.
- Página no topo, em 1440 × 900, 1440 × 810 e 1280 × 720: o título e a apresentação inteiros na tela, nada cortado no pé.
- Abertura: as quatro linhas sobem só com o texto, as janelas se abrem dentro delas empurrando as palavras, o selo pousa; nenhuma peça aparece e some.
- Mouse e teclado: as letras do título ganham peso perto do cursor e voltam devagar, sem a linha se mexer; o nome do projeto na vitrine troca sem tranco, mesmo rolando depressa; o rastro só com o mouse mexendo; miniaturas, telas, pílulas, células, e-mail; Tab em tudo, atravessando o palco.
- Celular nos três tamanhos (o trilho da vitrine arrasta e o nome troca; subindo, volta só o botão "Menu" numa pílula) e o `dist/` numa subpasta, com um servidor estático de verdade (o prompt diz como): sem 404.

## Personalizar

Vale para qualquer mudança, agora ou depois.

### As três perguntas
1. É a demo, o estúdio da pessoa, ou peças soltas?
2. Que material ela já tem (o símbolo ou o logo em SVG, as imagens dos projetos, os logos dos clientes, um vídeo curto, as frases) e o que falta?
3. O que ela quer manter da demo (as janelas de vídeo, o mascote, o rastro, o cartaz em tela cheia, a vitrine, a grade de clientes, o nome gigante)?

### O que muda e onde

| o quê | onde | precisa de material novo? |
|---|---|---|
| Nome da marca | `topo.html` (`.topo__nome` e o `aria-label` da marca), `hero.html` (o `h1` escondido e o parágrafo), `fecho.html` (`.rodape__letras`, o ©, os e-mails), `menu.html` (o e-mail), o `<title>` e a `description` do `index.html` | não. O nome gigante do rodapé é dimensionado para cinco letras: com nome mais comprido, reduza o `font-size` de `.rodape__nome` (em `vw`) até caber com o asterisco |
| Símbolo | o `<symbol id="aster">` em `topo.html` (um desenho num quadro de 100 × 100, de uma cor só) e `public/marca.svg` | o SVG da pessoa |
| Título do hero | os quatro `.hl__t` de `hero.html` e o `h1` escondido (a frase inteira, para leitor de tela e busca) | não. Quatro linhas curtas (até ~9 letras cada): a 1ª com uma palavra pequena e o arco, a 3ª em grotesca depois da faixa, a 4ª seguida da legenda e do mascote. Palavras mais largas: baixe `--caixa` em `hero.css` (no computador e no bloco do celular). Só a linha 2 tem folga para acento (`--vao-acento`); se outra linha ganhar acento em maiúscula, dê a ela a mesma folga |
| Legenda do hero | `.hero__legenda` (três linhas curtas, com `<br>`) | não |
| Janelas de vídeo | os dois `<video>` de `hero.html` e os dois de `fecho.html`: `public/video/hero-mar.mp4` (o arco) e `hero-ceu.mp4` (a faixa), com os pôsteres em `public/img/` | um vídeo curto de cada, ou duas fotos (ver "Material da pessoa") |
| Mascote | `public/img/mascote.webp` (no hero e no rodapé) | o desenho dela com fundo transparente; ou tire a `.selo-vaga` do `hero.html` e a `<img data-andarilho>` do `fecho.html` (o código não sente falta) |
| Apresentação | o parágrafo e o link de `.hero__intro` (até uns 230 caracteres: três linhas no computador) | não |
| Manifesto | as três `.mf` de `palco.html` (a última é a pesada; o `<span class="mf__quebra">` marca onde a linha do meio quebra no celular) e o `aria-label` do `h2` | não. Três linhas; a mais larga com até ~17 letras |
| Projetos | em `palco.html`: as quatro `.mini`, as seis `li.tela[data-tela]` (o `data-nome`, o `data-oque`, o `aria-label` do botão, o `alt` e o arquivo da imagem, `--cor` e `--haste-cor`) e as cinco telas repetidas `.tela--eco` (duas antes: as duas últimas da lista; três depois: as três primeiras) | um cartaz 16:9 por projeto |
| Projeto em destaque | a `<img class="destaque__img">`, os textos de `.caso` (o nome, a frase, as duas legendas), a cor `--p-clico` em `tokens.css` (as hastes que voam com o cartaz copiam sozinhas a cor das da primeira tela) | o cartaz com a metade de cima vazia |
| A palavra da vitrine | `.vp--a` (antes da vaga), `.vp--b` (depois) e o `h2` escondido | não. A vaga faz o papel de uma letra "O": PROJET( )S, TRABALH( )S, P( )RTFÓLIO, CAS( )S. `.vp--a` precisa caber em meia tela menos meia vaga: ajuste o `font-size` de `.vitrine__palavra` (a largura de "PROJET" é 2,87 em) e, no celular, o divisor 2.9 da conta do `font-size` |
| Clientes | as oito `.cel` de `clientes.html`: troque o conteúdo de cada `.lg` pelo SVG do logo (com `fill="currentColor"`, altura de ~32 px) e o texto de `.cel__setor` | os logos em SVG; a grade tem quatro colunas (duas no celular): use múltiplos de quatro |
| Fecho e rodapé | `fecho.html`: as duas linhas do título, o parágrafo, o e-mail (o texto e o `mailto:`), a pílula, as colunas de links, o horário e o © | não |
| Cores | `tokens.css` (os papéis e as quatro paletas), o mapa de temas no `<head>` do `index.html` e o `theme-color` | não |
| Fontes | os `@import` de `site.css`, `--serifa` e `--sans`, as quatro métricas em `tokens.css` e a lista `FONTES` do `main.js` | não. Meça as métricas da fonte nova (altura da maiúscula e linha de base, em em) antes de mexer no resto |

### Mais ou menos projetos
A vitrine conta as telas sozinha (`[data-tela]`). Com outro número de projetos, mantenha a regra das repetidas: as duas últimas antes da primeira, as três primeiras depois da última. O palco fica mais comprido ou mais curto na mesma medida (cada tela é um passo de rolagem). Menos de quatro deixa a fila curta demais; mais de oito cansa.

### Material da pessoa

Para cada peça, do mais simples ao mais trabalhoso: (1) manter a da demo; (2) usar o material da pessoa no formato certo; (3) gerar com as receitas de `arquivos/receitas/` (o `LEIA.md` dá a ordem e os formatos).

- **Cartazes**: 16:9, um por projeto. Salve os PNG em `arquivos/fonte/bruto/` com os nomes da demo (`clico`, `garoa`, `galope`, `nado`, `agulha`, `bruma`: são só nomes de arquivo, o nome que aparece no site está no HTML), rode uma vez `npm install -D -E sharp@0.35.5` e depois `node arquivos/fonte/imagens.mjs`: ele grava os cartazes, o destaque em duas larguras e os oito recortes do rastro em `public/img/`, com os nomes que o HTML já usa. Os recortes do rastro (qual pedaço de qual cartaz) estão no começo do `imagens.mjs`: com cartazes novos, ajuste as caixas para pegar o assunto de cada um.
- **Toda imagem nova passa pelo `imagens.mjs`.** Nunca solte um JPG ou PNG grande direto em `public/img/`.
- **Cartaz em destaque**: a metade de cima vazia, numa cor chapada, e o assunto encostado no pé. Depois de trocar, ponha em `--p-clico` exatamente a cor do topo da imagem (use um conta-gotas no arquivo WebP gerado). Se o cartaz dela não tem topo liso: escolha outro projeto para o destaque, ou escureça o topo com um degradê na própria imagem; o nome do projeto é branco e precisa de fundo calmo.
- **Vídeos das janelas**: MP4 H.264 sem áudio, ~560 × 400 (arco) e ~640 × 336 (faixa), até ~500 kB cada, terminando parecido com o começo; o pôster é o primeiro quadro do próprio vídeo, em WebP, com o mesmo nome dos da demo. Sem vídeo: os scripts de `arquivos/fonte/loops/` fazem um loop a partir de uma foto (o `LEIA.md` explica), ou a janela fica com o pôster (apague o `<source>`). Diga à pessoa, sem rodeio: o mar e o céu são o clima da demo e não se "editam" por prompt; ou ela manda outro vídeo, ou outra foto.
- **Mascote e símbolo**: opcionais; valem as trocas da tabela.
- **Logos de clientes**: nunca use logo de empresa de verdade sem autorização; sem os logos, deixe as marcas de exemplo ou reduza a grade.

### Regras ao trocar
- Nada de dado inventado como se fosse da pessoa: nomes de clientes e de projetos, o que foi feito em cada um, e-mail, telefone e horário que ela não mandou ficam `[preencher]` (nunca no título do hero nem na palavra da vitrine).
- Mantenha o que dá o efeito: as quatro linhas do título com as duas famílias, as janelas na altura das maiúsculas, o cartaz em destaque com o topo liso, a palavra da vitrine com a vaga no lugar de uma letra, as cinco fases do palco na mesma ordem (mudar a duração de uma fase em `FASE`, no `palco.js`, muda o tempo da cena inteira).
- Os botões da demo levam ao e-mail: para valer, troque pelo WhatsApp (`wa.me`), por um formulário ou pela agenda da pessoa, e diga isso a ela.
- Nada de cidade real na demo; no site da pessoa, use o endereço dela se ela quiser.
- Termine com a lista do que ainda é da demo: os seis cartazes, o mascote, os dois vídeos, as oito marcas de clientes, as frases, o e-mail, os links das redes.
