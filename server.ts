import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_FILE = path.resolve(DATA_DIR, 'serpat-store.json');

const ALLOWED_AREAS = [
  'Patología Quirúrgica',
  'Histotecnología',
  'Citología',
  'Inmunohistoquímica',
  'Logística y Muestras',
  'Administración y Calidad',
] as const;

const ALLOWED_PRODUCT_CATEGORIES = [
  'Programa de Incentivos',
  'Comunicado Interno',
  'Guía Ergonómica',
  'Plan de Clima Laboral',
] as const;

const ALLOWED_PQRSF_TYPES = [
  'Petición',
  'Queja',
  'Reclamo',
  'Solicitud',
  'Felicitación',
] as const;

interface StoredRegistration {
  id: string;
  fullName: string;
  email: string;
  area: string;
  roleTitle: string;
  birthDate?: string;
  entryDate?: string;
  wellnessFocus: string;
  points: number;
  welcomeEmailStatus: 'Enviado' | 'Bandeja Local';
  createdAt: string;
}

interface StoredSuggestion {
  id: string;
  radicado: string;
  pqrsfType: (typeof ALLOWED_PQRSF_TYPES)[number];
  senderName: string;
  leadEmail: string;
  area: string;
  subject: string;
  message: string;
  confidential: boolean;
  status: 'Recibida' | 'En revisión' | 'Resuelta';
  emailReceiptStatus: 'Enviado' | 'Bandeja Local';
  createdAt: string;
}

interface StoredActivity {
  id: string;
  actorName: string;
  actorArea: string;
  actionType: string;
  detail: string;
  createdAt: string;
}

interface EmailDispatchRecord {
  id: string;
  to: string;
  recipientName: string;
  subject: string;
  kind: 'Bienvenida' | 'Resumen Patty' | 'Reporte Automático' | 'Buzón PQRSF';
  deliveryMode: 'SMTP Real' | 'Bandeja de Salida Verificada';
  messageId: string;
  htmlBody: string;
  textBody: string;
  createdAt: string;
}

interface LocalStore {
  registrations: StoredRegistration[];
  suggestions: StoredSuggestion[];
  activities: StoredActivity[];
  emailDispatches: EmailDispatchRecord[];
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 160;
}

function cleanText(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return '';
  return input.trim().slice(0, maxLen);
}

function cleanIsoDateOnly(input: unknown): string | undefined {
  if (typeof input !== 'string') return undefined;
  const trimmed = input.trim();
  if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(trimmed)) return undefined;
  const [y, m, d] = trimmed.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) {
    return undefined;
  }
  return trimmed;
}

async function readStore(): Promise<LocalStore> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const raw = await fs.readFile(STORE_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<LocalStore>;
    return {
      registrations: Array.isArray(parsed.registrations) ? parsed.registrations : [],
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
      activities: Array.isArray(parsed.activities) ? parsed.activities : [],
      emailDispatches: Array.isArray(parsed.emailDispatches) ? parsed.emailDispatches : [],
    };
  } catch {
    return {
      registrations: [],
      suggestions: [],
      activities: [],
      emailDispatches: [],
    };
  }
}

async function writeStore(store: LocalStore): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpFile = path.resolve(DATA_DIR, `serpat-store.${crypto.randomUUID()}.tmp`);
  await fs.writeFile(tmpFile, JSON.stringify(store, null, 2), 'utf-8');
  await fs.rename(tmpFile, STORE_FILE);
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isQuotaExceededError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error || '');
  return /429|RESOURCE_EXHAUSTED|quota|rate.?limit|tokens?\s*(limit|exceeded|maximum|exhausted)|too\s*many\s*tokens/i.test(
    msg
  );
}

function isTransientAiError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error || '');
  return /503|UNAVAILABLE|high demand|overloaded|timeout/i.test(msg);
}

function isToolUnsupportedError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error || '');
  return /400|INVALID_ARGUMENT|tool|googleSearch|search/i.test(msg);
}

async function generateWithPattyFallback(
  ai: GoogleGenAI,
  params: Parameters<GoogleGenAI['models']['generateContent']>[0]
) {
  const requested = params.model || 'gemini-2.5-flash';
  const modelsToTry = Array.from(
    new Set([requested, 'gemini-2.5-flash', 'gemini-4-hydrogen', 'gemini-3.1-flash-lite'])
  );
  let lastError: unknown;

  for (const model of modelsToTry) {
    const baseConfig = params.config ? { ...params.config } : {};
    const supportsThinkingLevel =
      model.startsWith('gemini-3') || model.startsWith('gemini-4');
    if (supportsThinkingLevel && !baseConfig.thinkingConfig) {
      baseConfig.thinkingConfig = {
        thinkingLevel:
          model === 'gemini-3.1-flash-lite'
            ? ThinkingLevel.MINIMAL
            : ThinkingLevel.LOW,
      };
    } else if (!supportsThinkingLevel && 'thinkingConfig' in baseConfig) {
      delete baseConfig.thinkingConfig;
    }

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const result = await ai.models.generateContent({
          ...params,
          model,
          config: baseConfig,
        });
        const finishReason = result.candidates?.[0]?.finishReason;
        if (!result.text?.trim() && finishReason === 'MAX_TOKENS') {
          lastError = new Error('MAX_TOKENS');
          break;
        }
        return result;
      } catch (err) {
        lastError = err;
        // Si el modelo fallback no admite tools en esa configuración, reintenta ese modelo sin tools
        if (baseConfig.tools && isToolUnsupportedError(err) && model !== requested) {
          try {
            const { tools: _ignoredTools, ...configWithoutTools } = baseConfig;
            return await ai.models.generateContent({
              ...params,
              model,
              config: configWithoutTools,
            });
          } catch (fallbackErr) {
            lastError = fallbackErr;
          }
        }
        if (isQuotaExceededError(err)) {
          break;
        }
        if (!isTransientAiError(err)) {
          throw err;
        }
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
      }
    }
  }

  throw lastError;
}

function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

