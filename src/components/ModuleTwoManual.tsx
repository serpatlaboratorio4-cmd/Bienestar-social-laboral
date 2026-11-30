import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  Compass,
  ExternalLink,
  FileDown,
  FileSpreadsheet,
  Scale,
  Search,
  Target,
} from 'lucide-react';
import { DimensionsAndDefinitions3DSection } from './DimensionsAndDefinitions3DSection';
import { ManualCharacterCanvas } from './ManualCharacterCanvas';
import {
  DetailedMatrixSection,
  Flowchart3DSection,
} from './MatrixAndFlowchartSection';
import { ResponsablesSection } from './ResponsablesSection';
import {
  MANUAL_WALKING_SCIENTIST_URL,
  PATTY_AVATAR_URL,
  SERPAT_LOGO_URL,
} from '../types';

type ManualTab =
  | 'todos'
  | 'introduccion'
  | 'objetivos'
  | 'alcance'
  | 'responsables'
  | 'definiciones'
  | 'normograma'
  | 'flujograma'
  | 'matriz';

const SPECIFIC_OBJECTIVES = [
  'Identificar las necesidades de bienestar de los trabajadores mediante la aplicación de encuestas, diagnósticos y mecanismos de participación, para diseñar actividades acordes con sus intereses.',
  'Estandarizar las actividades y procedimientos de Bienestar Laboral mediante la descripción secuencial de tareas, responsables y recursos necesarios, garantizando una ejecución organizada y uniforme.',
  'Coordinar las actividades de bienestar mediante cronogramas y asignación de responsabilidades para fomentar la participación y mejorar el clima laboral.',
  'Establecer mecanismos de seguimiento mediante indicadores, registros y evaluaciones de satisfacción para identificar oportunidades de mejora continua.',
  'Promover la participación de los trabajadores mediante estrategias de comunicación y divulgación para fortalecer la integración, motivación y sentido de pertenencia hacia la organización.',
];

interface NormogramaRow {
  id: string;
  norma: string;
  year: string;
  afectacion: string;
  accionEmpresa: string;
  shaded?: boolean;
  isAdded?: boolean;
  citas: Array<{
    label: string;
    url: string;
  }>;
}

