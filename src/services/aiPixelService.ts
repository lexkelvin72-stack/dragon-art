/**
 * AI Pixel Assistant Service - DragonArt / WyrmPIXEL
 * Algoritmos avançados de assistência inteligente para Pixel Art:
 * 1. Auto-Shading (Geração de Paleta de Sombra e Luz)
 * 2. Pixel Cleaner (Remoção de Jaggies e Pixels Duplicados)
 * 3. Dither Pattern Generator (Degradê Pixel Perfeito entre 2 cores)
 * 4. Color Harmonizer (Criação de Esquemas de Cores Complementares/Análogos)
 */

export interface ColorHarmony {
  base: string;
  highlight: string;
  shadow: string;
  deepShadow: string;
  rimLight: string;
}

// Converte HEX para RGB
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  let c = hex.replace('#', '');
  if (c.length === 3) {
    c = c.split('').map(x => x + x).join('');
  }
  const num = parseInt(c, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

// Converte RGB para HEX
export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (val: number) => Math.max(0, Math.min(255, Math.round(val)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map(x => x.toString(16).padStart(2, '0'))
      .join('')
  );
}

// Converte RGB para HSL
export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

// Converte HSL para RGB
export function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  h = (h % 360) / 360;
  s /= 100;
  l /= 100;

  if (s === 0) {
    const val = l * 255;
    return { r: val, g: val, b: val };
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };

  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return {
    r: hue2rgb(p, q, h + 1 / 3) * 255,
    g: hue2rgb(p, q, h) * 255,
    b: hue2rgb(p, q, h - 1 / 3) * 255
  };
}

/**
 * 1. AI Auto-Shading & Hue Shifting
 * Na Pixel Art profissional, sombras não são só mais escuras: elas sofrem "Hue Shifting"
 * (sombras tendem para azul/violeta frio, luzes tendem para amarelo/dourado quente).
 */
export function generateAutoShading(baseHex: string): ColorHarmony {
  const rgb = hexToRgb(baseHex);
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

  // Luz (aquecida em direção ao amarelo ~50-60deg)
  const lightHueShift = hsl.h < 50 ? hsl.h + 6 : hsl.h - 6;
  const lightRgb = hslToRgb(lightHueShift, Math.max(10, hsl.s * 0.9), Math.min(95, hsl.l + 18));
  
  // Luz Especular (Rim Light)
  const rimRgb = hslToRgb(lightHueShift, Math.max(5, hsl.s * 0.75), Math.min(98, hsl.l + 32));

  // Sombra (resfriada em direção ao azul/índigo ~230-260deg)
  const shadowHueShift = hsl.h > 240 ? hsl.h - 8 : hsl.h + 8;
  const shadowRgb = hslToRgb(shadowHueShift, Math.min(100, hsl.s * 1.15), Math.max(8, hsl.l - 18));

  // Sombra Profunda
  const deepShadowRgb = hslToRgb(shadowHueShift, Math.min(100, hsl.s * 1.25), Math.max(4, hsl.l - 32));

  return {
    base: baseHex,
    highlight: rgbToHex(lightRgb.r, lightRgb.g, lightRgb.b),
    shadow: rgbToHex(shadowRgb.r, shadowRgb.g, shadowRgb.b),
    deepShadow: rgbToHex(deepShadowRgb.r, deepShadowRgb.g, deepShadowRgb.b),
    rimLight: rgbToHex(rimRgb.r, rimRgb.g, rimRgb.b)
  };
}

/**
 * 2. AI Pixel Cleaner (Anti-Jaggies)
 * Remove pixels de "canto duplo" indesejados que quebram a estética da Pixel Art limpa.
 */
export function cleanPixelJaggies(layerData: string[], width: number, height: number): { cleanedData: string[]; removedCount: number } {
  const result = [...layerData];
  let removedCount = 0;

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      const current = result[idx];
      if (!current || current === 'transparent' || current === '') continue;

      // Vizinhos 4-direções
      const top = result[(y - 1) * width + x];
      const bottom = result[(y + 1) * width + x];
      const left = result[y * width + (x - 1)];
      const right = result[y * width + (x + 1)];

      // Detecção de L-shape redundante (jaggie de 90 graus isolado em traços contínuos)
      const topSame = top === current;
      const bottomSame = bottom === current;
      const leftSame = left === current;
      const rightSame = right === current;

      // Diagonal neighbors
      const topLeft = result[(y - 1) * width + (x - 1)] === current;
      const topRight = result[(y - 1) * width + (x + 1)] === current;
      const bottomLeft = result[(y + 1) * width + (x - 1)] === current;
      const bottomRight = result[(y + 1) * width + (x + 1)] === current;

      // Padrão de pixel isolado ou canto duplicado
      if (topSame && leftSame && !rightSame && !bottomSame && !bottomRight && (topRight || bottomLeft)) {
        // Pixel de escada desnecessário
        result[idx] = '';
        removedCount++;
      } else if (topSame && rightSame && !leftSame && !bottomSame && !bottomLeft && (topLeft || bottomRight)) {
        result[idx] = '';
        removedCount++;
      }
    }
  }

  return { cleanedData: result, removedCount };
}

/**
 * 3. AI Dither Matrix (Bayer 4x4)
 */
export const BAYER_4X4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5]
];

export function getDitherColor(colorA: string, colorB: string, x: number, y: number, blendFactor: number): string {
  const threshold = BAYER_4X4[y % 4][x % 4] / 16;
  return blendFactor >= threshold ? colorB : colorA;
}
