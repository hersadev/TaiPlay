// Novedades normativas y técnicas desde el último examen que pueden caer en
// la convocatoria de 2026. Cada entrada se ha contrastado con el texto
// oficial (BOE, DOUE o la documentación del fabricante) y está desarrollada
// en la ficha del tema que enlaza (`temas`).
//
// REVISADO es la fecha de la última revisión completa. Cada lunes la Action
// .github/workflows/normas.yml mira en el BOE si alguna norma citada ha
// cambiado (scripts/normas-boe.mjs) y abre un aviso: entonces se lee el
// cambio, se añade aquí la entrada, se actualiza la ficha y se guarda la
// revisión con `node scripts/normas-boe.mjs --actualizar`.
//
// Campos: fecha (AAAA-MM-DD, de publicación o de efecto), titulo, norma (la
// cita completa), url (texto oficial), temas (ids de ficha), que (qué
// cambia, en prosa) y examen (qué es lo preguntable).

const BOE = (id) => `https://www.boe.es/buscar/act.php?id=${id}`;
const DIARIO = (id) => `https://www.boe.es/diario_boe/txt.php?id=${id}`;

export const REVISADO = '2026-12-17';

export const AMBITOS = [
  ['normativa', 'Normativa'],
  ['tecnologia', 'Tecnología'],
];

