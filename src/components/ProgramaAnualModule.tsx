import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  Building2,
  CalendarCheck2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Compass,
  ExternalLink,
  FileDown,
  FileSpreadsheet,
  Handshake,
  HeartHandshake,
  Home,
  Layers,
  Pause,
  Play,
  PlayCircle,
  Target,
  Users,
  Video,
  Wallet,
} from 'lucide-react';
import { CharacterAnimator } from './CharacterAnimator';
import { SemaforoCumplimiento3D } from './SemaforoCumplimiento3D';
import { useSerpatToast } from './SerpatToast';
import {
  DOCUMENT_SECTIONS_SPEC,
  downloadAliadosEstrategicosConsolidado,
  downloadProgramaAnualExcelXls,
  downloadProgramaAnualWordDoc,
  getAlliesForSubprogram,
  PA_DOCUMENT_META,
  PROGRAMAS_ANUALES,
  STRATEGIC_ALLIES_BOGOTA,
  type ProgramaDimensionId,
  type StrategicAllyCategory,
} from '../data/programaAnualCatalog';
import { SERPAT_AREAS, SERPAT_LOGO_URL, type SectionId, type SerpatArea } from '../types';
import type { CharacterPoseId } from '../data/modulesRegistry';
import { speakLatinFemaleFallback } from '../utils/latinFemaleVoice';

interface ProgramaAnualModuleProps {
  onNavigate: (section: SectionId) => void;
  onStartTutorial?: (moduleIndex?: number) => void;
}

type AnnualTab =
  | 'completo'
  | 'introduccion'
  | 'objetivo'
  | 'alcance'
  | 'programas'
  | 'aliados'
  | 'semaforo';

interface DimensionAnualItem {
  id: 'fisica' | 'mental' | 'financiera' | 'social' | 'familiar';
  code: string;
  name: string;
  tagline: string;
  description: string;
  annualActions: string[];
  icon: typeof Activity;
}

const FIVE_DIMENSIONS_PLAN: DimensionAnualItem[] = [
  {
    id: 'fisica',
    code: '01.',
    name: 'Dimensión Física',
    tagline: 'Salud preventiva, ergonomía clínica y vitalidad corporal',
    description:
      'Cuida la salud física del equipo mediante prevención de fatiga visual en microscopía, higiene postural en microtomía y promoción de hábitos de vida activa en todo el laboratorio.',
    annualActions: [
      'Pausas activas visuales (regla 20-20-20) y descarga osteomuscular por turnos.',
      'Jornadas anuales de prevención en salud, tamizaje y ergonomía de puesto.',
      'Activación física y cumplimiento del tiempo semanal de bienestar (Ley 50 / Ley 2101).',
    ],
    icon: Activity,
  },
  {
    id: 'mental',
    code: '02.',
    name: 'Dimensión Mental',
    tagline: 'Salud emocional, manejo del estrés y desconexión laboral',
    description:
      'Protege el bienestar psicológico y emocional de los colaboradores frente a la carga diagnóstica, fortaleciendo la resiliencia y el respeto por los tiempos de descanso (Ley 1616 y Ley 2191).',
    annualActions: [
      'Talleres de manejo del estrés, regulación emocional y prevención del burnout.',
      'Garantía de desconexión laboral fuera de la jornada ordinaria de trabajo.',
      'Orientación y escucha psicosocial continua articulada con el SG-SST.',
    ],
    icon: Brain,
  },
  {
    id: 'financiera',
    code: '03.',
    name: 'Dimensión Financiera',
    tagline: 'Educación económica, alivio familiar e incentivos con valor',
    description:
      'Brinda herramientas prácticas para la tranquilidad económica del trabajador y su hogar, sumando incentivos y beneficios institucionales que optimizan su presupuesto.',
    annualActions: [
      'Charlas prácticas de finanzas personales, ahorro programado y planeación del hogar.',
      'Sistema de puntos SerPAT canjeables por bonos, becas de formación y beneficios tangibles.',
      'Asesoría informativa sobre aprovechamiento oportuno de prestaciones y convenios.',
    ],
    icon: Wallet,
  },
  {
    id: 'social',
    code: '04.',
    name: 'Dimensión Social',
    tagline: 'Convivencia armónica, compañerismo y reconocimiento público',
    description:
      'Construye vínculos respetuosos y colaborativos entre áreas técnicas, médicas y administrativas, fomentando un clima laboral sano libre de acoso (Ley 1010).',
    annualActions: [
      'Encuentros de integración interdisciplinaria y celebraciones del equipo SerPAT.',
      'Reconocimientos institucionales por excelencia diagnóstica, bioseguridad y compañerismo.',
      'Campañas continuas de comunicación asertiva y trato digno en el laboratorio.',
    ],
    icon: Users,
  },
  {
    id: 'familiar',
    code: '05.',
    name: 'Dimensión Familiar',
    tagline: 'Equilibrio trabajo-hogar, crianza protegida e integración familiar',
    description:
      'Reconoce a la familia como red fundamental de apoyo del colaborador, promoviendo espacios de encuentro familiar y el respeto pleno por la maternidad, paternidad y lactancia.',
    annualActions: [
      'Dos jornadas semestrales de integración familiar (Ley 1857 de 2017).',
      'Celebración de cumpleaños con tarde libre y fechas especiales familiares en Calendario 3D.',
      'Acompañamiento integral en licencias parentales y descansos de lactancia (Leyes 1822, 2114 y 2306).',
    ],
    icon: Home,
  },
];

const QUARTERLY_ROADMAP = [
  {
    quarter: 'Trimestre I · Ene – Mar',
    focus: 'Diagnóstico y Planeación Integral',
    summary:
      'Encuesta de necesidades en las 5 dimensiones, actualización de fechas especiales y apertura del cronograma anual.',
  },
  {
    quarter: 'Trimestre II · Abr – Jun',
    focus: 'Salud Física, Mental y Familia',
    summary:
      'Jornadas de ergonomía en laboratorio, salud mental, educación financiera inicial y primera jornada familiar.',
  },
  {
    quarter: 'Trimestre III · Jul – Sep',
    focus: 'Cohesión Social, Formación e Incentivos',
    summary:
      'Actividades de clima laboral, capacitaciones técnicas, seguimiento financiero y redención de incentivos semestrales.',
  },
  {
    quarter: 'Trimestre IV · Oct – Dic',
    focus: 'Evaluación e Impacto Anual',
    summary:
      'Medición de participación en las 5 dimensiones, gala de reconocimientos SerPAT y cierre del plan anual.',
  },
];

