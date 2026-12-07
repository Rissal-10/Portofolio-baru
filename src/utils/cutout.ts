/**
 * Removes an exterior white studio/cutout background by flood-filling only from
 * the top, left, and right image borders (preserving interior white clothing such
 * as a white t-shirt at the bottom center). Also produces a matching B&W RGBA buffer.
 */
export function buildPortraitCutoutBuffers(
  srcRgba: Uint8ClampedArray,
  width: number,
  height: number
): { color: Uint8ClampedArray; bw: Uint8ClampedArray } {
  const n = width * height;
  const color = new Uint8ClampedArray(srcRgba);
  const bw = new Uint8ClampedArray(n * 4);
  const visited = new Uint8Array(n);
  const isBg = new Uint8Array(n);

  const isExteriorWhite = (idx: number): boolean => {
    const o = idx * 4;
    if (color[o + 3] < 20) return true;
    const r = color[o];
    const g = color[o + 1];
    const b = color[o + 2];
    const minC = Math.min(r, g, b);
    const maxC = Math.max(r, g, b);
    return minC >= 224 && maxC - minC <= 26;
  };

  // Fixed-capacity flat Int32Array queue for fast O(N) BFS flood-fill
  const queue = new Int32Array(n);
  let head = 0;
  let tail = 0;

  const pushIfWhite = (idx: number) => {
    if (visited[idx]) return;
    visited[idx] = 1;
    if (isExteriorWhite(idx)) {
      isBg[idx] = 1;
      queue[tail++] = idx;
    }
  };

  // Seed ONLY top edge, left edge, and right edge (skip bottom center so a white shirt is never invaded)
  for (let x = 0; x < width; x++) {
    pushIfWhite(x);
  }
  for (let y = 1; y < height; y++) {
    pushIfWhite(y * width);
    pushIfWhite(y * width + (width - 1));
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;

    if (x > 0) pushIfWhite(idx - 1);
    if (x + 1 < width) pushIfWhite(idx + 1);
    if (y > 0) pushIfWhite(idx - width);
    if (y + 1 < height) pushIfWhite(idx + width);
  }

  // Zero alpha on exterior background and softly feather adjacent bright fringe pixels
  for (let i = 0; i < n; i++) {
    const o = i * 4;
    if (isBg[i]) {
      color[o + 3] = 0;
    } else {
      const x = i % width;
      const y = (i - x) / width;
      const nearBg =
        (x > 0 && isBg[i - 1]) ||
        (x + 1 < width && isBg[i + 1]) ||
        (y > 0 && isBg[i - width]) ||
        (y + 1 < height && isBg[i + width]);
      if (nearBg) {
        const r = color[o];
        const g = color[o + 1];
        const b = color[o + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        const sat = Math.max(r, g, b) - Math.min(r, g, b);
        if (lum > 165 && sat < 34) {
          const factor = Math.max(0, Math.min(1, (240 - lum) / 75));
          color[o + 3] = Math.round(color[o + 3] * factor);
        }
      }
    }

    // Build B&W counterpart with gentle studio contrast matching the original monochrome look
    const lum = 0.299 * color[o] + 0.587 * color[o + 1] + 0.114 * color[o + 2];
    const contrasted = Math.max(0, Math.min(255, Math.round((lum - 128) * 1.08 + 128)));
    bw[o] = contrasted;
    bw[o + 1] = contrasted;
    bw[o + 2] = contrasted;
    bw[o + 3] = color[o + 3];
  }

  return { color, bw };
}
