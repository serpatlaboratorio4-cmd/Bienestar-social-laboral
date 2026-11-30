import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Award,
  Box,
  Gift,
  HeartHandshake,
  Scale,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

interface ConceptRow {
  id: 'beneficios' | 'incentivos' | 'recompensas' | 'reconocimientos';
  concept: string;
  definition: string;
  criterion: string;
  timing: string;
  nature: string;
  example: string;
  differenceSummary: string;
  contrastBullet: string;
  iconBoxClass: string;
  card3DClass: string;
}

const CONCEPTS_DATA: ConceptRow[] = [
  {
    id: 'beneficios',
    concept: 'Beneficios',
    definition:
      'Condiciones, auxilios y espacios de bienestar otorgados de forma general para proteger la calidad de vida del colaborador y su familia.',
    criterion: 'Pertenencia y vinculación laboral con la empresa (equitativo para todos).',
    timing: 'Continuo o periódico (permanente durante la relación laboral).',
    nature: 'Protección integral: salud física, mental, familiar y social.',
    example: 'Jornada semestral de integración familiar, sala de lactancia y pausas activas.',
    differenceSummary:
      'No depende de competir ni de cumplir una meta individual: es una base colectiva de cuidado para todo el personal.',
    contrastBullet:
      'Diferencia clave: A diferencia de los incentivos o recompensas, no se gana por rendimiento puntual; existe para respaldar el bienestar diario de todos.',
    iconBoxClass: 'bg-[#0B436E] text-white border-[#072C49]',
    card3DClass:
      'bg-white border-2 border-[#0B436E] shadow-[0_8px_0_#0B436E,0_16px_28px_rgba(11,67,110,0.16)]',
  },
  {
    id: 'incentivos',
    concept: 'Incentivos',
    definition:
      'Estímulos planificados y anunciados previamente para motivar al trabajador a alcanzar metas, indicadores o comportamientos esperados.',
    criterion: 'Logro futuro de objetivos definidos (calidad, oportunidad, bioseguridad).',
    timing: 'Previo a la acción (funciona como motor impulsor ex-ante).',
    nature: 'Estratégico y motivacional (condicionado a metas claras).',
    example:
      'Plan de puntos SerPAT anunciado al inicio del trimestre por entrega oportuna y cero no conformidades.',
    differenceSummary:
      'Actúa ANTES del resultado como una promesa motivadora que orienta el esfuerzo hacia un objetivo concreto.',
    contrastBullet:
      'Diferencia clave: Mira hacia adelante (motiva antes de actuar), mientras que las recompensas y reconocimientos miran hacia atrás (celebran un logro ya cumplido).',
    iconBoxClass: 'bg-[#8C6D46] text-white border-[#6B5132]',
    card3DClass:
      'bg-[#FAF6F0] border-2 border-[#C7A97F] shadow-[0_8px_0_#B99D78,0_16px_28px_rgba(140,109,70,0.16)]',
  },
  {
    id: 'recompensas',
    concept: 'Recompensas',
    definition:
      'Retribución o premio tangible entregado después de comprobar un resultado sobresaliente, puntaje acumulado o aporte cumplido.',
    criterion: 'Desempeño demostrado o metas efectivamente alcanzadas.',
    timing: 'Posterior al logro (retribución comprobada ex-post).',
    nature: 'Tangible, material o canjeable (días remunerados, bonos, sesiones).',
    example:
      'Canje de puntos acumulados por un Día Libre Remunerado Salud SerPAT o sesión ergonómica cervical.',
    differenceSummary:
      'Materializa la retribución en un bien, experiencia o tiempo disfrutable una vez cumplido el resultado.',
    contrastBullet:
      'Diferencia clave: Frente al incentivo (que impulsa antes), la recompensa premia después; y frente al reconocimiento, tiene un valor tangible o canjeable.',
    iconBoxClass: 'bg-[#1A659E] text-white border-[#114873]',
    card3DClass:
      'bg-[#EEF4F9] border-2 border-[#1A659E] shadow-[0_8px_0_#1A659E,0_16px_28px_rgba(26,101,158,0.16)]',
  },
  {
    id: 'reconocimientos',
    concept: 'Reconocimientos',
    definition:
      'Valoración humana, simbólica o pública de los esfuerzos, logros, valores y compañerismo de una persona dentro del equipo.',
    criterion: 'Mérito personal, actitud ejemplar, trayectoria o aporte al clima laboral.',
    timing: 'Posterior o espontáneo frente a acciones y conductas valiosas.',
    nature: 'Simbólico, emocional y social (fortalece orgullo y pertenencia).',
    example:
      'Mención honorífica de Dirección Médica por excelencia diagnóstica y trato respetuoso en el laboratorio.',
    differenceSummary:
      'Pone en el centro el valor humano del colaborador mediante gratitud y visibilidad genuina, sin requerir pago material.',
    contrastBullet:
      'Diferencia clave: A diferencia de la recompensa (tangible) y del beneficio (general), el reconocimiento es personal y simbólico: celebra quién eres y cómo aportas.',
    iconBoxClass: 'bg-[#0F2740] text-white border-[#081727]',
    card3DClass:
      'bg-white border-2 border-[#8C6D46] shadow-[0_8px_0_#8C6D46,0_16px_28px_rgba(15,39,64,0.16)]',
  },
];

