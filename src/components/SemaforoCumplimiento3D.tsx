import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Filter,
  Plus,
  RotateCcw,
  ShieldAlert,
  TrafficCone,
} from 'lucide-react';
import { useSerpatToast } from './SerpatToast';

export type ActivityComplianceStatus = 'cumplida' | 'en_curso' | 'pendiente';
export type SemaforoLight = 'verde' | 'amarillo' | 'rojo';

export interface PlanAnualActivity {
  id: string;
  title: string;
  dimension: 'Física' | 'Mental' | 'Financiera' | 'Social' | 'Familiar';
  quarter: 'T1' | 'T2' | 'T3' | 'T4';
  scheduledPeriod: string;
  responsible: string;
  status: ActivityComplianceStatus;
}

export const PLAN_ANUAL_SEMAFORO_STORAGE_KEY = 'serpat_plan_anual_semaforo_v1';

const DEFAULT_PLAN_ACTIVITIES: PlanAnualActivity[] = [
  {
    id: 'pa-act-1',
    title: 'Diagnóstico anual de necesidades en las 5 dimensiones',
    dimension: 'Mental',
    quarter: 'T1',
    scheduledPeriod: 'Enero · Semana 2 (Cronograma T1)',
    responsible: 'Talento Humano',
    status: 'cumplida',
  },
  {
    id: 'pa-act-2',
    title: 'Jornada de pausas visuales 20-20-20 y ergonomía en microscopía',
    dimension: 'Física',
    quarter: 'T1',
    scheduledPeriod: 'Febrero · Semana 3 (Cronograma T1)',
    responsible: 'SG-SST y Auxiliares',
    status: 'cumplida',
  },
  {
    id: 'pa-act-3',
    title: 'Taller de manejo del estrés y desconexión laboral (Ley 2191)',
    dimension: 'Mental',
    quarter: 'T2',
    scheduledPeriod: 'Abril · Semana 2 (Cronograma T2)',
    responsible: 'Psicología / Comité',
    status: 'en_curso',
  },
  {
    id: 'pa-act-4',
    title: 'Charla práctica de finanzas personales y ahorro del hogar',
    dimension: 'Financiera',
    quarter: 'T2',
    scheduledPeriod: 'Mayo · Semana 4 (Cronograma T2)',
    responsible: 'Administración',
    status: 'en_curso',
  },
  {
    id: 'pa-act-5',
    title: 'Primera jornada semestral de integración familiar (Ley 1857)',
    dimension: 'Familiar',
    quarter: 'T2',
    scheduledPeriod: 'Junio · Semana 3 (Cronograma T2)',
    responsible: 'Comité de Bienestar',
    status: 'cumplida',
  },
  {
    id: 'pa-act-6',
    title: 'Encuentro interdisciplinario y campaña de trato digno (Ley 1010)',
    dimension: 'Social',
    quarter: 'T3',
    scheduledPeriod: 'Agosto · Semana 2 (Cronograma T3)',
    responsible: 'Gerencia y Líderes',
    status: 'en_curso',
  },
  {
    id: 'pa-act-7',
    title: 'Tamizaje osteomuscular en microtomía y logística de muestras',
    dimension: 'Física',
    quarter: 'T3',
    scheduledPeriod: 'Septiembre · Semana 1 (Cronograma T3)',
    responsible: 'SG-SST',
    status: 'pendiente',
  },
  {
    id: 'pa-act-8',
    title: 'Gala anual de incentivos, reconocimientos y cierre familiar',
    dimension: 'Social',
    quarter: 'T4',
    scheduledPeriod: 'Noviembre · Semana 4 (Cronograma T4)',
    responsible: 'Gerencia y Talento Humano',
    status: 'pendiente',
  },
];

function statusToScore(status: ActivityComplianceStatus): number {
  if (status === 'cumplida') return 100;
  if (status === 'en_curso') return 50;
  return 0;
}

function getLightFromPct(pct: number): SemaforoLight {
  if (pct >= 85) return 'verde';
  if (pct >= 60) return 'amarillo';
  return 'rojo';
}

