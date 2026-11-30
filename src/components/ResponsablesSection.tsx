import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Briefcase,
  Building2,
  ClipboardCheck,
  FileSignature,
  HeartHandshake,
  Microscope,
  ShieldCheck,
  Sparkles,
  TestTube2,
  Truck,
  UserCheck,
} from 'lucide-react';
import { ManualCharacterCanvas } from './ManualCharacterCanvas';

interface ResponsableRole {
  id: string;
  index: string;
  title: string;
  scope: string;
  contribution: string;
  accent: 'navy' | 'sand';
}

const RESPONSABLES_ROLES: ResponsableRole[] = [
  {
    id: 'gerencia',
    index: '01',
    title: 'Gerencia',
    scope: 'Dirección y respaldo institucional',
    contribution:
      'Lidera el cumplimiento estratégico del manual, aprueba recursos y promueve una cultura organizacional agradable, respetuosa y colaborativa.',
    accent: 'navy',
  },
  {
    id: 'patologo',
    index: '02',
    title: 'Patólogo',
    scope: 'Liderazgo médico diagnóstico',
    contribution:
      'Participa activamente en las jornadas de bienestar laboral y fomenta el respeto mutuo y la cohesión entre el equipo médico y técnico.',
    accent: 'sand',
  },
  {
    id: 'citotecnologo',
    index: '03',
    title: 'Citotecnólogo',
    scope: 'Análisis citológico y autocuidado',
    contribution:
      'Se integra a las pausas activas, actividades de salud visual y espacios de reconocimiento para sostener el equilibrio laboral.',
    accent: 'navy',
  },
  {
    id: 'histotecnologo',
    index: '04',
    title: 'Histotecnólogo',
    scope: 'Procesamiento histológico',
    contribution:
      'Aporta a la convivencia sana del laboratorio técnico y contribuye activamente en el desarrollo de las iniciativas de bienestar.',
    accent: 'sand',
  },
  {
    id: 'auxiliar-lab',
    index: '05',
    title: 'Auxiliar de laboratorio',
    scope: 'Soporte operativo y bioseguridad',
    contribution:
      'Colabora en la ejecución y disfrute de los espacios de bienestar social, fortaleciendo el compañerismo y la empatía diaria.',
    accent: 'navy',
  },
  {
    id: 'secretaria',
    index: '06',
    title: 'Secretaria',
    scope: 'Atención, agenda y comunicación',
    contribution:
      'Facilita la divulgación interna de convocatorias y promueve un trato cálido, cordial y colaborativo con todo el equipo.',
    accent: 'sand',
  },
  {
    id: 'mensajero',
    index: '07',
    title: 'Mensajero',
    scope: 'Logística externa y enlace',
    contribution:
      'Se vincula a las jornadas de integración, pausas saludables y actividades de reconocimiento como parte esencial de SerPAT.',
    accent: 'navy',
  },
  {
    id: 'servicios-generales',
    index: '08',
    title: 'Auxiliar de servicios generales',
    scope: 'Entornos dignos y armoniosos',
    contribution:
      'Contribuye al bienestar colectivo participando en las actividades del manual y cuidando espacios limpios, seguros y agradables.',
    accent: 'sand',
  },
];

function getRoleIcon(id: string) {
  switch (id) {
    case 'gerencia':
      return Building2;
    case 'patologo':
      return Microscope;
    case 'citotecnologo':
      return TestTube2;
    case 'histotecnologo':
      return ClipboardCheck;
    case 'auxiliar-lab':
      return ShieldCheck;
    case 'secretaria':
      return FileSignature;
    case 'mensajero':
      return Truck;
    default:
      return Briefcase;
  }
}

