import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  Brain,
  Coins,
  FileCheck2,
  HeartHandshake,
  Home,
  Layers,
  Search,
  Sparkles,
} from 'lucide-react';
import dimEconomicaImg from '../assets/images/dimension_economica_serpat_1795557628181.jpg';
import dimFamiliarImg from '../assets/images/dimension_familiar_serpat_1795557629239.jpg';
import dimFisicaImg from '../assets/images/dimension_fisica_serpat_1795557627242.jpg';
import dimMentalImg from '../assets/images/dimension_mental_serpat_1795557627602.jpg';
import dimSocialImg from '../assets/images/dimension_social_serpat_1795557629702.jpg';
import { PATTY_AVATAR_URL } from '../types';
import { ConceptsComparisonTable } from './ConceptsComparisonTable';

export type DimensionKey =
  | 'fisica'
  | 'mental'
  | 'economica'
  | 'familiar'
  | 'social';

interface DimensionCardData {
  key: DimensionKey;
  code: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  imageAlt: string;
  description: string;
  serpatActions: string;
  relatedTerms: string[];
  accentBg: string;
  accentBorder: string;
  icon: typeof Activity;
}

interface Definition3DItem {
  num: number;
  term: string;
  definition: string;
  dimension: DimensionKey;
  dimensionLabel: string;
  labExample: string;
}

const DIMENSIONS_DATA: DimensionCardData[] = [
  {
    key: 'fisica',
    code: '01',
    title: 'Dimensión Física',
    subtitle: 'Salud corporal, ergonomía y prevención',
    imageUrl: dimFisicaImg,
    imageAlt:
      'Profesional de laboratorio realizando pausa activa y estiramiento ergonómico junto al microscopio',
    description:
      'Promueve hábitos saludables, pausas activas, higiene postural en microscopía y microtomía, hidratación y prevención de fatiga muscular u ocular.',
    serpatActions:
      'Pausas activas dirigidas, descarga cervical, chequeos preventivos y ergonomía del puesto.',
    relatedTerms: ['Bienestar físico', 'Autocuidado', 'Pausas activas'],
    accentBg: 'bg-[#EEF4F9]',
    accentBorder: 'border-[#B8CEE0]',
    icon: Activity,
  },
  {
    key: 'mental',
    code: '02',
    title: 'Dimensión Mental',
    subtitle: 'Equilibrio emocional y riesgo psicosocial',
    imageUrl: dimMentalImg,
    imageAlt:
      'Especialista de laboratorio en pausa de respiración consciente y calma emocional',
    description:
      'Protege la salud mental y el manejo constructivo del estrés frente a la alta precisión diagnóstica mediante escucha activa y prevención psicosocial.',
    serpatActions:
      'Talleres de salud mental (Ley 1616), apoyo con Patty IA y manejo de cargas laborales.',
    relatedTerms: ['Bienestar emocional', 'Motivación', 'Calidad de vida'],
    accentBg: 'bg-[#FAF6F0]',
    accentBorder: 'border-[#E5D7C3]',
    icon: Brain,
  },
  {
    key: 'economica',
    code: '03',
    title: 'Dimensión Económica',
    subtitle: 'Incentivos, crecimiento y estabilidad',
    imageUrl: dimEconomicaImg,
    imageAlt:
      'Representación de incentivos, bonos de reconocimiento y crecimiento económico laboral',
    description:
      'Integra estímulos transparentes por desempeño, bonos de bienestar, formación clínica certificada y condiciones laborales dignas que brindan tranquilidad.',
    serpatActions:
      'Sistema de puntos SerPAT, becas en patología digital/IHQ y bonos de reconocimiento.',
    relatedTerms: ['Bienestar laboral', 'Reconocimiento'],
    accentBg: 'bg-[#EEF4F9]',
    accentBorder: 'border-[#B8CEE0]',
    icon: Coins,
  },
  {
    key: 'familiar',
    code: '04',
    title: 'Dimensión Familiar',
    subtitle: 'Conciliación vida-trabajo y protección familiar',
    imageUrl: dimFamiliarImg,
    imageAlt:
      'Familia compartiendo tiempo al aire libre con equilibrio horario respecto al hogar y el trabajo',
    description:
      'Fortalece los vínculos del colaborador con su familia respetando la desconexión laboral, las licencias parentales, salas de lactancia y jornadas familiares.',
    serpatActions:
      'Jornada semestral familiar (Ley 1857), desconexión (Ley 2191) y bonos familiares.',
    relatedTerms: ['Bienestar familiar', 'Calidad de vida'],
    accentBg: 'bg-[#FAF6F0]',
    accentBorder: 'border-[#E5D7C3]',
    icon: Home,
  },
  {
    key: 'social',
    code: '05',
    title: 'Dimensión Social',
    subtitle: 'Clima laboral, compañerismo y pertenencia',
    imageUrl: dimSocialImg,
    imageAlt:
      'Equipo multidisciplinario de patología compartiendo e integrándose en armonía laboral',
    description:
      'Construye relaciones interpersonales basadas en el respeto, la comunicación asertiva, la integración entre áreas y el orgullo de pertenecer a SerPAT.',
    serpatActions:
      'Celebración de fechas especiales, comités participativos y convivencia libre de acoso.',
    relatedTerms: [
      'Bienestar social',
      'Clima laboral',
      'Integración',
      'Relaciones interpersonales',
      'Sentido de pertenencia',
    ],
    accentBg: 'bg-[#EEF4F9]',
    accentBorder: 'border-[#B8CEE0]',
    icon: HeartHandshake,
  },
];

