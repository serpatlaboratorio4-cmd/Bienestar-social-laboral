export type ProgramaDimensionId =
  | 'fisica'
  | 'mental'
  | 'financiera'
  | 'social'
  | 'familiar';

export type StrategicAllyCategory =
  | 'Caja de Compensación'
  | 'Alcaldías Locales'
  | 'Entidad Distrital'
  | 'Programa Estatal';

export interface StrategicAlly {
  id: string;
  name: string;
  shortName: string;
  category: StrategicAllyCategory;
  coverage: string;
  freeSupport: string;
  url: string;
  linkedSubprograms: string[];
}

export interface SubprogramaAnual {
  code: string;
  name: string;
  focus: string;
  activities: string[];
  targetGroup: string;
  periodicity: string;
  quarters: Array<'T1' | 'T2' | 'T3' | 'T4'>;
  responsible: string;
  resources: string;
  indicator: string;
  targetGoal: string;
  evidenceRecord: string;
  allyIds: string[];
}

export interface ProgramaAnualItem {
  id: ProgramaDimensionId;
  code: string;
  dimensionName: string;
  programTitle: string;
  objective: string;
  legalBasis: string;
  subprograms: SubprogramaAnual[];
}

export interface DocumentChapterSpec {
  number: string;
  title: string;
  purpose: string;
  contents: string[];
  linkedFormat: string;
}

export const PA_DOCUMENT_META = {
  entity: 'SERPAT SERVICIOS DE PATOLOGÍA S.A.S.',
  title: 'PROGRAMA ANUAL DE BIENESTAR SOCIAL LABORAL, INCENTIVOS Y RECONOCIMIENTOS',
  code: 'PA-BSL-01',
  version: '01',
  effectiveYear: '2026',
  manualRef: 'MD-PP-01',
  owner: 'Talento Humano y Comité de Bienestar Social Laboral',
} as const;

export const STRATEGIC_ALLIES_BOGOTA: StrategicAlly[] = [
  {
    id: 'compensar',
    name: 'Compensar · Bienestar y Salud Empresarial',
    shortName: 'Compensar',
    category: 'Caja de Compensación',
    coverage: 'Bogotá y Cundinamarca (cubierto por aportes parafiscales 4%)',
    freeSupport:
      'Medicina preventiva, pausas activas, escuelas deportivas, bienestar físico y emocional empresarial, subsidios de vivienda y recreación.',
    url: 'https://corporativo.compensar.com/empresas',
    linkedSubprograms: ['SUB-1.1', 'SUB-1.2', 'SUB-1.3', 'SUB-3.2', 'SUB-5.1'],
  },
  {
    id: 'colsubsidio',
    name: 'Colsubsidio · Empresas y Bienestar Integral',
    shortName: 'Colsubsidio',
    category: 'Caja de Compensación',
    coverage: 'Bogotá y Cundinamarca (cubierto por aportes parafiscales 4%)',
    freeSupport:
      'Programas de salud empresarial, cultura, parques recreativos, subsidio familiar, convenios comerciales, vivienda y jornadas corporativas.',
    url: 'https://www.colsubsidio.com/empresas',
    linkedSubprograms: ['SUB-1.3', 'SUB-3.2', 'SUB-4.2', 'SUB-5.1', 'SUB-5.2'],
  },
  {
    id: 'cafam',
    name: 'Cafam · Bienestar Empresarial y Cafam Proyecta',
    shortName: 'Cafam',
    category: 'Caja de Compensación',
    coverage: 'Bogotá y Cundinamarca (cubierto por aportes parafiscales 4%)',
    freeSupport:
      'Formación para el talento humano (Cafam Proyecta), turismo social, centros vacacionales, educación y subsidios familiares sin costo adicional.',
    url: 'https://www.cafam.com.co/empresas',
    linkedSubprograms: ['SUB-3.1', 'SUB-3.3', 'SUB-4.2', 'SUB-5.1'],
  },
  {
    id: 'sds-bogota',
    name: 'Secretaría Distrital de Salud de Bogotá · Entornos Laborales y Línea 106',
    shortName: 'Secretaría de Salud Bogotá / Línea 106',
    category: 'Entidad Distrital',
    coverage: 'Bogotá D.C. · Servicio público gratuito 24/7 (Línea 106 y WhatsApp 300 754 8933)',
    freeSupport:
      'Estrategia gratuita de entornos laborales saludables, prevención en salud visual/osteomuscular y atención psicosocial gratuita 24/7 en la Línea 106.',
    url: 'https://www.saludcapital.gov.co',
    linkedSubprograms: ['SUB-1.1', 'SUB-1.2', 'SUB-2.1', 'SUB-2.3'],
  },
  {
    id: 'idrd',
    name: 'Instituto Distrital de Recreación y Deporte (IDRD Bogotá)',
    shortName: 'IDRD Bogotá',
    category: 'Entidad Distrital',
    coverage: 'Bogotá D.C. · Parques, CEFE, Ciclovía y Bogotá en Forma',
    freeSupport:
      'Sesiones gratuitas presenciales y virtuales de actividad física (Bogotá en Forma), Recreovía, Ciclovía y reserva de escenarios deportivos para jornadas grupales.',
    url: 'https://www.idrd.gov.co',
    linkedSubprograms: ['SUB-1.1', 'SUB-1.3', 'SUB-4.2', 'SUB-5.1'],
  },
  {
    id: 'sdcrd',
    name: 'Secretaría Distrital de Cultura, Recreación y Deporte (SDCRD)',
    shortName: 'Secretaría de Cultura Bogotá',
    category: 'Entidad Distrital',
    coverage: 'Bogotá D.C. · Agenda cultural y espacios ciudadanos gratuitos',
    freeSupport:
      'Programación gratuita de arte, lectura, conciertos, festivales distritales y actividades culturales para cumplir las horas de cultura y bienestar.',
    url: 'https://www.culturarecreacionydeporte.gov.co',
    linkedSubprograms: ['SUB-1.3', 'SUB-4.2', 'SUB-4.3'],
  },
  {
    id: 'sdis',
    name: 'Secretaría Distrital de Integración Social (SDIS)',
    shortName: 'Integración Social Bogotá',
    category: 'Entidad Distrital',
    coverage: 'Bogotá D.C. · Red distrital de primera infancia y familias',
    freeSupport:
      'Asesoría gratuita en acreditación de Salas Amigas de la Familia Lactante, promoción de lactancia materna y apoyo integral a familias trabajadoras.',
    url: 'https://www.integracionsocial.gov.co',
    linkedSubprograms: ['SUB-5.1', 'SUB-5.2', 'SUB-5.3'],
  },
  {
    id: 'sdmujer',
    name: 'Secretaría Distrital de la Mujer · Manzanas del Cuidado',
    shortName: 'Secretaría de la Mujer Bogotá',
    category: 'Entidad Distrital',
    coverage: 'Bogotá D.C. · Manzanas del Cuidado y líneas de orientación gratuitas',
    freeSupport:
      'Orientación psicosocial y jurídica gratuita, corresponsabilidad del cuidado, apoyo a madres lactantes y prevención de violencias en entornos laborales.',
    url: 'https://sdmujer.gov.co',
    linkedSubprograms: ['SUB-2.1', 'SUB-4.1', 'SUB-5.3'],
  },
  {
    id: 'alcaldias-locales',
    name: 'Secretaría de Gobierno · Red de 20 Alcaldías Locales de Bogotá',
    shortName: 'Alcaldías Locales de Bogotá',
    category: 'Alcaldías Locales',
    coverage: '20 Localidades de Bogotá (Chapinero, Teusaquillo, Usaquén, Suba, etc.)',
    freeSupport:
      'Articulación territorial gratuita, préstamo de auditorios y casas de cultura locales, ferias de servicios, salud local y mesas de convivencia ciudadana.',
    url: 'https://www.gobiernobogota.gov.co',
    linkedSubprograms: ['SUB-1.2', 'SUB-4.1', 'SUB-4.2', 'SUB-5.2'],
  },
  {
    id: 'sena',
    name: 'SENA · Formación Gratuita para Empresas y Talento Humano',
    shortName: 'SENA (SofíaPlus / Empresas)',
    category: 'Programa Estatal',
    coverage: 'Nacional / Regional Distrito Capital · 100% gratuito',
    freeSupport:
      'Cursos cortos y formación a la medida sin costo en salud ocupacional, bioseguridad, finanzas personales, liderazgo, bienestar y certificación laboral.',
    url: 'https://www.sena.edu.co',
    linkedSubprograms: ['SUB-2.1', 'SUB-3.1', 'SUB-3.3'],
  },
  {
    id: 'mintrabajo',
    name: 'Ministerio del Trabajo · Programas de Bienestar y Garantía Laboral',
    shortName: 'Ministerio del Trabajo',
    category: 'Programa Estatal',
    coverage: 'Nacional · Guías oficiales y acompañamiento normativo gratuito',
    freeSupport:
      'Guías gratuitas y lineamientos oficiales en desconexión laboral (Ley 2191), comité de convivencia (Ley 1010), licencias parentales y SG-SST.',
    url: 'https://www.mintrabajo.gov.co',
    linkedSubprograms: ['SUB-2.2', 'SUB-4.1', 'SUB-5.3'],
  },
  {
    id: 'banca-oportunidades',
    name: 'Banca de las Oportunidades · Educación Económica y Financiera',
    shortName: 'Banca de las Oportunidades',
    category: 'Programa Estatal',
    coverage: 'Programa del Gobierno Nacional · Contenidos y talleres gratuitos',
    freeSupport:
      'Herramientas y programas gratuitos de educación financiera, presupuesto del hogar, ahorro formal y prevención del sobreendeudamiento.',
    url: 'https://www.bancadelasoportunidades.gov.co',
    linkedSubprograms: ['SUB-3.1', 'SUB-3.2'],
  },
  {
    id: 'fna',
    name: 'Fondo Nacional del Ahorro (FNA) · Educación Financiera y Vivienda',
    shortName: 'Fondo Nacional del Ahorro',
    category: 'Programa Estatal',
    coverage: 'Nacional / Puntos de atención en Bogotá · Asesoría gratuita',
    freeSupport:
      'Talleres y guías gratuitas sobre administración de cesantías, ahorro voluntario programado, finanzas personales y acceso a vivienda propia.',
    url: 'https://www.fna.gov.co',
    linkedSubprograms: ['SUB-3.1', 'SUB-3.2'],
  },
];