const AREA_SCOPE_DETAILS: Record<
  SerpatArea,
  { focus: string; beneficiaries: string; actions: string }
> = {
  'Patología Quirúrgica': {
    focus: 'Dimensión física y mental ante alta carga diagnóstica en macro y microscopía',
    beneficiaries: 'Médicos patólogos y personal asistencial de patología quirúrgica',
    actions:
      'Pausas visuales programadas, reconocimiento por oportunidad diagnóstica, bienestar financiero y espacios familiares.',
  },
  Histotecnología: {
    focus: 'Cuidado osteomuscular en microtomía, tinción, bioseguridad y cohesión social',
    beneficiaries: 'Citohistotecnólogos, histotecnólogos y auxiliares de procesamiento',
    actions:
      'Descarga cervical y de muñeca, incentivos por bioseguridad, talleres financieros y pausas activas.',
  },
  Citología: {
    focus: 'Fatiga visual en lectura continua, salud mental y balance trabajo-familia',
    beneficiaries: 'Citotecnólogos y especialistas de tamizaje citológico',
    actions:
      'Regla 20-20-20 guiada, rotación saludable de pausas y reconocimientos por precisión y calidad.',
  },
  Inmunohistoquímica: {
    focus: 'Precisión en protocolos complejos, formación continua e integración social',
    beneficiaries: 'Profesionales especializados y equipo técnico de IHQ',
    actions:
      'Becas de actualización por puntos, seguimiento de clima de equipo y equilibrio personal-familiar.',
  },
  'Logística y Muestras': {
    focus: 'Ergonomía en transporte, seguridad vial, bienestar físico y estabilidad financiera',
    beneficiaries: 'Personal de recepción, embalaje y transporte de muestras',
    actions:
      'Higiene postural, hidratación activa, educación financiera e incentivos por trazabilidad sin novedades.',
  },
  'Administración y Calidad': {
    focus: 'Desconexión laboral, ergonomía en pantalla, clima social y seguimiento integral',
    beneficiaries: 'Talento Humano, Calidad, Facturación y Atención al Usuario',
    actions:
      'Desconexión laboral efectiva, liderazgo saludable y articulación de las 5 dimensiones en toda la empresa.',
  },
};

interface VideoTutorialScene {
  id: string;
  step: string;
  title: string;
  targetTab: AnnualTab;
  navigationHint: string;
  narrationScript: string;
  poseSequence: CharacterPoseId[];
}

const VIDEO_TUTORIAL_SCENES: VideoTutorialScene[] = [
  {
    id: 'escena-1-intro',
    step: '01',
    title: 'Bienvenida al Plan Anual (Módulo 4)',
    targetTab: 'completo',
    navigationHint: 'Pestañas superiores · Vista completa y 01. Introducción',
    narrationScript:
      '¡Hola! Soy tu guía de bienestar en SerPAT. Justo después del Manual entramos al Módulo 4: Programa Anual de Bienestar Social Laboral, Incentivos y Reconocimientos. Usa las pestañas superiores para ver el plan completo o saltar directo a Introducción, Objetivo General, Alcance o Semáforo 3D.',
    poseSequence: ['saludo', 'explicando', 'motivada'],
  },
  {
    id: 'escena-2-dimensiones',
    step: '02',
    title: 'Explora las 5 Dimensiones del Bienestar',
    targetTab: 'introduccion',
    navigationHint: 'Sección 01 · Botones Física, Mental, Financiera, Social y Familiar',
    narrationScript:
      'En la sección uno encontrarás nuestro explorador interactivo de las cinco dimensiones del bienestar: física, mental, financiera, social y familiar. Haz clic sobre cualquier botón o tarjeta para descubrir sus actividades programadas durante el año en SerPAT.',
    poseSequence: ['educativa', 'mostrando', 'aprobacion'],
  },
  {
    id: 'escena-3-objetivo',
    step: '03',
    title: 'Objetivo General y 4 Trimestres',
    targetTab: 'objetivo',
    navigationHint: 'Sección 02 · Despliegue Trimestral y Calendario 3D',
    narrationScript:
      'En la sección dos consultas el Objetivo General del Plan Anual y cómo se ejecuta paso a paso en los cuatro trimestres, desde el diagnóstico inicial hasta el cierre y la gala de reconocimientos. También puedes saltar directo al Calendario 3D desde su enlace superior.',
    poseSequence: ['concentracion', 'explicando', 'motivada'],
  },
  {
    id: 'escena-4-alcance',
    step: '04',
    title: 'Alcance por las 6 Áreas de SerPAT',
    targetTab: 'alcance',
    navigationHint: 'Sección 03 · Selector de Patología Quirúrgica a Administración',
    narrationScript:
      'En la sección tres de Alcance toca cualquiera de las seis áreas de SerPAT, como Patología Quirúrgica, Histotecnología, Citología, Inmunohistoquímica, Logística o Administración y Calidad, para conocer a quién cubre y sus acciones específicas.',
    poseSequence: ['mostrando', 'educativa', 'motivada'],
  },
  {
    id: 'escena-5-semaforo',
    step: '05',
    title: 'Semáforo Interactivo 3D y Cronograma',
    targetTab: 'semaforo',
    navigationHint: 'Sección 04 · Semáforo 3D, Filtros y Articulación al Cronograma',
    narrationScript:
      '¡Y en la sección cuatro tienes nuestro Semáforo Interactivo en 3D! Sus luces verde, amarilla o roja cambian en vivo según el cumplimiento de las actividades del plan anual. Filtra por trimestre, marca cada actividad como pendiente, en curso o cumplida y agrega nuevas actividades para articularlas con el cronograma anual.',
    poseSequence: ['concentracion', 'aprobacion', 'despedida'],
  },
];

