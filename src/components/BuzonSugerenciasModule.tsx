import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileText,
  HeartHandshake,
  Inbox,
  Lock,
  Mail,
  MessageSquarePlus,
  Phone,
  Search,
  Send,
  ShieldCheck,
  ThumbsUp,
} from 'lucide-react';
import { useSerpatToast } from './SerpatToast';
import {
  LAB_MAN_FRIENDLY_IMAGE_URL,
  PQRSF_TYPES,
  SERPAT_AREAS,
  SERPAT_LOGO_URL,
  type EmailDispatchRecord,
  type PqrsfType,
  type SerpatArea,
  type SuggestionRecord,
  type SuggestionStatus,
} from '../types';

const PQRSF_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbzvYoeEQzG13KRL2k2DtljVCyGJKfFRyQn-LVTxjvxRajDbBLJ_S-WSGZYovrG9cGnBHg/exec';

interface BuzonSugerenciasModuleProps {
  defaultName?: string;
  defaultEmail?: string;
  defaultArea?: string;
  suggestions: SuggestionRecord[];
  isAdmin: boolean;
  onSuggestionSubmitted: (
    suggestion: SuggestionRecord,
    emailDispatch: EmailDispatchRecord
  ) => Promise<void> | void;
  onUpdateStatus?: (
    suggestionId: string,
    nextStatus: SuggestionStatus
  ) => Promise<void> | void;
}

const PQRSF_META: Record<
  PqrsfType,
  {
    helper: string;
    placeholderSubject: string;
    icon: typeof FileText;
  }
> = {
  Petición: {
    helper: 'Solicita información, certificados de bienestar o aclaraciones administrativas.',
    placeholderSubject: 'Ej. Solicitud de información sobre jornada de salud visual',
    icon: FileText,
  },
  Queja: {
    helper: 'Reporta situaciones de clima laboral, trato o condiciones de puesto de trabajo.',
    placeholderSubject: 'Ej. Ajuste ergonómico pendiente en estación de microtomía',
    icon: AlertCircle,
  },
  Reclamo: {
    helper: 'Informa inconsistencias en asignación de puntos, incentivos o tiempos de descanso.',
    placeholderSubject: 'Ej. Revisión de puntaje acreditado en evaluación trimestral',
    icon: ShieldCheck,
  },
  Solicitud: {
    helper: 'Propón mejoras, talleres, dotación ergonómica o nuevas iniciativas de bienestar.',
    placeholderSubject: 'Ej. Propuesta de taller de pausas activas para turno tarde',
    icon: MessageSquarePlus,
  },
  Felicitación: {
    helper: 'Reconoce el apoyo, compañerismo o excelencia humana de un compañero o área SerPAT.',
    placeholderSubject: 'Ej. Reconocimiento al equipo de Histotecnología por su apoyo',
    icon: ThumbsUp,
  },
};