const NORMOGRAMA_ROWS: NormogramaRow[] = [
  {
    id: 'ley-1010',
    norma: 'Ley 1010',
    year: '2006',
    afectacion:
      'Promueve el respeto, la dignidad y las buenas relaciones entre las personas, evitando situaciones de maltrato y acoso laboral',
    accionEmpresa:
      'Promover actividades de convivencia, establecer mecanismos para recibir quejas y prevenir situaciones de acoso laboral',
    citas: [
      {
        label: 'Secretaría del Senado — Ley 1010 de 2006',
        url: 'https://www.secretariasenado.gov.co/senado/basedoc/ley_1010_2006.html',
      },
    ],
  },
  {
    id: 'ley-1616',
    norma: 'Ley 1616 Salud Mental',
    year: '2013',
    afectacion:
      'Busca proteger y promover la salud mental, aspecto importante para el bienestar emocional y social de los trabajadores.',
    accionEmpresa:
      'Realizar actividades de promoción de la salud mental, prevención del estrés y sensibilización sobre el cuidado emocional.',
    shaded: true,
    citas: [
      {
        label: 'Secretaría del Senado — Ley 1616 de 2013',
        url: 'https://www.secretariasenado.gov.co/senado/basedoc/ley_1616_2013.html',
      },
    ],
  },
  {
    id: 'ley-1857',
    norma: 'Ley 1857',
    year: '2017',
    afectacion:
      'Promueve el fortalecimiento de los vínculos familiares y el acercamiento de los trabajadores con sus familias.',
    accionEmpresa:
      'Gestionar espacios de integración familiar, promover actividades de bienestar y facilitar la jornada semestral de integración familiar que establece la norma.',
    citas: [
      {
        label: 'Secretaría del Senado — Ley 1857 de 2017',
        url: 'https://www.secretariasenado.gov.co/senado/basedoc/ley_1857_2017.html',
      },
    ],
  },
  {
    id: 'ley-2191',
    norma: 'Ley 2191',
    year: '2022',
    afectacion:
      'Protege el tiempo de descanso y la vida personal y familiar, evitando requerimientos laborales fuera de la jornada.',
    accionEmpresa:
      'Establecer una política de desconexión laboral, respetar los horarios de descanso y definir mecanismos para presentar quejas.',
    citas: [
      {
        label: 'Secretaría del Senado — Ley 2191 de 2022',
        url: 'https://www.secretariasenado.gov.co/senado/basedoc/ley_2191_2022.html',
      },
    ],
  },
  {
    id: 'ley-2088',
    norma: 'Ley 2088',
    year: '2021',
    afectacion:
      'Regula el trabajo en casa en situaciones ocasionales, excepcionales o especiales, sin desmejorar las condiciones laborales.',
    accionEmpresa:
      'Establecer las condiciones para habilitar el trabajo en casa, realizar seguimiento y promover el equilibrio entre la vida laboral y personal.',
    citas: [
      {
        label: 'Secretaría del Senado — Ley 2088 de 2021',
        url: 'https://www.secretariasenado.gov.co/senado/basedoc/ley_2088_2021.html',
      },
    ],
  },
  {
    id: 'ley-1562',
    norma: 'Ley 1562 - Riesgos laborales',
    year: '2012',
    afectacion:
      'Relaciona el bienestar con la promoción de la salud y la prevención de accidentes y enfermedades laborales.',
    accionEmpresa:
      'Promover hábitos saludables, pausas activas, actividades de prevención y acciones que contribuyan al bienestar físico y mental.',
    citas: [
      {
        label: 'Secretaría del Senado — Ley 1562 de 2012',
        url: 'https://www.secretariasenado.gov.co/senado/basedoc/ley_1562_2012.html',
      },
    ],
  },
  {
    id: 'ley-1823',
    norma: 'Ley 1823 (Salas de Lactancia)',
    year: '2017',
    afectacion:
      'Promueve espacios adecuados para las trabajadoras que se encuentran en periodo de lactancia.',
    accionEmpresa:
      'Adecuar espacios para la extracción y conservación de leche materna cuando la empresa esté dentro de los requisitos de aplicación de la ley.',
    citas: [
      {
        label: 'Secretaría del Senado — Ley 1823 de 2017',
        url: 'https://www.secretariasenado.gov.co/senado/basedoc/ley_1823_2017.html',
      },
    ],
  },
  {
    id: 'decreto-1072',
    norma: 'Decreto 1072',
    year: '2015',
    afectacion:
      'Establece disposiciones del Sistema de Gestión de Seguridad y Salud en el Trabajo (SG-SST), incluyendo la promoción y protección de la salud de los trabajadores y contratistas',
    accionEmpresa:
      'Desarrollar actividades de prevención, capacitación, promoción de la salud y seguimiento a las condiciones de seguridad y bienestar.',
    citas: [
      {
        label: 'Función Pública — Decreto 1072 de 2015',
        url: 'https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=72173',
      },
    ],
  },
  {
    id: 'resolucion-2646',
    norma: 'Resolución 2646',
    year: '2008',
    afectacion:
      'Establece la identificación, evaluación, prevención e intervención de los factores de riesgo psicosocial que pueden afectar a los trabajadores.',
    accionEmpresa:
      'Identificar factores de riesgo psicosocial, realizar evaluaciones cuando corresponda y desarrollar actividades de intervención y prevención.',
    shaded: true,
    citas: [
      {
        label: 'Régimen Legal Bogotá — Resolución 2646 de 2008',
        url: 'https://www.alcaldiabogota.gov.co/sisjur/normas/Norma1.jsp?i=31607',
      },
    ],
  },
  {
    id: 'constitucion-25-53',
    norma: 'Constitución política de Colombia artículo 25 y 53',
    year: '1991',
    afectacion:
      'Protege el derecho al trabajo en condiciones dignas, justas y con garantías para las personas.',
    accionEmpresa:
      'Promover un ambiente laboral respetuoso, condiciones dignas y trato igualitario para quienes prestan sus servicios.',
    citas: [
      {
        label: 'Secretaría del Senado — Constitución Política 1991',
        url: 'https://www.secretariasenado.gov.co/senado/basedoc/constitucion_politica_1991.html',
      },
    ],
  },
  {
    id: 'ley-1822',
    norma: 'Ley 1822 (Licencia de Maternidad)',
    year: '2017',
    afectacion:
      'Modifica los artículos 236 y 239 del Código Sustantivo del Trabajo ampliando la licencia remunerada de maternidad de 14 a 18 semanas y reforzando el fuero de protección laboral.',
    accionEmpresa:
      'Garantizar el disfrute íntegro de las 18 semanas de licencia remunerada, proteger la estabilidad laboral reforzada y coordinar el acompañamiento de bienestar en el reintegro.',
    shaded: true,
    isAdded: true,
    citas: [
      {
        label: 'Secretaría del Senado — Ley 1822 de 2017',
        url: 'https://www.secretariasenado.gov.co/senado/basedoc/ley_1822_2017.html',
      },
    ],
  },
  {
    id: 'ley-2114',
    norma: 'Ley 2114 (Licencia Parental Compartida y Paternidad)',
    year: '2021',
    afectacion:
      'Complementa la protección a la maternidad y primera infancia ampliando la licencia de paternidad, creando la licencia parental compartida y la licencia flexible de tiempo parcial.',
    accionEmpresa:
      'Facilitar los acuerdos de licencia parental compartida o flexible de medio tiempo, respetar las licencias remuneradas y evitar prácticas discriminatorias en selección o permanencia.',
    isAdded: true,
    citas: [
      {
        label: 'Secretaría del Senado — Ley 2114 de 2021',
        url: 'https://www.secretariasenado.gov.co/senado/basedoc/ley_2114_2021.html',
      },
    ],
  },
  {
    id: 'ley-2306',
    norma: 'Ley 2306 (Descanso Remunerado de Lactancia)',
    year: '2023',
    afectacion:
      'Modifica el artículo 238 del CST ampliando el descanso remunerado de lactancia: dos pausas de 30 minutos diarios los primeros 6 meses y una pausa de 30 minutos hasta los 2 años de edad del menor.',
    accionEmpresa:
      'Conceder los descansos diarios remunerados por lactancia sin descuento salarial hasta los 2 años del menor y garantizar espacios dignos y libres de discriminación.',
    shaded: true,
    isAdded: true,
    citas: [
      {
        label: 'Secretaría del Senado — Ley 2306 de 2023',
        url: 'https://www.secretariasenado.gov.co/senado/basedoc/ley_2306_2023.html',
      },
    ],
  },
  {
    id: 'ley-50-art-21',
    norma: 'Ley 50 Art. 21 / Ley 2101 (2 Horas de Bienestar)',
    year: '1990 / 2021',
    afectacion:
      'Dispone que en empresas con más de 50 trabajadores en jornada de 48 horas semanales, 2 horas de dicha jornada se dediquen a actividades recreativas, culturales, deportivas o de capacitación (con ajuste gradual de jornada por Ley 2101 de 2021).',
    accionEmpresa:
      'Programar y destinar espacios periódicos o acumulados de recreación, deporte, cultura y capacitación para el bienestar integral del trabajador sin afectar su salario.',
    isAdded: true,
    citas: [
      {
        label: 'Secretaría del Senado — Ley 50 de 1990 (Art. 21)',
        url: 'https://www.secretariasenado.gov.co/senado/basedoc/ley_0050_1990.html',
      },
      {
        label: 'Función Pública — Ley 2101 de 2021',
        url: 'https://www.funcionpublica.gov.co/eva/gestornormativo/norma.php?i=166195',
      },
    ],
  },
];