export const ALLY_BY_ID: Record<string, StrategicAlly> = Object.fromEntries(
  STRATEGIC_ALLIES_BOGOTA.map((a) => [a.id, a])
);

export function getAlliesForSubprogram(allyIds: string[]): StrategicAlly[] {
  return allyIds.map((id) => ALLY_BY_ID[id]).filter(Boolean);
}

export const DOCUMENT_SECTIONS_SPEC: DocumentChapterSpec[] = [
  {
    number: '01',
    title: 'Portada y Control Documental Oficial',
    purpose: 'Identificación formal, trazabilidad de versiones y vigencia del documento ante auditorías internas y SG-SST.',
    contents: [
      'Encabezado institucional con logo SERPAT Servicios de Patología S.A.S.',
      'Código PA-BSL-01, Versión 01, Fecha de vigencia y referencia al Manual MD-PP-01.',
      'Tabla de control de cambios, elaboración (Talento Humano), revisión (Comité de Bienestar) y aprobación (Gerencia).',
    ],
    linkedFormat: 'Encabezado maestro PA-BSL-01',
  },
  {
    number: '02',
    title: 'Introducción y Diagnóstico de Necesidades',
    purpose: 'Contextualizar el Programa Anual con los resultados del Instrumento Diagnóstico en las 5 dimensiones.',
    contents: [
      'Síntesis del estado de bienestar en el laboratorio clínico y patología.',
      'Hallazgos priorizados en las dimensiones Física, Mental, Financiera, Social y Familiar.',
      'Alineación con el direccionamiento estratégico de SERPAT.',
    ],
    linkedFormat: 'Instrumento diagnóstico de necesidades (MD-PP-01)',
  },
  {
    number: '03',
    title: 'Objetivo General y Objetivos Específicos',
    purpose: 'Definir el propósito anual y las metas medibles de bienestar, incentivos y reconocimientos.',
    contents: [
      'Objetivo General orientado al cuidado integral y sentido de pertenencia.',
      'Objetivos específicos por dimensión, cobertura de turnos y satisfacción.',
      'Articulación con el sistema de incentivos por puntos y reconocimientos.',
    ],
    linkedFormat: 'Ficha de objetivos anuales',
  },
  {
    number: '04',
    title: 'Alcance y Población Beneficiaria',
    purpose: 'Garantizar cobertura del 100% de colaboradores en las 6 áreas técnicas, asistenciales y administrativas.',
    contents: [
      'Patología Quirúrgica, Histotecnología, Citología, Inmunohistoquímica, Logística y Muestras, Administración y Calidad.',
      'Criterios de participación inclusiva por turnos y sedes.',
      'Responsabilidades de líderes de área y colaboradores.',
    ],
    linkedFormat: 'Base de datos de colaboradores activos',
  },
  {
    number: '05',
    title: 'Marco Normativo Aplicable (Normograma)',
    purpose: 'Respaldar jurídicamente cada actividad anual dentro de la legislación laboral y de salud colombiana.',
    contents: [
      'Convivencia y salud mental: Ley 1010 de 2006, Ley 1616 de 2013 y Resolución 2646 de 2008.',
      'Riesgos y SG-SST: Ley 1562 de 2012 y Decreto 1072 de 2015.',
      'Familia, desconexión y tiempo de bienestar: Ley 1857, Ley 2191, Ley 50 Art. 21, Ley 2101, Leyes 1822, 2114, 1823 y 2306.',
    ],
    linkedFormat: 'Normograma institucional MD-PP-01',
  },
  {
    number: '06',
    title: 'Desglose de Programas, Subprogramas y Aliados en Bogotá',
    purpose: 'Estructurar los 5 Programas y 15 Subprogramas con actividades, responsables, metas, evidencias y aliados gratuitos en Bogotá.',
    contents: [
      '5 Programas rectores (uno por dimensión) y 15 Subprogramas operativos.',
      'Articulación con Cajas de Compensación, Alcaldías Locales, Entidades Distritales y Programas Estatales gratuitos.',
      'Indicadores, metas y soportes documentales por cada subprograma.',
    ],
    linkedFormat: 'Matriz de Programas, Subprogramas y Aliados PA-BSL-01',
  },
  {
    number: '07',
    title: 'Cronograma Anual (T1–T4) y Presupuesto',
    purpose: 'Distribuir mensualmente y por trimestres las jornadas, asignando presupuesto y viabilidad financiera.',
    contents: [
      'Despliegue Trimestre I (Diagnóstico), Trimestre II (Salud y Familia), Trimestre III (Clima e Incentivos) y Trimestre IV (Evaluación y Gala).',
      'Optimización presupuestal mediante alianzas gratuitas distritales y cajas de compensación.',
      'Articulación con el Semáforo de Cumplimiento 3D y Calendario 3D de fechas clave.',
    ],
    linkedFormat: 'Cronograma anual de actividades y presupuesto',
  },
  {
    number: '08',
    title: 'Indicadores de Gestión, Evaluación y Semáforo',
    purpose: 'Medir cobertura, eficacia, satisfacción e impacto en el clima laboral y el ausentismo.',
    contents: [
      'Indicador de cumplimiento del cronograma (≥ 85% luz verde, 60–84% amarillo, < 60% rojo).',
      'Indicador de cobertura y asistencia por área (listas de asistencia).',
      'Índice de satisfacción de los participantes y seguimiento de PQRSF.',
    ],
    linkedFormat: 'Encuesta de satisfacción y Semáforo 3D',
  },
  {
    number: '09',
    title: 'Anexos Operativos y Firmas de Aprobación',
    purpose: 'Consolidar los formatos habilitantes y las actas de compromiso para auditoría y trazabilidad.',
    contents: [
      'Anexo A: Instrumento Diagnóstico de Necesidades.',
      'Anexo B: Formato Lista de Asistencia Bienestar.',
      'Anexo C: Formato Diseño Encuesta de Satisfacción y Consolidado de Aliados Estratégicos.',
      'Firmas de Talento Humano, Comité de Bienestar y Gerencia General.',
    ],
    linkedFormat: 'Listado maestro de registros y actas',
  },
];

