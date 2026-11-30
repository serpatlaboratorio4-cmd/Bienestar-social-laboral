import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BellRing,
  Bot,
  Briefcase,
  Cake,
  CalendarClock,
  CalendarDays,
  Search,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { CharacterAnimator } from './CharacterAnimator';
import type { CollaboratorMilestone, SectionId } from '../types';

interface SpecialDatesWidgetProps {
  milestones: CollaboratorMilestone[];
  onNavigate: (section: SectionId) => void;
  onFocusRegistration: () => void;
}

type EventTypeFilter = 'todos' | 'cumpleanos' | 'ingreso';
type WindowFilter = 'todos' | 'hoy' | '15' | '30';

interface ComputedSpecialEvent {
  eventId: string;
  collaboratorId: string;
  fullName: string;
  roleTitle: string;
  area: string;
  type: 'cumpleanos' | 'ingreso';
  rawDate: string;
  month: number;
  day: number;
  year: number;
  nextDate: Date;
  daysUntil: number;
  yearsTurning: number;
}

const MONTHS_ES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

function parseYmd(ymd?: string): { year: number; month: number; day: number } | null {
  if (!ymd || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(ymd)) return null;
  const [y, m, d] = ymd.split('-').map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  return { year: y, month: m, day: d };
}

function makeSafeLocalDate(year: number, month: number, day: number): Date {
  const lastDay = new Date(year, month, 0).getDate();
  return new Date(year, month - 1, Math.min(day, lastDay));
}

function computeNextEvent(
  parsed: { year: number; month: number; day: number },
  todayMidnight: Date
): { nextDate: Date; daysUntil: number; yearsTurning: number } {
  const currentYear = todayMidnight.getFullYear();
  let nextDate = makeSafeLocalDate(currentYear, parsed.month, parsed.day);
  if (nextDate.getTime() < todayMidnight.getTime()) {
    nextDate = makeSafeLocalDate(currentYear + 1, parsed.month, parsed.day);
  }
  const daysUntil = Math.round(
    (nextDate.getTime() - todayMidnight.getTime()) / 86400000
  );
  const yearsTurning = Math.max(0, nextDate.getFullYear() - parsed.year);
  return { nextDate, daysUntil, yearsTurning };
}

function formatDaysBadge(daysUntil: number): {
  label: string;
  toneClass: string;
} {
  if (daysUntil === 0) {
    return {
      label: '¡Hoy!',
      toneClass: 'bg-[#0B436E] text-white',
    };
  }
  if (daysUntil === 1) {
    return {
      label: 'Mañana',
      toneClass: 'bg-[#8C6D46] text-white',
    };
  }
  if (daysUntil <= 7) {
    return {
      label: `En ${daysUntil} días`,
      toneClass: 'bg-[#FAF6F0] text-[#8C6D46] border border-[#D8C3A5]',
    };
  }
  if (daysUntil <= 15) {
    return {
      label: `En ${daysUntil} días`,
      toneClass: 'bg-[#EEF4F9] text-[#0B436E] border border-[#DCE7F0]',
    };
  }
  return {
    label: `En ${daysUntil} días`,
    toneClass: 'bg-[#F8FAFC] text-[#52677A] border border-[#DCE7F0]',
  };
}

