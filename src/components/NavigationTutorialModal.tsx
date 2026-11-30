import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { CharacterAnimator } from './CharacterAnimator';
import { MODULES_REGISTRY, type ModuleRegistryItem } from '../data/modulesRegistry';
import { MEDICA_TUTORIAL_URL, SERPAT_LOGO_URL, type SectionId } from '../types';
import { speakLatinFemaleFallback } from '../utils/latinFemaleVoice';

interface NavigationTutorialModalProps {
  isOpen: boolean;
  initialModuleIndex?: number;
  onClose: () => void;
  onNavigateToModule: (sectionId: SectionId) => void;
}

function ModuleMiniPreview({ mod }: { mod: ModuleRegistryItem }) {
  return (
    <div className="rounded-2xl border border-[#DCE7F0] bg-[#F8FAFC] p-4 sm:p-5 space-y-4">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#DCE7F0]">
        <div>
          <p className="text-[11px] font-semibold text-[#8C6D46]">
            {mod.moduleCode} · {mod.tutorial.durationLabel}
          </p>
          <h4 className="font-display text-sm sm:text-base font-bold text-[#0F2740]">
            {mod.tutorial.previewTitle}
          </h4>
        </div>
        <span className="font-mono text-[11px] text-[#0B436E] font-semibold">
          Panel Breve
        </span>
      </div>

      {/* Contextual visual mini-layout illustrating the module */}
      {mod.sectionId === 'inicio' && (
        <div className="grid grid-cols-12 gap-2.5 bg-white border border-[#DCE7F0] rounded-xl p-3">
          <div className="col-span-4 space-y-1.5 border-r border-[#EEF4F9] pr-2">
            <div className="h-2.5 w-14 rounded bg-[#0B436E]" />
            <div className="h-2 w-12 rounded bg-[#D8C3A5]" />
            <div className="h-2 w-16 rounded bg-[#EEF4F9]" />
            <div className="h-2 w-14 rounded bg-[#EEF4F9]" />
          </div>
          <div className="col-span-8 space-y-2">
            <div className="grid grid-cols-2 gap-1.5">
              <div className="h-9 rounded-lg bg-[#EEF4F9] border border-[#DCE7F0] p-1.5">
                <div className="h-1.5 w-10 rounded bg-[#0B436E]" />
                <div className="mt-1.5 h-2 w-6 rounded bg-[#8C6D46]" />
              </div>
              <div className="h-9 rounded-lg bg-[#FAF6F0] border border-[#E5D7C3] p-1.5">
                <div className="h-1.5 w-10 rounded bg-[#0B436E]" />
                <div className="mt-1.5 h-2 w-6 rounded bg-[#0B436E]" />
              </div>
            </div>
            <div className="h-5 rounded-lg bg-[#0B436E]/10 flex items-center px-2 text-[10px] font-semibold text-[#0B436E]">
              Barra inferior móvil · Menú lateral escritorio
            </div>
          </div>
        </div>
      )}

      {mod.sectionId === 'presentacion' && (
        <div className="bg-white border border-[#DCE7F0] rounded-xl p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div className="space-y-1 flex-1">
              <div className="h-2 w-16 rounded bg-[#8C6D46]" />
              <div className="h-3 w-4/5 rounded bg-[#0F2740]" />
              <div className="h-2 w-3/5 rounded bg-[#52677A]/30" />
            </div>
            <div className="w-16 h-11 rounded-lg bg-white border border-[#DCE7F0] p-1 flex items-center justify-center shrink-0">
              <img
                src={SERPAT_LOGO_URL}
                alt="SerPAT"
                className="max-h-full w-auto object-contain"
              />
            </div>
          </div>
          <div className="grid grid-cols-4 gap-1.5 pt-2 border-t border-[#EEF4F9]">
            {['Registro', 'Incentivos', 'Correos', '6 Áreas'].map((lbl) => (
              <div
                key={lbl}
                className="rounded-lg bg-[#F6F9FC] p-1.5 text-center text-[10px] font-semibold text-[#0B436E]"
              >
                {lbl}
              </div>
            ))}
          </div>
        </div>
      )}

      {mod.sectionId === 'manual' && (
        <div className="bg-white border border-[#DCE7F0] rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-mono text-[#52677A]">
            <span>MD-PP-01 · VER 01</span>
            <span className="font-semibold text-[#8C6D46]">14 Definiciones</span>
          </div>
          <div className="grid grid-cols-4 gap-1 text-[10px] text-center font-semibold">
            <span className="bg-[#0B436E] text-white rounded py-1">Intro</span>
            <span className="bg-[#EEF4F9] text-[#0B436E] rounded py-1">Objetivos</span>
            <span className="bg-[#EEF4F9] text-[#0B436E] rounded py-1">Alcance</span>
            <span className="bg-[#FAF6F0] text-[#8C6D46] rounded py-1">Glosario</span>
          </div>
        </div>
      )}

      {mod.sectionId === 'registro' && (
        <div className="bg-white border border-[#DCE7F0] rounded-xl p-3 space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <div className="h-6 rounded-lg border border-[#DCE7F0] bg-[#F8FAFC] px-2 flex items-center text-[10px] text-[#52677A]">
              Nombre y correo *
            </div>
            <div className="h-6 rounded-lg border border-[#DCE7F0] bg-[#F8FAFC] px-2 flex items-center text-[10px] text-[#52677A]">
              Área de patología *
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-[10px] font-semibold text-[#8C6D46]">
              +100 pts iniciales · Correo .eml
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-[#0B436E] text-white text-[10px] font-semibold">
              Completar registro
            </span>
          </div>
        </div>
      )}

      {mod.sectionId === 'incentivos' && (
        <div className="bg-white border border-[#DCE7F0] rounded-xl p-3 space-y-2">
          <div className="flex gap-1.5 text-[10px]">
            <span className="px-2 py-0.5 rounded bg-[#0B436E] text-white font-semibold">
              Todas
            </span>
            <span className="px-2 py-0.5 rounded bg-[#EEF4F9] text-[#52677A]">
              Salud
            </span>
            <span className="px-2 py-0.5 rounded bg-[#EEF4F9] text-[#52677A]">
              Formación
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[#FAF6F0] border border-[#E5D7C3]">
            <span className="text-[10px] font-semibold text-[#0F2740]">
              Desempeño: Precisión · Entrega · Bioseguridad
            </span>
            <span className="font-mono text-[10px] font-bold text-[#0B436E]">
              +495 pts
            </span>
          </div>
        </div>
      )}

      {mod.sectionId === 'patty' && (
        <div className="bg-white border border-[#DCE7F0] rounded-xl p-3 space-y-2">
          <div className="grid grid-cols-3 gap-1 bg-[#EEF4F9] p-1 rounded-lg text-[10px] text-center font-semibold">
            <span className="bg-white text-[#0B436E] rounded py-1">Conversación</span>
            <span className="text-[#52677A] py-1">Reporte</span>
            <span className="text-[#52677A] py-1">Productos</span>
          </div>
          <div className="flex items-center justify-between gap-2 text-[10px] text-[#52677A]">
            <span>Patty IA adapta respuestas en lenguaje natural</span>
            <span className="px-2 py-1 rounded bg-[#FAF6F0] border border-[#D8C3A5] text-[#0B436E] font-semibold">
              Enviar al correo
            </span>
          </div>
        </div>
      )}

      {mod.sectionId === 'reportes' && (
        <div className="bg-white border border-[#DCE7F0] rounded-xl p-3 space-y-2">
          <div className="space-y-1">
            <div className="h-2 w-4/5 rounded-full bg-[#0B436E]" />
            <div className="h-2 w-3/5 rounded-full bg-[#1A659E]" />
            <div className="h-2 w-2/5 rounded-full bg-[#D8C3A5]" />
          </div>
          <div className="flex items-center justify-between pt-1 text-[10px] font-semibold text-[#0B436E]">
            <span>Exportar CSV · Bitácora en vivo</span>
            <span>Bandeja de correos</span>
          </div>
        </div>
      )}

      {mod.sectionId === 'calendario' && (
        <div className="bg-white border border-[#DCE7F0] rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-semibold text-[#0B436E]">
            <span>Calendario 3D Colombia</span>
            <span className="font-mono text-[#8C6D46]">Clock-Clock · Cuenta Regresiva</span>
          </div>
          <div className="grid grid-cols-7 gap-1 text-[9px] text-center font-mono">
            {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => (
              <span key={d} className="text-[#52677A] font-bold">
                {d}
              </span>
            ))}
            <span className="rounded bg-[#0B436E] text-white py-0.5">1</span>
            <span className="rounded bg-[#F8FAFC] py-0.5">2</span>
            <span className="rounded bg-[#FAF6F0] text-[#8C6D46] py-0.5">3</span>
            <span className="rounded bg-[#F8FAFC] py-0.5">4</span>
            <span className="rounded bg-[#EEF4F9] text-[#0B436E] py-0.5">5</span>
            <span className="rounded bg-[#F8FAFC] py-0.5">6</span>
            <span className="rounded bg-[#FAF6F0] text-[#8C6D46] py-0.5">7</span>
          </div>
        </div>
      )}

      {mod.sectionId === 'programa_anual' && (
        <div className="bg-white border border-[#DCE7F0] rounded-xl p-3 space-y-2.5">
          <div className="flex items-center justify-between text-[10px] font-semibold text-[#0B436E]">
            <span>Plan Anual · Código PA-BSL-01</span>
            <span className="font-mono text-[#8C6D46]">Módulo 3 · 5 Dimensiones</span>
          </div>
          <div className="flex items-center gap-3 rounded-lg bg-[#FAF6F0] border border-[#E5D7C3] p-2">
            <img
              src={MEDICA_TUTORIAL_URL}
              alt="Guía médica SerPAT"
              className="h-12 w-auto object-contain shrink-0"
            />
            <div className="grid grid-cols-3 gap-1.5 flex-1 text-[10px] text-center font-semibold">
              <span className="rounded bg-[#0B436E] text-white py-1 px-1">01. Introducción</span>
              <span className="rounded bg-white border border-[#E5D7C3] text-[#8C6D46] py-1 px-1">02. Objetivo</span>
              <span className="rounded bg-[#EEF4F9] text-[#0B436E] py-1 px-1">03. Alcance</span>
            </div>
          </div>
          <p className="text-[10px] text-[#52677A] text-center">
            Dimensiones: Física · Mental · Financiera · Social · Familiar
          </p>
        </div>
      )}

      {mod.sectionId === 'buzon' && (
        <div className="bg-white border border-[#DCE7F0] rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between text-[10px] font-semibold text-[#0B436E]">
            <span>Buzón PQRSF · Canal de Escucha</span>
            <span className="font-mono text-[#8C6D46]">Lead + Radicado</span>
          </div>
          <div className="flex flex-wrap gap-1 text-[9px] font-semibold">
            <span className="px-1.5 py-0.5 rounded bg-[#0B436E] text-white">Petición</span>
            <span className="px-1.5 py-0.5 rounded bg-[#EEF4F9] text-[#0B436E]">Queja</span>
            <span className="px-1.5 py-0.5 rounded bg-[#EEF4F9] text-[#0B436E]">Reclamo</span>
            <span className="px-1.5 py-0.5 rounded bg-[#EEF4F9] text-[#0B436E]">Solicitud</span>
            <span className="px-1.5 py-0.5 rounded bg-[#FAF6F0] text-[#8C6D46]">Felicitación</span>
          </div>
          <div className="h-6 rounded-lg border border-[#E5D7C3] bg-[#FAF6F0] px-2 flex items-center justify-between text-[10px] text-[#0F2740]">
            <span>Lead: colaborador@serpat.com</span>
            <span className="font-mono font-bold text-[#0B436E]">PQRSF-01</span>
          </div>
        </div>
      )}

      {/* Step-by-step interaction bullets */}
      <div className="space-y-2.5">
        {mod.tutorial.navigationSteps.map((st) => (
          <div
            key={st.step}
            className="flex items-start gap-3 bg-white border border-[#DCE7F0] rounded-xl p-3"
          >
            <span className="font-mono text-xs font-bold text-[#8C6D46] shrink-0 pt-0.5">
              {st.step}.
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#0B436E]">{st.location}</p>
              <p className="text-xs text-[#52677A] leading-relaxed mt-0.5">
                {st.action}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function NavigationTutorialModal({
  isOpen,
  initialModuleIndex = 0,
  onClose,
  onNavigateToModule,
}: NavigationTutorialModalProps) {
  const [currentIdx, setCurrentIdx] = useState(initialModuleIndex);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [audioLoading, setAudioLoading] = useState(false);
  const [muted, setMuted] = useState(false);
  const [autoAdvance, setAutoAdvance] = useState(true);
  const [voiceModeLabel, setVoiceModeLabel] = useState('Voz latina SerPAT');

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUrlCache = useRef<Map<string, string>>(new Map());
  const abortRef = useRef<AbortController | null>(null);

  const currentModule = MODULES_REGISTRY[currentIdx] || MODULES_REGISTRY[0];

  const stopAllAudio = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
    setAudioLoading(false);
  }, []);

  const speakWithBrowserFallback = useCallback(
    (script: string, modIndex: number) => {
      void speakLatinFemaleFallback({
        script,
        rate: 0.98,
        pitch: 1.08,
        onStart: () => {
          setVoiceModeLabel('Voz femenina español latino');
          setIsSpeaking(true);
        },
        onEnd: () => {
          setIsSpeaking(false);
          if (autoAdvance && modIndex < MODULES_REGISTRY.length - 1) {
            setCurrentIdx(modIndex + 1);
          }
        },
        onError: () => {
          setIsSpeaking(false);
        },
      });
    },
    [autoAdvance]
  );

  const playModuleNarration = useCallback(
    async (modIndex: number) => {
      stopAllAudio();
      if (muted) return;

      const mod = MODULES_REGISTRY[modIndex];
      if (!mod) return;

      const script = mod.tutorial.narrationScript;
      const cachedUrl = audioUrlCache.current.get(mod.id);

      const playAudioUrl = (url: string) => {
        const audio = new Audio(url);
        audioRef.current = audio;
        audio.onplay = () => {
          setVoiceModeLabel('Voz femenina latina HD');
          setIsSpeaking(true);
          setAudioLoading(false);
        };
        audio.onended = () => {
          setIsSpeaking(false);
          if (autoAdvance && modIndex < MODULES_REGISTRY.length - 1) {
            setCurrentIdx(modIndex + 1);
          }
        };
        audio.onerror = () => {
          setIsSpeaking(false);
          setAudioLoading(false);
          speakWithBrowserFallback(script, modIndex);
        };
        audio.play().catch((err) => {
          setAudioLoading(false);
          setIsSpeaking(false);
          if ((err as Error)?.name !== 'NotAllowedError') {
            speakWithBrowserFallback(script, modIndex);
          }
        });
      };

      if (cachedUrl) {
        playAudioUrl(cachedUrl);
        return;
      }

      setAudioLoading(true);
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch('/api/tutorial/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: script }),
          signal: controller.signal,
        });
        const data = await res.json();
        if (!res.ok || !data.audioBase64) {
          throw new Error(data.error || 'TTS unavailable');
        }
        const byteChars = atob(data.audioBase64);
        const byteNums = new Uint8Array(byteChars.length);
        for (let i = 0; i < byteChars.length; i++) {
          byteNums[i] = byteChars.charCodeAt(i);
        }
        const blob = new Blob([byteNums], { type: data.mimeType || 'audio/wav' });
        const objectUrl = URL.createObjectURL(blob);
        audioUrlCache.current.set(mod.id, objectUrl);
        playAudioUrl(objectUrl);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setAudioLoading(false);
        speakWithBrowserFallback(script, modIndex);
      }
    },
    [autoAdvance, muted, speakWithBrowserFallback, stopAllAudio]
  );

  useEffect(() => {
    if (isOpen) {
      setCurrentIdx(initialModuleIndex);
    } else {
      stopAllAudio();
    }
  }, [isOpen, initialModuleIndex, stopAllAudio]);

  useEffect(() => {
    if (!isOpen) return;
    playModuleNarration(currentIdx);
    return () => {
      stopAllAudio();
    };
  }, [isOpen, currentIdx, playModuleNarration, stopAllAudio]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Tutorial audiovisual de navegación SerPAT"
      className="fixed inset-0 z-50 bg-[#0F2740]/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
    >
      <div className="bg-white border border-[#DCE7F0] rounded-3xl max-w-5xl w-full overflow-hidden shadow-xl my-auto">
        {/* Top bar */}
        <div className="px-5 sm:px-8 py-4 border-b border-[#EEF4F9] flex items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#8C6D46]">
              Tutoría Audiovisual Interactiva · {currentIdx + 1} de {MODULES_REGISTRY.length}
            </p>
            <h3 className="font-display text-base sm:text-lg font-bold text-[#0F2740] truncate">
              {currentModule.moduleCode}: {currentModule.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => {
              stopAllAudio();
              onClose();
            }}
            aria-label="Cerrar tutorial"
            className="min-h-[44px] min-w-[44px] rounded-xl bg-[#F6F9FC] hover:bg-[#EEF4F9] text-[#0F2740] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Module Step Tabs */}
        <div className="px-5 sm:px-8 py-3 bg-[#F6F9FC] border-b border-[#EEF4F9] flex items-center gap-2 overflow-x-auto">
          {MODULES_REGISTRY.map((mod, idx) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => setCurrentIdx(idx)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                idx === currentIdx
                  ? 'bg-[#0B436E] text-white'
                  : 'bg-white border border-[#DCE7F0] text-[#52677A] hover:text-[#0B436E]'
              }`}
            >
              {mod.moduleCode} · {mod.shortTitle}
            </button>
          ))}
        </div>

        {/* Audiovisual Stage */}
        <div className="p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left: Living Latina Scientist Character + Subtitles */}
          <div className="lg:col-span-5 bg-[#FAF6F0] border border-[#E5D7C3] rounded-2xl p-5 flex flex-col items-center justify-between gap-4">
            <div className="w-full flex items-center justify-between text-[11px] text-[#8C6D46] font-semibold">
              <span>Guía Clínica SerPAT</span>
              <span>{audioLoading ? 'Preparando voz...' : voiceModeLabel}</span>
            </div>

            <CharacterAnimator
              poseSequence={currentModule.tutorial.poseSequence}
              isSpeaking={isSpeaking}
              useMedicaAvatar
              size="lg"
            />

            <div className="w-full bg-white border border-[#E5D7C3] rounded-xl p-3.5">
              <p className="text-xs sm:text-sm text-[#0F2740] leading-relaxed">
                “{currentModule.tutorial.narrationScript}”
              </p>
            </div>

            {/* Audio Controls */}
            <div className="w-full flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (isSpeaking) {
                      stopAllAudio();
                    } else {
                      playModuleNarration(currentIdx);
                    }
                  }}
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0B436E] text-white text-xs font-semibold hover:bg-[#1A659E] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {isSpeaking ? (
                    <>
                      <Pause className="w-3.5 h-3.5" />
                      <span>Pausar</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Escuchar</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => playModuleNarration(currentIdx)}
                  aria-label="Repetir narración"
                  className="min-h-[42px] min-w-[42px] rounded-xl bg-white border border-[#E5D7C3] text-[#0B436E] flex items-center justify-center hover:bg-[#F2E9DB] cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const nextMuted = !muted;
                    setMuted(nextMuted);
                    if (nextMuted) stopAllAudio();
                  }}
                  aria-label={muted ? 'Activar audio' : 'Silenciar audio'}
                  className="min-h-[42px] min-w-[42px] rounded-xl bg-white border border-[#E5D7C3] text-[#0B436E] flex items-center justify-center hover:bg-[#F2E9DB] cursor-pointer"
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>

              <label className="flex items-center gap-2 text-xs text-[#52677A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoAdvance}
                  onChange={(e) => setAutoAdvance(e.target.checked)}
                  className="accent-[#0B436E]"
                />
                <span>Avance automático</span>
              </label>
            </div>
          </div>

          {/* Right: Panel Breve del Módulo */}
          <div className="lg:col-span-7 space-y-5">
            <ModuleMiniPreview mod={currentModule} />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-[#DCE7F0] text-xs font-semibold text-[#0F2740] disabled:opacity-40 hover:bg-[#F6F9FC] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Anterior</span>
                </button>
                <button
                  type="button"
                  disabled={currentIdx === MODULES_REGISTRY.length - 1}
                  onClick={() =>
                    setCurrentIdx((i) => Math.min(MODULES_REGISTRY.length - 1, i + 1))
                  }
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-[#DCE7F0] text-xs font-semibold text-[#0F2740] disabled:opacity-40 hover:bg-[#F6F9FC] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Siguiente módulo</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  stopAllAudio();
                  onClose();
                  onNavigateToModule(currentModule.sectionId);
                }}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0B436E] text-white text-xs font-semibold hover:bg-[#1A659E] inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Ir a {currentModule.shortTitle}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