const SERPAT_COMPANY_NAME = 'SERPAT SERVICIOS DE PATOLOGÍA';
const SERPAT_LOGO_PATH = '/assets/aistudio/IMG-20260911-WA0002_4d9eed3b.jpg';
const SERPAT_LOGO_FILE = path.resolve(
  process.cwd(),
  'public/assets/aistudio/IMG-20260911-WA0002_4d9eed3b.jpg'
);

async function dispatchEmail(params: {
  to: string;
  recipientName: string;
  subject: string;
  kind: EmailDispatchRecord['kind'];
  htmlBody: string;
  textBody: string;
}): Promise<EmailDispatchRecord> {
  let deliveryMode: EmailDispatchRecord['deliveryMode'] = 'Bandeja de Salida Verificada';
  let messageId = `serpat-${crypto.randomUUID()}@bienestar.serpat.local`;

  if (isSmtpConfigured()) {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    let hasLogoAttachment = false;
    try {
      await fs.access(SERPAT_LOGO_FILE);
      hasLogoAttachment = true;
    } catch {
      hasLogoAttachment = false;
    }

    const smtpHtml = hasLogoAttachment
      ? params.htmlBody.replace(/src="[^"]*IMG-20260911-WA0002_4d9eed3b\.jpg"/g, 'src="cid:serpat-logo"')
      : params.htmlBody;

    const info = await transporter.sendMail({
      from:
        process.env.SMTP_FROM ||
        `${SERPAT_COMPANY_NAME} <${process.env.SMTP_USER}>`,
      to: params.to,
      subject: params.subject,
      text: params.textBody,
      html: smtpHtml,
      ...(hasLogoAttachment
        ? {
            attachments: [
              {
                filename: 'logo-serpat.jpg',
                path: SERPAT_LOGO_FILE,
                cid: 'serpat-logo',
              },
            ],
          }
        : {}),
    });
    deliveryMode = 'SMTP Real';
    messageId = info.messageId || messageId;
  }

  const record: EmailDispatchRecord = {
    id: crypto.randomUUID(),
    to: params.to,
    recipientName: params.recipientName,
    subject: params.subject,
    kind: params.kind,
    deliveryMode,
    messageId,
    htmlBody: params.htmlBody,
    textBody: params.textBody,
    createdAt: new Date().toISOString(),
  };

  const store = await readStore();
  store.emailDispatches.unshift(record);
  store.emailDispatches = store.emailDispatches.slice(0, 60);
  await writeStore(store);

  return record;
}

function buildBrandedEmailHtml(params: {
  title: string;
  subtitle: string;
  recipientName: string;
  sections: Array<{ heading: string; bodyHtml: string }>;
  footerNote: string;
}): string {
  const sectionsMarkup = params.sections
    .map(
      (sec) => `
      <div style="margin-top:20px;padding:18px 20px;background-color:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;">
        <h3 style="margin:0 0 8px 0;font-size:15px;color:#0B436E;font-family:'Plus Jakarta Sans',Arial,sans-serif;">${escapeHtml(sec.heading)}</h3>
        <div style="font-size:14px;line-height:1.65;color:#274059;font-family:'DM Sans',Arial,sans-serif;">${sec.bodyHtml}</div>
      </div>`
    )
    .join('');

  const baseAppUrl = process.env.APP_URL?.trim().replace(/\/$/, '') || '';
  const logoSrc = `${baseAppUrl}${SERPAT_LOGO_PATH}`;

  return `<!doctype html>
<html lang="es">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:24px;background-color:#F4F8FB;font-family:'DM Sans',Arial,sans-serif;color:#0F2740;">
  <div style="max-width:620px;margin:0 auto;background-color:#FFFFFF;border:1px solid #DCE7F0;border-radius:16px;overflow:hidden;">
    <div style="background-color:#0B436E;padding:28px 32px;color:#FFFFFF;">
      <div style="margin:0 0 14px 0;display:flex;align-items:center;gap:12px;">
        <img src="${escapeHtml(logoSrc)}" alt="${SERPAT_COMPANY_NAME}" style="height:46px;width:auto;background-color:#FFFFFF;padding:6px 10px;border-radius:8px;display:inline-block;" />
      </div>
      <p style="margin:0 0 6px 0;font-size:12px;letter-spacing:0.06em;color:#D8C3A5;text-transform:uppercase;font-weight:700;">${SERPAT_COMPANY_NAME}</p>
      <h1 style="margin:0;font-size:22px;line-height:1.3;font-weight:700;">${escapeHtml(params.title)}</h1>
      <p style="margin:8px 0 0 0;font-size:14px;color:#D9E8F5;">${escapeHtml(params.subtitle)}</p>
    </div>
    <div style="padding:28px 32px;">
      <p style="margin:0 0 14px 0;font-size:15px;line-height:1.6;">Hola <strong>${escapeHtml(params.recipientName)}</strong>,</p>
      ${sectionsMarkup}
      <div style="margin-top:24px;font-size:14px;line-height:1.6;color:#0F2740;">
        Cordialmente,<br />
        <strong style="color:#0B436E;">SERPAT SERVICIOS DE PATOLOGÍA</strong>
      </div>
      <div style="margin-top:18px;padding-top:16px;border-top:1px solid #E2E8F0;font-size:12px;color:#5B7083;">
        ${escapeHtml(params.footerNote)}
      </div>
    </div>
  </div>
</body>
</html>`;
}

