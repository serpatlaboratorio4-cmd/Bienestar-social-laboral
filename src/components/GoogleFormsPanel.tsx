import React, { useCallback, useEffect, useState } from 'react';
import { type User } from 'firebase/auth';
import {
  CheckCircle2,
  ClipboardCheck,
  Download,
  ExternalLink,
  FilePlus2,
  ListChecks,
  Loader2,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  getWorkspaceAccessToken,
  initWorkspaceAuth,
  signInWithGoogle,
} from '../firebase';
import { SERPAT_AREAS } from '../types';
import { useSerpatToast } from './SerpatToast';

interface DriveFormFile {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

interface GoogleFormQuestionItem {
  itemId?: string;
  title?: string;
  description?: string;
  questionItem?: {
    question?: {
      questionId?: string;
      required?: boolean;
      choiceQuestion?: {
        type?: string;
        options?: Array<{ value?: string }>;
      };
      scaleQuestion?: {
        low?: number;
        high?: number;
        lowLabel?: string;
        highLabel?: string;
      };
      textQuestion?: {
        paragraph?: boolean;
      };
    };
  };
}

interface GoogleFormBody {
  formId: string;
  responderUri?: string;
  info?: {
    title?: string;
    documentTitle?: string;
    description?: string;
  };
  items?: GoogleFormQuestionItem[];
}

interface GoogleFormResponseItem {
  responseId: string;
  createTime?: string;
  lastSubmittedTime?: string;
  respondentEmail?: string;
  answers?: Record<
    string,
    {
      questionId?: string;
      textAnswers?: {
        answers?: Array<{ value?: string }>;
      };
    }
  >;
}

type PendingFormTemplate = 'satisfaccion' | 'diagnostico';

function extractFormId(input: string): string {
  const trimmed = input.trim();
  const match = trimmed.match(/\/forms\/d\/(?:e\/)?([a-zA-Z0-9-_]+)/);
  if (match?.[1]) return match[1];
  return trimmed;
}

function buildSurveyBatchRequests(template: PendingFormTemplate) {
  if (template === 'diagnostico') {
    return [
      {
        updateFormInfo: {
          info: {
            description:
              'Instrumento oficial de diagnóstico anual de necesidades de Bienestar Social Laboral en SERPAT Servicios de Patología S.A.S. (5 Dimensiones: Física, Mental, Financiera, Social y Familiar).',
          },
          updateMask: 'description',
        },
      },
      {
        createItem: {
          item: {
            title: 'Área de laboratorio en SERPAT',
            questionItem: {
              question: {
                required: true,
                choiceQuestion: {
                  type: 'RADIO',
                  options: SERPAT_AREAS.map((area) => ({ value: area })),
                },
              },
            },
          },
          location: { index: 0 },
        },
      },
      {
        createItem: {
          item: {
            title: '¿Qué dimensiones de bienestar consideras prioritarias este año? (Puedes elegir varias)',
            questionItem: {
              question: {
                required: true,
                choiceQuestion: {
                  type: 'CHECKBOX',
                  options: [
                    { value: 'Dimensión Física (pausas activas, ergonomía visual y osteomuscular)' },
                    { value: 'Dimensión Mental (manejo del estrés y desconexión laboral)' },
                    { value: 'Dimensión Financiera (educación económica, incentivos y bonos)' },
                    { value: 'Dimensión Social (clima laboral, convivencia e integración)' },
                    { value: 'Dimensión Familiar (jornadas familiares, lactancia y equilibrio hogar)' },
                  ],
                },
              },
            },
          },
          location: { index: 1 },
        },
      },
      {
        createItem: {
          item: {
            title: 'Califica tu nivel actual de bienestar integral en el laboratorio (1 = Muy bajo, 5 = Excelente)',
            questionItem: {
              question: {
                required: true,
                scaleQuestion: {
                  low: 1,
                  high: 5,
                  lowLabel: 'Necesita apoyo urgente',
                  highLabel: 'Muy satisfecho',
                },
              },
            },
          },
          location: { index: 2 },
        },
      },
      {
        createItem: {
          item: {
            title: 'Propuestas concretas de actividades, horarios o incentivos para el Plan Anual',
            questionItem: {
              question: {
                required: false,
                textQuestion: { paragraph: true },
              },
            },
          },
          location: { index: 3 },
        },
      },
    ];
  }

  return [
    {
      updateFormInfo: {
        info: {
          description:
            'Encuesta oficial de satisfacción de actividades de Bienestar Social Laboral · SERPAT Servicios de Patología S.A.S. (Manual MD-PP-01 / Plan Anual PA-BSL-01).',
        },
        updateMask: 'description',
      },
    },
    {
      createItem: {
        item: {
          title: 'Área de laboratorio a la que perteneces',
          questionItem: {
            question: {
              required: true,
              choiceQuestion: {
                type: 'RADIO',
                options: SERPAT_AREAS.map((area) => ({ value: area })),
              },
            },
          },
        },
        location: { index: 0 },
      },
    },
    {
      createItem: {
        item: {
          title: 'Dimensión principal de la actividad evaluada',
          questionItem: {
            question: {
              required: true,
              choiceQuestion: {
                type: 'RADIO',
                options: [
                  { value: 'Física' },
                  { value: 'Mental' },
                  { value: 'Financiera' },
                  { value: 'Social' },
                  { value: 'Familiar' },
                ],
              },
            },
          },
        },
        location: { index: 1 },
      },
    },
    {
      createItem: {
        item: {
          title: 'Nivel general de satisfacción con la jornada o actividad (1 a 5)',
          questionItem: {
            question: {
              required: true,
              scaleQuestion: {
                low: 1,
                high: 5,
                lowLabel: 'Muy insatisfecho',
                highLabel: 'Muy satisfecho',
              },
            },
          },
        },
        location: { index: 2 },
      },
    },
    {
      createItem: {
        item: {
          title: '¿La actividad contribuyó a tu bienestar personal y clima de equipo?',
          questionItem: {
            question: {
              required: true,
              choiceQuestion: {
                type: 'RADIO',
                options: [
                  { value: 'Sí, totalmente' },
                  { value: 'Parcialmente' },
                  { value: 'No mucho' },
                ],
              },
            },
          },
        },
        location: { index: 3 },
      },
    },
    {
      createItem: {
        item: {
          title: 'Observaciones y oportunidades de mejora continua',
          questionItem: {
            question: {
              required: false,
              textQuestion: { paragraph: true },
            },
          },
        },
        location: { index: 4 },
      },
    },
  ];
}

export function GoogleFormsPanel() {
  const { showToast } = useSerpatToast();

  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(() =>
    getWorkspaceAccessToken()
  );
  const [needsAuth, setNeedsAuth] = useState<boolean>(() => !getWorkspaceAccessToken());
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [driveForms, setDriveForms] = useState<DriveFormFile[]>([]);
  const [loadingForms, setLoadingForms] = useState(false);
  const [formInput, setFormInput] = useState('');
  const [activeForm, setActiveForm] = useState<GoogleFormBody | null>(null);
  const [formResponses, setFormResponses] = useState<GoogleFormResponseItem[]>([]);
  const [loadingInspector, setLoadingInspector] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [pendingTemplate, setPendingTemplate] = useState<PendingFormTemplate | null>(null);
  const [creatingForm, setCreatingForm] = useState(false);

  useEffect(() => {
    const unsub = initWorkspaceAuth(
      (authUser, token) => {
        setUser(authUser);
        setAccessToken(token);
        setNeedsAuth(false);
      },
      () => {
        setAccessToken(null);
        setNeedsAuth(true);
      }
    );
    return () => unsub();
  }, []);

  const ensureValidToken = useCallback((): string | null => {
    const token = accessToken || getWorkspaceAccessToken();
    if (!token) {
      setNeedsAuth(true);
      return null;
    }
    return token;
  }, [accessToken]);

  const fetchUserForms = useCallback(
    async (explicitToken?: string) => {
      const token = explicitToken || ensureValidToken();
      if (!token) return;

      setLoadingForms(true);
      setErrorMsg(null);
      try {
        const params = new URLSearchParams({
          q: "mimeType = 'application/vnd.google-apps.form' and trashed = false",
          pageSize: '15',
          orderBy: 'modifiedTime desc',
          fields: 'files(id,name,modifiedTime,webViewLink)',
        });

        const res = await fetch(
          `https://www.googleapis.com/drive/v3/files?${params.toString()}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (res.status === 401) {
          setAccessToken(null);
          setNeedsAuth(true);
          throw new Error('Tu sesión de Google expiró. Inicia sesión nuevamente.');
        }

        const data = await res.json();
        if (!res.ok) {
          throw new Error(
            data.error?.message || 'No se pudieron consultar tus formularios de Google Forms.'
          );
        }

        setDriveForms(Array.isArray(data.files) ? data.files : []);
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : 'Error listando formularios de Google.'
        );
      } finally {
        setLoadingForms(false);
      }
    },
    [ensureValidToken]
  );

  useEffect(() => {
    if (accessToken && !needsAuth) {
      void fetchUserForms(accessToken);
    }
  }, [accessToken, needsAuth, fetchUserForms]);

  async function handleGoogleSignIn() {
    setIsLoggingIn(true);
    setErrorMsg(null);
    try {
      const result = await signInWithGoogle();
      const token = getWorkspaceAccessToken();
      if (result.user && token) {
        setUser(result.user);
        setAccessToken(token);
        setNeedsAuth(false);
        showToast({
          title: 'Google Forms conectado',
          message: `Sesión autorizada para ${result.user.email || 'tu cuenta Google'}.`,
          badge: 'Google Forms',
          variant: 'success',
        });
      } else {
        throw new Error('No se recibió el token de autorización de Google Forms.');
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'No se pudo iniciar sesión con Google.';
      setErrorMsg(msg);
      showToast({
        title: 'Autenticación incompleta',
        message: msg,
        variant: 'error',
      });
    } finally {
      setIsLoggingIn(false);
    }
  }

  async function inspectFormById(rawInput: string, explicitToken?: string) {
    const token = explicitToken || ensureValidToken();
    if (!token) return;

    const formId = extractFormId(rawInput);
    if (!formId) {
      setErrorMsg('Ingresa un ID o enlace válido de Google Forms.');
      return;
    }

    const safeFormId = encodeURIComponent(formId.trim());
    setLoadingInspector(true);
    setErrorMsg(null);
    try {
      const [formRes, responsesRes] = await Promise.all([
        fetch(`https://forms.googleapis.com/v1/forms/${safeFormId}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`https://forms.googleapis.com/v1/forms/${safeFormId}/responses`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (formRes.status === 401 || responsesRes.status === 401) {
        setAccessToken(null);
        setNeedsAuth(true);
        throw new Error('Tu sesión de Google expiró. Vuelve a conectarte.');
      }

      const formData = await formRes.json();
      if (!formRes.ok) {
        throw new Error(
          formData.error?.message || 'No se pudo leer la estructura del formulario.'
        );
      }

      const respData = await responsesRes.json();
      if (!responsesRes.ok) {
        throw new Error(
          respData.error?.message || 'No se pudieron leer las respuestas del formulario.'
        );
      }

      setActiveForm(formData as GoogleFormBody);
      setFormResponses(Array.isArray(respData.responses) ? respData.responses : []);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Error consultando Google Forms.'
      );
    } finally {
      setLoadingInspector(false);
    }
  }

  async function executeConfirmedCreateForm() {
    if (!pendingTemplate) return;
    const token = ensureValidToken();
    if (!token) {
      setPendingTemplate(null);
      return;
    }

    const title =
      pendingTemplate === 'diagnostico'
        ? 'SERPAT · Instrumento Diagnóstico de Necesidades 5D (MD-PP-01)'
        : 'SERPAT · Encuesta de Satisfacción Bienestar Laboral (PA-BSL-01)';

    setCreatingForm(true);
    setErrorMsg(null);
    try {
      const createRes = await fetch('https://forms.googleapis.com/v1/forms', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          info: {
            title,
            documentTitle: title,
          },
        }),
      });

