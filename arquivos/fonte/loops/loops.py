#!/usr/bin/env python3
# Os dois vídeos em loop do hero, feitos em código a partir de duas fotos paradas (de graça, sem gerador de vídeo):
#   céu  a panorâmica que emenda nas bordas (ceu-emenda.webp, ao lado deste script; o costura.py explica como ela
#        foi feita) passa de lado numa volta inteira: nuvens passando, loop exato;
#   mar  a foto aérea (mar.webp, ao lado deste script) ganha correnteza: a água escorre na direção da areia em duas
#        camadas defasadas de meio ciclo, que se revezam (uma some enquanto volta ao começo), então o movimento não
#        tem começo nem fim; a areia fica parada.
# uso (da raiz do projeto): python3 <pasta deste script>/loops.py [ceu|mar]   (sem argumento, os dois)
# saída: public/video/hero-ceu.mp4, public/video/hero-mar.mp4 e os pôsteres public/img/hero-*.webp (o 1º quadro de
# cada vídeo, tirado do próprio arquivo: o vídeo começa do pôster, sem pulo).
# Com outra foto: troque o arquivo ao lado do script (ou ponha ceu.png / mar.png na pasta bruto/, um nível acima) e
# ajuste os números no começo de cada função (o recorte, a direção da água, a velocidade).
# precisa de python3 com numpy, opencv-python e Pillow, e de ffmpeg com libx264.
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

AQUI = Path(__file__).resolve().parent
BRUTO = AQUI.parent / 'bruto'
RAIZ = Path.cwd()
VIDEO = RAIZ / 'public' / 'video'
IMG = RAIZ / 'public' / 'img'
QPS = 30


def fonte(nome):
    """a foto de origem: a da pasta bruto/ (PNG), se houver; senão, a que mora ao lado do script"""
    for c in (BRUTO / f'{nome}.png', AQUI / f'{nome}.webp'):
        if c.exists():
            return c
    raise SystemExit(f'falta a foto de origem: {nome}.png em {BRUTO} ou {nome}.webp em {AQUI}')


def codifica(quadros, largura, altura, saida, crf):
    """recebe os quadros RGB crus e grava o MP4 (H.264, 4:2:0, com a curva sRGB marcada, pronto para tocar em loop)"""
    VIDEO.mkdir(parents=True, exist_ok=True)
    cmd = [
        'ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{largura}x{altura}', '-r', str(QPS), '-i', '-',
        '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=lanczos,format=yuv420p',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', str(crf), '-profile:v', 'high', '-movflags', '+faststart',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'iec61966-2-1',
        '-bsf:v', 'h264_metadata=colour_primaries=1:transfer_characteristics=13:matrix_coefficients=1',
        '-an', str(saida),
    ]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for q in quadros:
        p.stdin.write(np.ascontiguousarray(q, dtype=np.uint8).tobytes())
    p.stdin.close()
    if p.wait() != 0:
        raise SystemExit(f'ffmpeg falhou em {saida}')


def poster(video, saida):
    """o pôster é o 1º quadro do próprio MP4 (mesma cor, mesmo enquadramento)"""
    IMG.mkdir(parents=True, exist_ok=True)
    tmp = saida.with_suffix('.png')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(video), '-frames:v', '1', str(tmp)], check=True)
    Image.open(tmp).save(saida, 'WEBP', quality=78, method=6)
    tmp.unlink()


