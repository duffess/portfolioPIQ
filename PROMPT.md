# Aster: estúdio de design em que o cartaz de um projeto entra de lado, cobre a tela e encolhe até virar uma letra da palavra PROJETOS

## Antes de começar: pergunte

Antes de escrever qualquer código, faça estas perguntas, uma por vez e em linguagem simples (a pessoa pode não ser programadora):

1. **O que você quer fazer com este site?**
   - **Montar a demo como ela é**, para ver funcionando e trocar depois.
   - **Fazer o site do meu estúdio** (ou da minha agência, ou o meu portfólio) com esta estrutura e este movimento.
   - **Usar só algumas peças** (o título do hero com as duas janelas de vídeo e o mascote, a frase do manifesto com as imagens que seguem o cursor, o cartaz que entra de lado e encolhe, a vitrine com a fila de projetos dentro da palavra, a grade de clientes, o fecho em arco com o nome gigante) num site que já tenho.
2. Se for o estúdio dela: o nome, o que o estúdio faz (marca, site, campanha, embalagem...), a frase do topo e a frase do manifesto, de quatro a seis projetos (o nome do cliente, o que foi feito e uma imagem de cada), os clientes, os contatos e **que material já tem** (o símbolo ou o logo, as imagens dos projetos, algum vídeo curto). Avise desde já:
   - cada projeto entra com **uma imagem deitada (16:9)**; a do projeto em destaque precisa da **metade de cima vazia, numa cor só** (o nome do projeto é escrito ali, e ela aparece em tela cheia);
   - as duas janelas do título são **vídeos curtos em loop** (na demo, o mar e o céu); sem vídeo dela, ficam os da demo, uma foto parada, ou os scripts de `arquivos/fonte/` montam um loop a partir de uma foto;
   - o mascote e as oito marcas de clientes são da demo: entram o símbolo e os logos dela (em SVG, de uma cor só) ou saem.
3. Se forem peças: quais, e onde está o site que vai recebê-las.

Depois, em qualquer caminho, **monte primeiro a demo completa como descrita abaixo** e confira que ela roda: é o caminho testado e fica de referência. Só então aplique a marca ou extraia as peças, seguindo a seção "Personalizar" do guia. Termine com uma lista curta do que ainda é da demo e do que falta a pessoa mandar.

## A demo

Construa a landing page do **Aster** (marca fictícia), um estúdio de design autoral que faz marca, site e campanha. Leia antes o guia do projeto desta pasta (`CLAUDE.md`, ou `AGENTS.md` no Codex e outros agentes: arquitetura, design system, regras de movimento e do celular, como conferir e como personalizar) e olhe as imagens em `arquivos/conceito/`: são prints do site pronto, o alvo de cada momento, em `-desktop` e `-mobile` (`01-hero`, `02-apresentacao`, `03-manifesto`, `04-manifesto-imagens`, `05-cartaz-entrando`, `06-cartaz`, `07-recuo`, `08-vitrine`, `09-vitrine-fila`, `10-clientes`, `11-fecho`, `12-rodape` e, só no celular, `13-menu`).

**Tudo o que o site usa já vem pronto em `arquivos/`:** o `index.html`, o `vite.config.js` (com o plugin que monta as seções), o código inteiro em `arquivos/src/` (seis seções em HTML, as folhas de estilo e os onze módulos de movimento) e as imagens e os vídeos em `arquivos/public/`. Use tudo isso como está: não gere imagem nova, não reescreva os módulos e não troque nada por uma versão "mais simples". O trabalho é montar o projeto, instalar as dependências com as versões certas, copiar os arquivos para o lugar e conferir.

A ideia da página: **um estúdio de design que se apresenta com tipografia e deixa os projetos fazerem o espetáculo.** Três movimentos seguram a página, e eles são o produto: os tempos, as curvas e a ordem estão medidos e não se mexem.
- **O título é um desenho de quatro linhas**, três em serifa e uma em grotesca, com duas janelas de vídeo em loop encaixadas nas linhas (um arco com o mar, uma faixa com o céu) e um mascote num disco, pisando nas letras. Na abertura, as linhas sobem só com o texto e depois as janelas se abrem dentro delas, empurrando as palavras para o lugar.
- **O manifesto vira o cartaz e o cartaz vira a vitrine**, numa tela presa só: a frase grande fica parada (o mouse solta um leque de imagens dos projetos onde passa); o cartaz do projeto em destaque entra da esquerda para a direita por um corte reto, cobre a tela e mostra o nome do projeto; depois a câmera recua, o cartaz encolhe e pousa no lugar do "O" da palavra PROJETOS, e a fila dos outros projetos passa por dentro da palavra.
- **O fecho devolve o papel**: uma folha clara sobe por cima do escuro com o topo em arco, as duas janelas de vídeo voltam dentro da frase e o mascote atravessa o nome gigante do rodapé andando no passo da rolagem.

