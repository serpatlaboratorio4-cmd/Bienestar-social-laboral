import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CHARACTER_SHEET_URL, MEDICA_TUTORIAL_URL } from '../types';
import type { CharacterPoseId } from '../data/modulesRegistry';

interface CropBox {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

// Pixel-verified coordinates from Hoja_de_personaje__cient_fica_en_acci_n_25de9fa1.png (1312x1199)
// Each pose box cleanly stops above its blue bottom pill label so zero labels appear inside sprites.
const COL_X: Array<[number, number]> = [
  [8, 186],
  [196, 374],
  [384, 562],
  [572, 750],
  [760, 938],
  [948, 1126],
  [1136, 1302],
];

const ROW_Y: Array<[number, number]> = [
  [468, 686],
  [726, 922],
  [958, 1140],
];

const POSE_COORDS: Record<CharacterPoseId, CropBox> = {
  rostro: { sx: 6, sy: 10, sw: 240, sh: 408 },
  saludo: { sx: COL_X[0][0], sy: ROW_Y[0][0], sw: COL_X[0][1] - COL_X[0][0], sh: ROW_Y[0][1] - ROW_Y[0][0] },
  guino: { sx: COL_X[1][0], sy: ROW_Y[0][0], sw: COL_X[1][1] - COL_X[1][0], sh: ROW_Y[0][1] - ROW_Y[0][0] },
  tubos: { sx: COL_X[2][0], sy: ROW_Y[0][0], sw: COL_X[2][1] - COL_X[2][0], sh: ROW_Y[0][1] - ROW_Y[0][0] },
  microscopio: { sx: COL_X[3][0], sy: ROW_Y[0][0], sw: COL_X[3][1] - COL_X[3][0], sh: ROW_Y[0][1] - ROW_Y[0][0] },
  muestras: { sx: COL_X[4][0], sy: ROW_Y[0][0], sw: COL_X[4][1] - COL_X[4][0], sh: ROW_Y[0][1] - ROW_Y[0][0] },
  escribiendo: { sx: COL_X[5][0], sy: ROW_Y[0][0], sw: COL_X[5][1] - COL_X[5][0], sh: ROW_Y[0][1] - ROW_Y[0][0] },
  caminando: { sx: COL_X[6][0], sy: ROW_Y[0][0], sw: COL_X[6][1] - COL_X[6][0], sh: ROW_Y[0][1] - ROW_Y[0][0] },
  izquierda: { sx: COL_X[0][0], sy: ROW_Y[1][0], sw: COL_X[0][1] - COL_X[0][0], sh: ROW_Y[1][1] - ROW_Y[1][0] },
  derecha: { sx: COL_X[1][0], sy: ROW_Y[1][0], sw: COL_X[1][1] - COL_X[1][0], sh: ROW_Y[1][1] - ROW_Y[1][0] },
  explicando: { sx: COL_X[2][0], sy: ROW_Y[1][0], sw: COL_X[2][1] - COL_X[2][0], sh: ROW_Y[1][1] - ROW_Y[1][0] },
  levantando: { sx: COL_X[3][0], sy: ROW_Y[1][0], sw: COL_X[3][1] - COL_X[3][0], sh: ROW_Y[1][1] - ROW_Y[1][0] },
  cabeza: { sx: COL_X[4][0], sy: ROW_Y[1][0], sw: COL_X[4][1] - COL_X[4][0], sh: ROW_Y[1][1] - ROW_Y[1][0] },
  concentracion: { sx: COL_X[5][0], sy: ROW_Y[1][0], sw: COL_X[5][1] - COL_X[5][0], sh: ROW_Y[1][1] - ROW_Y[1][0] },
  aprobacion: { sx: COL_X[6][0], sy: ROW_Y[1][0], sw: COL_X[6][1] - COL_X[6][0], sh: ROW_Y[1][1] - ROW_Y[1][0] },
  mostrando: { sx: COL_X[0][0], sy: ROW_Y[2][0], sw: COL_X[0][1] - COL_X[0][0], sh: ROW_Y[2][1] - ROW_Y[2][0] },
  educativa: { sx: COL_X[1][0], sy: ROW_Y[2][0], sw: COL_X[1][1] - COL_X[1][0], sh: ROW_Y[2][1] - ROW_Y[2][0] },
  enfoque: { sx: COL_X[2][0], sy: ROW_Y[2][0], sw: COL_X[2][1] - COL_X[2][0], sh: ROW_Y[2][1] - ROW_Y[2][0] },
  sorprendida: { sx: COL_X[3][0], sy: ROW_Y[2][0], sw: COL_X[3][1] - COL_X[3][0], sh: ROW_Y[2][1] - ROW_Y[2][0] },
  motivada: { sx: COL_X[4][0], sy: ROW_Y[2][0], sw: COL_X[4][1] - COL_X[4][0], sh: ROW_Y[2][1] - ROW_Y[2][0] },
  relajada: { sx: COL_X[5][0], sy: ROW_Y[2][0], sw: COL_X[5][1] - COL_X[5][0], sh: ROW_Y[2][1] - ROW_Y[2][0] },
  despedida: { sx: COL_X[6][0], sy: ROW_Y[2][0], sw: COL_X[6][1] - COL_X[6][0], sh: ROW_Y[2][1] - ROW_Y[2][0] },
};

const spriteCache = new Map<CharacterPoseId, string>();
let sheetPromise: Promise<HTMLImageElement> | null = null;

function loadCharacterSheet(): Promise<HTMLImageElement> {
  if (!sheetPromise) {
    sheetPromise = new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = (err) => reject(err);
      img.src = CHARACTER_SHEET_URL;
    });
  }
  return sheetPromise;
}