const DEFINITIONS_3D: Definition3DItem[] = [
  {
    num: 1,
    term: 'Bienestar laboral',
    definition:
      'Conjunto de acciones que buscan favorecer la satisfacción, comodidad y calidad de vida de las personas dentro de su entorno de trabajo.',
    dimension: 'economica',
    dimensionLabel: 'Económica y Laboral',
    labExample:
      'Puestos iluminados, dotación segura y programas de incentivos en SerPAT.',
  },
  {
    num: 2,
    term: 'Bienestar social',
    definition:
      'Condiciones que favorecen las relaciones, la integración y la convivencia entre las personas.',
    dimension: 'social',
    dimensionLabel: 'Social',
    labExample:
      'Espacios de encuentro respetuoso entre Patología Quirúrgica, Histotecnología y Logística.',
  },
  {
    num: 3,
    term: 'Calidad de vida',
    definition:
      'Estado de satisfacción que una persona alcanza en los diferentes aspectos de su vida.',
    dimension: 'mental',
    dimensionLabel: 'Mental y Familiar',
    labExample:
      'Armonía entre turnos diagnósticos oportunos, salud personal y descanso.',
  },
  {
    num: 4,
    term: 'Clima laboral',
    definition:
      'Ambiente que se genera a partir de las relaciones, la comunicación y las condiciones dentro de una organización.',
    dimension: 'social',
    dimensionLabel: 'Social',
    labExample:
      'Comunicación clara entre patólogos, citotecnólogos y equipo administrativo.',
  },
  {
    num: 5,
    term: 'Integración',
    definition:
      'Actividades que permiten fortalecer la unión, la participación y el compañerismo entre los colaboradores.',
    dimension: 'social',
    dimensionLabel: 'Social',
    labExample:
      'Desayunos institucionales, celebraciones de cumpleaños y jornadas de equipo.',
  },
  {
    num: 6,
    term: 'Motivación',
    definition:
      'Interés y disposición que tiene una persona para desarrollar sus actividades y alcanzar sus objetivos.',
    dimension: 'mental',
    dimensionLabel: 'Mental',
    labExample:
      'Metas claras de precisión diagnóstica con retroalimentación positiva.',
  },
  {
    num: 7,
    term: 'Reconocimiento',
    definition:
      'Valoración que se brinda a las personas por sus esfuerzos, aportes y logros.',
    dimension: 'economica',
    dimensionLabel: 'Económica',
    labExample:
      'Mención de Excelencia Diagnóstica y puntos canjeables por recompensas.',
  },
  {
    num: 8,
    term: 'Autocuidado',
    definition:
      'Hábitos y acciones que realiza una persona para proteger su salud y mantener su bienestar.',
    dimension: 'fisica',
    dimensionLabel: 'Física',
    labExample:
      'Uso disciplinado de EPP, postura ergonómica en el micrótomo e hidratación.',
  },
  {
    num: 9,
    term: 'Bienestar emocional',
    definition:
      'Capacidad de reconocer y manejar las emociones, favoreciendo el equilibrio personal.',
    dimension: 'mental',
    dimensionLabel: 'Mental',
    labExample:
      'Pausas de respiración y acompañamiento psicosocial ante picos de demanda.',
  },
  {
    num: 10,
    term: 'Bienestar físico',
    definition:
      'Condiciones y hábitos que contribuyen al cuidado y mantenimiento de la salud corporal.',
    dimension: 'fisica',
    dimensionLabel: 'Física',
    labExample:
      'Sesiones fisioterapéuticas cervicales y descanso visual en microscopía.',
  },
  {
    num: 11,
    term: 'Bienestar familiar',
    definition:
      'Acciones que favorecen las relaciones familiares y el equilibrio entre las responsabilidades personales y laborales.',
    dimension: 'familiar',
    dimensionLabel: 'Familiar',
    labExample:
      'Jornada semestral familiar, licencia parental y bonos de bienestar familiar.',
  },
  {
    num: 12,
    term: 'Relaciones interpersonales',
    definition:
      'Vínculos que se establecen entre las personas mediante la comunicación, el respeto y la convivencia.',
    dimension: 'social',
    dimensionLabel: 'Social',
    labExample:
      'Trato cordial y apoyo mutuo en recepción y procesamiento de muestras.',
  },
  {
    num: 13,
    term: 'Pausas activas',
    definition:
      'Ejercicios breves realizados durante la jornada para disminuir la fatiga y favorecer la actividad física.',
    dimension: 'fisica',
    dimensionLabel: 'Física',
    labExample:
      'Rutina de 5 minutos de estiramiento de cuello, muñecas y espalda.',
  },
  {
    num: 14,
    term: 'Sentido de pertenencia',
    definition:
      'Identificación y compromiso que desarrolla una persona hacia la organización a la que pertenece.',
    dimension: 'social',
    dimensionLabel: 'Social',
    labExample:
      'Orgullo de aportar diagnósticos confiables que salvan vidas desde SerPAT.',
  },
  {
    num: 15,
    term: 'Desconexión laboral',
    definition:
      'Derecho de los trabajadores a no recibir requerimientos ni responder mensajes laborales fuera de su jornada ordinaria, descansos o licencias.',
    dimension: 'familiar',
    dimensionLabel: 'Familiar y Mental',
    labExample:
      'Respeto estricto del tiempo personal y familiar tras finalizar los turnos de patología (Ley 2191).',
  },
  {
    num: 16,
    term: 'Riesgo psicosocial',
    definition:
      'Condiciones intralaborales, extralaborales e individuales relacionadas con la organización del trabajo que pueden afectar la salud física o mental.',
    dimension: 'mental',
    dimensionLabel: 'Mental',
    labExample:
      'Evaluación periódica de carga emocional ante diagnósticos críticos y picos de volumen.',
  },
  {
    num: 17,
    term: 'Salario emocional',
    definition:
      'Conjunto de retribuciones no monetarias que fortalecen la satisfacción, el bienestar integral y la permanencia del colaborador.',
    dimension: 'mental',
    dimensionLabel: 'Mental y Familiar',
    labExample:
      'Horarios flexibles por calamidad doméstica, reconocimiento humano y clima cálido en SerPAT.',
  },
  {
    num: 18,
    term: 'Conciliación vida-trabajo',
    definition:
      'Equilibrio armónico entre las responsabilidades laborales y las necesidades personales, familiares y de esparcimiento del trabajador.',
    dimension: 'familiar',
    dimensionLabel: 'Familiar',
    labExample:
      'Turnos organizados con anticipación para facilitar citas médicas y actividades familiares.',
  },
  {
    num: 19,
    term: 'Cultura organizacional',
    definition:
      'Conjunto de valores, normas, hábitos y creencias compartidas que orientan el comportamiento y la identidad de una institución.',
    dimension: 'social',
    dimensionLabel: 'Social',
    labExample:
      'Ética diagnóstica, trato respetuoso entre áreas y compromiso continuo con el paciente.',
  },
  {
    num: 20,
    term: 'Ergonomía laboral',
    definition:
      'Adaptación de los puestos, mobiliario, iluminación y herramientas de trabajo a las capacidades físicas del colaborador para prevenir lesiones.',
    dimension: 'fisica',
    dimensionLabel: 'Física',
    labExample:
      'Sillas regulables, apoyabrazos para microscopía y ajuste postural en cabinas de microtomía.',
  },
  {
    num: 21,
    term: 'Trabajo en equipo',
    definition:
      'Colaboración coordinada, solidaria y complementaria entre los integrantes de la organización para lograr objetivos comunes.',
    dimension: 'social',
    dimensionLabel: 'Social',
    labExample:
      'Articulación fluida entre recepción de muestras, histotecnología, citotecnología y patólogos.',
  },
  {
    num: 22,
    term: 'Comunicación asertiva',
    definition:
      'Habilidad para expresar ideas, necesidades y desacuerdos de forma clara, honesta y respetuosa dentro del entorno laboral.',
    dimension: 'social',
    dimensionLabel: 'Social',
    labExample:
      'Diálogo constructivo en entregas de turno, auditorías de calidad y reuniones de equipo.',
  },
  {
    num: 23,
    term: 'Beneficios laborales',
    definition:
      'Ventajas, auxilios o coberturas adicionales al salario otorgadas de manera general para proteger la calidad de vida del colaborador y su familia.',
    dimension: 'economica',
    dimensionLabel: 'Económica',
    labExample:
      'Auxilios de bienestar familiar, convenios recreativos y actividades institucionales cubiertas.',
  },
  {
    num: 24,
    term: 'Incentivos laborales',
    definition:
      'Estímulos planificados que motivan al trabajador a alcanzar metas específicas y sostener prácticas positivas dentro de la organización.',
    dimension: 'economica',
    dimensionLabel: 'Económica',
    labExample:
      'Sistema de puntos SerPAT por participación en pausas activas, formación y mejora continua.',
  },
  {
    num: 25,
    term: 'Recompensas',
    definition:
      'Retribuciones tangibles o simbólicas entregadas como respuesta directa ante logros destacados, excelencia o cumplimiento ejemplar.',
    dimension: 'economica',
    dimensionLabel: 'Económica',
    labExample:
      'Bonos de reconocimiento y días compensatorios por desempeño diagnóstico sobresaliente.',
  },
  {
    num: 26,
    term: 'Resiliencia laboral',
    definition:
      'Capacidad individual y colectiva para adaptarse constructivamente ante presiones, cambios o momentos de alta exigencia sin perder el equilibrio.',
    dimension: 'mental',
    dimensionLabel: 'Mental',
    labExample:
      'Afrontamiento sereno de urgencias hospitalarias con respaldo técnico entre compañeros.',
  },
  {
    num: 27,
    term: 'Prevención del acoso laboral',
    definition:
      'Políticas, rutas confidenciales y acciones del Comité de Convivencia dirigidas a prevenir conductas de maltrato, persecución o discriminación.',
    dimension: 'social',
    dimensionLabel: 'Social',
    labExample:
      'Canal confidencial de convivencia y seguimiento trimestral bajo la Ley 1010 de 2006.',
  },
  {
    num: 28,
    term: 'Seguridad y salud en el trabajo',
    definition:
      'Disciplina orientada a prevenir accidentes laborales y enfermedades profesionales mediante el control de peligros y la promoción de la salud.',
    dimension: 'fisica',
    dimensionLabel: 'Física',
    labExample:
      'Vigilancia epidemiológica de exposición química a reactivos y bioseguridad en laboratorio.',
  },
  {
    num: 29,
    term: 'Capacitación y desarrollo',
    definition:
      'Procesos continuos de formación que fortalecen las competencias técnicas, humanas y las oportunidades de crecimiento profesional.',
    dimension: 'economica',
    dimensionLabel: 'Económica y Social',
    labExample:
      'Becas en patología digital, actualización en inmunohistoquímica y talleres socioemocionales.',
  },
  {
    num: 30,
    term: 'Liderazgo saludable',
    definition:
      'Estilo de dirección basado en el respeto, la escucha activa, la equidad en las cargas y el acompañamiento genuino al bienestar del equipo.',
    dimension: 'social',
    dimensionLabel: 'Social y Mental',
    labExample:
      'Coordinadores que asignan cargas justas, reconocen logros y escuchan propuestas de mejora.',
  },
  {
    num: 31,
    term: 'Inclusión y equidad laboral',
    definition:
      'Garantía de trato digno, igualdad de oportunidades y respeto por la diversidad sin barreras ni discriminación en el trabajo.',
    dimension: 'social',
    dimensionLabel: 'Social',
    labExample:
      'Acceso equitativo a programas de bienestar, formación y reconocimientos en todos los cargos.',
  },
  {
    num: 32,
    term: 'Prevención del desgaste laboral',
    definition:
      'Estrategias para detectar y evitar el agotamiento físico y emocional crónico (burnout) derivado de la sobrecarga sostenida.',
    dimension: 'mental',
    dimensionLabel: 'Mental',
    labExample:
      'Rotación equilibrada de funciones repetitivas y espacios de descarga psicosocial.',
  },
  {
    num: 33,
    term: 'Seguridad psicológica',
    definition:
      'Confianza compartida en el equipo para expresar inquietudes, proponer ideas o consultar dudas técnicas sin temor a represalias.',
    dimension: 'mental',
    dimensionLabel: 'Mental y Social',
    labExample:
      'Sesiones colegiadas de correlación diagnóstica donde toda observación es valorada con respeto.',
  },
  {
    num: 34,
    term: 'Protección parental y lactancia',
    definition:
      'Medidas legales y organizacionales que resguardan la maternidad, la paternidad responsable y la lactancia materna en condiciones dignas.',
    dimension: 'familiar',
    dimensionLabel: 'Familiar',
    labExample:
      'Sala amiga de la lactancia, licencias parentales y reubicación preventiva lejos de solventes.',
  },
  {
    num: 35,
    term: 'Higiene visual y sensorial',
    definition:
      'Prácticas de cuidado destinadas a reducir la fatiga ocular y la sobrecarga sensorial provocadas por tareas de precisión prolongadas.',
    dimension: 'fisica',
    dimensionLabel: 'Física',
    labExample:
      'Pausas visuales 20-20-20 en lectura microscópica e iluminación calibrada en estaciones de trabajo.',
  },
  {
    num: 36,
    term: 'Recreación y tiempo libre',
    definition:
      'Espacios de esparcimiento, deporte y descanso efectivo que favorecen la recuperación energética y el disfrute junto a la familia y compañeros.',
    dimension: 'familiar',
    dimensionLabel: 'Familiar y Social',
    labExample:
      'Tarde libre de cumpleaños, jornadas recreativas y cumplimiento de horas semanales de bienestar.',
  },
];

