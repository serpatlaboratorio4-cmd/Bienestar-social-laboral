import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowDown,
  ArrowRight,
  Box,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  GitBranch,
  Layers,
  Search,
  Sparkles,
  Users,
} from 'lucide-react';
import { CharacterAnimator } from './CharacterAnimator';
import { SERPAT_LOGO_URL } from '../types';

export interface MatrixRow {
  numero: number;
  actividad: string;
  descripcion: string;
  responsable: string;
  registro: string;
  registroUrl?: string;
  shaded?: boolean;
  phase: 'diagnostico' | 'preparacion' | 'ejecucion';
  flowSymbol: 'proceso' | 'documento' | 'decision' | 'datos' | 'cierre';
  flowShortDoc: string;
}

const DIAGNOSTICO_URL =
  'https://docs.google.com/document/d/1dJZLEyehpENUun0h7rgkQrV88GGe7ybF/edit?usp=sharing&ouid=111355717835202752609&rtpof=true&sd=true';

export const MATRIX_ROWS: MatrixRow[] = [
  {
    numero: 1,
    actividad: 'Identificar las necesidades de bienestar social laboral',
    descripcion:
      'Se aplica la herramienta diagnóstico diseñada para identificar las necesidades de bienestar social laboral, abarcando las 5 dimensiones que tienen lugar (física, mental, económica, familiar, social).',
    responsable: 'Talento Humano',
    registro: 'Herramienta diagnóstico de necesidades (Google Docs)',
    registroUrl: DIAGNOSTICO_URL,
    shaded: false,
    phase: 'diagnostico',
    flowSymbol: 'proceso',
    flowShortDoc: 'Cuestionario Diagnóstico (Google Docs)',
  },
  {
    numero: 2,
    actividad: 'Elaborar informe de resultados y alinear con direccionamiento estratégico',
    descripcion:
      'Se realiza el informe detallado y análisis de los resultados obtenidos luego de que los trabajadores hayan diligenciado el cuestionario diagnóstico.',
    responsable: 'Talento Humano',
    registro: '(informe de diagnóstico y hallazgos de bienestar social laboral)',
    shaded: true,
    phase: 'diagnostico',
    flowSymbol: 'documento',
    flowShortDoc: 'Informe de diagnóstico y hallazgos',
  },
  {
    numero: 3,
    actividad: 'Definir actividades de bienestar social laboral',
    descripcion:
      'Se diseñan los programas y subprogramas de bienestar social laboral, se tiene en cuenta que cada programa subsane las necesidades en cada dimensión.',
    responsable: 'Talento Humano',
    registro: '(Plan anual de bienestar social laboral)',
    shaded: false,
    phase: 'diagnostico',
    flowSymbol: 'proceso',
    flowShortDoc: 'Plan anual de bienestar social laboral',
  },
  {
    numero: 4,
    actividad: 'Elaborar el cronograma',
    descripcion:
      'Se elabora el cronograma de actividades que permitirán la ejecución de cada programa de bienestar social laboral, se tiene en cuenta la disponibilidad de recursos y tiempo.',
    responsable: 'Comité de bienestar social laboral',
    registro: '(cronograma anual de actividades bienestar social laboral)',
    shaded: false,
    phase: 'diagnostico',
    flowSymbol: 'documento',
    flowShortDoc: 'Cronograma anual de actividades',
  },
  {
    numero: 5,
    actividad: 'Elaborar encuesta de satisfacción',
    descripcion:
      'Establece los parámetros que permitan alinear la opinión de los trabajadores respecto a las actividades propuestas y que se realizarán en cumplimiento de los espacios de bienestar social laboral e incentivos y reconocimientos.',
    responsable: 'Talento Humano / área de bienestar',
    registro: '(Formulario google forms - encuesta de satisfacción)',
    shaded: false,
    phase: 'preparacion',
    flowSymbol: 'proceso',
    flowShortDoc: 'Google Forms · Encuesta satisfacción',
  },
  {
    numero: 6,
    actividad: 'Elaborar presupuesto',
    descripcion:
      'Se realiza un estudio del costo que deberá realizarse para cubrir con todas las actividades de bienestar, además, se verifica viabilidad de las actividades.',
    responsable: 'Comité de bienestar social laboral',
    registro: '(Presupuesto anual de actividades de bienestar)',
    shaded: true,
    phase: 'preparacion',
    flowSymbol: 'decision',
    flowShortDoc: 'Presupuesto anual y viabilidad',
  },
  {
    numero: 7,
    actividad: 'Definir responsables',
    descripcion:
      'En este apartado, se asignan responsabilidades para la ejecución del plan anual de bienestar, se levantan actas de compromiso y se delegan actividades.',
    responsable: 'Comité de bienestar social laboral',
    registro: '(Actas de responsables y compromisos)',
    shaded: false,
    phase: 'preparacion',
    flowSymbol: 'proceso',
    flowShortDoc: 'Actas de responsables y compromisos',
  },
  {
    numero: 8,
    actividad: 'Establecer participantes',
    descripcion:
      'Como punto de partida, se revisa la base de datos de personal contratado, con el objeto de determinar el momento oportuno para que todos puedan participar de las actividades propuestas.',
    responsable: 'Talento Humano',
    registro: '(Base de datos de los trabajadores)',
    shaded: true,
    phase: 'preparacion',
    flowSymbol: 'datos',
    flowShortDoc: 'Base de datos de trabajadores',
  },
  {
    numero: 9,
    actividad: 'Ejecutar programas de bienestar social laboral',
    descripcion:
      'En cumplimiento del cronograma establecido para la ejecución del plan de bienestar Social Laboral, la organización actúa en pro de las actividades propuestas para aumentar la identidad corporativa.',
    responsable: 'Talento Humano',
    registro: '(Registros captados dentro del marco del programa)',
    shaded: false,
    phase: 'ejecucion',
    flowSymbol: 'proceso',
    flowShortDoc: 'Registros del programa ejecutado',
  },
  {
    numero: 10,
    actividad: 'Aplicar encuesta de satisfacción',
    descripcion:
      'En cumplimiento del propósito organizacional de mejora continua, los encargados de la ejecución del programa de bienestar social laboral, aplicarán la encuesta de satisfacción, que dará lugar a la opinión y el sentir de cada uno de los trabajadores participantes de las actividades desarrolladas.',
    responsable: 'Talento Humano',
    registro: '(resultados encuesta de satisfacción)',
    shaded: true,
    phase: 'ejecucion',
    flowSymbol: 'datos',
    flowShortDoc: 'Resultados encuesta satisfacción',
  },
  {
    numero: 11,
    actividad: 'Consolidar registros y evidencias',
    descripcion:
      'Para efectos de gestión documental, se realiza la revisión exhaustiva de todos los registros y evidencias que hayan tenido lugar en el desarrollo del plan anual de bienestar social laboral, consolidando así un robusto material de evidencia y trazabilidad que permita brindar a la organización de auditorías futuras.',
    responsable: 'Talento Humano',
    registro:
      '(listado maestro de documentos vinculados a la ejecución del plan anual de bienestar social laboral)',
    shaded: false,
    phase: 'ejecucion',
    flowSymbol: 'documento',
    flowShortDoc: 'Listado maestro de documentos',
  },
  {
    numero: 12,
    actividad: 'Elaborar informe de resultados según indicadores de gestión',
    descripcion:
      'En consigna de la labor realizada, se realiza el informe detallado correspondiente a la ejecución del programa; dentro de este documento, se deben incluir: formatos utilizados, registros, flujograma, conclusiones que promuevan la mejora continua y finalmente los anexos que tengan lugar.',
    responsable: 'Talento Humano',
    registro: '(Informe final de gestión para la alta gerencia)',
    shaded: true,
    phase: 'ejecucion',
    flowSymbol: 'cierre',
    flowShortDoc: 'Informe final alta gerencia',
  },
];

