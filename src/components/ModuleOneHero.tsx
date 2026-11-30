import { useState } from 'react';
import { ArrowRight, HeartHandshake, Microscope } from 'lucide-react';
import { HERO_IMAGE_URL, SERPAT_LOGO_URL, type SectionId } from '../types';

interface ModuleOneHeroProps {
  onNavigate: (section: SectionId) => void;
  totalRegistrations: number;
  totalIncentives: number;
  totalReportsSent: number;
}

const ARCHITECTURE_PILLARS = [
  {
    index: '01.',
    title: 'Presentación y Captura Humana',
    description:
      'Módulo de bienvenida institucional con registro ágil para cada área de patología y correo automático de agradecimiento.',
  },
  {
    index: '02.',
    title: 'Recompensas y Métricas Automáticas',
    description:
      'Cálculo transparente de puntaje según precisión diagnóstica, oportunidad, bioseguridad y trabajo en equipo.',
  },
  {
    index: '03.',
    title: 'Patty, Asistente Virtual con IA',
    description:
      'Atención en lenguaje natural para dudas de bienestar, creación de productos internos y envío de resúmenes por correo.',
  },
  {
    index: '04.',
    title: 'Reportes de Actividad en Tiempo Real',
    description:
      'Base de datos sistematizada con consolidados por departamento, historial de canjes y exportación inmediata.',
  },
];

export function ModuleOneHero({
  onNavigate,
  totalRegistrations,
  totalIncentives,
  totalReportsSent,
}: ModuleOneHeroProps) {
  const [heroImgError, setHeroImgError] = useState(false);

  return (
    <section id="presentacion" className="py-8 sm:py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Hero 2-column stretch layout */}
        <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-10 lg:p-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between gap-8">
              <div>
                <div className="flex flex-wrap items-center gap-4 pb-6 border-b border-[#EEF4F9]">
                  <img
                    src={SERPAT_LOGO_URL}
                    alt="SerPAT Servicios de Patología"
                    referrerPolicy="no-referrer"
                    className="h-16 sm:h-20 w-auto object-contain"
                  />
                  <div className="text-xs text-[#52677A] flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-[#0B436E]">Módulo 2 · Presentación</span>
                    <span aria-hidden="true">·</span>
                    <span>Sistematización de Bienestar Social Laboral</span>
                  </div>
                </div>

                <h1
                  className="mt-7 font-display font-bold tracking-tight text-[#0F2740] leading-[1.15]"
                  style={{ fontSize: 'clamp(1.75rem, 3.1vw, 2.75rem)', textWrap: 'balance' }}
                >
                  Herramienta sistematización y administración de bienestar social laboral/incentivos y reconocimientos para los trabajadores de SERPAT
                </h1>

                <p className="mt-5 text-base sm:text-lg text-[#52677A] leading-relaxed max-w-2xl">
                  Diseñada especialmente para el equipo clínico, técnico y administrativo de{' '}
                  <strong className="font-semibold text-[#0B436E]">SerPAT Servicios de Patología</strong>.
                  Integramos calidez humana, orden operativo y tecnología con inteligencia artificial para cuidar a quienes hacen posible cada diagnóstico.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('registro')}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-[#0B436E] text-white text-sm font-semibold hover:bg-[#1A659E] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <span>Registrarme en Bienestar SerPAT</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('patty')}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-[#FAF6F0] text-[#0B436E] border border-[#D8C3A5] text-sm font-semibold hover:bg-[#F2E9DB] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <HeartHandshake className="w-4 h-4 text-[#8C6D46]" />
                  <span>Conversar con Patty IA</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 flex">
              <div className="relative w-full min-h-[280px] lg:min-h-full rounded-2xl overflow-hidden bg-[#EEF4F9] border border-[#DCE7F0]">
                {!heroImgError ? (
                  <img
                    src={HERO_IMAGE_URL}
                    alt="Equipo clínico de SerPAT colaborando en laboratorio de patología"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="w-full h-full object-cover lg:absolute lg:inset-0"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#EEF4F9] to-[#FAF6F0]">
                    <Microscope className="w-12 h-12 text-[#0B436E]" />
                    <p className="mt-3 text-sm font-semibold text-[#0B436E]">
                      Bienestar Clínico y Humano SerPAT
                    </p>
                  </div>
                )}
                <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#0B436E]/90 via-[#0B436E]/55 to-transparent text-white">
                  <p className="text-xs text-[#E9DFCF] font-medium">
                    Patología Quirúrgica · Histotecnología · Citología
                  </p>
                  <p className="mt-1 text-sm font-semibold">
                    Profesionalismo diagnóstico con respaldo humano continuo
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Full-width 4-column KPI strip below hero split */}
          <div className="mt-10 pt-8 border-t border-[#EEF4F9] grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-xs text-[#52677A]">Colaboradores registrados</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#0B436E] tabular-nums">
                {totalRegistrations}
              </p>
              <p className="mt-1 text-xs text-[#8C6D46]">Base activa con bienvenida</p>
            </div>
            <div>
              <p className="text-xs text-[#52677A]">Recompensas activas</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#0B436E] tabular-nums">
                {totalIncentives}
              </p>
              <p className="mt-1 text-xs text-[#8C6D46]">Catálogo personalizado</p>
            </div>
            <div>
              <p className="text-xs text-[#52677A]">Correos y resúmenes</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#0B436E] tabular-nums">
                {totalReportsSent}
              </p>
              <p className="mt-1 text-xs text-[#8C6D46]">Despacho automático</p>
            </div>
            <div>
              <p className="text-xs text-[#52677A]">Cobertura operativa</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#0B436E] tabular-nums">
                6 áreas
              </p>
              <p className="mt-1 text-xs text-[#8C6D46]">Laboratorio integral SerPAT</p>
            </div>
          </div>
        </div>

        {/* Clean editorial numbered architecture */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {ARCHITECTURE_PILLARS.map((pillar) => (
            <div
              key={pillar.index}
              className="bg-white border border-[#DCE7F0] rounded-2xl p-6 flex flex-col justify-between"
            >
              <div>
                <p className="font-mono text-xs font-semibold text-[#8C6D46]">
                  {pillar.index}
                </p>
                <h2 className="mt-2 font-display text-base font-bold text-[#0F2740]">
                  {pillar.title}
                </h2>
                <p className="mt-2 text-sm text-[#52677A] leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
