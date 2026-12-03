import { Pix } from '../pix';

export const clearBelow = (g: Pix, y: number) => {
  for (let j = Math.round(y * g.u); j < g.h; j++) for (let i = 0; i < g.w; i++) g.d[j * g.w + i] = null;
};
export const clearAbove = (g: Pix, y: number) => {
  for (let j = 0; j < Math.round(y * g.u); j++) for (let i = 0; i < g.w; i++) g.d[j * g.w + i] = null;
};
export const hole = (g: Pix, cx: number, cy: number, rx: number, ry: number) => {
  const u = g.u;
  for (let y = 0; y < g.h; y++)
    for (let x = 0; x < g.w; x++) {
      const dx = (x + 0.5) / u - cx, dy = (y + 0.5) / u - cy;
      if ((dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) <= 1) g.d[y * g.w + x] = null;
    }
};
