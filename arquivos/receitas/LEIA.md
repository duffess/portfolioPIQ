# Receitas das imagens e dos vídeos da Aster

Tudo o que a demo mostra foi feito com os prompts desta pasta (`prompts/`, em inglês, que é como os geradores de
imagem respondem melhor) e com dois scripts que vão em `arquivos/fonte/`. Servem para refazer uma peça, criar mais um
cartaz no mesmo estilo ou trocar tudo pelo material do seu estúdio. Qualquer gerador de imagem que aceite texto e uma
imagem de referência serve (o do ChatGPT, o Gemini, o Midjourney, o Ideogram); nenhum passo depende de uma conta
específica. **Nenhum vídeo foi gerado por IA**: os dois vídeos do hero saem de duas fotos paradas, em código.

**Num estúdio de verdade, o melhor material são os seus projetos.** Use estas receitas para completar o que faltar
ou para a demo; no portfólio, o cartaz de cada projeto é a peça que você já fez para o cliente.

## Ordem

1. **O cartaz em destaque** (`cartaz-pontilhado.txt`, o item 1, "Clico"): é a imagem que entra em tela cheia e
   depois encolhe para dentro da palavra PROJETOS. Regras que não mudam: formato 16:9, **a metade de cima vazia e
   numa cor chapada só** (o nome do projeto é escrito ali, e em telas mais altas que 16:9 o site completa o topo com
   essa mesma cor), o assunto na metade de baixo, encostado no pé.
2. **Os outros cartazes** (16:9, um por projeto): mais dois da família pontilhada (`cartaz-pontilhado.txt`, itens 2
   e 3; anexe o primeiro cartaz como referência de estilo, para a família sair igual), o cartaz pintado com a palavra
   gigante atrás da figura (`cartaz-figura.txt`), o do animal com a palavra em letra cursiva entrelaçada
   (`cartaz-animal.txt`) e a foto em dois tons com círculos por cima (`cartaz-foto.txt`). Em cada um, troque o
   assunto, a cor e a palavra pelos do seu projeto; a palavra vai entre aspas, com as letras soletradas, como nos
   prompts. Confira a palavra na imagem: se sair letra errada, gere de novo.
3. **O mascote** (`mascote.txt`): um desenho de marcador, traço preto e miolo branco, num fundo liso. Se o gerador
   não devolver fundo transparente, tire o fundo em qualquer removedor de fundo e salve como PNG com transparência.
4. **As duas fotos do hero**: `mar.txt` (foto aérea do mar, 3:2) e `ceu.txt` (panorâmica do céu, 3:1).
5. **Converter as imagens**: salve cada PNG em `arquivos/fonte/bruto/` com estes nomes: `clico.png`, `garoa.png`,
   `galope.png`, `nado.png`, `agulha.png`, `bruma.png` (os seis cartazes, na ordem da vitrine) e `doodle.png` (o
   mascote). Da raiz do projeto, rode uma vez `npm install -D -E sharp@0.35.5` e depois
   `node arquivos/fonte/imagens.mjs` (ou só os nomes que mudaram: `node arquivos/fonte/imagens.mjs garoa nado`). Ele
   grava em `public/img/` os cartazes no tamanho das telas (`p-<nome>-640.webp`), o cartaz em destaque em tela cheia
   (`p-clico-1672.webp` e `p-clico-2880.webp`), os oito recortes que seguem o cursor no manifesto (`r-1.webp` a
   `r-8.webp`) e o mascote (`mascote.webp`).
6. **Os dois vídeos do hero** (`arquivos/fonte/loops/loops.py`; precisa de `python3` com `numpy`, `opencv-python` e
   `Pillow`, e do `ffmpeg`): `python3 arquivos/fonte/loops/loops.py` grava `public/video/hero-ceu.mp4`,
   `public/video/hero-mar.mp4` e os dois pôsteres em `public/img/`.
   - **Céu**: a panorâmica passa de lado numa volta inteira (32 s), então ela precisa emendar nas bordas. A da demo
     já vem emendada (`loops/ceu-emenda.webp`). Com outra foto: salve-a como `arquivos/fonte/bruto/ceu.png`, rode
     `python3 arquivos/fonte/loops/costura.py prepara` (ele enrola a foto meia largura e a costura vai para o meio),
     mande `arquivos/fonte/trab/ceu-enrolado.png` ao gerador com o prompt `ceu-costura.txt`, salve o resultado como
     `arquivos/fonte/bruto/ceu-costura.png` e rode `python3 arquivos/fonte/loops/costura.py monta`.
   - **Mar**: a água da foto escorre na direção da areia em duas camadas que se revezam; o loop tem 5 s. Com outra
     foto (salva como `arquivos/fonte/bruto/mar.png`), ajuste no começo da função `mar()` o recorte, a direção da água
     (`dx`, `dy`) e o quanto ela anda (`CURSO`).
   - Tem um vídeo seu (um clipe curto do estúdio, do produto, da rua)? Use-o no lugar: MP4 H.264 sem áudio, até
     ~700 px de largura e ~500 kB, que termine parecido com o começo; o pôster é o primeiro quadro, em WebP.

## Tamanhos no site

| imagem | formato | no site |
|---|---|---|
| os seis cartazes | 16:9 | 640 × 360 nas telas da vitrine e nas miniaturas |
| o cartaz em destaque | 16:9, metade de cima vazia | 1672 e 2880 px de largura, em tela cheia |
| recortes do manifesto | em pé, quadrados e deitados | 560 px no lado maior (saem dos cartazes; os recortes estão no começo do `imagens.mjs`) |
| mascote | quadrado, fundo transparente | 520 px |
| vídeo do arco (mar) | 1,4:1 | 560 × 400, 5 s |
| vídeo da faixa (céu) | 1,9:1 | 640 × 336, 32 s |

## Custo e alternativas

Cada imagem leva de 1 a 3 minutos; a série inteira (seis cartazes, o mascote, o mar, o céu e o conserto da emenda do
céu) cabe numa hora e, nos planos de assinatura dos geradores, não custa nada além da mensalidade. Os vídeos não
custam nada: saem do script. Sem Python na máquina, as duas janelas do hero funcionam com qualquer MP4 curto, ou
ficam paradas no pôster (uma foto): o site não depende do vídeo para montar.

## Adaptando para outro estúdio

- **Portfólio**: um cartaz por projeto, sempre 16:9. O que deixa a vitrine bonita é a variedade: cores chapadas
  diferentes, uma peça de tipografia, uma ilustração, uma foto. Seis cartazes é o número da demo; com menos ou mais,
  o guia explica o que mudar.
- **Cartaz em destaque**: escolha o projeto de que você mais se orgulha e monte a versão dele com a metade de cima
  limpa. Se o seu cartaz não tem topo liso, o guia mostra como trocar a cor de fundo ou escurecer o topo.
- **Mascote**: é opcional. Pode ser o símbolo do estúdio dentro do disco, uma foto recortada da equipe ou nada.
- **Janelas do hero**: mar e céu são só o clima da demo. Qualquer par de imagens em movimento que diga algo do
  estúdio funciona (a rua do estúdio, tinta, papel, a tela de um projeto).