const PHASES: Array<{
  id: MatrixRow['phase'];
  code: string;
  title: string;
  subtitle: string;
  steps: number[];
}> = [
  {
    id: 'diagnostico',
    code: 'FASE I',
    title: 'Diagnóstico y Planeación Estratégica',
    subtitle: 'Actividades 1 a 4 · Detección de necesidades en 5 dimensiones y cronograma anual',
    steps: [1, 2, 3, 4],
  },
  {
    id: 'preparacion',
    code: 'FASE II',
    title: 'Diseño de Medición, Presupuesto y Asignación',
    subtitle: 'Actividades 5 a 8 · Encuesta, estudio de viabilidad, compromisos y participantes',
    steps: [5, 6, 7, 8],
  },
  {
    id: 'ejecucion',
    code: 'FASE III',
    title: 'Ejecución, Auditoría e Informe Gerencial',
    subtitle: 'Actividades 9 a 12 · Puesta en marcha, satisfacción, listado maestro e indicadores',
    steps: [9, 10, 11, 12],
  },
];

function getSymbolLabel(symbol: MatrixRow['flowSymbol']): string {
  switch (symbol) {
    case 'decision':
      return 'Decisión / Viabilidad';
    case 'documento':
      return 'Documento Clave';
    case 'datos':
      return 'Base / Medición';
    case 'cierre':
      return 'Cierre Gerencial';
    default:
      return 'Proceso';
  }
}