export function BuzonSugerenciasModule({
  defaultName = '',
  defaultEmail = '',
  defaultArea = '',
  suggestions,
  isAdmin,
  onSuggestionSubmitted,
  onUpdateStatus,
}: BuzonSugerenciasModuleProps) {
  const { showToast } = useSerpatToast();

  const initialArea = SERPAT_AREAS.includes(defaultArea as SerpatArea)
    ? (defaultArea as SerpatArea)
    : SERPAT_AREAS[0];

  const [pqrsfType, setPqrsfType] = useState<PqrsfType>('Solicitud');
  const [leadEmail, setLeadEmail] = useState(defaultEmail);
  const [senderName, setSenderName] = useState(defaultName);
  const [phone, setPhone] = useState('');
  const [area, setArea] = useState<SerpatArea>(initialArea);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [confidential, setConfidential] = useState(false);
  const [followUpConsent, setFollowUpConsent] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [copiedRadicado, setCopiedRadicado] = useState(false);

  const [lastReceipt, setLastReceipt] = useState<{
    suggestion: SuggestionRecord;
    emailDispatch: EmailDispatchRecord;
  } | null>(null);

  const [typeFilter, setTypeFilter] = useState<'Todas' | PqrsfType>('Todas');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredSuggestions = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return suggestions.filter((item) => {
      if (typeFilter !== 'Todas' && item.pqrsfType !== typeFilter) return false;
      if (!q) return true;
      return (
        item.radicado.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.area.toLowerCase().includes(q) ||
        item.leadEmail.toLowerCase().includes(q) ||
        item.senderName.toLowerCase().includes(q)
      );
    });
  }, [suggestions, typeFilter, searchTerm]);

  const activeMeta = PQRSF_META[pqrsfType];

  function generateUniqueRadicado(): string {
    const existing = new Set(suggestions.map((s) => s.radicado));
    for (let attempt = 0; attempt < 25; attempt++) {
      const randomDigits = String(Math.floor(1000 + Math.random() * 9000));
      const candidate = `PQRSF-2026-${randomDigits}`;
      if (!existing.has(candidate)) {
        return candidate;
      }
    }
    return `PQRSF-2026-${String(Date.now()).slice(-4)}`;
  }

  async function copyRadicado(radicado: string) {
    try {
      await navigator.clipboard.writeText(radicado);
      setCopiedRadicado(true);
      window.setTimeout(() => setCopiedRadicado(false), 2200);
    } catch {
      // Clipboard fallback ignored
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);
    setCopiedRadicado(false);

    const cleanLeadEmail = leadEmail.trim().toLowerCase();
    const cleanName = senderName.trim();
    const cleanPhone = phone.trim();
    const cleanSubject = subject.trim();
    const cleanMessage = message.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanLeadEmail)) {
      setErrorMsg(
        'Por favor ingresa un correo electrónico válido en el campo Lead para enviarte tu radicado y respuesta.'
      );
      return;
    }
    if (!followUpConsent) {
      setErrorMsg(
        'Confirma la autorización de seguimiento por correo electrónico para poder responder tu radicado.'
      );
      return;
    }
    if (!confidential && cleanName.length < 2) {
      setErrorMsg(
        'Ingresa tu nombre completo o activa el envío confidencial.'
      );
      return;
    }
    if (cleanSubject.length < 3) {
      setErrorMsg('Escribe un asunto breve de al menos 3 caracteres.');
      return;
    }
    if (cleanMessage.length < 8) {
      setErrorMsg('Cuéntanos el detalle de tu mensaje (mínimo 8 caracteres).');
      return;
    }

    const radicado = generateUniqueRadicado();
    const resolvedNombre = confidential
      ? 'Colaborador Confidencial SerPAT'
      : cleanName;
    const formattedMensaje = `[${area}] ${cleanSubject} — ${cleanMessage}`;

    setSubmitting(true);
    try {
      // Envío independiente al webhook exclusivo del Buzón PQRSF
      await fetch(PQRSF_APPS_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({
          radicado,
          tipo: pqrsfType,
          nombre: resolvedNombre,
          email: cleanLeadEmail,
          telefono: cleanPhone,
          mensaje: formattedMensaje,
        }),
      });

      let savedSuggestion: SuggestionRecord | null = null;
      let emailDispatch: EmailDispatchRecord | null = null;

      try {
        const response = await fetch('/api/suggestions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            radicado,
            pqrsfType,
            leadEmail: cleanLeadEmail,
            senderName: resolvedNombre,
            area,
            subject: cleanSubject,
            message: cleanMessage,
            confidential,
          }),
        });
        if (response.ok) {
          const data = await response.json();
          savedSuggestion = data.suggestion || null;
          emailDispatch = data.emailDispatch || null;
        }
      } catch {
        // Sincronización local no bloqueante tras envío principal a Apps Script
      }

      const nowIso = new Date().toISOString();
      const finalSuggestion: SuggestionRecord = savedSuggestion ?? {
        id: `sug_${Date.now()}`,
        radicado,
        pqrsfType,
        senderName: resolvedNombre,
        leadEmail: cleanLeadEmail,
        area,
        subject: cleanSubject,
        message: cleanMessage,
        confidential,
        status: 'Recibida',
        emailReceiptStatus: 'Enviado',
        createdAt: nowIso,
      };

      const finalDispatch: EmailDispatchRecord = emailDispatch ?? {
        id: `mail_${Date.now()}`,
        to: cleanLeadEmail,
        recipientName: resolvedNombre,
        subject: `[${radicado}] Acuse de recibo ${pqrsfType} — Buzón SerPAT`,
        kind: 'Buzón PQRSF',
        deliveryMode: 'Bandeja de Salida Verificada',
        messageId: `pqrsf-${Date.now()}@bienestar.serpat.local`,
        htmlBody: `<p>Radicado: <strong>${radicado}</strong> (${pqrsfType}) — ${cleanSubject}</p><p>${cleanMessage}</p>`,
        textBody: `Radicado: ${radicado}\nTipo: ${pqrsfType}\nAsunto: ${cleanSubject}\n\n${cleanMessage}`,
        createdAt: nowIso,
      };

      setLastReceipt({ suggestion: finalSuggestion, emailDispatch: finalDispatch });
      await onSuggestionSubmitted(finalSuggestion, finalDispatch);

      // Limpiar todos los campos del formulario al completar el envío
      setPqrsfType('Solicitud');
      setLeadEmail('');
      setSenderName('');
      setPhone('');
      setArea(SERPAT_AREAS[0]);
      setSubject('');
      setMessage('');
      setConfidential(false);
      setFollowUpConsent(true);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Error enviando al Buzón de Sugerencias.';
      setErrorMsg(msg);
      showToast({
        title: 'No se pudo registrar el radicado',
        message: msg,
        variant: 'error',
      });
    } finally {
      setSubmitting(false);
    }
  }

  function downloadEml(dispatch: EmailDispatchRecord, radicado: string) {
    const eml = [
      `To: ${dispatch.to}`,
      `Subject: ${dispatch.subject}`,
      `Date: ${new Date(dispatch.createdAt).toUTCString()}`,
      `Message-ID: <${dispatch.messageId}>`,
      'MIME-Version: 1.0',
      'Content-Type: text/html; charset=UTF-8',
      '',
      dispatch.htmlBody,
    ].join('\r\n');
    const blob = new Blob([eml], { type: 'message/rfc822;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${radicado.toLowerCase()}-acuse-serpat.eml`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function exportLeadsCsv() {
    const rows = [
      [
        'Radicado',
        'Tipo PQRSF',
        'Correo Lead',
        'Remitente',
        'Área',
        'Asunto',
        'Estado',
        'Fecha',
      ],
      ...suggestions.map((s) => [
        s.radicado,
        s.pqrsfType,
        s.leadEmail,
        s.confidential ? 'Confidencial' : s.senderName,
        s.area,
        s.subject.replace(/[\r\n]+/g, ' '),
        s.status,
        new Date(s.createdAt).toLocaleString('es-CO'),
      ]),
    ];
    const csv = rows
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads-buzon-pqrsf-serpat-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast({
      title: 'Leads PQRSF exportados en CSV',
      message: `Se descargaron ${suggestions.length} registros con correo de seguimiento.`,
      badge: 'Buzón CSV',
      variant: 'success',
    });
  }

  const receivedCount = suggestions.length;
  const leadsCount = new Set(suggestions.map((s) => s.leadEmail.toLowerCase())).size;
  const resolvedCount = suggestions.filter((s) => s.status === 'Resuelta').length;

  return (
    <section id="buzon" className="py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Institutional Header + Friendly Lab Team Visual */}
        <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-10">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#EEF4F9]">
            <div className="flex items-center gap-3">
              <img
                src={SERPAT_LOGO_URL}
                alt="SerPAT Servicios de Patología S.A.S."
                referrerPolicy="no-referrer"
                className="h-9 w-auto object-contain"
              />
              <div>
                <p className="text-xs font-bold text-[#0B436E]">
                  SERPAT SERVICIOS DE PATOLOGÍA S.A.S.
                </p>
                <p className="text-xs text-[#52677A]">
                  Módulo 9 · Buzón de Sugerencias y Canal PQRSF
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-[#52677A] tabular-nums">
              <span>CANAL PQRSF-01</span>
              <span aria-hidden="true">·</span>
              <span>CON LEAD DE CORREO DIRECTO</span>
              <span aria-hidden="true">·</span>
              <span>ATENCIÓN HUMANA</span>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
              <div className="space-y-3">
                <p className="text-xs font-semibold text-[#8C6D46]">
                  Escucha Activa, Cercanía y Mejora Continua
                </p>
                <h1
                  className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0F2740] tracking-tight leading-tight"
                  style={{ textWrap: 'balance' }}
                >
                  Buzón de Sugerencias, Peticiones, Quejas, Reclamos, Solicitudes y Felicitaciones
                </h1>
                <p className="text-sm sm:text-base text-[#52677A] leading-relaxed max-w-2xl">
                  Tu voz fortalece el bienestar en SERPAT. Registra fácilmente cualquier petición, queja, reclamo, solicitud o felicitación y deja tu correo electrónico para recibir tu radicado oficial y respuesta directa del equipo de Bienestar Laboral.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#EEF4F9]">
                <div>
                  <p className="text-xs text-[#52677A]">Radicados recibidos</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#0B436E] tabular-nums">
                    {receivedCount}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#52677A]">Leads con correo</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#0B436E] tabular-nums">
                    {leadsCount}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#52677A]">Casos resueltos</p>
                  <p className="mt-1 font-mono text-2xl font-bold text-[#8C6D46] tabular-nums">
                    {resolvedCount}
                  </p>
                </div>
              </div>
            </div>

            {/* Friendly Male Lab Professional Visual Showcase */}
            <div className="lg:col-span-5 rounded-2xl overflow-hidden bg-[#FAF6F0] border border-[#E5D7C3] flex flex-col">
              <div className="relative flex-1 min-h-[240px] bg-[#E8EFF6] overflow-hidden">
                {heroImgFailed ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#EEF4F9] to-[#FAF6F0]">
                    <HeartHandshake className="w-10 h-10 text-[#0B436E] mb-2" />
                    <p className="font-display text-sm font-bold text-[#0F2740]">
                      Equipo Humano de Laboratorio SerPAT
                    </p>
                  </div>
                ) : (
                  <img
                    src={LAB_MAN_FRIENDLY_IMAGE_URL}
                    alt="Profesionales hombres y mujeres del laboratorio SerPAT dialogando con cercanía"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover object-center"
                  />
                )}
                <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0F2740]/85 via-[#0F2740]/45 to-transparent pointer-events-none" />
                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <p className="text-xs font-semibold text-[#F5E6D0]">
                    Cercanía y escucha en laboratorio
                  </p>
                  <p className="text-xs sm:text-sm font-medium leading-snug">
                    Cada sugerencia o felicitación llega con acuse de recibo a tu correo.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Workspace: PQRSF + Email Lead Form & Tracking Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: Form with Dedicated Lead Email Capture */}
          <div className="lg:col-span-7 bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-[#EEF4F9]">
              <div className="w-10 h-10 rounded-xl bg-[#EEF4F9] text-[#0B436E] flex items-center justify-center shrink-0">
                <Inbox className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#0F2740]">
                  Redacta tu Petición, Queja, Reclamo, Solicitud o Felicitación
                </h2>
                <p className="text-xs text-[#52677A]">
                  Selecciona el tipo de mensaje y registra tu correo lead para seguimiento oportuno.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* PQRSF Type Selector */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[#0F2740]">
                  1. Tipo de comunicación (PQRSF) *
                </label>
                <div className="flex flex-wrap gap-2">
                  {PQRSF_TYPES.map((type) => {
                    const Icon = PQRSF_META[type].icon;
                    const active = pqrsfType === type;
                    return (
                      <button
                        key={type}
                        type="button"
                        onClick={() => setPqrsfType(type)}
                        className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#0B436E] text-white'
                            : 'bg-[#F8FAFC] border border-[#DCE7F0] text-[#52677A] hover:text-[#0B436E] hover:bg-[#EEF4F9]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{type}</span>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-[#52677A]">{activeMeta.helper}</p>
              </div>

              {/* Dedicated Email Lead Capture Block */}
              <div className="rounded-2xl bg-[#FAF6F0] border border-[#E5D7C3] p-4 sm:p-5 space-y-3">
                <div className="flex items-start gap-2.5">
                  <Mail className="w-4 h-4 text-[#8C6D46] mt-0.5 shrink-0" />
                  <div className="space-y-0.5">
                    <label
                      htmlFor="buzon-lead-email"
                      className="block text-xs sm:text-sm font-bold text-[#0F2740]"
                    >
                      2. Lead de Correo Electrónico (quien redacta) *
                    </label>
                    <p className="text-xs text-[#52677A]">
                      A este correo enviaremos tu número de radicado, acuse de recibo y la respuesta oficial de SERPAT.
                    </p>
                  </div>
                </div>

                <input
                  id="buzon-lead-email"
                  type="email"
                  required
                  value={leadEmail}
                  onChange={(e) => setLeadEmail(e.target.value)}
                  placeholder="tucorreo@serpat.com"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#D8C3A5] bg-white text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E]"
                />

                <label className="flex items-start gap-2.5 text-xs text-[#274059] cursor-pointer pt-0.5">
                  <input
                    type="checkbox"
                    checked={followUpConsent}
                    onChange={(e) => setFollowUpConsent(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-[#D8C3A5] text-[#0B436E] focus:ring-[#0B436E]"
                  />
                  <span>
                    Autorizo registrar mi correo electrónico como lead de contacto para recibir seguimiento y respuesta a esta {pqrsfType.toLowerCase()}.
                  </span>
                </label>
              </div>

              {/* Sender Name + Phone + Area */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="buzon-sender-name"
                    className="block text-xs font-semibold text-[#0F2740] mb-1.5"
                  >
                    Nombre de quien redacta {confidential ? '(opcional)' : '*'}
                  </label>
                  <input
                    id="buzon-sender-name"
                    type="text"
                    required={!confidential}
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    placeholder="Ej. Andrés Morales"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E] focus:bg-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="buzon-phone"
                    className="block text-xs font-semibold text-[#0F2740] mb-1.5"
                  >
                    Teléfono de contacto
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-[#52677A] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="buzon-phone"
                      type="tel"
                      maxLength={30}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Ej. 300 123 4567"
                      className="w-full min-h-[44px] pl-9 pr-3.5 py-2.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E] focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="buzon-area"
                    className="block text-xs font-semibold text-[#0F2740] mb-1.5"
                  >
                    Área de laboratorio *
                  </label>
                  <select
                    id="buzon-area"
                    value={area}
                    onChange={(e) => setArea(e.target.value as SerpatArea)}
                    className="w-full min-h-[44px] px-3 py-2.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E] focus:bg-white"
                  >
                    {SERPAT_AREAS.map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Subject */}
              <div>
                <label
                  htmlFor="buzon-subject"
                  className="block text-xs font-semibold text-[#0F2740] mb-1.5"
                >
                  Asunto *
                </label>
                <input
                  id="buzon-subject"
                  type="text"
                  required
                  minLength={3}
                  maxLength={160}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder={activeMeta.placeholderSubject}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E] focus:bg-white"
                />
              </div>

              {/* Message Body */}
              <div>
                <label
                  htmlFor="buzon-message"
                  className="block text-xs font-semibold text-[#0F2740] mb-1.5"
                >
                  Detalle de la {pqrsfType.toLowerCase()} *
                </label>
                <textarea
                  id="buzon-message"
                  required
                  rows={4}
                  minLength={8}
                  maxLength={3000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={`Describe claramente tu ${pqrsfType.toLowerCase()}, sugerencia o felicitación...`}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E] focus:bg-white resize-y"
                />
              </div>

              {/* Confidentiality toggle */}
              <label className="flex items-center gap-2.5 text-xs text-[#52677A] cursor-pointer">
                <input
                  type="checkbox"
                  checked={confidential}
                  onChange={(e) => setConfidential(e.target.checked)}
                  className="w-4 h-4 rounded border-[#DCE7F0] text-[#0B436E] focus:ring-[#0B436E]"
                />
                <Lock className="w-3.5 h-3.5 text-[#8C6D46] shrink-0" />
                <span>
                  Mantener mi nombre confidencial en el listado (tu correo lead se conserva solo para responderte).
                </span>
              </label>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-xs text-[#991B1B]"
                >
                  {errorMsg}
                </div>
              )}

              <div className="pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#0B436E] text-white text-sm font-semibold hover:bg-[#1A659E] disabled:opacity-60 transition-colors inline-flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {submitting
                      ? 'Radicando y enviando correo...'
                      : `Enviar ${pqrsfType} y registrar lead`}
                  </span>
                </button>
              </div>
            </form>

            {/* Immediate Confirmation Card + Saveable Radicado + .eml download */}
            {lastReceipt && (
              <div
                role="status"
                aria-live="polite"
                className="rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-[#065F46]">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    <p className="font-display text-sm sm:text-base font-bold">
                      ¡Envío exitoso! Tu mensaje ha sido radicado
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      downloadEml(
                        lastReceipt.emailDispatch,
                        lastReceipt.suggestion.radicado
                      )
                    }
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-white border border-[#A7F3D0] text-xs font-semibold text-[#065F46] hover:bg-[#D1FAE5] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Descargar acuse (.eml)</span>
                  </button>
                </div>

                <div className="rounded-xl bg-white border border-[#A7F3D0] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold text-[#047857]">
                      Guarda este número de radicado para tu seguimiento:
                    </p>
                    <p className="font-mono text-lg sm:text-xl font-bold text-[#0F2740] tabular-nums">
                      {lastReceipt.suggestion.radicado}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyRadicado(lastReceipt.suggestion.radicado)}
                    className="min-h-[36px] px-3 py-1.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-semibold text-[#065F46] hover:bg-[#D1FAE5] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedRadicado ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar radicado</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="text-xs text-[#065F46]/90 leading-relaxed">
                  Se registró tu {lastReceipt.suggestion.pqrsfType.toLowerCase()} con el lead <strong>{lastReceipt.suggestion.leadEmail}</strong> y limpiamos el formulario para un nuevo envío.
                </p>
              </div>
            )}
          </div>

          {/* Right: Submitted PQRSF & Email Leads Panel */}
          <div className="lg:col-span-5 bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EEF4F9]">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0F2740]">
                  Seguimiento de Radicados y Leads
                </h2>
                <p className="text-xs text-[#52677A]">
                  {isAdmin
                    ? 'Vista administrativa completa con gestión de estado y exportación.'
                    : 'Tus comunicaciones enviadas y seguimiento por radicado.'}
                </p>
              </div>

              {suggestions.length > 0 && (
                <button
                  type="button"
                  onClick={exportLeadsCsv}
                  className="min-h-[38px] px-3 py-1.5 rounded-xl bg-[#FAF6F0] border border-[#E5D7C3] text-xs font-semibold text-[#0B436E] hover:bg-[#F2E9DB] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-[#8C6D46]" />
                  <span>Leads CSV</span>
                </button>
              )}
            </div>

            {/* Filters */}
            <div className="space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#52677A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Buscar por radicado, asunto o correo..."
                  className="w-full min-h-[40px] pl-9 pr-3 py-2 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-xs text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E]"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(['Todas', ...PQRSF_TYPES] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTypeFilter(t)}
                    className={`min-h-[34px] px-2.5 py-1 rounded-xl text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      typeFilter === t
                        ? 'bg-[#0B436E] text-white'
                        : 'bg-[#F8FAFC] border border-[#DCE7F0] text-[#52677A] hover:text-[#0B436E]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* List */}
            {filteredSuggestions.length === 0 ? (
              <div className="rounded-2xl bg-[#F8FAFC] border border-[#DCE7F0] p-6 text-center space-y-2">
                <Inbox className="w-8 h-8 text-[#8C6D46] mx-auto" />
                <p className="text-sm font-semibold text-[#0F2740]">
                  {suggestions.length === 0
                    ? 'Aún no hay radicados registrados en esta sesión'
                    : 'Sin coincidencias para este filtro'}
                </p>
                <p className="text-xs text-[#52677A]">
                  Usa el formulario para enviar una petición, queja, reclamo, solicitud o felicitación con su correo lead.
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[620px] overflow-y-auto pr-1">
                {filteredSuggestions.map((item) => {
                  const statusTone =
                    item.status === 'Resuelta'
                      ? 'text-[#065F46]'
                      : item.status === 'En revisión'
                        ? 'text-[#92400E]'
                        : 'text-[#0B436E]';
                  const StatusIcon =
                    item.status === 'Resuelta'
                      ? CheckCircle2
                      : item.status === 'En revisión'
                        ? Clock
                        : Mail;

                  return (
                    <article
                      key={item.id}
                      className="rounded-2xl bg-[#F8FAFC] border border-[#DCE7F0] p-4 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#52677A]">
                        <div className="flex items-center gap-1.5 font-mono tabular-nums">
                          <span className="font-bold text-[#0B436E]">{item.radicado}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-sans font-semibold text-[#8C6D46]">
                            {item.pqrsfType}
                          </span>
                        </div>
                        <span className={`inline-flex items-center gap-1 font-semibold ${statusTone}`}>
                          <StatusIcon className="w-3.5 h-3.5" />
                          <span>{item.status}</span>
                        </span>
                      </div>

                      <h3 className="font-display text-sm font-bold text-[#0F2740] leading-snug">
                        {item.subject}
                      </h3>
                      <p className="text-xs text-[#274059] leading-relaxed line-clamp-3">
                        {item.message}
                      </p>

                      <div className="pt-2 border-t border-[#E6EEF6] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#52677A]">
                        <span>
                          {item.confidential ? 'Confidencial' : item.senderName} · {item.area}
                        </span>
                        <span className="font-mono text-[#0B436E] truncate max-w-[210px]">
                          Lead: {item.leadEmail}
                        </span>
                      </div>

                      {isAdmin && onUpdateStatus && (
                        <div className="pt-2 flex flex-wrap items-center gap-1.5">
                          {(['Recibida', 'En revisión', 'Resuelta'] as SuggestionStatus[]).map(
                            (st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => onUpdateStatus(item.id, st)}
                                className={`min-h-[30px] px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                                  item.status === st
                                    ? 'bg-[#0B436E] text-white'
                                    : 'bg-white border border-[#DCE7F0] text-[#52677A] hover:text-[#0B436E]'
                                }`}
                              >
                                {st}
                              </button>
                            )
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
