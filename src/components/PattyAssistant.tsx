import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Cake,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  LogOut,
  Mail,
  MessageSquare,
  PackagePlus,
  RotateCcw,
  Send,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  PATTY_AVATAR_URL,
  SERPAT_AREAS,
  type EmailDispatchRecord,
  type PattySessionRecord,
  type WellnessProduct,
} from '../types';
import { speakLatinFemaleFallback } from '../utils/latinFemaleVoice';
import { useSerpatToast } from './SerpatToast';

const GOOGLE_SCRIPT_HISTORIAL_URL =
  'https://script.google.com/macros/s/AKfycbzSyJ6L1wFQxt_atVZ7oC2g5ACzEhkdgNjKR667T0enk-dGNll6KZc14vLbDmyNjGPK/exec';

function stripEndChatTag(text: string): string {
  return text
    .replace(/\[?FIN_SESION_PATTY\]?/gi, '')
    .replace(/\[FIN_CHAT\]/gi, '')
    .trim();
}

function formatConversationTextHistory(
  conversation: Array<{ role: 'user' | 'assistant'; text: string }>
): string {
  return conversation
    .map((m) => `${m.role === 'user' ? 'Usuario' : 'Patty'}: ${stripEndChatTag(m.text)}`)
    .join('\n\n');
}

interface PattyAssistantProps {
  defaultName?: string;
  defaultEmail?: string;
  defaultArea?: string;
  autoPlayVoice?: boolean;
  embedded?: boolean;
  products: WellnessProduct[];
  onSessionSaved: (
    session: PattySessionRecord,
    emailDispatch?: EmailDispatchRecord
  ) => Promise<void>;
  onProductSaved: (product: WellnessProduct) => Promise<void>;
}

function isFarewellMessage(text: string): boolean {
  const normalized = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[!.,;]+$/g, '')
    .trim();
  if (!normalized || /[¿?]/.test(normalized)) {
    return false;
  }
  return /^(gracias|grasias|muchas gracias|mil gracias|gracias eso es todo|adios|adio|hasta luego|asta luego|hasta pronto|hasta manana|nos vemos|chao|chau|bye|goodbye|me despido|eso es todo|es todo|por ahora es todo|cerrar|serrar|terminar|terminamos|finalizar|finalizar sesion|cerrar sesion|listo|que descanses|cuidate|feliz dia|feliz tarde|feliz noche|buenas noches)$/i.test(
    normalized
  );
}

interface ChatSource {
  title: string;
  uri: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  sources?: ChatSource[];
}

function sanitizeHttpUrl(rawUrl: unknown): string | null {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}

interface GeneratedReport {
  title: string;
  executiveSummary: string;
  recommendations: string[];
  suggestedIncentives: string[];
  nextSteps: string;
}

type PattyMode = 'chat' | 'report' | 'products';

const QUICK_PROMPTS = [
  'Hola Patty, quiero iniciar mi atención de bienestar',
  '¿Cómo funciona el sistema de puntos por bioseguridad y puntualidad?',
  'Necesito pausas activas para fatiga visual en microscopía.',
  '¿Qué incentivos existen para el equipo de Histotecnología?',
];

const PATTY_WELCOME_TEXT =
  '¡Hola! Soy Patty, tu asistente virtual del Módulo 1 con conexión a Búsqueda de Google en SERPAT SERVICIOS DE PATOLOGÍA. Puedes saludarme como prefieras, pedirme redactar mensajes de cumpleaños con un clic, generar reportes a tu correo o crear productos de bienestar. ¿En qué te ayudo hoy?';