export function Flowchart3DSection() {
  const [hoveredStep, setHoveredStep] = useState<number | null>(null);
  const [pinnedStep, setPinnedStep] = useState<number | null>(null);
  const [isometric3D, setIsometric3D] = useState(true);
  const [phaseFilter, setPhaseFilter] = useState<'all' | MatrixRow['phase']>('all');

  const activeCloudStep = hoveredStep ?? pinnedStep;

  const visiblePhases = useMemo(() => {
    if (phaseFilter === 'all') return PHASES;
    return PHASES.filter((p) => p.id === phaseFilter);
  }, [phaseFilter]);

  return (
    <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-10 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#EEF4F9]">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#0B436E] text-white flex items-center justify-center shrink-0 shadow-[0_4px_0_#072C49]">
            <GitBranch className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#8C6D46]">
              Flujo Operativo 3D · Actividades y Documentos (MDBSL--01)
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2740]">
              FLUJOGRAMA 3D DE BIENESTAR SOCIAL LABORAL
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#52677A]">
              Pasa el cursor sobre cualquier bloque 3D (o tócalo en móvil) para desplegar la{' '}
              <strong className="text-[#0B436E]">nube emergente</strong> con su descripción completa, responsable y documento asociado.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="hidden sm:flex bg-[#FAF6F0] border border-[#E5D7C3] rounded-2xl px-2.5 pt-1.5">
            <CharacterAnimator
              poseSequence={['explicando', 'enfoque', 'mostrando']}
              size="sm"
            />
          </div>
          <button
            type="button"
            onClick={() => setIsometric3D((v) => !v)}
            className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              isometric3D
                ? 'bg-[#0B436E] text-white shadow-[0_3px_0_#072C49]'
                : 'bg-[#EEF4F9] text-[#0B436E] border border-[#DCE7F0]'
            }`}
          >
            <Box className="w-4 h-4" />
            <span>{isometric3D ? 'Efecto 3D Activo' : 'Activar Efecto 3D'}</span>
          </button>
        </div>
      </div>

      {/* Phase Filter & 3D Legend */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: 'Flujo completo (1–12)' },
              { id: 'diagnostico', label: 'Fase I · Diagnóstico (1–4)' },
              { id: 'preparacion', label: 'Fase II · Planeación (5–8)' },
              { id: 'ejecucion', label: 'Fase III · Ejecución (9–12)' },
            ] as Array<{ id: 'all' | MatrixRow['phase']; label: string }>
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setPhaseFilter(f.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                phaseFilter === f.id
                  ? 'bg-[#FAF6F0] text-[#0B436E] border border-[#D8C3A5]'
                  : 'bg-[#F8FAFC] text-[#52677A] border border-[#DCE7F0] hover:text-[#0B436E]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#52677A]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#0B436E] shadow-[0_2px_0_#062944]" />
            <span>Talento Humano</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-[#FAF6F0] border border-[#8C6D46] shadow-[0_2px_0_#B99D78]" />
            <span>Comité de Bienestar</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#8C6D46]" />
            <span>Nube emergente al pasar el cursor</span>
          </span>
        </div>
      </div>

      {/* 3D Perspective Stage */}
      <div
        className="relative rounded-3xl border border-[#DCE7F0] bg-gradient-to-br from-[#F4F8FC] via-[#FFFFFF] to-[#FAF6F0] p-5 sm:p-8 overflow-visible"
        style={{ perspective: '1400px' }}
      >
        {/* Start Terminal Node (ISO Terminator) */}
        <div className="flex justify-center mb-6">
          <motion.div
            whileHover={{ y: -4, scale: 1.03 }}
            className="px-6 py-2.5 rounded-full bg-[#0B436E] text-white font-display text-xs sm:text-sm font-bold tracking-wide inline-flex items-center gap-2 shadow-[0_6px_0_#062843,0_14px_24px_rgba(11,67,110,0.22)]"
          >
            <CheckCircle2 className="w-4 h-4 text-[#D8C3A5]" />
            <span>INICIO · Ciclo Anual de Bienestar Social Laboral SerPAT</span>
          </motion.div>
        </div>

        <div className="flex justify-center mb-6">
          <div className="flex flex-col items-center">
            <div className="w-0.5 h-5 bg-[#0B436E]/40" />
            <ArrowDown className="w-4 h-4 text-[#0B436E] -mt-1" />
          </div>
        </div>

        {/* Phases Loop */}
        <div
          className="space-y-8 transition-transform duration-500"
          style={{
            transformStyle: 'preserve-3d',
            transform: isometric3D ? 'rotateX(6deg)' : 'rotateX(0deg)',
          }}
        >
          {visiblePhases.map((phase, phaseIdx) => {
            const phaseRows = MATRIX_ROWS.filter((r) => phase.steps.includes(r.numero));

            return (
              <div key={phase.id} className="space-y-4">
                <div
                  className="rounded-3xl border border-[#DCE7F0] bg-white/90 p-5 sm:p-6 shadow-[0_10px_0_#E2EBF3,0_20px_36px_rgba(15,39,64,0.08)]"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-[#EEF4F9]">
                    <div>
                      <span className="font-mono text-[11px] font-bold text-[#8C6D46] tracking-wider">
                        {phase.code}
                      </span>
                      <h3 className="font-display text-base sm:text-lg font-bold text-[#0F2740]">
                        {phase.title}
                      </h3>
                    </div>
                    <p className="text-xs text-[#52677A]">{phase.subtitle}</p>
                  </div>

                  {/* 4-Step 3D Horizontal Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 items-stretch relative">
                    {phaseRows.map((node, colIdx) => {
                      const isCommittee = node.responsable.toLowerCase().includes('comité');
                      const isDecision = node.flowSymbol === 'decision';
                      const isActiveCloud = activeCloudStep === node.numero;

                      const cloudAlignClass =
                        colIdx === 0
                          ? 'left-0 xl:left-0'
                          : colIdx === 3
                            ? 'right-0 xl:right-0'
                            : 'left-1/2 -translate-x-1/2';

                      const tailAlignClass =
                        colIdx === 0
                          ? 'left-10'
                          : colIdx === 3
                            ? 'right-10'
                            : 'left-1/2 -translate-x-1/2';

                      return (
                        <div
                          key={node.numero}
                          className="relative flex items-center"
                          style={{ transformStyle: 'preserve-3d' }}
                        >
                          <motion.div
                            tabIndex={0}
                            role="button"
                            aria-label={`Actividad ${node.numero}: ${node.actividad}`}
                            onMouseEnter={() => setHoveredStep(node.numero)}
                            onMouseLeave={() => setHoveredStep(null)}
                            onFocus={() => setHoveredStep(node.numero)}
                            onBlur={() => setHoveredStep(null)}
                            onClick={() =>
                              setPinnedStep((prev) => (prev === node.numero ? null : node.numero))
                            }
                            animate={
                              isometric3D
                                ? {
                                    rotateX: isActiveCloud ? 0 : 4,
                                    rotateY: isActiveCloud ? 0 : -2,
                                    y: isActiveCloud ? -10 : 0,
                                    scale: isActiveCloud ? 1.03 : 1,
                                  }
                                : {
                                    y: isActiveCloud ? -6 : 0,
                                    scale: isActiveCloud ? 1.02 : 1,
                                  }
                            }
                            transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                            className={`relative w-full h-full rounded-2xl p-4 flex flex-col justify-between gap-3 cursor-pointer outline-none transition-shadow ${
                              isCommittee
                                ? 'bg-[#FAF6F0] border-2 border-[#C7A97F] text-[#0F2740] shadow-[0_8px_0_#B99D78,0_16px_26px_rgba(140,109,70,0.18)]'
                                : isDecision
                                  ? 'bg-[#EEF4F9] border-2 border-[#1A659E] text-[#0F2740] shadow-[0_8px_0_#1A659E,0_16px_26px_rgba(26,101,158,0.2)]'
                                  : 'bg-white border-2 border-[#0B436E] text-[#0F2740] shadow-[0_8px_0_#0B436E,0_16px_26px_rgba(11,67,110,0.18)]'
                            } ${isActiveCloud ? 'ring-4 ring-[#D8C3A5]/60 z-30' : 'z-10'}`}
                          >
                            {/* Floating Speech Cloud ("Nube Emergente") */}
                            <AnimatePresence>
                              {isActiveCloud && (
                                <motion.div
                                  initial={{ opacity: 0, y: 12, scale: 0.9 }}
                                  animate={{ opacity: 1, y: 0, scale: 1 }}
                                  exit={{ opacity: 0, y: 8, scale: 0.94 }}
                                  transition={{ duration: 0.2, ease: 'easeOut' }}
                                  onClick={(e) => e.stopPropagation()}
                                  className={`absolute bottom-[calc(100%+18px)] ${cloudAlignClass} w-[290px] sm:w-[320px] z-40`}
                                >
                                  <div className="relative">
                                    <div
                                      aria-hidden="true"
                                      className="absolute -top-3.5 left-6 w-12 h-8 rounded-full bg-white border-t-2 border-l-2 border-[#0B436E]/25"
                                    />
                                    <div
                                      aria-hidden="true"
                                      className="absolute -top-5 left-16 w-16 h-10 rounded-full bg-white border-t-2 border-[#0B436E]/25"
                                    />
                                    <div
                                      aria-hidden="true"
                                      className="absolute -top-3.5 right-8 w-12 h-8 rounded-full bg-white border-t-2 border-r-2 border-[#0B436E]/25"
                                    />

                                    <div className="relative bg-white border-2 border-[#0B436E]/25 rounded-[28px] p-4 shadow-[0_14px_34px_rgba(11,67,110,0.22),0_4px_0_#DCE7F0] text-left">
                                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#EEF4F9]">
                                        <span className="font-mono text-[11px] font-bold text-[#0B436E] tabular-nums">
                                          PASO {String(node.numero).padStart(2, '0')} ·{' '}
                                          {getSymbolLabel(node.flowSymbol)}
                                        </span>
                                        <span className="text-[10px] font-semibold text-[#8C6D46]">
                                          Nube descriptiva
                                        </span>
                                      </div>

                                      <p className="mt-2 font-display text-xs font-bold text-[#0F2740]">
                                        {node.actividad}
                                      </p>

                                      <p className="mt-1.5 text-xs text-[#274059] leading-relaxed">
                                        {node.descripcion}
                                      </p>

                                      <div className="mt-3 pt-2.5 border-t border-[#EEF4F9] space-y-1 text-[11px]">
                                        <p className="text-[#52677A]">
                                          <strong className="text-[#0B436E]">Responsable:</strong>{' '}
                                          {node.responsable}
                                        </p>
                                        <p className="text-[#52677A]">
                                          <strong className="text-[#0B436E]">Documento:</strong>{' '}
                                          {node.registro}
                                        </p>
                                        {node.registroUrl && (
                                          <a
                                            href={node.registroUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 font-semibold text-[#0B436E] underline mt-1"
                                          >
                                            <ExternalLink className="w-3 h-3" />
                                            <span>Abrir formato diagnóstico</span>
                                          </a>
                                        )}
                                      </div>
                                    </div>

                                    <div
                                      aria-hidden="true"
                                      className={`absolute -bottom-2.5 ${tailAlignClass} w-5 h-5 rotate-45 bg-white border-r-2 border-b-2 border-[#0B436E]/25`}
                                    />
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>

                            {/* Node Top Row */}
                            <div className="flex items-center justify-between gap-2">
                              <span
                                className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg tabular-nums ${
                                  isCommittee ? 'bg-[#8C6D46] text-white' : 'bg-[#0B436E] text-white'
                                }`}
                              >
                                {String(node.numero).padStart(2, '0')}
                              </span>

                              {isDecision ? (
                                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-[#0B436E]">
                                  <span className="w-3 h-3 rotate-45 bg-[#0B436E] inline-block" />
                                  <span>Decisión Viabilidad</span>
                                </span>
                              ) : (
                                <span className="text-[10px] font-semibold text-[#52677A]">
                                  {getSymbolLabel(node.flowSymbol)}
                                </span>
                              )}
                            </div>

                            {/* Activity Title */}
                            <div>
                              <h4 className="font-display text-sm font-bold text-[#0F2740] leading-snug">
                                {node.actividad}
                              </h4>
                              <p className="mt-1.5 text-[11px] font-medium text-[#52677A]">
                                Resp.: {node.responsable}
                              </p>
                            </div>

                            {/* Attached 3D Document Row */}
                            <div className="pt-2.5 border-t border-[#DCE7F0] flex items-center gap-2 bg-[#F8FAFC] -mx-1 px-2.5 py-2 rounded-xl border">
                              <FileText className="w-3.5 h-3.5 text-[#8C6D46] shrink-0" />
                              <span className="text-[11px] font-semibold text-[#0B436E] leading-tight">
                                {node.flowShortDoc}
                              </span>
                            </div>
                          </motion.div>

                          {colIdx < phaseRows.length - 1 && (
                            <div
                              aria-hidden="true"
                              className="hidden xl:flex items-center justify-center absolute -right-5 top-1/2 -translate-y-1/2 z-0"
                            >
                              <div className="flex items-center">
                                <div className="w-3 h-1 bg-[#0B436E]/45 rounded-full" />
                                <ArrowRight className="w-4 h-4 text-[#0B436E] -ml-1" />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {phaseIdx < visiblePhases.length - 1 && (
                  <div className="flex justify-center">
                    <div className="flex flex-col items-center">
                      <div className="w-0.5 h-5 bg-[#0B436E]/45" />
                      <span className="px-3 py-1 rounded-lg bg-[#EEF4F9] border border-[#DCE7F0] text-[10px] font-mono font-semibold text-[#0B436E] shadow-[0_3px_0_#D2E0EC]">
                        Continúa a {visiblePhases[phaseIdx + 1].code}
                      </span>
                      <ArrowDown className="w-4 h-4 text-[#0B436E] mt-0.5" />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex justify-center mt-6">
          <div className="flex flex-col items-center">
            <div className="w-0.5 h-5 bg-[#8C6D46]/50" />
            <ArrowDown className="w-4 h-4 text-[#8C6D46] -mt-1" />
          </div>
        </div>

        {/* End Terminal Node (ISO Terminator) */}
        <div className="flex justify-center mt-2">
          <motion.div
            whileHover={{ y: -4, scale: 1.03 }}
            className="px-6 py-2.5 rounded-full bg-[#FAF6F0] text-[#0F2740] border-2 border-[#8C6D46] font-display text-xs sm:text-sm font-bold tracking-wide inline-flex items-center gap-2 shadow-[0_6px_0_#B99D78,0_14px_24px_rgba(140,109,70,0.2)]"
          >
            <Sparkles className="w-4 h-4 text-[#8C6D46]" />
            <span>FIN · Auditorías, Mejora Continua y Retroalimentación a Alta Gerencia</span>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

export function DetailedMatrixSection() {
  const [matrixSearch, setMatrixSearch] = useState('');

  const filteredMatrixRows = useMemo(() => {
    const q = matrixSearch.trim().toLowerCase();
    if (!q) return MATRIX_ROWS;
    return MATRIX_ROWS.filter(
      (r) =>
        String(r.numero).includes(q) ||
        r.actividad.toLowerCase().includes(q) ||
        r.descripcion.toLowerCase().includes(q) ||
        r.responsable.toLowerCase().includes(q) ||
        r.registro.toLowerCase().includes(q)
    );
  }, [matrixSearch]);

  return (
    <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#EEF4F9]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EEF4F9] text-[#0B436E] flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#8C6D46]">
              Procedimiento Operativo · Documento MDBSL--01
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2740]">
              MATRIZ DETALLADA BIENESTAR SOCIAL LABORAL
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex bg-[#EEF4F9] border border-[#DCE7F0] rounded-2xl px-2 pt-1.5 shrink-0">
            <CharacterAnimator
              poseSequence={['concentracion', 'escribiendo', 'aprobacion']}
              size="sm"
            />
          </div>
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#52677A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={matrixSearch}
              onChange={(e) => setMatrixSearch(e.target.value)}
              placeholder="Buscar actividad, responsable..."
              className="w-full min-h-[42px] pl-10 pr-3.5 py-2 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E]"
            />
          </div>
        </div>
      </div>

      {/* Metrics Strip respecting the exact matrix metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-[#F8FAFC] border border-[#DCE7F0] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#8C6D46]">
            <ClipboardList className="w-4 h-4" />
            <span>Secuencia Operativa</span>
          </div>
          <p className="mt-1 font-mono text-2xl font-bold text-[#0B436E] tabular-nums">
            12 Actividades
          </p>
          <p className="mt-0.5 text-xs text-[#52677A]">Numeradas del 1 al 12</p>
        </div>

        <div className="rounded-2xl bg-[#FAF6F0] border border-[#E5D7C3] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#8C6D46]">
            <Layers className="w-4 h-4" />
            <span>Cobertura Diagnóstica</span>
          </div>
          <p className="mt-1 font-mono text-2xl font-bold text-[#0B436E] tabular-nums">
            5 Dimensiones
          </p>
          <p className="mt-0.5 text-xs text-[#52677A]">
            Física, mental, económica, familiar y social
          </p>
        </div>

        <div className="rounded-2xl bg-[#F8FAFC] border border-[#DCE7F0] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#8C6D46]">
            <Users className="w-4 h-4" />
            <span>Responsables</span>
          </div>
          <p className="mt-1 font-mono text-2xl font-bold text-[#0B436E] tabular-nums">
            9 TH · 3 Comité
          </p>
          <p className="mt-0.5 text-xs text-[#52677A]">
            Talento Humano y Comité de Bienestar
          </p>
        </div>

        <div className="rounded-2xl bg-[#FAF6F0] border border-[#E5D7C3] p-4">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#8C6D46]">
            <FileText className="w-4 h-4" />
            <span>Trazabilidad</span>
          </div>
          <p className="mt-1 font-mono text-2xl font-bold text-[#0B436E] tabular-nums">
            12 Registros
          </p>
          <p className="mt-0.5 text-xs text-[#52677A]">
            Listado maestro y auditorías futuras
          </p>
        </div>
      </div>

      {/* Exact Spreadsheet Format Table */}
      <div className="overflow-x-auto rounded-2xl border border-[#3E5365]">
        <div className="min-w-[920px]">
          <div className="grid grid-cols-12 border-b-2 border-[#3E5365] bg-white text-[#0F2740]">
            <div className="col-span-3 border-r border-[#3E5365] p-3 flex items-center justify-center">
              <img
                src={SERPAT_LOGO_URL}
                alt="SerPAT Servicios de Patología"
                referrerPolicy="no-referrer"
                className="h-12 w-auto object-contain"
              />
            </div>
            <div className="col-span-6 border-r border-[#3E5365] grid grid-rows-2 text-center">
              <div className="border-b border-[#3E5365] px-3 py-2 flex items-center justify-center font-display text-xs sm:text-sm font-bold tracking-wide">
                SERPAT SERVICIOS DE PATOLOGÍA S.A.S
              </div>
              <div className="px-3 py-2 flex items-center justify-center font-display text-xs sm:text-sm font-bold tracking-wide">
                MATRIZ DETALLADA BIENESTAR SOCIAL LABORAL
              </div>
            </div>
            <div className="col-span-3 grid grid-rows-3 text-center text-xs font-semibold">
              <div className="border-b border-[#3E5365] px-3 py-1.5 flex items-center justify-center font-mono tabular-nums">
                CÓDIGO: MDBSL--01
              </div>
              <div className="border-b border-[#3E5365] px-3 py-1.5 flex items-center justify-center font-mono tabular-nums">
                VERSIÓN: 01
              </div>
              <div className="px-3 py-1.5 flex items-center justify-center font-mono tabular-nums">
                FECHA: 09/09/2026
              </div>
            </div>
          </div>

          <div className="bg-[#EEF3F8] border-b border-[#3E5365] py-2.5 px-4 text-center font-display text-sm sm:text-base font-bold text-[#0F2740] tracking-wide">
            MATRIZ DETALLADA BIENESTAR SOCIAL LABORAL
          </div>

          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#F6F9FC] border-b-2 border-[#3E5365] text-[#0F2740]">
                <th className="w-[8%] border-r border-[#3E5365] px-2 py-3 text-center font-display font-bold">
                  NÚMERO
                </th>
                <th className="w-[21%] border-r border-[#3E5365] px-3 py-3 text-center font-display font-bold">
                  ACTIVIDAD
                </th>
                <th className="w-[34%] border-r border-[#3E5365] px-3 py-3 text-center font-display font-bold">
                  DESCRIPCIÓN
                </th>
                <th className="w-[15%] border-r border-[#3E5365] px-3 py-3 text-center font-display font-bold">
                  RESPONSABLE
                </th>
                <th className="w-[22%] px-3 py-3 text-center font-display font-bold">
                  REGISTRO
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredMatrixRows.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-sm text-[#52677A] bg-white"
                  >
                    No se encontraron actividades que coincidan con “{matrixSearch}”.
                  </td>
                </tr>
              ) : (
                filteredMatrixRows.map((row) => (
                  <tr
                    key={row.numero}
                    className={`border-b border-[#3E5365] last:border-b-0 align-middle ${
                      row.shaded ? 'bg-[#DCE4EE]' : 'bg-white'
                    }`}
                  >
                    <td className="border-r border-[#3E5365] px-2 py-3 text-center font-mono font-bold text-[#0F2740] tabular-nums">
                      {row.numero}
                    </td>
                    <td className="border-r border-[#3E5365] px-3 py-3 text-center font-semibold text-[#0F2740]">
                      {row.actividad}
                    </td>
                    <td className="border-r border-[#3E5365] px-3 py-3 text-[#1E364D] leading-relaxed">
                      {row.descripcion}
                    </td>
                    <td className="border-r border-[#3E5365] px-3 py-3 text-center font-medium text-[#0F2740]">
                      {row.responsable}
                    </td>
                    <td className="px-3 py-3 text-center text-[#1E364D]">
                      {row.registroUrl ? (
                        <a
                          href={row.registroUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#0B436E] hover:text-[#1A659E] underline decoration-[#0B436E]/45 underline-offset-2 break-all"
                        >
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                          <span>{row.registroUrl}</span>
                        </a>
                      ) : (
                        <span>{row.registro}</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
