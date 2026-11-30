import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Plus, SlidersHorizontal } from 'lucide-react';
import { useSerpatToast } from './SerpatToast';
import {
  RECOGNITION_IMAGE_URL,
  SERPAT_AREAS,
  type PerformanceMetric,
  type RewardItem,
  type RewardRedemption,
  type SerpatArea,
} from '../types';

interface RewardsMetricsSectionProps {
  rewards: RewardItem[];
  redemptions: RewardRedemption[];
  metrics: PerformanceMetric[];
  isAdmin: boolean;
  isSignedIn: boolean;
  currentUserName: string;
  currentUserEmail: string;
  onRedeemReward: (reward: RewardItem, employeeName: string, employeeEmail: string) => Promise<void>;
  onAddReward: (reward: Omit<RewardItem, 'id' | 'ownerUid'>) => Promise<void>;
  onSaveMetric: (metric: Omit<PerformanceMetric, 'id' | 'ownerUid' | 'createdAt'>) => Promise<void>;
  onRequestSignIn: () => void;
}

const CATEGORIES = [
  'Todas',
  'Salud y Descanso',
  'Formación Clínica',
  'Bienestar Familiar',
  'Reconocimiento',
] as const;

export function RewardsMetricsSection({
  rewards,
  redemptions,
  metrics,
  isAdmin,
  isSignedIn,
  currentUserName,
  currentUserEmail,
  onRedeemReward,
  onAddReward,
  onSaveMetric,
  onRequestSignIn,
}: RewardsMetricsSectionProps) {
  const { showToast } = useSerpatToast();
  const [selectedCategory, setSelectedCategory] = useState<(typeof CATEGORIES)[number]>('Todas');
  const [imgError, setImgError] = useState(false);

  // Redeem modal/inline state
  const [redeemingId, setRedeemingId] = useState<string | null>(null);
  const [redeemSuccess, setRedeemSuccess] = useState<string | null>(null);
  const [redeemError, setRedeemError] = useState<string | null>(null);

  // Performance Evaluator state
  const [collabName, setCollabName] = useState(currentUserName || '');
  const [collabArea, setCollabArea] = useState<SerpatArea>('Histotecnología');
  const [precision, setPrecision] = useState(96);
  const [timely, setTimely] = useState(94);
  const [biosafety, setBiosafety] = useState(98);
  const [teamwork, setTeamwork] = useState(95);
  const [savingMetric, setSavingMetric] = useState(false);
  const [metricFeedback, setMetricFeedback] = useState<string | null>(null);

  // Admin add reward toggle
  const [showNewRewardForm, setShowNewRewardForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<RewardItem['category']>('Salud y Descanso');
  const [newPoints, setNewPoints] = useState(250);
  const [newDesc, setNewDesc] = useState('');
  const [addingReward, setAddingReward] = useState(false);

  const filteredRewards = useMemo(() => {
    if (selectedCategory === 'Todas') return rewards;
    return rewards.filter((r) => r.category === selectedCategory);
  }, [rewards, selectedCategory]);

  const automaticEvaluation = useMemo(() => {
    const weighted =
      precision * 0.35 + timely * 0.25 + biosafety * 0.25 + teamwork * 0.15;
    const computedPoints = Math.round(weighted * 5.2);
    const affordable = [...rewards]
      .filter((r) => r.pointsCost <= computedPoints)
      .sort((a, b) => b.pointsCost - a.pointsCost);
    const recommendedReward =
      affordable[0]?.title || rewards[rewards.length - 1]?.title || 'Reconocimiento Excelencia Diagnóstica';
    return {
      weightedScore: weighted.toFixed(1),
      computedPoints,
      recommendedReward,
    };
  }, [precision, timely, biosafety, teamwork, rewards]);

  async function handleRedeem(reward: RewardItem) {
    setRedeemError(null);
    setRedeemSuccess(null);
    setRedeemingId(reward.id);
    try {
      const name = currentUserName || 'Colaborador SerPAT';
      const email = currentUserEmail || 'colaborador@serpat.com';
      await onRedeemReward(reward, name, email);
      setRedeemSuccess(`Solicitud registrada para "${reward.title}" (${reward.pointsCost} pts).`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'No se pudo procesar el canje.';
      setRedeemError(msg);
      showToast({
        title: 'No se pudo completar el canje',
        message: msg,
        variant: 'error',
      });
    } finally {
      setRedeemingId(null);
    }
  }

  async function handleMetricSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMetricFeedback(null);
    const nameToSave = collabName.trim() || currentUserName || 'Especialista SerPAT';
    setSavingMetric(true);
    try {
      const now = new Date();
      const period = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      await onSaveMetric({
        collaboratorName: nameToSave,
        area: collabArea,
        period,
        diagnosticPrecision: precision,
        timelyDelivery: timely,
        biosafetyCompliance: biosafety,
        teamworkScore: teamwork,
        computedPoints: automaticEvaluation.computedPoints,
        recommendedReward: automaticEvaluation.recommendedReward,
      });
      setMetricFeedback(
        `Evaluación guardada para ${nameToSave}: ${automaticEvaluation.computedPoints} puntos asignados automáticamente.`
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'No se pudo guardar la métrica.';
      setMetricFeedback(msg);
      showToast({
        title: 'No se pudo guardar la métrica',
        message: msg,
        variant: 'error',
      });
    } finally {
      setSavingMetric(false);
    }
  }

  async function handleCreateReward(e: React.FormEvent) {
    e.preventDefault();
    if (newTitle.trim().length < 3 || newDesc.trim().length < 5) return;
    setAddingReward(true);
    try {
      await onAddReward({
        title: newTitle.trim(),
        category: newCategory,
        pointsCost: Number(newPoints) || 200,
        description: newDesc.trim(),
        active: true,
      });
      setNewTitle('');
      setNewDesc('');
      setShowNewRewardForm(false);
    } finally {
      setAddingReward(false);
    }
  }

  return (
    <section id="incentivos" className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section header + Editorial visual */}
        <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs font-semibold text-[#8C6D46]">
                  Incentivos y Reconocimientos · Métricas Automáticas
                </p>
                <h2
                  className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0F2740] tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  Recompensas personalizadas conectadas al desempeño clínico y humano
                </h2>
                <p className="mt-4 text-sm sm:text-base text-[#52677A] leading-relaxed">
                  Cada logro en oportunidad diagnóstica, bioseguridad y compañerismo se traduce automáticamente en puntos canjeables por bienestar físico, formación y tiempo familiar.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      selectedCategory === category
                        ? 'bg-[#0B436E] text-white'
                        : 'bg-[#EEF4F9] text-[#52677A] hover:text-[#0B436E]'
                    }`}
                  >
                    {category}
                  </button>
                ))}
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setShowNewRewardForm((v) => !v)}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold bg-[#FAF6F0] text-[#8C6D46] border border-[#D8C3A5] hover:bg-[#F2E9DB] transition-colors inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Crear incentivo</span>
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative h-56 lg:h-full min-h-[220px] rounded-2xl overflow-hidden bg-[#EEF4F9] border border-[#DCE7F0]">
                {!imgError ? (
                  <img
                    src={RECOGNITION_IMAGE_URL}
                    alt="Colaboradores de SerPAT compartiendo un reconocimiento laboral"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover lg:absolute lg:inset-0"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#FAF6F0] to-[#EEF4F9]">
                    <Award className="w-10 h-10 text-[#0B436E]" />
                    <p className="mt-2 text-sm font-semibold text-[#0B436E]">
                      Cultura de Reconocimiento SerPAT
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {showNewRewardForm && isAdmin && (
            <form
              onSubmit={handleCreateReward}
              className="mt-6 pt-6 border-t border-[#EEF4F9] grid grid-cols-1 sm:grid-cols-4 gap-4 items-end"
            >
              <div>
                <label className="block text-xs font-semibold text-[#0F2740] mb-1">
                  Nombre de recompensa
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ej. Bono Cultural SerPAT"
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#DCE7F0] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F2740] mb-1">
                  Categoría
                </label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as RewardItem['category'])}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#DCE7F0] text-sm"
                >
                  <option value="Salud y Descanso">Salud y Descanso</option>
                  <option value="Formación Clínica">Formación Clínica</option>
                  <option value="Bienestar Familiar">Bienestar Familiar</option>
                  <option value="Reconocimiento">Reconocimiento</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#0F2740] mb-1">
                  Puntos requeridos
                </label>
                <input
                  type="number"
                  min={10}
                  max={50000}
                  value={newPoints}
                  onChange={(e) => setNewPoints(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#DCE7F0] text-sm font-mono tabular-nums"
                />
              </div>
              <div className="sm:col-span-3">
                <label className="block text-xs font-semibold text-[#0F2740] mb-1">
                  Descripción breve
                </label>
                <input
                  type="text"
                  required
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Detalle del beneficio para el colaborador"
                  className="w-full min-h-[44px] px-3 py-2 rounded-xl border border-[#DCE7F0] text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={addingReward}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0B436E] text-white text-xs font-semibold hover:bg-[#1A659E] cursor-pointer"
              >
                {addingReward ? 'Guardando...' : 'Agregar al catálogo'}
              </button>
            </form>
          )}

          {redeemSuccess && (
            <div className="mt-6 p-4 rounded-xl bg-[#EEF4F9] border border-[#DCE7F0] flex items-center gap-2.5 text-sm text-[#0B436E]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{redeemSuccess}</span>
            </div>
          )}
          {redeemError && (
            <div className="mt-6 p-4 rounded-xl bg-[#FDF2F2] border border-[#F5C2C2] text-sm text-[#991B1B]">
              {redeemError}
            </div>
          )}

          {/* Rewards Catalog Grid */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredRewards.map((reward) => (
              <div
                key={reward.id}
                className="rounded-2xl border border-[#DCE7F0] bg-[#F8FAFC] p-5 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[#52677A]">
                    <span className="font-medium text-[#8C6D46]">{reward.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono font-semibold text-[#0B436E] tabular-nums">
                      {reward.pointsCost} pts
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-base font-bold text-[#0F2740]">
                    {reward.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#52677A] leading-relaxed">
                    {reward.description}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={redeemingId === reward.id}
                  onClick={() => handleRedeem(reward)}
                  className="min-h-[44px] w-full px-4 py-2.5 rounded-xl bg-white border border-[#DCE7F0] text-xs font-semibold text-[#0B436E] hover:bg-[#0B436E] hover:text-white transition-colors cursor-pointer"
                >
                  {redeemingId === reward.id
                    ? 'Procesando solicitud...'
                    : 'Solicitar recompensa'}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Automated Performance Evaluator & Recent Metrics */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-8">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EEF4F9]">
              <div>
                <p className="text-xs font-semibold text-[#8C6D46]">
                  Motor de Métricas Automáticas
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-[#0F2740]">
                  Cálculo automático de desempeño y puntos
                </h3>
              </div>
              <SlidersHorizontal className="w-5 h-5 text-[#0B436E] shrink-0" />
            </div>

            <form onSubmit={handleMetricSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#0F2740] mb-1">
                    Colaborador evaluado
                  </label>
                  <input
                    type="text"
                    value={collabName}
                    onChange={(e) => setCollabName(e.target.value)}
                    placeholder="Nombre del especialista"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0F2740] mb-1">
                    Área clínica
                  </label>
                  <select
                    value={collabArea}
                    onChange={(e) => setCollabArea(e.target.value as SerpatArea)}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm"
                  >
                    {SERPAT_AREAS.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                {[
                  {
                    label: 'Precisión diagnóstica y trazabilidad (35%)',
                    value: precision,
                    setter: setPrecision,
                  },
                  {
                    label: 'Oportunidad en tiempos de entrega (25%)',
                    value: timely,
                    setter: setTimely,
                  },
                  {
                    label: 'Cumplimiento de bioseguridad (25%)',
                    value: biosafety,
                    setter: setBiosafety,
                  },
                  {
                    label: 'Compañerismo y soporte de equipo (15%)',
                    value: teamwork,
                    setter: setTeamwork,
                  },
                ].map((slider) => (
                  <div key={slider.label}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-[#52677A] font-medium">{slider.label}</span>
                      <span className="font-mono font-semibold text-[#0B436E] tabular-nums">
                        {slider.value}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={50}
                      max={100}
                      value={slider.value}
                      onChange={(e) => slider.setter(Number(e.target.value))}
                      className="w-full accent-[#0B436E] cursor-pointer"
                    />
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-[#FAF6F0] border border-[#E5D7C3] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-[#8C6D46] font-medium">
                    Resultado automático · Índice {automaticEvaluation.weightedScore}%
                  </p>
                  <p className="mt-1 font-display text-lg font-bold text-[#0B436E] tabular-nums">
                    {automaticEvaluation.computedPoints} puntos de incentivo
                  </p>
                  <p className="mt-0.5 text-xs text-[#52677A]">
                    Recompensa sugerida: {automaticEvaluation.recommendedReward}
                  </p>
                </div>
                <button
                  type="submit"
                  disabled={savingMetric}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0B436E] text-white text-xs font-semibold hover:bg-[#1A659E] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {savingMetric ? 'Guardando...' : 'Registrar evaluación'}
                </button>
              </div>

              {metricFeedback && (
                <p className="text-xs font-medium text-[#0B436E]">{metricFeedback}</p>
              )}
            </form>
          </div>

          {/* Right column: Recent metrics & redemptions */}
          <div className="lg:col-span-6 bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EEF4F9]">
              <div>
                <p className="text-xs font-semibold text-[#8C6D46]">
                  Historial Sincronizado
                </p>
                <h3 className="mt-1 font-display text-xl font-bold text-[#0F2740]">
                  Métricas recientes y solicitudes de canje
                </h3>
              </div>
              {!isSignedIn && (
                <button
                  type="button"
                  onClick={onRequestSignIn}
                  className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#EEF4F9] text-[#0B436E] text-xs font-semibold hover:bg-[#DCE7F0] whitespace-nowrap cursor-pointer"
                >
                  Sincronizar nube
                </button>
              )}
            </div>

            {metrics.length === 0 && redemptions.length === 0 ? (
              <div className="py-10 text-center text-sm text-[#52677A]">
                Registra una evaluación en el panel izquierdo o solicita una recompensa para visualizar los indicadores en tiempo real.
              </div>
            ) : (
              <div className="space-y-4">
                {metrics.slice(0, 4).map((m) => (
                  <div
                    key={m.id}
                    className="py-3 border-b border-[#EEF4F9] last:border-b-0 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#0F2740] truncate">
                        {m.collaboratorName}
                      </p>
                      <p className="text-xs text-[#52677A] truncate">
                        {m.area} · {m.period} · Sugerido: {m.recommendedReward}
                      </p>
                    </div>
                    <span className="font-mono text-sm font-semibold text-[#0B436E] tabular-nums whitespace-nowrap">
                      +{m.computedPoints} pts
                    </span>
                  </div>
                ))}

                {redemptions.slice(0, 4).map((red) => (
                  <div
                    key={red.id}
                    className="py-3 border-b border-[#EEF4F9] last:border-b-0 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-[#0F2740] truncate">
                        Canje: {red.rewardTitle}
                      </p>
                      <p className="text-xs text-[#52677A] truncate">
                        {red.employeeName} · Estado: {red.status}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#8C6D46] tabular-nums whitespace-nowrap">
                      -{red.pointsSpent} pts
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