def ceu():
    LARG, ALT = 640, 336      # o quadro do vídeo (a faixa do hero é 1,9:1; na tela ela passa pouco de 300 px)
    VOLTA = 32                # segundos de uma volta inteira da panorâmica
    FUSAO = 380               # px da ponta direita fundidos na esquerda, para o céu emendar
    emenda = AQUI / 'ceu-emenda.webp'
    if emenda.exists():
        # a panorâmica que já emenda nas bordas (costura.py)
        img = np.asarray(Image.open(emenda).convert('RGB')).astype(np.float32)
        h, w, _ = img.shape
        y0, y1 = int(h * 0.06), int(h * 0.90)  # corta um pouco do topo e do pé (o azul fica mais parelho)
        pano = img[y0:y1]
    else:
        # sem a emenda consertada: os primeiros FUSAO px viram a mistura da ponta direita com a esquerda
        img = np.asarray(Image.open(fonte('ceu')).convert('RGB')).astype(np.float32)
        h, w, _ = img.shape
        y0, y1 = int(h * 0.06), int(h * 0.90)
        img = img[y0:y1]
        a = np.linspace(0, 1, FUSAO, dtype=np.float32)
        a = (a * a * (3 - 2 * a))[None, :, None]
        pano = img[:, : w - FUSAO].copy()
        pano[:, :FUSAO] = img[:, w - FUSAO:] * (1 - a) + img[:, :FUSAO] * a
    h = y1 - y0
    pw = pano.shape[1]
    # reduz para a altura do vídeo e deixa duas voltas lado a lado, para recortar a janela sem conta de borda
    esc = ALT / h
    pano = cv2.resize(pano, (int(round(pw * esc)), ALT), interpolation=cv2.INTER_AREA)
    pw = pano.shape[1]
    dupla = np.concatenate([pano, pano], axis=1)
    n = VOLTA * QPS

    def quadros():
        for i in range(n):
            # as nuvens andam para a esquerda: a janela anda para a direita; deslocamento fracionado (sem tremer)
            x = (i / n) * pw
            m = np.float32([[1, 0, -x], [0, 1, 0]])
            q = cv2.warpAffine(dupla, m, (LARG, ALT), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
            yield np.clip(q + 0.5, 0, 255)

    saida = VIDEO / 'hero-ceu.mp4'
    codifica(quadros(), LARG, ALT, saida, crf=26)
    poster(saida, IMG / 'hero-ceu.webp')
    print('céu:', saida.stat().st_size // 1024, 'kB,', n, 'quadros, panorâmica de', pw, 'px')


def mar():
    LARG, ALT = 560, 400      # o quadro do vídeo (o arco do hero é 1,4:1; na tela ele passa pouco de 200 px)
    CICLO = 5                 # segundos de um ciclo da correnteza
    CURSO = 86                # px (na foto) que a água anda num ciclo
    img = np.asarray(Image.open(fonte('mar')).convert('RGB')).astype(np.float32)
    # recorte: água com as faixas de espuma e um canto de areia à direita
    x0, y0, cw = 250, 170, 1010
    ch = int(round(cw * ALT / LARG))
    rec = img[y0:y0 + ch, x0:x0 + cw]
    # quanto cada ponto é água (1) ou areia (0): a água tem mais azul e verde que vermelho
    r, g, b = rec[..., 0], rec[..., 1], rec[..., 2]
    agua = np.clip(((g + b) / 2 - r + 6) / 46, 0, 1)
    agua = cv2.GaussianBlur(agua, (0, 0), 22)
    agua = np.clip((agua - 0.12) / 0.6, 0, 1)
    agua = agua * agua * (3 - 2 * agua)
    # as ondas andam para a areia, atravessando as faixas de espuma (a orla desce da esquerda para a direita)
    dx, dy = 0.915, -0.403
    yy, xx = np.mgrid[0:ch, 0:cw].astype(np.float32)
    n = CICLO * QPS

    def camada(fase):
        d = (fase - 0.5) * CURSO
        return cv2.remap(rec, xx - dx * d * agua, yy - dy * d * agua, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)

    def quadros():
        for i in range(n):
            f1 = i / n
            f2 = (f1 + 0.5) % 1
            p1 = np.sin(np.pi * f1) ** 2
            q = camada(f1) * p1 + camada(f2) * (1 - p1)
            # a mistura de duas camadas amacia a espuma: devolve um pouco do contraste fino
            suave = cv2.GaussianBlur(q, (0, 0), 2.2)
            q = q + (q - suave) * 0.55
            q = cv2.resize(q, (LARG, ALT), interpolation=cv2.INTER_AREA)
            yield np.clip(q + 0.5, 0, 255)

    saida = VIDEO / 'hero-mar.mp4'
    codifica(quadros(), LARG, ALT, saida, crf=25)
    poster(saida, IMG / 'hero-mar.webp')
    print('mar:', saida.stat().st_size // 1024, 'kB,', n, 'quadros')


if __name__ == '__main__':
    quais = sys.argv[1:] or ['ceu', 'mar']
    if 'ceu' in quais:
        ceu()
    if 'mar' in quais:
        mar()
