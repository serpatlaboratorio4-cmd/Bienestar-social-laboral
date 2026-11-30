import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  MANUAL_ALCANCE_SHEET_URL,
  MANUAL_COVER_SHEET_URL,
  MANUAL_DEFINICIONES_SHEET_URL,
  MANUAL_NORMOGRAMA_SHEET_URL,
  MANUAL_OBJETIVOS_SHEET_URL,
  MANUAL_RESPONSABLES_SHEET_URL,
  MEDICA_TUTORIAL_URL,
} from '../types';

export type ManualArtworkId =
  | 'coverTeam'
  | 'isabella'
  | 'angie'
  | 'investigadora'
  | 'juliana'
  | 'responsablesMale'
  | 'responsablesFemale';

interface CropSpec {
  src: string;
  sx: number;
  sy: number;
  sw: number;
  sh: number;
  // Horizontal slices [xStartPct, xEndPct] and vertical face band [yStartPct, yEndPct] for eye blink detection
  faceZones: Array<{
    xMin: number;
    xMax: number;
    yMin: number;
    yMax: number;
  }>;
  completeBottomFade?: boolean;
  completeLeftFade?: boolean;
  skyBlueBg?: boolean;
}

// Coordinates calibrated on the 1080x2400 Google Sheets screenshots (excluding top bars, row numbers, and selection frames)
const ARTWORK_SPECS: Record<ManualArtworkId, CropSpec> = {
  coverTeam: {
    src: MANUAL_COVER_SHEET_URL,
    sx: 58,
    sy: 880,
    sw: 966,
    sh: 794,
    faceZones: [
      { xMin: 0.14, xMax: 0.32, yMin: 0.18, yMax: 0.42 }, // Angie Ávila
      { xMin: 0.33, xMax: 0.49, yMin: 0.04, yMax: 0.28 }, // Alejandro Cardozo
      { xMin: 0.49, xMax: 0.66, yMin: 0.18, yMax: 0.42 }, // Isabella Olivares
      { xMin: 0.65, xMax: 0.87, yMin: 0.10, yMax: 0.36 }, // Juliana Páez
    ],
  },
  isabella: {
    src: MANUAL_OBJETIVOS_SHEET_URL,
    sx: 492,
    sy: 295,
    sw: 382,
    sh: 806,
    faceZones: [{ xMin: 0.22, xMax: 0.72, yMin: 0.08, yMax: 0.32 }],
    completeBottomFade: true,
  },
  angie: {
    src: MANUAL_ALCANCE_SHEET_URL,
    sx: 204,
    sy: 318,
    sw: 234,
    sh: 778,
    faceZones: [{ xMin: 0.24, xMax: 0.76, yMin: 0.05, yMax: 0.24 }],
  },
  investigadora: {
    src: MANUAL_DEFINICIONES_SHEET_URL,
    sx: 27,
    sy: 556,
    sw: 304,
    sh: 968,
    faceZones: [{ xMin: 0.05, xMax: 0.62, yMin: 0.12, yMax: 0.34 }],
    completeBottomFade: true,
    completeLeftFade: true,
  },
  juliana: {
    src: MANUAL_NORMOGRAMA_SHEET_URL,
    sx: 280,
    sy: 1486,
    sw: 420,
    sh: 790,
    faceZones: [{ xMin: 0.24, xMax: 0.74, yMin: 0.06, yMax: 0.34 }],
    completeBottomFade: true,
  },
  responsablesMale: {
    src: MANUAL_RESPONSABLES_SHEET_URL,
    sx: 48,
    sy: 605,
    sw: 325,
    sh: 550,
    faceZones: [{ xMin: 0.2, xMax: 0.65, yMin: 0.04, yMax: 0.28 }],
    skyBlueBg: true,
  },
  responsablesFemale: {
    src: MANUAL_RESPONSABLES_SHEET_URL,
    sx: 782,
    sy: 632,
    sw: 280,
    sh: 540,
    faceZones: [{ xMin: 0.24, xMax: 0.72, yMin: 0.04, yMax: 0.28 }],
    skyBlueBg: true,
  },
};

const processedCache = new Map<
  ManualArtworkId,
  { openUrl: string; closedUrl: string }
