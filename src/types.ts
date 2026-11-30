import heroSerpatWellnessImg from './assets/images/hero_serpat_wellness_1795474065615.jpg';
import incentivesRecognitionImg from './assets/images/incentives_recognition_moment_1795474065511.jpg';
import labManFriendlyImg from './assets/images/dimension_social_serpat_1795557629702.jpg';

export const SERPAT_AREAS = [
  'Patología Quirúrgica',
  'Histotecnología',
  'Citología',
  'Inmunohistoquímica',
  'Logística y Muestras',
  'Administración y Calidad',
] as const;

export type SerpatArea = (typeof SERPAT_AREAS)[number];

export const SERPAT_CARGOS = [
  'Médico Patólogo',
  'Citohistotecnólogo / Histotecnólogo',
  'Citotecnólogo',
  'Auxiliar de Laboratorio',
  'Bacteriólogo / Microbiólogo',
  'Coordinador de Calidad y Bioseguridad',
  'Auxiliar Administrativo / Facturación',
  'Logística y Transporte de Muestras',
  'Otro',
] as const;

export interface RegisteredWorkerInfo {
  nombre: string;
  correo: string;
  telefono: string;
  cargo: string;
  area: string;
  fechaNacimiento?: string;
  fechaIngreso?: string;
}

export interface CollaboratorMilestone {
  id: string;
  fullName: string;
  area: string;
  roleTitle: string;
  birthDate?: string;
  entryDate?: string;
}

export type SectionId =
  | 'inicio'
  | 'presentacion'
  | 'manual'
  | 'programa_anual'
  | 'registro'
  | 'incentivos'
  | 'patty'
  | 'reportes'
  | 'calendario'
  | 'buzon';

export const PQRSF_TYPES = [
  'Petición',
  'Queja',
  'Reclamo',
  'Solicitud',
  'Felicitación',
] as const;

export type PqrsfType = (typeof PQRSF_TYPES)[number];
export type SuggestionStatus = 'Recibida' | 'En revisión' | 'Resuelta';

export interface SuggestionRecord {
  id: string;
  ownerUid?: string;
  radicado: string;
  pqrsfType: PqrsfType;
  senderName: string;
  leadEmail: string;
  area: SerpatArea;
  subject: string;
  message: string;
  confidential: boolean;
  status: SuggestionStatus;
  emailReceiptStatus: 'Enviado' | 'Bandeja Local';
  createdAt: string;
  updatedAt?: string;
}

export interface RegistrationRecord {
  id: string;
  ownerUid?: string;
  fullName: string;
  email: string;
  area: SerpatArea;
  roleTitle: string;
  phone?: string;
  birthDate?: string;
  entryDate?: string;
  wellnessFocus: string;
  welcomeEmailStatus: 'Enviado' | 'Bandeja Local';
  points: number;
  createdAt: string;
}

export interface RewardItem {
  id: string;
  ownerUid?: string;
  title: string;
  category:
    | 'Salud y Descanso'
    | 'Formación Clínica'
    | 'Bienestar Familiar'
    | 'Reconocimiento';
  pointsCost: number;
  description: string;
  active: boolean;
}

export interface RewardRedemption {
  id: string;
  ownerUid: string;
  employeeName: string;
  employeeEmail: string;
  rewardId: string;
  rewardTitle: string;
  pointsSpent: number;
  status: 'Solicitado' | 'Aprobado' | 'Entregado';
  createdAt: string;
}

export interface PerformanceMetric {
  id: string;
  ownerUid?: string;
  collaboratorName: string;
  area: SerpatArea;
  period: string;
  diagnosticPrecision: number;
  timelyDelivery: number;
  biosafetyCompliance: number;
  teamworkScore: number;
  computedPoints: number;
  recommendedReward: string;
  createdAt: string;
}

export interface PattySessionRecord {
  id: string;
  ownerUid?: string;
  userName: string;
  userEmail: string;
  topic: string;
  summary: string;
  recommendations: string[];
  reportType: 'Consulta Rápida' | 'Reporte Personalizado' | 'Producto Creado';
  emailedToUser: boolean;
  createdAt: string;
}

export interface WellnessProduct {
  id: string;
  ownerUid?: string;
  title: string;
  category:
    | 'Programa de Incentivos'
    | 'Comunicado Interno'
    | 'Guía Ergonómica'
    | 'Plan de Clima Laboral';
  targetArea: string;
  content: string;
  highlights?: string[];
  createdByName: string;
  createdAt: string;
}

