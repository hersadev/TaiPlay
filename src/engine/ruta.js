// Ruta recomendada: el orden en que conviene estudiar si se parte de cero,
// en etapas y pasos que se marcan solos con el progreso guardado. Solo usa
// recuentos ligeros (data/resumen.json) para que la portada pueda mostrar el
// siguiente paso sin descargar las lecciones, el temario ni los exámenes.
//
// El orden sigue el peso de cada cosa en el examen (ver pages/ExamenPage):
// el supuesto práctico vale la mitad de la nota y combina el bloque II con el
// III (desarrollo) o con el IV (sistemas); el bloque I son unas 21 de las 80
// preguntas de la primera parte.

// Los dos supuestos del examen. `titulo` es el de la parte en data/exams
// (los intentos guardan «<examen> · <parte>») y `ids`, el trozo del id de
// sus preguntas (tai2024A-S1-3).
export const SUPUESTOS = {
  desarrollo: {
    label: 'Desarrollo',
    bloques: 'bloques II y III',
    temas: 'programación, desarrollo web, bases de datos e ingeniería del software',
    titulo: 'Supuesto I',
    ids: '-S1-',
    rutas: ['web', 'jakarta', 'git', 'servicios'],
  },
  sistemas: {
    label: 'Sistemas',
    bloques: 'bloques II y IV',
    temas: 'redes, sistemas operativos, seguridad y virtualización',
    titulo: 'Supuesto II',
    ids: '-S2-',
    rutas: ['seguridad', 'windows', 'docker', 'servicios'],
  },
};

// Fichas del temario por bloque: 9, 6, 9 y 10 temas (BOE-A-2026-24839).
const TEMAS_POR_BLOQUE = [9, 6, 9, 10];
export const FICHAS = TEMAS_POR_BLOQUE.flatMap((n, b) =>
  Array.from({ length: n }, (_, i) => `B${b + 1}T${String(i + 1).padStart(2, '0')}`),
);

// Las lecciones de lectura del bloque I (lessons/_bloque1.js).
export const LECCIONES_B1 = [
  'lg-constitucion',
  'lg-instituciones',
  'lg-empleo',
  'lg-igualdad',
  'lg-firma',
  'lg-datos',
  'lg-procedimiento',
  'lg-esquemas',
  'lg-sedes',
];

export const META = { tarjetas: 20, probarSupuesto: 10, supuestos: 5, simulacros: 3 };

// Por qué está cada ruta en su sitio.
const POR_QUE = {
  fundamentos: 'Hardware, binario, sistemas operativos, redes y lógica de programación: lo que el resto da por sabido.',
  bbdd: 'SQL de verdad sobre las tablas de los supuestos. Cae en los dos supuestos y en el bloque II.',
  programacion: 'Leer código como en el examen: qué imprime y dónde está el error. Es lo que más se pregunta en el supuesto de desarrollo.',
  linux: 'Una terminal simulada para administrar un servidor, como piden en el supuesto de sistemas.',
  redes: 'Subnetting, protocolos y un switch Cisco: la materia con más preguntas en el supuesto de sistemas.',
  web: 'HTML, CSS y XML con la vista previa al momento.',
  jakarta: 'Las dos plataformas del desarrollo empresarial, Java y .NET, comparadas pieza a pieza.',
  git: 'Control de versiones en una terminal simulada: ramas, conflictos y trabajo en equipo.',
  servicios: 'HTTP, APIs REST, SOAP, certificados y DNS con curl contra servicios simulados. Entra en los dos supuestos.',
  seguridad: 'El ENS, los tipos de ataque, permisos, hashes, cortafuegos y las herramientas del CCN-CERT.',
  windows: 'Un PowerShell simulado con lo que se pregunta: cortafuegos, Active Directory y reparar el sistema.',
  docker: 'Contenedores, imágenes y Docker Compose, más una introducción a Kubernetes.',
  ia: 'El tema nuevo del programa de 2026: inteligencia artificial, BI y OLAP.',
};

const isDone = (lessons, id) => Boolean(lessons[id]?.done);
const contar = (n, total) => ({ n: Math.min(n, total), total });

