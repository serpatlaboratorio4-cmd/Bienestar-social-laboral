import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Bot,
  CalendarCheck2,
  CalendarDays,
  Compass,
  Inbox,
  PlayCircle,
  UserPlus,
} from 'lucide-react';
import { CharacterAnimator } from './CharacterAnimator';
import { DirectRegistrationModule } from './DirectRegistrationModule';
import { PattyAssistant } from './PattyAssistant';
import { SpecialDatesWidget } from './SpecialDatesWidget';
import { MODULES_REGISTRY } from '../data/modulesRegistry';
import {
  SERPAT_LOGO_URL,
  type ActivityLogRecord,
  type CollaboratorMilestone,
  type EmailDispatchRecord,
  type PattySessionRecord,
  type RegisteredWorkerInfo,
  type RegistrationRecord,
  type SectionId,
  type WellnessProduct,
} from '../types';

interface DashboardHomeProps {
  userName?: string;
  defaultEmail?: string;
  registeredWorker?: RegisteredWorkerInfo | null;
  onWorkerRegistered?: (worker: RegisteredWorkerInfo) => void;
  onDirectRegistrationSaved?: (registration: RegistrationRecord) => Promise<void> | void;
  collaboratorMilestones: CollaboratorMilestone[];
  totalRegistrations: number;
  totalIncentives: number;
  totalReportsSent: number;
  recentActivities: ActivityLogRecord[];
  products: WellnessProduct[];
  onSessionSaved: (
    session: PattySessionRecord,
    emailDispatch?: EmailDispatchRecord
  ) => Promise<void>;
  onProductSaved: (product: WellnessProduct) => Promise<void>;
  onNavigate: (section: SectionId) => void;
  onStartTutorial: (moduleIndex?: number) => void;
}

const MODULE_ICONS: Record<SectionId, typeof Compass> = {
  inicio: Compass,
  presentacion: Compass,
  manual: BookOpen,
  registro: UserPlus,
  incentivos: Award,
  patty: Bot,
  reportes: BarChart3,
  calendario: CalendarDays,
  programa_anual: CalendarCheck2,
  buzon: Inbox,
};