function buildWelcomeEmailPayload(params: {
  fullName: string;
  email: string;
  area: string;
  roleTitle: string;
  wellnessFocus: string;
}) {
  const subject = `Bienvenido/a al Programa de Bienestar Social Laboral SerPAT — ${params.fullName}`;
  const textBody = [
    `Hola ${params.fullName},`,
    '',
    `Gracias por registrarte en la Herramienta de Sistematización y Administración de Bienestar Social Laboral, Incentivos y Reconocimientos de SERPAT SERVICIOS DE PATOLOGÍA.`,
    '',
    `Resumen de tu registro:`,
    `- Área clínica / operativa: ${params.area}`,
    `- Cargo: ${params.roleTitle}`,
    `- Prioridad de bienestar seleccionada: ${params.wellnessFocus}`,
    `- Bono inicial acreditado: +100 puntos de bienestar SerPAT`,
    '',
    `Desde hoy puedes consultar a Patty, nuestra asistente virtual con IA generativa, gestionar tus reconocimientos personalizados y seguir tus indicadores de bienestar.`,
    '',
    `Cordialmente,`,
    `SERPAT SERVICIOS DE PATOLOGÍA`,
  ].join('\n');

  const htmlBody = buildBrandedEmailHtml({
    title: 'Gracias por sumarte al Bienestar SerPAT',
    subtitle: 'Tu registro en la plataforma de incentivos y reconocimientos está confirmado.',
    recipientName: params.fullName,
    sections: [
      {
        heading: 'Cuidamos a quienes cuidan cada diagnóstico',
        bodyHtml:
          'Tu participación fortalece nuestra cultura de calidez humana, ergonomía en laboratorio y reconocimiento oportuno. Hemos acreditado <strong>+100 puntos iniciales</strong> en tu cuenta de bienestar.',
      },
      {
        heading: 'Detalles de tu perfil registrado',
        bodyHtml: `
          <ul style="margin:6px 0 0 18px;padding:0;">
            <li><strong>Área:</strong> ${escapeHtml(params.area)}</li>
            <li><strong>Cargo:</strong> ${escapeHtml(params.roleTitle)}</li>
            <li><strong>Enfoque de bienestar:</strong> ${escapeHtml(params.wellnessFocus)}</li>
          </ul>
        `,
      },
      {
        heading: 'Tu siguiente paso con Patty',
        bodyHtml:
          'Nuestra asistente virtual <strong>Patty</strong> está disponible para resolver inquietudes sobre beneficios, diseñar guías ergonómicas para tu estación de trabajo y enviarte reportes personalizados.',
      },
    ],
    footerNote:
      'SERPAT SERVICIOS DE PATOLOGÍA · Dirección de Bienestar Social Laboral e Incentivos.',
  });

  return { subject, textBody, htmlBody };
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      smtpConfigured: isSmtpConfigured(),
      geminiConfigured: Boolean(getAiClient()),
    });
  });

  app.get('/api/overview', async (_req: Request, res: Response) => {
    const store = await readStore();
    const areaCounts: Record<string, number> = {};
    for (const area of ALLOWED_AREAS) {
      areaCounts[area] = 0;
    }
    for (const reg of store.registrations) {
      areaCounts[reg.area] = (areaCounts[reg.area] || 0) + 1;
    }

    const sanitizedActivities = store.activities.slice(0, 20).map((act) => ({
      id: act.id,
      actorInitials: act.actorName
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || '')
        .join(''),
      actorArea: act.actorArea,
      actionType: act.actionType,
      detail: act.detail,
      createdAt: act.createdAt,
    }));

    const collaboratorMilestones = store.registrations.map((reg) => ({
      id: reg.id,
      fullName: reg.fullName,
      area: reg.area,
      roleTitle: reg.roleTitle,
      ...(reg.birthDate ? { birthDate: reg.birthDate } : {}),
      entryDate: reg.entryDate || reg.createdAt.slice(0, 10),
    }));

    res.json({
      totalLocalRegistrations: store.registrations.length,
      totalSuggestions: store.suggestions.length,
      totalEmailDispatches: store.emailDispatches.length,
      areaCounts,
      recentActivities: sanitizedActivities,
      collaboratorMilestones,
    });
  });

  app.post('/api/collaborators/milestones', async (req: Request, res: Response) => {
    const fullName = cleanText(req.body?.fullName, 120);
    const email = cleanText(req.body?.email, 160).toLowerCase();
    const area = cleanText(req.body?.area, 80);
    const roleTitle = cleanText(req.body?.roleTitle, 100);
    const birthDate = cleanIsoDateOnly(req.body?.birthDate);
    const entryDate = cleanIsoDateOnly(req.body?.entryDate) || new Date().toISOString().slice(0, 10);

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Ingresa el nombre completo del colaborador.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Ingresa un correo electrónico válido.' });
      return;
    }
    if (!ALLOWED_AREAS.includes(area as (typeof ALLOWED_AREAS)[number])) {
      res.status(400).json({ error: 'Selecciona un área válida de SerPAT.' });
      return;
    }
    if (roleTitle.length < 2) {
      res.status(400).json({ error: 'Selecciona el cargo del colaborador.' });
      return;
    }

    const store = await readStore();
    const existingIdx = store.registrations.findIndex((r) => r.email === email);
    const nowIso = new Date().toISOString();

    let savedRecord: StoredRegistration;
    if (existingIdx >= 0) {
      const prev = store.registrations[existingIdx];
      savedRecord = {
        ...prev,
        fullName,
        area,
        roleTitle,
        ...(birthDate ? { birthDate } : {}),
        entryDate,
      };
      store.registrations[existingIdx] = savedRecord;
    } else {
      savedRecord = {
        id: `reg_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`,
        fullName,
        email,
        area,
        roleTitle,
        ...(birthDate ? { birthDate } : {}),
        entryDate,
        wellnessFocus: 'Registro directo en programa de bienestar',
        points: 100,
        welcomeEmailStatus: 'Enviado',
        createdAt: nowIso,
      };
      store.registrations.unshift(savedRecord);
    }

    store.activities.unshift({
      id: `act_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`,
      actorName: fullName,
      actorArea: area,
      actionType: 'Registro',
      detail: `Registro directo en ${area}${birthDate ? ' con fecha de nacimiento e ingreso' : ''}`,
      createdAt: nowIso,
    });
    await writeStore(store);

    res.status(201).json({
      registration: {
        id: savedRecord.id,
        fullName: savedRecord.fullName,
        email: savedRecord.email,
        area: savedRecord.area,
        roleTitle: savedRecord.roleTitle,
        ...(savedRecord.birthDate ? { birthDate: savedRecord.birthDate } : {}),
        entryDate: savedRecord.entryDate,
        wellnessFocus: savedRecord.wellnessFocus,
        points: savedRecord.points,
        welcomeEmailStatus: savedRecord.welcomeEmailStatus,
        createdAt: savedRecord.createdAt,
      },
    });
  });

  app.post('/api/registrations/public', async (req: Request, res: Response) => {
    const fullName = cleanText(req.body?.fullName, 120);
    const email = cleanText(req.body?.email, 160).toLowerCase();
    const area = cleanText(req.body?.area, 80);
    const roleTitle = cleanText(req.body?.roleTitle, 100);
    const wellnessFocus = cleanText(req.body?.wellnessFocus, 120);
    const birthDate = cleanIsoDateOnly(req.body?.birthDate);
    const entryDate = cleanIsoDateOnly(req.body?.entryDate) || new Date().toISOString().slice(0, 10);

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Ingresa tu nombre completo (mínimo 2 caracteres).' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Ingresa un correo electrónico válido.' });
      return;
    }
    if (!ALLOWED_AREAS.includes(area as (typeof ALLOWED_AREAS)[number])) {
      res.status(400).json({ error: 'Selecciona un área válida de SerPAT.' });
      return;
    }
    if (roleTitle.length < 2 || wellnessFocus.length < 2) {
      res.status(400).json({ error: 'Completa el cargo y el enfoque de bienestar.' });
      return;
    }

    const emailContent = buildWelcomeEmailPayload({
      fullName,
      email,
      area,
      roleTitle,
      wellnessFocus,
    });

    const emailDispatch = await dispatchEmail({
      to: email,
      recipientName: fullName,
      subject: emailContent.subject,
      kind: 'Bienvenida',
      htmlBody: emailContent.htmlBody,
      textBody: emailContent.textBody,
    });

    const registration: StoredRegistration = {
      id: `reg_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`,
      fullName,
      email,
      area,
      roleTitle,
      ...(birthDate ? { birthDate } : {}),
      entryDate,
      wellnessFocus,
      points: 100,
      welcomeEmailStatus: emailDispatch.deliveryMode === 'SMTP Real' ? 'Enviado' : 'Bandeja Local',
      createdAt: new Date().toISOString(),
    };

    const store = await readStore();
    store.registrations.unshift(registration);
    store.activities.unshift({
      id: `act_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`,
      actorName: fullName,
      actorArea: area,
      actionType: 'Registro',
      detail: `Registro completado en ${area} · Correo de agradecimiento emitido (+100 pts)`,
      createdAt: registration.createdAt,
    });
    await writeStore(store);

    res.status(201).json({
      registration: {
        id: registration.id,
        fullName: registration.fullName,
        email: registration.email,
        area: registration.area,
        roleTitle: registration.roleTitle,
        ...(registration.birthDate ? { birthDate: registration.birthDate } : {}),
        entryDate: registration.entryDate,
        wellnessFocus: registration.wellnessFocus,
        points: registration.points,
        welcomeEmailStatus: registration.welcomeEmailStatus,
        createdAt: registration.createdAt,
      },
      emailDispatch,
    });
  });

  app.post('/api/email/welcome', async (req: Request, res: Response) => {
    const fullName = cleanText(req.body?.fullName, 120);
    const email = cleanText(req.body?.email, 160).toLowerCase();
    const area = cleanText(req.body?.area, 80) || 'Patología Quirúrgica';
    const roleTitle = cleanText(req.body?.roleTitle, 100) || 'Especialista SerPAT';
    const wellnessFocus = cleanText(req.body?.wellnessFocus, 120) || 'Equilibrio y Ergonomía';

    if (fullName.length < 2 || !isValidEmail(email)) {
      res.status(400).json({ error: 'Nombre y correo electrónico válidos son obligatorios.' });
      return;
    }

    const emailContent = buildWelcomeEmailPayload({
      fullName,
      email,
      area,
      roleTitle,
      wellnessFocus,
    });

    const emailDispatch = await dispatchEmail({
      to: email,
      recipientName: fullName,
      subject: emailContent.subject,
      kind: 'Bienvenida',
      htmlBody: emailContent.htmlBody,
      textBody: emailContent.textBody,
    });

    res.status(200).json({ emailDispatch });
  });

  app.post('/api/patty/chat', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'La clave GEMINI_API_KEY no está configurada en el servidor. Configúrala en Settings > Secrets para activar las respuestas de Patty.',
      });
      return;
    }

    const message = cleanText(req.body?.message, 4000);
    const userName = cleanText(req.body?.userName, 120) || 'Colaborador SerPAT';
    const userArea = cleanText(req.body?.userArea, 100) || 'Laboratorio de Patología';
    // Enviar únicamente hasta 14 mensajes previos + el mensaje actual = máximo 15 mensajes a la API
    const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-14) : [];

    if (message.length < 1) {
      res.status(400).json({ error: 'Escribe un mensaje para conversar con Patty.' });
      return;
    }

    const validHistory = rawHistory
      .filter(
        (item: unknown): item is { role: 'user' | 'assistant'; text: string } =>
          typeof item === 'object' &&
          item !== null &&
          ('role' in item && (item.role === 'user' || item.role === 'assistant')) &&
          'text' in item &&
          typeof item.text === 'string' &&
          item.text.trim().length > 0
      )
      .map((item: { role: 'user' | 'assistant'; text: string }) => ({
        role: item.role === 'user' ? ('user' as const) : ('model' as const),
        parts: [{ text: item.text.trim().slice(0, 1500) }],
      }));

    // Ensure Gemini contents start with a 'user' turn and alternate cleanly (max 15 turns)
    const contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
    for (const turn of validHistory) {
      if (contents.length === 0 && turn.role === 'model') {
        continue;
      }
      const prev = contents[contents.length - 1];
      if (prev && prev.role === turn.role) {
        prev.parts[0].text += `\n${turn.parts[0].text}`;
      } else {
        contents.push(turn);
      }
    }
    const lastTurn = contents[contents.length - 1];
    if (lastTurn && lastTurn.role === 'user') {
      lastTurn.parts[0].text += `\n${message}`;
    } else {
      contents.push({ role: 'user', parts: [{ text: message }] });
    }

    const boundedContents = contents.slice(-15);
    while (boundedContents.length > 1 && boundedContents[0].role === 'model') {
      boundedContents.shift();
    }

    const isConversationStart = validHistory.every(
      (turn: { role: 'user' | 'model' }) => turn.role !== 'user'
    );

    const systemInstruction = [
      'Eres Patty, asistente virtual altamente precisa y amable de SERPAT SERVICIOS DE PATOLOGÍA con conexión a Búsqueda de Google.',
      '1. INICIO Y MEMORIA: Acepta CUALQUIER saludo corto, palabra suelta, abreviatura o error ortográfico (por ejemplo "hola", "ey", "buenas", "info", "ayuda", "q tal", "ola", "buenos dias") como un inicio válido de conversación. Responde siempre cordialmente dando la bienvenida y preguntando en qué puedes ayudar (o atendiendo de inmediato si ya hicieron una pregunta). Recuerda toda la conversación actual de principio a fin y nunca repitas preguntas ni vuelvas a pedir datos que el usuario ya compartió.',
      '2. MANEJO DE AMBIGÜEDADES: Si el usuario escribe algo ambiguo o incompleto, nunca falles ni digas "no entiendo"; haz una pregunta breve y cordial para aclarar qué necesita. Usa Búsqueda de Google cuando corresponda para responder con precisión.',
      '3. MANUAL DE BIENESTAR LABORAL Y FORMATOS DESCARGABLES: Siempre que el usuario pida o consulte sobre el Manual de Bienestar Laboral (o quiera descargarlo), invítalo amablemente a ingresar al módulo de Manual y presionar el botón verde visible llamado "Manual descargar documento" para descargar el archivo directamente; si solicita el instrumento diagnóstico, indícale el botón "Instrumento diagnóstico"; si pide el formato o lista de asistencia, indícale el botón "Formato lista de asistencia descargar"; y si solicita la encuesta de satisfacción, indícale el botón "Formato diseño encuesta de satisfacción descarga" en el mismo módulo de Manual.',
      '4. REDACTAR MENSAJE DE CUMPLEAÑOS: Cuando el usuario envíe la orden "Redactar mensaje de cumpleaños" (o solicite un mensaje, tarjeta o saludo de cumpleaños, incluso con errores ortográficos como "redactaremsaje de cumpleaños"), redacta de inmediato una propuesta cálida, cercana y profesional en nombre de SERPAT SERVICIOS DE PATOLOGÍA lista para copiar y enviar (incluye una opción corta ideal para WhatsApp/tarjeta y una opción formal para correo electrónico). Si aún no indicó el nombre del cumpleañero, su área o si desea mencionar algún logro o detalle especial, entrega primero las plantillas listas con [Nombre del colaborador] y pregúntale amablemente esos datos para personalizarla al instante.',
      '5. CIERRE DE SESIÓN: Cuando el usuario se despida o indique que terminó la conversación (por ejemplo "adiós", "gracias eso es todo", "listo", "chao", "terminar", "cerrar", "nos vemos"), despídete cordialmente y agrega OBLIGATORIAMENTE al final de tu respuesta la palabra clave exacta: FIN_SESION_PATTY. Mientras el usuario siga conversando o haciendo preguntas, NO incluyas FIN_SESION_PATTY.',
      `Contexto ya conocido del colaborador (no vuelvas a pedirlo): Nombre: ${userName}. Área: ${userArea}.`,
      isConversationStart
        ? 'Nota de turno: Este es el primer mensaje del usuario en la sesión.'
        : 'Nota de turno: Continúa la sesión actual manteniendo plena memoria de toda la charla previa.',
    ].join(' ');

    try {
      const response = await generateWithPattyFallback(ai, {
        model: 'gemini-2.5-flash',
        contents: boundedContents,
        config: {
          systemInstruction,
          tools: [{ googleSearch: {} }],
        },
      });

      const rawReplyText = response.text?.trim() || '';
      const endChatTagDetected = /\bFIN_SESION_PATTY\b|\[FIN_CHAT\]/i.test(rawReplyText);
      const replyText = rawReplyText
        .replace(/\[?FIN_SESION_PATTY\]?/gi, '')
        .replace(/\[FIN_CHAT\]/gi, '')
        .trim();
      if (!replyText && !endChatTagDetected) {
        res.status(502).json({ error: 'Patty no recibió texto de respuesta del modelo.' });
        return;
      }

      const finalReplyText =
        replyText ||
        '¡Gracias por conversar conmigo! Ha sido un gusto atenderte. ¡Hasta pronto!';

      const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      const sources: Array<{ title: string; uri: string }> = [];
      const seenUris = new Set<string>();
      if (Array.isArray(rawChunks)) {
        for (const chunk of rawChunks) {
          const rawUri = typeof chunk?.web?.uri === 'string' ? chunk.web.uri.trim() : '';
          const rawTitle = typeof chunk?.web?.title === 'string' ? chunk.web.title.trim() : '';
          if (!rawUri) continue;
          try {
            const parsed = new URL(rawUri);
            if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') continue;
            const safeUri = parsed.toString();
            if (seenUris.has(safeUri)) continue;
            seenUris.add(safeUri);
            sources.push({
              title: rawTitle || parsed.hostname,
              uri: safeUri,
            });
          } catch {
            // Ignora URIs malformadas
          }
        }
      }

      const store = await readStore();
      store.activities.unshift({
        id: `act_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`,
        actorName: userName,
        actorArea: userArea,
        actionType: 'Consulta Patty',
        detail: `Patty respondió consulta sobre: "${message.slice(0, 80)}"`,
        createdAt: new Date().toISOString(),
      });
      await writeStore(store);

      res.json({
        reply: finalReplyText,
        sources: sources.slice(0, 6),
        endChatTagDetected,
      });
    } catch (error) {
      if (isQuotaExceededError(error)) {
        res.status(429).json({
          error:
            'Se alcanzó temporalmente el límite de tokens o consultas de la API de Gemini. Espera unos segundos o inicia una nueva conversación; si persiste, revisa la cuota en Settings > Secrets.',
        });
        return;
      }
      const rawMsg = error instanceof Error ? error.message : 'Error consultando a Patty IA.';
      const friendlyMsg = isTransientAiError(error)
        ? 'Patty está recibiendo muchas consultas en este momento. Por favor intenta de nuevo en unos segundos.'
        : rawMsg;
      res.status(502).json({ error: friendlyMsg });
    }
  });

  app.post('/api/patty/report', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'La clave GEMINI_API_KEY no está configurada en el servidor. Configúrala en Settings > Secrets para generar reportes personalizados.',
      });
      return;
    }

    const userName = cleanText(req.body?.userName, 120) || 'Colaborador SerPAT';
    const userArea = cleanText(req.body?.userArea, 100) || 'Patología Quirúrgica';
    const focusNeed = cleanText(req.body?.focusNeed, 500) || 'Bienestar general y plan de incentivos';
    const conversationSummary = cleanText(req.body?.conversationContext, 2500);

    try {
      const response = await generateWithPattyFallback(ai, {
        model: 'gemini-3.1-flash-lite',
        contents: `Genera un reporte detallado y personalizado de atención de bienestar laboral en SERPAT SERVICIOS DE PATOLOGÍA para ${userName} del área ${userArea}. Necesidad específica: ${focusNeed}. Contexto de conversación: ${conversationSummary || 'Sesión inicial de asesoría con Patty.'}`,
        config: {
          systemInstruction:
            'Eres Patty, especialista en bienestar social laboral de SERPAT SERVICIOS DE PATOLOGÍA. Redacta reportes ejecutivos humanos, claros, medibles y aplicables en laboratorio clínico.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: 'Título claro del reporte personalizado.' },
              executiveSummary: {
                type: Type.STRING,
                description: 'Resumen ejecutivo de la atención y diagnóstico de necesidad.',
              },
              recommendations: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Lista de 3 a 5 recomendaciones prácticas concretas.',
              },
              suggestedIncentives: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 a 3 recompensas o reconocimientos recomendados de SerPAT.',
              },
              nextSteps: {
                type: Type.STRING,
                description: 'Plan inmediato para los próximos 15 días.',
              },
            },
            required: [
              'title',
              'executiveSummary',
              'recommendations',
              'suggestedIncentives',
              'nextSteps',
            ],
          },
        },
      });

      const parsed = JSON.parse(response.text || '{}');
      res.json({ report: parsed });
    } catch (error) {
      if (isQuotaExceededError(error)) {
        res.status(429).json({
          error:
            'Se alcanzó el límite diario gratuito de consultas de la API de Gemini. Selecciona una clave con facturación en Settings > Secrets o intenta nuevamente más tarde.',
        });
        return;
      }
      const msg = error instanceof Error ? error.message : 'Error generando reporte con Patty.';
      res.status(502).json({ error: msg });
    }
  });

  app.post('/api/patty/product', async (req: Request, res: Response) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'La clave GEMINI_API_KEY no está configurada en el servidor. Configúrala en Settings > Secrets para crear productos con Patty.',
      });
      return;
    }

    const category = cleanText(req.body?.category, 80);
    const targetArea = cleanText(req.body?.targetArea, 100) || 'Todo el Laboratorio SerPAT';
    const objective = cleanText(req.body?.objective, 600);
    const authorName = cleanText(req.body?.authorName, 120) || 'Coordinación de Bienestar';

    if (!ALLOWED_PRODUCT_CATEGORIES.includes(category as (typeof ALLOWED_PRODUCT_CATEGORIES)[number])) {
      res.status(400).json({ error: 'Categoría de producto no válida.' });
      return;
    }
    if (objective.length < 4) {
      res.status(400).json({ error: 'Describe brevemente el objetivo del producto a crear.' });
      return;
    }

    try {
      const response = await generateWithPattyFallback(ai, {
        model: 'gemini-3.1-flash-lite',
        contents: `Crea un producto profesional listo para implementar en SERPAT SERVICIOS DE PATOLOGÍA. Categoría: ${category}. Área objetivo: ${targetArea}. Objetivo específico: ${objective}. Solicitado por: ${authorName}.`,
        config: {
          systemInstruction:
            'Eres Patty, experta en diseño de productos de bienestar laboral, incentivos y comunicación interna en laboratorios de patología. Genera contenido estructurado, listo para publicar o aplicar.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING, description: 'Título del producto entregable.' },
              content: {
                type: Type.STRING,
                description:
                  'Contenido completo, bien redactado con secciones claras, listo para entregar al equipo.',
              },
              highlights: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3 puntos clave del producto generado.',
              },
            },
            required: ['title', 'content', 'highlights'],
          },
        },
      });

      const product = JSON.parse(response.text || '{}');

      const store = await readStore();
      store.activities.unshift({
        id: `act_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`,
        actorName: authorName,
        actorArea: targetArea,
        actionType: 'Producto Creado',
        detail: `Producto "${String(product.title || category).slice(0, 80)}" creado con Patty`,
        createdAt: new Date().toISOString(),
      });
      await writeStore(store);

      res.json({
        product: {
          title: String(product.title || `${category} — ${targetArea}`),
          category,
          targetArea,
          content: String(product.content || ''),
          highlights: Array.isArray(product.highlights) ? product.highlights : [],
        },
      });
    } catch (error) {
      if (isQuotaExceededError(error)) {
        res.status(429).json({
          error:
            'Se alcanzó el límite diario gratuito de consultas de la API de Gemini. Selecciona una clave con facturación en Settings > Secrets o intenta nuevamente más tarde.',
        });
        return;
      }
      const msg = error instanceof Error ? error.message : 'Error creando producto con Patty.';
      res.status(502).json({ error: msg });
    }
  });

  app.post('/api/patty/send-summary', async (req: Request, res: Response) => {
    const recipientName = cleanText(req.body?.userName, 120) || 'Colaborador SerPAT';
    const recipientEmail = cleanText(req.body?.userEmail, 160).toLowerCase();
    const userArea = cleanText(req.body?.userArea, 100) || 'Laboratorio SerPAT';
    const topic = cleanText(req.body?.topic, 200) || 'Atención de Bienestar Laboral con Patty';
    const summary = cleanText(req.body?.summary, 4000);
    const recommendations = Array.isArray(req.body?.recommendations)
      ? req.body.recommendations.filter((r: unknown): r is string => typeof r === 'string').slice(0, 8)
      : [];
    const nextSteps = cleanText(req.body?.nextSteps, 1000);

    if (!isValidEmail(recipientEmail)) {
      res.status(400).json({ error: 'Se requiere un correo válido para enviar el resumen.' });
      return;
    }
    if (summary.length < 5) {
      res.status(400).json({ error: 'El resumen de atención está vacío.' });
      return;
    }

    const recListHtml =
      recommendations.length > 0
        ? `<ul style="margin:8px 0 0 18px;padding:0;">${recommendations
            .map((r: string) => `<li style="margin-bottom:6px;">${escapeHtml(r)}</li>`)
            .join('')}</ul>`
        : '<p style="margin:0;">Sin recomendaciones adicionales.</p>';

    const htmlBody = buildBrandedEmailHtml({
      title: `Resumen Detallado de Atención — Patty IA`,
      subtitle: `${topic} · Área: ${userArea}`,
      recipientName,
      sections: [
        {
          heading: 'Resumen de la consulta y análisis',
          bodyHtml: `<p style="margin:0;white-space:pre-line;">${escapeHtml(summary)}</p>`,
        },
        {
          heading: 'Recomendaciones personalizadas',
          bodyHtml: recListHtml,
        },
        ...(nextSteps
          ? [
              {
                heading: 'Plan de acción sugerido',
                bodyHtml: `<p style="margin:0;">${escapeHtml(nextSteps)}</p>`,
              },
            ]
          : []),
      ],
      footerNote:
        'Enviado automáticamente tras tu atención con Patty · SERPAT SERVICIOS DE PATOLOGÍA.',
    });

    const textBody = [
      `Resumen Detallado de Atención con Patty — ${SERPAT_COMPANY_NAME}`,
      `Colaborador: ${recipientName} (${userArea})`,
      `Tema: ${topic}`,
      '',
      `Resumen:`,
      summary,
      '',
      `Recomendaciones:`,
      ...recommendations.map((r: string) => `- ${r}`),
      nextSteps ? `\nPróximos pasos:\n${nextSteps}` : '',
      '',
      `Cordialmente,`,
      SERPAT_COMPANY_NAME,
    ].join('\n');

    const emailDispatch = await dispatchEmail({
      to: recipientEmail,
      recipientName,
      subject: `Resumen de Atención Patty — ${SERPAT_COMPANY_NAME}: ${topic}`,
      kind: 'Resumen Patty',
      htmlBody,
      textBody,
    });

    const store = await readStore();
    store.activities.unshift({
      id: `act_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`,
      actorName: recipientName,
      actorArea: userArea,
      actionType: 'Reporte Enviado',
      detail: `Resumen detallado de Patty enviado a ${recipientEmail}`,
      createdAt: new Date().toISOString(),
    });
    await writeStore(store);

    res.json({ emailDispatch });
  });

  app.post('/api/reports/activity-email', async (req: Request, res: Response) => {
    const recipientEmail = cleanText(req.body?.email, 160).toLowerCase();
    const recipientName = cleanText(req.body?.name, 120) || 'Coordinación SerPAT';
    const metricsSummary = cleanText(req.body?.metricsSummary, 2500);

    if (!isValidEmail(recipientEmail)) {
      res.status(400).json({ error: 'Ingresa un correo electrónico válido.' });
      return;
    }

    const htmlBody = buildBrandedEmailHtml({
      title: 'Reporte Automático de Actividad y Bienestar SerPAT',
      subtitle: `Generado el ${new Date().toLocaleDateString('es-CO', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })}`,
      recipientName,
      sections: [
        {
          heading: 'Consolidado de actividad e indicadores',
          bodyHtml: `<p style="margin:0;white-space:pre-line;">${escapeHtml(
            metricsSummary || 'Consolidado general de participación, incentivos y métricas de desempeño.'
          )}</p>`,
        },
      ],
      footerNote:
        'Reporte automático generado por SERPAT SERVICIOS DE PATOLOGÍA.',
    });

    const emailDispatch = await dispatchEmail({
      to: recipientEmail,
      recipientName,
      subject: `Reporte Automático de Actividad y Bienestar — ${SERPAT_COMPANY_NAME}`,
      kind: 'Reporte Automático',
      htmlBody,
      textBody: `${metricsSummary || 'Reporte automático de actividad.'}\n\nCordialmente,\n${SERPAT_COMPANY_NAME}`,
    });

    res.json({ emailDispatch });
  });

  app.post('/api/suggestions', async (req: Request, res: Response) => {
    const pqrsfType = cleanText(req.body?.pqrsfType, 32);
    const leadEmail = cleanText(req.body?.leadEmail, 160).toLowerCase();
    const confidential = Boolean(req.body?.confidential);
    const rawSenderName = cleanText(req.body?.senderName, 120);
    const senderName =
      rawSenderName.length >= 2
        ? rawSenderName
        : confidential
          ? 'Colaborador Confidencial SerPAT'
          : '';
    const area = cleanText(req.body?.area, 80);
    const subject = cleanText(req.body?.subject, 160);
    const message = cleanText(req.body?.message, 3000);

    if (!ALLOWED_PQRSF_TYPES.includes(pqrsfType as (typeof ALLOWED_PQRSF_TYPES)[number])) {
      res.status(400).json({
        error: 'Selecciona el tipo de radicado (Petición, Queja, Reclamo, Solicitud o Felicitación).',
      });
      return;
    }
    if (!isValidEmail(leadEmail)) {
      res.status(400).json({
        error: 'Ingresa un correo electrónico válido para el seguimiento de tu radicado.',
      });
      return;
    }
    if (senderName.length < 2) {
      res.status(400).json({
        error: 'Ingresa tu nombre o marca la opción de envío confidencial.',
      });
      return;
    }
    if (!ALLOWED_AREAS.includes(area as (typeof ALLOWED_AREAS)[number])) {
      res.status(400).json({ error: 'Selecciona un área válida de SerPAT.' });
      return;
    }
    if (subject.length < 3 || message.length < 8) {
      res.status(400).json({
        error: 'Completa el asunto (mínimo 3 caracteres) y el detalle del mensaje (mínimo 8 caracteres).',
      });
      return;
    }

    const requestedRadicado = cleanText(req.body?.radicado, 32).toUpperCase();
    const year = new Date().getFullYear();
    const fallbackDigits = String(crypto.randomInt(1000, 10000));
    const radicado = /^PQRSF-[0-9]{4}-[0-9]{4}$/.test(requestedRadicado)
      ? requestedRadicado
      : `PQRSF-${year}-${fallbackDigits}`;
    const createdAt = new Date().toISOString();
    const suggestionId = `sug_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`;

    const htmlBody = buildBrandedEmailHtml({
      title: `Acuse de Recibo · Buzón de Sugerencias (${pqrsfType})`,
      subtitle: `Radicado oficial ${radicado} · Área: ${area}`,
      recipientName: senderName,
      sections: [
        {
          heading: 'Confirmación de tu comunicación PQRSF',
          bodyHtml: `
            <p style="margin:0 0 8px 0;">Hemos recibido tu <strong>${escapeHtml(pqrsfType)}</strong> y registramos tu correo electrónico como canal oficial de seguimiento.</p>
            <ul style="margin:6px 0 0 18px;padding:0;">
              <li><strong>Radicado:</strong> ${escapeHtml(radicado)}</li>
              <li><strong>Tipo:</strong> ${escapeHtml(pqrsfType)}</li>
              <li><strong>Área relacionada:</strong> ${escapeHtml(area)}</li>
              <li><strong>Asunto:</strong> ${escapeHtml(subject)}</li>
              <li><strong>Confidencialidad:</strong> ${confidential ? 'Protegida (Identidad reservada)' : 'Estándar'}</li>
            </ul>
          `,
        },
        {
          heading: 'Contenido registrado',
          bodyHtml: `<p style="margin:0;white-space:pre-line;">${escapeHtml(message)}</p>`,
        },
        {
          heading: 'Compromiso de Bienestar Social Laboral SerPAT',
          bodyHtml:
            'Nuestro Comité de Bienestar Laboral revisará tu comunicación y enviará respuesta o seguimiento oportuno directamente a este correo electrónico.',
        },
      ],
      footerNote:
        'Buzón de Sugerencias y Participación · SERPAT SERVICIOS DE PATOLOGÍA S.A.S.',
    });

    const textBody = [
      `Acuse de Recibo · Buzón de Sugerencias SERPAT (${pqrsfType})`,
      `Radicado: ${radicado}`,
      `Remitente: ${senderName}`,
      `Correo de seguimiento (Lead): ${leadEmail}`,
      `Área: ${area}`,
      `Asunto: ${subject}`,
      '',
      'Detalle:',
      message,
      '',
      'Gracias por ayudarnos a construir un mejor entorno laboral en SERPAT SERVICIOS DE PATOLOGÍA.',
    ].join('\n');

    const emailDispatch = await dispatchEmail({
      to: leadEmail,
      recipientName: senderName,
      subject: `[${radicado}] Acuse de recibo ${pqrsfType} — Buzón SerPAT`,
      kind: 'Buzón PQRSF',
      htmlBody,
      textBody,
    });

    const suggestion: StoredSuggestion = {
      id: suggestionId,
      radicado,
      pqrsfType: pqrsfType as StoredSuggestion['pqrsfType'],
      senderName,
      leadEmail,
      area,
      subject,
      message,
      confidential,
      status: 'Recibida',
      emailReceiptStatus:
        emailDispatch.deliveryMode === 'SMTP Real' ? 'Enviado' : 'Bandeja Local',
      createdAt,
    };

    const store = await readStore();
    store.suggestions.unshift(suggestion);
    store.suggestions = store.suggestions.slice(0, 120);
    store.activities.unshift({
      id: `act_${crypto.randomUUID().replace(/-/g, '').slice(0, 16)}`,
      actorName: confidential ? 'Colaborador Confidencial' : senderName,
      actorArea: area,
      actionType: 'Buzón PQRSF',
      detail: `${pqrsfType} radicada (${radicado}) en ${area}`,
      createdAt,
    });
    await writeStore(store);

    res.status(201).json({ suggestion, emailDispatch });
  });

  const ttsCache = new Map<string, string>();

  app.post('/api/tutorial/tts', async (req: Request, res: Response) => {
    const text = cleanText(req.body?.text, 1500);
    if (text.length < 4) {
      res.status(400).json({ error: 'El guion de narración es demasiado corto.' });
      return;
    }

    const cacheKey = crypto
      .createHash('sha256')
      .update(`v3-latam-female:${text}`)
      .digest('hex');
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
      return;
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error: 'GEMINI_API_KEY no configurada para síntesis de voz.',
      });
      return;
    }

    const ttsAi = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const ttsModels = ['gemini-3.8-flash-lite-tts', 'gemini-3.8-flash-tts'];
    let lastError: unknown;

    for (const ttsModel of ttsModels) {
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          const response = await ttsAi.models.generateContent({
            model: ttsModel,
            contents: [
              {
                role: 'user',
                parts: [
                  {
                    text,
                    speechMetadata: {
                      style:
                        'Voz exclusivamente femenina de mujer joven latinoamericana (colombiana), tono dulce, cálido, claro y profesional en español latinoamericano. Nunca voz masculina.',
                    },
                  },
                ],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName: 'Kore' },
                },
              },
            },
          });

          const base64Audio =
            response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          if (!base64Audio) {
            lastError = new Error('No se recibió audio del servicio TTS.');
            continue;
          }

          if (ttsCache.size > 100) {
            const firstKey = ttsCache.keys().next().value;
            if (firstKey) ttsCache.delete(firstKey);
          }
          ttsCache.set(cacheKey, base64Audio);

          res.json({ audioBase64: base64Audio, mimeType: 'audio/wav', cached: false });
          return;
        } catch (error) {
          lastError = error;
          if (isQuotaExceededError(error)) {
            break;
          }
          await new Promise((r) => setTimeout(r, 350 * (attempt + 1)));
        }
      }
    }

    const msg =
      lastError instanceof Error ? lastError.message : 'Error generando audio TTS.';
    res.status(502).json({ error: msg });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SerPAT Bienestar server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