Nível de acabamento: site de premiação. Papel cinza claro, tinta quase preta, um azul cobalto; nada de "soluções" e "inovação" nos textos.

---

## Parte 1 — O site

### Marca e tom
- Marca **Aster** (fictícia), em português do Brasil. O símbolo é um asterisco de seis braços com dois cortes em cunha (`<symbol id="aster">` em `src/sections/topo.html`; `public/marca.svg`); o nome vai em minúsculas, na mesma grotesca da página.
- Tom direto, frases curtas. Hero: "Um estúdio de design autoral", com a legenda "para marcas com algo a dizer". Manifesto: "Desenhamos o que as pessoas lembram". Nenhuma cidade.
- Cores em papéis (`src/styles/tokens.css`), nunca pelo nome: `--papel` `#e8e7e3`, `--tinta` `#1b1b19`, `--noite` `#111110`, `--claro` `#f1f0eb`, `--acento` `#0065fe` (o azul do cartaz em destaque) e uma cor por projeto (`--p-clico`, `--p-garoa`, `--p-galope`, `--p-nado`, `--p-agulha`, `--p-bruma`). A paleta padrão chama `nevoa`; `?tema=areia`, `?tema=salvia` e `?tema=lilas` trocam a paleta inteira.
- Tipos (livres para uso comercial, pelo Fontsource): **Newsreader** variável (serifa, com tamanho óptico) nos títulos; **Archivo** variável em três larguras: normal (a linha em grotesca do título, o menu, o corpo), 125% com peso 900 (a última palavra do manifesto) e 62% com peso 900 (a palavra PROJETOS e o nome do projeto ao lado).

### O motion da casa (os números)
- Três durações (0,45 / 0,85 / 1,3 s), escalonamento de 0,09 s e atraso de entrada de 0,2 s; as curvas da casa (`a-io`, `a-out`, `a-in`, `a-ease`, `a-lateral`), todas em `src/motion/ease.js`.
- Cinco entradas de texto e bloco (`src/motion/texto.js`), cada uma com a saída e o estado inicial: `h` (os títulos fora do hero: cada letra nasce de perfil, 40% abaixo, e vira de frente subindo), `p` (linhas saindo da máscara), `ctn` (blocos subindo), `janela` (as janelas de vídeo do fecho abrem na diagonal, o vídeo desinflando) e `celulas` (a grade de clientes acende em fila). Entrada longa (1,3 s), saída curta (0,45 s).
- Só imagem anda presa à rolagem (o corte do cartaz, o recuo da câmera, a fila). Todo texto entra e sai por tempo, num marco: rolar rápido nunca deixa meia palavra.

### 01 — Topo
- No alto da página: a marca à esquerda (o asterisco gira 120° no hover), cinco itens no meio com um ponto embaixo do item da seção atual, a pílula "Fale com a gente" à direita, tudo sem fundo. O topo é transparente, então ele sai da frente: quando a página desce, sobe e some; quando ela sobe um pouco, volta só o menu, com fundo cheio, que se lê sobre qualquer coisa: os cinco itens numa cápsula com o ponto, escura sobre o papel e clara sobre o cartaz e as seções escuras (troca quando o corte do cartaz ou o arco do fecho passa pelo meio dela). A marca e a pílula só voltam no alto da página. No fecho, enquanto o título está na altura do topo, ele fica fora (o rodapé leva a marca e os links). No celular: a marca e "Menu" no alto da página; no meio dela volta só o botão "Menu", numa pílula cheia.

