import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Download, Mail, Sparkles } from 'lucide-react';
import { CharacterAnimator } from './CharacterAnimator';
import { DirectRegistrationModule } from './DirectRegistrationModule';
import {
  SERPAT_AREAS,
  SERPAT_CARGOS,
  type EmailDispatchRecord,
  type RegisteredWorkerInfo,
  type RegistrationRecord,
  type SerpatArea,
} from '../types';

interface RegistrationLandingProps {
  defaultName?: string;
  defaultEmail?: string;
  onRegistered: (
    registration: RegistrationRecord,
    emailDispatch: EmailDispatchRecord
  ) => Promise<void>;
  onWorkerRegistered?: (worker: RegisteredWorkerInfo) => void;
  onDirectRegistrationSaved?: (registration: RegistrationRecord) => Promise<void> | void;
}

const WELLNESS_FOCUSES = [
  'Ergonomía en microscopía y microtomía',
  'Equilibrio vida laboral y familiar',
  'Reconocimiento e incentivos por desempeño',
  'Salud emocional y pausas activas clínicas',
  'Formación continua en patología',
];

function getLocalTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function RegistrationLanding({
  defaultName = '',
  defaultEmail = '',
  onRegistered,
  onWorkerRegistered,
  onDirectRegistrationSaved,
}: RegistrationLandingProps) {
  const todayIso = getLocalTodayIso();
  const [fullName, setFullName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [area, setArea] = useState<SerpatArea>('Patología Quirúrgica');
  const [roleTitle, setRoleTitle] = useState('');
  const [customRole, setCustomRole] = useState('');
  const [phone, setPhone] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [entryDate, setEntryDate] = useState(todayIso);
  const [wellnessFocus, setWellnessFocus] = useState(WELLNESS_FOCUSES[0]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    registration: RegistrationRecord;
    emailDispatch: EmailDispatchRecord;
  } | null>(null);
  const [internalFormKey, setInternalFormKey] = useState(0);
  const [directModuleKey, setDirectModuleKey] = useState(0);
  const [showEmailPreview, setShowEmailPreview] = useState(true);
  const [showDirectForm, setShowDirectForm] = useState(false);

  function resetInternalForm() {
    const freshToday = getLocalTodayIso();
    setFullName('');
    setEmail('');
    setArea('Patología Quirúrgica');
    setRoleTitle('');
    setCustomRole('');
    setPhone('');
    setBirthDate('');
    setEntryDate(freshToday);
    setWellnessFocus(WELLNESS_FOCUSES[0]);
    setErrorMsg(null);
    setInternalFormKey((prev) => prev + 1);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    const resolvedRole =
      roleTitle === 'Otro' ? customRole.trim() : roleTitle.trim();

    if (fullName.trim().length < 2) {
      setErrorMsg('Por favor ingresa tu nombre completo.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setErrorMsg('Por favor ingresa un correo electrónico válido.');
      return;
    }
    if (!roleTitle) {
      setErrorMsg('Selecciona tu cargo dentro de SerPAT.');
      return;
    }
    if (roleTitle === 'Otro' && customRole.trim().length < 2) {
      setErrorMsg('Indica cuál otro cargo desempeñas dentro de SerPAT.');
      return;
    }
    if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(birthDate)) {
      setErrorMsg('Por favor ingresa tu fecha de nacimiento.');
      return;
    }

    const cleanEntryDate = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(entryDate)
      ? entryDate
      : todayIso;

    setSubmitting(true);
    try {
      const response = await fetch('/api/registrations/public', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          area,
          roleTitle: resolvedRole,
          phone: phone.trim(),
          birthDate,
          entryDate: cleanEntryDate,
          wellnessFocus,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'No se pudo completar el registro.');
      }

      const reg: RegistrationRecord = {
        ...data.registration,
        phone: phone.trim(),
        birthDate,
        entryDate: cleanEntryDate,
      };
      const dispatch: EmailDispatchRecord = data.emailDispatch;

      await onRegistered(reg, dispatch);
      setConfirmation({ registration: reg, emailDispatch: dispatch });
      setShowEmailPreview(true);
      // Refrescar el módulo de registro inmediatamente después de emitir el correo de confirmación
      resetInternalForm();
      setDirectModuleKey((prev) => prev + 1);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Ocurrió un error al registrar.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  function downloadEml(dispatch: EmailDispatchRecord) {
    const eml = [
      `To: ${dispatch.to}`,
      `Subject: ${dispatch.subject}`,
      `MIME-Version: 1.0`,
      `Content-Type: text/plain; charset=UTF-8`,
      '',
      dispatch.textBody,
    ].join('\r\n');
    const blob = new Blob([eml], { type: 'message/rfc822;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `agradecimiento-serpat-${dispatch.recipientName.toLowerCase().replace(/\s+/g, '-')}.eml`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section id="registro" className="py-10 sm:py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Intro card aligned with the centered registration flow */}
        <div className="w-full max-w-[800px] mx-auto bg-[#FAF6F0] border border-[#E5D7C3] rounded-3xl p-6 sm:p-8">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-8">
              <p className="text-xs font-semibold text-[#8C6D46] pb-3 mb-3 border-b border-[#E5D7C3]">
                Landing de Registro · Base de Datos SerPAT
              </p>
              <h2
                className="font-display text-2xl sm:text-3xl font-bold text-[#0F2740] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Únete al programa de bienestar y recibe tu correo de bienvenida
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#52677A] leading-relaxed">
                Completa el formulario oficial de inscripción para vincularte al programa institucional de{' '}
                <strong className="text-[#0B436E]">SERPAT SERVICIOS DE PATOLOGÍA</strong>, acceder a incentivos por desempeño y recibir seguimiento personalizado de bienestar.
              </p>
            </div>

            <div className="md:col-span-4 bg-white border border-[#E5D7C3] rounded-2xl p-4 flex flex-col items-center">
              <CharacterAnimator
                poseSequence={['escribiendo', 'saludo', 'motivada', 'aprobacion']}
                size="md"
                caption="Patty acompaña tu registro"
              />
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-[#E5D7C3] grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <p className="font-display text-xs sm:text-sm font-bold text-[#0B436E]">
                01. Registro por área
              </p>
              <p className="mt-1 text-xs text-[#52677A]">
                Alimenta los reportes de cobertura por departamento.
              </p>
            </div>
            <div>
              <p className="font-display text-xs sm:text-sm font-bold text-[#0B436E]">
                02. Bienvenida e incentivos
              </p>
              <p className="mt-1 text-xs text-[#52677A]">
                Vinculación inmediata al catálogo de reconocimientos.
              </p>
            </div>
            <div>
              <p className="font-display text-xs sm:text-sm font-bold text-[#0B436E]">
                03. Acceso a Patty IA
              </p>
              <p className="mt-1 text-xs text-[#52677A]">
                Consultas personalizadas y resúmenes directo al correo.
              </p>
            </div>
          </div>
        </div>

        {/* Direct Registration Module (Google Apps Script POST) */}
        <div className="w-full max-w-[800px] mx-auto">
          <DirectRegistrationModule
            key={directModuleKey}
            idPrefix="registro-directo"
            defaultNombre={defaultName}
            defaultCorreo={defaultEmail}
            onWorkerRegistered={onWorkerRegistered}
            onDirectRegistrationSaved={onDirectRegistrationSaved}
          />
        </div>

        {/* Optional direct SerPAT database & instant welcome-email registration */}
        <div className="w-full max-w-[800px] mx-auto bg-white border border-[#DCE7F0] rounded-3xl p-5 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-[#8C6D46]">
                Sincronización Directa SerPAT (+100 pts iniciales)
              </p>
              <h3 className="font-display text-base sm:text-lg font-bold text-[#0F2740] mt-0.5">
                Registro interno con emisión inmediata de correo de bienvenida
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowDirectForm((prev) => !prev)}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-[#FAF6F0] border border-[#E5D7C3] text-xs font-semibold text-[#0B436E] hover:bg-[#F2E9DB] transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <span>{showDirectForm || confirmation ? 'Ocultar registro interno' : 'Abrir registro interno'}</span>
              {showDirectForm || confirmation ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          </div>

          {(showDirectForm || confirmation) && (
            <div className="mt-6 pt-6 border-t border-[#EEF4F9] space-y-6">
              {confirmation && (
                <div className="rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-5">
                  <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#A7F3D0]">
                    <div className="flex items-start gap-3">
                      <CheckCircle2 className="w-6 h-6 text-[#059669] shrink-0 mt-0.5" />
                      <div>
                        <h3 className="font-display text-lg font-bold text-[#065F46]">
                          Registro confirmado y correo emitido
                        </h3>
                        <p className="mt-1 text-sm text-[#065F46]">
                          {confirmation.registration.fullName} · {confirmation.registration.area} ·{' '}
                          <span className="font-mono font-semibold tabular-nums">
                            +100 pts
                          </span>
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmation(null);
                        resetInternalForm();
                      }}
                      className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-[#065F46] bg-white border border-[#A7F3D0] hover:bg-[#D1FAE5] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Cerrar comprobante
                    </button>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs text-[#065F46] flex items-center gap-2">
                      <Mail className="w-4 h-4 text-[#059669]" />
                      <span>
                        Para: <strong>{confirmation.emailDispatch.to}</strong>
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Modo: {confirmation.emailDispatch.deliveryMode}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowEmailPreview((v) => !v)}
                        className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-[#065F46] bg-white border border-[#A7F3D0] rounded-xl hover:bg-[#D1FAE5] transition-colors cursor-pointer"
                      >
                        {showEmailPreview ? 'Ocultar vista previa' : 'Ver correo enviado'}
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadEml(confirmation.emailDispatch)}
                        className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0B436E] rounded-xl hover:bg-[#1A659E] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Descargar .eml</span>
                      </button>
                    </div>
                  </div>

                  {showEmailPreview && (
                    <div className="mt-4 rounded-2xl border border-[#A7F3D0] bg-white p-4">
                      <p className="text-xs font-semibold text-[#0B436E]">
                        Asunto: {confirmation.emailDispatch.subject}
                      </p>
                      <pre className="mt-2.5 whitespace-pre-wrap font-sans text-sm text-[#274059] leading-relaxed">
                        {confirmation.emailDispatch.textBody}
                      </pre>
                    </div>
                  )}
                </div>
              )}

              <form
                key={internalFormKey}
                onSubmit={handleSubmit}
                className="space-y-5"
                noValidate
              >
                <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#EEF4F9]">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0F2740]">
                      Formulario de Registro de Bienestar
                    </h3>
                    <p className="text-xs text-[#52677A] mt-0.5">
                      Los campos marcados con * son obligatorios
                    </p>
                  </div>
                  <Sparkles className="w-5 h-5 text-[#8C6D46] shrink-0" />
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-[#FDF2F2] border border-[#F5C2C2] text-sm text-[#991B1B]"
                  >
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="reg-fullname"
                      className="block text-xs font-semibold text-[#0F2740] mb-1.5"
                    >
                      Nombre completo *
                    </label>
                    <input
                      id="reg-fullname"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Ej. Dra. Camila Mendoza"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reg-email"
                      className="block text-xs font-semibold text-[#0F2740] mb-1.5"
                    >
                      Correo electrónico *
                    </label>
                    <input
                      id="reg-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nombre@serpat.com"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="reg-area"
                      className="block text-xs font-semibold text-[#0F2740] mb-1.5"
                    >
                      Área de Patología *
                    </label>
                    <select
                      id="reg-area"
                      value={area}
                      onChange={(e) => setArea(e.target.value as SerpatArea)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E] focus:bg-white"
                    >
                      {SERPAT_AREAS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-role"
                      className="block text-xs font-semibold text-[#0F2740] mb-1.5"
                    >
                      Cargo *
                    </label>
                    <select
                      id="reg-role"
                      required
                      value={roleTitle}
                      onChange={(e) => {
                        setRoleTitle(e.target.value);
                        if (e.target.value !== 'Otro') {
                          setCustomRole('');
                        }
                      }}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E] focus:bg-white"
                    >
                      <option value="">Selecciona un cargo...</option>
                      {SERPAT_CARGOS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  {roleTitle === 'Otro' && (
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="reg-role-other"
                        className="block text-xs font-semibold text-[#0F2740] mb-1.5"
                      >
                        ¿Cuál otro cargo? *
                      </label>
                      <input
                        id="reg-role-other"
                        type="text"
                        required
                        value={customRole}
                        onChange={(e) => setCustomRole(e.target.value)}
                        placeholder="Especifica tu cargo"
                        className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E] focus:bg-white"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="reg-focus"
                      className="block text-xs font-semibold text-[#0F2740] mb-1.5"
                    >
                      Prioridad de bienestar *
                    </label>
                    <select
                      id="reg-focus"
                      value={wellnessFocus}
                      onChange={(e) => setWellnessFocus(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E] focus:bg-white"
                    >
                      {WELLNESS_FOCUSES.map((focus) => (
                        <option key={focus} value={focus}>
                          {focus}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-phone"
                      className="block text-xs font-semibold text-[#0F2740] mb-1.5"
                    >
                      Extensión o celular (opcional)
                    </label>
                    <input
                      id="reg-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Ej. +57 300 000 0000"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reg-birthdate"
                      className="block text-xs font-semibold text-[#0F2740] mb-1.5"
                    >
                      Fecha de nacimiento *
                    </label>
                    <input
                      id="reg-birthdate"
                      type="date"
                      required
                      max={todayIso}
                      value={birthDate}
                      onChange={(e) => setBirthDate(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E] focus:bg-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="reg-entrydate"
                      className="block text-xs font-semibold text-[#0F2740] mb-1.5"
                    >
                      Fecha de ingreso a SerPAT
                    </label>
                    <input
                      id="reg-entrydate"
                      type="date"
                      max={todayIso}
                      value={entryDate}
                      onChange={(e) => setEntryDate(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs text-[#52677A]">
                    Al enviar, recibirás un correo de agradecimiento inmediato.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="min-h-[48px] px-6 py-3 rounded-xl bg-[#0B436E] text-white text-sm font-semibold hover:bg-[#1A659E] disabled:opacity-60 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {submitting
                      ? 'Registrando y enviando correo...'
                      : 'Completar registro y recibir correo'}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