// Un paso hecho de lecciones: enlaza con la primera que falte.
function pasoLecciones(id, title, text, ids, lessons, enlace) {
  const hechas = ids.filter((l) => isDone(lessons, l)).length;
  const falta = ids.find((l) => !isDone(lessons, l));
  return {
    id,
    title,
    text,
    progress: contar(hechas, ids.length),
    done: ids.length > 0 && hechas === ids.length,
    link: falta ? enlace(falta) : enlace(null),
    action: hechas ? 'Seguir' : 'Empezar',
  };
}

function pasoRuta(trackId, ctx) {
  const ruta = ctx.rutas.find((r) => r.id === trackId);
  const ids = ruta?.lecciones.map((l) => l.id) ?? [];
  return pasoLecciones(`ruta-${trackId}`, ruta?.title ?? trackId, POR_QUE[trackId] ?? '', ids, ctx.lessons, (falta) =>
    falta ? { path: `aprende/${trackId}/${falta}` } : { path: `aprende/${trackId}` },
  );
}

function pasoFichas(id, title, text, temas, lessons) {
  return pasoLecciones(id, title, text, temas, lessons, (falta) => ({ path: falta ? `temario/${falta}` : 'temario' }));
}

// Preguntas oficiales contestadas (las propias, «tp-…», no cuentan) y las
// de cada supuesto.
function respuestas(answers) {
  const oficiales = Object.entries(answers).filter(([id]) => !id.startsWith('tp-'));
  const deSupuesto = (tipo) => {
    const mias = oficiales.filter(([id]) => id.includes(SUPUESTOS[tipo].ids));
    return { n: mias.length, ok: mias.filter(([, a]) => a.last === 'ok').length };
  };
  return { total: oficiales.length, desarrollo: deSupuesto('desarrollo'), sistemas: deSupuesto('sistemas') };
}

const esDe = (tipo) => (a) => a.kind === 'supuesto' && a.title.endsWith(` · ${SUPUESTOS[tipo].titulo}`);