export function ResponsablesSection() {
  const [selectedRoleId, setSelectedRoleId] = useState<string>('gerencia');

  const activeRole =
    RESPONSABLES_ROLES.find((r) => r.id === selectedRoleId) ?? RESPONSABLES_ROLES[0];

  return (
    <div className="rounded-3xl overflow-hidden border border-[#245C8F] bg-gradient-to-br from-[#0A355C] via-[#1B5F9B] to-[#6FA8DD] text-white shadow-[0_18px_42px_rgba(11,67,110,0.24)]">
      {/* Top Institutional Showcase Container */}
      <div className="p-6 sm:p-10 space-y-8">
        {/* Section Title Strip */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-white/20">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/15 border border-white/30 text-white flex items-center justify-center shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-[#F4E3C9]">
                Corresponsabilidad Organizacional · Documento MD-PP-01
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                RESPONSABLES DE BIENESTAR SOCIAL LABORAL
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono text-white/90 tabular-nums">
            <span>8 Roles Comprometidos</span>
            <span aria-hidden="true">·</span>
            <span>100% Personal SerPAT</span>
          </div>
        </div>

        {/* Visual Hero Stage: Animated Left + Right Lab Characters flanking the Verbatim Commitment Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Male Specialist Character (pointing towards commitment card) */}
          <div className="lg:col-span-3 flex flex-col items-center justify-end order-2 lg:order-1">
            <div className="w-full max-w-[230px] rounded-3xl bg-white/15 border border-white/25 p-3 flex flex-col items-center shadow-[0_12px_28px_rgba(7,31,55,0.2)]">
              <ManualCharacterCanvas
                artworkId="responsablesMale"
                alt="Especialista masculino de SerPAT señalando el compromiso de responsables"
                className="h-60 sm:h-64 w-full"
              />
              <p className="mt-1 text-[11px] font-semibold text-[#F4E3C9] text-center">
                Equipo Clínico y Técnico
              </p>
            </div>
          </div>

          {/* Center Verbatim Statement Card */}
          <motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.2 }}
            className="lg:col-span-6 order-1 lg:order-2 rounded-3xl bg-white text-[#0F2740] p-6 sm:p-8 border-2 border-[#D8C3A5] shadow-[0_14px_0_#0A355C,0_24px_44px_rgba(7,31,55,0.32)] space-y-4"
          >
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#EEF4F9]">
              <div className="flex items-center gap-2 text-xs font-bold text-[#8C6D46]">
                <HeartHandshake className="w-4 h-4" />
                <span>Compromiso Compartido SerPAT</span>
              </div>
              <span className="font-mono text-xs font-bold text-[#0B436E] tabular-nums">
                MD-PP-01
              </span>
            </div>

            <p className="text-sm sm:text-base text-[#132C47] leading-relaxed font-medium text-center">
              El cumplimiento y desarrollo de las actividades establecidas en el presente manual estará a cargo de la{' '}
              <strong className="text-[#0B436E]">Gerencia</strong> y de todo el personal de{' '}
              <strong className="text-[#0B436E]">SERPAT Servicios de Patología S.A.S.</strong>, incluyendo{' '}
              <strong className="text-[#0B436E]">
                patólogo, citotecnólogo, histotecnólogo, auxiliar de laboratorio, secretaria, mensajero y auxiliar de servicios generales
              </strong>
              , quienes deberán participar y contribuir al desarrollo de las actividades de bienestar laboral, promoviendo un ambiente de trabajo{' '}
              <strong className="text-[#8C6D46]">agradable, respetuoso y colaborativo</strong>.
            </p>

            {/* Active Role Spotlight Strip */}
            <div className="rounded-2xl bg-[#FAF6F0] border border-[#E5D7C3] p-4 flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#0B436E] text-white flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-[#F4E3C9]" />
              </div>
              <div className="min-w-0">
                <p className="font-mono text-[11px] font-bold text-[#8C6D46] tabular-nums">
                  ROL DESTACADO {activeRole.index} · {activeRole.scope}
                </p>
                <p className="font-display text-sm font-bold text-[#0F2740]">
                  {activeRole.title}
                </p>
                <p className="mt-1 text-xs text-[#274059] leading-relaxed">
                  {activeRole.contribution}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Female Specialist Character (thumbs up approval) */}
          <div className="lg:col-span-3 flex flex-col items-center justify-end order-3">
            <div className="w-full max-w-[230px] rounded-3xl bg-white/15 border border-white/25 p-3 flex flex-col items-center shadow-[0_12px_28px_rgba(7,31,55,0.2)]">
              <ManualCharacterCanvas
                artworkId="responsablesFemale"
                alt="Especialista femenina de SerPAT aprobando la participación de todo el personal"
                className="h-60 sm:h-64 w-full"
              />
              <p className="mt-1 text-[11px] font-semibold text-[#F4E3C9] text-center">
                Ambiente Respetuoso y Colaborativo
              </p>
            </div>
          </div>
        </div>

        {/* Interactive 8-Role Participation Grid */}
        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-sm sm:text-base font-bold text-white">
              Mapa de Roles Participantes en el Bienestar Laboral (selecciona un rol para ver su aporte)
            </h3>
            <span className="text-xs text-[#F4E3C9]">
              Haz clic en cada cargo para destacar su contribución
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {RESPONSABLES_ROLES.map((role) => {
              const Icon = getRoleIcon(role.id);
              const isSelected = role.id === selectedRoleId;

              return (
                <motion.button
                  key={role.id}
                  type="button"
                  whileHover={{ y: -4 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setSelectedRoleId(role.id)}
                  className={`text-left rounded-2xl p-4 transition-all cursor-pointer flex flex-col justify-between gap-2.5 border ${
                    isSelected
                      ? 'bg-[#FAF6F0] text-[#0F2740] border-[#F4E3C9] shadow-[0_8px_0_#8C6D46,0_14px_26px_rgba(7,31,55,0.28)]'
                      : 'bg-white/95 text-[#0F2740] border-white/60 hover:bg-white shadow-[0_5px_0_#0A355C]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                        isSelected
                          ? 'bg-[#0B436E] text-white'
                          : 'bg-[#EEF4F9] text-[#0B436E]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="font-mono text-xs font-bold text-[#8C6D46] tabular-nums">
                      {role.index}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-display text-sm font-bold text-[#0F2740] leading-snug">
                      {role.title}
                    </h4>
                    <p className="mt-0.5 text-[11px] font-medium text-[#52677A]">
                      {role.scope}
                    </p>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