### 02 — Hero
- O título: "UM" + o arco com o mar; "ESTÚDIO"; a faixa com o céu + "DE DESIGN" em grotesca; "AUTORAL" + a legenda de três linhas + o mascote num disco, por cima das últimas letras da linha de cima. As janelas têm a altura das maiúsculas.
- **A abertura é a composição se armando** (sem tela de carregamento: começa assim que as duas fontes chegam), e é só do hero, não uma das entradas de `texto.js`: (1) as quatro linhas sobem de dentro das suas máscaras, de cima para baixo, **só com o texto** ("UM / ESTÚDIO / DE DESIGN / AUTORAL", cada uma no seu eixo); cada linha só acende quando as maiúsculas chegam à borda da máscara, para o acento do Ú não aparecer sozinho na frente das letras; (2) **as janelas se abrem dentro das linhas**: o arco cresce à direita de "UM" e a faixa à esquerda de "DE DESIGN", de fechadas até a largura final, e as palavras são empurradas para o lugar (o vídeo de dentro aproxima e solta); a última linha abre espaço do mesmo jeito para a legenda e para o selo; (3) o selo do mascote pousa como um adesivo; (4) a legenda sobe, e a apresentação entra por último. Nada de letra a letra no hero. A abertura inteira leva uns 3 s e não prende a rolagem.
- Com a rolagem, as linhas se afastam de leve para lados opostos, o vídeo anda dentro das janelas e o disco do mascote gira como uma roda. Um clique no mascote e ele dá uma volta com um pulinho.
- **A apresentação faz parte da primeira tela**: logo abaixo do título, a um vão fixo, uma faixa da largura dele com o parágrafo à esquerda (o asterisco girando devagar dentro do recuo da primeira linha) e o link "Conheça o estúdio" (seta num círculo) à direita. O conjunto (título + faixa) cabe inteiro na primeira tela em qualquer altura e fica centrado nela; nada aparece cortado com a página no topo. No celular a página corre: o título, o parágrafo e o link em coluna.
- **O título reage ao mouse**: com o cursor em cima dele, as letras ganham peso numa colina suave (o eixo de peso das duas fontes variáveis: a serifa vai de 400 a 580, a grotesca de 450 a 720; o teto é baixo de propósito, porque acima disso a serifa de título abre serifas em cunha, pontudas, e as letras se encostam): o máximo embaixo do cursor, caindo aos poucos nas letras vizinhas e, bem menos, nas linhas de cima e de baixo. Cada letra chega ao peso dela depressa e volta devagar, sem quique: o cursor deixa um rastro de tinta que seca. **Nada sai do lugar**: a caixa de cada letra fica com a largura do peso normal e a letra engorda por cima dela, centrada. Só com mouse, só em cima do título e nunca enquanto a página rola.

### 03 — O palco (uma tela presa, cinco fases)
- **Manifesto**: "DESENHAMOS / O QUE AS PESSOAS / **LEMBRAM**" no meio da tela (as duas primeiras linhas em serifa leve, a última em grotesca larga e pesada) e quatro miniaturas de projeto no canto. **O movimento do mouse solta as imagens dos projetos onde o cursor passa**: nascem pequenas e giradas, assentam e somem em seguida, formando um leque. No toque, o dedo faz o mesmo. A rolagem nunca solta imagem.
- **O cartaz entra**: o cartaz azul da Clico vem da esquerda para a direita por um corte reto, com a imagem deslizando por dentro, até cobrir a tela. O azul chapado do topo do cartaz continua pela cor da caixa: a mão e a tecla aparecem inteiras em qualquer formato de tela.
- **Cartaz cheio**: "Clico" em serifa leve, a frase do projeto e duas legendas entre parênteses nas laterais.
- **O recuo**: o cartaz encolhe em proporção constante (como uma câmera se afastando) até a vaga do meio da palavra PROJETOS; as letras gigantes e as outras telas entram pelos lados na mesma proporção; as hastes amarelas da tela aparecem em volta do cartaz no fim.
- **A vitrine**: "PROJET" + a tela + "S" (a tela é o "O"), cada tela com hastes numa cor que contrasta com o cartaz de dentro. A fila de seis projetos passa pela vaga no passo da rolagem e apaga nas pontas da tela; à direita, o nome e o tipo do projeto da vez, e a pílula "Quero um projeto assim". O nome e o tipo são duas fitas: os textos dos seis projetos empilhados numa máscara de uma linha; a fita anda até o da vez no mesmo sentido da fila, e só o texto da vez fica aceso. Rolando depressa, a fita corre até o último nome sem reiniciar e sem tranco. Clicar numa tela leva a fila até ela.
- No celular a vitrine fica de pé: a palavra desce a tela em escrita vertical, a vaga fica um pouco abaixo do meio e **a fila é um trilho que se arrasta de lado com o dedo**, com encaixe em cada tela; o nome do projeto e um botão redondo ficam no pé.

### 04 — Clientes
- "Em boa / companhia" (a primeira linha em serifa, a segunda em grotesca, recuada) e um parágrafo curto; embaixo, uma grade de oito células com fio fino e as marcas de exemplo (texto e desenho em código). No hover (e no foco, e no toque) a célula acende, a marca sobe e aparece o setor.