// ctx: { rutas (data/resumen.json), jugables, lessons, answers, cards,
// attempts, settings, guia }.
export function rutaRecomendada(ctx) {
  const { lessons, cards, attempts, settings, guia = {} } = ctx;
  const tipo = SUPUESTOS[guia.supuesto] ? guia.supuesto : null;
  const r = respuestas(ctx.answers);
  const vistas = Object.keys(cards).length;
  const probadas = Math.min(r.desarrollo.n, META.probarSupuesto) + Math.min(r.sistemas.n, META.probarSupuesto);

  // Las rutas de cada supuesto: con uno elegido, las suyas van antes y las
  // del otro pasan al resto del programa.
  const propias = tipo ? SUPUESTOS[tipo].rutas : [...new Set([...SUPUESTOS.desarrollo.rutas, ...SUPUESTOS.sistemas.rutas])];
  const otro = tipo ? SUPUESTOS[tipo === 'desarrollo' ? 'sistemas' : 'desarrollo'].rutas.filter((t) => !propias.includes(t)) : [];

  const hechos = attempts.filter(tipo ? esDe(tipo) : (a) => a.kind === 'supuesto');
  const supuestosHechos = new Set(hechos.map((a) => a.title)).size;
  const simulacros = attempts.filter((a) => a.kind === 'simulacro').length;

  const etapas = [
    {
      id: 'antes',
      title: 'Antes de empezar',
      text: 'Dos cosas que ahorran semanas: saber cómo se puntúa el examen y tener una fecha en el horizonte.',
      steps: [
        {
          id: 'examen',
          title: 'Entiende cómo es el examen',
          text: 'Qué se pregunta, cuánto vale cada parte y por qué las 20 preguntas del supuesto valen lo mismo que las otras 80 juntas. Unos diez minutos de lectura.',
          done: Boolean(guia.examen),
          link: { path: 'examen' },
          action: 'Leer',
        },
        {
          id: 'fecha',
          kind: 'fecha',
          // Opcional: la fecha aún no se conoce y no debe atascar el
          // siguiente paso de quien prefiera no ponerla.
          optional: true,
          title: 'Pon la fecha del examen',
          text: 'La de la convocatoria de 2026 aún no se ha fijado; la anterior se examinó el 23 de mayo de 2026. Pon una aproximada y cámbiala cuando se publique: la portada calcula cuánto te toca cada día para llegar con todo visto.',
          done: Boolean(settings.examDate),
        },
      ],
    },
    {
      id: 'cimientos',
      title: 'Los cimientos',
      text: 'Si nunca has estudiado informática, todo lo demás se apoya en esto. Y desde el primer día, cinco minutos de legislación: es memoria pura, y se retiene mejor poco a poco que de golpe al final.',
      steps: [
        pasoRuta('fundamentos', ctx),
        {
          id: 'tarjetas',
          title: 'Empieza el repaso de legislación',
          text: `Tarjetas con los plazos, mayorías y artículos que más caen. Cada una vuelve justo cuando estás a punto de olvidarla, así que basta con hacer las que toquen cada día. El paso cuenta al ver las ${META.tarjetas} primeras.`,
          progress: contar(vistas, META.tarjetas),
          done: vistas >= META.tarjetas,
          link: { path: 'aprende/legislacion/lg-repaso' },
          action: vistas ? 'Seguir' : 'Empezar',
        },
      ],
    },
    {
      id: 'nucleo',
      title: 'El núcleo técnico',
      text: 'El supuesto práctico vale la mitad de la nota y siempre junta el bloque II con el III (desarrollo) o con el IV (sistemas). Estas cuatro rutas son la base de los dos, y la primera parte también pregunta por todo esto. Hazlas aunque luego elijas un solo supuesto.',
      steps: ['bbdd', 'programacion', 'linux', 'redes'].map((t) => pasoRuta(t, ctx)),
    },
    {
      id: 'bloque1',
      title: 'El bloque I, en paralelo',
      text: 'La legislación son unas 21 de las 80 preguntas de la primera parte, unos 13 puntos de 100, y no entra en el supuesto. Pesa menos que lo técnico, pero son puntos que se ganan memorizando. Intercálala con la etapa anterior, por ejemplo con una ficha por semana.',
      steps: [
        pasoLecciones(
          'lecciones-b1',
          'Empieza el bloque I desde cero',
          'Una lección por tema para quien nunca ha estudiado Derecho: la Constitución y quién es quién en el Estado, el empleo público, la igualdad, la firma electrónica, la protección de datos y la IA, el procedimiento de la Ley 39/2015, los esquemas de seguridad e interoperabilidad y cómo es un trámite por internet. Léela antes que la ficha de su tema.',
          LECCIONES_B1,
          lessons,
          (falta) => ({ path: falta ? `aprende/legislacion/${falta}` : 'aprende/legislacion' }),
        ),
        pasoFichas(
          'fichas-b1',
          'Lee las fichas del bloque I y sus normas',
          'Las nueve fichas de la Constitución, las Cortes, el Gobierno, el empleo público, la protección de datos y la administración electrónica. En este bloque las preguntas copian artículos casi al pie de la letra, así que cada ficha enlaza la norma en el BOE y dice qué parte leer. Cada ficha acaba con un test, y cuenta como hecha al aprobarlo.',
          FICHAS.filter((t) => t.startsWith('B1')),
          lessons,
        ),
        pasoLecciones(
          'tests-legislacion',
          'Haz los tests de legislación',
          'Cuatro tests que mezclan preguntas reales, de las fichas y de las tarjetas, agrupados por temas.',
          ['lg-test-constitucion', 'lg-test-empleo', 'lg-test-digital', 'lg-test-electronica'],
          lessons,
          (falta) => ({ path: falta ? `aprende/legislacion/${falta}` : 'aprende/legislacion' }),
        ),
      ],
    },
    {
      id: 'eleccion',
      title: 'Elige tu supuesto',
      text: `En el examen se proponen dos supuestos y contestas uno: el de desarrollo (${SUPUESTOS.desarrollo.bloques}: ${SUPUESTOS.desarrollo.temas}) o el de sistemas (${SUPUESTOS.sistemas.bloques}: ${SUPUESTOS.sistemas.temas}). Elegir pronto te deja concentrar la práctica en uno, pero no lo decidas a ciegas.`,
      steps: [
        {
          id: 'probar',
          title: 'Prueba un supuesto de cada tipo',
          text: `En modo estudio: sin reloj y con la explicación de cada respuesta. El paso cuenta al contestar ${META.probarSupuesto} preguntas de cada tipo.`,
          progress: contar(probadas, META.probarSupuesto * 2),
          done: probadas >= META.probarSupuesto * 2,
          link: { path: 'supuestos' },
          action: probadas ? 'Seguir' : 'Probar',
        },
        {
          id: 'elegir',
          kind: 'eleccion',
          title: 'Quédate con uno',
          text: 'Elige el que te resulte más natural, no el que tenga mejor nota hoy: aún te queda mucho por aprender de los dos. Puedes cambiarlo cuando quieras.',
          done: Boolean(tipo),
          stats: { desarrollo: r.desarrollo, sistemas: r.sistemas },
        },
      ],
    },
    {
      id: 'supuesto',
      title: tipo ? `Lo que pide el supuesto de ${SUPUESTOS[tipo].label.toLowerCase()}` : 'Lo que pide cada supuesto',
      text: tipo
        ? 'Las rutas que completan tu supuesto, más allá del núcleo técnico.'
        : 'Las rutas que completan cada supuesto. Cuando elijas el tuyo, aquí quedan solo las suyas y las demás pasan a la etapa siguiente.',
      steps: propias.map((t) => pasoRuta(t, ctx)),
    },
    {
      id: 'resto',
      title: 'El resto del programa',
      text: 'La primera parte pregunta por los 34 temas, así que al final conviene pasar por todo, también por lo que no entra en tu supuesto.',
      steps: [
        ...otro.map((t) => pasoRuta(t, ctx)),
        pasoRuta('ia', ctx),
        pasoFichas(
          'fichas-resto',
          'Lee las fichas de los bloques II, III y IV',
          'Las 25 fichas técnicas. Muchas las tendrás casi hechas con las rutas; su test te dice si te falta algo.',
          FICHAS.filter((t) => !t.startsWith('B1')),
          lessons,
        ),
      ],
    },
    {
      id: 'entrena',
      title: 'Entrena como en el examen',
      text: 'Con casi todo visto, toca practicar con preguntas reales y en las condiciones del día del examen: 120 minutos y un tercio menos por cada fallo.',
      steps: [
        {
          id: 'preguntas',
          title: 'Responde todas las preguntas reales',
          text: `Las ${ctx.jugables} preguntas válidas de cinco exámenes, por temas y con la respuesta oficial explicada. Las que falles vuelven solas en la sesión de cada día.`,
          progress: contar(r.total, ctx.jugables),
          done: r.total >= ctx.jugables,
          link: { path: 'preguntas' },
          action: r.total ? 'Seguir' : 'Empezar',
        },
        {
          id: 'supuestos-reloj',
          title: tipo ? `Haz los supuestos de ${SUPUESTOS[tipo].label.toLowerCase()} contra el reloj` : 'Haz supuestos contra el reloj',
          text: `En modo examen, con cronómetro. Hay ${META.supuestos} de cada tipo; cuenta cada uno distinto que termines.`,
          progress: contar(supuestosHechos, META.supuestos),
          done: supuestosHechos >= META.supuestos,
          link: { path: 'supuestos' },
          action: supuestosHechos ? 'Seguir' : 'Empezar',
        },
        {
          id: 'simulacros',
          title: `Haz ${META.simulacros} simulacros completos`,
          text: 'El ejercicio entero en 120 minutos: 80 preguntas y los dos supuestos, de los que marcas el que quieres que se corrija. Al acabar ves si con esa nota habrías aprobado y entrado en las convocatorias pasadas. En la recta final, uno por semana.',
          progress: contar(simulacros, META.simulacros),
          done: simulacros >= META.simulacros,
          link: { path: 'simulacro' },
          action: simulacros ? 'Otro' : 'Empezar',
        },
      ],
    },
  ].map((e) => ({ ...e, done: e.steps.every((s) => s.done) }));

  const pasos = etapas.flatMap((e) => e.steps.map((s) => ({ ...s, etapa: e.id })));
  return {
    etapas,
    tipo,
    hechos: pasos.filter((s) => s.done).length,
    total: pasos.length,
    siguiente: pasos.find((s) => !s.done && !s.optional) ?? pasos.find((s) => !s.done) ?? null,
  };
}