export function PattyAssistant({
  defaultName = '',
  defaultEmail = '',
  defaultArea = '',
  autoPlayVoice = true,
  embedded = false,
  products,
  onSessionSaved,
  onProductSaved,
}: PattyAssistantProps) {
  const { showToast } = useSerpatToast();
  const [mode, setMode] = useState<PattyMode>('chat');
  const [avatarError, setAvatarError] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceLoading, setVoiceLoading] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cachedAudioUrlRef = useRef<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const historialEnviadoRef = useRef(false);

  const [userName, setUserName] = useState(defaultName);
  const [userEmail, setUserEmail] = useState(defaultEmail);
  const [userArea, setUserArea] = useState<string>(defaultArea || SERPAT_AREAS[0]);

  // Variable aparte con la conversación completa de la sesión (sin recortar)
  const initialWelcomeMessage: ChatMessage = {
    id: 'patty-welcome',
    role: 'assistant',
    text: PATTY_WELCOME_TEXT,
  };
  const [fullConversation, setFullConversation] = useState<ChatMessage[]>([
    initialWelcomeMessage,
  ]);
  const fullConversationRef = useRef<ChatMessage[]>([initialWelcomeMessage]);
  const [plainTextHistory, setPlainTextHistory] = useState<string>(
    formatConversationTextHistory([initialWelcomeMessage])
  );
  const textHistoryRef = useRef<string>(
    formatConversationTextHistory([initialWelcomeMessage])
  );
  const [archivedFullConversations, setArchivedFullConversations] = useState<
    Array<{ id: string; endedAt: string; messages: ChatMessage[] }>
  >([]);
  const [sessionEnded, setSessionEnded] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [sendingSummary, setSendingSummary] = useState(false);
  const [summarySentNote, setSummarySentNote] = useState<string | null>(null);
  const [historialEnviado, setHistorialEnviado] = useState(false);

  // Custom report state
  const [reportNeed, setReportNeed] = useState('');
  const [reportLoading, setReportLoading] = useState(false);
  const [generatedReport, setGeneratedReport] = useState<GeneratedReport | null>(null);
  const [reportError, setReportError] = useState<string | null>(null);

  // Product builder state
  const [prodCategory, setProdCategory] =
    useState<WellnessProduct['category']>('Guía Ergonómica');
  const [prodArea, setProdArea] = useState<string>('Todo el Laboratorio SerPAT');
  const [prodObjective, setProdObjective] = useState('');
  const [prodLoading, setProdLoading] = useState(false);
  const [prodError, setProdError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const stopWelcomeVoice = useCallback(() => {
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
    setVoiceLoading(false);
  }, []);

  const speakWithLatinFemaleFallback = useCallback((script: string) => {
    void speakLatinFemaleFallback({
      script,
      rate: 0.98,
      pitch: 1.08,
      onStart: () => setIsSpeaking(true),
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  }, []);

  const playWelcomeVoice = useCallback(async () => {
    stopWelcomeVoice();

    const playAudioUrl = (url: string) => {
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onplay = () => {
        setIsSpeaking(true);
        setVoiceLoading(false);
      };
      audio.onended = () => setIsSpeaking(false);
      audio.onerror = () => {
        setIsSpeaking(false);
        setVoiceLoading(false);
        speakWithLatinFemaleFallback(PATTY_WELCOME_TEXT);
      };
      audio.play().catch((err) => {
        setVoiceLoading(false);
        setIsSpeaking(false);
        if ((err as Error)?.name !== 'NotAllowedError') {
          speakWithLatinFemaleFallback(PATTY_WELCOME_TEXT);
        }
      });
    };

    if (cachedAudioUrlRef.current) {
      playAudioUrl(cachedAudioUrlRef.current);
      return;
    }

    setVoiceLoading(true);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch('/api/tutorial/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: PATTY_WELCOME_TEXT }),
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
      cachedAudioUrlRef.current = objectUrl;
      playAudioUrl(objectUrl);
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      setVoiceLoading(false);
      speakWithLatinFemaleFallback(PATTY_WELCOME_TEXT);
    }
  }, [speakWithLatinFemaleFallback, stopWelcomeVoice]);

  useEffect(() => {
    if (defaultName) setUserName(defaultName);
  }, [defaultName]);

  useEffect(() => {
    if (defaultEmail) {
      setUserEmail(defaultEmail);
    }
  }, [defaultEmail]);

  useEffect(() => {
    if (defaultArea) setUserArea(defaultArea);
  }, [defaultArea]);

  useEffect(() => {
    if (autoPlayVoice) {
      playWelcomeVoice();
    }
    return () => {
      stopWelcomeVoice();
      if (cachedAudioUrlRef.current) {
        URL.revokeObjectURL(cachedAudioUrlRef.current);
        cachedAudioUrlRef.current = null;
      }
    };
  }, [autoPlayVoice, playWelcomeVoice, stopWelcomeVoice]);

  async function enviarHistorialGoogleScript(
    historialTexto: string,
    isUnload = false
  ) {
    if (historialEnviadoRef.current) return;
    if (!historialTexto.trim()) return;

    historialEnviadoRef.current = true;
    try {
      await fetch(GOOGLE_SCRIPT_HISTORIAL_URL, {
        method: 'POST',
        mode: 'no-cors',
        keepalive: true,
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({
          historial: historialTexto,
        }),
      });
      if (!isUnload) {
        setHistorialEnviado(true);
        showToast({
          title: 'Historial enviado al correo',
          message: 'Tu conversación con Patty quedó respaldada exitosamente.',
          badge: 'Patty IA',
          variant: 'success',
        });
      }
    } catch {
      if (!isUnload) {
        historialEnviadoRef.current = false;
      }
    }
  }

  useEffect(() => {
    const handleBeforeUnload = () => {
      if (historialEnviadoRef.current) return;
      const currentLog = fullConversationRef.current;
      if (!currentLog.some((m) => m.role === 'user')) return;
      const fullText =
        textHistoryRef.current || formatConversationTextHistory(currentLog);
      void enviarHistorialGoogleScript(fullText, true);
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  async function finalizeSession(conversationSnapshot: ChatMessage[], fromButton = false) {
    if (sessionEnded) return;

    let finalLog = conversationSnapshot;
    if (fromButton) {
      const closingMsg: ChatMessage = {
        id: `a-close-${Date.now()}`,
        role: 'assistant',
        text: '¡Gracias por conversar conmigo! Ha sido un gusto acompañarte hoy. Si necesitas ayuda más adelante, puedes iniciar un nuevo chat cuando quieras.',
      };
      finalLog = [...conversationSnapshot, closingMsg];
      const formatted = formatConversationTextHistory(finalLog);
      fullConversationRef.current = finalLog;
      textHistoryRef.current = formatted;
      setPlainTextHistory(formatted);
      setFullConversation(finalLog);
    }

    setArchivedFullConversations((prev) => [
      {
        id: `conv_${Date.now()}`,
        endedAt: new Date().toISOString(),
        messages: finalLog,
      },
      ...prev,
    ]);
    setSessionEnded(true);

    const textoCompletoDelChat =
      textHistoryRef.current || plainTextHistory || formatConversationTextHistory(finalLog);
    await enviarHistorialGoogleScript(textoCompletoDelChat, false);
  }

  function startNewSession() {
    const welcomeReset: ChatMessage = {
      id: `patty-welcome-${Date.now()}`,
      role: 'assistant',
      text: PATTY_WELCOME_TEXT,
    };
    const formatted = formatConversationTextHistory([welcomeReset]);
    fullConversationRef.current = [welcomeReset];
    textHistoryRef.current = formatted;
    setPlainTextHistory(formatted);
    setFullConversation([welcomeReset]);
    historialEnviadoRef.current = false;
    setHistorialEnviado(false);
    setSessionEnded(false);
    setChatError(null);
    setSummarySentNote(null);
  }

  async function sendChatMessage(textToSend?: string) {
    const clean = (textToSend ?? chatInput).trim();
    if (!clean || chatLoading || sessionEnded) return;

    setChatError(null);
    setSummarySentNote(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
    };
    const nextFullConversation = [...fullConversationRef.current, userMsg];
    const nextPlainText = formatConversationTextHistory(nextFullConversation);
    fullConversationRef.current = nextFullConversation;
    textHistoryRef.current = nextPlainText;
    setPlainTextHistory(nextPlainText);
    setFullConversation(nextFullConversation);
    if (!textToSend) setChatInput('');
    setChatLoading(true);

    let updatedFullConversation: ChatMessage[] | null = null;
    let modelEndedChat = false;

    // Enviar únicamente los últimos 15 mensajes a la API (hasta 14 previos + mensaje actual = 15)
    const recentHistoryForApi = nextFullConversation
      .slice(-15)
      .slice(0, -1)
      .map((m) => ({ role: m.role, text: m.text }));

    try {
      const response = await fetch('/api/patty/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          userName: userName.trim() || 'Colaborador SerPAT',
          userArea,
          history: recentHistoryForApi,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'No se pudo obtener respuesta de Patty.');
      }

      const rawReply = typeof data.reply === 'string' ? data.reply : '';
      const hasHiddenEndTag =
        /\bFIN_SESION_PATTY\b|\[FIN_CHAT\]/i.test(rawReply) ||
        Boolean(data.endChatTagDetected);
      const replyText = stripEndChatTag(rawReply);

      if (!replyText && !hasHiddenEndTag) {
        throw new Error('Patty no pudo generar una respuesta en este momento.');
      }
      modelEndedChat = hasHiddenEndTag;

      const safeSources: ChatSource[] = Array.isArray(data.sources)
        ? data.sources
            .map((src: { title?: unknown; uri?: unknown }) => {
              const safeUri = sanitizeHttpUrl(src?.uri);
              if (!safeUri) return null;
              return {
                title:
                  typeof src?.title === 'string' && src.title.trim()
                    ? src.title.trim()
                    : 'Fuente consultada',
                uri: safeUri,
              };
            })
            .filter((item: ChatSource | null): item is ChatSource => item !== null)
        : [];

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text:
          replyText ||
          '¡Gracias por conversar conmigo! Ha sido un gusto atenderte. ¡Hasta pronto!',
        sources: safeSources.length > 0 ? safeSources : undefined,
      };
      updatedFullConversation = [...nextFullConversation, assistantMsg];
      const updatedPlainText = formatConversationTextHistory(updatedFullConversation);
      fullConversationRef.current = updatedFullConversation;
      textHistoryRef.current = updatedPlainText;
      setPlainTextHistory(updatedPlainText);
      setFullConversation(updatedFullConversation);
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Error al consultar a Patty.');
    } finally {
      setChatLoading(false);
    }

    if (updatedFullConversation && (modelEndedChat || isFarewellMessage(clean))) {
      await finalizeSession(updatedFullConversation, false);
    }
  }

  async function handleSendAttentionSummary(customReport?: GeneratedReport) {
    const email = userEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setChatError('Ingresa tu correo electrónico arriba para recibir el reporte resumen.');
      setReportError('Ingresa tu correo electrónico arriba para enviar el reporte.');
      return;
    }

    setSendingSummary(true);
    setChatError(null);
    setSummarySentNote(null);

    try {
      const name = userName.trim() || 'Colaborador SerPAT';
      const topic = customReport
        ? customReport.title
        : `Asesoría de bienestar laboral — ${userArea}`;

      const summaryText = customReport
        ? customReport.executiveSummary
        : fullConversationRef.current
            .map((m) => `${m.role === 'user' ? name : 'Patty'}: ${m.text}`)
            .join('\n\n');

      const recommendations = customReport
        ? customReport.recommendations
        : [
            'Aplicar pausas visuales 20-20-20 entre bloques de lectura en microscopio.',
            'Verificar puntos acumulados en el módulo de Incentivos SerPAT.',
          ];

      const response = await fetch('/api/patty/send-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userName: name,
          userEmail: email,
          userArea,
          topic,
          summary: summaryText,
          recommendations,
          nextSteps: customReport?.nextSteps || '',
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'No se pudo enviar el correo resumen.');
      }

      await onSessionSaved(
        {
          id: `ses_${Date.now()}`,
          userName: name,
          userEmail: email,
          topic,
          summary: summaryText.slice(0, 3800),
          recommendations,
          reportType: customReport ? 'Reporte Personalizado' : 'Consulta Rápida',
          emailedToUser: true,
          createdAt: new Date().toISOString(),
        },
        data.emailDispatch
      );

      setSummarySentNote(
        `Reporte detallado enviado a ${email} (${data.emailDispatch.deliveryMode}).`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error enviando resumen.';
      setChatError(msg);
      setReportError(msg);
    } finally {
      setSendingSummary(false);
    }
  }

  async function handleGenerateCustomReport(e: React.FormEvent) {
    e.preventDefault();
    setReportError(null);
    setSummarySentNote(null);
    setReportLoading(true);

    try {
      const context = fullConversationRef.current
        .slice(-15)
        .map((m) => `${m.role}: ${m.text}`)
        .join('\n');

      const response = await fetch('/api/patty/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userName: userName.trim() || 'Colaborador SerPAT',
          userArea,
          focusNeed: reportNeed.trim() || 'Plan integral de bienestar y reconocimiento',
          conversationContext: context,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'No se pudo generar el reporte personalizado.');
      }
      setGeneratedReport(data.report);
    } catch (err) {
      setReportError(err instanceof Error ? err.message : 'Error generando reporte.');
    } finally {
      setReportLoading(false);
    }
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    if (prodObjective.trim().length < 4) {
      setProdError('Describe brevemente qué producto deseas crear con Patty.');
      return;
    }
    setProdError(null);
    setProdLoading(true);
    try {
      const response = await fetch('/api/patty/product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: prodCategory,
          targetArea: prodArea,
          objective: prodObjective.trim(),
          authorName: userName.trim() || 'Coordinación de Bienestar',
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'No se pudo crear el producto.');
      }

      const newProduct: WellnessProduct = {
        id: `prod_${Date.now()}`,
        title: data.product.title,
        category: data.product.category,
        targetArea: data.product.targetArea,
        content: data.product.content,
        highlights: data.product.highlights,
        createdByName: userName.trim() || 'Coordinación de Bienestar',
        createdAt: new Date().toISOString(),
      };
      await onProductSaved(newProduct);
      setProdObjective('');
    } catch (err) {
      setProdError(err instanceof Error ? err.message : 'Error creando producto.');
    } finally {
      setProdLoading(false);
    }
  }

  function copyProduct(product: WellnessProduct) {
    navigator.clipboard.writeText(`${product.title}\n\n${product.content}`);
    setCopiedId(product.id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  const cardContent = (
    <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-10">
          {/* Header with Patty Avatar & Identification Inputs */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-8 border-b border-[#EEF4F9] items-center">
            <div className="lg:col-span-7 flex flex-col sm:flex-row items-center sm:items-start gap-5">
              <div className="relative flex flex-col items-center shrink-0">
                <div
                  className={`w-28 h-36 sm:w-32 sm:h-40 rounded-2xl overflow-hidden bg-[#FAF6F0] border p-1.5 flex items-center justify-center transition-colors ${
                    isSpeaking
                      ? 'border-[#0B436E] ring-2 ring-[#0B436E]/20'
                      : 'border-[#D8C3A5]'
                  }`}
                >
                  {!avatarError ? (
                    <motion.div
                      animate={
                        isSpeaking
                          ? {
                              y: [0, -6, 0, -4, 0],
                              rotate: [0, -2.2, 2.2, -1.2, 0],
                              scale: [1, 1.03, 1, 1.02, 1],
                            }
                          : {
                              y: [0, -4, 0],
                              rotate: [0, 1.4, -0.9, 0],
                              scaleY: [1, 1.012, 1],
                            }
                      }
                      transition={{
                        duration: isSpeaking ? 1.7 : 3.4,
                        repeat: Infinity,
                        ease: 'easeInOut',
                      }}
                      whileHover={{ scale: 1.04, rotate: 1.5 }}
                      className="w-full h-full flex items-center justify-center origin-bottom cursor-pointer"
                      onClick={() => (isSpeaking ? stopWelcomeVoice() : playWelcomeVoice())}
                    >
                      <img
                        src={PATTY_AVATAR_URL}
                        alt="Ilustración animada de Patty, asistente virtual de bienestar SerPAT"
                        referrerPolicy="no-referrer"
                        onError={() => setAvatarError(true)}
                        className="w-full h-full object-contain drop-shadow-sm"
                      />
                    </motion.div>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center font-display font-bold text-2xl text-[#0B436E]">
                      P
                    </div>
                  )}
                </div>

                {/* Subtle floor shadow synced with Patty's motion */}
                <motion.div
                  animate={{ scaleX: isSpeaking ? [1, 0.88, 1] : [1, 0.94, 1] }}
                  transition={{
                    duration: isSpeaking ? 1.7 : 3.4,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="mt-1.5 w-20 h-2 rounded-full bg-[#0B436E]/15 blur-[2px]"
                />

                {isSpeaking && (
                  <div className="mt-2 flex items-center gap-1 h-3.5" aria-label="Patty hablando">
                    {[0, 1, 2, 3, 4].map((bar) => (
                      <motion.span
                        key={bar}
                        animate={{ scaleY: [0.35, 1, 0.45, 0.9, 0.35] }}
                        transition={{
                          duration: 0.75,
                          repeat: Infinity,
                          delay: bar * 0.11,
                          ease: 'easeInOut',
                        }}
                        className="w-1 h-3.5 rounded-full bg-[#0B436E] origin-center"
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="text-center sm:text-left">
                <p className="text-xs font-semibold text-[#8C6D46]">
                  Módulo 1 · Asistente Virtual con IA Generativa · SerPAT
                </p>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#0F2740]">
                  Patty, tu especialista en bienestar laboral
                </h2>
                <p className="mt-2 text-sm text-[#52677A] leading-relaxed">
                  Saluda como prefieras o haz cualquier pregunta directa sin palabras clave exactas: Patty se presenta amablemente, consulta Búsqueda de Google para responder con precisión sobre cualquier tema, genera reportes enviados a tu correo y crea productos de bienestar.
                </p>
                <div className="mt-4 flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <button
                    type="button"
                    onClick={() => (isSpeaking ? stopWelcomeVoice() : playWelcomeVoice())}
                    disabled={voiceLoading}
                    className={`min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60 ${
                      isSpeaking
                        ? 'bg-[#0B436E] text-white hover:bg-[#1A659E]'
                        : 'bg-[#FAF6F0] text-[#0B436E] border border-[#D8C3A5] hover:bg-[#F2E9DB]'
                    }`}
                  >
                    {isSpeaking ? (
                      <>
                        <VolumeX className="w-3.5 h-3.5" />
                        <span>Detener voz de bienvenida</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3.5 h-3.5 text-[#8C6D46]" />
                        <span>
                          {voiceLoading
                            ? 'Cargando voz de Patty...'
                            : 'Escuchar bienvenida de Patty'}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#0F2740] mb-1">
                  Tu nombre
                </label>
                <input
                  type="text"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  placeholder="Ej. Dr. Andrés Ruiz"
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F2740] mb-1">
                  Correo para envío de resumen
                </label>
                <input
                  type="email"
                  value={userEmail}
                  onChange={(e) => setUserEmail(e.target.value)}
                  placeholder="tu.correo@serpat.com"
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#0F2740] mb-1">
                  Área de trabajo
                </label>
                <select
                  value={userArea}
                  onChange={(e) => setUserArea(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm"
                >
                  {SERPAT_AREAS.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Segmented Mode Selector */}
          <div className="mt-6 flex flex-wrap items-center gap-2 p-1.5 bg-[#EEF4F9] rounded-2xl w-fit">
            <button
              type="button"
              onClick={() => setMode('chat')}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                mode === 'chat'
                  ? 'bg-white text-[#0B436E] shadow-sm'
                  : 'text-[#52677A] hover:text-[#0B436E]'
              }`}
            >
              <MessageSquare className="w-4 h-4" />
              <span>Conversación Natural</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('report')}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                mode === 'report'
                  ? 'bg-white text-[#0B436E] shadow-sm'
                  : 'text-[#52677A] hover:text-[#0B436E]'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Reporte Personalizado</span>
            </button>
            <button
              type="button"
              onClick={() => setMode('products')}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                mode === 'products'
                  ? 'bg-white text-[#0B436E] shadow-sm'
                  : 'text-[#52677A] hover:text-[#0B436E]'
              }`}
            >
              <PackagePlus className="w-4 h-4" />
              <span>Realizar Productos</span>
            </button>
          </div>

          {summarySentNote && (
            <div className="mt-5 p-4 rounded-xl bg-[#EEF4F9] border border-[#DCE7F0] flex items-center gap-2.5 text-sm text-[#0B436E]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{summarySentNote}</span>
            </div>
          )}

          {/* MODE 1: Natural Conversation */}
          {mode === 'chat' && (
            <div className="mt-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={chatLoading || sessionEnded}
                    onClick={() => sendChatMessage('Redactar mensaje de cumpleaños')}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#D8C3A5] bg-[#FAF6F0] hover:bg-[#F2E9DB] disabled:opacity-50 text-xs text-[#8C6D46] font-semibold inline-flex items-center gap-1.5 text-left transition-colors cursor-pointer"
                  >
                    <Cake className="w-3.5 h-3.5 text-[#0B436E] shrink-0" />
                    <span>Redactar mensaje de cumpleaños</span>
                  </button>
                  {QUICK_PROMPTS.map((q) => (
                    <button
                      key={q}
                      type="button"
                      disabled={chatLoading || sessionEnded}
                      onClick={() => sendChatMessage(q)}
                      className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] hover:bg-[#EEF4F9] disabled:opacity-50 text-xs text-[#0B436E] font-medium text-left transition-colors cursor-pointer"
                    >
                      {q}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!sessionEnded ? (
                    <button
                      type="button"
                      disabled={chatLoading}
                      onClick={() => finalizeSession(fullConversationRef.current, true)}
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-[#FAF6F0] border border-[#D8C3A5] text-[#8C2D19] text-xs font-semibold hover:bg-[#F5E8E4] hover:border-[#E2B4AA] disabled:opacity-50 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Finalizar chat</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={startNewSession}
                      className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0B436E] text-white text-xs font-semibold hover:bg-[#1A659E] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Iniciar nuevo chat</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-[#DCE7F0] bg-[#F8FAFC] p-4 sm:p-6 space-y-4 max-h-[380px] overflow-y-auto">
                {fullConversation.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.role === 'assistant' && !avatarError && (
                      <div className="w-8 h-8 rounded-xl overflow-hidden bg-[#FAF6F0] border border-[#D8C3A5] shrink-0 mt-0.5">
                        <img
                          src={PATTY_AVATAR_URL}
                          alt="Patty"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                    )}
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                        msg.role === 'user'
                          ? 'bg-[#0B436E] text-white'
                          : 'bg-white border border-[#DCE7F0] text-[#0F2740]'
                      }`}
                    >
                      <p className="text-[11px] font-semibold mb-1 opacity-75">
                        {msg.role === 'user' ? userName || 'Tú' : 'Patty · IA SerPAT'}
                      </p>
                      {stripEndChatTag(msg.text)}
                      {msg.role === 'assistant' && msg.sources && msg.sources.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-[#EEF4F9] space-y-1.5">
                          <p className="text-[11px] font-semibold text-[#8C6D46] inline-flex items-center gap-1.5">
                            <Globe className="w-3.5 h-3.5" />
                            <span>Fuentes verificadas con Búsqueda de Google</span>
                          </p>
                          <div className="flex flex-col gap-1">
                            {msg.sources.map((src, idx) => (
                              <a
                                key={`${msg.id}-src-${idx}`}
                                href={src.uri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs text-[#0B436E] hover:text-[#1A659E] underline underline-offset-2 inline-flex items-center gap-1 break-all"
                              >
                                <span className="truncate max-w-[260px] sm:max-w-[380px]">
                                  {src.title}
                                </span>
                                <ExternalLink className="w-3 h-3 shrink-0" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {chatLoading && (
                  <div className="text-xs text-[#52677A] italic">
                    Patty está consultando Búsqueda de Google y redactando tu respuesta...
                  </div>
                )}
              </div>

              {sessionEnded && (
                <div className="px-4 py-3 rounded-xl bg-[#FAF6F0] border border-[#D8C3A5] text-xs text-[#0F2740] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#0B436E] shrink-0" />
                    <span>
                      Sesión finalizada. Conversación completa guardada ({fullConversation.length} mensajes
                      {archivedFullConversations.length > 1
                        ? ` · ${archivedFullConversations.length} sesiones archivadas`
                        : ''}
                      ).
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={startNewSession}
                    className="px-3 py-1.5 rounded-lg bg-[#0B436E] text-white font-semibold hover:bg-[#1A659E] cursor-pointer"
                  >
                    Iniciar nueva sesión
                  </button>
                </div>
              )}

              {historialEnviado && (
                <div className="px-3.5 py-2 rounded-xl bg-[#EEF4F9] border border-[#DCE7F0] text-xs text-[#0B436E] flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#059669] shrink-0" />
                  <span>Historial enviado al correo</span>
                </div>
              )}

              {chatError && (
                <div className="p-3.5 rounded-xl bg-[#FDF2F2] border border-[#F5C2C2] text-sm text-[#991B1B]">
                  {chatError}
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={chatInput}
                  disabled={sessionEnded}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      sendChatMessage();
                    }
                  }}
                  placeholder={
                    sessionEnded
                      ? 'Sesión finalizada. Inicia una nueva sesión para seguir conversando...'
                      : 'Saluda como prefieras (ej. "hola", "buenas", "iniciar") o escribe tu pregunta directa...'
                  }
                  className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl border border-[#DCE7F0] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0B436E] disabled:bg-[#F1F5F9] disabled:text-[#64748B]"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={chatLoading || sessionEnded}
                    onClick={() => finalizeSession(fullConversationRef.current, true)}
                    title="Finalizar chat y enviar historial al correo"
                    className="min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[#D8C3A5] bg-[#FAF6F0] text-[#8C2D19] text-xs font-semibold hover:bg-[#F5E8E4] disabled:opacity-50 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Finalizar chat</span>
                  </button>
                  <button
                    type="button"
                    disabled={chatLoading || sessionEnded || !chatInput.trim()}
                    onClick={() => sendChatMessage()}
                    className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#0B436E] text-white text-xs font-semibold hover:bg-[#1A659E] disabled:opacity-50 inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Enviar</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* MODE 2: Custom Report Generator */}
          {mode === 'report' && (
            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={handleGenerateCustomReport}
                className="lg:col-span-5 rounded-2xl border border-[#DCE7F0] bg-[#F8FAFC] p-5 space-y-4"
              >
                <h3 className="font-display text-base font-bold text-[#0F2740]">
                  Configurar reporte a medida
                </h3>
                <div>
                  <label className="block text-xs font-semibold text-[#0F2740] mb-1.5">
                    Necesidad específica o enfoque del reporte
                  </label>
                  <textarea
                    rows={4}
                    value={reportNeed}
                    onChange={(e) => setReportNeed(e.target.value)}
                    placeholder="Ej. Reducir carga postural en microtomía, proponer incentivos por turnos nocturnos y mejorar clima del área de Citología."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE7F0] bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0B436E]"
                  />
                </div>
                {reportError && (
                  <p className="text-xs text-[#991B1B]">{reportError}</p>
                )}
                <button
                  type="submit"
                  disabled={reportLoading}
                  className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-[#0B436E] text-white text-xs font-semibold hover:bg-[#1A659E] disabled:opacity-50 cursor-pointer"
                >
                  {reportLoading
                    ? 'Patty está generando el reporte...'
                    : 'Generar reporte personalizado'}
                </button>
              </form>

              <div className="lg:col-span-7 rounded-2xl border border-[#DCE7F0] bg-white p-6">
                {generatedReport ? (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#EEF4F9]">
                      <div>
                        <p className="text-xs text-[#8C6D46] font-semibold">
                          Reporte Personalizado · {userArea}
                        </p>
                        <h4 className="mt-1 font-display text-lg font-bold text-[#0F2740]">
                          {generatedReport.title}
                        </h4>
                      </div>
                      <button
                        type="button"
                        disabled={sendingSummary}
                        onClick={() => handleSendAttentionSummary(generatedReport)}
                        className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FAF6F0] border border-[#D8C3A5] text-xs font-semibold text-[#0B436E] hover:bg-[#F2E9DB] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Mail className="w-4 h-4 text-[#8C6D46]" />
                        <span>
                          {sendingSummary ? 'Enviando...' : 'Enviar reporte al correo'}
                        </span>
                      </button>
                    </div>

                    <p className="text-sm text-[#274059] leading-relaxed">
                      {generatedReport.executiveSummary}
                    </p>

                    <div>
                      <p className="text-xs font-semibold text-[#0B436E]">
                        Recomendaciones clave
                      </p>
                      <ul className="mt-2 space-y-1.5 text-sm text-[#52677A] list-disc pl-5">
                        {generatedReport.recommendations.map((rec, idx) => (
                          <li key={idx}>{rec}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <p className="text-xs font-semibold text-[#0B436E]">
                        Incentivos sugeridos
                      </p>
                      <ul className="mt-2 space-y-1.5 text-sm text-[#52677A] list-disc pl-5">
                        {generatedReport.suggestedIncentives.map((inc, idx) => (
                          <li key={idx}>{inc}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-4 rounded-xl bg-[#F6F9FC] border border-[#DCE7F0]">
                      <p className="text-xs font-semibold text-[#8C6D46]">
                        Plan de acción a 15 días
                      </p>
                      <p className="mt-1 text-sm text-[#0F2740]">
                        {generatedReport.nextSteps}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="py-12 text-center text-sm text-[#52677A]">
                    Describe una necesidad específica a la izquierda para que Patty estructure un reporte listo para enviar al correo del colaborador o coordinación.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* MODE 3: Create Wellness Products */}
          {mode === 'products' && (
            <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={handleCreateProduct}
                className="lg:col-span-5 rounded-2xl border border-[#DCE7F0] bg-[#FAF6F0] p-5 space-y-4"
              >
                <h3 className="font-display text-base font-bold text-[#0F2740]">
                  Crear producto de bienestar con Patty
                </h3>
                <div>
                  <label className="block text-xs font-semibold text-[#0F2740] mb-1">
                    Tipo de producto
                  </label>
                  <select
                    value={prodCategory}
                    onChange={(e) =>
                      setProdCategory(e.target.value as WellnessProduct['category'])
                    }
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#E5D7C3] bg-white text-sm"
                  >
                    <option value="Guía Ergonómica">Guía Ergonómica</option>
                    <option value="Programa de Incentivos">Programa de Incentivos</option>
                    <option value="Comunicado Interno">Comunicado Interno</option>
                    <option value="Plan de Clima Laboral">Plan de Clima Laboral</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F2740] mb-1">
                    Área destinataria
                  </label>
                  <select
                    value={prodArea}
                    onChange={(e) => setProdArea(e.target.value)}
                    className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#E5D7C3] bg-white text-sm"
                  >
                    <option value="Todo el Laboratorio SerPAT">
                      Todo el Laboratorio SerPAT
                    </option>
                    {SERPAT_AREAS.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F2740] mb-1">
                    Objetivo del producto
                  </label>
                  <textarea
                    rows={3}
                    value={prodObjective}
                    onChange={(e) => setProdObjective(e.target.value)}
                    placeholder="Ej. Cartilla breve de estiramientos de muñeca y cuello para histotecnólogos."
                    className="w-full px-3 py-2 rounded-xl border border-[#E5D7C3] bg-white text-sm"
                  />
                </div>
                {prodError && <p className="text-xs text-[#991B1B]">{prodError}</p>}
                <button
                  type="submit"
                  disabled={prodLoading}
                  className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-[#0B436E] text-white text-xs font-semibold hover:bg-[#1A659E] disabled:opacity-50 cursor-pointer"
                >
                  {prodLoading
                    ? 'Patty está redactando el producto...'
                    : 'Generar producto entregable'}
                </button>
              </form>

              <div className="lg:col-span-7 space-y-4">
                {products.length === 0 ? (
                  <div className="rounded-2xl border border-[#DCE7F0] bg-white p-10 text-center text-sm text-[#52677A]">
                    Aún no has creado productos en esta sesión. Usa el generador para crear guías ergonómicas, comunicados o programas de incentivos listos para compartir.
                  </div>
                ) : (
                  products.map((prod) => (
                    <article
                      key={prod.id}
                      className="rounded-2xl border border-[#DCE7F0] bg-white p-5 sm:p-6 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#EEF4F9]">
                        <div>
                          <p className="text-xs text-[#8C6D46] font-medium">
                            {prod.category} · {prod.targetArea}
                          </p>
                          <h4 className="mt-1 font-display text-base font-bold text-[#0F2740]">
                            {prod.title}
                          </h4>
                        </div>
                        <button
                          type="button"
                          onClick={() => copyProduct(prod)}
                          className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#EEF4F9] text-[#0B436E] text-xs font-semibold hover:bg-[#DCE7F0] inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>{copiedId === prod.id ? 'Copiado' : 'Copiar texto'}</span>
                        </button>
                      </div>
                      <p className="text-sm text-[#274059] whitespace-pre-line leading-relaxed">
                        {prod.content}
                      </p>
                    </article>
                  ))
                )}
              </div>
            </div>
          )}
    </div>
  );

  if (embedded) {
    return cardContent;
  }

  return (
    <section id="patty" className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">{cardContent}</div>
    </section>
  );
}