export function ProgramaAnualModule({
  onNavigate,
  onStartTutorial,
}: ProgramaAnualModuleProps) {
  const { showToast } = useSerpatToast();
  const [activeTab, setActiveTab] = useState<AnnualTab>('completo');
  const [selectedDimensionId, setSelectedDimensionId] =
    useState<DimensionAnualItem['id']>('fisica');
  const [selectedProgramFilter, setSelectedProgramFilter] = useState<
    'todas' | ProgramaDimensionId
  >('todas');
  const [selectedAllyCategory, setSelectedAllyCategory] = useState<
    'Todas' | StrategicAllyCategory
  >('Todas');
  const [selectedArea, setSelectedArea] = useState<SerpatArea>(SERPAT_AREAS[0]);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voiceLoading, setVoiceLoading] = useState(false);
  const [autoAdvanceScenes, setAutoAdvanceScenes] = useState(true);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cachedAudioUrlsRef = useRef<Map<string, string>>(new Map());
  const abortRef = useRef<AbortController | null>(null);

  const currentScene = VIDEO_TUTORIAL_SCENES[sceneIdx] || VIDEO_TUTORIAL_SCENES[0];

  const showSection = (tab: Exclude<AnnualTab, 'completo'>) =>
    activeTab === 'completo' || activeTab === tab;

  const activeDimension =
    FIVE_DIMENSIONS_PLAN.find((d) => d.id === selectedDimensionId) ||
    FIVE_DIMENSIONS_PLAN[0];
  const areaDetail = AREA_SCOPE_DETAILS[selectedArea];

  const filteredPrograms =
    selectedProgramFilter === 'todas'
      ? PROGRAMAS_ANUALES
      : PROGRAMAS_ANUALES.filter((p) => p.id === selectedProgramFilter);

  const filteredAllies =
    selectedAllyCategory === 'Todas'
      ? STRATEGIC_ALLIES_BOGOTA
      : STRATEGIC_ALLIES_BOGOTA.filter((a) => a.category === selectedAllyCategory);

  function handleDownloadWordFormat() {
    const filename = downloadProgramaAnualWordDoc();
    showToast({
      title: 'Formato Programa Anual descargado',
      message: `Se descargó ${filename} con los 5 programas, 15 subprogramas y aliados en Bogotá.`,
      badge: 'Formato PA-BSL-01',
      variant: 'success',
    });
  }

  function handleDownloadExcelFormat() {
    const filename = downloadProgramaAnualExcelXls();
    showToast({
      title: 'Matriz Excel del Plan Anual descargada',
      message: `Se descargó ${filename} con el desglose de programas, subprogramas y aliados.`,
      badge: 'Excel PA-BSL-01',
      variant: 'success',
    });
  }

  function handleDownloadAlliesConsolidado() {
    const filename = downloadAliadosEstrategicosConsolidado();
    showToast({
      title: 'Consolidado de Aliados Estratégicos descargado',
      message: `Se descargó ${filename} con ${STRATEGIC_ALLIES_BOGOTA.length} entidades gratuitas en Bogotá y sus enlaces oficiales.`,
      badge: 'Aliados Bogotá',
      variant: 'success',
    });
  }

  const stopGuideVoice = useCallback(() => {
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

  const playSceneVoice = useCallback(
    async (targetIdx: number) => {
      stopGuideVoice();
      const scene = VIDEO_TUTORIAL_SCENES[targetIdx] || VIDEO_TUTORIAL_SCENES[0];
      setSceneIdx(targetIdx);

      const handleSceneEnded = () => {
        setIsSpeaking(false);
        if (autoAdvanceScenes && targetIdx < VIDEO_TUTORIAL_SCENES.length - 1) {
          void playSceneVoice(targetIdx + 1);
        }
      };

      const runBrowserFallback = () => {
        void speakLatinFemaleFallback({
          script: scene.narrationScript,
          rate: 0.98,
          pitch: 1.08,
          onStart: () => {
            setVoiceLoading(false);
            setIsSpeaking(true);
          },
          onEnd: handleSceneEnded,
          onError: () => {
            setVoiceLoading(false);
            setIsSpeaking(false);
          },
        });
      };

      const playAudioUrl = (url: string) => {
        const audio = new Audio(url);
        audioRef.current = audio;
        audio.onplay = () => {
          setIsSpeaking(true);
          setVoiceLoading(false);
        };
        audio.onended = handleSceneEnded;
        audio.onerror = () => {
          setIsSpeaking(false);
          setVoiceLoading(false);
          runBrowserFallback();
        };
        audio.play().catch((err) => {
          setVoiceLoading(false);
          setIsSpeaking(false);
          if ((err as Error)?.name !== 'NotAllowedError') {
            runBrowserFallback();
          }
        });
      };

      const cached = cachedAudioUrlsRef.current.get(scene.id);
      if (cached) {
        playAudioUrl(cached);
        return;
      }

      setVoiceLoading(true);
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch('/api/tutorial/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: scene.narrationScript }),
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
        cachedAudioUrlsRef.current.set(scene.id, objectUrl);
        playAudioUrl(objectUrl);
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        setVoiceLoading(false);
        runBrowserFallback();
      }
    },
    [autoAdvanceScenes, stopGuideVoice]
  );

  useEffect(() => {
    return () => {
      stopGuideVoice();
      cachedAudioUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      cachedAudioUrlsRef.current.clear();
    };
  }, [stopGuideVoice]);

  return (
    <section id="programa-anual" className="py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Institutional Cover Header + Animated Woman Audiovisual Guide */}
        <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#EEF4F9]">
            <div className="flex items-center gap-3">
              <img
                src={SERPAT_LOGO_URL}
                alt="SerPAT Servicios de Patología S.A.S."
                referrerPolicy="no-referrer"
                className="h-9 w-auto object-contain"
              />
              <div>
                <p className="text-xs font-bold text-[#0B436E]">
                  SERPAT SERVICIOS DE PATOLOGÍA S.A.S.
                </p>
                <p className="text-xs text-[#52677A]">
                  Módulo 4 · Plan Anual de Bienestar Social Laboral
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-[#52677A] tabular-nums">
              <span>CÓDIGO: PA-BSL-01</span>
              <span aria-hidden="true">·</span>
              <span>5 DIMENSIONES DEL BIENESTAR</span>
              <span aria-hidden="true">·</span>
              <span>VERSIÓN: 01</span>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <p className="text-xs font-semibold text-[#8C6D46]">
                  Documento Rector Anual de Bienestar e Incentivos
                </p>
                <h1
                  className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F2740] tracking-tight leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  PROGRAMA ANUAL DE BIENESTAR SOCIAL LABORAL, INCENTIVOS Y RECONOCIMIENTOS
                </h1>
                <p className="text-sm sm:text-base text-[#52677A] leading-relaxed max-w-2xl">
                  Hoja de ruta anual diseñada para materializar el cuidado integral, la motivación y el reconocimiento de cada colaborador de SERPAT Servicios de Patología S.A.S., abordando las cinco dimensiones del bienestar: física, mental, financiera, social y familiar.
                </p>
              </div>

              <div className="space-y-4">
                {/* Direct Download Buttons for Formato Programa Anual & Consolidado de Aliados */}
                <div className="pt-1 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleDownloadWordFormat}
                    className="min-h-[42px] px-[18px] py-[10px] rounded-[6px] bg-[#198754] hover:bg-[#157347] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <FileDown className="w-4 h-4 shrink-0" />
                    <span>Descargar Programa Anual de Bienestar</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadExcelFormat}
                    className="min-h-[42px] px-[18px] py-[10px] rounded-[6px] bg-[#0B436E] hover:bg-[#1A659E] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <FileSpreadsheet className="w-4 h-4 shrink-0" />
                    <span>Descargar Matriz Excel (.xls)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadAlliesConsolidado}
                    className="min-h-[42px] px-[18px] py-[10px] rounded-[6px] bg-[#8C6D46] hover:bg-[#745938] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Handshake className="w-4 h-4 shrink-0" />
                    <span>Descargar Consolidado de Aliados Estratégicos</span>
                  </button>
                </div>

                {/* Interactive section filter */}
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'completo', label: 'Vista completa (Adelanto)' },
                      { id: 'introduccion', label: '01. Introducción y 5 Dimensiones' },
                      { id: 'objetivo', label: '02. Objetivo General' },
                      { id: 'alcance', label: '03. Alcance' },
                      { id: 'programas', label: '04. Programas, Subprogramas y Aliados' },
                      { id: 'aliados', label: '05. Consolidado Aliados Bogotá' },
                      { id: 'semaforo', label: '06. Semáforo 3D de Cumplimiento' },
                    ] as Array<{ id: AnnualTab; label: string }>
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activeTab === tab.id
                          ? 'bg-[#0B436E] text-white'
                          : 'bg-[#EEF4F9] text-[#52677A] hover:text-[#0B436E]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                {/* Direct cross-module links */}
                <div className="pt-1 flex flex-wrap items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => onNavigate('manual')}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#FAF6F0] border border-[#D8C3A5] text-[#0B436E] font-semibold hover:bg-[#F2E9DB] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <BookOpen className="w-4 h-4 text-[#8C6D46]" />
                    <span>Ver Manual MD-PP-01</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('incentivos')}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F8FAFC] border border-[#DCE7F0] text-[#0B436E] font-semibold hover:bg-[#EEF4F9] transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <Award className="w-4 h-4 text-[#0B436E]" />
                    <span>Explorar Incentivos</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Audiovisual Video Tutorial Card: Latina doctor guiding navigation route in Latin Spanish female voice */}
            <div className="lg:col-span-5 bg-[#FAF6F0] border border-[#E5D7C3] rounded-2xl p-5 flex flex-col justify-between gap-3.5">
              <div className="w-full flex items-center justify-between gap-2 text-[11px] font-semibold text-[#8C6D46]">
                <span className="inline-flex items-center gap-1.5">
                  <Video className="w-3.5 h-3.5 text-[#0B436E]" />
                  <span>Video Tutorial · Módulo 4</span>
                </span>
                <span>Mujer español latino</span>
              </div>

              {/* Scene selector pills */}
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
                {VIDEO_TUTORIAL_SCENES.map((sc, idx) => (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(sc.targetTab);
                      if (isSpeaking) {
                        void playSceneVoice(idx);
                      } else {
                        setSceneIdx(idx);
                      }
                    }}
                    className={`min-h-[34px] px-2 py-1 rounded-lg text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                      idx === sceneIdx
                        ? 'bg-[#0B436E] text-white'
                        : 'bg-white border border-[#E5D7C3] text-[#52677A] hover:text-[#0B436E]'
                    }`}
                  >
                    Escena {sc.step}
                  </button>
                ))}
              </div>

              <div className="rounded-xl bg-white border border-[#E5D7C3] p-3 flex flex-col items-center text-center gap-2">
                <CharacterAnimator
                  poseSequence={currentScene.poseSequence}
                  isSpeaking={isSpeaking}
                  useMedicaAvatar
                  size="md"
                />
                <div className="w-full text-left border-t border-[#EEF4F9] pt-2.5 space-y-1">
                  <p className="text-[11px] font-bold text-[#0B436E]">
                    {currentScene.step}. {currentScene.title}
                  </p>
                  <p className="text-[11px] font-medium text-[#8C6D46]">
                    {currentScene.navigationHint}
                  </p>
                  <p className="text-xs text-[#274059] leading-relaxed">
                    “{currentScene.narrationScript}”
                  </p>
                </div>
              </div>

              <div className="w-full flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={sceneIdx === 0}
                    onClick={() => {
                      const prev = Math.max(0, sceneIdx - 1);
                      setActiveTab(VIDEO_TUTORIAL_SCENES[prev].targetTab);
                      if (isSpeaking) void playSceneVoice(prev);
                      else setSceneIdx(prev);
                    }}
                    aria-label="Escena anterior"
                    className="min-h-[38px] min-w-[38px] rounded-xl bg-white border border-[#D8C3A5] text-[#0B436E] disabled:opacity-40 flex items-center justify-center hover:bg-[#F2E9DB] cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    disabled={voiceLoading}
                    onClick={() =>
                      isSpeaking ? stopGuideVoice() : void playSceneVoice(sceneIdx)
                    }
                    className={`min-h-[38px] px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60 ${
                      isSpeaking
                        ? 'bg-[#0B436E] text-white hover:bg-[#1A659E]'
                        : 'bg-white border border-[#D8C3A5] text-[#0B436E] hover:bg-[#F2E9DB]'
                    }`}
                  >
                    {isSpeaking ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Detener</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 text-[#8C6D46]" />
                        <span>
                          {voiceLoading ? 'Cargando voz...' : 'Reproducir guía'}
                        </span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={sceneIdx === VIDEO_TUTORIAL_SCENES.length - 1}
                    onClick={() => {
                      const next = Math.min(VIDEO_TUTORIAL_SCENES.length - 1, sceneIdx + 1);
                      setActiveTab(VIDEO_TUTORIAL_SCENES[next].targetTab);
                      if (isSpeaking) void playSceneVoice(next);
                      else setSceneIdx(next);
                    }}
                    aria-label="Siguiente escena"
                    className="min-h-[38px] min-w-[38px] rounded-xl bg-white border border-[#D8C3A5] text-[#0B436E] disabled:opacity-40 flex items-center justify-center hover:bg-[#F2E9DB] cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {onStartTutorial && (
                  <button
                    type="button"
                    onClick={() => {
                      stopGuideVoice();
                      onStartTutorial(4);
                    }}
                    className="min-h-[38px] px-3 py-2 rounded-xl bg-[#0B436E] text-white text-xs font-semibold hover:bg-[#1A659E] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <PlayCircle className="w-3.5 h-3.5" />
                    <span>Tutorial completo</span>
                  </button>
                )}
              </div>

              <label className="flex items-center justify-end gap-2 text-[11px] text-[#52677A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoAdvanceScenes}
                  onChange={(e) => setAutoAdvanceScenes(e.target.checked)}
                  className="accent-[#0B436E]"
                />
                <span>Avanzar escenas automáticamente</span>
              </label>
            </div>
          </div>
        </div>

        {/* 1. INTRODUCCIÓN + LAS 5 DIMENSIONES DEL BIENESTAR */}
        {showSection('introduccion') && (
          <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-10 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#EEF4F9]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EEF4F9] text-[#0B436E] flex items-center justify-center shrink-0">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#8C6D46]">
                    Sección 01 · Marco Anual y Enfoque Integral
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2740]">
                    INTRODUCCIÓN Y LAS 5 DIMENSIONES DEL BIENESTAR
                  </h2>
                </div>
              </div>
              <span className="text-xs font-mono text-[#52677A]">
                Física · Mental · Financiera · Social · Familiar
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-6 space-y-4 text-sm sm:text-base text-[#274059] leading-relaxed max-w-prose">
                <p>
                  En{' '}
                  <strong className="text-[#0F2740]">
                    SERPAT SERVICIOS DE PATOLOGÍA S.A.S.
                  </strong>
                  , el talento humano constituye el eje esencial para garantizar diagnósticos oportunos, confiables y seguros en cada proceso clínico y operativo. La labor minuciosa del laboratorio exige alta concentración visual, precisión técnica, cumplimiento estricto de bioseguridad y coordinación continua entre equipos.
                </p>
                <p>
                  El presente{' '}
                  <strong className="text-[#0B436E]">
                    Programa Anual de Bienestar Social Laboral, Incentivos y Reconocimientos
                  </strong>{' '}
                  da continuidad operativa al Manual MD-PP-01, estructurando acciones concretas durante todo el año alrededor de{' '}
                  <strong className="text-[#0F2740]">
                    cinco dimensiones complementarias: física, mental, financiera, social y familiar
                  </strong>
                  .
                </p>
                <p>
                  De esta manera, la organización articula la prevención en salud, el cuidado emocional, la estabilidad económica del hogar, la convivencia armónica y el equilibrio familiar con un sistema transparente de incentivos y reconocimiento oportuno.
                </p>
              </div>

              {/* Interactive 5 Dimensions Explorer */}
              <div className="lg:col-span-6 rounded-2xl bg-[#F8FAFC] border border-[#DCE7F0] p-6 space-y-5">
                <div>
                  <p className="text-xs font-bold text-[#0B436E]">
                    LAS 5 DIMENSIONES DEL PROGRAMA ANUAL
                  </p>
                  <p className="mt-1 text-xs text-[#52677A]">
                    Selecciona cada dimensión para consultar cómo se aborda durante el año en SerPAT.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {FIVE_DIMENSIONS_PLAN.map((dim) => {
                    const Icon = dim.icon;
                    const active = dim.id === activeDimension.id;
                    return (
                      <button
                        key={dim.id}
                        type="button"
                        onClick={() => setSelectedDimensionId(dim.id)}
                        className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#0B436E] text-white'
                            : 'bg-white border border-[#DCE7F0] text-[#52677A] hover:text-[#0B436E]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span>{dim.name.replace('Dimensión ', '')}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-4 border-t border-[#DCE7F0] space-y-3">
                  <div>
                    <p className="font-mono text-xs font-bold text-[#8C6D46] tabular-nums">
                      {activeDimension.code} {activeDimension.name}
                    </p>
                    <h3 className="mt-0.5 font-display text-base font-bold text-[#0F2740]">
                      {activeDimension.tagline}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[#274059] leading-relaxed">
                    {activeDimension.description}
                  </p>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-[#52677A] list-disc pl-5">
                    {activeDimension.annualActions.map((act, i) => (
                      <li key={i}>{act}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Summary 5-Column Strip of the 5 Dimensions */}
            <div className="pt-4 border-t border-[#EEF4F9] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {FIVE_DIMENSIONS_PLAN.map((dim) => {
                const Icon = dim.icon;
                const isSelected = dim.id === activeDimension.id;
                return (
                  <button
                    key={dim.id}
                    type="button"
                    onClick={() => setSelectedDimensionId(dim.id)}
                    className={`rounded-2xl p-4 text-left border transition-colors cursor-pointer space-y-2 ${
                      isSelected
                        ? 'bg-[#FAF6F0] border-[#D8C3A5]'
                        : 'bg-[#F8FAFC] border-[#DCE7F0] hover:bg-[#EEF4F9]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-[#8C6D46] tabular-nums">
                        {dim.code}
                      </span>
                      <Icon className="w-4 h-4 text-[#0B436E] shrink-0" />
                    </div>
                    <h3 className="font-display text-sm font-bold text-[#0F2740]">
                      {dim.name}
                    </h3>
                    <p className="text-xs text-[#52677A] leading-relaxed">
                      {dim.tagline}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. OBJETIVO GENERAL DEL PLAN ANUAL */}
        {showSection('objetivo') && (
          <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-10 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#EEF4F9]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FAF6F0] text-[#8C6D46] flex items-center justify-center shrink-0">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#8C6D46]">
                    Sección 02 · Propósito Central de la Vigencia
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2740]">
                    OBJETIVO GENERAL DEL PLAN ANUAL
                  </h2>
                </div>
              </div>
              <span className="text-xs font-mono text-[#52677A]">
                Ciclo Anual de 4 Trimestres
              </span>
            </div>

            <div className="rounded-2xl bg-[#FAF6F0] border border-[#E5D7C3] p-6 sm:p-8 space-y-3">
              <p className="text-xs font-bold text-[#8C6D46]">
                OBJETIVO GENERAL
              </p>
              <p className="text-base sm:text-lg text-[#0F2740] font-medium leading-relaxed max-w-4xl">
                Planificar, ejecutar y evaluar de manera sistemática y participativa las actividades anuales de bienestar social laboral, incentivos y reconocimientos en SERPAT SERVICIOS DE PATOLOGÍA S.A.S., integrando las dimensiones física, mental, financiera, social y familiar para fortalecer la salud integral, la tranquilidad económica, el clima organizacional y el sentido de pertenencia de todos los colaboradores durante la vigencia anual.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs font-bold text-[#0B436E]">
                  DESPLIEGUE PROGRESIVO DEL PLAN EN EL AÑO
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('calendario')}
                  className="text-xs font-semibold text-[#0B436E] hover:text-[#1A659E] inline-flex items-center gap-1 cursor-pointer"
                >
                  <CalendarCheck2 className="w-3.5 h-3.5" />
                  <span>Ver fechas en Calendario 3D</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {QUARTERLY_ROADMAP.map((item) => (
                  <div
                    key={item.quarter}
                    className="rounded-2xl bg-[#F8FAFC] border border-[#DCE7F0] p-5 space-y-2"
                  >
                    <p className="font-mono text-xs font-bold text-[#8C6D46] tabular-nums">
                      {item.quarter}
                    </p>
                    <h3 className="font-display text-sm font-bold text-[#0F2740]">
                      {item.focus}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#52677A] leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 3. ALCANCE */}
        {showSection('alcance') && (
          <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-10 space-y-8">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#EEF4F9]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EEF4F9] text-[#0B436E] flex items-center justify-center shrink-0">
                  <Compass className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#8C6D46]">
                    Sección 03 · Cobertura Organizacional y Territorial
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2740]">
                    ALCANCE DEL PROGRAMA ANUAL
                  </h2>
                </div>
              </div>
              <span className="text-xs font-mono text-[#52677A]">
                100% de las Áreas SerPAT
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-6 space-y-4 text-sm sm:text-base text-[#274059] leading-relaxed">
                <p>
                  El{' '}
                  <strong className="text-[#0F2740]">
                    Programa Anual de Bienestar Social Laboral, Incentivos y Reconocimientos
                  </strong>{' '}
                  aplica a la totalidad de los colaboradores vinculados a{' '}
                  <strong className="text-[#0B436E]">
                    SERPAT SERVICIOS DE PATOLOGÍA S.A.S.
                  </strong>{' '}
                  en sus áreas asistenciales, técnicas, logísticas y administrativas, abarcando las cinco dimensiones del bienestar desde el ingreso del trabajador hasta el cierre anual de evaluación y reconocimientos.
                </p>

                <div className="pt-2 divide-y divide-[#EEF4F9] border-t border-[#EEF4F9]">
                  <div className="py-3.5 flex items-start gap-3">
                    <Users className="w-4 h-4 text-[#0B436E] shrink-0 mt-1" />
                    <div>
                      <p className="text-xs font-bold text-[#0F2740]">
                        Población Beneficiaria
                      </p>
                      <p className="mt-1 text-xs sm:text-sm text-[#52677A] leading-relaxed">
                        Médicos patólogos, citohistotecnólogos, histotecnólogos, citotecnólogos, auxiliares de laboratorio, logística de muestras y equipo administrativo y de calidad.
                      </p>
                    </div>
                  </div>
                  <div className="py-3.5 flex items-start gap-3">
                    <Layers className="w-4 h-4 text-[#8C6D46] shrink-0 mt-1" />
                    <div>
                      <p className="text-xs font-bold text-[#0F2740]">
                        Cobertura Temporal, Dimensional y Normativa
                      </p>
                      <p className="mt-1 text-xs sm:text-sm text-[#52677A] leading-relaxed">
                        Rige durante toda la vigencia anual en las dimensiones física, mental, financiera, social y familiar, articulado con el Manual MD-PP-01, el SG-SST y la normativa colombiana vigente.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Interactive Area Scope Explorer */}
              <div className="lg:col-span-6 rounded-2xl bg-[#F8FAFC] border border-[#DCE7F0] p-6 space-y-5">
                <div>
                  <p className="text-xs font-bold text-[#0B436E]">
                    CONSULTAR ALCANCE POR ÁREA DEL LABORATORIO
                  </p>
                  <p className="mt-1 text-xs text-[#52677A]">
                    Selecciona un área operativa para ver el enfoque específico del plan anual.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {SERPAT_AREAS.map((area) => (
                    <button
                      key={area}
                      type="button"
                      onClick={() => setSelectedArea(area)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        selectedArea === area
                          ? 'bg-[#0B436E] text-white'
                          : 'bg-white border border-[#DCE7F0] text-[#52677A] hover:text-[#0B436E]'
                      }`}
                    >
                      {area}
                    </button>
                  ))}
                </div>

                <div className="pt-4 border-t border-[#DCE7F0] space-y-3">
                  <h3 className="font-display text-base font-bold text-[#0F2740]">
                    {selectedArea}
                  </h3>
                  <div className="space-y-2.5 text-xs sm:text-sm">
                    <div>
                      <span className="font-semibold text-[#0B436E]">
                        Prioridad anual:{' '}
                      </span>
                      <span className="text-[#274059]">{areaDetail.focus}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#0B436E]">
                        Colaboradores cubiertos:{' '}
                      </span>
                      <span className="text-[#274059]">{areaDetail.beneficiaries}</span>
                    </div>
                    <div>
                      <span className="font-semibold text-[#0B436E]">
                        Acciones comprendidas:{' '}
                      </span>
                      <span className="text-[#274059]">{areaDetail.actions}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 04. DESGLOSE COMPLETO: LO QUE LLEVA EL DOCUMENTO + 5 PROGRAMAS Y 15 SUBPROGRAMAS */}
        {showSection('programas') && (
          <div className="space-y-8">
            {/* A. Lo que lleva el documento oficial PA-BSL-01 */}
            <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-10 space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#EEF4F9]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FAF6F0] border border-[#E5D7C3] text-[#0B436E] flex items-center justify-center shrink-0">
                    <ClipboardList className="w-5 h-5 text-[#8C6D46]" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#8C6D46]">
                      Sección 04 · Estructura Oficial del Formato {PA_DOCUMENT_META.code}
                    </p>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2740]">
                      LO QUE LLEVA EL DOCUMENTO PROGRAMA ANUAL DE BIENESTAR
                    </h2>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadWordFormat}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#198754] hover:bg-[#157347] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <FileDown className="w-4 h-4" />
                    <span>Descargar Formato (.doc)</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadExcelFormat}
                    className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0B436E] hover:bg-[#1A659E] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>Descargar Matriz (.xls)</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {DOCUMENT_SECTIONS_SPEC.map((chapter) => (
                  <article
                    key={chapter.number}
                    className="rounded-2xl bg-[#F8FAFC] border border-[#DCE7F0] p-5 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-lg bg-[#0B436E] text-white">
                          Cap. {chapter.number}
                        </span>
                        <span className="text-[11px] font-semibold text-[#8C6D46] truncate">
                          {chapter.linkedFormat}
                        </span>
                      </div>
                      <h3 className="font-display text-base font-bold text-[#0F2740] leading-snug">
                        {chapter.title}
                      </h3>
                      <p className="text-xs text-[#52677A] leading-relaxed">
                        {chapter.purpose}
                      </p>
                      <ul className="space-y-1.5 pt-1 text-xs text-[#274059]">
                        {chapter.contents.map((line, i) => (
                          <li key={i} className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#198754] shrink-0 mt-0.5" />
                            <span>{line}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </article>
                ))}
              </div>
            </div>

            {/* B. Desglose de cada Programa y Subprograma por Dimensión */}
            <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-10 space-y-6">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#EEF4F9]">
                <div>
                  <p className="text-xs font-semibold text-[#8C6D46]">
                    5 Programas Rectores · 15 Subprogramas Operativos
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2740]">
                    DESGLOSE DE PROGRAMAS Y SUBPROGRAMAS DE BIENESTAR
                  </h2>
                </div>

                {/* Dimension filter */}
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'todas', label: 'Todos (5)' },
                      { id: 'fisica', label: 'Física' },
                      { id: 'mental', label: 'Mental' },
                      { id: 'financiera', label: 'Financiera' },
                      { id: 'social', label: 'Social' },
                      { id: 'familiar', label: 'Familiar' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSelectedProgramFilter(f.id)}
                      className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                        selectedProgramFilter === f.id
                          ? 'bg-[#0B436E] text-white'
                          : 'bg-[#EEF4F9] text-[#52677A] hover:text-[#0B436E]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                {filteredPrograms.map((program) => (
                  <div
                    key={program.code}
                    className="rounded-3xl border border-[#DCE7F0] overflow-hidden"
                  >
                    {/* Program Banner */}
                    <div className="bg-[#0B436E] text-white p-5 sm:p-6 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono font-bold px-2.5 py-0.5 rounded-md bg-white/15">
                          {program.code} · {program.dimensionName}
                        </span>
                        <span className="text-[#E5D7C3] font-medium">
                          {program.legalBasis}
                        </span>
                      </div>
                      <h3 className="font-display text-lg sm:text-xl font-bold">
                        {program.programTitle}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#DCE7F0] leading-relaxed max-w-4xl">
                        <strong>Objetivo:</strong> {program.objective}
                      </p>
                    </div>

                    {/* 3 Subprograms Breakdown: Each Subprogram paired side-by-side with its Bogotá Free Strategic Allies */}
                    <div className="bg-[#F8FAFC] p-5 sm:p-6 space-y-4">
                      {program.subprograms.map((sub) => {
                        const subAllies = getAlliesForSubprogram(sub.allyIds);
                        return (
                          <article
                            key={sub.code}
                            className="rounded-2xl bg-white border border-[#DCE7F0] p-5 grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch"
                          >
                            {/* Left: Subprograma Complete Breakdown */}
                            <div className="lg:col-span-7 flex flex-col justify-between gap-4">
                              <div className="space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-mono text-xs font-bold text-[#0B436E] bg-[#EEF4F9] px-2.5 py-0.5 rounded-md">
                                    {sub.code}
                                  </span>
                                  <span className="font-mono text-[11px] font-bold text-[#8C6D46] bg-[#FAF6F0] border border-[#E5D7C3] px-2 py-0.5 rounded-md">
                                    {sub.quarters.join(' · ')}
                                  </span>
                                </div>

                                <div>
                                  <h4 className="font-display text-sm sm:text-base font-bold text-[#0F2740] leading-snug">
                                    {sub.name}
                                  </h4>
                                  <p className="mt-1 text-xs text-[#52677A] leading-relaxed">
                                    {sub.focus}
                                  </p>
                                </div>

                                <div className="space-y-1.5 pt-2 border-t border-[#EEF4F9]">
                                  <p className="text-[11px] font-bold text-[#0B436E]">
                                    ACTIVIDADES DEL SUBPROGRAMA
                                  </p>
                                  <ul className="space-y-1 text-xs text-[#274059] list-disc pl-4">
                                    {sub.activities.map((act, idx) => (
                                      <li key={idx}>{act}</li>
                                    ))}
                                  </ul>
                                </div>
                              </div>

                              <dl className="pt-3 border-t border-[#EEF4F9] grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 text-[11px] text-[#52677A]">
                                <div>
                                  <dt className="inline font-bold text-[#0F2740]">Público: </dt>
                                  <dd className="inline">{sub.targetGroup}</dd>
                                </div>
                                <div>
                                  <dt className="inline font-bold text-[#0F2740]">Frecuencia: </dt>
                                  <dd className="inline">{sub.periodicity}</dd>
                                </div>
                                <div>
                                  <dt className="inline font-bold text-[#0F2740]">Responsable: </dt>
                                  <dd className="inline text-[#0B436E] font-semibold">
                                    {sub.responsible}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="inline font-bold text-[#0F2740]">Recursos: </dt>
                                  <dd className="inline">{sub.resources}</dd>
                                </div>
                                <div>
                                  <dt className="inline font-bold text-[#0F2740]">Indicador y Meta: </dt>
                                  <dd className="inline">
                                    {sub.indicator} ·{' '}
                                    <strong className="text-[#198754]">{sub.targetGoal}</strong>
                                  </dd>
                                </div>
                                <div>
                                  <dt className="inline font-bold text-[#0F2740]">Evidencia: </dt>
                                  <dd className="inline text-[#8C6D46] font-medium">
                                    {sub.evidenceRecord}
                                  </dd>
                                </div>
                              </dl>
                            </div>

                            {/* Right (Al frente del subprograma): Aliados Estratégicos Gratuitos en Bogotá */}
                            <div className="lg:col-span-5 rounded-2xl bg-[#FAF6F0] border border-[#E5D7C3] p-4 flex flex-col justify-between gap-3">
                              <div className="space-y-2.5">
                                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#E5D7C3]">
                                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B436E]">
                                    <Handshake className="w-4 h-4 text-[#8C6D46]" />
                                    <span>Aliados Gratuitos en Bogotá ({sub.code})</span>
                                  </span>
                                  <span className="font-mono text-[11px] font-bold text-[#8C6D46]">
                                    {subAllies.length} entidades
                                  </span>
                                </div>

                                <div className="space-y-2.5">
                                  {subAllies.map((ally) => (
                                    <div
                                      key={ally.id}
                                      className="rounded-xl bg-white border border-[#E5D7C3] p-3 space-y-1.5"
                                    >
                                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                                        <span className="text-xs font-bold text-[#0F2740]">
                                          {ally.shortName}
                                        </span>
                                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-[#EEF4F9] text-[#0B436E]">
                                          {ally.category}
                                        </span>
                                      </div>
                                      <p className="text-[11px] text-[#52677A] leading-snug">
                                        {ally.freeSupport}
                                      </p>
                                      <a
                                        href={ally.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0B436E] hover:text-[#1A659E] underline decoration-[#0B436E]/40 underline-offset-2"
                                      >
                                        <span>Vincular / Visitar entidad</span>
                                        <ExternalLink className="w-3 h-3" />
                                      </a>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 05. CONSOLIDADO DE ALIADOS ESTRATÉGICOS GRATUITOS EN BOGOTÁ */}
        {showSection('aliados') && (
          <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-10 space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#EEF4F9]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FAF6F0] border border-[#E5D7C3] text-[#0B436E] flex items-center justify-center shrink-0">
                  <Building2 className="w-5 h-5 text-[#8C6D46]" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#8C6D46]">
                    Sección 05 · Cajas de Compensación, Alcaldías Locales, Entidades Distritales y Programas Estatales
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2740]">
                    CONSOLIDADO DE ALIADOS ESTRATÉGICOS GRATUITOS EN BOGOTÁ
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDownloadAlliesConsolidado}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#8C6D46] hover:bg-[#745938] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors shrink-0 cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Descargar Consolidado de Aliados Estratégicos</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs sm:text-sm text-[#52677A] max-w-3xl">
                Directorio institucional de entidades públicas, distritales, alcaldías locales y cajas de compensación familiar en Bogotá que brindan apoyo gratuito o cubierto por aportes legales para ejecutar los programas y subprogramas de bienestar de SERPAT.
              </p>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    'Todas',
                    'Caja de Compensación',
                    'Entidad Distrital',
                    'Alcaldías Locales',
                    'Programa Estatal',
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedAllyCategory(cat)}
                    className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                      selectedAllyCategory === cat
                        ? 'bg-[#0B436E] text-white'
                        : 'bg-[#EEF4F9] text-[#52677A] hover:text-[#0B436E]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#DCE7F0]">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="bg-[#EEF4F9] text-[#0F2740] border-b border-[#DCE7F0]">
                    <th className="px-4 py-3 font-display font-bold">Entidad Aliada</th>
                    <th className="px-4 py-3 font-display font-bold">Categoría</th>
                    <th className="px-4 py-3 font-display font-bold">Apoyo Gratuito en Bienestar</th>
                    <th className="px-4 py-3 font-display font-bold">Subprogramas</th>
                    <th className="px-4 py-3 font-display font-bold">Link de Vínculo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EEF4F9] bg-white">
                  {filteredAllies.map((ally) => (
                    <tr key={ally.id} className="align-top hover:bg-[#F8FAFC]">
                      <td className="px-4 py-3.5">
                        <p className="font-bold text-[#0F2740]">{ally.name}</p>
                        <p className="mt-0.5 text-[11px] text-[#52677A]">{ally.coverage}</p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <span className="inline-block px-2.5 py-1 rounded-lg bg-[#FAF6F0] border border-[#E5D7C3] text-[11px] font-bold text-[#8C6D46]">
                          {ally.category}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#274059] leading-relaxed max-w-md">
                        {ally.freeSupport}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[11px] font-semibold text-[#0B436E] whitespace-nowrap">
                        {ally.linkedSubprograms.join(', ')}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <a
                          href={ally.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[34px] px-3 py-1.5 rounded-lg bg-[#0B436E] hover:bg-[#1A659E] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                        >
                          <span>Ir al portal</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 06. Semáforo Interactivo 3D de Cumplimiento (Articulado al Futuro Cronograma) */}
        {showSection('semaforo') && <SemaforoCumplimiento3D />}
      </div>
    </section>
  );
}