>();

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function isSheetBackground(r: number, g: number, b: number, skyBlueBg?: boolean): boolean {
  if (skyBlueBg) {
    // Strip the medium sky-blue sheet fill rgb(111,168,221) around Responsables characters
    return (
      Math.abs(r - 111) <= 44 &&
      Math.abs(g - 168) <= 44 &&
      Math.abs(b - 221) <= 44 &&
      b >= g &&
      g > r + 15
    );
  }
  // White (#FFFFFF) OR Google Sheets soft ice-blue (#D7E2EE..#E5EEF7)
  const isWhite = r > 236 && g > 236 && b > 236;
  const isIceBlue = r >= 198 && r <= 238 && g >= 212 && g <= 245 && b >= 224 && b <= 252 && b >= r;
  return isWhite || isIceBlue;
}

interface EyeBox {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  skinR: number;
  skinG: number;
  skinB: number;
}

function detectEyesInZone(
  data: Uint8ClampedArray,
  w: number,
  h: number,
  zone: { xMin: number; xMax: number; yMin: number; yMax: number }
): EyeBox[] {
  const x0 = Math.max(0, Math.floor(w * zone.xMin));
  const x1 = Math.min(w - 1, Math.floor(w * zone.xMax));
  const y0 = Math.max(0, Math.floor(h * zone.yMin));
  const y1 = Math.min(h - 1, Math.floor(h * zone.yMax));

  // Locate skin region first to constrain search inside face
  let skinMinX = x1;
  let skinMaxX = x0;
  let skinMinY = y1;
  let skinMaxY = y0;
  let skinSamples = 0;

  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const i = (y * w + x) * 4;
      if (data[i + 3] < 200) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      // Warm skin range
      if (r > 170 && g > 110 && b > 75 && r > g + 10 && g > b) {
        skinSamples++;
        if (x < skinMinX) skinMinX = x;
        if (x > skinMaxX) skinMaxX = x;
        if (y < skinMinY) skinMinY = y;
        if (y > skinMaxY) skinMaxY = y;
      }
    }
  }

  if (skinSamples < 120 || skinMaxX - skinMinX < 18 || skinMaxY - skinMinY < 18) {
    return [];
  }

  const faceW = skinMaxX - skinMinX;
  const faceH = skinMaxY - skinMinY;
  // Eyes sit cleanly in the middle band of the detected skin face
  const eyeBandTop = Math.floor(skinMinY + faceH * 0.24);
  const eyeBandBottom = Math.floor(skinMinY + faceH * 0.56);
  const eyeBandLeft = Math.floor(skinMinX + faceW * 0.08);
  const eyeBandRight = Math.floor(skinMaxX - faceW * 0.08);

  // Connected-component clustering of dark iris/lash pixels inside eyeBand
  const visited = new Uint8Array(w * h);
  const clusters: Array<{
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
    count: number;
    sumX: number;
    sumY: number;
  }> = [];

  for (let y = eyeBandTop; y <= eyeBandBottom; y++) {
    for (let x = eyeBandLeft; x <= eyeBandRight; x++) {
      const idx = y * w + x;
      if (visited[idx]) continue;
      const i = idx * 4;
      if (data[i + 3] < 200) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const isDarkEye = r < 82 && g < 68 && b < 64;
      if (!isDarkEye) continue;

      const stack = [idx];
      visited[idx] = 1;
      let minX = x,
        maxX = x,
        minY = y,
        maxY = y,
        count = 0,
        sumX = 0,
        sumY = 0;

      while (stack.length > 0) {
        const cur = stack.pop()!;
        const cx = cur % w;
        const cy = (cur - cx) / w;
        count++;
        sumX += cx;
        sumY += cy;
        if (cx < minX) minX = cx;
        if (cx > maxX) maxX = cx;
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;

        const neighbors = [
          cx > eyeBandLeft ? cur - 1 : -1,
          cx < eyeBandRight ? cur + 1 : -1,
          cy > eyeBandTop ? cur - w : -1,
          cy < eyeBandBottom ? cur + w : -1,
        ];
        for (const n of neighbors) {
          if (n < 0 || visited[n]) continue;
          const ni = n * 4;
          if (data[ni + 3] >= 200 && data[ni] < 85 && data[ni + 1] < 72 && data[ni + 2] < 68) {
            visited[n] = 1;
            stack.push(n);
          }
        }
      }

      const bw = maxX - minX + 1;
      const bh = maxY - minY + 1;
      if (count >= 14 && bw >= 4 && bh >= 4 && bw <= faceW * 0.34 && bh <= faceH * 0.28) {
        clusters.push({ minX, maxX, minY, maxY, count, sumX, sumY });
      }
    }
  }

  if (clusters.length < 2) return [];

  // Pick the best horizontal pair of eye clusters aligned on Y and spaced properly
  clusters.sort((a, b) => b.count - a.count);
  const topCandidates = clusters.slice(0, 6);
  let bestPair: [typeof clusters[0], typeof clusters[0]] | null = null;
  let bestScore = -Infinity;

  for (let a = 0; a < topCandidates.length; a++) {
    for (let b = a + 1; b < topCandidates.length; b++) {
      const ca = topCandidates[a];
      const cb = topCandidates[b];
      const cax = ca.sumX / ca.count;
      const cbx = cb.sumX / cb.count;
      const cay = ca.sumY / ca.count;
      const cby = cb.sumY / cb.count;
      const dx = Math.abs(cax - cbx);
      const dy = Math.abs(cay - cby);
      if (dx >= faceW * 0.22 && dx <= faceW * 0.65 && dy <= faceH * 0.14) {
        const score = ca.count + cb.count - dy * 8;
        if (score > bestScore) {
          bestScore = score;
          bestPair = [ca, cb];
        }
      }
    }
  }

  if (!bestPair) return [];

  return bestPair.map((c) => {
    const cx = c.sumX / c.count;
    const cy = c.sumY / c.count;
    const rx = Math.max(5, (c.maxX - c.minX) * 0.65 + 2);
    const ry = Math.max(4, (c.maxY - c.minY) * 0.68 + 2);

    // Sample warm skin pixel right below or beside the eye (safe cheek/under-brow skin)
    const sampleY = Math.min(h - 1, Math.round(c.maxY + 4));
    const sampleX = Math.round(cx);
    let skinR = 232,
      skinG = 186,
      skinB = 152;
    const si = (sampleY * w + sampleX) * 4;
    if (
      data[si + 3] >= 200 &&
      data[si] > 165 &&
      data[si + 1] > 105 &&
      data[si] > data[si + 1]
    ) {
      skinR = data[si];
      skinG = data[si + 1];
      skinB = data[si + 2];
    }
    return { cx, cy, rx, ry, skinR, skinG, skinB };
  });
}