export const PROGRAMAS_ANUALES: ProgramaAnualItem[] = [
  {
    id: 'fisica',
    code: 'PRG-01',
    dimensionName: 'Dimensión Física',
    programTitle: 'Programa de Bienestar Físico, Ergonomía Clínica y Salud Preventiva',
    objective:
      'Preservar la salud osteomuscular, visual y cardiovascular de los colaboradores frente a la demanda técnica de microscopía, microtomía y logística de muestras.',
    legalBasis: 'Ley 1562 de 2012 · Decreto 1072 de 2015 · Ley 50 Art. 21 / Ley 2101',
    subprograms: [
      {
        code: 'SUB-1.1',
        name: 'Pausas Activas Visuales y Osteomusculares en Laboratorio',
        focus: 'Prevención de fatiga ocular y lesiones musculoesqueléticas por postura sostenida.',
        activities: [
          'Implementación guiada de la regla visual 20-20-20 en microscopía y citología.',
          'Rutinas de descarga cervical, lumbar y de muñeca para estaciones de microtomía y digitación.',
          'Micro-pausas de estiramiento de 10 minutos por turno operativo.',
        ],
        targetGroup: 'Patólogos, citotecnólogos, histotecnólogos y auxiliares de laboratorio',
        periodicity: 'Diaria / Seguimiento quincenal',
        quarters: ['T1', 'T2', 'T3', 'T4'],
        responsible: 'SG-SST y Líderes de Área',
        resources: 'Guías visuales en puesto, apoyo gratuito de Caja de Compensación e IDRD',
        indicator: '(N.º de pausas realizadas / N.º programadas) × 100',
        targetGoal: '≥ 90% de cumplimiento mensual',
        evidenceRecord: 'Lista de asistencia y registro fotográfico mensual',
        allyIds: ['compensar', 'idrd', 'sds-bogota'],
      },
      {
        code: 'SUB-1.2',
        name: 'Jornadas de Salud Preventiva, Tamizaje y Ergonomía de Puesto',
        focus: 'Detección temprana de factores físicos de riesgo y adecuación ergonómica.',
        activities: [
          'Jornada semestral de optometría, control de tensión arterial y tamizaje osteomuscular.',
          'Inspección ergonómica de sillas, altura de microscopios, iluminación y apoyabrazos.',
          'Campaña de hidratación activa y manejo seguro de cargas en logística.',
        ],
        targetGroup: '100% de colaboradores SerPAT (6 áreas)',
        periodicity: 'Semestral (T1 y T3)',
        quarters: ['T1', 'T3'],
        responsible: 'Talento Humano y SG-SST',
        resources: 'Entornos Laborales Saludables (SDS), Caja de Compensación y Alcaldía Local',
        indicator: '(Colaboradores tamizados / Total colaboradores activos) × 100',
        targetGoal: '≥ 85% de cobertura anual',
        evidenceRecord: 'Informe de tamizaje y actas de ajuste de puesto',
        allyIds: ['sds-bogota', 'compensar', 'alcaldias-locales'],
      },
      {
        code: 'SUB-1.3',
        name: 'Activación Física, Deporte y Tiempo Cultural (Ley 50 / Ley 2101)',
        focus: 'Promoción del movimiento corporal y aprovechamiento del tiempo legal de bienestar.',
        activities: [
          'Sesiones programadas de actividad física, caminata ecológica y estiramiento grupal.',
          'Reto saludable SerPAT de hidratación y pasos activos por equipos.',
          'Gestión y registro del tiempo semanal/acumulado para recreación, deporte y cultura.',
        ],
        targetGroup: 'Todos los colaboradores de planta y administrativos',
        periodicity: 'Mensual / Acumulado trimestral',
        quarters: ['T2', 'T3', 'T4'],
        responsible: 'Comité de Bienestar Social Laboral',
        resources: 'Bogotá en Forma (IDRD), agenda SDCRD y parques de Cajas de Compensación',
        indicator: 'Horas de bienestar ejecutadas por colaborador según programación',
        targetGoal: '100% cumplimiento normativo anual',
        evidenceRecord: 'Formato lista de asistencia bienestar y encuesta de satisfacción',
        allyIds: ['idrd', 'sdcrd', 'colsubsidio', 'compensar'],
      },
    ],
  },
  {
    id: 'mental',
    code: 'PRG-02',
    dimensionName: 'Dimensión Mental',
    programTitle: 'Programa de Salud Mental, Equilibrio Emocional y Desconexión Laboral',
    objective:
      'Fortalecer los recursos emocionales y cognitivos del equipo, reduciendo el estrés laboral y garantizando el respeto efectivo por los tiempos de descanso.',
    legalBasis: 'Ley 1616 de 2013 · Resolución 2646 de 2008 · Ley 2191 de 2022',
    subprograms: [
      {
        code: 'SUB-2.1',
        name: 'Prevención del Estrés, Burnout y Regulación Emocional',
        focus: 'Acompañamiento psicosocial ante alta responsabilidad diagnóstica y picos de muestra.',
        activities: [
          'Talleres prácticos de mindfulness, respiración consciente y manejo de presión laboral.',
          'Espacios grupales de descarga emocional y comunicación empática entre turnos.',
          'Canal de orientación psicológica confidencial articulado con la Línea 106 y SG-SST.',
        ],
        targetGroup: '100% de colaboradores asistenciales, logísticos y administrativos',
        periodicity: 'Trimestral',
        quarters: ['T1', 'T2', 'T3', 'T4'],
        responsible: 'Psicología / Talento Humano / ARL',
        resources: 'Línea 106 (SDS), talleres SENA y orientación psicosocial SDMujer',
        indicator: '(Actividades psicosociales ejecutadas / Programadas) × 100',
        targetGoal: '≥ 90% ejecución y satisfacción ≥ 4.2/5',
        evidenceRecord: 'Listas de asistencia e informe de intervención psicosocial',
        allyIds: ['sds-bogota', 'sdmujer', 'sena'],
      },
      {
        code: 'SUB-2.2',
        name: 'Política Viva de Desconexión Laboral y Descanso Efectivo',
        focus: 'Protección del descanso fuera de la jornada laboral, fines de semana y vacaciones.',
        activities: [
          'Socialización periódica de la Política de Desconexión Laboral (Ley 2191).',
          'Reglas claras de mensajería y correos únicamente dentro del horario laboral.',
          'Seguimiento de casos reportados en el Buzón PQRSF o Comité de Convivencia.',
        ],
        targetGroup: 'Directivos, líderes de área y colaboradores',
        periodicity: 'Permanente / Auditoría semestral',
        quarters: ['T1', 'T2', 'T3', 'T4'],
        responsible: 'Gerencia, Líderes de Área y Talento Humano',
        resources: 'Guías oficiales Ministerio del Trabajo, política interna y Buzón PQRSF',
        indicator: 'N.º de incumplimientos sin cierre oportuno = 0',
        targetGoal: '100% respeto a la desconexión laboral',
        evidenceRecord: 'Acta de socialización y reporte semestral de cumplimiento',
        allyIds: ['mintrabajo'],
      },
      {
        code: 'SUB-2.3',
        name: 'Diagnóstico Anual de Bienestar y Orientación con Patty IA',
        focus: 'Escucha continua de necesidades emocionales y bienestar percibido.',
        activities: [
          'Aplicación del Instrumento Diagnóstico de Necesidades al inicio de la vigencia.',
          'Acceso permanente al asistente virtual Patty IA y enlace con Línea 106 de Bogotá.',
          'Evaluación comparativa de clima psicosocial entre T1 y T4.',
        ],
        targetGroup: 'Totalidad del personal SERPAT',
        periodicity: 'Anual (T1/T4) + permanente en plataforma',
        quarters: ['T1', 'T4'],
        responsible: 'Talento Humano',
        resources: 'Instrumento Diagnóstico, Portal SerPAT y Secretaría Distrital de Salud',
        indicator: '(Respuestas diagnóstico recibidas / Plantilla total) × 100',
        targetGoal: '≥ 85% de participación diagnóstica',
        evidenceRecord: 'Informe de diagnóstico y hallazgos de bienestar',
        allyIds: ['sds-bogota'],
      },
    ],
  },
  {
    id: 'financiera',
    code: 'PRG-03',
    dimensionName: 'Dimensión Financiera',
    programTitle: 'Programa de Educación Financiera, Incentivos y Reconocimiento al Mérito',
    objective:
      'Brindar herramientas de planeación económica para el hogar y operar un sistema transparente de puntos, becas e incentivos que recompensen el desempeño y la bioseguridad.',
    legalBasis: 'Manual MD-PP-01 · Política Interna de Incentivos y Reconocimientos SerPAT',
    subprograms: [
      {
        code: 'SUB-3.1',
        name: 'Educación Financiera Práctica y Planeación del Hogar',
        focus: 'Fortalecimiento de la salud económica familiar y prevención del sobreendeudamiento.',
        activities: [
          'Charla práctica de presupuesto del hogar, fondo de emergencia y ahorro programado.',
          'Orientación sobre aprovechamiento de cesantías (FNA), primas, caja de compensación y convenios.',
          'Cursos gratuitos de finanzas personales certificados con SENA y Banca de las Oportunidades.',
        ],
        targetGroup: 'Todos los colaboradores SerPAT y sus núcleos familiares',
        periodicity: 'Semestral (T2 y T3)',
        quarters: ['T2', 'T3'],
        responsible: 'Administración y Talento Humano',
        resources: 'Banca de las Oportunidades, FNA, SENA y Cafam Proyecta (gratuitos)',
        indicator: 'Asistencia y calificación de utilidad práctica de los talleres',
        targetGoal: '≥ 80% satisfacción en aplicabilidad financiera',
        evidenceRecord: 'Lista de asistencia y encuesta de satisfacción',
        allyIds: ['banca-oportunidades', 'fna', 'sena', 'cafam'],
      },
      {
        code: 'SUB-3.2',
        name: 'Sistema de Puntos e Incentivos Tangibles SerPAT',
        focus: 'Acumulación y redención transparente de puntos por participación, bioseguridad y desempeño.',
        activities: [
          'Registro trimestral de métricas en el módulo de Incentivos y Métricas (precisión, oportunidad, bioseguridad y trabajo en equipo).',
          'Habilitación de canjes en catálogo y convenios de Cajas de Compensación y ahorro vivienda.',
          'Entrega oportuna de incentivos redimidos y seguimiento de aprobaciones.',
        ],
        targetGroup: 'Colaboradores activos registrados en la plataforma',
        periodicity: 'Trimestral y continua según redenciones',
        quarters: ['T1', 'T2', 'T3', 'T4'],
        responsible: 'Talento Humano y Dirección Administrativa',
        resources: 'Presupuesto anual de bonos, convenios Colsubsidio/Compensar y FNA',
        indicator: '(Solicitudes de canje entregadas a tiempo / Total aprobadas) × 100',
        targetGoal: '100% de canjes cumplidos en ≤ 15 días hábiles',
        evidenceRecord: 'Registro de métricas y comprobantes de redención',
        allyIds: ['colsubsidio', 'compensar', 'banca-oportunidades', 'fna'],
      },
      {
        code: 'SUB-3.3',
        name: 'Becas de Formación Clínica y Reconocimiento a la Excelencia',
        focus: 'Estímulo al crecimiento profesional en patología y reconocimiento público al mérito.',
        activities: [
          'Cursos gratuitos SENA y Cafam Proyecta articulados con becas de Patología Digital e IHQ.',
          'Entrega de Menciones de Excelencia Diagnóstica y kit ergonómico institucional.',
          'Reconocimiento por cero incidentes de bioseguridad y trazabilidad sin novedades.',
        ],
        targetGroup: 'Personal técnico, profesional, médico y logístico destacado',
        periodicity: 'Semestral y cierre anual (T3–T4)',
        quarters: ['T3', 'T4'],
        responsible: 'Dirección Médica y Talento Humano',
        resources: 'Oferta formativa gratuita SENA, Cafam Proyecta y fondo de estímulos',
        indicator: 'N.º de colaboradores becados / reconocidos por cohorte anual',
        targetGoal: 'Mínimo 1 reconocimiento destacado por cada área',
        evidenceRecord: 'Actas de otorgamiento y certificados de formación',
        allyIds: ['sena', 'cafam'],
      },
    ],
  },
  {
    id: 'social',
    code: 'PRG-04',
    dimensionName: 'Dimensión Social',
    programTitle: 'Programa de Convivencia Armónica, Clima Laboral e Integración Social',
    objective:
      'Consolidar relaciones laborales basadas en el respeto, la comunicación asertiva, la integración interdisciplinaria y el orgullo de pertenecer a SERPAT.',
    legalBasis: 'Ley 1010 de 2006 · Constitución Política Arts. 25 y 53',
    subprograms: [
      {
        code: 'SUB-4.1',
        name: 'Convivencia Laboral, Trato Digno y Prevención del Acoso',
        focus: 'Construcción de un entorno seguro, respetuoso e incluyente libre de acoso laboral.',
        activities: [
          'Campañas trimestrales de comunicación asertiva, liderazgo respetuoso y trato digno.',
          'Gestión oportuna de casos en Comité de Convivencia Laboral y Buzón PQRSF.',
          'Talleres de convivencia y equidad con apoyo de MinTrabajo, SDMujer y Alcaldías Locales.',
        ],
        targetGroup: '100% de colaboradores y líderes de proceso',
        periodicity: 'Trimestral + seguimiento permanente',
        quarters: ['T1', 'T2', 'T3', 'T4'],
        responsible: 'Comité de Convivencia Laboral y Talento Humano',
        resources: 'Guías MinTrabajo, Secretaría de la Mujer y mesas locales de Gobierno',
        indicator: '100% de comunicaciones PQRSF atendidas dentro de plazo',
        targetGoal: 'Clima laboral ≥ 85% favorable y cero acoso',
        evidenceRecord: 'Actas del Comité de Convivencia y seguimiento PQRSF',
        allyIds: ['mintrabajo', 'sdmujer', 'alcaldias-locales'],
      },
      {
        code: 'SUB-4.2',
        name: 'Encuentros de Integración Interdisciplinaria y Fechas Especiales',
        focus: 'Fortalecimiento de la cohesión entre áreas que operan en cadena diagnóstica.',
        activities: [
          'Desayunos y encuentros compartidos en espacios culturales distritales y parques locales.',
          'Celebración del Día del Patólogo, Bacteriólogo, Auxiliar, Secretaria y Día del Trabajo.',
          'Dinámicas colaborativas usando escenarios del IDRD, Alcaldías Locales y Cajas.',
        ],
        targetGroup: 'Todos los equipos de SERPAT',
        periodicity: 'Bimestral según calendario institucional',
        quarters: ['T1', 'T2', 'T3', 'T4'],
        responsible: 'Comité de Bienestar Social Laboral',
        resources: 'Agenda cultural SDCRD, escenarios IDRD, Casas Locales y Colsubsidio/Cafam',
        indicator: '(Eventos de integración realizados / Programados) × 100',
        targetGoal: '≥ 90% participación de áreas convocadas',
        evidenceRecord: 'Lista de asistencia y galería de evidencias',
        allyIds: ['sdcrd', 'idrd', 'alcaldias-locales', 'colsubsidio', 'cafam'],
      },
      {
        code: 'SUB-4.3',
        name: 'Gala Anual de Reconocimientos y Cultura SerPAT',
        focus: 'Cierre anual celebrando logros colectivos, antigüedad y valores corporativos.',
        activities: [
          'Ceremonia anual de reconocimientos por trayectoria, compañerismo y excelencia.',
          'Muestras culturales y presentación de resultados del Plan Anual ante todo el equipo.',
          'Entrega de estímulos de cierre de vigencia.',
        ],
        targetGroup: 'Todos los colaboradores SERPAT',
        periodicity: 'Anual (T4 · Noviembre/Diciembre)',
        quarters: ['T4'],
        responsible: 'Gerencia General y Talento Humano',
        resources: 'Circuitos culturales SDCRD, auditorios locales y logística de cierre',
        indicator: 'Nivel de satisfacción en la jornada de cierre anual',
        targetGoal: '≥ 90% satisfacción positiva en encuesta',
        evidenceRecord: 'Acta de cierre anual, asistencia y encuesta de satisfacción',
        allyIds: ['sdcrd', 'alcaldias-locales'],
      },
    ],
  },
  {
    id: 'familiar',
    code: 'PRG-05',
    dimensionName: 'Dimensión Familiar',
    programTitle: 'Programa de Bienestar Familiar, Crianza Protegida y Conciliación',
    objective:
      'Respaldar los vínculos del colaborador con su familia, promoviendo espacios de encuentro familiar y el cumplimiento estricto de licencias parentales y lactancia.',
    legalBasis: 'Ley 1857 de 2017 · Ley 1822 de 2017 · Ley 2114 de 2021 · Leyes 1823 y 2306',
    subprograms: [
      {
        code: 'SUB-5.1',
        name: 'Jornadas Semestrales de Integración Familiar (Ley 1857)',
        focus: 'Cumplimiento real de los dos espacios anuales para compartir con el núcleo familiar.',
        activities: [
          'Jornada Familiar Primer Semestre (T2): recreación en parques IDRD o clubes de Cajas de Compensación.',
          'Jornada Familiar Segundo Semestre (T4): encuentro familiar de fin de año con apoyo distrital.',
          'Activación de bonos de bienestar familiar para quienes requieran alternativa flexible.',
        ],
        targetGroup: 'Colaboradores y su grupo familiar (hijos, cónyuge, padres)',
        periodicity: 'Semestral (T2 y T4)',
        quarters: ['T2', 'T4'],
        responsible: 'Talento Humano y Comité de Bienestar',
        resources: 'Parques IDRD, clubes Compensar/Colsubsidio/Cafam y oferta SDIS',
        indicator: '2 jornadas ejecutadas en el año / 2 obligatorias por ley',
        targetGoal: '100% cumplimiento de las 2 jornadas semestrales',
        evidenceRecord: 'Listas de asistencia familiar y soportes fotográficos',
        allyIds: ['compensar', 'colsubsidio', 'cafam', 'idrd', 'sdis'],
      },
      {
        code: 'SUB-5.2',
        name: 'Cumpleaños con Tarde Libre y Fechas Clave del Hogar',
        focus: 'Reconocimiento personal en el día de cumpleaños y celebraciones significativas familiares.',
        activities: [
          'Otorgamiento de tarde libre remunerada en el mes o día de cumpleaños del colaborador.',
          'Registro automatizado en Calendario 3D de cumpleaños y aniversarios laborales.',
          'Conmemoración del Día de la Madre, Día del Padre y Día de los Niños con agenda distrital.',
        ],
        targetGroup: '100% de colaboradores vinculados',
        periodicity: 'Mensual (según fecha de nacimiento) y fechas calendario',
        quarters: ['T1', 'T2', 'T3', 'T4'],
        responsible: 'Talento Humano y Jefes Inmediatos',
        resources: 'Beneficios Colsubsidio, actividades SDIS y programación de Alcaldías Locales',
        indicator: '(Colaboradores que disfrutaron tarde libre / Cumpleañeros) × 100',
        targetGoal: '100% disfrute oportuno del beneficio',
        evidenceRecord: 'Registro de permisos remunerados y Calendario 3D',
        allyIds: ['colsubsidio', 'sdis', 'alcaldias-locales'],
      },
      {
        code: 'SUB-5.3',
        name: 'Protección a la Maternidad, Paternidad y Lactancia Materna',
        focus: 'Garantía integral de derechos parentales, sala de lactancia y retorno laboral acompañado.',
        activities: [
          'Garantía de 18 semanas de licencia de maternidad (Ley 1822) y licencia parental/paternidad (Ley 2114).',
          'Descansos diarios remunerados de lactancia hasta los 2 años del menor (Ley 2306).',
          'Acreditación y asesoría en Sala Amiga de la Familia Lactante con Integración Social y SDMujer.',
        ],
        targetGroup: 'Madres gestantes, lactantes y padres trabajadores',
        periodicity: 'Permanente según novedades de personal',
        quarters: ['T1', 'T2', 'T3', 'T4'],
        responsible: 'Talento Humano y SG-SST',
        resources: 'Asesoría SDIS (Salas Lactantes), Manzanas del Cuidado (SDMujer) y MinTrabajo',
        indicator: '100% otorgamiento de descansos y licencias sin afectación salarial',
        targetGoal: '100% cumplimiento normativo parental y lactancia',
        evidenceRecord: 'Actas de entrega de beneficio y control de sala de lactancia',
        allyIds: ['sdis', 'sdmujer', 'mintrabajo'],
      },
    ],
  },
];