export function DimensionsAndDefinitions3DSection() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDimension, setSelectedDimension] = useState<'all' | DimensionKey>('all');
  const [hoveredDim, setHoveredDim] = useState<DimensionKey | null>(null);
  const [hoveredDefNum, setHoveredDefNum] = useState<number | null>(null);
  const [is3DActive, setIs3DActive] = useState(true);

  const filteredDefinitions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return DEFINITIONS_3D.filter((item) => {
      const matchesDim =
        selectedDimension === 'all' || item.dimension === selectedDimension;
      const matchesQuery =
        !q ||
        item.term.toLowerCase().includes(q) ||
        item.definition.toLowerCase().includes(q) ||
        item.dimensionLabel.toLowerCase().includes(q);
      return matchesDim && matchesQuery;
    });
  }, [searchTerm, selectedDimension]);

  return (
    <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-10 space-y-10 overflow-visible">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#EEF4F9]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EEF4F9] text-[#0B436E] flex items-center justify-center shrink-0">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#8C6D46]">
              5 Dimensiones del Bienestar y Glosario Institucional en 3D
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2740]">
              DIMENSIONES DEL BIENESTAR Y DEFINICIONES 3D (1 AL {DEFINITIONS_3D.length})
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIs3DActive((v) => !v)}
            className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
              is3DActive
                ? 'bg-[#0B436E] text-white border-[#0B436E]'
                : 'bg-[#F8FAFC] text-[#0F2740] border-[#DCE7F0]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{is3DActive ? 'Vista 3D Activa' : 'Vista Plana'}</span>
          </button>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#52677A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar definición o dimensión..."
              className="w-full min-h-[42px] pl-10 pr-3.5 py-2 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E]"
            />
          </div>
        </div>
      </div>

      {/* PART 1: 5 DIMENSIONES EN 3D CON IMAGEN ALUSIVA A CADA DIMENSIÓN */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[#8C6D46] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Cobertura Integral SerPAT · 5 Dimensiones</span>
            </p>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#0F2740]">
              Explora cada dimensión en 3D con su imagen alusiva y filtra sus definiciones
            </h3>
          </div>

          {selectedDimension !== 'all' && (
            <button
              type="button"
              onClick={() => setSelectedDimension('all')}
              className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#FAF6F0] border border-[#D8C3A5] text-xs font-semibold text-[#0B436E] hover:bg-[#F2E9DB] cursor-pointer self-start"
            >
              Mostrar todas las dimensiones ({DEFINITIONS_3D.length} definiciones)
            </button>
          )}
        </div>

        <div
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4"
          style={{ perspective: '1400px' }}
        >
          {DIMENSIONS_DATA.map((dim) => {
            const Icon = dim.icon;
            const isSelected = selectedDimension === dim.key;
            const isHovered = hoveredDim === dim.key;
            return (
              <div key={dim.key} className="relative">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedDimension((prev) => (prev === dim.key ? 'all' : dim.key))
                  }
                  onMouseEnter={() => setHoveredDim(dim.key)}
                  onMouseLeave={() =>
                    setHoveredDim((prev) => (prev === dim.key ? null : prev))
                  }
                  className={`w-full h-full text-left rounded-2xl border overflow-hidden flex flex-col justify-between transition-all duration-300 cursor-pointer ${
                    dim.accentBg
                  } ${
                    isSelected
                      ? 'border-[#0B436E] ring-2 ring-[#0B436E] ring-offset-2'
                      : dim.accentBorder
                  }`}
                  style={{
                    transform: is3DActive
                      ? isHovered || isSelected
                        ? 'rotateX(4deg) rotateY(-3deg) translateY(-6px) translateZ(16px)'
                        : 'rotateX(2deg) translateZ(0px)'
                      : 'none',
                    transformStyle: 'preserve-3d',
                    boxShadow: is3DActive
                      ? isHovered || isSelected
                        ? '0 20px 30px -12px rgba(11, 67, 110, 0.3), 0 6px 0 #0B436E'
                        : '0 10px 18px -10px rgba(15, 39, 64, 0.16), 0 4px 0 #D0DFEC'
                      : 'none',
                  }}
                >
                  <div>
                    {/* Illustrative Image for Each Dimension */}
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-white border-b border-[#DCE7F0]">
                      <img
                        src={dim.imageUrl}
                        alt={dim.imageAlt}
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-500 ease-out"
                        style={{
                          transform: isHovered ? 'scale(1.06)' : 'scale(1)',
                        }}
                      />
                      <span className="absolute top-2.5 left-2.5 font-mono text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#0F2740]/90 text-white">
                        {dim.code}
                      </span>
                      <span className="absolute top-2.5 right-2.5 w-8 h-8 rounded-lg bg-white/95 border border-[#DCE7F0] text-[#0B436E] flex items-center justify-center shadow-sm">
                        <Icon className="w-4 h-4" />
                      </span>
                    </div>

                    <div className="p-4 space-y-2">
                      <div>
                        <h4 className="font-display text-sm font-bold text-[#0F2740]">
                          {dim.title}
                        </h4>
                        <p className="text-[11px] font-semibold text-[#8C6D46]">
                          {dim.subtitle}
                        </p>
                      </div>

                      <p className="text-xs text-[#52677A] leading-relaxed">
                        {dim.description}
                      </p>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-2 border-t border-[#DCE7F0]/70">
                    <p className="text-[11px] font-semibold text-[#0B436E]">
                      {isSelected
                        ? '✓ Filtrando sus definiciones'
                        : 'Clic para filtrar definiciones'}
                    </p>
                  </div>
                </button>

                {/* Hover Emerging Cloud per Dimension */}
                {isHovered && (
                  <div className="hidden lg:block absolute z-30 bottom-full left-1/2 -translate-x-1/2 mb-3 w-64 rounded-2xl bg-[#0F2740] text-white p-3.5 shadow-2xl pointer-events-none">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#D8C3A5]">
                      Aplicación SerPAT · {dim.title}
                    </p>
                    <p className="mt-1 text-xs text-white leading-relaxed">
                      {dim.serpatActions}
                    </p>
                    <p className="mt-2 text-[11px] text-[#B8CEE0]">
                      Conceptos: {dim.relatedTerms.join(', ')}
                    </p>
                    <span
                      aria-hidden="true"
                      className="absolute top-full left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-[#0F2740] rotate-45 -mt-2"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* PART 2: DEFINICIONES 3D + PATTY AVATAR */}
      <div className="pt-4 border-t border-[#EEF4F9] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 bg-[#EEF4F9] border border-[#DCE7F0] rounded-2xl pt-6 px-4 flex flex-col items-center lg:sticky lg:top-20 overflow-hidden">
          <motion.div
            animate={{
              y: [0, -5, 0],
              rotate: [0, 0.8, -0.5, 0],
            }}
            transition={{
              duration: 3.8,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            whileHover={{ scale: 1.03 }}
            className="h-80 sm:h-96 w-full flex items-end justify-center select-none"
          >
            <img
              src={PATTY_AVATAR_URL}
              alt="Profesional de laboratorio SerPAT saludando junto a las definiciones en 3D"
              referrerPolicy="no-referrer"
              className="max-h-full w-auto object-contain drop-shadow-sm"
            />
          </motion.div>
          <div className="w-full py-3 border-t border-[#DCE7F0] text-center space-y-0.5">
            <p className="text-xs font-semibold text-[#0B436E]">
              Definiciones en 3D por Dimensión
            </p>
            <p className="text-[11px] text-[#52677A]">
              Pasa el cursor sobre cualquier tarjeta 3D para ver su ejemplo práctico
            </p>
          </div>
        </div>

        <div className="lg:col-span-8 space-y-4">
          {/* Quick Dimension Filter Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedDimension('all')}
              className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                selectedDimension === 'all'
                  ? 'bg-[#0B436E] text-white border-[#0B436E]'
                  : 'bg-[#F8FAFC] text-[#52677A] border-[#DCE7F0] hover:text-[#0B436E]'
              }`}
            >
              Todas ({DEFINITIONS_3D.length})
            </button>
            {DIMENSIONS_DATA.map((d) => (
              <button
                key={d.key}
                type="button"
                onClick={() =>
                  setSelectedDimension((prev) => (prev === d.key ? 'all' : d.key))
                }
                className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  selectedDimension === d.key
                    ? 'bg-[#0B436E] text-white border-[#0B436E]'
                    : 'bg-[#F8FAFC] text-[#52677A] border-[#DCE7F0] hover:text-[#0B436E]'
                }`}
              >
                {d.title}
              </button>
            ))}
          </div>

          {filteredDefinitions.length === 0 ? (
            <div className="py-10 text-center text-sm text-[#52677A] rounded-2xl bg-[#F8FAFC] border border-[#DCE7F0]">
              No se encontraron definiciones que coincidan con “{searchTerm}”.
            </div>
          ) : (
            <div
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              style={{ perspective: '1200px' }}
            >
              {filteredDefinitions.map((item) => {
                const isHovered = hoveredDefNum === item.num;
                return (
                  <div
                    key={item.num}
                    onMouseEnter={() => setHoveredDefNum(item.num)}
                    onMouseLeave={() =>
                      setHoveredDefNum((prev) => (prev === item.num ? null : prev))
                    }
                    className="relative"
                  >
                    <div
                      className={`h-full rounded-2xl border p-4 sm:p-5 space-y-2 transition-all duration-300 ${
                        isHovered
                          ? 'bg-white border-[#0B436E]'
                          : 'bg-[#F8FAFC] border-[#DCE7F0]'
                      }`}
                      style={{
                        transform: is3DActive
                          ? isHovered
                            ? 'rotateX(4deg) rotateY(-3deg) translateY(-5px) translateZ(14px)'
                            : 'rotateX(1.5deg) translateZ(0px)'
                          : 'none',
                        transformStyle: 'preserve-3d',
                        boxShadow: is3DActive
                          ? isHovered
                            ? '0 18px 28px -10px rgba(11, 67, 110, 0.25), 0 6px 0 #0B436E'
                            : '0 8px 14px -10px rgba(15, 39, 64, 0.14), 0 4px 0 #D8E4EF'
                          : 'none',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-baseline gap-2 min-w-0">
                          <span className="font-mono text-xs font-bold text-[#8C6D46] tabular-nums shrink-0">
                            {String(item.num).padStart(2, '0')}.
                          </span>
                          <h4 className="font-display text-sm font-bold text-[#0B436E] truncate">
                            {item.term}
                          </h4>
                        </div>
                        <span className="text-[10px] font-semibold text-[#8C6D46] shrink-0">
                          {item.dimensionLabel}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-[#52677A] leading-relaxed">
                        {item.definition}
                      </p>
                    </div>

                    {/* Hover Emerging Cloud with Practical SerPAT Example */}
                    {isHovered && (
                      <div className="hidden sm:block absolute z-30 bottom-full left-1/2 -translate-x-1/2 mb-2.5 w-64 rounded-2xl bg-[#0F2740] text-white p-3 shadow-xl pointer-events-none">
                        <p className="text-[10px] font-bold text-[#D8C3A5]">
                          Ejemplo en SerPAT · {item.term}
                        </p>
                        <p className="mt-1 text-xs text-[#E6EEF5] leading-relaxed">
                          {item.labExample}
                        </p>
                        <span
                          aria-hidden="true"
                          className="absolute top-full left-1/2 -translate-x-1/2 w-3 h-3 bg-[#0F2740] rotate-45 -mt-1.5"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Cuadro comparativo 3D con nubes invisibles al cursor */}
      <ConceptsComparisonTable />
    </div>
  );
}