async function buildArtworkFrames(
  id: ManualArtworkId
): Promise<{ openUrl: string; closedUrl: string }> {
  const existing = processedCache.get(id);
  if (existing) return existing;

  const spec = ARTWORK_SPECS[id];
  const img = await loadImage(spec.src);

  const canvas = document.createElement('canvas');
  canvas.width = spec.sw;
  canvas.height = spec.sh;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { openUrl: spec.src, closedUrl: spec.src };

  ctx.drawImage(img, spec.sx, spec.sy, spec.sw, spec.sh, 0, 0, spec.sw, spec.sh);
  const imageData = ctx.getImageData(0, 0, spec.sw, spec.sh);
  const data = imageData.data;
  const w = spec.sw;
  const h = spec.sh;

  // Edge flood-fill to strip surrounding white or light-blue Google Sheets background
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const enqueue = (x: number, y: number) => {
    const idx = y * w + x;
    if (visited[idx]) return;
    const p = idx * 4;
    if (isSheetBackground(data[p], data[p + 1], data[p + 2], spec.skyBlueBg)) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  for (let x = 0; x < w; x++) {
    enqueue(x, 0);
    enqueue(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    enqueue(0, y);
    enqueue(w - 1, y);
  }

  while (head < tail) {
    const idx = queue[head++];
    data[idx * 4 + 3] = 0;
    const x = idx % w;
    const y = (idx - x) / w;
    if (x > 0) enqueue(x - 1, y);
    if (x < w - 1) enqueue(x + 1, y);
    if (y > 0) enqueue(x, y - 1);
    if (y < h - 1) enqueue(x, y + 1);
  }

  ctx.putImageData(imageData, 0, 0);
  const openUrl = canvas.toDataURL('image/png');

  // Generate closed-eye blinking frame using detected eye clusters & sampled skin tones
  const closedCanvas = document.createElement('canvas');
  closedCanvas.width = w;
  closedCanvas.height = h;
  const cCtx = closedCanvas.getContext('2d');
  if (!cCtx) {
    const res = { openUrl, closedUrl: openUrl };
    processedCache.set(id, res);
    return res;
  }
  cCtx.drawImage(canvas, 0, 0);

  for (const zone of spec.faceZones) {
    const eyes = detectEyesInZone(data, w, h, zone);
    for (const eye of eyes) {
      cCtx.save();
      cCtx.fillStyle = `rgb(${eye.skinR}, ${eye.skinG}, ${eye.skinB})`;
      cCtx.beginPath();
      cCtx.ellipse(eye.cx, eye.cy, eye.rx + 1.5, eye.ry + 1.5, 0, 0, Math.PI * 2);
      cCtx.fill();

      // Natural closed eyelash curve
      cCtx.strokeStyle = '#2B1B15';
      cCtx.lineWidth = Math.max(1.8, eye.rx * 0.2);
      cCtx.lineCap = 'round';
      cCtx.beginPath();
      cCtx.moveTo(eye.cx - eye.rx * 0.85, eye.cy + eye.ry * 0.1);
      cCtx.quadraticCurveTo(
        eye.cx,
        eye.cy + eye.ry * 0.55,
        eye.cx + eye.rx * 0.85,
        eye.cy + eye.ry * 0.08
      );
      cCtx.stroke();
      cCtx.restore();
    }
  }

  const closedUrl = closedCanvas.toDataURL('image/png');
  const result = { openUrl, closedUrl };
  processedCache.set(id, result);
  return result;
}

interface ManualCharacterCanvasProps {
  artworkId: ManualArtworkId;
  alt: string;
  className?: string;
}

export function ManualCharacterCanvas({
  artworkId,
  alt,
  className = '',
}: ManualCharacterCanvasProps) {
  const [frames, setFrames] = useState<{ openUrl: string; closedUrl: string } | null>(
    null
  );
  const [isBlinking, setIsBlinking] = useState(false);
  const spec = useMemo(() => ARTWORK_SPECS[artworkId], [artworkId]);

  useEffect(() => {
    let active = true;
    buildArtworkFrames(artworkId)
      .then((res) => {
        if (active) setFrames(res);
      })
      .catch(() => {
        if (active) {
          setFrames({ openUrl: spec.src, closedUrl: spec.src });
        }
      });
    return () => {
      active = false;
    };
  }, [artworkId, spec.src]);

  // Natural rhythmic blinking loop with occasional double-blink
  useEffect(() => {
    if (!frames) return;
    let timeoutId: number;
    let mounted = true;

    const scheduleBlink = () => {
      const delay = 2600 + Math.random() * 2200;
      timeoutId = window.setTimeout(() => {
        if (!mounted) return;
        setIsBlinking(true);
        window.setTimeout(() => {
          if (!mounted) return;
          setIsBlinking(false);
          // 25% chance of natural double-blink
          if (Math.random() < 0.25) {
            window.setTimeout(() => {
              if (!mounted) return;
              setIsBlinking(true);
              window.setTimeout(() => {
                if (mounted) setIsBlinking(false);
              }, 125);
            }, 140);
          }
        }, 145);
        scheduleBlink();
      }, delay);
    };

    scheduleBlink();
    return () => {
      mounted = false;
      window.clearTimeout(timeoutId);
    };
  }, [frames]);

  const maskStyle = useMemo(() => {
    if (spec.completeBottomFade && spec.completeLeftFade) {
      return {
        maskImage:
          'linear-gradient(to top, transparent 0%, black 14%, black 100%), linear-gradient(to right, transparent 0%, black 10%, black 100%)',
        maskComposite: 'intersect' as const,
        WebkitMaskImage:
          'linear-gradient(to top, transparent 0%, black 14%, black 100%)',
      };
    }
    if (spec.completeBottomFade) {
      return {
        maskImage: 'linear-gradient(to top, transparent 0%, black 12%, black 100%)',
        WebkitMaskImage:
          'linear-gradient(to top, transparent 0%, black 12%, black 100%)',
      };
    }
    return undefined;
  }, [spec]);

  if (!frames) {
    return (
      <div className={`relative flex items-end justify-center select-none ${className}`}>
        <img
          src={MEDICA_TUTORIAL_URL}
          alt={alt}
          referrerPolicy="no-referrer"
          className="max-h-full w-auto object-contain drop-shadow-sm"
        />
      </div>
    );
  }

  return (
    <motion.div
      animate={{
        y: [0, -4, 0],
        rotate: [0, 0.7, -0.5, 0],
        scaleY: [1, 1.01, 1],
      }}
      transition={{
        duration: artworkId === 'coverTeam' ? 4.4 : 3.6,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      whileHover={{ scale: 1.02 }}
      className={`relative flex items-end justify-center select-none ${className}`}
      style={maskStyle}
    >
      <img
        src={isBlinking ? frames.closedUrl : frames.openUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        className="max-h-full w-auto object-contain drop-shadow-sm"
      />
    </motion.div>
  );
}