export const NOVEDADES = [
  {
    fecha: '2026-10-23',
    ambito: 'normativa',
    titulo: 'La dependencia reconocida equivale a un grado de discapacidad',
    norma: 'Ley 4/2026, de 1 de octubre, que modifica el texto refundido de la Ley General de derechos de las personas con discapacidad y la Ley 39/2006',
    url: BOE('BOE-A-2026-20528'),
    temas: ['B1T05'],
    que: 'Desde el **23 de octubre de 2026**, quien tiene reconocida una **dependencia de grado I** se considera persona con una discapacidad del **33 %**, y la de **grado II o III**, del **65 %** (salvo en el ámbito tributario). Además, la Ley 39/2006 deja de hablar de «actividades **básicas** de la vida diaria» y dice solo «actividades de la vida diaria».',
    examen: 'Las equivalencias 33 % y 65 %, y que las preguntas antiguas con «actividades básicas de la vida diaria» citan la redacción anterior.',
  },
  {
    fecha: '2026-10-06',
    ambito: 'normativa',
    titulo: 'Disolución de las Cortes y Gobierno en funciones',
    norma: 'Real Decreto 806/2026, de 5 de octubre, de disolución del Congreso de los Diputados y del Senado y de convocatoria de elecciones',
    url: DIARIO('BOE-A-2026-20742'),
    temas: ['B1T03'],
    que: 'Disolvió las dos Cámaras y convocó elecciones generales para el **29 de noviembre de 2026**. Desde las elecciones, el Gobierno está **en funciones**: limita su gestión al despacho ordinario de los asuntos públicos (art. 21 de la Ley 50/1997) hasta que tome posesión el nuevo. Con la disolución **caducan los asuntos en trámite** en las Cámaras, como los proyectos de ley (las iniciativas legislativas populares no decaen).',
    examen: 'Lo que no puede hacer un Gobierno en funciones (aprobar el proyecto de Presupuestos, presentar proyectos de ley, proponer la disolución o plantear la cuestión de confianza) y qué pasa con los proyectos de ley pendientes.',
  },
  {
    fecha: '2026-10-06',
    ambito: 'normativa',
    titulo: 'Caduca el proyecto de ley española de inteligencia artificial',
    norma: 'Proyecto de Ley Orgánica para el buen uso y la gobernanza de la IA (aprobado por el Consejo de Ministros el 26 de mayo de 2026)',
    url: DIARIO('BOE-A-2026-20742'),
    temas: ['B1T07'],
    que: 'Debía designar las autoridades españolas de vigilancia y fijar el régimen sancionador del Reglamento europeo de IA, pero **decayó con la disolución de las Cortes**. Hoy no hay ley española de IA: rige directamente el Reglamento (UE) 2024/1689.',
    examen: 'Que el marco vigente es el Reglamento europeo; una opción que cite una «ley española de IA» en vigor es falsa.',
  },
  {
    fecha: '2026-07-27',
    ambito: 'normativa',
    titulo: 'Ómnibus digital: se retrasan las obligaciones de la IA de alto riesgo',
    norma: 'Reglamento (UE) 2026/1744, de 8 de julio de 2026, que modifica el Reglamento (UE) 2024/1689 de inteligencia artificial',
    url: 'https://www.boe.es/buscar/doc.php?id=DOUE-L-2026-81147',
    temas: ['B1T07'],
    que: 'En vigor desde el **27 de julio de 2026**. Simplifica el Reglamento de IA y retrasa las obligaciones de los sistemas de **alto riesgo**: al **2 de diciembre de 2027** los del anexo III (los que se clasifican por su uso, como el empleo o la educación) y al **2 de agosto de 2028** los del anexo I (los que van integrados en productos regulados). Antes eran el 2 de agosto de 2026 y de 2027.',
    examen: 'El calendario de aplicación del Reglamento de IA, que es lo que más se pregunta de él.',
  },
  {
    fecha: '2026-05-20',
    ambito: 'normativa',
    titulo: 'Reforma del artículo 69.3 de la Constitución: Formentera elige su senador',
    norma: 'Reforma del apartado 3 del artículo 69 de la Constitución Española, de 19 de mayo de 2026 (BOE del 20)',
    url: DIARIO('BOE-A-2026-10881'),
    temas: ['B1T01', 'B1T02'],
    que: 'Hasta ahora, Ibiza y Formentera formaban una sola circunscripción para el Senado. Con la reforma, **Formentera elige su propio senador**. Es la cuarta reforma de la Constitución, tras las de los arts. 13.2 (1992), 135 (2011) y 49 (2024).',
    examen: 'La lista de reformas constitucionales y el reparto de senadores en las islas (Gran Canaria, Mallorca y Tenerife eligen 3; las demás islas o agrupaciones, 1).',
  },
  {
    fecha: '2026-05-08',
    ambito: 'normativa',
    titulo: 'El Foro de Gobierno Abierto pasa a regularse por real decreto',
    norma: 'Real Decreto 371/2026, de 6 de mayo, por el que se crea y regula el Foro de Gobierno Abierto',
    url: BOE('BOE-A-2026-9880'),
    temas: ['B1T04'],
    que: 'El Foro, el órgano donde Administraciones y sociedad civil deciden juntas los planes de gobierno abierto, se regía por una orden ministerial de 2018. Ahora tiene rango de real decreto, está adscrito a la **Secretaría de Estado de Función Pública** y su pleno es **paritario**: **64 vocalías**, 32 de las Administraciones públicas y 32 de la sociedad civil.',
    examen: 'La adscripción y la composición paritaria 32 + 32.',
  },
  {
    fecha: '2025-10-06',
    ambito: 'normativa',
    titulo: 'V Plan de Gobierno Abierto (2025-2029)',
    norma: 'V Plan de Gobierno Abierto de España, aprobado por el pleno del Foro de Gobierno Abierto el 6 de octubre de 2025',
    url: 'https://www.transparencia.gob.es/transparencia/transparencia_Home/index/Gobierno-abierto.html',
    temas: ['B1T04'],
    que: 'Sustituye al IV Plan (2020-2024). Está en vigor del **6 de octubre de 2025 al 6 de octubre de 2029** y tiene **10 compromisos** que agrupan **218 iniciativas**: 123 de la Administración General del Estado, 82 de las comunidades autónomas y 13 de las entidades locales (a través de la FEMP).',
    examen: 'Cuántos compromisos tiene (10, como el IV) y sus fechas. Las preguntas de exámenes anteriores sobre «el plan vigente» se refieren al IV.',
  },
  {
    fecha: '2025-04-02',
    ambito: 'normativa',
    titulo: 'Nuevo reglamento del DNI y DNI digital',
    norma: 'Real Decreto 255/2025, de 1 de abril, por el que se regula el Documento Nacional de Identidad',
    url: BOE('BOE-A-2025-6601'),
    temas: ['B1T06'],
    que: 'Deroga el RD 1553/2005. El DNI sigue siendo **obligatorio a partir de los 14 años** para los residentes en España, y la norma regula el **DNI digital**, que se lleva en la app **MiDNI** y sirve para identificarse con la misma eficacia que el físico. Los certificados de autenticación y de firma del DNI valen **24 meses**.',
    examen: 'La edad de obligatoriedad, el DNI digital y la validez de los certificados.',
  },
  {
    fecha: '2024-08-22',
    ambito: 'normativa',
    titulo: 'Ley de paridad: 40 % de cada sexo en el Gobierno, las listas y los consejos',
    norma: 'Ley Orgánica 2/2024, de 1 de agosto, de representación paritaria y presencia equilibrada de mujeres y hombres',
    url: BOE('BOE-A-2024-15936'),
    temas: ['B1T03', 'B1T05'],
    que: 'Lleva la **presencia equilibrada** de la LO 3/2007 (ningún sexo por encima del 60 % ni por debajo del 40 %) a donde antes no obligaba: el **Consejo de Ministros** (nuevo art. 12.2 bis de la Ley 50/1997, para Vicepresidentes y Ministros), las **listas electorales** (art. 44 bis de la LOREG) y los **consejos de administración** de las sociedades cotizadas (art. 529 bis de la Ley de Sociedades de Capital).',
    examen: 'El mínimo del 40 % y a quién se aplica en el Gobierno (Vicepresidentes y Ministros, no los Secretarios de Estado, que no son miembros del Gobierno).',
  },
  {
    fecha: '2024-02-17',
    ambito: 'normativa',
    titulo: 'Reforma del artículo 49 de la Constitución: «personas con discapacidad»',
    norma: 'Reforma del artículo 49 de la Constitución Española, de 15 de febrero de 2024 (BOE del 17)',
    url: DIARIO('BOE-A-2024-3099'),
    temas: ['B1T01', 'B1T05'],
    que: 'El art. 49 dejó de hablar de «disminuidos físicos, sensoriales y psíquicos» y habla de **personas con discapacidad**, que ejercen los derechos del Título I en condiciones de libertad e igualdad reales y efectivas.',
    examen: 'La redacción nueva y el lugar del art. 49 en la Constitución: es un principio rector de la política social y económica (Capítulo III del Título I), no un derecho fundamental.',
  },
  {
    fecha: '2022-10-07',
    ambito: 'normativa',
    titulo: 'Funcionarias víctimas de violencia sexual: los mismos derechos que las de violencia de género',
    norma: 'Ley Orgánica 10/2022, de 6 de septiembre, de garantía integral de la libertad sexual',
    url: BOE('BOE-A-2022-14630'),
    temas: ['B1T05'],
    que: 'No es nueva, pero completa la parte de violencia de género del tema 5. Protege a **cualquier persona** frente a las violencias sexuales y extiende a las funcionarias víctimas de violencia sexual los derechos del TREBEP: reducción o reordenación de jornada (art. 49 d), traslado sin vacante de necesaria cobertura (art. 82.1) y **excedencia sin tiempo mínimo de servicios** (art. 89.1 d), con reserva del puesto los primeros seis meses.',
    examen: 'Que la excedencia por violencia sexual no exige haber trabajado un tiempo mínimo y los artículos del TREBEP afectados.',
  },
  {
    fecha: '2025-10-14',
    ambito: 'tecnologia',
    titulo: 'Fin del soporte de Windows 10',
    norma: 'Ciclo de vida de Microsoft: Windows 10 Home y Pro',
    url: 'https://learn.microsoft.com/es-es/lifecycle/products/windows-10-home-and-pro',
    temas: ['B2T04'],
    que: 'Desde el **14 de octubre de 2025**, Windows 10 ya no recibe actualizaciones de seguridad gratuitas. Las organizaciones pueden pagar las **ESU** (*Extended Security Updates*, actualizaciones de seguridad extendidas) hasta **tres años** más. La alternativa es Windows 11, que exige **TPM 2.0**, **UEFI con arranque seguro**, 4 GB de RAM y 64 GB de almacenamiento.',
    examen: 'Los requisitos de Windows 11 y qué son las ESU.',
  },
  {
    fecha: '2024-11-01',
    ambito: 'tecnologia',
    titulo: 'Windows Server 2025',
    norma: 'Ciclo de vida de Microsoft: Windows Server 2025',
    url: 'https://learn.microsoft.com/es-es/lifecycle/products/windows-server-2025',
    temas: ['B2T04'],
    que: 'Disponible desde **noviembre de 2024**, con soporte estándar hasta 2029 y ampliado hasta 2034. Windows Server 2019 salió del soporte estándar en enero de 2024 y Windows Server 2016 acaba el ampliado en enero de 2027.',
    examen: 'Qué versión de servidor es la actual y la diferencia entre soporte estándar (actualizaciones y mejoras) y ampliado (solo seguridad).',
  },
];