### 05 — Fecho e rodapé
- A folha de papel sobe por cima do escuro com o topo em arco. "VAMOS DESENHAR" + o arco com o mar / a faixa com o céu + "A SUA MARCA?"; embaixo, um parágrafo, o e-mail em serifa (o fio some e volta desenhado) e a pílula "Agendar uma conversa". No rodapé, quatro colunas de links e o nome gigante de borda a borda, com o asterisco girando e o mascote atravessando por cima das letras, gingando a cada passada.
- A última tela (a rolagem no fim) é composta: no computador, o título do fecho aparece inteiro, com a linha de contato, o rodapé e o nome gigante; quando a tela é baixa demais para caber tudo, o título sai inteiro pela borda de cima. Nunca meio título cortado.

### Rolagem, interações e acessibilidade
- No computador, rolagem suave (Lenis, 1,2 s por gesto, com teto de velocidade: o alvo da roda nunca fica mais de 1,2 tela à frente da página, para um gesto forte não atravessar o palco de uma vez). No toque, a rolagem é a nativa do aparelho.
- Hovers (o texto que rola nos itens de menu, o fundo que sobe nas pílulas, a seta que troca) descansam enquanto a página rola; no toque, o toque dá a mesma resposta. Foco por teclado visível em tudo o que é clicável; o Tab atravessa o palco (da última miniatura para a primeira tela da vitrine) e cada tela focada vem para a vaga.
- `prefers-reduced-motion`: sem rolagem suave, entradas secas, nada de rastro.

---

## Parte 2 — Como construir (stack)

- **Vite sem framework**: HTML, CSS e JS puros. Crie o arquivo `package.json` escrevendo-o direto (não use `npm init` nem um template do `npm create`, que trazem campos e arquivos a mais), com `"type": "module"`, `"private": true` e os scripts `"dev": "vite"`, `"build": "vite build"` e `"preview": "vite preview"` (nome e versão à sua escolha), e instale com versão travada, escrito por extenso (`npm install`, não `npm i`), um comando por linha:
  - `npm install -E gsap@3.15.1 lenis@1.3.27 @fontsource-variable/newsreader@5.3.0 @fontsource-variable/archivo@5.3.0`;
  - `npm install -E -D vite@8.3.8` (dependência de desenvolvimento).
- **Copie os arquivos** com `cp` (as pastas inteiras de uma vez, um comando por linha, sem encadear com `&&`: em sessões com permissões restritas, comando composto pede aprovação):

  | de | para |
  |---|---|
  | `arquivos/index.html` | a raiz |
  | `arquivos/vite.config.js` | a raiz (o plugin `secoes` troca cada `<!-- @secao nome -->` do `index.html` por `src/sections/nome.html`; `base: './'`: o `dist/` abre em qualquer pasta da hospedagem) |
  | `arquivos/src/` (a pasta inteira) | `src/` |
  | `arquivos/public/` (a pasta inteira) | `public/` |

  Os comandos, da raiz do projeto: `cp arquivos/index.html .`, `cp arquivos/vite.config.js .`, `cp -R arquivos/src src` e `cp -R arquivos/public public` (sem barra no fim do nome da pasta). Copie antes de existir uma pasta `src/` ou `public/` na raiz (senão o `cp -R` cria `src/src/`); se alguma já existir de uma tentativa anterior, apague-a antes de copiar. A pasta `arquivos/` continua onde está: não entra no site nem no `dist/`.

  Confira depois da cópia: `src/main.js`; `src/motion/` com 11 módulos (`ease.js`, `fecho.js`, `hero.js`, `interacoes.js`, `palco.js`, `rastro.js`, `revela.js`, `rolagem.js`, `rolando.js`, `texto.js`, `topo.js`); `src/sections/` com 6 HTML (`topo`, `hero`, `palco`, `clientes`, `fecho`, `menu`); `src/styles/` com 9 folhas (`site.css`, `tokens.css`, `base.css` e uma por seção); `public/marca.svg`; `public/img/` com 19 imagens (os seis cartazes `p-<nome>-640.webp`, o cartaz em destaque em duas larguras, `p-clico-1672.webp` e `p-clico-2880.webp`, os recortes `r-1.webp` a `r-8.webp`, `mascote.webp` e os dois pôsteres `hero-ceu.webp` e `hero-mar.webp`); e `public/video/` com `hero-ceu.mp4` e `hero-mar.mp4`.