function getConceptIcon(id: ConceptRow['id']) {
  switch (id) {
    case 'beneficios':
      return HeartHandshake;
    case 'incentivos':
      return TrendingUp;
    case 'recompensas':
      return Gift;
    case 'reconocimientos':
      return Award;
  }
}

export function ConceptsComparisonTable() {
  const [hoveredConcept, setHoveredConcept] = useState<ConceptRow['id'] | null>(null);
  const [pinnedConcept, setPinnedConcept] = useState<ConceptRow['id'] | null>(null);
  const [isometric3D, setIsometric3D] = useState(true);

  const activeCloudId = hoveredConcept ?? pinnedConcept;

  return (
    <div className="pt-8 border-t border-[#EEF4F9] space-y-5 overflow-visible">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0B436E] text-white flex items-center justify-center shrink-0 shadow-[0_4px_0_#072C49]">
            <Scale className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#8C6D46]">
              Claridad Conceptual en 3D · Talento Humano SerPAT
            </p>
            <h3 className="font-display text-lg sm:text-xl font-bold text-[#0F2740]">
              Cuadro comparativo 3D: Beneficios, Incentivos, Recompensas y Reconocimientos
            </h3>
            <p className="mt-1 text-xs text-[#52677A] inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#8C6D46] shrink-0" />
              <span>
                Pasa el cursor sobre cualquier bloque 3D (o tócalo en móvil) para revelar la nube invisible con su concepto y diferencias.
              </span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsometric3D((v) => !v)}
          className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap shrink-0 self-start lg:self-auto ${
            isometric3D
              ? 'bg-[#0B436E] text-white shadow-[0_3px_0_#072C49]'
              : 'bg-[#EEF4F9] text-[#0B436E] border border-[#DCE7F0]'
          }`}
        >
          <Box className="w-4 h-4" />
          <span>{isometric3D ? 'Efecto 3D Activo' : 'Activar Efecto 3D'}</span>
        </button>
      </div>

      {/* 3D Perspective Stage */}
      <div
        className="rounded-3xl border border-[#DCE7F0] bg-gradient-to-br from-[#F4F8FC] via-[#FFFFFF] to-[#FAF6F0] p-4 sm:p-6 overflow-visible"
        style={{ perspective: '1400px' }}
      >
        <div
          className="space-y-4 transition-transform duration-500 overflow-visible"
          style={{
            transformStyle: 'preserve-3d',
            transform: isometric3D ? 'rotateX(5deg)' : 'rotateX(0deg)',
          }}
        >
          {/* Desktop 3D Column Header Strip */}
          <div className="hidden lg:grid lg:grid-cols-12 rounded-2xl bg-[#0B436E] text-white text-xs font-display font-bold shadow-[0_5px_0_#062944]">
            <div className="col-span-2 px-4 py-3 border-r border-white/15">CONCEPTO</div>
            <div className="col-span-3 px-4 py-3 border-r border-white/15">¿QUÉ ES?</div>
            <div className="col-span-2 px-4 py-3 border-r border-white/15">
              CRITERIO Y MOMENTO
            </div>
            <div className="col-span-2 px-4 py-3 border-r border-white/15">NATURALEZA</div>
            <div className="col-span-3 px-4 py-3">EJEMPLO EN SERPAT</div>
          </div>

          {/* 3D Concept Rows */}
          <div className="space-y-4 overflow-visible" style={{ transformStyle: 'preserve-3d' }}>
            {CONCEPTS_DATA.map((item) => {
              const Icon = getConceptIcon(item.id);
              const isCloudVisible = activeCloudId === item.id;

              return (
                <motion.div
                  key={item.id}
                  tabIndex={0}
                  role="button"
                  aria-label={`${item.concept}: ${item.definition}`}
                  onMouseEnter={() => setHoveredConcept(item.id)}
                  onMouseLeave={() => setHoveredConcept(null)}
                  onFocus={() => setHoveredConcept(item.id)}
                  onBlur={() => setHoveredConcept(null)}
                  onClick={() =>
                    setPinnedConcept((prev) => (prev === item.id ? null : item.id))
                  }
                  animate={
                    isometric3D
                      ? {
                          rotateX: isCloudVisible ? 0 : 3,
                          rotateY: isCloudVisible ? 0 : -1.2,
                          y: isCloudVisible ? -8 : 0,
                          scale: isCloudVisible ? 1.015 : 1,
                        }
                      : {
                          y: isCloudVisible ? -5 : 0,
                          scale: isCloudVisible ? 1.01 : 1,
                        }
                  }
                  transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                  className={`relative grid grid-cols-1 lg:grid-cols-12 rounded-2xl cursor-help outline-none transition-shadow ${
                    item.card3DClass
                  } ${isCloudVisible ? 'ring-4 ring-[#D8C3A5]/65 z-40' : 'z-10'}`}
                >
                  {/* Invisible-until-hover Speech Cloud ("Nube invisible para el cursor") */}
                  <AnimatePresence>
                    {isCloudVisible && (
                      <motion.div
                        initial={{ opacity: 0, y: 12, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        transition={{ duration: 0.18, ease: 'easeOut' }}
                        onClick={(e) => e.stopPropagation()}
                        className="pointer-events-auto absolute left-4 sm:left-10 lg:left-24 bottom-[calc(100%+16px)] w-[min(92vw,520px)] z-50"
                      >
                        <div className="relative">
                          {/* Puffy cloud domes */}
                          <div
                            aria-hidden="true"
                            className="absolute -top-3.5 left-8 w-14 h-8 rounded-full bg-white border-t-2 border-l-2 border-[#0B436E]/25"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute -top-5 left-20 w-20 h-10 rounded-full bg-white border-t-2 border-[#0B436E]/25"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute -top-3.5 right-12 w-14 h-8 rounded-full bg-white border-t-2 border-r-2 border-[#0B436E]/25"
                          />

                          <div className="relative bg-white border-2 border-[#0B436E]/25 rounded-[28px] p-5 shadow-[0_18px_38px_rgba(11,67,110,0.25),0_5px_0_#DCE7F0] text-left space-y-2.5">
                            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EEF4F9]">
                              <div className="flex items-center gap-2">
                                <Icon className="w-4 h-4 text-[#0B436E]" />
                                <span className="font-display text-sm font-bold text-[#0F2740]">
                                  {item.concept} · Concepto y Diferencias
                                </span>
                              </div>
                              <span className="text-[11px] font-semibold text-[#8C6D46]">
                                {item.timing.split('(')[0].trim()}
                              </span>
                            </div>

                            <p className="text-xs sm:text-sm text-[#1E364D] leading-relaxed">
                              <strong className="text-[#0B436E]">En esencia:</strong>{' '}
                              {item.differenceSummary}
                            </p>

                            <div className="rounded-2xl bg-[#FAF6F0] border border-[#E5D7C3] p-3 text-xs text-[#274059] leading-relaxed">
                              {item.contrastBullet}
                            </div>
                          </div>

                          {/* Cloud pointer tail */}
                          <div
                            aria-hidden="true"
                            className="absolute -bottom-2.5 left-14 w-5 h-5 rotate-45 bg-white border-r-2 border-b-2 border-[#0B436E]/25"
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Col 1: Concept Title */}
                  <div className="lg:col-span-2 p-4 lg:border-r border-[#DCE7F0]/80 flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 shadow-[0_3px_0_rgba(0,0,0,0.2)] ${item.iconBoxClass}`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-display text-sm font-bold text-[#0F2740]">
                        {item.concept}
                      </p>
                      <p className="text-[11px] text-[#8C6D46] font-medium">
                        Ver nube 3D
                      </p>
                    </div>
                  </div>

                  {/* Col 2: What it is */}
                  <div className="lg:col-span-3 px-4 pb-3 lg:py-4 lg:border-r border-[#DCE7F0]/80 flex items-center">
                    <p className="text-xs sm:text-sm text-[#274059] leading-relaxed">
                      <span className="lg:hidden font-semibold text-[#0B436E]">
                        ¿Qué es?:{' '}
                      </span>
                      {item.definition}
                    </p>
                  </div>

                  {/* Col 3: Criterion & Timing */}
                  <div className="lg:col-span-2 px-4 pb-3 lg:py-4 lg:border-r border-[#DCE7F0]/80 flex flex-col justify-center gap-1">
                    <p className="text-xs font-semibold text-[#0F2740]">
                      <span className="lg:hidden text-[#8C6D46]">Momento: </span>
                      {item.timing}
                    </p>
                    <p className="text-xs text-[#52677A] leading-snug">{item.criterion}</p>
                  </div>

                  {/* Col 4: Nature */}
                  <div className="lg:col-span-2 px-4 pb-3 lg:py-4 lg:border-r border-[#DCE7F0]/80 flex items-center">
                    <p className="text-xs text-[#274059] leading-relaxed">
                      <span className="lg:hidden font-semibold text-[#0B436E]">
                        Naturaleza:{' '}
                      </span>
                      {item.nature}
                    </p>
                  </div>

                  {/* Col 5: Example in SerPAT */}
                  <div className="lg:col-span-3 px-4 pb-4 lg:py-4 flex items-center">
                    <p className="text-xs text-[#52677A] leading-relaxed">
                      <span className="lg:hidden font-semibold text-[#0B436E]">
                        Ejemplo SerPAT:{' '}
                      </span>
                      {item.example}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
