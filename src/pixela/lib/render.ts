import { Drawing } from './catalog';

const hexRgb = (h: string) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

/** Desenha a referência colorida (ou parcial: pintados coloridos, restante em cinza claro). */
export function drawRef(canvas: HTMLCanvasElement, d: Drawing, painted?: Uint8Array | null, dark = false) {
  canvas.width = d.width; canvas.height = d.height;
  const c = canvas.getContext('2d')!;
  const img = c.createImageData(d.width, d.height);
  const rgb: Record<number, number[]> = {};
  for (const k of Object.keys(d.palette)) rgb[+k] = hexRgb(d.palette[+k]);
  const dim = dark ? [58, 63, 84] : [222, 226, 236];
  for (let y = 0; y < d.height; y++) for (let x = 0; x < d.width; x++) {
    const i = y * d.width + x, v = d.grid[y][x];
    if (!v) continue;
    const col = painted && !painted[i] ? dim : rgb[v];
    img.data[i * 4] = col[0]; img.data[i * 4 + 1] = col[1]; img.data[i * 4 + 2] = col[2]; img.data[i * 4 + 3] = 255;
  }
  c.putImageData(img, 0, 0);
}

export async function shareImage(d: Drawing) {
  const s = Math.max(4, Math.floor(880 / Math.max(d.width, d.height)));
  const pad = 40, W = d.width * s + pad * 2, H = d.height * s + pad * 2 + 70;
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const c = cv.getContext('2d')!;
  const grad = c.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, '#1b1f33'); grad.addColorStop(1, '#2d2350');
  c.fillStyle = grad; c.fillRect(0, 0, W, H);
  const small = document.createElement('canvas');
  drawRef(small, d);
  c.fillStyle = '#ffffff12'; c.fillRect(pad - 10, pad - 10, d.width * s + 20, d.height * s + 20);
  c.imageSmoothingEnabled = false;
  c.drawImage(small, pad, pad, d.width * s, d.height * s);
  c.fillStyle = '#ffffff'; c.font = '700 30px "Space Grotesk", system-ui, sans-serif'; c.textAlign = 'center';
  c.fillText(d.name, W / 2, H - 42);
  c.fillStyle = '#9aa0c0'; c.font = '500 18px "Space Grotesk", system-ui, sans-serif';
  c.fillText('Pintado no Pixela', W / 2, H - 16);
  const blob: Blob | null = await new Promise((r) => cv.toBlob(r, 'image/png'));
  if (!blob) return;
  const file = new File([blob], `${d.id}.png`, { type: 'image/png' });
  const nav = navigator as any;
  if (nav.canShare && nav.canShare({ files: [file] })) {
    try { await nav.share({ files: [file], title: d.name }); return; } catch { /* cancelado */ }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = `${d.name}.png`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
