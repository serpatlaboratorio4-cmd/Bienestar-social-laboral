import type { SectionId } from '../types';

export type CharacterPoseId =
  | 'rostro'
  | 'saludo'
  | 'guino'
  | 'tubos'
  | 'microscopio'
  | 'muestras'
  | 'escribiendo'
  | 'caminando'
  | 'izquierda'
  | 'derecha'
  | 'explicando'
  | 'levantando'
  | 'cabeza'
  | 'concentracion'
  | 'aprobacion'
  | 'mostrando'
  | 'educativa'
  | 'enfoque'
  | 'sorprendida'
  | 'motivada'
  | 'relajada'
  | 'despedida';

export interface ModuleRegistryItem {
  id: string;
  sectionId: SectionId;
  moduleCode: string;
  title: string;
  shortTitle: string;
  statusLabel: string;
  summary: string;
  outcome: string;
  accentTone: 'blue' | 'sand';
  tutorial: {
    durationLabel: string;
    narrationScript: string;
    poseSequence: CharacterPoseId[];
    previewTitle: string;
    previewSummary: string;
    navigationSteps: Array<{
      step: string;
      location: string;
      action: string;
    }>;
  };
}

export const MODULES_REGISTRY: ModuleRegistryItem[] = [
  {
    id: 'mod-inicio',
    sectionId: 'inicio',
    moduleCode: 'Inicio',
    title: 'Pantalla de Inicio y Navegación',
    shortTitle: 'Inicio',
    statusLabel: 'Panel Principal · Disponible',
    summary:
      'Centro de control con accesos rápidos a cada módulo, indicadores en tiempo real y guía audiovisual interactiva.',
    outcome: 'Ubica cualquier función en un solo toque desde móvil o escritorio.',
    accentTone: 'blue',
    tutorial: {
      durationLabel: '20 seg',
      narrationScript:
        '¡Hola! Qué alegría darte la bienvenida a la herramienta de bienestar social laboral, incentivos y reconocimientos de SerPAT. Desde esta pantalla de inicio puedes ver el resumen general del laboratorio y abrir cualquiera de los ocho módulos en un toque. En computador usa el menú lateral izquierdo, y en tu celular usa la barra inferior para cambiar rápidamente entre secciones.',
      poseSequence: ['saludo', 'explicando', 'educativa', 'aprobacion'],
      previewTitle: 'Mapa rápido de navegación SerPAT',
      previewSummary:
        'Menú lateral en escritorio y barra inferior ergonómica en móvil con acceso directo a todos los módulos.',
      navigationSteps: [
        {
          step: '01',
          location: 'Menú lateral o barra inferior',
          action: 'Elige entre Inicio, Presentación, Manual, Plan Anual, Registro, Incentivos, Patty IA, Reportes o Calendario 3D.',
        },
        {
          step: '02',
          location: 'Tarjetas del Dashboard',
          action: 'Toca "Abrir módulo" para entrar o "Ver tutoría" para escuchar esta guía.',
        },
        {
          step: '03',
          location: 'Botón superior derecho',
          action: 'Inicia sesión con Google para sincronizar tus datos en la nube SerPAT.',
        },
      ],
    },
  },
  {
    id: 'mod-presentacion',
    sectionId: 'presentacion',
    moduleCode: 'Módulo 1',
    title: 'Presentación Institucional y Cultura SerPAT',
    shortTitle: 'Presentación',
    statusLabel: 'Módulo 1 · Activo',
    summary:
      'Visión humana del área de bienestar social laboral, pilares de sistematización e indicadores del laboratorio de patología.',
    outcome: 'Conoce los 4 pilares operativos del programa de bienestar.',
    accentTone: 'sand',
    tutorial: {
      durationLabel: '22 seg',
      narrationScript:
        'En el Módulo 1 de Presentación conocerás el propósito humano de nuestra herramienta en SerPAT Servicios de Patología. Aquí ves los cuatro indicadores principales en tiempo real, los botones directos para registrarte o conversar con Patty, y los cuatro pilares que conectan nuestro trabajo clínico con el cuidado integral de cada colaborador.',
      poseSequence: ['explicando', 'levantando', 'mostrando', 'motivada'],
      previewTitle: 'Panel breve · Módulo 1 Presentación',
      previewSummary:
        'Portada institucional con logotipo SerPAT, métricas vivas y accesos directos a Registro y Patty IA.',
      navigationSteps: [
        {
          step: '01',
          location: 'Cabecera de Módulo 1',
          action: 'Revisa los dos botones principales: Registrarme o Conversar con Patty IA.',
        },
        {
          step: '02',
          location: 'Franja de 4 indicadores',
          action: 'Consulta colaboradores registrados, recompensas activas y reportes emitidos.',
        },
        {
          step: '03',
          location: 'Tarjetas numeradas 01 a 04',
          action: 'Explora cómo se articula cada fase de la sistematización laboral.',
        },
      ],
    },
  },
  {
    id: 'mod-manual',
    sectionId: 'manual',
    moduleCode: 'Módulo 2',
    title: 'Manual de Bienestar Social Laboral / Incentivos y Reconocimientos',
    shortTitle: 'Manual',
    statusLabel: 'Código MD-PP-01 · Activo',
    summary:
      'Documento normativo institucional con introducción, objetivos, alcance, responsables, 14 definiciones, normograma legal, flujograma 3D y matriz detallada.',
    outcome: 'Consulta responsables, lineamientos, normograma, flujograma 3D y matriz detallada.',
    accentTone: 'blue',
    tutorial: {
      durationLabel: '32 seg',
      narrationScript:
        'En el Módulo 2 encuentras el Manual de Bienestar Social Laboral, Incentivos y Reconocimientos de SerPAT. Desde los botones superiores puedes descargar directamente el manual, el instrumento diagnóstico y el formato de lista de asistencia, y recorrer pestañas como Introducción, Objetivos, Alcance, Responsables, Definiciones, Normograma, Flujograma en 3D y Matriz Detallada.',
      poseSequence: ['explicando', 'concentracion', 'educativa', 'aprobacion'],
      previewTitle: 'Panel breve · Manual MD-PP-01 y Flujograma 3D',
      previewSummary:
        'Descargas directas · Responsables · Definiciones · Normograma · Flujograma 3D · Matriz.',
      navigationSteps: [
        {
          step: '01',
          location: 'Pestañas del Manual',
          action:
            'Alterna entre Introducción, Objetivos, Alcance, Responsables, Definiciones, Normograma, Flujograma 3D y Matriz Detallada.',
        },
        {
          step: '02',
          location: 'Sección Responsables y Flujograma 3D',
          action:
            'Explora los 8 cargos comprometidos y pasa el cursor sobre los bloques 3D para abrir sus nubes descriptivas.',
        },
        {
          step: '03',
          location: 'Matriz Detallada MDBSL-01',
          action:
            'Consulta cada actividad numerada del 1 al 12 con su descripción, responsable y registro oficial.',
        },
      ],
    },
  },
  {
    id: 'mod-programa-anual',
    sectionId: 'programa_anual',
    moduleCode: 'Módulo 3',
    title: 'Programa Anual de Bienestar Social Laboral, Incentivos / Reconocimientos',
    shortTitle: 'Plan Anual',
    statusLabel: 'Código PA-BSL-01 · Activo',
    summary:
      'Planeación anual de bienestar, incentivos y reconocimientos en SerPAT con su introducción, 5 dimensiones del bienestar, objetivo general, alcance por áreas y semáforo 3D de cumplimiento.',
    outcome: 'Navega por las 5 dimensiones, el objetivo anual, alcance y semáforo 3D.',
    accentTone: 'sand',
    tutorial: {
      durationLabel: '30 seg',
      narrationScript:
        'Justo después del Manual entramos al Módulo 3: el Programa Anual de Bienestar Social Laboral, Incentivos y Reconocimientos de SerPAT. Aquí puedes usar las pestañas superiores para ir directo a la Introducción, el Objetivo General del Plan Anual por trimestres, el Alcance o el Semáforo interactivo en 3D que mide el cumplimiento de actividades para articularlo con el cronograma anual.',
      poseSequence: ['saludo', 'explicando', 'educativa', 'motivada'],
      previewTitle: 'Panel breve · Plan Anual PA-BSL-01',
      previewSummary:
        'Introducción · 5 Dimensiones · Objetivo General · Alcance · Semáforo 3D.',
      navigationSteps: [
        {
          step: '01',
          location: 'Pestañas superiores del Plan Anual',
          action:
            'Alterna entre Vista completa, 01. Introducción y 5 Dimensiones, 02. Objetivo General, 03. Alcance y 04. Semáforo 3D.',
        },
        {
          step: '02',
          location: 'Selector de las 5 Dimensiones y Trimestres',
          action:
            'Haz clic en Física, Mental, Financiera, Social o Familiar y revisa la ejecución en los cuatro trimestres del año.',
        },
        {
          step: '03',
          location: 'Semáforo 3D de Cumplimiento y Alcance',
          action:
            'Marca el estado de las actividades para ver cambiar las luces del semáforo 3D y consulta el alcance por área SerPAT.',
        },
      ],
    },
  },
  {
    id: 'mod-registro',
    sectionId: 'registro',
    moduleCode: 'Módulo 4',
    title: 'Registro de Colaboradores y Correo de Bienvenida',
    shortTitle: 'Registro',
    statusLabel: 'Captura y Base de Datos · Activo',
    summary:
      'Inscripción ágil por área de patología con acreditación de 100 puntos iniciales y envío automático de correo de agradecimiento.',
    outcome: 'Vincula tu perfil y recibe tu comprobante de bienvenida al instante.',
    accentTone: 'blue',
    tutorial: {
      durationLabel: '24 seg',
      narrationScript:
        '¡Muy fácil! En el módulo de Registro solo debes escribir tu nombre completo, tu correo electrónico, elegir tu área de patología como Histotecnología o Patología Quirúrgica, indicar tu cargo y tu prioridad de bienestar. Al enviarlo, quedas en nuestra base de datos con cien puntos iniciales y recibes automáticamente tu correo de agradecimiento con vista previa y descarga.',
      poseSequence: ['escribiendo', 'educativa', 'guino', 'aprobacion'],
      previewTitle: 'Panel breve · Registro y Bienvenida',
      previewSummary:
        'Formulario en dos columnas con validación inmediata, bono de +100 puntos y vista previa del correo emitido.',
      navigationSteps: [
        {
          step: '01',
          location: 'Campos obligatorios (*)',
          action: 'Completa nombre, correo, área de patología, cargo y prioridad de bienestar.',
        },
        {
          step: '02',
          location: 'Botón Completar registro',
          action: 'Guarda el registro en base de datos y genera el correo de agradecimiento.',
        },
        {
          step: '03',
          location: 'Comprobante interactivo',
          action: 'Visualiza el correo enviado o descárgalo en formato .eml con un clic.',
        },
      ],
    },
  },
  {
    id: 'mod-incentivos',
    sectionId: 'incentivos',
    moduleCode: 'Módulo 5',
    title: 'Recompensas Personalizadas y Métricas de Desempeño',
    shortTitle: 'Incentivos',
    statusLabel: 'Recompensas y Desempeño · Activo',
    summary:
      'Catálogo de beneficios por categorías y motor automático que convierte desempeño clínico y bioseguridad en puntos canjeables.',
    outcome: 'Calcula puntajes automáticamente y solicita recompensas personalizadas.',
    accentTone: 'sand',
    tutorial: {
      durationLabel: '25 seg',
      narrationScript:
        'En el módulo cinco de Incentivos y Métricas gestionamos reconocimientos hechos a la medida de nuestro laboratorio. Arriba puedes filtrar las recompensas por categoría y solicitar la que más te inspire. Abajo encontrarás el evaluador automático: al deslizar los indicadores de precisión diagnóstica, entrega oportuna, bioseguridad y compañerismo, el sistema calcula los puntos y te sugiere la recompensa ideal.',
      poseSequence: ['microscopio', 'mostrando', 'motivada', 'aprobacion'],
      previewTitle: 'Panel breve · Incentivos y Desempeño',
      previewSummary:
        'Filtros por categoría, tarjetas de canje en un clic y barras deslizantes de evaluación automática.',
      navigationSteps: [
        {
          step: '01',
          location: 'Filtros de categoría',
          action: 'Filtra entre Salud y Descanso, Formación Clínica, Bienestar Familiar y Reconocimiento.',
        },
        {
          step: '02',
          location: 'Botón Solicitar recompensa',
          action: 'Registra tu solicitud de canje al instante en el historial sincronizado.',
        },
        {
          step: '03',
          location: 'Evaluador automático',
          action: 'Ajusta los porcentajes de desempeño y presiona "Registrar evaluación".',
        },
      ],
    },
  },
  {
    id: 'mod-patty',
    sectionId: 'patty',
    moduleCode: 'Módulo 6',
    title: 'Patty — Asistente Virtual con IA Generativa',
    shortTitle: 'Patty IA',
    statusLabel: 'IA Generativa · Activo',
    summary:
      'Conversación natural sobre ergonomía y beneficios, generación de reportes a medida enviados por correo y creación de productos.',
    outcome: 'Resuelve dudas, crea guías o comunicados y envía resúmenes por correo.',
    accentTone: 'blue',
    tutorial: {
      durationLabel: '26 seg',
      narrationScript:
        '¡Aquí en el módulo seis trabaja nuestra querida asistente Patty con inteligencia artificial generativa y búsqueda en Google! Primero escribe tu nombre y tu correo arriba. Luego conversa con naturalidad, pídele redactar mensajes de cumpleaños con un clic, genera reportes personalizados enviados a tu correo o crea productos de bienestar listos para compartir.',
      poseSequence: ['concentracion', 'educativa', 'levantando', 'guino'],
      previewTitle: 'Panel breve · Tres modos de Patty IA',
      previewSummary:
        'Selector segmentado: Conversación Natural · Reporte Personalizado · Realizar Productos.',
      navigationSteps: [
        {
          step: '01',
          location: 'Cabecera de identificación',
          action: 'Ingresa tu nombre, correo y área para que Patty adapte cada respuesta.',
        },
        {
          step: '02',
          location: 'Pestañas de modo',
          action: 'Cambia entre Conversación, Reporte Personalizado o Realizar Productos.',
        },
        {
          step: '03',
          location: 'Envío por correo',
          action: 'Pulsa "Enviar resumen al correo" para recibir el detalle completo de tu atención.',
        },
      ],
    },
  },
  {
    id: 'mod-reportes',
    sectionId: 'reportes',
    moduleCode: 'Módulo 7',
    title: 'Base de Datos y Reportes Automáticos',
    shortTitle: 'Reportes',
    statusLabel: 'Analítica y Correos · Activo',
    summary:
      'Distribución de registros por área de patología, bitácora cronológica de actividad, exportación CSV y bandeja de correos emitidos.',
    outcome: 'Audita la actividad en tiempo real y envía reportes consolidados.',
    accentTone: 'sand',
    tutorial: {
      durationLabel: '22 seg',
      narrationScript:
        'En el módulo siete de Reportes Automáticos tienes visibilidad completa de toda la actividad del laboratorio. Observas las barras de participación por departamento, descargas la bitácora en formato CSV, envías un reporte consolidado a cualquier correo con un botón y revisas el registro completo de los correos emitidos.',
      poseSequence: ['mostrando', 'explicando', 'relajada', 'despedida'],
      previewTitle: 'Panel breve · Reportes y Correos',
      previewSummary:
        'Gráfica de barras por departamento, tabla cronológica, botón CSV y visor de correos enviados.',
      navigationSteps: [
        {
          step: '01',
          location: 'Barras por departamento',
          action: 'Visualiza cuántos colaboradores están registrados en cada área clínica.',
        },
        {
          step: '02',
          location: 'Exportación y envío',
          action: 'Usa "Descargar CSV" o ingresa un correo para enviar el consolidado automático.',
        },
        {
          step: '03',
          location: 'Registro de correos',
          action: 'Haz clic en cualquier correo emitido para leer su contenido completo.',
        },
      ],
    },
  },
  {
    id: 'mod-calendario',
    sectionId: 'calendario',
    moduleCode: 'Módulo 8',
    title: 'Calendario 3D de Colombia, Alertas y Reloj en Vivo',
    shortTitle: 'Calendario 3D',
    statusLabel: 'Tiempo Real y Ley Emiliani · Activo',
    summary:
      'Calendario interactivo en 3D actualizado y cambiante con festivos en Colombia, alertas automáticas, reloj con sonido clock-clock de manecillas y cuenta regresiva del año.',
    outcome: 'Planifica fechas especiales en Colombia con alertas vivas y reloj sonoro.',
    accentTone: 'blue',
    tutorial: {
      durationLabel: '26 seg',
      narrationScript:
        '¡Y en el Módulo 8 tienes nuestro Calendario Interactivo en 3D actualizado para Colombia! Allí se calculan automáticamente todos los festivos de Ley Emiliani, Semana Santa, días especiales de bienestar laboral, salud y los cumpleaños del equipo SerPAT con alertas automáticas. Además puedes activar el sonido real clock-clock de las manecillas del reloj y ver la cuenta regresiva del año. ¡Gracias por recorrer toda la plataforma conmigo, estamos listos para cuidar al equipo SerPAT!',
      poseSequence: ['mostrando', 'educativa', 'motivada', 'despedida'],
      previewTitle: 'Panel breve · Calendario 3D y Reloj Clock-Clock',
      previewSummary:
        'Reloj 3D con tic-tac real · Cuenta regresiva del año · Alertas y festivos de Colombia.',
      navigationSteps: [
        {
          step: '01',
          location: 'Reloj 3D y Cuenta Regresiva',
          action:
            'Haz clic en el reloj o en "Activar sonido Clock-Clock" para escuchar las manecillas en tiempo real.',
        },
        {
          step: '02',
          location: 'Alertas de Fechas Especiales',
          action:
            'Revisa los festivos y fechas próximas de Colombia y pulsa "Ver en calendario 3D" para saltar al día.',
        },
        {
          step: '03',
          location: 'Calendario 3D Cambiante',
          action:
            'Cambia de año o mes y pasa el cursor sobre las fechas especiales para ver sus nubes y detalle legal.',
        },
      ],
    },
  },
  {
    id: 'mod-buzon',
    sectionId: 'buzon',
    moduleCode: 'Módulo 9',
    title: 'Buzón de Sugerencias y Canal PQRSF con Lead de Correo',
    shortTitle: 'Buzón PQRSF',
    statusLabel: 'PQRSF y Leads · Activo',
    summary:
      'Canal directo y amigable para radicar Peticiones, Quejas, Reclamos, Solicitudes o Felicitaciones con registro de lead de correo electrónico y acuse automático.',
    outcome: 'Radica PQRSF con acuse de recibo al correo y seguimiento en línea.',
    accentTone: 'sand',
    tutorial: {
      durationLabel: '24 seg',
      narrationScript:
        '¡Y en el Módulo 9 te recibe nuestro equipo del laboratorio en el Buzón de Sugerencias de SerPAT! Aquí puedes elegir si deseas enviar una Petición, Queja, Reclamo, Solicitud o Felicitación, ingresar tu correo electrónico en el campo Lead de contacto para recibir tu número de radicado y respuesta oficial, y hacer seguimiento en tiempo real. ¡Tu voz nos ayuda a cuidar cada día más al equipo SerPAT!',
      poseSequence: ['saludo', 'explicando', 'aprobacion', 'despedida'],
      previewTitle: 'Panel breve · Buzón de Sugerencias PQRSF',
      previewSummary:
        'Selector PQRSF · Lead de correo obligatorio · Acuse .eml · Seguimiento de radicados.',
      navigationSteps: [
        {
          step: '01',
          location: 'Selector de Tipo PQRSF',
          action:
            'Elige entre Petición, Queja, Reclamo, Solicitud o Felicitación según tu mensaje.',
        },
        {
          step: '02',
          location: 'Bloque Lead de Correo Electrónico',
          action:
            'Escribe tu correo electrónico para recibir tu radicado oficial y respuesta directa.',
        },
        {
          step: '03',
          location: 'Seguimiento de Radicados y Leads',
          action:
            'Consulta el estado de tu radicado, descarga el acuse (.eml) o exporta leads en CSV.',
        },
      ],
    },
  },
];
