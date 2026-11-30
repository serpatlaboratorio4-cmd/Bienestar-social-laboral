import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell,
  BellRing,
  Bot,
  Cake,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  HeartPulse,
  Layers,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  COLOMBIA_MONTH_NAMES,
  COLOMBIA_WEEKDAYS_MON_FIRST,
  formatDateIso,
  getColombiaSpecialDates,
  getUpcomingColombiaAlerts,
  isLeapYear,
  pad2,
  type CalendarAlertItem,
  type ColombiaDateCategory,
  type ColombiaSpecialDate,
} from '../data/colombiaCalendar';
import { CharacterAnimator } from './CharacterAnimator';
import type { CollaboratorMilestone, SectionId } from '../types';

interface ColombiaCalendar3DModuleProps {
  collaboratorMilestones: CollaboratorMilestone[];
  onNavigate: (section: SectionId) => void;
}

type CategoryFilter = 'all' | ColombiaDateCategory | 'equipo';
type TimezoneMode = 'bogota' | 'local';

interface ZonedNowParts {
  year: number;
  month0: number;
  day: number;
  hours: number;
  minutes: number;
  seconds: number;
  milliseconds: number;
  formattedDate: string;
}

function getZonedNowParts(now: Date, mode: TimezoneMode): ZonedNowParts {
  if (mode === 'local') {
    const formattedDate = now.toLocaleDateString('es-CO', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
    return {
      year: now.getFullYear(),
      month0: now.getMonth(),
      day: now.getDate(),
      hours: now.getHours(),
      minutes: now.getMinutes(),
      seconds: now.getSeconds(),
      milliseconds: now.getMilliseconds(),
      formattedDate: formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1),
    };
  }

  // America/Bogota is permanently UTC-5 (no DST in Colombia)
  const utcMs = now.getTime();
  const bogotaDate = new Date(utcMs - 5 * 60 * 60 * 1000);
  const year = bogotaDate.getUTCFullYear();
  const month0 = bogotaDate.getUTCMonth();
  const day = bogotaDate.getUTCDate();
  const hours = bogotaDate.getUTCHours();
  const minutes = bogotaDate.getUTCMinutes();
  const seconds = bogotaDate.getUTCSeconds();
  const milliseconds = bogotaDate.getUTCMilliseconds();

  const formattedDate = now.toLocaleDateString('es-CO', {
    timeZone: 'America/Bogota',
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return {
    year,
    month0,
    day,
    hours,
    minutes,
    seconds,
    milliseconds,
    formattedDate: formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1),
  };
}

function getCategoryStyle(category: ColombiaDateCategory | 'cumpleanos' | 'aniversario') {
  switch (category) {
    case 'festivo':
      return {
        label: 'Festivo Colombia',
        cellBg: 'bg-[#0B436E] text-white border-[#083254]',
        badge: 'bg-[#EEF4F9] text-[#0B436E] border-[#B8CEE0]',
        dot: 'bg-[#0B436E]',
      };
    case 'bienestar-laboral':
      return {
        label: 'Bienestar / SST',
        cellBg: 'bg-[#FAF6F0] text-[#0F2740] border-[#D8C3A5]',
        badge: 'bg-[#FAF6F0] text-[#8C6D46] border-[#D8C3A5]',
        dot: 'bg-[#8C6D46]',
      };
    case 'salud-patologia':
      return {
        label: 'Salud y Patología',
        cellBg: 'bg-[#EEF4F9] text-[#0B436E] border-[#9EC0DC]',
        badge: 'bg-[#EEF4F9] text-[#0B436E] border-[#9EC0DC]',
        dot: 'bg-[#1A659E]',
      };
    case 'cultural':
      return {
        label: 'Cultural Colombia',
        cellBg: 'bg-[#FFF9F2] text-[#0F2740] border-[#E5CFAF]',
        badge: 'bg-[#FFF9F2] text-[#8C6D46] border-[#E5CFAF]',
        dot: 'bg-[#C48B45]',
      };
    case 'cumpleanos':
    case 'aniversario':
      return {
        label: category === 'cumpleanos' ? 'Cumpleaños SerPAT' : 'Aniversario SerPAT',
        cellBg: 'bg-[#F3E9D8] text-[#0F2740] border-[#C9A87C]',
        badge: 'bg-[#FAF6F0] text-[#8C6D46] border-[#D8C3A5]',
        dot: 'bg-[#8C6D46]',
      };
  }
}

export function ColombiaCalendar3DModule({
  collaboratorMilestones,
  onNavigate,
}: ColombiaCalendar3DModuleProps) {
  const [now, setNow] = useState<Date>(() => new Date());
  const [timezoneMode, setTimezoneMode] = useState<TimezoneMode>('bogota');

  const zonedNow = useMemo(() => getZonedNowParts(now, timezoneMode), [now, timezoneMode]);
  const todayIso = formatDateIso(zonedNow.year, zonedNow.month0, zonedNow.day);

  // Calendar view state (automatically follows current date at startup, user can explore any month/year)
  const [viewYear, setViewYear] = useState<number>(() => new Date().getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(() => new Date().getMonth());
  const [selectedDateIso, setSelectedDateIso] = useState<string>(() => {
    const d = new Date();
    return formatDateIso(d.getFullYear(), d.getMonth(), d.getDate());
  });
  const [hoveredDateIso, setHoveredDateIso] = useState<string | null>(null);
  const [pinnedCloudDateIso, setPinnedCloudDateIso] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [is3DEnabled, setIs3DEnabled] = useState(true);
  const [boardTilt, setBoardTilt] = useState<{ rx: number; ry: number }>({ rx: 7, ry: -2 });
  const [clockTilt, setClockTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 });
  const [dismissedAlertIds, setDismissedAlertIds] = useState<string[]>([]);

  // Interactive "Clock-Clock" Web Audio API state
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [chimeEnabled, setChimeEnabled] = useState(true);
  const [volume, setVolume] = useState(0.65);
  const [tickPhase, setTickPhase] = useState<'clock-a' | 'clock-b'>('clock-a');

  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastPlayedSecondRef = useRef<number>(-1);
  const lastPlayedMinuteChimeRef = useRef<number>(-1);
  const prevRealYearRef = useRef<number>(zonedNow.year);

  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume();
    }
    return audioCtxRef.current;
  }, []);

  // Synthesize mechanical clock hand "clock-clock" (tick-tock escapement)
  const playClockClockSound = useCallback(
    (isEvenSecond: boolean, vol: number) => {
      const ctx = ensureAudioContext();
      if (!ctx) return;

      const t = ctx.currentTime;
      const gainMaster = ctx.createGain();
      gainMaster.gain.setValueAtTime(Math.max(0.05, Math.min(1, vol)) * 0.45, t);
      gainMaster.connect(ctx.destination);

      // 1. Crisp escapement strike (filtered noise impulse)
      const bufferSize = Math.floor(ctx.sampleRate * 0.028);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const decay = Math.exp(-i / (bufferSize * 0.22));
        data[i] = (Math.random() * 2 - 1) * decay;
      }

      const noiseSrc = ctx.createBufferSource();
      noiseSrc.buffer = noiseBuffer;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(isEvenSecond ? 2400 : 1850, t);
      bandpass.Q.setValueAtTime(2.8, t);

      const clickGain = ctx.createGain();
      clickGain.gain.setValueAtTime(0.95, t);
      clickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.026);

      noiseSrc.connect(bandpass);
      bandpass.connect(clickGain);
      clickGain.connect(gainMaster);
      noiseSrc.start(t);

      // 2. Wooden / brass clock-body resonance ("clock" tone)
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(isEvenSecond ? 980 : 760, t);
      osc.frequency.exponentialRampToValueAtTime(isEvenSecond ? 340 : 270, t + 0.032);

      const bodyGain = ctx.createGain();
      bodyGain.gain.setValueAtTime(0.55, t);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, t + 0.038);

      osc.connect(bodyGain);
      bodyGain.connect(gainMaster);
      osc.start(t);
      osc.stop(t + 0.042);
    },
    [ensureAudioContext]
  );

  // Subtle harmonic chime on top of the hour (or when testing chime)
  const playMinuteChime = useCallback(
    (vol: number) => {
      const ctx = ensureAudioContext();
      if (!ctx) return;
      const t = ctx.currentTime;
      const freqs = [659.25, 880]; // E5 -> A5 gentle clinical bell
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, t + idx * 0.14);
        g.gain.setValueAtTime(Math.max(0.05, vol) * 0.18, t + idx * 0.14);
        g.gain.exponentialRampToValueAtTime(0.0008, t + idx * 0.14 + 0.55);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t + idx * 0.14);
        osc.stop(t + idx * 0.14 + 0.6);
      });
    },
    [ensureAudioContext]
  );

  // Real-time ticker (updates clock hands & year countdown smoothly)
  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 100);
    return () => window.clearInterval(id);
  }, []);

  // Automatically roll viewYear/viewMonth forward if real year flips at midnight Jan 1
  useEffect(() => {
    if (zonedNow.year !== prevRealYearRef.current) {
      prevRealYearRef.current = zonedNow.year;
      setViewYear(zonedNow.year);
      setViewMonth(zonedNow.month0);
      setSelectedDateIso(todayIso);
    }
  }, [zonedNow.year, zonedNow.month0, todayIso]);

  // Trigger "clock-clock" audio whenever the second hand advances
  useEffect(() => {
    const sec = zonedNow.seconds;
    if (sec === lastPlayedSecondRef.current) return;
    lastPlayedSecondRef.current = sec;

    const isEven = sec % 2 === 0;
    setTickPhase(isEven ? 'clock-a' : 'clock-b');

    if (!soundEnabled) return;
    playClockClockSound(isEven, volume);

    if (chimeEnabled && sec === 0 && zonedNow.minutes === 0) {
      if (lastPlayedMinuteChimeRef.current !== zonedNow.hours) {
        lastPlayedMinuteChimeRef.current = zonedNow.hours;
        playMinuteChime(volume);
      }
    }
  }, [
    zonedNow.seconds,
    zonedNow.minutes,
    zonedNow.hours,
    soundEnabled,
    chimeEnabled,
    volume,
    playClockClockSound,
    playMinuteChime,
  ]);

  // Clean up AudioContext on unmount
  useEffect(() => {
    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close();
      }
    };
  }, []);

  function toggleClockSound() {
    if (!soundEnabled) {
      ensureAudioContext();
      setSoundEnabled(true);
      playClockClockSound(zonedNow.seconds % 2 === 0, volume);
    } else {
      setSoundEnabled(false);
    }
  }

  function handleTestClockClock() {
    ensureAudioContext();
    playClockClockSound(true, volume);
    window.setTimeout(() => {
      playClockClockSound(false, volume);
    }, 340);
  }

  // Dynamic Year Countdown (always targeting Jan 1 of next real year in selected timezone)
  const yearCountdown = useMemo(() => {
    const nextYear = zonedNow.year + 1;
    let diffMs: number;
    let yearTotalMs: number;
    let elapsedMs: number;

    if (timezoneMode === 'bogota') {
      const startOfYearUtc = Date.UTC(zonedNow.year, 0, 1, 5, 0, 0, 0); // 00:00 Bogota = 05:00 UTC
      const endOfYearUtc = Date.UTC(nextYear, 0, 1, 5, 0, 0, 0);
      const currentMs = now.getTime();
      diffMs = Math.max(0, endOfYearUtc - currentMs);
      yearTotalMs = endOfYearUtc - startOfYearUtc;
      elapsedMs = Math.max(0, currentMs - startOfYearUtc);
    } else {
      const startOfYearLocal = new Date(zonedNow.year, 0, 1, 0, 0, 0, 0).getTime();
      const endOfYearLocal = new Date(nextYear, 0, 1, 0, 0, 0, 0).getTime();
      const currentMs = now.getTime();
      diffMs = Math.max(0, endOfYearLocal - currentMs);
      yearTotalMs = endOfYearLocal - startOfYearLocal;
      elapsedMs = Math.max(0, currentMs - startOfYearLocal);
    }

    const totalSec = Math.floor(diffMs / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;
    const totalYearDays = isLeapYear(zonedNow.year) ? 366 : 365;
    const progressPct = Math.min(100, Math.max(0, (elapsedMs / yearTotalMs) * 100));

    return {
      targetYear: nextYear,
      days,
      hours,
      minutes,
      seconds,
      totalYearDays,
      daysElapsed: Math.floor(elapsedMs / 86400000) + 1,
      progressPct,
    };
  }, [now, zonedNow.year, timezoneMode]);

  // Dynamic Colombian events for the selected viewYear
  const yearColombiaEvents = useMemo(
    () => getColombiaSpecialDates(viewYear),
    [viewYear]
  );

  // Map dateIso -> Colombian events + Team milestones for viewYear
  const eventsByDateIso = useMemo(() => {
    const map = new Map<
      string,
      {
        colombia: ColombiaSpecialDate[];
        milestones: Array<{
          id: string;
          title: string;
          subtitle: string;
          kind: 'cumpleanos' | 'aniversario';
        }>;
      }
    >();

    const ensureEntry = (iso: string) => {
      let existing = map.get(iso);
      if (!existing) {
        existing = { colombia: [], milestones: [] };
        map.set(iso, existing);
      }
      return existing;
    };

    for (const ev of yearColombiaEvents) {
      if (
        categoryFilter !== 'all' &&
        categoryFilter !== 'equipo' &&
        ev.category !== categoryFilter
      ) {
        continue;
      }
      if (categoryFilter === 'equipo') continue;
      ensureEntry(ev.dateIso).colombia.push(ev);
    }

    if (categoryFilter === 'all' || categoryFilter === 'equipo') {
      for (const m of collaboratorMilestones) {
        if (m.birthDate) {
          const parts = m.birthDate.split('-').map(Number);
          if (parts.length === 3 && !parts.some(Number.isNaN)) {
            const iso = formatDateIso(viewYear, parts[1] - 1, parts[2]);
            ensureEntry(iso).milestones.push({
              id: `bday-${m.id}`,
              title: `Cumpleaños de ${m.fullName}`,
              subtitle: `${m.area} · ${m.roleTitle}`,
              kind: 'cumpleanos',
            });
          }
        }
        if (m.entryDate) {
          const parts = m.entryDate.split('-').map(Number);
          if (parts.length === 3 && !parts.some(Number.isNaN)) {
            const years = viewYear - parts[0];
            if (years >= 0) {
              const iso = formatDateIso(viewYear, parts[1] - 1, parts[2]);
              ensureEntry(iso).milestones.push({
                id: `entry-${m.id}`,
                title:
                  years === 0
                    ? `Ingreso de ${m.fullName}`
                    : `Aniversario (${years} ${years === 1 ? 'año' : 'años'}) · ${m.fullName}`,
                subtitle: `${m.area} · ${m.roleTitle}`,
                kind: 'aniversario',
              });
            }
          }
        }
      }
    }

    return map;
  }, [yearColombiaEvents, collaboratorMilestones, viewYear, categoryFilter]);

  // Automatic Alerts (Today + Next 35 days across year boundary)
  const upcomingAlerts = useMemo(() => {
    const referenceNow = new Date(
      zonedNow.year,
      zonedNow.month0,
      zonedNow.day,
      zonedNow.hours,
      zonedNow.minutes,
      zonedNow.seconds
    );
    return getUpcomingColombiaAlerts(referenceNow, collaboratorMilestones, 35).filter(
      (a) => !dismissedAlertIds.includes(a.id)
    );
  }, [
    zonedNow.year,
    zonedNow.month0,
    zonedNow.day,
    zonedNow.hours,
    zonedNow.minutes,
    zonedNow.seconds,
    collaboratorMilestones,
    dismissedAlertIds,
  ]);

  const filteredAlerts = useMemo(() => {
    if (categoryFilter === 'all') return upcomingAlerts;
    if (categoryFilter === 'equipo') {
      return upcomingAlerts.filter((a) => a.source === 'colaborador');
    }
    return upcomingAlerts.filter(
      (a) => a.source === 'colombia' && a.category === categoryFilter
    );
  }, [upcomingAlerts, categoryFilter]);

  // Monthly grid builder (Monday-first Colombian week layout)
  const calendarGridCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Convert JS getDay (0=Sun..6=Sat) -> Mon=0..Sun=6
    const startOffset = (firstOfMonth.getDay() + 6) % 7;

    const cells: Array<{
      dateIso: string;
      day: number;
      inCurrentMonth: boolean;
    }> = [];

    const prevMonthLastDay = new Date(viewYear, viewMonth, 0).getDate();
    for (let i = startOffset - 1; i >= 0; i--) {
      const d = prevMonthLastDay - i;
      const pm = viewMonth === 0 ? 11 : viewMonth - 1;
      const py = viewMonth === 0 ? viewYear - 1 : viewYear;
      cells.push({
        dateIso: formatDateIso(py, pm, d),
        day: d,
        inCurrentMonth: false,
      });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({
        dateIso: formatDateIso(viewYear, viewMonth, day),
        day,
        inCurrentMonth: true,
      });
    }

    const remainder = (7 - (cells.length % 7)) % 7;
    for (let day = 1; day <= remainder; day++) {
      const nm = viewMonth === 11 ? 0 : viewMonth + 1;
      const ny = viewMonth === 11 ? viewYear + 1 : viewYear;
      cells.push({
        dateIso: formatDateIso(ny, nm, day),
        day,
        inCurrentMonth: false,
      });
    }

    return cells;
  }, [viewYear, viewMonth]);

  // All special dates inside currently viewed month
  const currentMonthEvents = useMemo(() => {
    const list: Array<{
      dateIso: string;
      day: number;
      title: string;
      category: ColombiaDateCategory | 'cumpleanos' | 'aniversario';
      ref: string;
    }> = [];

    for (const [iso, entry] of eventsByDateIso.entries()) {
      const [yStr, mStr, dStr] = iso.split('-');
      if (Number(yStr) !== viewYear || Number(mStr) - 1 !== viewMonth) continue;
      for (const ev of entry.colombia) {
        list.push({
          dateIso: iso,
          day: Number(dStr),
          title: ev.title,
          category: ev.category,
          ref: ev.legalOrCulturalRef,
        });
      }
      for (const m of entry.milestones) {
        list.push({
          dateIso: iso,
          day: Number(dStr),
          title: m.title,
          category: m.kind,
          ref: m.subtitle,
        });
      }
    }
    return list.sort((a, b) => a.day - b.day);
  }, [eventsByDateIso, viewYear, viewMonth]);

  const selectedEntry = eventsByDateIso.get(selectedDateIso) || {
    colombia: [],
    milestones: [],
  };

  function goToMonth(delta: number) {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m < 0) {
      m = 11;
      y -= 1;
    } else if (m > 11) {
      m = 0;
      y += 1;
    }
    setViewYear(y);
    setViewMonth(m);
  }

  function jumpToDateIso(iso: string) {
    const [y, m] = iso.split('-').map(Number);
    if (!Number.isNaN(y) && !Number.isNaN(m)) {
      setViewYear(y);
      setViewMonth(m - 1);
      setSelectedDateIso(iso);
    }
  }

  function resetToToday() {
    setViewYear(zonedNow.year);
    setViewMonth(zonedNow.month0);
    setSelectedDateIso(todayIso);
  }

  // Analog hand angles
  const secondAngle = zonedNow.seconds * 6; // crisp mechanical step every second
  const minuteAngle = zonedNow.minutes * 6 + zonedNow.seconds * 0.1;
  const hourAngle = (zonedNow.hours % 12) * 30 + zonedNow.minutes * 0.5;

  const yearHolidayCount = yearColombiaEvents.filter((e) => e.isNationalHoliday).length;

  return (
    <section className="py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header Bar */}
        <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#8C6D46]">
              <CalendarDays className="w-4 h-4 text-[#0B436E]" />
              <span>Módulo 8 · Calendario 3D de Colombia, Alertas y Reloj en Vivo</span>
            </div>
            <h1
              className="font-display text-2xl sm:text-3xl font-bold text-[#0F2740] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              Calendario Interactivo 3D de Colombia, Reloj Clock-Clock y Cuenta Regresiva
            </h1>
            <p className="text-sm text-[#52677A] leading-relaxed">
              Consulta festivos oficiales (Ley Emiliani y Semana Santa calculados para cualquier año), fechas de bienestar laboral y salud en Colombia, alertas automáticas, reloj mecánico interactivo con sonido real y cuenta regresiva del año.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div className="hidden sm:flex bg-[#FAF6F0] border border-[#E5D7C3] rounded-2xl px-2.5 pt-1.5">
              <CharacterAnimator
                poseSequence={['educativa', 'mostrando', 'motivada']}
                size="sm"
              />
            </div>

            <div className="inline-flex rounded-xl bg-[#EEF4F9] p-1 border border-[#DCE7F0]">
              <button
                type="button"
                onClick={() => setTimezoneMode('bogota')}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  timezoneMode === 'bogota'
                    ? 'bg-[#0B436E] text-white'
                    : 'text-[#52677A] hover:text-[#0B436E]'
                }`}
              >
                Hora Colombia (UTC-5)
              </button>
              <button
                type="button"
                onClick={() => setTimezoneMode('local')}
                className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  timezoneMode === 'local'
                    ? 'bg-[#0B436E] text-white'
                    : 'text-[#52677A] hover:text-[#0B436E]'
                }`}
              >
                Hora Local
              </button>
            </div>

            <button
              type="button"
              onClick={resetToToday}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-[#FAF6F0] border border-[#D8C3A5] text-xs font-semibold text-[#0B436E] hover:bg-[#F2E9DB] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#8C6D46]" />
              <span>Ir a Hoy</span>
            </button>
          </div>
        </div>

        {/* ROW 1: Real-Time 3D Interactive Clock ("Clock-Clock") + Live Year Countdown */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left 5 cols: Interactive 3D Analog & Digital Clock with Web Audio "Clock-Clock" */}
          <div className="lg:col-span-5 bg-white border border-[#DCE7F0] rounded-3xl p-6 flex flex-col justify-between gap-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#8C6D46]">
                  Reloj Interactivo en Tiempo Real
                </p>
                <h2 className="mt-1 font-display text-lg font-bold text-[#0F2740]">
                  Manecillas con sonido Clock-Clock
                </h2>
              </div>
              <span
                className={`font-mono text-xs font-bold px-2.5 py-1 rounded-lg border transition-transform ${
                  soundEnabled
                    ? tickPhase === 'clock-a'
                      ? 'bg-[#0B436E] text-white border-[#0B436E] scale-105'
                      : 'bg-[#1A659E] text-white border-[#1A659E] scale-100'
                    : 'bg-[#F8FAFC] text-[#52677A] border-[#DCE7F0]'
                }`}
              >
                {soundEnabled
                  ? tickPhase === 'clock-a'
                    ? 'CLOCK · tic'
                    : 'CLOCK · tac'
                  : 'Sonido pausado'}
              </span>
            </div>

            {/* Interactive 3D Analog Clock Dial */}
            <div
              className="flex flex-col items-center justify-center py-2"
              style={{ perspective: '950px' }}
            >
              <button
                type="button"
                onClick={toggleClockSound}
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = (e.clientX - rect.left) / rect.width - 0.5;
                  const y = (e.clientY - rect.top) / rect.height - 0.5;
                  setClockTilt({ rx: -y * 16, ry: x * 16 });
                }}
                onMouseLeave={() => setClockTilt({ rx: 0, ry: 0 })}
                aria-label={
                  soundEnabled
                    ? 'Silenciar sonido clock-clock del reloj'
                    : 'Activar sonido clock-clock de las manecillas'
                }
                title="Haz clic en el reloj para activar o silenciar el sonido Clock-Clock"
                className="relative w-56 h-56 sm:w-64 sm:h-64 rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B436E] transition-transform duration-200 ease-out"
                style={{
                  transform: `rotateX(${clockTilt.rx}deg) rotateY(${clockTilt.ry}deg)`,
                  transformStyle: 'preserve-3d',
                  boxShadow:
                    '0 22px 38px -12px rgba(11, 67, 110, 0.28), inset 0 2px 6px rgba(255,255,255,0.65)',
                }}
              >
                {/* Outer Metallic Clinical Bezel */}
                <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#0F2740] via-[#0B436E] to-[#1A659E] p-3">
                  {/* Inner Porcelain Dial */}
                  <div className="relative w-full h-full rounded-full bg-gradient-to-b from-white to-[#F4F8FB] border border-[#D8C3A5] shadow-inner">
                    {/* 60 Tick Marks */}
                    {Array.from({ length: 60 }).map((_, idx) => {
                      const isHour = idx % 5 === 0;
                      return (
                        <div
                          key={idx}
                          className="absolute inset-0 flex justify-center"
                          style={{ transform: `rotate(${idx * 6}deg)` }}
                        >
                          <div
                            className={
                              isHour
                                ? 'w-[2.5px] h-3.5 bg-[#0B436E] rounded-full mt-2'
                                : 'w-[1px] h-2 bg-[#9FB4C7] mt-2'
                            }
                          />
                        </div>
                      );
                    })}

                    {/* Cardinal Numerals */}
                    <span className="absolute top-6 left-1/2 -translate-x-1/2 font-mono text-xs font-bold text-[#0F2740]">
                      12
                    </span>
                    <span className="absolute right-6 top-1/2 -translate-y-1/2 font-mono text-xs font-bold text-[#0F2740]">
                      3
                    </span>
                    <span className="absolute bottom-6 left-1/2 -translate-x-1/2 font-mono text-xs font-bold text-[#0F2740]">
                      6
                    </span>
                    <span className="absolute left-6 top-1/2 -translate-y-1/2 font-mono text-xs font-bold text-[#0F2740]">
                      9
                    </span>

                    {/* Brand Label inside dial */}
                    <span className="absolute top-[30%] left-1/2 -translate-x-1/2 text-[10px] font-bold tracking-wider text-[#8C6D46] uppercase">
                      SerPAT · CO
                    </span>

                    {/* Hour Hand */}
                    <div
                      className="absolute left-1/2 bottom-1/2 w-1.5 h-[26%] -ml-[3px] origin-bottom rounded-full bg-[#0F2740] shadow-sm transition-transform duration-150"
                      style={{ transform: `rotate(${hourAngle}deg)` }}
                    />

                    {/* Minute Hand */}
                    <div
                      className="absolute left-1/2 bottom-1/2 w-1 h-[36%] -ml-[2px] origin-bottom rounded-full bg-[#0B436E] shadow-sm transition-transform duration-150"
                      style={{ transform: `rotate(${minuteAngle}deg)` }}
                    />

                    {/* Second Hand (Mechanical step) */}
                    <div
                      className="absolute left-1/2 bottom-1/2 w-[2px] h-[42%] -ml-[1px] origin-bottom bg-[#C4552D] rounded-full"
                      style={{
                        transform: `rotate(${secondAngle}deg)`,
                        transition: 'transform 90ms cubic-bezier(0.3, 1.5, 0.5, 1)',
                      }}
                    >
                      <span className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-1 h-4 bg-[#C4552D] rounded-full" />
                    </div>

                    {/* Center Pin */}
                    <div className="absolute left-1/2 top-1/2 w-3.5 h-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#8C6D46] border-2 border-white shadow" />
                  </div>
                </div>
              </button>

              {/* Digital Live Readout */}
              <div className="mt-4 text-center">
                <p className="font-mono text-2xl sm:text-3xl font-bold text-[#0B436E] tabular-nums tracking-tight">
                  {pad2(zonedNow.hours)}:{pad2(zonedNow.minutes)}:{pad2(zonedNow.seconds)}
                </p>
                <p className="mt-0.5 text-xs font-medium text-[#52677A]">
                  {zonedNow.formattedDate}
                </p>
              </div>
            </div>

            {/* Interactive Sound Controls */}
            <div className="rounded-2xl bg-[#FAF6F0] border border-[#E5D7C3] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={toggleClockSound}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer ${
                    soundEnabled
                      ? 'bg-[#0B436E] text-white hover:bg-[#1A659E]'
                      : 'bg-white text-[#0B436E] border border-[#D8C3A5] hover:bg-[#F2E9DB]'
                  }`}
                >
                  {soundEnabled ? (
                    <>
                      <Volume2 className="w-4 h-4" />
                      <span>Clock-Clock activo (Silenciar)</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="w-4 h-4 text-[#8C6D46]" />
                      <span>Activar sonido Clock-Clock</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleTestClockClock}
                  className="min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-[#E5D7C3] text-xs font-semibold text-[#0F2740] hover:bg-[#EEF4F9] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Clock className="w-3.5 h-3.5 text-[#8C6D46]" />
                  <span>Probar Clock-Clock</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="flex items-center gap-2 text-xs text-[#52677A] flex-1 min-w-[160px]">
                  <span className="font-semibold text-[#0F2740]">Volumen</span>
                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={volume}
                    onChange={(e) => setVolume(Number(e.target.value))}
                    className="flex-1 accent-[#0B436E] cursor-pointer"
                  />
                </label>

                <label className="flex items-center gap-2 text-xs text-[#52677A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={chimeEnabled}
                    onChange={(e) => setChimeEnabled(e.target.checked)}
                    className="accent-[#0B436E]"
                  />
                  <span>Campana cada hora</span>
                </label>
              </div>
            </div>
          </div>

          {/* Right 7 cols: Real-Time Dynamic Year Countdown & Colombia Holiday Overview */}
          <div className="lg:col-span-7 bg-[#0F2740] text-white rounded-3xl p-6 sm:p-8 flex flex-col justify-between gap-6 relative overflow-hidden">
            <div className="space-y-2 relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#D8C3A5] inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Cuenta Regresiva del Año Actualizado · En Tiempo Real</span>
                </span>
                <span className="font-mono text-xs text-[#B8CEE0] tabular-nums">
                  Año {zonedNow.year} ({yearCountdown.totalYearDays} días)
                </span>
              </div>

              <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                Rumbo al Año Nuevo {yearCountdown.targetYear}
              </h2>
              <p className="text-xs sm:text-sm text-[#D9E8F5] max-w-2xl leading-relaxed">
                El reloj, la cuenta regresiva y el cálculo de festivos de Colombia se actualizan automáticamente segundo a segundo y cambian de forma dinámica al explorar cualquier año.
              </p>
            </div>

            {/* 4-Card Countdown Tiles (3D elevation) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 relative z-10">
              {[
                { label: 'Días restantes', value: String(yearCountdown.days) },
                { label: 'Horas', value: pad2(yearCountdown.hours) },
                { label: 'Minutos', value: pad2(yearCountdown.minutes) },
                { label: 'Segundos', value: pad2(yearCountdown.seconds) },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-2xl bg-white/10 border border-white/15 p-4 text-center backdrop-blur-sm"
                  style={{
                    boxShadow: '0 10px 24px -8px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.18)',
                  }}
                >
                  <p className="font-mono text-3xl sm:text-4xl font-bold text-white tabular-nums">
                    {unit.value}
                  </p>
                  <p className="mt-1 text-xs font-medium text-[#D8C3A5]">{unit.label}</p>
                </div>
              ))}
            </div>

            {/* Year Progress Bar & Dynamic Year Metrics */}
            <div className="space-y-4 relative z-10">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-[#D9E8F5]">
                  <span>
                    Progreso de {zonedNow.year} · Día {yearCountdown.daysElapsed} de{' '}
                    {yearCountdown.totalYearDays}
                  </span>
                  <span className="font-mono font-bold text-[#D8C3A5] tabular-nums">
                    {yearCountdown.progressPct.toFixed(2)}% completado
                  </span>
                </div>
                <div className="h-3 rounded-full bg-white/15 overflow-hidden border border-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#D8C3A5] to-[#63B3ED] transition-all duration-300"
                    style={{ width: `${yearCountdown.progressPct}%` }}
                  />
                </div>
              </div>

              {/* Quick Summary Row */}
              <div className="pt-4 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <p className="text-[#B8CEE0]">Año visualizado en el calendario</p>
                  <p className="mt-0.5 font-mono text-base font-bold text-white tabular-nums">
                    {viewYear} ({isLeapYear(viewYear) ? 'Bisiesto · 366 días' : '365 días'})
                  </p>
                </div>
                <div>
                  <p className="text-[#B8CEE0]">Festivos oficiales de Colombia ({viewYear})</p>
                  <p className="mt-0.5 font-mono text-base font-bold text-[#D8C3A5] tabular-nums">
                    {yearHolidayCount} festivos calculados
                  </p>
                </div>
                <div>
                  <p className="text-[#B8CEE0]">Alertas activas (próximos 35 días)</p>
                  <p className="mt-0.5 font-mono text-base font-bold text-white tabular-nums">
                    {upcomingAlerts.length} recordatorios
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ROW 2: Automatic Alerts for Colombian Special Dates & Collaborator Milestones */}
        <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#FAF6F0] border border-[#E5D7C3] flex items-center justify-center shrink-0">
                <BellRing className="w-5 h-5 text-[#8C6D46]" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#8C6D46]">
                  Alertas Automáticas · Colombia y Equipo SerPAT
                </p>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#0F2740]">
                  Próximas fechas especiales y festivos (Hoy y siguientes 35 días)
                </h2>
              </div>
            </div>

            {dismissedAlertIds.length > 0 && (
              <button
                type="button"
                onClick={() => setDismissedAlertIds([])}
                className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#EEF4F9] text-xs font-semibold text-[#0B436E] hover:bg-[#DCE7F0] cursor-pointer"
              >
                Restaurar alertas ocultas ({dismissedAlertIds.length})
              </button>
            )}
          </div>

          {filteredAlerts.length === 0 ? (
            <div className="rounded-2xl bg-[#F8FAFC] border border-[#DCE7F0] p-5 text-sm text-[#52677A] flex items-center gap-3">
              <Bell className="w-5 h-5 text-[#0B436E] shrink-0" />
              <span>
                No hay alertas pendientes en este filtro dentro de los próximos 35 días. Cambia a “Todas” o explora cualquier mes en el calendario 3D.
              </span>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredAlerts.slice(0, 6).map((alert: CalendarAlertItem) => {
                const st = getCategoryStyle(alert.category);
                const urgencyLabel =
                  alert.daysUntil === 0
                    ? '¡Hoy!'
                    : alert.daysUntil === 1
                    ? 'Mañana'
                    : `En ${alert.daysUntil} días`;
                return (
                  <article
                    key={alert.id}
                    className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 transition-shadow hover:shadow-md ${
                      alert.daysUntil <= 3
                        ? 'bg-[#FAF6F0] border-[#D8C3A5]'
                        : 'bg-[#F8FAFC] border-[#DCE7F0]'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md border ${st.badge}`}
                        >
                          {st.label}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-bold text-[#0B436E] tabular-nums">
                            {urgencyLabel}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setDismissedAlertIds((prev) => [...prev, alert.id])
                            }
                            aria-label={`Ocultar alerta ${alert.title}`}
                            className="p-1 rounded-lg text-[#52677A] hover:text-[#0F2740] hover:bg-white cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <h3 className="font-display text-sm font-bold text-[#0F2740] leading-snug">
                        {alert.title}
                      </h3>
                      <p className="text-xs text-[#52677A] leading-relaxed">
                        {alert.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-[#E6EEF5] flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-[#52677A] tabular-nums">
                        {alert.dateIso}
                      </span>
                      <button
                        type="button"
                        onClick={() => jumpToDateIso(alert.dateIso)}
                        className="font-semibold text-[#0B436E] hover:underline cursor-pointer"
                      >
                        Ver en calendario 3D
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* ROW 3: Interactive 3D Monthly Calendar + Selected Day Detail Cloud */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 8 cols: 3D Interactive Calendar Board */}
          <div className="lg:col-span-8 bg-white border border-[#DCE7F0] rounded-3xl p-5 sm:p-7 space-y-5">
            {/* Controls: Year & Month Switcher + 3D Mode + Category Filter */}
            <div className="flex flex-col gap-4 pb-4 border-b border-[#EEF4F9]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => goToMonth(-1)}
                    aria-label="Mes anterior"
                    className="min-h-[42px] min-w-[42px] rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] hover:bg-[#EEF4F9] text-[#0F2740] flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>

                  <div className="px-3 text-center min-w-[165px]">
                    <h2 className="font-display text-lg sm:text-xl font-bold text-[#0F2740]">
                      {COLOMBIA_MONTH_NAMES[viewMonth]} {viewYear}
                    </h2>
                    <p className="text-[11px] text-[#8C6D46] font-semibold">
                      Calendario Colombia Actualizado
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => goToMonth(1)}
                    aria-label="Mes siguiente"
                    className="min-h-[42px] min-w-[42px] rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] hover:bg-[#EEF4F9] text-[#0F2740] flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Year changing selector & 3D perspective toggle */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-1 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] px-2 py-1">
                    <button
                      type="button"
                      onClick={() => setViewYear((y) => y - 1)}
                      aria-label="Año anterior"
                      className="min-h-[34px] px-2.5 rounded-lg text-xs font-bold text-[#0B436E] hover:bg-white cursor-pointer"
                    >
                      −1 año
                    </button>
                    <select
                      aria-label="Seleccionar año"
                      value={viewYear}
                      onChange={(e) => setViewYear(Number(e.target.value))}
                      className="bg-transparent font-mono text-xs font-bold text-[#0F2740] px-1.5 py-1 focus:outline-none cursor-pointer"
                    >
                      {Array.from({ length: 11 }).map((_, idx) => {
                        const y = zonedNow.year - 3 + idx;
                        return (
                          <option key={y} value={y}>
                            {y}
                          </option>
                        );
                      })}
                    </select>
                    <button
                      type="button"
                      onClick={() => setViewYear((y) => y + 1)}
                      aria-label="Año siguiente"
                      className="min-h-[34px] px-2.5 rounded-lg text-xs font-bold text-[#0B436E] hover:bg-white cursor-pointer"
                    >
                      +1 año
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIs3DEnabled((v) => !v)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                      is3DEnabled
                        ? 'bg-[#0B436E] text-white border-[#0B436E]'
                        : 'bg-[#F8FAFC] text-[#0F2740] border-[#DCE7F0]'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>{is3DEnabled ? 'Efecto 3D Activo' : 'Vista Plana'}</span>
                  </button>
                </div>
              </div>

              {/* Filter Chips */}
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'all', label: 'Todas las fechas' },
                    { id: 'festivo', label: 'Festivos Colombia' },
                    { id: 'bienestar-laboral', label: 'Bienestar y SST' },
                    { id: 'salud-patologia', label: 'Salud y Patología' },
                    { id: 'cultural', label: 'Culturales' },
                    { id: 'equipo', label: 'Equipo SerPAT' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setCategoryFilter(f.id)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      categoryFilter === f.id
                        ? 'bg-[#0B436E] text-white border-[#0B436E]'
                        : 'bg-[#F8FAFC] text-[#52677A] border-[#DCE7F0] hover:text-[#0B436E]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3D Perspective Stage */}
            <div
              style={{ perspective: '1400px' }}
              onMouseMove={(e) => {
                if (!is3DEnabled) return;
                const rect = e.currentTarget.getBoundingClientRect();
                const x = (e.clientX - rect.left) / rect.width - 0.5;
                const y = (e.clientY - rect.top) / rect.height - 0.5;
                setBoardTilt({
                  rx: 6 - y * 8,
                  ry: x * 8,
                });
              }}
              onMouseLeave={() => {
                if (is3DEnabled) setBoardTilt({ rx: 7, ry: -2 });
              }}
              className="py-1"
            >
              <div
                className="rounded-2xl bg-[#F4F8FB] border border-[#DCE7F0] p-3 sm:p-4 transition-transform duration-300 ease-out"
                style={{
                  transform: is3DEnabled
                    ? `rotateX(${boardTilt.rx}deg) rotateY(${boardTilt.ry}deg)`
                    : 'none',
                  transformStyle: 'preserve-3d',
                  boxShadow: is3DEnabled
                    ? '0 24px 40px -18px rgba(11, 67, 110, 0.28), 0 8px 0 #D0DFEC'
                    : 'none',
                }}
              >
                {/* Weekday Header */}
                <div className="grid grid-cols-7 gap-1.5 sm:gap-2 mb-2">
                  {COLOMBIA_WEEKDAYS_MON_FIRST.map((wd, i) => (
                    <div
                      key={wd}
                      className={`text-center py-1.5 text-xs font-bold rounded-lg ${
                        i === 6 ? 'text-[#8C6D46]' : 'text-[#0B436E]'
                      }`}
                    >
                      {wd}
                    </div>
                  ))}
                </div>

                {/* Day Cells */}
                <div className="grid grid-cols-7 gap-1.5 sm:gap-2 overflow-visible">
                  {calendarGridCells.map((cell, cellIdx) => {
                    const entry = eventsByDateIso.get(cell.dateIso);
                    const hasColombia = Boolean(entry && entry.colombia.length > 0);
                    const hasTeam = Boolean(entry && entry.milestones.length > 0);
                    const hasAnyEvent = hasColombia || hasTeam;
                    const isToday = cell.dateIso === todayIso;
                    const isSelected = cell.dateIso === selectedDateIso;
                    const isHovered = cell.dateIso === hoveredDateIso;
                    const isPinnedCloud = cell.dateIso === pinnedCloudDateIso;
                    const showCloud = isHovered || isPinnedCloud;

                    const colIdx = cellIdx % 7;
                    const rowIdx = Math.floor(cellIdx / 7);
                    const isWeekend = colIdx >= 5;
                    const openBelow = rowIdx === 0;
                    const horizClass =
                      colIdx <= 1
                        ? 'left-0'
                        : colIdx >= 5
                        ? 'right-0'
                        : 'left-1/2 -translate-x-1/2';
                    const tailHorizClass =
                      colIdx <= 1
                        ? 'left-6'
                        : colIdx >= 5
                        ? 'right-6'
                        : 'left-1/2 -translate-x-1/2';

                    const [cy, cm, cd] = cell.dateIso.split('-').map(Number);
                    const fullDateLabel = new Date(cy, cm - 1, cd, 12).toLocaleDateString(
                      'es-CO',
                      { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }
                    );
                    const capitalizedDate =
                      fullDateLabel.charAt(0).toUpperCase() + fullDateLabel.slice(1);

                    const dailyTips = [
                      'Pausa activa visual de 20 segundos cada hora frente al microscopio.',
                      'Recuerda hidratarte y estirar cuello y muñecas durante 5 minutos.',
                      'Revisa tu postura ergonómica y respira profundo en intervalos cortos.',
                      'Desconexión laboral al terminar tu turno para cuidar tu bienestar familiar.',
                    ];
                    const rotatingTip = dailyTips[cell.day % dailyTips.length];

                    const primaryCategory = entry?.colombia[0]?.category
                      ? entry.colombia[0].category
                      : entry?.milestones[0]?.kind;
                    const style = primaryCategory ? getCategoryStyle(primaryCategory) : null;

                    return (
                      <div
                        key={cell.dateIso}
                        className={`relative ${showCloud ? 'z-40' : 'z-10'}`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (!cell.inCurrentMonth) {
                              jumpToDateIso(cell.dateIso);
                              setPinnedCloudDateIso(cell.dateIso);
                            } else {
                              setSelectedDateIso(cell.dateIso);
                              setPinnedCloudDateIso((prev) =>
                                prev === cell.dateIso ? null : cell.dateIso
                              );
                            }
                          }}
                          onMouseEnter={() => setHoveredDateIso(cell.dateIso)}
                          onMouseLeave={() =>
                            setHoveredDateIso((prev) =>
                              prev === cell.dateIso ? null : prev
                            )
                          }
                          className={`w-full min-h-[68px] sm:min-h-[82px] rounded-xl border p-1.5 sm:p-2 text-left flex flex-col justify-between transition-all duration-200 cursor-pointer ${
                            !cell.inCurrentMonth
                              ? 'bg-white/45 border-[#E6EEF5] text-[#94A3B8]'
                              : style
                              ? style.cellBg
                              : 'bg-white border-[#DCE7F0] text-[#0F2740] hover:border-[#0B436E]/50'
                          } ${
                            isSelected
                              ? 'ring-2 ring-[#8C6D46] ring-offset-2'
                              : ''
                          }`}
                          style={{
                            transform:
                              is3DEnabled && (isHovered || isSelected || hasAnyEvent)
                                ? isHovered
                                  ? 'translateZ(18px) translateY(-3px)'
                                  : 'translateZ(8px)'
                                : 'none',
                            boxShadow:
                              is3DEnabled && cell.inCurrentMonth
                                ? isHovered
                                  ? '0 14px 20px -8px rgba(11, 67, 110, 0.32)'
                                  : hasAnyEvent
                                  ? '0 5px 0 rgba(11, 67, 110, 0.14)'
                                  : '0 2px 0 rgba(208, 223, 236, 0.7)'
                                : 'none',
                          }}
                        >
                          <div className="flex items-center justify-between gap-1 w-full">
                            <span
                              className={`font-mono text-xs sm:text-sm font-bold tabular-nums ${
                                isToday
                                  ? 'px-1.5 py-0.5 rounded-md bg-[#C4552D] text-white'
                                  : ''
                              }`}
                            >
                              {cell.day}
                            </span>

                            {hasAnyEvent && (
                              <span className="shrink-0">
                                {entry?.colombia[0]?.isNationalHoliday ? (
                                  <Flag className="w-3 h-3 text-[#D8C3A5]" />
                                ) : hasTeam && !hasColombia ? (
                                  <Cake className="w-3 h-3 text-[#8C6D46]" />
                                ) : (
                                  <HeartPulse className="w-3 h-3 text-[#0B436E]" />
                                )}
                              </span>
                            )}
                          </div>

                          {/* Short readable label inside cell */}
                          {cell.inCurrentMonth && hasAnyEvent && (
                            <div className="mt-1 space-y-0.5">
                              {entry?.colombia[0] && (
                                <p className="text-[10px] leading-tight font-semibold line-clamp-2">
                                  {entry.colombia[0].title}
                                </p>
                              )}
                              {entry?.milestones[0] && (
                                <p className="text-[10px] leading-tight font-semibold text-[#8C6D46] line-clamp-1">
                                  {entry.milestones[0].title}
                                </p>
                              )}
                            </div>
                          )}

                          {cell.inCurrentMonth && isToday && !hasAnyEvent && (
                            <span className="text-[10px] font-bold text-[#C4552D]">
                              Hoy
                            </span>
                          )}
                        </button>

                        {/* Emerging 3D Speech Cloud for EVERY Date (Hover & Tap) */}
                        {showCloud && (
                          <div
                            role="status"
                            className={`absolute z-50 ${
                              openBelow ? 'top-full mt-3' : 'bottom-full mb-3'
                            } ${horizClass} w-64 sm:w-72 rounded-3xl bg-white border-2 border-[#0B436E] text-[#0F2740] p-3.5 shadow-2xl transition-all duration-200`}
                            style={{
                              boxShadow:
                                '0 22px 42px -12px rgba(11, 67, 110, 0.36), 0 6px 0 #0B436E',
                            }}
                          >
                            {/* Cloud pointer tail */}
                            <span
                              aria-hidden="true"
                              className={`absolute ${
                                openBelow
                                  ? '-top-2 border-t-2 border-l-2'
                                  : '-bottom-2 border-b-2 border-r-2'
                              } ${tailHorizClass} w-3.5 h-3.5 bg-white border-[#0B436E] rotate-45`}
                            />

                            <div className="flex items-start justify-between gap-2 pb-2 border-b border-[#EEF4F9]">
                              <div>
                                <p className="text-[11px] font-bold text-[#0B436E] leading-snug">
                                  {capitalizedDate}
                                </p>
                                <p className="font-mono text-[10px] text-[#8C6D46] font-semibold">
                                  {isToday
                                    ? 'Fecha actual · Hoy'
                                    : hasAnyEvent
                                    ? 'Fecha especial en calendario'
                                    : isWeekend
                                    ? 'Fin de semana de descanso'
                                    : 'Jornada laboral ordinaria'}
                                </p>
                              </div>
                              {isPinnedCloud && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setPinnedCloudDateIso(null);
                                  }}
                                  aria-label="Cerrar nube de fecha"
                                  className="p-1 rounded-full text-[#52677A] hover:text-[#0F2740] hover:bg-[#EEF4F9] cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>

                            {hasAnyEvent ? (
                              <div className="mt-2 space-y-2">
                                {entry?.colombia.map((ev) => {
                                  const st = getCategoryStyle(ev.category);
                                  return (
                                    <div
                                      key={ev.id}
                                      className="rounded-xl bg-[#F8FAFC] border border-[#DCE7F0] p-2.5 space-y-1"
                                    >
                                      <span
                                        className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded border ${st.badge}`}
                                      >
                                        {st.label}
                                      </span>
                                      <p className="text-xs font-bold text-[#0F2740] leading-snug">
                                        {ev.title}
                                      </p>
                                      <p className="text-[10px] font-semibold text-[#8C6D46]">
                                        {ev.legalOrCulturalRef}
                                      </p>
                                      <p className="text-[11px] text-[#52677A] leading-snug">
                                        {ev.serpatTip}
                                      </p>
                                    </div>
                                  );
                                })}

                                {entry?.milestones.map((m) => (
                                  <div
                                    key={m.id}
                                    className="rounded-xl bg-[#FAF6F0] border border-[#E5D7C3] p-2.5 space-y-0.5"
                                  >
                                    <p className="text-xs font-bold text-[#8C6D46]">
                                      {m.title}
                                    </p>
                                    <p className="text-[11px] text-[#52677A]">
                                      {m.subtitle}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="mt-2 rounded-xl bg-[#FAF6F0] border border-[#E5D7C3] p-2.5">
                                <p className="text-[11px] font-semibold text-[#8C6D46]">
                                  Nube de Bienestar SerPAT
                                </p>
                                <p className="mt-0.5 text-[11px] text-[#0F2740] leading-relaxed">
                                  {rotatingTip}
                                </p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Clear Color + Icon Legend */}
            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-[#52677A]">
              <span className="inline-flex items-center gap-1.5">
                <Flag className="w-3.5 h-3.5 text-[#0B436E]" />
                <span>Festivo oficial Colombia (Ley Emiliani / Pascua)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <HeartPulse className="w-3.5 h-3.5 text-[#1A659E]" />
                <span>Bienestar Laboral, SST y Salud</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Cake className="w-3.5 h-3.5 text-[#8C6D46]" />
                <span>Cumpleaños / Aniversarios SerPAT</span>
              </span>
            </div>
          </div>

          {/* Right 4 cols: Selected Day Inspector + Monthly Agenda */}
          <div className="lg:col-span-4 space-y-5">
            <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EEF4F9]">
                <div>
                  <p className="text-xs font-semibold text-[#8C6D46]">
                    Detalle del día seleccionado
                  </p>
                  <h3 className="font-mono text-lg font-bold text-[#0F2740]">
                    {selectedDateIso}
                  </h3>
                </div>
                {selectedDateIso === todayIso && (
                  <span className="text-xs font-bold text-[#C4552D]">Hoy</span>
                )}
              </div>

              {selectedEntry.colombia.length === 0 &&
              selectedEntry.milestones.length === 0 ? (
                <div className="rounded-2xl bg-[#F8FAFC] border border-[#DCE7F0] p-4 space-y-2">
                  <p className="text-sm font-semibold text-[#0F2740]">
                    Jornada laboral ordinaria
                  </p>
                  <p className="text-xs text-[#52677A] leading-relaxed">
                    No hay festivos ni conmemoraciones registradas en esta fecha. Es un buen día para pausas activas de ergonomía visual en microscopía o consultar el Manual de Bienestar.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {selectedEntry.colombia.map((ev) => {
                    const st = getCategoryStyle(ev.category);
                    return (
                      <div
                        key={ev.id}
                        className="rounded-2xl bg-[#F8FAFC] border border-[#DCE7F0] p-4 space-y-2"
                      >
                        <span
                          className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-md border ${st.badge}`}
                        >
                          {st.label}
                        </span>
                        <h4 className="font-display text-sm font-bold text-[#0F2740]">
                          {ev.title}
                        </h4>
                        <p className="text-[11px] font-semibold text-[#8C6D46]">
                          {ev.legalOrCulturalRef}
                        </p>
                        <p className="text-xs text-[#52677A] leading-relaxed">
                          {ev.description}
                        </p>
                        <div className="pt-2 border-t border-[#E6EEF5]">
                          <p className="text-xs text-[#0B436E] font-medium">
                            Acción SerPAT: {ev.serpatTip}
                          </p>
                        </div>
                      </div>
                    );
                  })}

                  {selectedEntry.milestones.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-2xl bg-[#FAF6F0] border border-[#E5D7C3] p-4 space-y-1.5"
                    >
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8C6D46]">
                        <Cake className="w-3.5 h-3.5" />
                        <span>Equipo SerPAT</span>
                      </span>
                      <h4 className="font-display text-sm font-bold text-[#0F2740]">
                        {m.title}
                      </h4>
                      <p className="text-xs text-[#52677A]">{m.subtitle}</p>
                    </div>
                  ))}
                </div>
              )}

              <button
                type="button"
                onClick={() => onNavigate('patty')}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#0B436E] text-white text-xs font-semibold hover:bg-[#1A659E] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Bot className="w-4 h-4" />
                <span>Preparar saludo o actividad con Patty IA</span>
              </button>
            </div>

            {/* Monthly Agenda List */}
            <div className="bg-[#FAF6F0] border border-[#E5D7C3] rounded-3xl p-6 space-y-4">
              <div>
                <p className="text-xs font-semibold text-[#8C6D46]">
                  Agenda de {COLOMBIA_MONTH_NAMES[viewMonth]} {viewYear}
                </p>
                <h3 className="font-display text-base font-bold text-[#0F2740]">
                  Fechas especiales del mes ({currentMonthEvents.length})
                </h3>
              </div>

              {currentMonthEvents.length === 0 ? (
                <p className="text-xs text-[#52677A]">
                  Sin festivos ni eventos filtrados en este mes.
                </p>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {currentMonthEvents.map((item, idx) => {
                    const st = getCategoryStyle(item.category);
                    return (
                      <button
                        key={`${item.dateIso}-${idx}`}
                        type="button"
                        onClick={() => setSelectedDateIso(item.dateIso)}
                        className={`w-full text-left rounded-xl p-3 border transition-colors cursor-pointer ${
                          selectedDateIso === item.dateIso
                            ? 'bg-white border-[#0B436E]'
                            : 'bg-white/80 border-[#E5D7C3] hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold text-[#0B436E]">
                            {pad2(item.day)} {COLOMBIA_MONTH_NAMES[viewMonth].slice(0, 3)}
                          </span>
                          <span className={`w-2 h-2 rounded-full ${st.dot}`} />
                        </div>
                        <p className="mt-1 text-xs font-bold text-[#0F2740] leading-snug">
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[#52677A] truncate">
                          {item.ref}
                        </p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
