import type { CollaboratorMilestone } from '../types';

export type ColombiaDateCategory =
  | 'festivo'
  | 'bienestar-laboral'
  | 'salud-patologia'
  | 'cultural';

export interface ColombiaSpecialDate {
  id: string;
  dateIso: string; // YYYY-MM-DD
  year: number;
  month: number; // 0-11
  day: number; // 1-31
  title: string;
  category: ColombiaDateCategory;
  isNationalHoliday: boolean;
  legalOrCulturalRef: string;
  description: string;
  serpatTip: string;
}

export interface CalendarAlertItem {
  id: string;
  dateIso: string;
  title: string;
  subtitle: string;
  daysUntil: number;
  source: 'colombia' | 'colaborador';
  category: ColombiaDateCategory | 'cumpleanos' | 'aniversario';
  legalOrCulturalRef: string;
  description: string;
}

export const COLOMBIA_MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
] as const;

export const COLOMBIA_WEEKDAYS_MON_FIRST = [
  'Lun',
  'Mar',
  'Mié',
  'Jue',
  'Vie',
  'Sáb',
  'Dom',
] as const;

export function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatDateIso(year: number, month0: number, day: number): string {
  return `${year}-${pad2(month0 + 1)}-${pad2(day)}`;
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * Anonymous Gregorian Computus algorithm: returns Easter Sunday (UTC/local calendar date).
 */
export function getEasterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3=March, 4=April
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

function addDays(base: Date, days: number): Date {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 12, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d;
}

/**
 * Ley 51 de 1983 (Ley Emiliani): moves eligible holidays to the following Monday
 * if they do not fall on a Monday.
 */
export function toLeyEmilianiMonday(date: Date): Date {
  const dayOfWeek = date.getDay(); // 0=Sun, 1=Mon, ...
  const offset = (8 - dayOfWeek) % 7;
  return addDays(date, offset);
}

/**
 * Finds the N-th weekday (0=Sun..6=Sat) inside a given year and month (0-11).
 */
export function getNthWeekdayOfMonth(
  year: number,
  month0: number,
  weekday: number,
  nth: number
): Date {
  const firstDay = new Date(year, month0, 1, 12, 0, 0, 0);
  const diff = (weekday - firstDay.getDay() + 7) % 7;
  const day = 1 + diff + (nth - 1) * 7;
  return new Date(year, month0, day, 12, 0, 0, 0);
}

/**
 * Returns the complete updated list of Colombian official holidays,
 * workplace wellness dates, pathology/health dates, and national cultural dates for any year.
 */
export function getColombiaSpecialDates(year: number): ColombiaSpecialDate[] {
  const events: ColombiaSpecialDate[] = [];

  const pushDate = (
    date: Date,
    item: Omit<ColombiaSpecialDate, 'dateIso' | 'year' | 'month' | 'day'>
  ) => {
    const y = date.getFullYear();
    const m = date.getMonth();
    const d = date.getDate();
    events.push({
      ...item,
      dateIso: formatDateIso(y, m, d),
      year: y,
      month: m,
      day: d,
    });
  };

  // --- 1. FIXED NATIONAL HOLIDAYS (Festivos inamovibles en Colombia) ---
  pushDate(new Date(year, 0, 1, 12), {
    id: `co-${year}-ano-nuevo`,
    title: 'Año Nuevo',
    category: 'festivo',
    isNationalHoliday: true,
    legalOrCulturalRef: 'Ley 51 de 1983 · Festivo Nacional',
    description: 'Inicio oficial del año calendario y descanso remunerado en Colombia.',
    serpatTip: 'Proyecta los objetivos de bienestar laboral y pausas activas del nuevo ciclo.',
  });

  pushDate(new Date(year, 4, 1, 12), {
    id: `co-${year}-trabajo`,
    title: 'Día del Trabajo',
    category: 'festivo',
    isNationalHoliday: true,
    legalOrCulturalRef: 'Ley 51 de 1983 · Festivo Nacional',
    description: 'Conmemoración del trabajo digno, los derechos laborales y el bienestar ocupacional.',
    serpatTip: 'Reconoce la vocación de patólogos, histotecnólogos, citotecnólogos y auxiliares.',
  });

  pushDate(new Date(year, 6, 20, 12), {
    id: `co-${year}-independencia`,
    title: 'Día de la Independencia de Colombia',
    category: 'festivo',
    isNationalHoliday: true,
    legalOrCulturalRef: 'Ley 51 de 1983 · Festivo Nacional',
    description: 'Grito de Independencia de 1810, fiesta patria nacional de descanso obligatorio.',
    serpatTip: 'Jornada conmemorativa patria; verifica turnos esenciales de patología urgente.',
  });

  pushDate(new Date(year, 7, 7, 12), {
    id: `co-${year}-boyaca`,
    title: 'Batalla de Boyacá',
    category: 'festivo',
    isNationalHoliday: true,
    legalOrCulturalRef: 'Ley 51 de 1983 · Festivo Nacional',
    description: 'Aniversario de la gesta libertadora de 1819 en el Puente de Boyacá.',
    serpatTip: 'Fecha patria ideal para compartir mensajes de identidad e integración institucional.',
  });

  pushDate(new Date(year, 11, 8, 12), {
    id: `co-${year}-inmaculada`,
    title: 'Día de la Inmaculada Concepción',
    category: 'festivo',
    isNationalHoliday: true,
    legalOrCulturalRef: 'Ley 51 de 1983 · Festivo Nacional',
    description: 'Festividad tradicional posterior a la Noche de las Velitas en todo el país.',
    serpatTip: 'Cierre de año con actividades de integración familiar y gratitud.',
  });

  pushDate(new Date(year, 11, 25, 12), {
    id: `co-${year}-navidad`,
    title: 'Navidad',
    category: 'festivo',
    isNationalHoliday: true,
    legalOrCulturalRef: 'Ley 51 de 1983 · Festivo Nacional',
    description: 'Celebración navideña de descanso obligatorio en toda Colombia.',
    serpatTip: 'Entrega de incentivos decembrinos y saludo especial de bienestar familiar.',
  });

  // --- 2. LEY EMILIANI MONDAY-MOVED HOLIDAYS ---
  pushDate(toLeyEmilianiMonday(new Date(year, 0, 6, 12)), {
    id: `co-${year}-reyes`,
    title: 'Día de los Reyes Magos',
    category: 'festivo',
    isNationalHoliday: true,
    legalOrCulturalRef: 'Ley 51 de 1983 (Ley Emiliani)',
    description: 'Primer puente festivo del año en Colombia trasladado al lunes siguiente.',
    serpatTip: 'Espacio ideal para descanso familiar al iniciar la programación anual.',
  });

  pushDate(toLeyEmilianiMonday(new Date(year, 2, 19, 12)), {
    id: `co-${year}-san-jose`,
    title: 'Día de San José',
    category: 'festivo',
    isNationalHoliday: true,
    legalOrCulturalRef: 'Ley 51 de 1983 (Ley Emiliani)',
    description: 'Festivo nacional trasladado al lunes siguiente al 19 de marzo.',
    serpatTip: 'Articula reconocimientos del primer trimestre en el laboratorio.',
  });

  pushDate(toLeyEmilianiMonday(new Date(year, 5, 29, 12)), {
    id: `co-${year}-san-pedro`,
    title: 'San Pedro y San Pablo',
    category: 'festivo',
    isNationalHoliday: true,
    legalOrCulturalRef: 'Ley 51 de 1983 (Ley Emiliani)',
    description: 'Puente festivo tradicional de mitad de año en Colombia.',
    serpatTip: 'Momento oportuno para evaluar el cumplimiento semestral del plan de bienestar.',
  });

  pushDate(toLeyEmilianiMonday(new Date(year, 7, 15, 12)), {
    id: `co-${year}-asuncion`,
    title: 'Asunción de la Virgen',
    category: 'festivo',
    isNationalHoliday: true,
    legalOrCulturalRef: 'Ley 51 de 1983 (Ley Emiliani)',
    description: 'Festivo nacional de agosto trasladado al lunes siguiente.',
    serpatTip: 'Recuerda actualizar encuestas de clima laboral y pausas activas.',
  });

  pushDate(toLeyEmilianiMonday(new Date(year, 9, 12, 12)), {
    id: `co-${year}-raza`,
    title: 'Día de la Diversidad Étnica y Cultural',
    category: 'festivo',
    isNationalHoliday: true,
    legalOrCulturalRef: 'Ley 51 de 1983 (Ley Emiliani)',
    description: 'Festivo de octubre que exalta la diversidad cultural de Colombia.',
    serpatTip: 'Promueve respeto, inclusión y convivencia armónica en las 6 áreas SerPAT.',
  });

  pushDate(toLeyEmilianiMonday(new Date(year, 10, 1, 12)), {
    id: `co-${year}-todos-santos`,
    title: 'Día de Todos los Santos',
    category: 'festivo',
    isNationalHoliday: true,
    legalOrCulturalRef: 'Ley 51 de 1983 (Ley Emiliani)',
    description: 'Primer puente festivo de noviembre según Ley Emiliani.',
    serpatTip: 'Impulsa jornadas de autocuidado emocional y bienestar familiar.',
  });

  pushDate(toLeyEmilianiMonday(new Date(year, 10, 11, 12)), {
    id: `co-${year}-cartagena`,
    title: 'Independencia de Cartagena',
    category: 'festivo',
    isNationalHoliday: true,
    legalOrCulturalRef: 'Ley 51 de 1983 (Ley Emiliani)',
    description: 'Conmemoración del 11 de noviembre de 1811 trasladada al lunes.',
    serpatTip: 'Último puente festivo de noviembre antes del cierre anual de incentivos.',
  });

  // --- 3. EASTER-BASED HOLIDAYS (Semana Santa y litúrgicos Ley Emiliani) ---
  const easter = getEasterSunday(year);

  pushDate(addDays(easter, -3), {
    id: `co-${year}-jueves-santo`,
    title: 'Jueves Santo',
    category: 'festivo',
    isNationalHoliday: true,
    legalOrCulturalRef: 'Ley 51 de 1983 · Semana Santa',
    description: 'Festivo nacional de Semana Santa (3 días antes del Domingo de Resurrección).',
    serpatTip: 'Planifica con anticipación turnos críticos y entrega oportuna de biopsias.',
  });

  pushDate(addDays(easter, -2), {
    id: `co-${year}-viernes-santo`,
    title: 'Viernes Santo',
    category: 'festivo',
    isNationalHoliday: true,
    legalOrCulturalRef: 'Ley 51 de 1983 · Semana Santa',
    description: 'Festivo nacional de recogimiento y descanso remunerado en Colombia.',
    serpatTip: 'Refuerza protocolos de bioseguridad previo al receso de Semana Santa.',
  });

  pushDate(addDays(easter, 43), {
    id: `co-${year}-ascension`,
    title: 'Ascensión del Señor',
    category: 'festivo',
    isNationalHoliday: true,
    legalOrCulturalRef: 'Ley 51 de 1983 (43 días tras Pascua)',
    description: 'Festivo móvil trasladado al lunes siguiente a los 40 días de Pascua.',
    serpatTip: 'Buen momento para revisar metas trimestrales de desempeño.',
  });

  pushDate(addDays(easter, 64), {
    id: `co-${year}-corpus`,
    title: 'Corpus Christi',
    category: 'festivo',
    isNationalHoliday: true,
    legalOrCulturalRef: 'Ley 51 de 1983 (64 días tras Pascua)',
    description: 'Festivo religioso móvil celebrado el lunes siguiente en Colombia.',
    serpatTip: 'Integra una campaña breve de estiramiento y descanso visual en microscopía.',
  });

  pushDate(addDays(easter, 71), {
    id: `co-${year}-sagrado-corazon`,
    title: 'Sagrado Corazón de Jesús',
    category: 'festivo',
    isNationalHoliday: true,
    legalOrCulturalRef: 'Ley 51 de 1983 (71 días tras Pascua)',
    description: 'Festivo nacional de junio calculado dinámicamente según el calendario pascual.',
    serpatTip: 'Prepara el balance de bienestar del primer semestre.',
  });

  // --- 4. BIENESTAR LABORAL, SST, SALUD Y PATOLOGÍA EN COLOMBIA ---
  pushDate(new Date(year, 2, 8, 12), {
    id: `co-${year}-mujer`,
    title: 'Día Internacional de la Mujer',
    category: 'cultural',
    isNationalHoliday: false,
    legalOrCulturalRef: 'ONU / Conmemoración Laboral en Colombia',
    description: 'Reconocimiento al liderazgo y aporte de las mujeres en la ciencia, la patología y el hogar.',
    serpatTip: 'Entrega tarjeta institucional y reconocimiento a las mujeres del equipo SerPAT.',
  });

  pushDate(new Date(year, 2, 19, 12), {
    id: `co-${year}-hombre`,
    title: 'Día del Hombre en Colombia',
    category: 'cultural',
    isNationalHoliday: false,
    legalOrCulturalRef: 'Tradición Cultural Colombiana',
    description: 'En Colombia se celebra tradicionalmente el 19 de marzo junto a San José.',
    serpatTip: 'Envía mensaje de reconocimiento y cuidado preventivo en salud masculina.',
  });

  pushDate(new Date(year, 3, 26, 12), {
    id: `co-${year}-secretaria`,
    title: 'Día de la Secretaria y Asistente Administrativo',
    category: 'bienestar-laboral',
    isNationalHoliday: false,
    legalOrCulturalRef: 'Conmemoración Gremial Colombia',
    description: 'Homenaje a quienes coordinan recepción de muestras, citas, historias e informes.',
    serpatTip: 'Destaca al equipo de Secretaría, Recepción y Facturación SerPAT.',
  });

  pushDate(new Date(year, 3, 28, 12), {
    id: `co-${year}-sst-bacteriologo`,
    title: 'Día de la Seguridad y Salud en el Trabajo / Bacteriólogo',
    category: 'salud-patologia',
    isNationalHoliday: false,
    legalOrCulturalRef: 'OIT / Ley 1562 · Día del Bacteriólogo en Colombia',
    description: 'Fecha clave de cultura preventiva, bioseguridad en laboratorio y labor del bacteriólogo.',
    serpatTip: 'Realiza jornada de bioseguridad, pausas ergonómicas y reconocimiento clínico.',
  });

  pushDate(getNthWeekdayOfMonth(year, 4, 0, 2), {
    id: `co-${year}-madre`,
    title: 'Día de la Madre en Colombia',
    category: 'cultural',
    isNationalHoliday: false,
    legalOrCulturalRef: '2.º domingo de mayo · Tradición Nacional',
    description: 'Celebración familiar en todo el país (en Colombia corresponde al segundo domingo de mayo).',
    serpatTip: 'Refuerza beneficios de licencia de maternidad, sala de lactancia y bono familiar.',
  });

  pushDate(new Date(year, 4, 12, 12), {
    id: `co-${year}-enfermeria`,
    title: 'Día Internacional del Personal de Salud y Enfermería',
    category: 'salud-patologia',
    isNationalHoliday: false,
    legalOrCulturalRef: 'Sector Salud Colombia',
    description: 'Homenaje al talento asistencial que acompaña procesos diagnósticos y toma de muestras.',
    serpatTip: 'Agradece al personal asistencial y aliados de IPS/clínicas.',
  });

  pushDate(new Date(year, 4, 15, 12), {
    id: `co-${year}-familia-ley1857`,
    title: 'Día de la Familia (Bienestar Laboral)',
    category: 'bienestar-laboral',
    isNationalHoliday: false,
    legalOrCulturalRef: 'Ley 1857 de 2017 · Jornada Semestral Familiar',
    description: 'Recordatorio de la jornada semestral de integración familiar promovida por la legislación colombiana.',
    serpatTip: 'Programa las 2 horas semanales de bienestar (Ley 50/1990) o jornada familiar.',
  });

  pushDate(new Date(year, 4, 21, 12), {
    id: `co-${year}-afrocolombianidad`,
    title: 'Día Nacional de la Afrocolombianidad',
    category: 'cultural',
    isNationalHoliday: false,
    legalOrCulturalRef: 'Ley 725 de 2001 · Colombia',
    description: 'Exaltación de la herencia afrocolombiana, diversidad e inclusión en la sociedad.',
    serpatTip: 'Promueve espacios de respeto y cultura diversa en el laboratorio.',
  });

  pushDate(getNthWeekdayOfMonth(year, 5, 0, 3), {
    id: `co-${year}-padre`,
    title: 'Día del Padre en Colombia',
    category: 'cultural',
    isNationalHoliday: false,
    legalOrCulturalRef: '3.er domingo de junio · Tradición Nacional',
    description: 'Celebración familiar dedicada a los padres trabajadores en Colombia.',
    serpatTip: 'Envía felicitación personalizada y recordatorio de equilibrio vida-trabajo.',
  });

  pushDate(new Date(year, 6, 16, 12), {
    id: `co-${year}-mensajero`,
    title: 'Día del Mensajero y Transportador (Virgen del Carmen)',
    category: 'bienestar-laboral',
    isNationalHoliday: false,
    legalOrCulturalRef: 'Tradición Colombiana · Logística y Muestras',
    description: 'Reconocimiento especial a mensajeros y conductores que trasladan muestras con seguridad.',
    serpatTip: 'Destaca la labor del área Logística y Transporte de Muestras de SerPAT.',
  });

  pushDate(getNthWeekdayOfMonth(year, 8, 6, 3), {
    id: `co-${year}-amor-amistad`,
    title: 'Día del Amor y la Amistad en Colombia',
    category: 'cultural',
    isNationalHoliday: false,
    legalOrCulturalRef: '3.er sábado de septiembre · Tradición Colombiana',
    description: 'Fecha emblemática de compañerismo, amigo secreto y clima laboral positivo en Colombia.',
    serpatTip: 'Organiza integración interna de amigo secreto o desayuno saludable por áreas.',
  });

  pushDate(new Date(year, 9, 10, 12), {
    id: `co-${year}-salud-mental`,
    title: 'Día Mundial de la Salud Mental',
    category: 'bienestar-laboral',
    isNationalHoliday: false,
    legalOrCulturalRef: 'OMS / Res. 2646 Riesgo Psicosocial Colombia',
    description: 'Jornada dedicada al cuidado emocional, prevención del estrés y apoyo psicosocial.',
    serpatTip: 'Activa encuesta de bienestar emocional y sesión de relajación con Patty IA.',
  });

  pushDate(new Date(year, 10, 12, 12), {
    id: `co-${year}-patologia-histotecnologia`,
    title: 'Semana de la Patología y el Talento Diagnóstico',
    category: 'salud-patologia',
    isNationalHoliday: false,
    legalOrCulturalRef: 'Reconocimiento Clínico SerPAT',
    description: 'Homenaje a patólogos, citotecnólogos, histotecnólogos y auxiliares de laboratorio.',
    serpatTip: 'Entrega de diplomas de Excelencia Diagnóstica y puntos de incentivo.',
  });

  pushDate(new Date(year, 11, 3, 12), {
    id: `co-${year}-medico`,
    title: 'Día Panamericano del Médico',
    category: 'salud-patologia',
    isNationalHoliday: false,
    legalOrCulturalRef: 'OPS / Sector Médico Colombiano',
    description: 'Reconocimiento al cuerpo médico y especialistas en patología quirúrgica y clínica.',
    serpatTip: 'Saludo institucional a los médicos patólogos y especialistas aliados.',
  });

  pushDate(new Date(year, 11, 7, 12), {
    id: `co-${year}-velitas`,
    title: 'Noche de las Velitas en Colombia',
    category: 'cultural',
    isNationalHoliday: false,
    legalOrCulturalRef: 'Patrimonio Cultural Decembrino de Colombia',
    description: 'Inicio simbólico de las fiestas de fin de año en familia en todo el territorio nacional.',
    serpatTip: 'Comparte mensaje de prevención, unión familiar y gratitud por el año compartido.',
  });

  return events.sort((a, b) => a.dateIso.localeCompare(b.dateIso));
}

function daysBetweenLocalMidnight(from: Date, targetYear: number, targetMonth0: number, targetDay: number): number {
  const start = new Date(from.getFullYear(), from.getMonth(), from.getDate(), 0, 0, 0, 0);
  const end = new Date(targetYear, targetMonth0, targetDay, 0, 0, 0, 0);
  return Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
}

function getNextOccurrenceDiff(now: Date, monthDayStr: string): {
  daysUntil: number;
  targetYear: number;
  month0: number;
  day: number;
  yearsCompleted: number;
} | null {
  const parts = monthDayStr.split('-').map((n) => Number(n));
  if (parts.length !== 3 || parts.some((n) => Number.isNaN(n))) return null;
  const [origYear, month1, day] = parts;
  const month0 = month1 - 1;
  if (month0 < 0 || month0 > 11 || day < 1 || day > 31) return null;

  let targetYear = now.getFullYear();
  let diff = daysBetweenLocalMidnight(now, targetYear, month0, day);
  if (diff < 0) {
    targetYear += 1;
    diff = daysBetweenLocalMidnight(now, targetYear, month0, day);
  }
  return {
    daysUntil: diff,
    targetYear,
    month0,
    day,
    yearsCompleted: Math.max(0, targetYear - origYear),
  };
}

/**
 * Generates automatic upcoming alerts combining Colombian special dates
 * (across current year and next year boundary) and SerPAT collaborator milestones.
 */
export function getUpcomingColombiaAlerts(
  now: Date,
  milestones: CollaboratorMilestone[],
  windowDays = 35
): CalendarAlertItem[] {
  const currentYear = now.getFullYear();
  const combinedYears = [
    ...getColombiaSpecialDates(currentYear),
    ...getColombiaSpecialDates(currentYear + 1),
  ];

  const alerts: CalendarAlertItem[] = [];

  for (const ev of combinedYears) {
    const daysUntil = daysBetweenLocalMidnight(now, ev.year, ev.month, ev.day);
    if (daysUntil >= 0 && daysUntil <= windowDays) {
      alerts.push({
        id: `alert-${ev.id}`,
        dateIso: ev.dateIso,
        title: ev.title,
        subtitle: ev.isNationalHoliday
          ? 'Festivo Oficial en Colombia'
          : 'Fecha Especial en Colombia',
        daysUntil,
        source: 'colombia',
        category: ev.category,
        legalOrCulturalRef: ev.legalOrCulturalRef,
        description: ev.description,
      });
    }
  }

  for (const m of milestones) {
    if (m.birthDate) {
      const occ = getNextOccurrenceDiff(now, m.birthDate);
      if (occ && occ.daysUntil >= 0 && occ.daysUntil <= windowDays) {
        alerts.push({
          id: `alert-bday-${m.id}`,
          dateIso: formatDateIso(occ.targetYear, occ.month0, occ.day),
          title: `Cumpleaños de ${m.fullName}`,
          subtitle: `${m.area} · ${m.roleTitle}`,
          daysUntil: occ.daysUntil,
          source: 'colaborador',
          category: 'cumpleanos',
          legalOrCulturalRef: 'Bienestar Social SerPAT',
          description: `Celebración de cumpleaños del colaborador en ${m.area}.`,
        });
      }
    }

    if (m.entryDate) {
      const occ = getNextOccurrenceDiff(now, m.entryDate);
      if (occ && occ.yearsCompleted >= 1 && occ.daysUntil >= 0 && occ.daysUntil <= windowDays) {
        alerts.push({
          id: `alert-entry-${m.id}`,
          dateIso: formatDateIso(occ.targetYear, occ.month0, occ.day),
          title: `Aniversario laboral de ${m.fullName} (${occ.yearsCompleted} ${occ.yearsCompleted === 1 ? 'año' : 'años'})`,
          subtitle: `${m.area} · Ingreso ${m.entryDate}`,
          daysUntil: occ.daysUntil,
          source: 'colaborador',
          category: 'aniversario',
          legalOrCulturalRef: 'Reconocimiento de Antigüedad SerPAT',
          description: `Reconoce la trayectoria y compromiso de ${m.fullName} en SerPAT.`,
        });
      }
    }
  }

  return alerts.sort((a, b) => a.daysUntil - b.daysUntil || a.dateIso.localeCompare(b.dateIso));
}