export function ModuleTwoManual() {
  const [activeTab, setActiveTab] = useState<ManualTab>('todos');
  const [showFullIntro, setShowFullIntro] = useState(false);
  const [normaSearch, setNormaSearch] = useState('');

  const filteredNormograma = useMemo(() => {
    const q = normaSearch.trim().toLowerCase();
    if (!q) return NORMOGRAMA_ROWS;
    return NORMOGRAMA_ROWS.filter(
      (row) =>
        row.norma.toLowerCase().includes(q) ||
        row.year.toLowerCase().includes(q) ||
        row.afectacion.toLowerCase().includes(q) ||
        row.accionEmpresa.toLowerCase().includes(q)
    );
  }, [normaSearch]);

  const showSection = (tab: Exclude<ManualTab, 'todos'>) =>
    activeTab === 'todos' || activeTab === tab;

  return (
    <section id="manual" className="py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Institutional Header & Cover Card */}
        <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-10">
          {/* Document Control Table Header (from Sheet MD-PP-01) */}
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
                  Módulo 3 · Terminología, Lineamientos y Cultura Organizacional
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-[#52677A] tabular-nums">
              <span>CÓDIGO: MD-PP-01</span>
              <span aria-hidden="true">·</span>
              <span>VERSIÓN: 01</span>
              <span aria-hidden="true">·</span>
              <span>FECHA: 09/09/2026</span>
            </div>
          </div>

          {/* Main Module Title + Animated 4-Character Cover */}
          <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <p className="text-xs font-semibold text-[#8C6D46]">
                Documento Oficial de Procedimientos
              </p>
              <h1
                className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F2740] tracking-tight leading-tight"
                style={{ textWrap: 'balance' }}
              >
                MANUAL DE BIENESTAR SOCIAL LABORAL/INCENTIVOS Y RECONOCIMIENTOS
              </h1>
              <p className="text-sm sm:text-base text-[#52677A] leading-relaxed">
                Marco normativo y humano creado para acompañar a los colaboradores de SerPAT Servicios de Patología. Explora la introducción sintetizada, objetivos, alcance, justificación y glosario institucional.
              </p>

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <a
                  href="https://drive.google.com/uc?export=download&id=18Z0qVdxeuK6gUyifxFYCS9ReK53YfSKs"
                  target="_blank"
                  rel="noopener noreferrer"
                  download
                  className="px-[18px] py-[10px] rounded-[6px] bg-[#198754] hover:bg-[#157347] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 no-underline transition-colors"
                >
                  <FileSpreadsheet className="w-4 h-4 shrink-0" />
                  <span>Manual descargar documento</span>
                </a>
                <a
                  href="https://drive.google.com/uc?export=download&id=1dJZLEyehpENUun0h7rgkQrV88GGe7ybF"
                  target="_blank"
                  rel="noopener noreferrer"
                  download="Instrumento diagnostico de Necesidades estandarizado.docx"
                  className="px-[18px] py-[10px] rounded-[6px] bg-[#0B436E] hover:bg-[#1A659E] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 no-underline transition-colors"
                >
                  <FileDown className="w-4 h-4 shrink-0" />
                  <span>Instrumento diagnóstico</span>
                </a>
                <a
                  href="https://drive.google.com/uc?export=download&id=1AsMaP41Z5EMk45i37MCJqBRSPnyQwhnl"
                  target="_blank"
                  rel="noopener noreferrer"
                  download="FORMATO LISTA DE ASISTENCIA BIENESTAR.xlsx"
                  className="px-[18px] py-[10px] rounded-[6px] bg-[#8C6D46] hover:bg-[#745938] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 no-underline transition-colors"
                >
                  <FileSpreadsheet className="w-4 h-4 shrink-0" />
                  <span>Formato lista de asistencia descargar</span>
                </a>
                <a
                  href="https://drive.google.com/uc?export=download&id=1gIUtPUTvF40XceDOW7kI1ZL0eJ9veDcf"
                  target="_blank"
                  rel="noopener noreferrer"
                  download="FORMATO_ENCUESTA_SATISFACCION.docx"
                  className="px-[18px] py-[10px] rounded-[6px] bg-[#1A659E] hover:bg-[#0B436E] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 no-underline transition-colors"
                >
                  <FileDown className="w-4 h-4 shrink-0" />
                  <span>Formato diseño encuesta de satisfacción descarga</span>
                </a>
              </div>

              {/* Section Navigation Tabs */}
              <div className="pt-2 flex flex-wrap gap-2">
                {(
                  [
                    { id: 'todos', label: 'Manual completo' },
                    { id: 'introduccion', label: 'Introducción' },
                    { id: 'objetivos', label: 'Objetivos' },
                    { id: 'alcance', label: 'Alcance y Justificación' },
                    { id: 'responsables', label: 'Responsables (8)' },
                    { id: 'definiciones', label: 'Dimensiones y Definiciones 3D' },
                    { id: 'normograma', label: `Normograma (${NORMOGRAMA_ROWS.length})` },
                    { id: 'flujograma', label: 'Flujograma 3D (12)' },
                    { id: 'matriz', label: 'Matriz Detallada (12)' },
                  ] as Array<{ id: ManualTab; label: string }>
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      activeTab === tab.id
                        ? 'bg-[#0B436E] text-white'
                        : 'bg-[#EEF4F9] text-[#52677A] hover:text-[#0B436E]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 bg-[#FAF6F0] border border-[#E5D7C3] rounded-2xl p-5 flex flex-col items-center justify-center">
              <motion.div
                animate={{
                  y: [0, -5, 0],
                  rotate: [0, 0.8, -0.6, 0],
                }}
                transition={{
                  duration: 3.6,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                whileHover={{ scale: 1.03 }}
                className="h-64 sm:h-72 w-full flex items-center justify-center"
              >
                <img
                  src={PATTY_AVATAR_URL}
                  alt="Profesional de laboratorio SerPAT dando la bienvenida al Manual de Bienestar Social Laboral"
                  referrerPolicy="no-referrer"
                  className="max-h-full w-auto object-contain drop-shadow-sm"
                />
              </motion.div>
              <p className="mt-2 text-xs text-[#8C6D46] font-medium text-center">
                Guía de Bienestar Social Laboral · SERPAT Servicios de Patología
              </p>
            </div>
          </div>
        </div>

        {/* 1. INTRODUCCIÓN (Synthesized + Complete Original Toggle) */}
        {showSection('introduccion') && (
          <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-10 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#EEF4F9]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EEF4F9] text-[#0B436E] flex items-center justify-center">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#8C6D46]">
                    Marco Conceptual y Referentes
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2740]">
                    INTRODUCCIÓN
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowFullIntro((v) => !v)}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D7C3] text-xs font-semibold text-[#0B436E] hover:bg-[#F2E9DB] transition-colors cursor-pointer"
              >
                {showFullIntro ? 'Ver síntesis ejecutiva' : 'Ver texto íntegro completo'}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-4 bg-[#EEF4F9] border border-[#DCE7F0] rounded-2xl p-4 flex flex-col items-center overflow-hidden">
                <motion.div
                  animate={{
                    y: [0, -4, 0],
                  }}
                  transition={{
                    duration: 3.6,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  whileHover={{ scale: 1.03 }}
                  className="w-full rounded-xl overflow-hidden shadow-sm"
                >
                  <img
                    src={MANUAL_WALKING_SCIENTIST_URL}
                    alt="Colaboradora de laboratorio SerPAT recorriendo las instalaciones del programa de bienestar"
                    referrerPolicy="no-referrer"
                    className="w-full h-auto object-cover rounded-xl"
                  />
                </motion.div>
                <p className="mt-3 text-xs font-semibold text-[#0B436E] text-center">
                  Talento Humano Estratégico · SerPAT
                </p>
              </div>

              <div className="lg:col-span-8">
                {!showFullIntro ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="rounded-2xl bg-[#F8FAFC] border border-[#DCE7F0] p-5 space-y-2">
                      <p className="font-mono text-xs font-semibold text-[#8C6D46]">01.</p>
                      <h3 className="font-display text-base font-bold text-[#0F2740]">
                        Del enfoque productivo al colaborador estratégico
                      </h3>
                      <p className="text-sm text-[#52677A] leading-relaxed">
                        La gestión laboral evolucionó de priorizar únicamente la producción a reconocer al trabajador como talento estratégico, promoviendo condiciones que protegen su bienestar integral y salud mental.
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#F8FAFC] border border-[#DCE7F0] p-5 space-y-2">
                      <p className="font-mono text-xs font-semibold text-[#8C6D46]">02.</p>
                      <h3 className="font-display text-base font-bold text-[#0F2740]">
                        Bienestar humano y capacidades (Sen, 1982)
                      </h3>
                      <p className="text-sm text-[#52677A] leading-relaxed">
                        El bienestar significa contar con seguridad personal y ambiental, condiciones dignas, salud y vínculos sociales sanos que respalden la libertad de decidir y actuar con plenitud.
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#F8FAFC] border border-[#DCE7F0] p-5 space-y-2">
                      <p className="font-mono text-xs font-semibold text-[#8C6D46]">03.</p>
                      <h3 className="font-display text-base font-bold text-[#0F2740]">
                        Entorno seguro y riesgo psicosocial (Herrera et al., 2017)
                      </h3>
                      <p className="text-sm text-[#52677A] leading-relaxed">
                        Ante la exigencia diaria del entorno laboral, equilibrar la seguridad organizacional con el cuidado del colaborador protege la salud mental y fortalece la calidad de vida y la productividad.
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#FAF6F0] border border-[#E5D7C3] p-5 space-y-2">
                      <p className="font-mono text-xs font-semibold text-[#8C6D46]">04.</p>
                      <h3 className="font-display text-base font-bold text-[#0F2740]">
                        Calidad de vida y categorías clave (Berg / Hernández et al., 2003)
                      </h3>
                      <p className="text-sm text-[#52677A] leading-relaxed">
                        La satisfacción laboral depende de la autonomía, el trabajo en equipo, la comunicación y el buen trato; por ello este manual integra categorías esenciales como{' '}
                        <strong className="text-[#0B436E]">
                          bienestar físico, emocional, social y familiar, clima laboral, autocuidado, reconocimiento e incentivos
                        </strong>
                        .
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 text-sm sm:text-base text-[#274059] leading-relaxed">
                    <p>
                      A lo largo de la historia ha venido cambiando el papel que juega el trabajador dentro de una organización. En principio se buscaba que solo produjera; después se enfocó en un trabajador “mecánico” dirigido a lo administrativo y económico. Hoy las organizaciones reconocen al colaborador estratégico como un talento valioso cuyo bienestar laboral y salud mental deben promoverse desde las condiciones de trabajo.
                    </p>
                    <p>
                      El bienestar humano es el estado en que los individuos tienen la capacidad y la posibilidad de llevar una vida que tienen motivos para valorar, determinada por libertades instrumentales como seguridad personal y ambiental, acceso a condiciones dignas, buena salud y relaciones sociales sanas (Sen, 1982).
                    </p>
                    <p>
                      Con el avance de la carga laboral y el riesgo psicosocial, el ambiente de trabajo constituye una balanza entre la seguridad de la organización y el bienestar del trabajador: un entorno sano y seguro protege la salud mental, la seguridad laboral y la calidad de vida de los empleados (Herrera, Y. C., Betancur, J., Jiménez, N. L. S., &amp; Martínez, A. M., 2017).
                    </p>
                    <p>
                      Finalmente, la calidad de vida laboral se relaciona con tres factores descritos por Berg (citado por Hernández et al., 2003): características del trabajo (autonomía, variedad, propósito), prácticas de alto rendimiento (trabajo en equipo, entrenamiento, comunicación horizontal y vertical) y entorno laboral (buenas relaciones, estabilidad y toma de decisiones). Se hace entonces necesario hablar de categorías como:{' '}
                      <strong className="text-[#0B436E]">
                        bienestar físico, bienestar emocional, bienestar social, bienestar familiar, clima laboral, autocuidado, reconocimiento e incentivos.
                      </strong>
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2. OBJETIVO GENERAL Y OBJETIVOS ESPECÍFICOS (Isabella Olivares animated + blinking) */}
        {showSection('objetivos') && (
          <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="flex items-center gap-3 pb-4 border-b border-[#EEF4F9]">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF4F9] text-[#0B436E] flex items-center justify-center">
                    <Target className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#8C6D46]">
                      Propósito y Metas Operativas
                    </p>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2740]">
                      OBJETIVO GENERAL Y ESPECÍFICOS
                    </h2>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#FAF6F0] border border-[#E5D7C3] p-5">
                  <p className="text-xs font-bold text-[#8C6D46]">OBJETIVO GENERAL</p>
                  <p className="mt-2 text-sm sm:text-base text-[#0F2740] leading-relaxed">
                    Establecer los procedimientos del área de Bienestar Laboral, mediante la definición de actividades, responsables y lineamientos para su ejecución, con el fin de promover el bienestar integral de los trabajadores y contribuir a un ambiente laboral positivo.
                  </p>
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-bold text-[#0B436E]">
                    OBJETIVOS ESPECÍFICOS
                  </p>
                  <div className="space-y-2.5">
                    {SPECIFIC_OBJECTIVES.map((obj, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F8FAFC] border border-[#DCE7F0]"
                      >
                        <span className="font-mono text-xs font-bold text-[#0B436E] pt-0.5 shrink-0">
                          0{idx + 1}.
                        </span>
                        <p className="text-sm text-[#274059] leading-relaxed">{obj}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 bg-[#EEF4F9] border border-[#DCE7F0] rounded-2xl pt-6 px-6 flex flex-col items-center justify-end overflow-hidden">
                <ManualCharacterCanvas
                  artworkId="isabella"
                  alt="Isabella Olivares, profesional de SerPAT Servicios de Patología"
                  className="h-80 sm:h-96 w-full"
                />
                <div className="w-full py-3 border-t border-[#DCE7F0] text-center">
                  <p className="text-xs font-semibold text-[#0B436E]">
                    Isabella Olivares · Especialista SerPAT
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. ALCANCE Y JUSTIFICACIÓN (Angie Ávila full-body animated + blinking) */}
        {showSection('alcance') && (
          <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-4 bg-[#FAF6F0] border border-[#E5D7C3] rounded-2xl p-6 flex flex-col items-center justify-center">
                <ManualCharacterCanvas
                  artworkId="angie"
                  alt="Angie Ávila, integrante de SerPAT Servicios de Patología"
                  className="h-80 sm:h-96 w-full"
                />
                <p className="mt-3 text-xs font-semibold text-[#8C6D46] text-center">
                  Angie Ávila · Bienestar Laboral SerPAT
                </p>
              </div>

              <div className="lg:col-span-8 space-y-6">
                <div className="flex items-center gap-3 pb-4 border-b border-[#EEF4F9]">
                  <div className="w-10 h-10 rounded-xl bg-[#EEF4F9] text-[#0B436E] flex items-center justify-center">
                    <Compass className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#8C6D46]">
                      Cobertura Organizacional
                    </p>
                    <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2740]">
                      ALCANCE Y JUSTIFICACIÓN
                    </h2>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#F8FAFC] border border-[#DCE7F0] p-5 sm:p-6 space-y-2">
                  <h3 className="font-display text-base font-bold text-[#0B436E]">
                    ALCANCE
                  </h3>
                  <p className="text-sm sm:text-base text-[#274059] leading-relaxed">
                    El presente manual de Bienestar Laboral Social aplica a{' '}
                    <strong className="text-[#0F2740]">SERPAT SERVICIOS DE PATOLOGÍA</strong> en su totalidad y comprende lineamientos, estrategias y actividades dirigidas a promover el bienestar integral en la empresa. Está orientado a la consolidación del equilibrio entre la vida personal, familiar y laboral, siempre en búsqueda del trabajo eficiente y eficaz.
                  </p>
                </div>

                <div className="rounded-2xl bg-[#F8FAFC] border border-[#DCE7F0] p-5 sm:p-6 space-y-3">
                  <h3 className="font-display text-base font-bold text-[#0B436E]">
                    JUSTIFICACIÓN
                  </h3>
                  <p className="text-sm sm:text-base text-[#274059] leading-relaxed">
                    El bienestar laboral y social es un aspecto fundamental dentro de las organizaciones, ya que contribuye a mejorar la calidad de vida, la motivación, las relaciones interpersonales y el ambiente de trabajo. Por esta razón, es indispensable establecer estrategias que promuevan el bienestar integral de las personas y fortalezcan su sentido de pertenencia.
                  </p>
                  <p className="text-sm sm:text-base text-[#274059] leading-relaxed">
                    En este sentido, <strong className="text-[#0F2740]">SERPAT SERVICIOS DE PATOLOGÍA S.A.S.</strong> consolida esta herramienta para formalizar y orientar iniciativas de bienestar físico, emocional, social, familiar y laboral, fortaleciendo una cultura basada en el respeto, la integración y el cuidado mutuo.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. RESPONSABLES DEL MANUAL (Aparte y destacada) */}
        {showSection('responsables') && <ResponsablesSection />}

        {/* 5. DIMENSIONES DEL BIENESTAR (CON IMAGEN ALUSIVA) Y DEFINICIONES EN 3D (1 AL 14) + CUADRO COMPARATIVO */}
        {showSection('definiciones') && <DimensionsAndDefinitions3DSection />}

        {/* 5. NORMOGRAMA INSTITUCIONAL MD-PP-01 (Tabla oficial + Maternidad, Lactancia, 2h Bienestar + Links + Juliana Páez) */}
        {showSection('normograma') && (
          <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-10 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#EEF4F9]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EEF4F9] text-[#0B436E] flex items-center justify-center shrink-0">
                  <Scale className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#8C6D46]">
                    Marco Legal y Cumplimiento Laboral · Documento MD-PP-01
                  </p>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2740]">
                    NORMOGRAMA DE BIENESTAR SOCIAL LABORAL
                  </h2>
                </div>
              </div>

              <div className="relative w-full md:w-72">
                <Search className="w-4 h-4 text-[#52677A] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={normaSearch}
                  onChange={(e) => setNormaSearch(e.target.value)}
                  placeholder="Filtrar norma, año o tema..."
                  className="w-full min-h-[42px] pl-10 pr-3.5 py-2 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E]"
                />
              </div>
            </div>

            {/* Official Spreadsheet Header Box replicating MD-PP-01 format */}
            <div className="overflow-x-auto rounded-2xl border border-[#3E5365]">
              <div className="min-w-[820px]">
                <div className="grid grid-cols-12 border-b-2 border-[#3E5365] bg-white text-[#0F2740]">
                  <div className="col-span-3 border-r border-[#3E5365] p-3 flex items-center justify-center">
                    <img
                      src={SERPAT_LOGO_URL}
                      alt="SerPAT Servicios de Patología"
                      referrerPolicy="no-referrer"
                      className="h-12 w-auto object-contain"
                    />
                  </div>
                  <div className="col-span-5 border-r border-[#3E5365] grid grid-rows-2 text-center">
                    <div className="border-b border-[#3E5365] px-3 py-2 flex items-center justify-center font-display text-xs sm:text-sm font-bold tracking-wide">
                      SERPAT SERVICIOS DE PATOLOGÍA S.A.S
                    </div>
                    <div className="px-3 py-2 flex items-center justify-center font-display text-xs sm:text-sm font-bold tracking-wider">
                      NORMOGRAMA
                    </div>
                  </div>
                  <div className="col-span-4 grid grid-rows-3 text-center text-xs font-semibold">
                    <div className="border-b border-[#3E5365] px-3 py-1.5 flex items-center justify-center font-mono tabular-nums">
                      CÓDIGO: MD-PP-01
                    </div>
                    <div className="border-b border-[#3E5365] px-3 py-1.5 flex items-center justify-center font-mono tabular-nums">
                      VERSIÓN: 01
                    </div>
                    <div className="px-3 py-1.5 flex items-center justify-center font-mono tabular-nums">
                      FECHA: 09/09/2026
                    </div>
                  </div>
                </div>

                {/* 5-Column Normograma Table */}
                <table className="w-full border-collapse text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="bg-[#F6F9FC] border-b-2 border-[#3E5365] text-[#0F2740]">
                      <th className="w-[18%] border-r border-[#3E5365] px-3 py-3 text-center font-display font-bold">
                        NORMA
                      </th>
                      <th className="w-[9%] border-r border-[#3E5365] px-2 py-3 text-center font-display font-bold">
                        Año
                      </th>
                      <th className="w-[29%] border-r border-[#3E5365] px-3 py-3 text-center font-display font-bold">
                        EN QUE AFECTA EN EL PROCEDIMIENTO?
                      </th>
                      <th className="w-[27%] border-r border-[#3E5365] px-3 py-3 text-center font-display font-bold">
                        QUE DEBE HACER LA EMPRESA?
                      </th>
                      <th className="w-[17%] px-3 py-3 text-center font-display font-bold">
                        Cita
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredNormograma.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-4 py-8 text-center text-sm text-[#52677A] bg-white"
                        >
                          No se encontraron normas que coincidan con “{normaSearch}”.
                        </td>
                      </tr>
                    ) : (
                      filteredNormograma.map((row) => (
                        <tr
                          key={row.id}
                          className={`border-b border-[#3E5365] last:border-b-0 align-top ${
                            row.shaded ? 'bg-[#A4BCC6]/45' : 'bg-white'
                          }`}
                        >
                          <td className="border-r border-[#3E5365] px-3 py-3 font-semibold text-[#0F2740]">
                            <span>{row.norma}</span>
                            {row.isAdded && (
                              <span className="mt-1 block text-[11px] font-medium text-[#8C6D46]">
                                Adición normativa bienestar
                              </span>
                            )}
                          </td>
                          <td className="border-r border-[#3E5365] px-2 py-3 text-center font-mono text-xs sm:text-sm font-medium text-[#0F2740] tabular-nums">
                            {row.year}
                          </td>
                          <td className="border-r border-[#3E5365] px-3 py-3 text-[#1E364D] leading-relaxed">
                            {row.afectacion}
                          </td>
                          <td className="border-r border-[#3E5365] px-3 py-3 text-[#1E364D] leading-relaxed">
                            {row.accionEmpresa}
                          </td>
                          <td className="px-3 py-3">
                            <div className="flex flex-col gap-2">
                              {row.citas.map((cita) => (
                                <a
                                  key={cita.url}
                                  href={cita.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-start gap-1.5 text-xs font-semibold text-[#0B436E] hover:text-[#1A659E] underline decoration-[#0B436E]/40 underline-offset-2 break-words"
                                >
                                  <ExternalLink className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                                  <span>{cita.label}</span>
                                </a>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Juliana Páez Animated Character Footer matching the sheet */}
            <div className="rounded-2xl bg-[#FAF6F0] border border-[#E5D7C3] p-5 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-4 flex flex-col items-center">
                <ManualCharacterCanvas
                  artworkId="juliana"
                  alt="Juliana Páez, profesional de SerPAT Servicios de Patología"
                  className="h-64 sm:h-72 w-full"
                />
                <p className="mt-2 text-xs font-semibold text-[#8C6D46] text-center">
                  Juliana Páez · SerPAT Servicios de Patología
                </p>
              </div>
              <div className="md:col-span-8 space-y-2.5">
                <p className="text-xs font-semibold text-[#8C6D46]">
                  Soporte Normativo y Referencias Abiertas
                </p>
                <h3 className="font-display text-lg font-bold text-[#0F2740]">
                  Cumplimiento integral en convivencia, salud mental, maternidad, lactancia y tiempo de bienestar
                </h3>
                <p className="text-sm text-[#52677A] leading-relaxed">
                  Todas las normas del cuadro cuentan con vínculo directo en la columna{' '}
                  <strong className="text-[#0B436E]">Cita</strong> hacia los portales legislativos oficiales de Colombia (Secretaría del Senado, Función Pública y Régimen Legal), incluyendo las leyes sobre{' '}
                  <strong className="text-[#0B436E]">
                    licencia de maternidad y parentalidad (Leyes 1822 y 2114), lactancia materna (Leyes 1823 y 2306) y las 2 horas semanales de bienestar laboral (Ley 50 Art. 21 / Ley 2101)
                  </strong>
                  .
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 7. FLUJOGRAMA 3D INTERACTIVO (Primero, aparte) */}
        {showSection('flujograma') && <Flowchart3DSection />}

        {/* 8. MATRIZ DETALLADA BIENESTAR SOCIAL LABORAL (Después, aparte) */}
        {showSection('matriz') && <DetailedMatrixSection />}
      </div>
    </section>
  );
}