function statusToLight(status: ActivityComplianceStatus): SemaforoLight {
  if (status === 'cumplida') return 'verde';
  if (status === 'en_curso') return 'amarillo';
  return 'rojo';
}

export function SemaforoCumplimiento3D() {
  const { showToast } = useSerpatToast();

  const [activities, setActivities] = useState<PlanAnualActivity[]>(() => {
    if (typeof window === 'undefined') return DEFAULT_PLAN_ACTIVITIES;
    try {
      const raw = window.localStorage.getItem(PLAN_ANUAL_SEMAFORO_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback to defaults
    }
    return DEFAULT_PLAN_ACTIVITIES;
  });

  const [quarterFilter, setQuarterFilter] = useState<'Todas' | 'T1' | 'T2' | 'T3' | 'T4'>('Todas');
  const [lightFilter, setLightFilter] = useState<'todas' | SemaforoLight>('todas');
  const [tilt, setTilt] = useState({ rx: 4, ry: -6 });
  const [showAddForm, setShowAddForm] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newDimension, setNewDimension] = useState<PlanAnualActivity['dimension']>('Física');
  const [newQuarter, setNewQuarter] = useState<PlanAnualActivity['quarter']>('T3');
  const [newPeriod, setNewPeriod] = useState('');
  const [newResponsible, setNewResponsible] = useState('Talento Humano');

  useEffect(() => {
    try {
      window.localStorage.setItem(
        PLAN_ANUAL_SEMAFORO_STORAGE_KEY,
        JSON.stringify(activities)
      );
    } catch {
      // Non-blocking storage write
    }
  }, [activities]);

  const scopeActivities = useMemo(() => {
    if (quarterFilter === 'Todas') return activities;
    return activities.filter((a) => a.quarter === quarterFilter);
  }, [activities, quarterFilter]);

  const metrics = useMemo(() => {
    const total = scopeActivities.length;
    const cumplidas = scopeActivities.filter((a) => a.status === 'cumplida').length;
    const enCurso = scopeActivities.filter((a) => a.status === 'en_curso').length;
    const pendientes = scopeActivities.filter((a) => a.status === 'pendiente').length;

    const avgPct =
      total === 0
        ? 0
        : Math.round(
            scopeActivities.reduce((acc, item) => acc + statusToScore(item.status), 0) /
              total
          );
    const activeLight = getLightFromPct(avgPct);
    return { total, cumplidas, enCurso, pendientes, avgPct, activeLight };
  }, [scopeActivities]);

  const visibleActivities = useMemo(() => {
    if (lightFilter === 'todas') return scopeActivities;
    return scopeActivities.filter((a) => statusToLight(a.status) === lightFilter);
  }, [scopeActivities, lightFilter]);

  function handleStatusChange(activityId: string, nextStatus: ActivityComplianceStatus) {
    const target = activities.find((a) => a.id === activityId);
    if (!target || target.status === nextStatus) return;

    const updatedList = activities.map((a) =>
      a.id === activityId ? { ...a, status: nextStatus } : a
    );
    setActivities(updatedList);

    const nextScope =
      quarterFilter === 'Todas'
        ? updatedList
        : updatedList.filter((a) => a.quarter === quarterFilter);
    const nextPct =
      nextScope.length === 0
        ? 0
        : Math.round(
            nextScope.reduce((acc, item) => acc + statusToScore(item.status), 0) /
              nextScope.length
          );
    const prevLight = metrics.activeLight;
    const nextLight = getLightFromPct(nextPct);

    const statusLabel =
      nextStatus === 'cumplida'
        ? 'Cumplida'
        : nextStatus === 'en_curso'
          ? 'En curso'
          : 'Pendiente';

    if (prevLight !== nextLight) {
      const lightName =
        nextLight === 'verde'
          ? 'Verde (Cumplimiento óptimo)'
          : nextLight === 'amarillo'
            ? 'Amarillo (En seguimiento)'
            : 'Rojo (Atención prioritaria)';
      showToast({
        title: `Semáforo en luz ${lightName.split(' ')[0]}`,
        message: `"${target.title}" pasó a ${statusLabel}. Nivel global: ${nextPct}%.`,
        badge: `Semáforo · ${nextPct}%`,
        variant: nextLight === 'verde' ? 'success' : nextLight === 'amarillo' ? 'warning' : 'error',
      });
    } else {
      showToast({
        title: 'Cumplimiento actualizado en Plan Anual',
        message: `"${target.title}" marcada como ${statusLabel} (${nextPct}%).`,
        badge: `${nextPct}% avance`,
        variant: nextStatus === 'cumplida' ? 'success' : 'info',
      });
    }
  }

  function handleAddActivity(e: React.FormEvent) {
    e.preventDefault();
    if (newTitle.trim().length < 4) return;
    const newItem: PlanAnualActivity = {
      id: `pa-act-${Date.now()}`,
      title: newTitle.trim(),
      dimension: newDimension,
      quarter: newQuarter,
      scheduledPeriod: newPeriod.trim() || `Programada en Cronograma ${newQuarter}`,
      responsible: newResponsible.trim() || 'Talento Humano',
      status: 'pendiente',
    };
    setActivities((prev) => [...prev, newItem]);
    setNewTitle('');
    setNewPeriod('');
    setShowAddForm(false);
    showToast({
      title: 'Actividad articulada al Plan Anual',
      message: `"${newItem.title}" agregada en ${newItem.quarter} (${newItem.dimension}).`,
      badge: `Cronograma ${newItem.quarter}`,
      variant: 'success',
    });
  }

  function handleResetDefaults() {
    setActivities(DEFAULT_PLAN_ACTIVITIES);
    setQuarterFilter('Todas');
    setLightFilter('todas');
    showToast({
      title: 'Indicadores restablecidos',
      message: 'Se restauró el estado base de las actividades del Plan Anual.',
      badge: 'Plan Anual',
      variant: 'info',
    });
  }

  function handleMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Math.round((-py * 12 + 2) * 10) / 10,
      ry: Math.round((px * 16 - 4) * 10) / 10,
    });
  }

  const lightStatusCopy = {
    verde: {
      headline: 'Cumplimiento Óptimo (≥ 85%)',
      sub: 'Las actividades del plan anual y su cronograma avanzan según lo programado.',
      badgeClass: 'bg-[#ECFDF5] border-[#A7F3D0] text-[#065F46]',
      dotClass: 'bg-[#10B981]',
    },
    amarillo: {
      headline: 'En Ejecución / Seguimiento (60% – 84%)',
      sub: 'Varias actividades están en marcha; completa las acciones pendientes para pasar a luz verde.',
      badgeClass: 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]',
      dotClass: 'bg-[#F59E0B]',
    },
    rojo: {
      headline: 'Atención Prioritaria (< 60%)',
      sub: 'Se requiere activar responsables y reprogramar fechas en el cronograma anual.',
      badgeClass: 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]',
      dotClass: 'bg-[#EF4444]',
    },
  }[metrics.activeLight];

  return (
    <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#EEF4F9]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#FAF6F0] border border-[#E5D7C3] text-[#0B436E] flex items-center justify-center shrink-0">
            <TrafficCone className="w-5 h-5 text-[#8C6D46]" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#8C6D46]">
              Sección 04 · Articulación con el Futuro Cronograma de Actividades
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2740]">
              SEMÁFORO INTERACTIVO 3D DE CUMPLIMIENTO
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#0B436E] text-white text-xs font-semibold hover:bg-[#1A659E] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar actividad</span>
          </button>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D7C3] text-[#0B436E] text-xs font-semibold hover:bg-[#F2E9DB] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restablecer</span>
          </button>
        </div>
      </div>

      {/* Add activity quick form for future schedule */}
      {showAddForm && (
        <form
          onSubmit={handleAddActivity}
          className="rounded-2xl bg-[#FAF6F0] border border-[#E5D7C3] p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-end"
        >
          <div className="lg:col-span-4">
            <label className="block text-xs font-semibold text-[#0F2740] mb-1">
              Nombre de la actividad *
            </label>
            <input
              type="text"
              required
              minLength={4}
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Ej. Jornada de salud cardiovascular SerPAT"
              className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-[#D8C3A5] bg-white text-xs sm:text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E]"
            />
          </div>
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-[#0F2740] mb-1">
              Dimensión
            </label>
            <select
              value={newDimension}
              onChange={(e) =>
                setNewDimension(e.target.value as PlanAnualActivity['dimension'])
              }
              className="w-full min-h-[40px] px-2.5 py-2 rounded-xl border border-[#D8C3A5] bg-white text-xs sm:text-sm text-[#0F2740]"
            >
              <option value="Física">Física</option>
              <option value="Mental">Mental</option>
              <option value="Financiera">Financiera</option>
              <option value="Social">Social</option>
              <option value="Familiar">Familiar</option>
            </select>
          </div>
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-[#0F2740] mb-1">
              Trimestre
            </label>
            <select
              value={newQuarter}
              onChange={(e) =>
                setNewQuarter(e.target.value as PlanAnualActivity['quarter'])
              }
              className="w-full min-h-[40px] px-2.5 py-2 rounded-xl border border-[#D8C3A5] bg-white text-xs sm:text-sm text-[#0F2740]"
            >
              <option value="T1">T1 · Ene-Mar</option>
              <option value="T2">T2 · Abr-Jun</option>
              <option value="T3">T3 · Jul-Sep</option>
              <option value="T4">T4 · Oct-Dic</option>
            </select>
          </div>
          <div className="lg:col-span-2">
            <label className="block text-xs font-semibold text-[#0F2740] mb-1">
              Espacio en cronograma
            </label>
            <input
              type="text"
              value={newPeriod}
              onChange={(e) => setNewPeriod(e.target.value)}
              placeholder="Ej. Octubre · Sem 2"
              className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-[#D8C3A5] bg-white text-xs sm:text-sm text-[#0F2740]"
            />
          </div>
          <div className="lg:col-span-2 flex gap-2">
            <button
              type="submit"
              className="w-full min-h-[40px] px-4 py-2 rounded-xl bg-[#0B436E] text-white text-xs font-semibold hover:bg-[#1A659E] cursor-pointer"
            >
              Guardar en plan
            </button>
          </div>
        </form>
      )}

      {/* Main 3D Traffic Light Stage + Interactive Activity Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: 3D Physical Traffic Light Showcase */}
        <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-[#F6F9FC] via-[#EEF4F9] to-[#FAF6F0] border border-[#DCE7F0] p-6 sm:p-7 flex flex-col items-center gap-5">
          <div className="w-full flex items-center justify-between text-xs">
            <span className="font-semibold text-[#0B436E]">
              Estado del Cumplimiento
            </span>
            <span className="font-mono font-bold text-[#8C6D46] tabular-nums">
              {metrics.avgPct}% Global
            </span>
          </div>

          {/* 3D Perspective Stage */}
          <div
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setTilt({ rx: 4, ry: -6 })}
            className="w-full py-2 flex flex-col items-center justify-center"
            style={{ perspective: '1000px' }}
          >
            <motion.div
              animate={{
                rotateX: tilt.rx,
                rotateY: tilt.ry,
              }}
              transition={{ type: 'spring', stiffness: 180, damping: 18 }}
              style={{ transformStyle: 'preserve-3d' }}
              className="relative flex flex-col items-center"
            >
              {/* Top 3D Cap */}
              <div
                className="w-36 h-4 rounded-t-2xl bg-gradient-to-r from-[#1A659E] via-[#0B436E] to-[#082B47] border border-[#2A6CA3]/50"
                style={{ transform: 'translateZ(18px)' }}
              />

              {/* Main 3D Housing */}
              <div
                className="relative w-44 rounded-3xl bg-gradient-to-br from-[#0F2740] via-[#0B436E] to-[#071B30] p-5 border-2 border-[#D8C3A5]/60 flex flex-col items-center gap-4"
                style={{
                  transform: 'translateZ(26px)',
                  boxShadow:
                    '14px 20px 36px rgba(11, 67, 110, 0.34), inset 2px 2px 8px rgba(255,255,255,0.14), inset -6px -8px 16px rgba(0,0,0,0.45)',
                }}
              >
                {/* 3D Side depth bevel */}
                <div
                  aria-hidden="true"
                  className="absolute inset-y-3 -right-3 w-3 rounded-r-2xl bg-[#061829] border-y border-r border-[#0B436E]/60"
                  style={{ transform: 'rotateY(65deg) translateZ(-6px)' }}
                />

                {/* RED LIGHT (< 60%) */}
                <button
                  type="button"
                  onClick={() =>
                    setLightFilter((prev) => (prev === 'rojo' ? 'todas' : 'rojo'))
                  }
                  title="Filtrar actividades pendientes / en riesgo"
                  aria-label="Luz roja: filtrar actividades pendientes"
                  className="relative group cursor-pointer focus:outline-none"
                >
                  {/* 3D Visor hood */}
                  <div className="absolute -top-1.5 inset-x-1 h-4 rounded-t-full bg-[#061829] border-t border-[#D8C3A5]/40 pointer-events-none z-10" />
                  <motion.div
                    animate={
                      metrics.activeLight === 'rojo'
                        ? { scale: [1, 1.04, 1] }
                        : { scale: 1 }
                    }
                    transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                    className={`w-20 h-20 rounded-full border-4 transition-all duration-300 flex items-center justify-center ${
                      metrics.activeLight === 'rojo'
                        ? 'bg-gradient-to-br from-[#FCA5A5] via-[#EF4444] to-[#991B1B] border-[#FECACA]'
                        : 'bg-gradient-to-br from-[#451A1A] to-[#230B0B] border-[#1E364D] opacity-55 group-hover:opacity-80'
                    }`}
                    style={{
                      boxShadow:
                        metrics.activeLight === 'rojo'
                          ? '0 0 28px 6px rgba(239, 68, 68, 0.72), inset 0 -6px 10px rgba(0,0,0,0.35)'
                          : 'inset 0 6px 12px rgba(0,0,0,0.7)',
                    }}
                  >
                    <span className="w-5 h-2.5 rounded-full bg-white/45 -translate-y-4 -translate-x-2 rotate-[-24deg]" />
                  </motion.div>
                </button>

                {/* YELLOW LIGHT (60% - 84%) */}
                <button
                  type="button"
                  onClick={() =>
                    setLightFilter((prev) =>
                      prev === 'amarillo' ? 'todas' : 'amarillo'
                    )
                  }
                  title="Filtrar actividades en curso"
                  aria-label="Luz amarilla: filtrar actividades en curso"
                  className="relative group cursor-pointer focus:outline-none"
                >
                  <div className="absolute -top-1.5 inset-x-1 h-4 rounded-t-full bg-[#061829] border-t border-[#D8C3A5]/40 pointer-events-none z-10" />
                  <motion.div
                    animate={
                      metrics.activeLight === 'amarillo'
                        ? { scale: [1, 1.04, 1] }
                        : { scale: 1 }
                    }
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                    className={`w-20 h-20 rounded-full border-4 transition-all duration-300 flex items-center justify-center ${
                      metrics.activeLight === 'amarillo'
                        ? 'bg-gradient-to-br from-[#FDE68A] via-[#F59E0B] to-[#B45309] border-[#FEF3C7]'
                        : 'bg-gradient-to-br from-[#422D0A] to-[#211504] border-[#1E364D] opacity-55 group-hover:opacity-80'
                    }`}
                    style={{
                      boxShadow:
                        metrics.activeLight === 'amarillo'
                          ? '0 0 28px 6px rgba(245, 158, 11, 0.72), inset 0 -6px 10px rgba(0,0,0,0.35)'
                          : 'inset 0 6px 12px rgba(0,0,0,0.7)',
                    }}
                  >
                    <span className="w-5 h-2.5 rounded-full bg-white/45 -translate-y-4 -translate-x-2 rotate-[-24deg]" />
                  </motion.div>
                </button>

                {/* GREEN LIGHT (>= 85%) */}
                <button
                  type="button"
                  onClick={() =>
                    setLightFilter((prev) => (prev === 'verde' ? 'todas' : 'verde'))
                  }
                  title="Filtrar actividades cumplidas"
                  aria-label="Luz verde: filtrar actividades cumplidas"
                  className="relative group cursor-pointer focus:outline-none"
                >
                  <div className="absolute -top-1.5 inset-x-1 h-4 rounded-t-full bg-[#061829] border-t border-[#D8C3A5]/40 pointer-events-none z-10" />
                  <motion.div
                    animate={
                      metrics.activeLight === 'verde'
                        ? { scale: [1, 1.04, 1] }
                        : { scale: 1 }
                    }
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                    className={`w-20 h-20 rounded-full border-4 transition-all duration-300 flex items-center justify-center ${
                      metrics.activeLight === 'verde'
                        ? 'bg-gradient-to-br from-[#6EE7B7] via-[#10B981] to-[#047857] border-[#D1FAE5]'
                        : 'bg-gradient-to-br from-[#0A3828] to-[#041D14] border-[#1E364D] opacity-55 group-hover:opacity-80'
                    }`}
                    style={{
                      boxShadow:
                        metrics.activeLight === 'verde'
                          ? '0 0 28px 6px rgba(16, 185, 129, 0.72), inset 0 -6px 10px rgba(0,0,0,0.35)'
                          : 'inset 0 6px 12px rgba(0,0,0,0.7)',
                    }}
                  >
                    <span className="w-5 h-2.5 rounded-full bg-white/45 -translate-y-4 -translate-x-2 rotate-[-24deg]" />
                  </motion.div>
                </button>
              </div>

              {/* 3D Pedestal Post & Base */}
              <div
                className="w-8 h-8 bg-gradient-to-r from-[#1A659E] via-[#0B436E] to-[#082B47]"
                style={{ transform: 'translateZ(12px)' }}
              />
              <div
                className="w-32 h-3.5 rounded-full bg-[#0F2740] border border-[#D8C3A5]/50 shadow-lg"
                style={{ transform: 'rotateX(60deg)' }}
              />
            </motion.div>
          </div>

          {/* Live Diagnostic Banner */}
          <div className={`w-full rounded-2xl border p-4 space-y-2 ${lightStatusCopy.badgeClass}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${lightStatusCopy.dotClass}`} />
                <p className="font-display text-xs sm:text-sm font-bold">
                  {lightStatusCopy.headline}
                </p>
              </div>
              <span className="font-mono text-xs font-bold tabular-nums">
                {metrics.avgPct}%
              </span>
            </div>
            <p className="text-xs leading-relaxed opacity-90">{lightStatusCopy.sub}</p>
            <div className="h-2 w-full rounded-full bg-white/60 overflow-hidden">
              <motion.div
                initial={false}
                animate={{ width: `${metrics.avgPct}%` }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                className={`h-full rounded-full ${lightStatusCopy.dotClass}`}
              />
            </div>
          </div>

          {/* Legend & Click Hint */}
          <div className="w-full grid grid-cols-3 gap-2 text-center text-[11px]">
            <button
              type="button"
              onClick={() =>
                setLightFilter((prev) => (prev === 'verde' ? 'todas' : 'verde'))
              }
              className={`rounded-xl p-2 border transition-colors cursor-pointer ${
                lightFilter === 'verde'
                  ? 'bg-[#ECFDF5] border-[#10B981] text-[#065F46]'
                  : 'bg-white border-[#DCE7F0] text-[#52677A]'
              }`}
            >
              <p className="font-mono font-bold text-[#059669] tabular-nums">
                {metrics.cumplidas}
              </p>
              <p>Cumplidas</p>
            </button>
            <button
              type="button"
              onClick={() =>
                setLightFilter((prev) => (prev === 'amarillo' ? 'todas' : 'amarillo'))
              }
              className={`rounded-xl p-2 border transition-colors cursor-pointer ${
                lightFilter === 'amarillo'
                  ? 'bg-[#FFFBEB] border-[#F59E0B] text-[#92400E]'
                  : 'bg-white border-[#DCE7F0] text-[#52677A]'
              }`}
            >
              <p className="font-mono font-bold text-[#D97706] tabular-nums">
                {metrics.enCurso}
              </p>
              <p>En curso</p>
            </button>
            <button
              type="button"
              onClick={() =>
                setLightFilter((prev) => (prev === 'rojo' ? 'todas' : 'rojo'))
              }
              className={`rounded-xl p-2 border transition-colors cursor-pointer ${
                lightFilter === 'rojo'
                  ? 'bg-[#FEF2F2] border-[#EF4444] text-[#991B1B]'
                  : 'bg-white border-[#DCE7F0] text-[#52677A]'
              }`}
            >
              <p className="font-mono font-bold text-[#DC2626] tabular-nums">
                {metrics.pendientes}
              </p>
              <p>Pendientes</p>
            </button>
          </div>
        </div>

        {/* Right: Interactive Activity Compliance Checklist linked to Cronograma */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#52677A] mr-1">
                <Filter className="w-3.5 h-3.5 text-[#0B436E]" />
                <span>Trimestre:</span>
              </span>
              {(['Todas', 'T1', 'T2', 'T3', 'T4'] as const).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setQuarterFilter(q)}
                  className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                    quarterFilter === q
                      ? 'bg-[#0B436E] text-white'
                      : 'bg-[#F8FAFC] border border-[#DCE7F0] text-[#52677A] hover:text-[#0B436E]'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>

            {lightFilter !== 'todas' && (
              <button
                type="button"
                onClick={() => setLightFilter('todas')}
                className="text-xs font-semibold text-[#0B436E] hover:underline cursor-pointer"
              >
                Mostrar todas las luces
              </button>
            )}
          </div>

          <p className="text-xs text-[#52677A]">
            Marca el estado de cada actividad para ver cómo cambia en tiempo real la luz del semáforo 3D y preparar la articulación con el cronograma anual.
          </p>

          <div className="space-y-3">
            {visibleActivities.length === 0 ? (
              <div className="rounded-2xl bg-[#F8FAFC] border border-[#DCE7F0] p-6 text-center text-sm text-[#52677A]">
                No hay actividades en este filtro. Cambia el trimestre o toca el filtro del semáforo para ver las demás.
              </div>
            ) : (
              visibleActivities.map((act) => (
                <div
                  key={act.id}
                  className="rounded-2xl bg-[#F8FAFC] border border-[#DCE7F0] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#B8CEE0] transition-colors"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="font-mono font-bold px-2 py-0.5 rounded-md bg-[#0B436E] text-white">
                        {act.quarter}
                      </span>
                      <span className="font-semibold px-2 py-0.5 rounded-md bg-[#FAF6F0] border border-[#E5D7C3] text-[#8C6D46]">
                        Dim. {act.dimension}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#52677A]">
                        <CalendarClock className="w-3 h-3 text-[#1A659E]" />
                        <span>{act.scheduledPeriod}</span>
                      </span>
                    </div>

                    <h3 className="font-display text-sm font-bold text-[#0F2740] leading-snug">
                      {act.title}
                    </h3>
                    <p className="text-xs text-[#52677A]">
                      Responsable: <strong className="text-[#0B436E]">{act.responsible}</strong>
                    </p>
                  </div>

                  {/* 3-State Toggle Buttons */}
                  <div className="flex items-center gap-1 bg-white border border-[#DCE7F0] rounded-xl p-1 shrink-0 self-start sm:self-center">
                    <button
                      type="button"
                      onClick={() => handleStatusChange(act.id, 'pendiente')}
                      className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                        act.status === 'pendiente'
                          ? 'bg-[#EF4444] text-white'
                          : 'text-[#52677A] hover:bg-[#FEF2F2] hover:text-[#B91C1C]'
                      }`}
                    >
                      <ShieldAlert className="w-3 h-3" />
                      <span>Pendiente</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStatusChange(act.id, 'en_curso')}
                      className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                        act.status === 'en_curso'
                          ? 'bg-[#F59E0B] text-white'
                          : 'text-[#52677A] hover:bg-[#FFFBEB] hover:text-[#B45309]'
                      }`}
                    >
                      <Clock className="w-3 h-3" />
                      <span>En curso</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStatusChange(act.id, 'cumplida')}
                      className={`min-h-[34px] px-2.5 py-1 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                        act.status === 'cumplida'
                          ? 'bg-[#10B981] text-white'
                          : 'text-[#52677A] hover:bg-[#ECFDF5] hover:text-[#047857]'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Cumplida</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