function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildProgramaAnualHtmlDocument(): string {
  const today = new Date().toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const sectionsRows = DOCUMENT_SECTIONS_SPEC.map(
    (sec) => `
      <tr>
        <td style="border:1px solid #B8CEE0;padding:8px;font-weight:bold;text-align:center;color:#0B436E;">${escapeHtml(sec.number)}</td>
        <td style="border:1px solid #B8CEE0;padding:8px;font-weight:bold;color:#0F2740;">${escapeHtml(sec.title)}</td>
        <td style="border:1px solid #B8CEE0;padding:8px;color:#274059;">${escapeHtml(sec.purpose)}</td>
        <td style="border:1px solid #B8CEE0;padding:8px;color:#274059;">
          <ul style="margin:0;padding-left:16px;">
            ${sec.contents.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
          </ul>
        </td>
        <td style="border:1px solid #B8CEE0;padding:8px;color:#8C6D46;font-weight:bold;">${escapeHtml(sec.linkedFormat)}</td>
      </tr>`
  ).join('');

  const programsHtml = PROGRAMAS_ANUALES.map((prog) => {
    const subRows = prog.subprograms
      .map((sub) => {
        const allies = getAlliesForSubprogram(sub.allyIds);
        const alliesHtml = allies
          .map(
            (a) =>
              `<li><strong>${escapeHtml(a.shortName)}</strong> (${escapeHtml(a.category)}) — <a href="${escapeHtml(a.url)}">${escapeHtml(a.url)}</a></li>`
          )
          .join('');
        return `
        <tr>
          <td style="border:1px solid #B8CEE0;padding:8px;font-weight:bold;color:#0B436E;vertical-align:top;">${escapeHtml(sub.code)}<br/><span style="color:#0F2740;">${escapeHtml(sub.name)}</span></td>
          <td style="border:1px solid #B8CEE0;padding:8px;vertical-align:top;color:#274059;">
            <strong>Enfoque:</strong> ${escapeHtml(sub.focus)}
            <ul style="margin:4px 0 0;padding-left:16px;">
              ${sub.activities.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}
            </ul>
          </td>
          <td style="border:1px solid #B8CEE0;padding:8px;vertical-align:top;color:#274059;">
            <strong>Público:</strong> ${escapeHtml(sub.targetGroup)}<br/>
            <strong>Periodicidad:</strong> ${escapeHtml(sub.periodicity)} (${escapeHtml(sub.quarters.join(', '))})<br/>
            <strong>Responsable:</strong> ${escapeHtml(sub.responsible)}<br/>
            <strong>Indicador / Meta:</strong> ${escapeHtml(sub.indicator)} (${escapeHtml(sub.targetGoal)})<br/>
            <strong>Evidencia:</strong> ${escapeHtml(sub.evidenceRecord)}
          </td>
          <td style="border:1px solid #B8CEE0;padding:8px;vertical-align:top;color:#274059;">
            <ul style="margin:0;padding-left:16px;">${alliesHtml}</ul>
          </td>
        </tr>`;
      })
      .join('');

    return `
      <div style="margin-top:22px;page-break-inside:avoid;">
        <div style="background:#0B436E;color:#FFFFFF;padding:10px 14px;font-weight:bold;font-size:13px;">
          ${escapeHtml(prog.code)} · ${escapeHtml(prog.dimensionName.toUpperCase())} — ${escapeHtml(prog.programTitle)}
        </div>
        <div style="background:#FAF6F0;border:1px solid #E5D7C3;border-top:none;padding:10px 14px;font-size:11px;color:#274059;">
          <p style="margin:0 0 4px;"><strong>Objetivo del Programa:</strong> ${escapeHtml(prog.objective)}</p>
          <p style="margin:0;"><strong>Marco Legal:</strong> ${escapeHtml(prog.legalBasis)}</p>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:10.5px;margin-top:0;">
          <thead>
            <tr style="background:#EEF4F9;color:#0F2740;">
              <th style="border:1px solid #B8CEE0;padding:8px;width:18%;text-align:left;">Subprograma</th>
              <th style="border:1px solid #B8CEE0;padding:8px;width:28%;text-align:left;">Actividades Clave</th>
              <th style="border:1px solid #B8CEE0;padding:8px;width:27%;text-align:left;">Cobertura, Responsable e Indicador</th>
              <th style="border:1px solid #B8CEE0;padding:8px;width:27%;text-align:left;">Aliados Estratégicos Gratuitos (Bogotá)</th>
            </tr>
          </thead>
          <tbody>
            ${subRows}
          </tbody>
        </table>
      </div>`;
  }).join('');

  const alliesDirectoryRows = STRATEGIC_ALLIES_BOGOTA.map(
    (ally) => `
      <tr>
        <td style="border:1px solid #B8CEE0;padding:7px;font-weight:bold;color:#0B436E;">${escapeHtml(ally.name)}</td>
        <td style="border:1px solid #B8CEE0;padding:7px;color:#8C6D46;font-weight:bold;">${escapeHtml(ally.category)}</td>
        <td style="border:1px solid #B8CEE0;padding:7px;color:#274059;">${escapeHtml(ally.freeSupport)}</td>
        <td style="border:1px solid #B8CEE0;padding:7px;color:#0F2740;">${escapeHtml(ally.linkedSubprograms.join(', '))}</td>
        <td style="border:1px solid #B8CEE0;padding:7px;"><a href="${escapeHtml(ally.url)}">${escapeHtml(ally.url)}</a></td>
      </tr>`
  ).join('');

  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40" lang="es">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(PA_DOCUMENT_META.title)} - ${escapeHtml(PA_DOCUMENT_META.code)}</title>
  <style>
    @page { size: letter; margin: 1.6cm; }
    body { font-family: Calibri, Arial, sans-serif; color: #0F2740; font-size: 11pt; line-height: 1.45; }
    h2 { color: #0B436E; border-bottom: 2px solid #8C6D46; padding-bottom: 4px; margin-top: 22px; font-size: 14pt; }
  </style>
</head>
<body>
  <table style="width:100%;border-collapse:collapse;border:2px solid #0B436E;margin-bottom:18px;">
    <tr>
      <td style="width:26%;border:1px solid #0B436E;padding:10px;text-align:center;font-weight:bold;color:#0B436E;font-size:13px;">
        SERPAT<br/><span style="font-size:10px;color:#8C6D46;">SERVICIOS DE PATOLOGÍA S.A.S.</span>
      </td>
      <td style="width:46%;border:1px solid #0B436E;padding:10px;text-align:center;font-weight:bold;font-size:13px;color:#0F2740;">
        ${escapeHtml(PA_DOCUMENT_META.title)}
      </td>
      <td style="width:28%;border:1px solid #0B436E;padding:8px;font-size:10px;color:#0F2740;">
        <strong>CÓDIGO:</strong> ${escapeHtml(PA_DOCUMENT_META.code)}<br/>
        <strong>VERSIÓN:</strong> ${escapeHtml(PA_DOCUMENT_META.version)}<br/>
        <strong>VIGENCIA:</strong> ${escapeHtml(PA_DOCUMENT_META.effectiveYear)}<br/>
        <strong>REFERENCIA:</strong> ${escapeHtml(PA_DOCUMENT_META.manualRef)}<br/>
        <strong>EMISIÓN:</strong> ${escapeHtml(today)}
      </td>
    </tr>
  </table>

  <h2>1. INTRODUCCIÓN, OBJETIVO GENERAL Y ALCANCE</h2>
  <p><strong>Introducción:</strong> En ${escapeHtml(PA_DOCUMENT_META.entity)}, el Programa Anual de Bienestar Social Laboral, Incentivos y Reconocimientos materializa el Manual ${escapeHtml(PA_DOCUMENT_META.manualRef)} articulando cinco dimensiones complementarias: <strong>Física, Mental, Financiera, Social y Familiar</strong>.</p>
  <p><strong>Objetivo General:</strong> Planificar, ejecutar y evaluar de manera sistemática y participativa las actividades anuales de bienestar social laboral, incentivos y reconocimientos, integrando las cinco dimensiones para fortalecer la salud integral, la tranquilidad económica, el clima organizacional y el sentido de pertenencia.</p>
  <p><strong>Alcance:</strong> Aplica al 100% de los colaboradores de Patología Quirúrgica, Histotecnología, Citología, Inmunohistoquímica, Logística y Muestras, y Administración y Calidad durante toda la vigencia ${escapeHtml(PA_DOCUMENT_META.effectiveYear)}.</p>

  <h2>2. ESTRUCTURA DEL DOCUMENTO OFICIAL (LO QUE LLEVA EL FORMATO)</h2>
  <table style="width:100%;border-collapse:collapse;font-size:10.5px;">
    <thead>
      <tr style="background:#0B436E;color:#FFFFFF;">
        <th style="border:1px solid #B8CEE0;padding:8px;width:6%;">Cap.</th>
        <th style="border:1px solid #B8CEE0;padding:8px;width:22%;text-align:left;">Sección del Documento</th>
        <th style="border:1px solid #B8CEE0;padding:8px;width:22%;text-align:left;">Propósito</th>
        <th style="border:1px solid #B8CEE0;padding:8px;width:32%;text-align:left;">Contenido Obligatorio</th>
        <th style="border:1px solid #B8CEE0;padding:8px;width:18%;text-align:left;">Formato / Anexo</th>
      </tr>
    </thead>
    <tbody>
      ${sectionsRows}
    </tbody>
  </table>

  <h2>3. DESGLOSE DE PROGRAMAS, SUBPROGRAMAS Y ALIADOS EN BOGOTÁ</h2>
  ${programsHtml}

  <h2>4. CONSOLIDADO DE ALIADOS ESTRATÉGICOS GRATUITOS EN BOGOTÁ</h2>
  <table style="width:100%;border-collapse:collapse;font-size:10.5px;">
    <thead>
      <tr style="background:#0B436E;color:#FFFFFF;">
        <th style="border:1px solid #B8CEE0;padding:7px;text-align:left;">Entidad Aliada</th>
        <th style="border:1px solid #B8CEE0;padding:7px;text-align:left;">Tipo</th>
        <th style="border:1px solid #B8CEE0;padding:7px;text-align:left;">Apoyo Gratuito</th>
        <th style="border:1px solid #B8CEE0;padding:7px;text-align:left;">Subprogramas</th>
        <th style="border:1px solid #B8CEE0;padding:7px;text-align:left;">Link Oficial</th>
      </tr>
    </thead>
    <tbody>
      ${alliesDirectoryRows}
    </tbody>
  </table>

  <h2>5. CONTROL DE APROBACIÓN Y FIRMAS</h2>
  <table style="width:100%;border-collapse:collapse;margin-top:12px;font-size:11px;">
    <tr>
      <td style="width:33%;border:1px solid #B8CEE0;padding:16px;text-align:center;">
        <br/><br/>______________________________<br/>
        <strong>Talento Humano SerPAT</strong><br/>Elaboró
      </td>
      <td style="width:33%;border:1px solid #B8CEE0;padding:16px;text-align:center;">
        <br/><br/>______________________________<br/>
        <strong>Comité de Bienestar Laboral</strong><br/>Revisó
      </td>
      <td style="width:34%;border:1px solid #B8CEE0;padding:16px;text-align:center;">
        <br/><br/>______________________________<br/>
        <strong>Gerencia General SERPAT</strong><br/>Aprobó
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildProgramaAnualExcelHtml(): string {
  const matrixRows = PROGRAMAS_ANUALES.flatMap((prog) =>
    prog.subprograms.map((sub) => {
      const alliesText = getAlliesForSubprogram(sub.allyIds)
        .map((a) => `${a.shortName} (${a.url})`)
        .join(' | ');
      return `
      <tr>
        <td style="border:1px solid #B8CEE0;padding:6px;font-weight:bold;">${escapeHtml(prog.code)}</td>
        <td style="border:1px solid #B8CEE0;padding:6px;">${escapeHtml(prog.dimensionName)}</td>
        <td style="border:1px solid #B8CEE0;padding:6px;">${escapeHtml(prog.programTitle)}</td>
        <td style="border:1px solid #B8CEE0;padding:6px;font-weight:bold;">${escapeHtml(sub.code)}</td>
        <td style="border:1px solid #B8CEE0;padding:6px;">${escapeHtml(sub.name)}</td>
        <td style="border:1px solid #B8CEE0;padding:6px;">${escapeHtml(sub.activities.join(' | '))}</td>
        <td style="border:1px solid #B8CEE0;padding:6px;">${escapeHtml(sub.targetGroup)}</td>
        <td style="border:1px solid #B8CEE0;padding:6px;">${escapeHtml(sub.quarters.join(', '))} · ${escapeHtml(sub.periodicity)}</td>
        <td style="border:1px solid #B8CEE0;padding:6px;">${escapeHtml(sub.responsible)}</td>
        <td style="border:1px solid #B8CEE0;padding:6px;">${escapeHtml(sub.indicator)} (Meta: ${escapeHtml(sub.targetGoal)})</td>
        <td style="border:1px solid #B8CEE0;padding:6px;">${escapeHtml(sub.evidenceRecord)}</td>
        <td style="border:1px solid #B8CEE0;padding:6px;">${escapeHtml(alliesText)}</td>
      </tr>`;
    })
  ).join('');

  const chapterRows = DOCUMENT_SECTIONS_SPEC.map(
    (s) => `
      <tr>
        <td style="border:1px solid #B8CEE0;padding:6px;font-weight:bold;">${escapeHtml(s.number)}</td>
        <td style="border:1px solid #B8CEE0;padding:6px;font-weight:bold;">${escapeHtml(s.title)}</td>
        <td style="border:1px solid #B8CEE0;padding:6px;">${escapeHtml(s.purpose)}</td>
        <td style="border:1px solid #B8CEE0;padding:6px;">${escapeHtml(s.contents.join(' | '))}</td>
        <td style="border:1px solid #B8CEE0;padding:6px;">${escapeHtml(s.linkedFormat)}</td>
      </tr>`
  ).join('');

  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:x="urn:schemas-microsoft-com:office:excel"
      xmlns="http://www.w3.org/TR/REC-html40" lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Matriz Programa Anual de Bienestar SERPAT PA-BSL-01</title>
</head>
<body style="font-family:Calibri,Arial,sans-serif;">
  <table style="border-collapse:collapse;width:100%;">
    <tr>
      <th colspan="12" style="background:#0B436E;color:#FFFFFF;padding:10px;font-size:14px;border:1px solid #0B436E;">
        SERPAT SERVICIOS DE PATOLOGÍA S.A.S. — ${escapeHtml(PA_DOCUMENT_META.title)} (${escapeHtml(PA_DOCUMENT_META.code)} · Versión ${escapeHtml(PA_DOCUMENT_META.version)} · Vigencia ${escapeHtml(PA_DOCUMENT_META.effectiveYear)})
      </th>
    </tr>
    <tr>
      <th colspan="12" style="background:#FAF6F0;color:#8C6D46;padding:6px;font-size:12px;border:1px solid #D8C3A5;text-align:left;">
        PARTE A · DESGLOSE OFICIAL DE PROGRAMAS, SUBPROGRAMAS Y ALIADOS ESTRATÉGICOS EN BOGOTÁ
      </th>
    </tr>
    <tr style="background:#EEF4F9;color:#0F2740;font-weight:bold;">
      <th style="border:1px solid #B8CEE0;padding:6px;">Cód. Prog.</th>
      <th style="border:1px solid #B8CEE0;padding:6px;">Dimensión</th>
      <th style="border:1px solid #B8CEE0;padding:6px;">Programa</th>
      <th style="border:1px solid #B8CEE0;padding:6px;">Cód. Sub.</th>
      <th style="border:1px solid #B8CEE0;padding:6px;">Subprograma</th>
      <th style="border:1px solid #B8CEE0;padding:6px;">Actividades Desglosadas</th>
      <th style="border:1px solid #B8CEE0;padding:6px;">Público Objetivo</th>
      <th style="border:1px solid #B8CEE0;padding:6px;">Trimestres y Frecuencia</th>
      <th style="border:1px solid #B8CEE0;padding:6px;">Responsable</th>
      <th style="border:1px solid #B8CEE0;padding:6px;">Indicador y Meta</th>
      <th style="border:1px solid #B8CEE0;padding:6px;">Evidencia / Registro</th>
      <th style="border:1px solid #B8CEE0;padding:6px;">Aliados Estratégicos Bogotá (Gratuitos)</th>
    </tr>
    ${matrixRows}
  </table>
  <br/>
  <table style="border-collapse:collapse;width:100%;">
    <tr>
      <th colspan="5" style="background:#0B436E;color:#FFFFFF;padding:8px;font-size:12px;border:1px solid #0B436E;text-align:left;">
        PARTE B · ESTRUCTURA COMPLETA QUE LLEVA EL DOCUMENTO PA-BSL-01
      </th>
    </tr>
    <tr style="background:#EEF4F9;color:#0F2740;font-weight:bold;">
      <th style="border:1px solid #B8CEE0;padding:6px;">Cap.</th>
      <th style="border:1px solid #B8CEE0;padding:6px;">Sección del Documento</th>
      <th style="border:1px solid #B8CEE0;padding:6px;">Propósito</th>
      <th style="border:1px solid #B8CEE0;padding:6px;">Lo que lleva</th>
      <th style="border:1px solid #B8CEE0;padding:6px;">Formato Vinculado</th>
    </tr>
    ${chapterRows}
  </table>
</body>
</html>`;
}

export function buildAliadosConsolidadoHtml(): string {
  const allyRows = STRATEGIC_ALLIES_BOGOTA.map(
    (ally, idx) => `
      <tr>
        <td style="border:1px solid #B8CEE0;padding:7px;text-align:center;font-weight:bold;">${idx + 1}</td>
        <td style="border:1px solid #B8CEE0;padding:7px;font-weight:bold;color:#0B436E;">${escapeHtml(ally.name)}</td>
        <td style="border:1px solid #B8CEE0;padding:7px;color:#8C6D46;font-weight:bold;">${escapeHtml(ally.category)}</td>
        <td style="border:1px solid #B8CEE0;padding:7px;">${escapeHtml(ally.coverage)}</td>
        <td style="border:1px solid #B8CEE0;padding:7px;">${escapeHtml(ally.freeSupport)}</td>
        <td style="border:1px solid #B8CEE0;padding:7px;font-weight:bold;">${escapeHtml(ally.linkedSubprograms.join(', '))}</td>
        <td style="border:1px solid #B8CEE0;padding:7px;"><a href="${escapeHtml(ally.url)}">${escapeHtml(ally.url)}</a></td>
      </tr>`
  ).join('');

  const subprogramCrosswalkRows = PROGRAMAS_ANUALES.flatMap((prog) =>
    prog.subprograms.map((sub) => {
      const allies = getAlliesForSubprogram(sub.allyIds);
      return `
        <tr>
          <td style="border:1px solid #B8CEE0;padding:6px;font-weight:bold;">${escapeHtml(prog.dimensionName)}</td>
          <td style="border:1px solid #B8CEE0;padding:6px;font-weight:bold;color:#0B436E;">${escapeHtml(sub.code)} · ${escapeHtml(sub.name)}</td>
          <td style="border:1px solid #B8CEE0;padding:6px;">${escapeHtml(
            allies.map((a) => `${a.shortName} (${a.category})`).join(' | ')
          )}</td>
          <td style="border:1px solid #B8CEE0;padding:6px;">${escapeHtml(
            allies.map((a) => a.url).join(' | ')
          )}</td>
        </tr>`;
    })
  ).join('');

  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:x="urn:schemas-microsoft-com:office:excel"
      xmlns="http://www.w3.org/TR/REC-html40" lang="es">
<head>
  <meta charset="UTF-8" />
  <title>Consolidado de Aliados Estratégicos Gratuitos en Bogotá - SERPAT</title>
</head>
<body style="font-family:Calibri,Arial,sans-serif;">
  <table style="border-collapse:collapse;width:100%;">
    <tr>
      <th colspan="7" style="background:#0B436E;color:#FFFFFF;padding:10px;font-size:14px;border:1px solid #0B436E;">
        SERPAT SERVICIOS DE PATOLOGÍA S.A.S. — CONSOLIDADO DE ALIADOS ESTRATÉGICOS GRATUITOS EN BOGOTÁ (${escapeHtml(PA_DOCUMENT_META.code)})
      </th>
    </tr>
    <tr>
      <th colspan="7" style="background:#FAF6F0;color:#8C6D46;padding:6px;font-size:11.5px;border:1px solid #D8C3A5;text-align:left;">
        DIRECTORIO DE CAJAS DE COMPENSACIÓN, ALCALDÍAS LOCALES, ENTIDADES DISTRITALES Y PROGRAMAS ESTATALES CON LINK DE VÍNCULO
      </th>
    </tr>
    <tr style="background:#EEF4F9;color:#0F2740;font-weight:bold;">
      <th style="border:1px solid #B8CEE0;padding:7px;">N.º</th>
      <th style="border:1px solid #B8CEE0;padding:7px;">Entidad Aliada</th>
      <th style="border:1px solid #B8CEE0;padding:7px;">Categoría</th>
      <th style="border:1px solid #B8CEE0;padding:7px;">Cobertura y Modalidad</th>
      <th style="border:1px solid #B8CEE0;padding:7px;">Apoyo Gratuito en Bienestar</th>
      <th style="border:1px solid #B8CEE0;padding:7px;">Subprogramas Apoyados</th>
      <th style="border:1px solid #B8CEE0;padding:7px;">Enlace Oficial (Vínculo)</th>
    </tr>
    ${allyRows}
  </table>
  <br/>
  <table style="border-collapse:collapse;width:100%;">
    <tr>
      <th colspan="4" style="background:#0B436E;color:#FFFFFF;padding:8px;font-size:12px;border:1px solid #0B436E;text-align:left;">
        MATRIZ DE ARTICULACIÓN POR SUBPROGRAMA DEL PLAN ANUAL (SUBPROGRAMA ↔ ALIADOS)
      </th>
    </tr>
    <tr style="background:#EEF4F9;color:#0F2740;font-weight:bold;">
      <th style="border:1px solid #B8CEE0;padding:6px;">Dimensión</th>
      <th style="border:1px solid #B8CEE0;padding:6px;">Subprograma</th>
      <th style="border:1px solid #B8CEE0;padding:6px;">Aliados Estratégicos Asignados</th>
      <th style="border:1px solid #B8CEE0;padding:6px;">Enlaces de Acceso Directo</th>
    </tr>
    ${subprogramCrosswalkRows}
  </table>
</body>
</html>`;
}

function triggerFileDownload(content: string, mimeType: string, filename: string) {
  const blob = new Blob(['\uFEFF' + content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadProgramaAnualWordDoc(): string {
  const filename = 'FORMATO_PROGRAMA_ANUAL_BIENESTAR_SERPAT_PA-BSL-01.doc';
  triggerFileDownload(
    buildProgramaAnualHtmlDocument(),
    'application/msword;charset=utf-8',
    filename
  );
  return filename;
}

export function downloadProgramaAnualExcelXls(): string {
  const filename = 'MATRIZ_PROGRAMA_ANUAL_BIENESTAR_SERPAT_PA-BSL-01.xls';
  triggerFileDownload(
    buildProgramaAnualExcelHtml(),
    'application/vnd.ms-excel;charset=utf-8',
    filename
  );
  return filename;
}

export function downloadAliadosEstrategicosConsolidado(): string {
  const filename = 'CONSOLIDADO_ALIADOS_ESTRATEGICOS_BOGOTA_SERPAT_PA-BSL-01.xls';
  triggerFileDownload(
    buildAliadosConsolidadoHtml(),
    'application/vnd.ms-excel;charset=utf-8',
    filename
  );
  return filename;
}
