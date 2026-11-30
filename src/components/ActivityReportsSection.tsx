import React, { useMemo, useState } from 'react';
import { Download, Mail, Send } from 'lucide-react';
import { ManualCharacterCanvas } from './ManualCharacterCanvas';
import { GoogleFormsPanel } from './GoogleFormsPanel';
import { useSerpatToast } from './SerpatToast';
import {
  SERPAT_AREAS,
  type ActivityLogRecord,
  type EmailDispatchRecord,
  type RegistrationRecord,
} from '../types';

interface ActivityReportsSectionProps {
  registrations: RegistrationRecord[];
  activities: ActivityLogRecord[];
  emailOutbox: EmailDispatchRecord[];
  areaCountsFromServer: Record<string, number>;
  defaultReportEmail?: string;
  onEmailReportDispatched: (dispatch: EmailDispatchRecord) => void;
}

export function ActivityReportsSection({
  registrations,
  activities,
  emailOutbox,
  areaCountsFromServer,
  defaultReportEmail = '',
  onEmailReportDispatched,
}: ActivityReportsSectionProps) {
  const { showToast } = useSerpatToast();
  const [reportEmail, setReportEmail] = useState(defaultReportEmail);
  const [sendingReport, setSendingReport] = useState(false);
  const [reportMsg, setReportMsg] = useState<string | null>(null);
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);

  const areaStats = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const area of SERPAT_AREAS) {
      counts[area] = areaCountsFromServer[area] || 0;
    }
    for (const reg of registrations) {
      counts[reg.area] = Math.max(counts[reg.area] || 0, 0);
    }
    if (registrations.length > 0) {
      // Merge unique client registrations if not already counted
      const localByArea: Record<string, number> = {};
      for (const reg of registrations) {
        localByArea[reg.area] = (localByArea[reg.area] || 0) + 1;
      }
      for (const area of SERPAT_AREAS) {
        counts[area] = Math.max(counts[area], localByArea[area] || 0);
      }
    }
    const maxVal = Math.max(1, ...Object.values(counts));
    return SERPAT_AREAS.map((area) => ({
      area,
      count: counts[area] || 0,
      pct: Math.round(((counts[area] || 0) / maxVal) * 100),
    }));
  }, [areaCountsFromServer, registrations]);

  function exportCsv() {
    const rows = [
      ['Fecha', 'Colaborador', 'Área', 'Actividad', 'Detalle'],
      ...activities.map((a) => [
        new Date(a.createdAt).toLocaleString('es-CO'),
        a.actorName,
        a.actorArea,
        a.actionType,
        a.detail.replace(/[\r\n]+/g, ' '),
      ]),
    ];
    const csv = rows
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte-actividad-serpat-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast({
      title: 'Bitácora CSV descargada',
      message: `Se exportaron ${activities.length} registros de actividad SerPAT.`,
      badge: 'Reportes',
      variant: 'success',
    });
  }

  async function handleSendAutoReport(e: React.FormEvent) {
    e.preventDefault();
    setReportMsg(null);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(reportEmail.trim())) {
      setReportMsg('Ingresa un correo válido para enviar el reporte automático.');
      return;
    }

    setSendingReport(true);
    try {
      const summaryLines = [
        `Consolidado automático SerPAT Bienestar:`,
        `- Eventos de actividad registrados: ${activities.length}`,
        `- Correos emitidos: ${emailOutbox.length}`,
        '',
        'Distribución por área de patología:',
        ...areaStats.map((s) => `• ${s.area}: ${s.count} registros`),
      ].join('\n');

      const response = await fetch('/api/reports/activity-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: reportEmail.trim(),
          name: 'Dirección de Bienestar SerPAT',
          metricsSummary: summaryLines,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'No se pudo enviar el reporte.');
      }
      onEmailReportDispatched(data.emailDispatch);
      setReportMsg(`Reporte automático enviado a ${reportEmail.trim()}.`);
      showToast({
        title: 'Reporte enviado exitosamente',
        message: `Consolidado de bienestar enviado a ${reportEmail.trim()}.`,
        badge: 'Reportes',
        variant: 'success',
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Error enviando reporte.';
      setReportMsg(msg);
      showToast({
        title: 'Error al enviar reporte',
        message: msg,
        variant: 'error',
      });
    } finally {
      setSendingReport(false);
    }
  }

  const selectedEmail = emailOutbox.find((e) => e.id === selectedEmailId) || emailOutbox[0] || null;

  return (
    <section id="reportes" className="py-10 sm:py-14 pb-24 md:pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-[#EEF4F9]">
            <div>
              <p className="text-xs font-semibold text-[#8C6D46]">
                Base de Datos y Reportes Automáticos
              </p>
              <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0F2740]">
                Actividad de usuarios y bandeja de correos emitidos
              </h2>
              <p className="mt-2 text-sm text-[#52677A] max-w-2xl">
                Cada registro, consulta con Patty, producto generado y canje alimenta automáticamente el consolidado institucional.
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <div className="hidden sm:flex bg-[#EEF4F9] border border-[#DCE7F0] rounded-2xl px-3 pt-2">
                <ManualCharacterCanvas
                  artworkId="investigadora"
                  alt="Especialista SerPAT revisando indicadores y reportes automáticos"
                  className="h-28 w-auto"
                />
              </div>
              <button
                type="button"
                onClick={exportCsv}
                disabled={activities.length === 0}
                className="min-h-[44px] px-4 py-2.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-xs font-semibold text-[#0B436E] hover:bg-[#EEF4F9] disabled:opacity-50 inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Descargar CSV</span>
              </button>
            </div>
          </div>

          {/* Participation by Pathology Area + Auto Email Dispatch */}
          <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 space-y-4">
              <h3 className="font-display text-base font-bold text-[#0F2740]">
                Registros por área de patología
              </h3>
              <div className="space-y-3">
                {areaStats.map((item) => (
                  <div key={item.area} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#0F2740]">{item.area}</span>
                      <span className="font-mono font-semibold text-[#0B436E] tabular-nums">
                        {item.count}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#EEF4F9] overflow-hidden">
                      <div
                        className="h-full bg-[#0B436E] rounded-full transition-all duration-200"
                        style={{ width: `${item.count === 0 ? 4 : item.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6 bg-[#FAF6F0] border border-[#E5D7C3] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#8C6D46]">
                  Envío Programado / Bajo Demanda
                </p>
                <h3 className="mt-1 font-display text-lg font-bold text-[#0F2740]">
                  Enviar reporte automático al correo
                </h3>
                <p className="mt-2 text-sm text-[#52677A] leading-relaxed">
                  Genera un boletín consolidado con la actividad reciente de usuarios, registros por área y correos emitidos.
                </p>
              </div>

              <form onSubmit={handleSendAutoReport} className="space-y-3">
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="email"
                    required
                    value={reportEmail}
                    onChange={(e) => setReportEmail(e.target.value)}
                    placeholder="coordinacion@serpat.com"
                    className="flex-1 min-h-[44px] px-3.5 py-2 rounded-xl border border-[#E5D7C3] bg-white text-sm"
                  />
                  <button
                    type="submit"
                    disabled={sendingReport}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0B436E] text-white text-xs font-semibold hover:bg-[#1A659E] disabled:opacity-50 inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{sendingReport ? 'Enviando...' : 'Enviar reporte'}</span>
                  </button>
                </div>
                {reportMsg && (
                  <p className="text-xs font-medium text-[#0B436E]">{reportMsg}</p>
                )}
              </form>
            </div>
          </div>

          {/* Activity Timeline Table */}
          <div className="mt-10 pt-8 border-t border-[#EEF4F9]">
            <h3 className="font-display text-base font-bold text-[#0F2740] mb-4">
              Bitácora de actividad reciente
            </h3>
            {activities.length === 0 ? (
              <p className="text-sm text-[#52677A] py-6">
                Las acciones de registro, consultas con Patty y canjes aparecerán aquí automáticamente.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#DCE7F0] text-xs text-[#52677A]">
                      <th className="py-3 pr-4 font-semibold">Fecha</th>
                      <th className="py-3 pr-4 font-semibold">Colaborador / Área</th>
                      <th className="py-3 pr-4 font-semibold">Tipo</th>
                      <th className="py-3 font-semibold">Detalle</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activities.slice(0, 12).map((act) => (
                      <tr
                        key={act.id}
                        className="border-b border-[#EEF4F9] last:border-b-0"
                      >
                        <td className="py-3 pr-4 font-mono text-xs text-[#52677A] tabular-nums whitespace-nowrap">
                          {new Date(act.createdAt).toLocaleTimeString('es-CO', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="py-3 pr-4 text-[#0F2740]">
                          <span className="font-semibold">{act.actorName}</span>
                          <span className="text-xs text-[#52677A] block">
                            {act.actorArea}
                          </span>
                        </td>
                        <td className="py-3 pr-4 text-xs font-semibold text-[#0B436E] whitespace-nowrap">
                          {act.actionType}
                        </td>
                        <td className="py-3 text-[#52677A]">{act.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Dispatched Emails Inspection Panel */}
          {emailOutbox.length > 0 && (
            <div className="mt-10 pt-8 border-t border-[#EEF4F9]">
              <div className="flex items-center gap-2 mb-4">
                <Mail className="w-4 h-4 text-[#8C6D46]" />
                <h3 className="font-display text-base font-bold text-[#0F2740]">
                  Registro de correos enviados en esta sesión
                </h3>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-5 space-y-2">
                  {emailOutbox.slice(0, 6).map((mail) => (
                    <button
                      key={mail.id}
                      type="button"
                      onClick={() => setSelectedEmailId(mail.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                        selectedEmail?.id === mail.id
                          ? 'bg-[#EEF4F9] border-[#0B436E]'
                          : 'bg-[#F8FAFC] border-[#DCE7F0] hover:bg-white'
                      }`}
                    >
                      <p className="text-xs font-semibold text-[#8C6D46]">
                        {mail.kind} · {mail.deliveryMode}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#0F2740] truncate">
                        {mail.subject}
                      </p>
                      <p className="mt-0.5 text-xs text-[#52677A] truncate">
                        Para: {mail.to}
                      </p>
                    </button>
                  ))}
                </div>

                {selectedEmail && (
                  <div className="lg:col-span-7 rounded-2xl border border-[#DCE7F0] bg-[#F8FAFC] p-5">
                    <p className="text-xs text-[#52677A]">
                      Para: <strong className="text-[#0F2740]">{selectedEmail.to}</strong> · ID:{' '}
                      <span className="font-mono">{selectedEmail.messageId.slice(0, 26)}</span>
                    </p>
                    <h4 className="mt-1 font-display text-sm font-bold text-[#0B436E]">
                      {selectedEmail.subject}
                    </h4>
                    <pre className="mt-3 whitespace-pre-wrap font-sans text-xs sm:text-sm text-[#274059] leading-relaxed">
                      {selectedEmail.textBody}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <GoogleFormsPanel />
      </div>
    </section>
  );
}