function isNeutralLightBg(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const sat = max - min;
  // Checkerboard / white border pixels are very bright and low-saturation
  return min > 218 && sat < 24;
}

function extractTransparentPose(img: HTMLImageElement, pose: CharacterPoseId): string {
  const cached = spriteCache.get(pose);
  if (cached) return cached;

  const box = POSE_COORDS[pose];
  const canvas = document.createElement('canvas');
  canvas.width = box.sw;
  canvas.height = box.sh;
  const ctx = canvas.getContext('2d');
  if (!ctx) return CHARACTER_SHEET_URL;

  ctx.drawImage(img, box.sx, box.sy, box.sw, box.sh, 0, 0, box.sw, box.sh);
  const imageData = ctx.getImageData(0, 0, box.sw, box.sh);
  const data = imageData.data;
  const w = box.sw;
  const h = box.sh;

  // Edge-connected flood fill to remove outer checkerboard/white background without touching interior white lab coat
  const visited = new Uint8Array(w * h);
  const queue = new Int32Array(w * h);
  let head = 0;
  let tail = 0;

  const enqueue = (x: number, y: number) => {
    const idx = y * w + x;
    if (visited[idx]) return;
    const p = idx * 4;
    if (isNeutralLightBg(data[p], data[p + 1], data[p + 2])) {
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
  const url = canvas.toDataURL('image/png');
  spriteCache.set(pose, url);
  return url;
}

interface CharacterAnimatorProps {
  poseSequence: CharacterPoseId[];
  isSpeaking?: boolean;
  size?: 'sm' | 'md' | 'lg';
  caption?: string;
  useMedicaAvatar?: boolean;
}

export function CharacterAnimator({
  poseSequence,
  isSpeaking = false,
  size = 'lg',
  caption,
  useMedicaAvatar = false,
}: CharacterAnimatorProps) {
  const [poseUrls, setPoseUrls] = useState<Record<string, string>>({});
  const [frameIndex, setFrameIndex] = useState(0);

  const sequenceKey = useMemo(() => poseSequence.join(','), [poseSequence]);

  useEffect(() => {
    setFrameIndex(0);
  }, [sequenceKey]);

  useEffect(() => {
    let active = true;
    loadCharacterSheet()
      .then((img) => {
        if (!active) return;
        const map: Record<string, string> = {};
        for (const pose of poseSequence) {
          map[pose] = extractTransparentPose(img, pose);
        }
        setPoseUrls(map);
      })
      .catch(() => {
        // Fallback handled gracefully
      });
    return () => {
      active = false;
    };
  }, [sequenceKey, poseSequence]);

  useEffect(() => {
    if (poseSequence.length <= 1) return;
    const intervalMs = isSpeaking ? 1900 : 3200;
    const timer = setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % poseSequence.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [poseSequence, isSpeaking]);

  const currentPose = poseSequence[frameIndex % poseSequence.length] || 'saludo';
  const currentUrl = useMedicaAvatar ? MEDICA_TUTORIAL_URL : poseUrls[currentPose];

  const sizeClass =
    size === 'sm'
      ? 'w-24 h-28'
      : size === 'md'
        ? 'w-36 h-44'
        : 'w-48 h-56 sm:w-56 sm:h-64';

  return (
    <div className="relative flex flex-col items-center justify-center select-none">
      {/* Subtle studio floor shadow */}
      <div className="relative flex items-center justify-center">
        <motion.div
          animate={
            isSpeaking
              ? {
                  y: [0, -5, 0, -3, 0],
                  rotate: [0, -1.2, 1.2, -0.6, 0],
                  scaleY: [1, 1.015, 1, 1.01, 1],
                }
              : {
                  y: [0, -3, 0],
                  scaleY: [1, 1.008, 1],
                }
          }
          transition={{
            duration: isSpeaking ? 2.2 : 3.6,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className={`${sizeClass} relative flex items-center justify-center`}
        >
          <AnimatePresence mode="wait">
            {currentUrl ? (
              <motion.img
                key={useMedicaAvatar ? 'medica-avatar' : currentPose}
                src={currentUrl}
                alt={`Guía virtual de SerPAT en pose ${currentPose}`}
                referrerPolicy="no-referrer"
                initial={{ opacity: 0.4, scale: 0.96, y: 4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0.3, scale: 0.97, y: -3 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="w-full h-full object-contain drop-shadow-sm"
              />
            ) : (
              <motion.img
                key="medica-fallback"
                src={MEDICA_TUTORIAL_URL}
                alt="Médica profesional de SerPAT guiando la plataforma"
                referrerPolicy="no-referrer"
                initial={{ opacity: 0.5, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.25, ease: 'easeOut' }}
                className="w-full h-full object-contain drop-shadow-sm"
              />
            )}
          </AnimatePresence>
        </motion.div>

        {/* Ground ellipse shadow */}
        <motion.div
          animate={{ scaleX: isSpeaking ? [1, 0.92, 1] : [1, 0.96, 1] }}
          transition={{ duration: isSpeaking ? 2.2 : 3.6, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -bottom-1 w-28 h-3 rounded-full bg-[#0B436E]/10 blur-[2px]"
        />
      </div>

      {/* Audio-synced voice waveform indicator only when actively speaking */}
      {isSpeaking && (
        <div className="mt-3 flex items-center gap-1 h-4" aria-label="Narración activa">
          {[0, 1, 2, 3, 4].map((bar) => (
            <motion.span
              key={bar}
              animate={{ scaleY: [0.35, 1, 0.45, 0.9, 0.35] }}
              transition={{
                duration: 0.85,
                repeat: Infinity,
                delay: bar * 0.12,
                ease: 'easeInOut',
              }}
              className="w-1 h-4 rounded-full bg-[#0B436E] origin-center"
            />
          ))}
        </div>
      )}

      {caption && (
        <p className="mt-2 text-xs font-medium text-[#52677A] text-center">
          {caption}
        </p>
      )}
    </div>
  );
}
