#!/usr/bin/env python3
# O céu que emenda nas bordas, para a panorâmica do hero dar a volta sem costura.
#   prepara  enrola a foto do céu (bruto/ceu.png) meia largura: as bordas passam a ser o meio da foto (contínuas) e
#            a costura (a nuvem cortada pela borda da foto) vai para o meio -> trab/ceu-enrolado.png
#   (um gerador de imagem conserta só o meio, com o prompt ceu-costura.txt e essa imagem anexada; salve o resultado
#    como bruto/ceu-costura.png)
#   monta    troca só a faixa do meio pela consertada, com o tom casado e uma rampa suave -> ceu-emenda.webp, ao
#            lado deste script
# As pastas bruto/ e trab/ ficam um nível acima deste script.
# uso: python3 <pasta deste script>/costura.py prepara | monta
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

AQUI = Path(__file__).resolve().parent
BRUTO = AQUI.parent / 'bruto'
TRAB = AQUI.parent / 'trab'
MEIA_FAIXA = 0.15   # metade da faixa trocada, em fração da largura
RAMPA = 0.06        # rampa de cada lado


def prepara():
    TRAB.mkdir(parents=True, exist_ok=True)
    img = np.asarray(Image.open(BRUTO / 'ceu.png').convert('RGB'))
    w = img.shape[1]
    Image.fromarray(np.roll(img, -(w // 2), axis=1)).save(TRAB / 'ceu-enrolado.png')
    print('ok', TRAB / 'ceu-enrolado.png')


def monta():
    t0 = np.asarray(Image.open(TRAB / 'ceu-enrolado.png').convert('RGB')).astype(np.float32)
    h, w, _ = t0.shape
    t1 = np.asarray(Image.open(BRUTO / 'ceu-costura.png').convert('RGB').resize((w, h), Image.LANCZOS)).astype(np.float32)
    # casa o tom do consertado com o original: a diferença de baixa frequência medida nas duas bordas da faixa,
    # interpolada através dela
    xl, xr = int(w * (0.5 - MEIA_FAIXA - RAMPA)), int(w * (0.5 + MEIA_FAIXA + RAMPA))
    d = cv2.GaussianBlur(t0 - t1, (0, 0), 28)
    dl = d[:, xl - 6:xl + 1].mean(axis=1)
    dr = d[:, xr - 1:xr + 6].mean(axis=1)
    tt = np.clip((np.arange(w) - xl) / max(1, xr - xl), 0, 1)
    corr = dl[:, None, :] * (1 - tt[None, :, None]) + dr[:, None, :] * tt[None, :, None]
    t1c = np.clip(t1 + corr, 0, 255)
    dist = np.abs(np.arange(w) / w - 0.5)
    peso = np.clip((MEIA_FAIXA + RAMPA - dist) / RAMPA, 0, 1)
    peso = peso * peso * (3 - 2 * peso)
    final = t0 * (1 - peso[None, :, None]) + t1c * peso[None, :, None]
    saida = AQUI / 'ceu-emenda.webp'
    Image.fromarray(np.clip(final + 0.5, 0, 255).astype(np.uint8)).save(saida, 'WEBP', quality=93, method=6)
    print('ok', saida, saida.stat().st_size // 1024, 'kB')


if __name__ == '__main__':
    {'prepara': prepara, 'monta': monta}[sys.argv[1] if len(sys.argv) > 1 else 'prepara']()