- **CSS numa folha só, por `<link>`**: o `arquivos/index.html` já traz, no `<head>`, o script que escolhe o tema antes de qualquer arquivo, a cor de fundo, o "nada transiciona até assentar" e o "o que entra pelo motion nasce escondido" inline, e depois `<link rel="stylesheet" href="/src/styles/site.css">` (as fontes, os tokens e as seções por `@import`). Mantenha assim e nunca importe CSS pelo JS: no dev do Vite ele chega depois dos módulos e a página aparece crua por um instante a cada recarregamento.
- **O palco é recalculado da posição da rolagem a cada quadro** (`src/motion/palco.js`): não há estado acumulado, então rolar rápido, voltar ou cair numa âncora dá sempre o desenho certo. Não troque isso por linhas do tempo presas com `scrub` nem prenda texto à rolagem.
- Leia o cabeçalho dos módulos antes de mexer em qualquer coisa: `src/main.js` espera as fontes, liga a rolagem, o hero, o palco, o topo, o rastro, o fecho e as interações, e põe um único desenho por quadro. O mapa de cada arquivo está no guia.
- `arquivos/conceito/` e `arquivos/receitas/` não entram no site; `arquivos/fonte/` só serve para converter imagens novas e refazer os dois vídeos (ver o guia).
- No fim:
  - `npm run build` passa sem erro e sem aviso de arquivo faltando;
  - `npx vite preview` abre o site: o primeiro quadro é só o papel com a marca no canto; em seguida as quatro linhas do título sobem só com o texto, as duas janelas se abrem dentro das linhas empurrando as palavras (com o mar e o céu passando), o selo do mascote pousa e a apresentação entra; o console fica limpo e recarregar nunca mostra a página sem estilo; `?pronto` abre com tudo já no lugar e `?tema=areia` troca a paleta;
  - rolando devagar e depressa, e de volta: a frase do manifesto entra letra a letra; o topo some assim que a página desce e, quando ela sobe, o menu volta numa cápsula cheia (escura no papel, clara no cartaz e no escuro); o cartaz azul entra da esquerda por um corte reto; com o cartaz cheio aparece "Clico"; o cartaz encolhe até a vaga de PROJET( )S sem trocar de imagem no caminho e sem faixa de outra cor no topo dele; a fila passa por dentro da palavra e o nome à direita acompanha (Clico, Garoa, Galope, Nado, Agulha, Bruma); a folha do fecho sobe em arco; o mascote anda pelo nome do rodapé; no fim da página o título do fecho está inteiro ou fora da tela; nenhum título fica pela metade;
  - com o mouse e o teclado: mexer o mouse sobre o manifesto solta as imagens (e parar de mexer faz todas sumirem; rolar com o cursor parado não solta nenhuma); as miniaturas levam à vitrine; clicar numa tela leva a fila até ela; as células de clientes mostram o setor; o Tab passa por tudo com o foco visível e atravessa do manifesto para a vitrine;
  - no celular (390 × 844, e também numa tela baixa, 393 × 659 e 375 × 553) nada rola para o lado: o título em cinco fileiras, a palavra PROJETOS de pé, os cartazes se arrastam de lado com o dedo e o nome do projeto troca junto; "Menu" abre a folha escura e cada item leva à seção;
  - o `dist/` sobe em qualquer hospedagem estática, inclusive numa subpasta. Confira com um servidor estático de verdade, não com o `vite preview` (ele devolve o `index.html` para qualquer caminho e esconde arquivo faltando): crie uma pasta de teste ao lado da pasta do projeto (por exemplo `../teste-aster/`), copie o `dist/` para dentro dela com o nome `aster/` (`cp -R dist ../teste-aster/aster`), rode `python3 -m http.server 8765` dentro da pasta de teste (ou outra porta, se essa estiver ocupada), abra `http://localhost:8765/aster/` e confira o console sem nenhum 404, o título montando, os dois vídeos tocando e os cartazes de todas as fases. Sem navegador, faça essa parte pelo terminal: peça com `curl -I` cada arquivo que o `index.html` e o CSS do `dist/` citam (fontes, imagens, vídeos, o JS e o CSS) e confira que todos respondem 200. Só arquivo conta: `url(#…)` (um filtro de dentro da página), `mailto:` e âncoras `#…` não são arquivos e não entram na lista. Depois derrube o servidor e apague a pasta de teste;
  - as conferências de tela (a entrada, a rolagem, mouse e teclado, celular) pedem um navegador. Se você não tiver como ver a página, abra o site para a pessoa e confira com ela, item por item, em vez de dar por conferido; se não houver ninguém para olhar, termine dizendo com todas as letras o que ficou sem conferir.
