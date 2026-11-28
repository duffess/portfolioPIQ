// Curvas e tempos da casa. Três durações (curta, média, longa), um escalonamento e um atraso de entrada; todo o
// movimento do site sai daqui, para tudo ter a mesma assinatura.
import gsap from 'gsap';
import { CustomEase } from 'gsap/CustomEase';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(CustomEase, ScrollTrigger, SplitText);

export const DUR = { s: 0.45, m: 0.85, l: 1.3 };
export const PASSO = 0.09; // escalonamento entre peças
export const ATRASO = 0.2; // atraso de entrada quando a peça aparece na tela
export const QUEBRA = 900; // abaixo disso, o layout do celular

export const desktop = () => innerWidth >= QUEBRA;
export const REDUZIDO = matchMedia('(prefers-reduced-motion: reduce)').matches;

CustomEase.create('a-io', '0.76,0,0.24,1'); // vai e volta (easeInOutQuart): troca de estado, janelas
CustomEase.create('a-out', '0.25,1,0.5,1'); // saída longa (easeOutQuart): tudo que entra
CustomEase.create('a-in', '0.5,0,0.75,0'); // entrada (easeInQuart): tudo que sai
CustomEase.create('a-ease', '0.25,0.1,0.25,1'); // a curva padrão do CSS: hover de texto
CustomEase.create('a-lateral', '0.37,0,0.63,1'); // movimento preso à rolagem (easeInOutSine)

export const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mistura = (a, b, t) => a + (b - a) * t;
export const senoide = (t) => 0.5 - Math.cos(Math.PI * limita(t)) / 2; // easeInOutSine, para o que anda com a rolagem

export { gsap, ScrollTrigger, SplitText };