      const created = await createRes.json();
      if (!createRes.ok || !created.formId) {
        throw new Error(
          created.error?.message || 'No se pudo crear el formulario en Google Forms.'
        );
      }

      const safeFormId = encodeURIComponent(String(created.formId).trim());
      const batchRes = await fetch(
        `https://forms.googleapis.com/v1/forms/${safeFormId}:batchUpdate`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            requests: buildSurveyBatchRequests(pendingTemplate),
          }),
        }
      );

      if (!batchRes.ok) {
        const errBody = await batchRes.json();
        throw new Error(
          errBody.error?.message ||
            'Se creó el formulario pero falló la carga de preguntas.'
        );
      }

      showToast({
        title: 'Formulario creado en Google Forms',
        message: `"${title}" ya está listo para compartir y recopilar respuestas.`,
        badge: 'Google Forms',
        variant: 'success',
      });

      await fetchUserForms(token);
      await inspectFormById(created.formId, token);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Error creando formulario en Google Forms.';
      setErrorMsg(msg);
      showToast({
        title: 'Error en Google Forms',
        message: msg,
        variant: 'error',
      });
    } finally {
      setCreatingForm(false);
      setPendingTemplate(null);
    }
  }

  function exportResponsesCsv() {
    if (!activeForm || formResponses.length === 0) return;

    const questionItems = (activeForm.items || []).filter(
      (item) => item.questionItem?.question?.questionId
    );
    const headers = [
      'ID Respuesta',
      'Fecha Envío',
      'Correo',
      ...questionItems.map((q) => q.title || 'Pregunta'),
    ];

    const rows = formResponses.map((resp) => [
      resp.responseId,
      resp.lastSubmittedTime
        ? new Date(resp.lastSubmittedTime).toLocaleString('es-CO')
        : '',
      resp.respondentEmail || 'Anónimo',
      ...questionItems.map((q) => {
        const qId = q.questionItem?.question?.questionId || '';
        const ans = resp.answers?.[qId]?.textAnswers?.answers || [];
        return ans.map((a) => a.value || '').join(' | ');
      }),
    ]);

    const csv = [headers, ...rows]
      .map((r) => r.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `respuestas-google-forms-${activeForm.formId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast({
      title: 'Respuestas de Google Forms exportadas',
      message: `Se descargaron ${formResponses.length} respuestas en formato CSV.`,
      badge: 'Google Forms CSV',
      variant: 'success',
    });
  }

  const questionMap = new Map<string, string>();
  for (const item of activeForm?.items || []) {
    const qId = item.questionItem?.question?.questionId;
    if (qId) {
      questionMap.set(qId, item.title || 'Pregunta');
    }
  }

  return (
    <div className="bg-white border border-[#DCE7F0] rounded-3xl p-6 sm:p-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#EEF4F9]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EEF4F9] text-[#0B436E] flex items-center justify-center shrink-0">
            <ClipboardCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-[#8C6D46]">
              Encuestas Oficiales · Google Forms API
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0F2740]">
              GOOGLE FORMS · ENCUESTAS DE SATISFACCIÓN Y DIAGNÓSTICO
            </h2>
          </div>
        </div>

        {!needsAuth && accessToken && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46] text-xs font-semibold self-start lg:self-auto">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Conectado: {user?.email || 'Cuenta Google'}</span>
          </span>
        )}
      </div>

      {/* Sign in with Google Prompt when not authenticated or token missing */}
      {needsAuth || !accessToken ? (
        <div className="rounded-2xl bg-[#FAF6F0] border border-[#E5D7C3] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-bold text-[#8C6D46]">
              CONEXIÓN CON GOOGLE FORMS
            </p>
            <h3 className="font-display text-lg font-bold text-[#0F2740]">
              Inicia sesión con Google para gestionar encuestas y leer respuestas en vivo
            </h3>
            <p className="text-sm text-[#52677A] leading-relaxed">
              Conecta tu cuenta de Google para crear directamente en Google Forms la <strong>Encuesta de Satisfacción SerPAT</strong> o el <strong>Instrumento Diagnóstico 5D</strong>, consultar tus formularios existentes y visualizar o exportar sus respuestas sin salir del módulo de Reportes.
            </p>
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isLoggingIn}
            className="gsi-material-button shrink-0 self-start md:self-center inline-flex items-center gap-3 px-5 py-2.5 min-h-[44px] rounded-full bg-white border border-[#747775] hover:bg-[#F8FAFC] hover:shadow-sm text-[#1F1F1F] text-sm font-medium transition-all cursor-pointer disabled:opacity-60"
          >
            <span className="gsi-material-button-icon w-5 h-5 shrink-0">
              <svg
                version="1.1"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 48 48"
                style={{ display: 'block' }}
              >
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                />
                <path fill="none" d="M0 0h48v48H0z" />
              </svg>
            </span>
            <span className="gsi-material-button-contents font-semibold">
              {isLoggingIn ? 'Conectando...' : 'Sign in with Google'}
            </span>
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Quick Creation Actions */}
          <div className="rounded-2xl bg-[#F8FAFC] border border-[#DCE7F0] p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs font-bold text-[#0B436E]">
                CREAR FORMULARIO OFICIAL EN TU CUENTA GOOGLE
              </p>
              <p className="text-xs text-[#52677A]">
                Genera en un clic la encuesta lista para compartir con los colaboradores de SERPAT y recopila respuestas en línea.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setPendingTemplate('satisfaccion')}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#0B436E] hover:bg-[#1A659E] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <FilePlus2 className="w-4 h-4 shrink-0" />
                <span>Crear Encuesta de Satisfacción</span>
              </button>

              <button
                type="button"
                onClick={() => setPendingTemplate('diagnostico')}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-[#8C6D46] hover:bg-[#745938] text-white text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <ListChecks className="w-4 h-4 shrink-0" />
                <span>Crear Instrumento Diagnóstico 5D</span>
              </button>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-xs text-[#991B1B]"
            >
              {errorMsg}
            </div>
          )}

          {/* Forms List + Inspector & Responses */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Forms in User's Drive */}
            <div className="lg:col-span-5 rounded-2xl bg-[#F8FAFC] border border-[#DCE7F0] p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-[#0F2740]">
                  Tus formularios en Google Forms
                </h3>
                <button
                  type="button"
                  onClick={() => void fetchUserForms()}
                  disabled={loadingForms}
                  className="min-h-[32px] px-2.5 py-1 rounded-lg bg-white border border-[#DCE7F0] text-xs font-semibold text-[#0B436E] hover:bg-[#EEF4F9] inline-flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingForms ? 'animate-spin' : ''}`} />
                  <span>Actualizar</span>
                </button>
              </div>

              {loadingForms ? (
                <div className="py-8 text-center text-xs text-[#52677A] inline-flex items-center justify-center gap-2 w-full">
                  <Loader2 className="w-4 h-4 animate-spin text-[#0B436E]" />
                  <span>Cargando formularios...</span>
                </div>
              ) : driveForms.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#52677A]">
                  Aún no hay formularios de Google Forms en tu unidad o usa los botones superiores para crear uno.
                </p>
              ) : (
                <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                  {driveForms.map((f) => (
                    <div
                      key={f.id}
                      className="rounded-xl bg-white border border-[#DCE7F0] p-3 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#0F2740] truncate">
                          {f.name}
                        </p>
                        {f.modifiedTime && (
                          <p className="text-[10px] text-[#52677A]">
                            {new Date(f.modifiedTime).toLocaleDateString('es-CO')}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => void inspectFormById(f.id)}
                          className="min-h-[30px] px-2.5 py-1 rounded-lg bg-[#EEF4F9] text-[#0B436E] text-[11px] font-semibold hover:bg-[#DCE7F0] cursor-pointer"
                        >
                          Ver respuestas
                        </button>
                        {f.webViewLink && (
                          <a
                            href={f.webViewLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Abrir ${f.name} en Google Forms`}
                            className="min-h-[30px] px-2 py-1 rounded-lg bg-[#FAF6F0] border border-[#E5D7C3] text-[#8C6D46] hover:bg-[#F2E9DB] inline-flex items-center"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Form Inspector + Responses */}
            <div className="lg:col-span-7 rounded-2xl bg-[#F8FAFC] border border-[#DCE7F0] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-sm font-bold text-[#0F2740]">
                  Inspector de Preguntas y Respuestas
                </h3>
                {activeForm && (
                  <div className="flex flex-wrap items-center gap-2">
                    {activeForm.responderUri && (
                      <a
                        href={activeForm.responderUri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-semibold text-[#0B436E] hover:underline inline-flex items-center gap-1"
                      >
                        <span>Enlace para responder</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {formResponses.length > 0 && (
                      <button
                        type="button"
                        onClick={exportResponsesCsv}
                        className="min-h-[30px] px-2.5 py-1 rounded-lg bg-[#198754] text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        <span>Exportar CSV</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={formInput}
                  onChange={(e) => setFormInput(e.target.value)}
                  placeholder="Pega el enlace o ID de un Google Form..."
                  className="flex-1 min-h-[38px] px-3 py-1.5 rounded-xl border border-[#DCE7F0] bg-white text-xs text-[#0F2740]"
                />
                <button
                  type="button"
                  onClick={() => void inspectFormById(formInput)}
                  className="min-h-[38px] px-3.5 rounded-xl bg-[#0B436E] hover:bg-[#1A659E] text-white text-xs font-semibold cursor-pointer"
                >
                  Cargar
                </button>
              </div>

              {loadingInspector ? (
                <div className="py-8 text-center text-xs text-[#52677A] inline-flex items-center justify-center gap-2 w-full">
                  <Loader2 className="w-4 h-4 animate-spin text-[#0B436E]" />
                  <span>Consultando formulario y respuestas...</span>
                </div>
              ) : activeForm ? (
                <div className="space-y-4">
                  <div className="rounded-xl bg-white border border-[#DCE7F0] p-4 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#0F2740]">
                        {activeForm.info?.title || 'Formulario sin título'}
                      </p>
                      <span className="font-mono text-xs font-bold text-[#198754] bg-[#ECFDF5] border border-[#A7F3D0] px-2.5 py-0.5 rounded-md">
                        {formResponses.length} respuesta{formResponses.length === 1 ? '' : 's'}
                      </span>
                    </div>
                    {activeForm.info?.description && (
                      <p className="text-xs text-[#52677A]">
                        {activeForm.info.description}
                      </p>
                    )}
                  </div>

                  {/* Questions summary */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold text-[#0B436E]">
                      PREGUNTAS DEL FORMULARIO ({(activeForm.items || []).length})
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(activeForm.items || []).map((item, i) => (
                        <div
                          key={item.itemId || i}
                          className="rounded-xl bg-white border border-[#DCE7F0] p-2.5 text-xs text-[#274059]"
                        >
                          <span className="font-mono font-bold text-[#8C6D46] mr-1.5">
                            {i + 1}.
                          </span>
                          <span>{item.title || 'Sección'}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Submitted Responses */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold text-[#0B436E]">
                      RESPUESTAS RECIBIDAS
                    </p>
                    {formResponses.length === 0 ? (
                      <p className="rounded-xl bg-white border border-[#DCE7F0] p-4 text-xs text-[#52677A] text-center">
                        Este formulario aún no tiene respuestas enviadas. Comparte el enlace para empezar a recopilarlas.
                      </p>
                    ) : (
                      <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
                        {formResponses.map((resp) => (
                          <div
                            key={resp.responseId}
                            className="rounded-xl bg-white border border-[#DCE7F0] p-3.5 space-y-2 text-xs"
                          >
                            <div className="flex items-center justify-between gap-2 text-[11px] text-[#52677A] border-b border-[#EEF4F9] pb-1.5">
                              <span className="font-semibold text-[#0F2740]">
                                {resp.respondentEmail || 'Respuesta registrada'}
                              </span>
                              <span className="font-mono">
                                {resp.lastSubmittedTime
                                  ? new Date(resp.lastSubmittedTime).toLocaleString('es-CO')
                                  : ''}
                              </span>
                            </div>
                            <div className="space-y-1">
                              {Object.entries(resp.answers || {}).map(([qId, ansObj]) => {
                                const vals =
                                  ansObj.textAnswers?.answers
                                    ?.map((a) => a.value)
                                    .filter(Boolean)
                                    .join(', ') || '—';
                                return (
                                  <p key={qId} className="text-[11px] text-[#274059]">
                                    <strong className="text-[#0B436E]">
                                      {questionMap.get(qId) || qId}:{' '}
                                    </strong>
                                    <span>{vals}</span>
                                  </p>
                                );
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl bg-white border border-dashed border-[#B8CEE0] p-6 text-center space-y-1">
                  <p className="text-xs font-semibold text-[#0F2740]">
                    Selecciona un formulario de la lista o crea una nueva encuesta oficial
                  </p>
                  <p className="text-[11px] text-[#52677A]">
                    Podrás visualizar sus preguntas, copiar el enlace para compartir y consultar las respuestas en tiempo real.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mandatory Explicit Confirmation Modal Before Creating a Google Form */}
      {pendingTemplate && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="forms-confirm-title"
          className="fixed inset-0 z-50 bg-[#0F2740]/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div className="bg-white border border-[#DCE7F0] rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-[#FAF6F0] border border-[#E5D7C3] text-[#0B436E] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-[#8C6D46]">
                    Confirmación requerida
                  </p>
                  <h3
                    id="forms-confirm-title"
                    className="font-display text-base font-bold text-[#0F2740]"
                  >
                    ¿Crear nuevo formulario en Google Forms?
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPendingTemplate(null)}
                disabled={creatingForm}
                aria-label="Cerrar confirmación"
                className="p-1.5 rounded-lg text-[#52677A] hover:bg-[#EEF4F9] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#F8FAFC] border border-[#DCE7F0] p-4 space-y-2 text-xs text-[#274059]">
              <p>
                <strong>Formulario:</strong>{' '}
                {pendingTemplate === 'diagnostico'
                  ? 'SERPAT · Instrumento Diagnóstico de Necesidades 5D (MD-PP-01)'
                  : 'SERPAT · Encuesta de Satisfacción Bienestar Laboral (PA-BSL-01)'}
              </p>
              <p>
                Se creará directamente en tu cuenta de Google Forms con preguntas estructuradas para las áreas de SERPAT y las 5 dimensiones del bienestar.
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setPendingTemplate(null)}
                disabled={creatingForm}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#F8FAFC] border border-[#DCE7F0] text-xs font-semibold text-[#52677A] hover:text-[#0F2740] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => void executeConfirmedCreateForm()}
                disabled={creatingForm}
                className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0B436E] hover:bg-[#1A659E] text-white text-xs font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {creatingForm && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{creatingForm ? 'Creando...' : 'Confirmar y crear'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