export function SpecialDatesWidget({
  milestones,
  onNavigate,
  onFocusRegistration,
}: SpecialDatesWidgetProps) {
  const [typeFilter, setTypeFilter] = useState<EventTypeFilter>('todos');
  const [windowFilter, setWindowFilter] = useState<WindowFilter>('todos');
  const [monthFilter, setMonthFilter] = useState<number>(0); // 0 = all months
  const [queryText, setQueryText] = useState('');
  const [dismissedIds, setDismissedIds] = useState<Record<string, boolean>>({});

  const allEvents = useMemo<ComputedSpecialEvent[]>(() => {
    const now = new Date();
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const list: ComputedSpecialEvent[] = [];

    for (const col of milestones) {
      const birth = parseYmd(col.birthDate);
      if (birth) {
        const calc = computeNextEvent(birth, todayMidnight);
        list.push({
          eventId: `${col.id}-cumple`,
          collaboratorId: col.id,
          fullName: col.fullName,
          roleTitle: col.roleTitle,
          area: col.area,
          type: 'cumpleanos',
          rawDate: col.birthDate!,
          month: birth.month,
          day: birth.day,
          year: birth.year,
          ...calc,
        });
      }

      const entry = parseYmd(col.entryDate);
      if (entry) {
        const calc = computeNextEvent(entry, todayMidnight);
        list.push({
          eventId: `${col.id}-ingreso`,
          collaboratorId: col.id,
          fullName: col.fullName,
          roleTitle: col.roleTitle,
          area: col.area,
          type: 'ingreso',
          rawDate: col.entryDate!,
          month: entry.month,
          day: entry.day,
          year: entry.year,
          ...calc,
        });
      }
    }

    return list.sort((a, b) => a.daysUntil - b.daysUntil);
  }, [milestones]);

  // Automatic notifications for dates approaching within the next 15 days
  const upcomingNotifications = useMemo(
    () =>
      allEvents.filter(
        (ev) => ev.daysUntil <= 15 && !dismissedIds[ev.eventId]
      ),
    [allEvents, dismissedIds]
  );

  const filteredEvents = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return allEvents.filter((ev) => {
      if (typeFilter !== 'todos' && ev.type !== typeFilter) return false;
      if (monthFilter > 0 && ev.month !== monthFilter) return false;
      if (windowFilter === 'hoy' && ev.daysUntil !== 0) return false;
      if (windowFilter === '15' && ev.daysUntil > 15) return false;
      if (windowFilter === '30' && ev.daysUntil > 30) return false;
      if (q) {
        const matches =
          ev.fullName.toLowerCase().includes(q) ||
          ev.roleTitle.toLowerCase().includes(q) ||
          ev.area.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [allEvents, typeFilter, monthFilter, windowFilter, queryText]);

  const birthdayCount = useMemo(
    () => allEvents.filter((e) => e.type === 'cumpleanos').length,
    [allEvents]
  );
  const entryCount = useMemo(
    () => allEvents.filter((e) => e.type === 'ingreso').length,
    [allEvents]
  );

  return (
    <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-8 space-y-6">
      {/* Header Row */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#EEF4F9]">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#FAF6F0] border border-[#E5D7C3] text-[#8C6D46] flex items-center justify-center shrink-0">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#8C6D46]">
              Seguimiento Humano y Fechas Especiales · SerPAT
            </p>
            <h2 className="mt-0.5 font-display text-lg sm:text-xl font-bold text-[#0F2740]">
              Cumpleaños, Fechas de Ingreso y Notificaciones Automáticas
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#52677A]">
              Consulta las fechas clave de los colaboradores registrados y recibe alertas automáticas cuando falten 15 días o menos para una celebración.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-[#52677A] tabular-nums">
            <span>{birthdayCount} Cumpleaños</span>
            <span aria-hidden="true">·</span>
            <span>{entryCount} Fechas de ingreso</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#0B436E]">
              {upcomingNotifications.length} Alertas activas
            </span>
          </div>
          <div className="hidden sm:flex bg-[#FAF6F0] border border-[#E5D7C3] rounded-2xl px-2 pt-2">
            <CharacterAnimator
              poseSequence={['sorprendida', 'motivada', 'guino', 'saludo']}
              size="sm"
            />
          </div>
        </div>
      </div>

      {/* Automatic Notifications Panel */}
      <AnimatePresence>
        {upcomingNotifications.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="rounded-2xl border border-[#D8C3A5] bg-[#FAF6F0] p-4 sm:p-5 space-y-3"
            role="region"
            aria-label="Notificaciones automáticas de fechas especiales"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#0B436E] text-white flex items-center justify-center shrink-0">
                  <BellRing className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-[#0F2740]">
                    Notificaciones automáticas de fechas próximas ({upcomingNotifications.length})
                  </p>
                  <p className="text-xs text-[#52677A]">
                    Alertas generadas automáticamente para eventos en los próximos 15 días
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('patty')}
                className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#0B436E] text-white text-xs font-semibold hover:bg-[#1A659E] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Bot className="w-3.5 h-3.5" />
                <span>Redactar felicitación con Patty</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {upcomingNotifications.map((alert) => {
                const badge = formatDaysBadge(alert.daysUntil);
                const isBirthday = alert.type === 'cumpleanos';
                return (
                  <div
                    key={alert.eventId}
                    className="rounded-xl bg-white border border-[#E5D7C3] p-3.5 flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          isBirthday
                            ? 'bg-[#EEF4F9] text-[#0B436E]'
                            : 'bg-[#FAF6F0] text-[#8C6D46] border border-[#E5D7C3]'
                        }`}
                      >
                        {isBirthday ? (
                          <Cake className="w-4 h-4" />
                        ) : (
                          <Sparkles className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded-md tabular-nums ${badge.toneClass}`}
                          >
                            {badge.label}
                          </span>
                          <span className="text-[11px] font-semibold text-[#8C6D46]">
                            {isBirthday
                              ? 'Cumpleaños próximo'
                              : alert.yearsTurning >= 1
                                ? `Aniversario laboral #${alert.yearsTurning}`
                                : 'Fecha de ingreso'}
                          </span>
                        </div>
                        <p className="mt-1 font-display text-sm font-bold text-[#0F2740] truncate">
                          {alert.fullName}
                        </p>
                        <p className="text-xs text-[#52677A] truncate">
                          {alert.roleTitle} · {alert.area} ·{' '}
                          <span className="font-mono tabular-nums">
                            {String(alert.day).padStart(2, '0')} de{' '}
                            {MONTHS_ES[alert.month - 1]}
                          </span>
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setDismissedIds((prev) => ({
                          ...prev,
                          [alert.eventId]: true,
                        }))
                      }
                      aria-label={`Ocultar notificación de ${alert.fullName}`}
                      className="p-1.5 rounded-lg text-[#52677A] hover:text-[#0F2740] hover:bg-[#F8FAFC] transition-colors cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search & Query Filters */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div className="md:col-span-4 relative">
          <Search className="w-4 h-4 text-[#52677A] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="Consultar por nombre, cargo o área..."
            className="w-full min-h-[42px] pl-10 pr-3.5 py-2 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E] focus:bg-white"
          />
        </div>

        <div className="md:col-span-5 flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'todos', label: 'Todas las fechas' },
              { id: 'cumpleanos', label: 'Cumpleaños' },
              { id: 'ingreso', label: 'Fechas de ingreso' },
            ] as Array<{ id: EventTypeFilter; label: string }>
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTypeFilter(tab.id)}
              className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                typeFilter === tab.id
                  ? 'bg-[#0B436E] text-white'
                  : 'bg-[#EEF4F9] text-[#52677A] hover:text-[#0B436E]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="md:col-span-3 flex items-center gap-2">
          <select
            aria-label="Filtrar por cercanía"
            value={windowFilter}
            onChange={(e) => setWindowFilter(e.target.value as WindowFilter)}
            className="w-1/2 min-h-[40px] px-2.5 py-1.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-xs font-medium text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E]"
          >
            <option value="todos">Cualquier plazo</option>
            <option value="hoy">Hoy</option>
            <option value="15">Próx. 15 días</option>
            <option value="30">Próx. 30 días</option>
          </select>

          <select
            aria-label="Filtrar por mes"
            value={monthFilter}
            onChange={(e) => setMonthFilter(Number(e.target.value))}
            className="w-1/2 min-h-[40px] px-2.5 py-1.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-xs font-medium text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E]"
          >
            <option value={0}>Todos los meses</option>
            {MONTHS_ES.map((mName, idx) => (
              <option key={mName} value={idx + 1}>
                {mName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results List or Empty State */}
      {allEvents.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#DCE7F0] bg-[#F8FAFC] p-6 sm:p-8 text-center space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-[#EEF4F9] text-[#0B436E] flex items-center justify-center mx-auto">
            <CalendarClock className="w-5 h-5" />
          </div>
          <h3 className="font-display text-base font-bold text-[#0F2740]">
            Aún no hay cumpleaños ni fechas de ingreso registradas
          </h3>
          <p className="text-xs sm:text-sm text-[#52677A] max-w-xl mx-auto">
            Registra un colaborador incluyendo su <strong className="text-[#0B436E]">fecha de nacimiento</strong> y <strong className="text-[#0B436E]">fecha de ingreso</strong> en el formulario de abajo para consultarlas aquí y activar las notificaciones automáticas.
          </p>
          <button
            type="button"
            onClick={onFocusRegistration}
            className="min-h-[42px] px-5 py-2 rounded-xl bg-[#0B436E] text-white text-xs font-semibold hover:bg-[#1A659E] transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Ir al registro de colaboradores</span>
          </button>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="rounded-2xl border border-[#DCE7F0] bg-[#F8FAFC] p-6 text-center text-sm text-[#52677A]">
          No hay fechas especiales que coincidan con los filtros seleccionados.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#DCE7F0]">
          <table className="w-full border-collapse text-left text-xs sm:text-sm">
            <thead>
              <tr className="bg-[#EEF4F9] border-b border-[#DCE7F0] text-[#0F2740] font-display text-xs">
                <th className="px-4 py-3 font-bold">COLABORADOR</th>
                <th className="px-4 py-3 font-bold">ÁREA / CARGO</th>
                <th className="px-4 py-3 font-bold">TIPO DE FECHA</th>
                <th className="px-4 py-3 font-bold">FECHA REGISTRADA</th>
                <th className="px-4 py-3 font-bold text-right">PRÓXIMA OCURRENCIA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EEF4F9] bg-white">
              {filteredEvents.map((ev) => {
                const isBirthday = ev.type === 'cumpleanos';
                const badge = formatDaysBadge(ev.daysUntil);
                return (
                  <tr key={ev.eventId} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="px-4 py-3 font-semibold text-[#0F2740]">
                      {ev.fullName}
                    </td>
                    <td className="px-4 py-3 text-[#52677A]">
                      <span className="font-medium text-[#0F2740]">{ev.area}</span>
                      <span className="block text-xs text-[#52677A]">{ev.roleTitle}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-xs text-[#0B436E]">
                        {isBirthday ? (
                          <Cake className="w-3.5 h-3.5 text-[#8C6D46]" />
                        ) : (
                          <Briefcase className="w-3.5 h-3.5 text-[#0B436E]" />
                        )}
                        <span>
                          {isBirthday
                            ? 'Cumpleaños'
                            : ev.yearsTurning >= 1
                              ? `Ingreso (${ev.yearsTurning} ${ev.yearsTurning === 1 ? 'año' : 'años'})`
                              : 'Fecha de ingreso'}
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-[#1E364D] tabular-nums">
                      {String(ev.day).padStart(2, '0')} de {MONTHS_ES[ev.month - 1]}{' '}
                      <span className="text-[#52677A]">({ev.year})</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span
                        className={`inline-block font-mono text-xs font-bold px-2.5 py-1 rounded-lg tabular-nums ${badge.toneClass}`}
                      >
                        {badge.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
