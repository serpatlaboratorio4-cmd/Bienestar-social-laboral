import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Loader2, RotateCcw, Send, UserPlus } from 'lucide-react';
import { CharacterAnimator } from './CharacterAnimator';
import {
  APPS_SCRIPT_URL,
  SERPAT_AREAS,
  SERPAT_CARGOS,
  SERPAT_LOGO_URL,
  type RegisteredWorkerInfo,
  type RegistrationRecord,
} from '../types';

interface DirectRegistrationModuleProps {
  defaultNombre?: string;
  defaultCorreo?: string;
  idPrefix?: string;
  onWorkerRegistered?: (worker: RegisteredWorkerInfo) => void;
  onDirectRegistrationSaved?: (registration: RegistrationRecord) => Promise<void> | void;
}

function getLocalTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function DirectRegistrationModule({
  defaultNombre = '',
  defaultCorreo = '',
  idPrefix = 'landing',
  onWorkerRegistered,
  onDirectRegistrationSaved,
}: DirectRegistrationModuleProps) {
  const todayIso = getLocalTodayIso();
  const moduleTopRef = useRef<HTMLDivElement | null>(null);
  const skipDefaultSyncRef = useRef(false);

  const [formRefreshKey, setFormRefreshKey] = useState(0);
  const [nombre, setNombre] = useState(defaultNombre);
  const [correo, setCorreo] = useState(defaultCorreo);
  const [telefono, setTelefono] = useState('');
  const [cargoSeleccionado, setCargoSeleccionado] = useState('');
  const [otroCargo, setOtroCargo] = useState('');
  const [area, setArea] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState('');
  const [fechaIngreso, setFechaIngreso] = useState(todayIso);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!skipDefaultSyncRef.current && defaultNombre) {
      setNombre((prev) => prev || defaultNombre);
    }
  }, [defaultNombre]);

  useEffect(() => {
    if (!skipDefaultSyncRef.current && defaultCorreo) {
      setCorreo((prev) => prev || defaultCorreo);
    }
  }, [defaultCorreo]);

  function refreshFormModule(clearMessages = true) {
    skipDefaultSyncRef.current = true;
    const currentTodayIso = getLocalTodayIso();
    setNombre('');
    setCorreo('');
    setTelefono('');
    setCargoSeleccionado('');
    setOtroCargo('');
    setArea('');
    setFechaNacimiento('');
    setFechaIngreso(currentTodayIso);
    setErrorMessage(null);
    if (clearMessages) {
      setSuccessMessage(null);
    }
    setFormRefreshKey((prev) => prev + 1);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const cleanNombre = nombre.trim();
    const cleanCorreo = correo.trim();
    const cleanTelefono = telefono.trim();
    const cleanOtroCargo = otroCargo.trim();
    const cleanArea = area.trim();

    if (cleanNombre.length < 2) {
      setErrorMessage('Por favor ingresa tu nombre completo.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanCorreo)) {
      setErrorMessage('Por favor ingresa un correo electrónico válido.');
      return;
    }
    if (cleanTelefono.length < 5) {
      setErrorMessage('Por favor ingresa un número de teléfono válido.');
      return;
    }
    if (!cleanArea) {
      setErrorMessage('Por favor selecciona tu área de trabajo.');
      return;
    }
    if (!cargoSeleccionado) {
      setErrorMessage('Por favor selecciona tu cargo.');
      return;
    }
    if (cargoSeleccionado === 'Otro' && cleanOtroCargo.length < 2) {
      setErrorMessage('Por favor especifica cuál otro cargo desempeñas.');
      return;
    }
    if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(fechaNacimiento)) {
      setErrorMessage('Por favor ingresa tu fecha de nacimiento.');
      return;
    }

    const cleanFechaIngreso = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(fechaIngreso)
      ? fechaIngreso
      : todayIso;

    const cargoFinal =
      cargoSeleccionado === 'Otro' ? cleanOtroCargo : cargoSeleccionado;
    const cargoConArea = `${cargoFinal} (${cleanArea})`;

    setIsSubmitting(true);

    try {
      await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          accion: 'registro',
          nombre: cleanNombre,
          correo: cleanCorreo,
          telefono: cleanTelefono,
          cargo: cargoConArea,
          fechaNacimiento,
          fechaIngreso: cleanFechaIngreso,
        }),
      });

      let savedReg: RegistrationRecord | null = null;
      try {
        const res = await fetch('/api/collaborators/milestones', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fullName: cleanNombre,
            email: cleanCorreo,
            area: cleanArea,
            roleTitle: cargoFinal,
            birthDate: fechaNacimiento,
            entryDate: cleanFechaIngreso,
          }),
        });
        if (res.ok) {
          const data = await res.json();
          if (data.registration) {
            savedReg = {
              ...data.registration,
              phone: cleanTelefono,
            };
          }
        }
      } catch {
        // Non-blocking local milestone sync
      }

      const fallbackReg: RegistrationRecord = savedReg ?? {
        id: `reg_${Date.now()}`,
        fullName: cleanNombre,
        email: cleanCorreo,
        area: cleanArea as RegistrationRecord['area'],
        roleTitle: cargoFinal,
        phone: cleanTelefono,
        birthDate: fechaNacimiento,
        entryDate: cleanFechaIngreso,
        wellnessFocus: 'Registro directo en programa de bienestar',
        welcomeEmailStatus: 'Enviado',
        points: 100,
        createdAt: new Date().toISOString(),
      };

      // Marcar antes de notificar al padre para evitar que defaultNombre/defaultCorreo repueblen los campos limpios
      skipDefaultSyncRef.current = true;

      onWorkerRegistered?.({
        nombre: cleanNombre,
        correo: cleanCorreo,
        telefono: cleanTelefono,
        cargo: cargoFinal,
        area: cleanArea,
        fechaNacimiento,
        fechaIngreso: cleanFechaIngreso,
      });

      await onDirectRegistrationSaved?.(fallbackReg);

      // Refrescar el módulo de registro limpiando por completo el formulario tras emitir el correo
      refreshFormModule(false);
      setSuccessMessage(
        `¡Registro exitoso! Se envió el correo de confirmación a ${cleanCorreo} y el formulario quedó actualizado para un nuevo registro.`
      );
      moduleTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch {
      setErrorMessage(
        'No se pudo enviar el registro en este momento. Intenta nuevamente.'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div
      ref={moduleTopRef}
      className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-8"
    >
      {/* Header + Welcome greeting with SerPAT logo */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#EEF4F9]">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#EEF4F9] text-[#0B436E] flex items-center justify-center shrink-0">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#8C6D46]">
              Registro de Colaboradores · Bienestar SerPAT
            </p>
            <h2 className="mt-0.5 font-display text-lg sm:text-xl font-bold text-[#0F2740]">
              Regístrate en el programa de bienestar laboral
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[#52677A]">
              Ingresa tus datos directamente aquí para quedar inscrito y recibir tu mensaje de bienvenida.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 bg-[#FAF6F0] border border-[#E5D7C3] rounded-2xl px-3.5 py-2 shrink-0">
          <CharacterAnimator
            poseSequence={['escribiendo', 'educativa', 'aprobacion']}
            size="sm"
          />
          <div className="text-[11px] leading-tight text-[#52677A]">
            <p className="font-semibold text-[#8C6D46]">Asistente Patty</p>
            <p className="font-display font-bold text-[#0B436E]">
              Bienvenida SerPAT
            </p>
          </div>
        </div>
      </div>

      {successMessage && (
        <div
          role="status"
          className="mt-5 p-5 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] space-y-4"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" />
              <p className="text-sm font-medium leading-relaxed">{successMessage}</p>
            </div>
            <button
              type="button"
              onClick={() => refreshFormModule(true)}
              className="min-h-[34px] px-3 py-1 rounded-lg bg-white border border-[#A7F3D0] text-xs font-semibold text-[#065F46] hover:bg-[#D1FAE5] inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpiar aviso</span>
            </button>
          </div>
          <div className="pt-3 border-t border-[#A7F3D0] flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-[#065F46]">
              <p>Cordialmente,</p>
              <p className="font-display font-bold tracking-wide">
                SERPAT SERVICIOS DE PATOLOGÍA
              </p>
            </div>
            <img
              src={SERPAT_LOGO_URL}
              alt="SERPAT SERVICIOS DE PATOLOGÍA"
              referrerPolicy="no-referrer"
              className="h-10 w-auto object-contain rounded-lg bg-white px-2.5 py-1 border border-[#A7F3D0]"
            />
          </div>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mt-5 p-4 rounded-2xl bg-[#FDF2F2] border border-[#F5C2C2] text-sm text-[#991B1B]"
        >
          {errorMessage}
        </div>
      )}

      <form
        key={formRefreshKey}
        onSubmit={handleSubmit}
        className="mt-6 space-y-5"
        noValidate
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor={`${idPrefix}-nombre`}
              className="block text-xs font-semibold text-[#0F2740] mb-1.5"
            >
              Nombre completo *
            </label>
            <input
              id={`${idPrefix}-nombre`}
              name="nombre"
              type="text"
              required
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. Dra. Camila Mendoza"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E] focus:bg-white"
            />
          </div>

          <div>
            <label
              htmlFor={`${idPrefix}-correo`}
              className="block text-xs font-semibold text-[#0F2740] mb-1.5"
            >
              Correo electrónico *
            </label>
            <input
              id={`${idPrefix}-correo`}
              name="correo"
              type="email"
              required
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="nombre@serpat.com"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E] focus:bg-white"
            />
          </div>

          <div>
            <label
              htmlFor={`${idPrefix}-telefono`}
              className="block text-xs font-semibold text-[#0F2740] mb-1.5"
            >
              Teléfono *
            </label>
            <input
              id={`${idPrefix}-telefono`}
              name="telefono"
              type="tel"
              required
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
              placeholder="Ej. +57 300 000 0000"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E] focus:bg-white"
            />
          </div>

          <div>
            <label
              htmlFor={`${idPrefix}-area`}
              className="block text-xs font-semibold text-[#0F2740] mb-1.5"
            >
              Área *
            </label>
            <select
              id={`${idPrefix}-area`}
              name="area"
              required
              value={area}
              onChange={(e) => setArea(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E] focus:bg-white"
            >
              <option value="">Selecciona un área...</option>
              {SERPAT_AREAS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor={`${idPrefix}-cargo`}
              className="block text-xs font-semibold text-[#0F2740] mb-1.5"
            >
              Cargo *
            </label>
            <select
              id={`${idPrefix}-cargo`}
              name="cargo"
              required
              value={cargoSeleccionado}
              onChange={(e) => {
                setCargoSeleccionado(e.target.value);
                if (e.target.value !== 'Otro') {
                  setOtroCargo('');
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

          <div>
            <label
              htmlFor={`${idPrefix}-fecha-nacimiento`}
              className="block text-xs font-semibold text-[#0F2740] mb-1.5"
            >
              Fecha de nacimiento *
            </label>
            <input
              id={`${idPrefix}-fecha-nacimiento`}
              name="fechaNacimiento"
              type="date"
              required
              max={todayIso}
              value={fechaNacimiento}
              onChange={(e) => setFechaNacimiento(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E] focus:bg-white"
            />
          </div>

          <div>
            <label
              htmlFor={`${idPrefix}-fecha-ingreso`}
              className="block text-xs font-semibold text-[#0F2740] mb-1.5"
            >
              Fecha de ingreso a SerPAT
            </label>
            <input
              id={`${idPrefix}-fecha-ingreso`}
              name="fechaIngreso"
              type="date"
              max={todayIso}
              value={fechaIngreso}
              onChange={(e) => setFechaIngreso(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E] focus:bg-white"
            />
          </div>

          {cargoSeleccionado === 'Otro' && (
            <div className="sm:col-span-2">
              <label
                htmlFor={`${idPrefix}-otro-cargo`}
                className="block text-xs font-semibold text-[#0F2740] mb-1.5"
              >
                ¿Cuál otro cargo? *
              </label>
              <input
                id={`${idPrefix}-otro-cargo`}
                name="otroCargo"
                type="text"
                required
                value={otroCargo}
                onChange={(e) => setOtroCargo(e.target.value)}
                placeholder="Especifica tu cargo"
                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl border border-[#DCE7F0] bg-[#F8FAFC] text-sm text-[#0F2740] focus:outline-none focus:ring-2 focus:ring-[#0B436E] focus:bg-white"
              />
            </div>
          )}
        </div>

        <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-[#52677A]">
            Sin ventanas emergentes: tu inscripción se procesa directamente desde esta pantalla.
          </p>
          <button
            type="submit"
            disabled={isSubmitting}
            className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#0B436E] text-white text-sm font-semibold hover:bg-[#1A659E] disabled:opacity-65 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Enviando...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>Enviar registro</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