export interface ActivityLogRecord {
  id: string;
  actorName: string;
  actorArea: string;
  actionType: string;
  detail: string;
  createdAt: string;
}

export interface EmailDispatchRecord {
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

export const DEFAULT_REWARDS: RewardItem[] = [
  {
    id: 'rew-dia-salud',
    title: 'Día Libre Remunerado Salud SerPAT',
    category: 'Salud y Descanso',
    pointsCost: 450,
    description:
      'Jornada completa remunerada para descanso personal, chequeo preventivo o tiempo familiar sin afectar vacaciones.',
    active: true,
  },
  {
    id: 'rew-fisioterapia',
    title: 'Sesión Ergonómica y Descarga Cervical',
    category: 'Salud y Descanso',
    pointsCost: 220,
    description:
      'Atención fisioterapéutica enfocada en especialistas de microscopía, microtomía y digitación prolongada.',
    active: true,
  },
  {
    id: 'rew-formacion',
    title: 'Beca Curso en Patología Digital e IHQ',
    category: 'Formación Clínica',
    pointsCost: 600,
    description:
      'Acceso certificado a actualización clínica en técnicas histológicas, citología líquida o patología digital.',
    active: true,
  },
  {
    id: 'rew-familiar',
    title: 'Bono Bienestar Familiar y Desayuno',
    category: 'Bienestar Familiar',
    pointsCost: 300,
    description:
      'Tarjeta de bienestar familiar para compartir una experiencia gastronómica o recreativa el fin de semana.',
    active: true,
  },
  {
    id: 'rew-excelencia',
    title: 'Reconocimiento Excelencia Diagnóstica',
    category: 'Reconocimiento',
    pointsCost: 180,
    description:
      'Mención institucional firmada por Dirección Médica + kit ergonómico de escritorio en tono arena SerPAT.',
    active: true,
  },
];

export const ADMIN_EMAIL = 'serpatlaboratorio4@gmail.com';
export const SERPAT_LOGO_URL = '/assets/aistudio/IMG-20260911-WA0002_4d9eed3b.jpg';
export const HERO_IMAGE_URL = heroSerpatWellnessImg;
export const PATTY_AVATAR_URL =
  '/assets/aistudio/Profesional_de_laboratorio_saludando-1_7af9c8be.png';
export const MEDICA_TUTORIAL_URL =
  '/assets/aistudio/M_dica_con_bata_blanca_y_sonriendo_dc1b0840.png';
export const RECOGNITION_IMAGE_URL = incentivesRecognitionImg;
export const LAB_MAN_FRIENDLY_IMAGE_URL = labManFriendlyImg;
export const CHARACTER_SHEET_URL = '/assets/aistudio/Hoja_de_personaje__cient_fica_en_acci_n_25de9fa1.png';
export const MANUAL_COVER_SHEET_URL =
  '/assets/aistudio/Screenshot_2026-11-23-18-17-34-394_com.google.android.apps.docs.editors.sheets_0fe0d5e4.jpg';
export const MANUAL_INTRO_IMAGE_URL = '/assets/aistudio/image_23f95212.png';
export const MANUAL_OBJETIVOS_SHEET_URL =
  '/assets/aistudio/Screenshot_2026-11-23-18-22-15-733_com.google.android.apps.docs.editors.sheets_6769a348.jpg';
export const MANUAL_ALCANCE_SHEET_URL =
  '/assets/aistudio/Screenshot_2026-11-23-18-22-20-170_com.google.android.apps.docs.editors.sheets_3fe16a6e.jpg';
export const MANUAL_DEFINICIONES_SHEET_URL =
  '/assets/aistudio/Screenshot_2026-11-23-18-22-50-615_com.google.android.apps.docs.editors.sheets_2899f8e1.jpg';
export const MANUAL_NORMOGRAMA_SHEET_URL =
  '/assets/aistudio/Screenshot_2026-11-24-16-05-12-131_com.google.android.apps.docs.editors.sheets_621e340e.jpg';
export const MANUAL_RESPONSABLES_SHEET_URL =
  '/assets/aistudio/Screenshot_2026-11-24-16-09-44-275_com.google.android.apps.docs.editors.sheets_c55e88b3.jpg';
export const MANUAL_WALKING_SCIENTIST_URL =
  '/assets/aistudio/ChatGPT_Image_11_sept_2026__14_48_35_19b79d19.png';
export const APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbxBtldr63ak_6PVcQzahO1EW198zXhqcnN8XkoAbPHSZQR3_xtQpjEuuQAClnYquXG_/exec';