export function DashboardHome({
  userName,
  defaultEmail = '',
  registeredWorker = null,
  onWorkerRegistered,
  onDirectRegistrationSaved,
  collaboratorMilestones,
  totalRegistrations,
  totalIncentives,
  totalReportsSent,
  recentActivities,
  products,
  onSessionSaved,
  onProductSaved,
  onNavigate,
  onStartTutorial,
}: DashboardHomeProps) {
  const displayModules = MODULES_REGISTRY.filter((m) => m.sectionId !== 'inicio');

  function scrollToRegistration() {
    const input = document.getElementById('inicio-reg-nombre');
    if (input) {
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      input.focus();
    } else {
      onNavigate('registro');
    }
  }

  return (
    <section id="inicio" className="py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Welcome Dashboard Banner + Audiovisual Tutorial Launch */}
        <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-9">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-5">
              <div className="flex flex-wrap items-center gap-4">
                <img
                  src={SERPAT_LOGO_URL}
                  alt="SerPAT Servicios de Patología"
                  referrerPolicy="no-referrer"
                  className="h-32 sm:h-40 lg:h-48 w-auto max-w-full object-contain"
                />
                <span className="text-xs font-semibold text-[#8C6D46]">
                  Pantalla de Inicio · Centro de Bienestar Social Laboral
                </span>
              </div>

              <h1
                className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F2740] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                {userName
                  ? `Hola, ${userName.split(' ')[0]}. Bienvenido al panel de SerPAT`
                  : 'Herramienta sistematización y administración de bienestar social laboral/incentivos y reconocimientos para los trabajadores de SERPAT'}
              </h1>

              <p className="text-sm sm:text-base text-[#52677A] leading-relaxed max-w-2xl">
                Administra incentivos personalizados, consulta métricas de desempeño clínico, conversa con Patty IA y genera reportes automáticos desde un solo lugar pensado para el equipo de patología.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onStartTutorial(0)}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-[#0B436E] text-white text-sm font-semibold hover:bg-[#1A659E] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <PlayCircle className="w-4 h-4" />
                  <span>Iniciar tutorial audiovisual</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('presentacion')}
                  className="min-h-[48px] px-5 py-3 rounded-xl bg-[#FAF6F0] text-[#0B436E] border border-[#D8C3A5] text-sm font-semibold hover:bg-[#F2E9DB] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <span>Explorar Módulo 1</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 bg-[#FAF6F0] border border-[#E5D7C3] rounded-2xl p-5 flex flex-col items-center text-center">
              <CharacterAnimator
                poseSequence={['saludo', 'explicando', 'guino', 'motivada']}
                size="md"
                useMedicaAvatar
                caption="Guía audiovisual en español latino"
              />
              <button
                type="button"
                onClick={() => onStartTutorial(0)}
                className="mt-3 min-h-[40px] px-4 py-2 rounded-xl bg-white border border-[#E5D7C3] text-xs font-semibold text-[#0B436E] hover:bg-[#EEF4F9] transition-colors cursor-pointer"
              >
                Escuchar recorrido completo
              </button>
            </div>
          </div>

          {/* 4-Column Live KPI Summary */}
          <div className="mt-8 pt-6 border-t border-[#EEF4F9] grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div>
              <p className="text-xs text-[#52677A]">Colaboradores en base</p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#0B436E] tabular-nums">
                {totalRegistrations}
              </p>
              <p className="mt-0.5 text-xs text-[#8C6D46]">Con correo de bienvenida</p>
            </div>
            <div>
              <p className="text-xs text-[#52677A]">Incentivos disponibles</p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#0B436E] tabular-nums">
                {totalIncentives}
              </p>
              <p className="mt-0.5 text-xs text-[#8C6D46]">Recompensas SerPAT</p>
            </div>
            <div>
              <p className="text-xs text-[#52677A]">Reportes y correos</p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#0B436E] tabular-nums">
                {totalReportsSent}
              </p>
              <p className="mt-0.5 text-xs text-[#8C6D46]">Resúmenes despachados</p>
            </div>
            <div>
              <p className="text-xs text-[#52677A]">Módulos integrados</p>
              <p className="mt-1 font-mono text-2xl font-bold text-[#0B436E] tabular-nums">
                {displayModules.length}
              </p>
              <p className="mt-0.5 text-xs text-[#8C6D46]">Con tutoría audiovisual</p>
            </div>
          </div>
        </div>

        {/* Special Dates Query & Automatic Notifications Section */}
        <SpecialDatesWidget
          milestones={collaboratorMilestones}
          onNavigate={onNavigate}
          onFocusRegistration={scrollToRegistration}
        />

        {/* Direct Registration Module inside the main landing page */}
        <DirectRegistrationModule
          idPrefix="inicio-reg"
          defaultNombre={userName}
          defaultCorreo={defaultEmail}
          onWorkerRegistered={onWorkerRegistered}
          onDirectRegistrationSaved={onDirectRegistrationSaved}
        />

        {/* Embedded Patty Virtual Assistant inside the main landing page */}
        <PattyAssistant
          embedded
          autoPlayVoice={false}
          defaultName={registeredWorker?.nombre || userName || ''}
          defaultEmail={registeredWorker?.correo || defaultEmail}
          defaultArea={registeredWorker?.area || ''}
          products={products}
          onSessionSaved={onSessionSaved}
          onProductSaved={onProductSaved}
        />

        {/* Module Access Cards Grid */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
            <div>
              <p className="text-xs font-semibold text-[#8C6D46]">
                Acceso Directo por Módulos
              </p>
              <h2 className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#0F2740]">
                Selecciona un módulo o inicia su guía interactiva
              </h2>
            </div>
            <p className="text-xs text-[#52677A]">
              Cada nuevo módulo agrega automáticamente su tarjeta y su tutoría audiovisual.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayModules.map((mod) => {
              const Icon = MODULE_ICONS[mod.sectionId];
              const registryIdx = MODULES_REGISTRY.findIndex((m) => m.id === mod.id);
              const isSand = mod.accentTone === 'sand';
              return (
                <article
                  key={mod.id}
                  className="bg-white border border-[#DCE7F0] rounded-2xl p-6 flex flex-col justify-between gap-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          isSand
                            ? 'bg-[#FAF6F0] text-[#8C6D46] border border-[#E5D7C3]'
                            : 'bg-[#EEF4F9] text-[#0B436E]'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-xs font-medium text-[#52677A]">
                        {mod.statusLabel}
                      </span>
                    </div>

                    <h3 className="mt-4 font-display text-base font-bold text-[#0F2740]">
                      {mod.moduleCode} · {mod.title}
                    </h3>
                    <p className="mt-2 text-sm text-[#52677A] leading-relaxed">
                      {mod.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[#EEF4F9] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate(mod.sectionId)}
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0B436E] text-white text-xs font-semibold hover:bg-[#1A659E] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Abrir módulo</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartTutorial(registryIdx)}
                      className="min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAF6F0] text-[#0B436E] border border-[#E5D7C3] text-xs font-semibold hover:bg-[#F2E9DB] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <PlayCircle className="w-3.5 h-3.5 text-[#8C6D46]" />
                      <span>Ver tutoría</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Navigation Architecture + Recent Activity Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 bg-[#FAF6F0] border border-[#E5D7C3] rounded-2xl p-6 space-y-4">
            <p className="text-xs font-semibold text-[#8C6D46]">
              Estructura de Navegación Principal
            </p>
            <h3 className="font-display text-lg font-bold text-[#0F2740]">
              Cómo moverte rápido en escritorio y celular
            </h3>
            <div className="space-y-3 text-sm text-[#52677A]">
              <p>
                <strong className="text-[#0B436E]">Menú Lateral (Escritorio):</strong>{' '}
                Barra fija izquierda con acceso directo al Dashboard, cada módulo y el botón permanente del Tutorial Audiovisual.
              </p>
              <p>
                <strong className="text-[#0B436E]">Barra Inferior (Móvil):</strong>{' '}
                Cinco accesos ergonómicos pensados para el pulgar (`Inicio`, `Registro`, `Incentivos`, `Patty IA`, `Reportes`), manteniendo libre más del 85% de la pantalla.
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-[#DCE7F0] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#8C6D46]">
                  Actividad Reciente
                </p>
                <h3 className="font-display text-lg font-bold text-[#0F2740]">
                  Últimos movimientos del equipo
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('reportes')}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#EEF4F9] text-xs font-semibold text-[#0B436E] hover:bg-[#DCE7F0] cursor-pointer"
              >
                Ver todos
              </button>
            </div>

            {recentActivities.length === 0 ? (
              <p className="text-sm text-[#52677A] py-3">
                Aún no hay movimientos registrados en esta sesión. Registra un colaborador o conversa con Patty IA para ver la actividad en vivo.
              </p>
            ) : (
              <div className="divide-y divide-[#EEF4F9]">
                {recentActivities.slice(0, 3).map((act) => (
                  <div key={act.id} className="py-2.5 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0F2740] truncate">
                        {act.actorName} · {act.actionType}
                      </p>
                      <p className="text-xs text-[#52677A] truncate">{act.detail}</p>
                    </div>
                    <span className="font-mono text-xs text-[#52677A] tabular-nums shrink-0">
                      {new Date(act.createdAt).toLocaleTimeString('es-CO', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
