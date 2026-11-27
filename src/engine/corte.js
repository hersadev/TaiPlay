// Notas de corte históricas del TAI (ingreso libre, acceso general): las
// puntuaciones directas mínimas que fijó la Comisión Permanente de Selección
// para superar el ejercicio único. Sirven para responder a «¿con esta nota
// habría aprobado?».
//
// Fuente: las notas informativas de puntuaciones mínimas y de la fórmula de
// transformación que publica el INAP en la página de cada proceso (enlace en
// `fuente`). La puntuación directa es aciertos − errores/3; las preguntas
// anuladas no cuentan.
//
// Hay dos modelos:
//   - 'partes': cada parte tiene su mínimo y se califica de 0 a 50 (hay que
//     sacar 25 en las dos). Primera parte: 80 preguntas de 1 punto; segunda:
//     20 de 1 punto.
//   - 'conjunta': un solo mínimo para el ejercicio entero, de 0 a 100. Las
//     preguntas del supuesto valen 4 puntos: máximo 80 + 20 × 4 = 160.
//
// `plaza` es la calificación total (0-100) del último aspirante de acceso
// general que obtuvo plaza, para responder a «¿y habría entrado?». Se ha
// sacado ordenando por nota las relaciones oficiales (se guardan solo las
// cifras, nunca los nombres):
//   - 2019, 2020-2022 y 2023-2024: la nota más baja de la relación definitiva
//     del BOE (`plaza.fuente`). En 2020-2022 y 2023-2024 es 50: entraron
//     todos los que aprobaron.
//   - 2025: aún no hay relación definitiva. Superaron el ejercicio 904 por
//     acceso general para 844 plazas (las del cupo de discapacidad que quedan
//     sin cubrir no pasan al acceso general); 52,38 es la nota del puesto 844
//     en la relación del INAP, y justo 844 tienen esa nota o más.

export const PENALIZACION = 1 / 3;

export const CORTES = [
  {
    id: '2025',
    title: 'Convocatoria 2025',
    examen: 'examen del 23/05/2026',
    modelo: 'partes',
    primera: 24,
    segunda: 9.67,
    nota: '29/10/2026',
    fuente:
      'https://sede.inap.gob.es/es/procedimientos-y-servicios/seleccion/procesos-selectivos-de-cuerpos-y-escalas-generales/cuerpo-de-tecnicos-auxiliares-de-informatica-de-la-administracion-del-estado-ingreso-libre-convocatoria-2025',
    plaza: {
      nota: 52.38,
      provisional: true,
      texto: '904 aprobados para 844 plazas; a falta de la relación definitiva del BOE',
      fuente: 'https://sede.inap.gob.es/sites/sede/files/public/2026-10/1-TAI-L-DM-SUP_GEN_L7J51UGQT0_154AB89SD658.pdf',
    },
  },
  {
    id: '2024',
    title: 'Convocatoria 2023-2024',
    examen: 'examen del 14/12/2024',
    modelo: 'conjunta',
    minimo: 48,
    nota: '24/03/2025',
    fuente: 'https://sede.inap.gob.es/tail-2024',
    plaza: { nota: 50, texto: 'entraron todos los que aprobaron (1.756)', fuente: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2025-12232' },
  },
  {
    id: '2023',
    title: 'OEP 2020-2022',
    examen: 'examen de 2023',
    modelo: 'conjunta',
    minimo: 48,
    nota: '18/12/2023',
    fuente: 'https://sede.inap.gob.es/tail-oep-2020-2021-2022',
    plaza: { nota: 50, texto: 'entraron todos los que aprobaron (1.858)', fuente: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2024-4298' },
  },
  {
    id: '2019',
    title: 'OEP 2019',
    examen: null,
    modelo: 'partes',
    primera: 25,
    segunda: 8,
    nota: '24/01/2022',
    fuente: 'https://sede.inap.gob.es/tai-2019-ingreso-libre',
    plaza: { nota: 50.89, texto: 'último de la relación definitiva (455 aspirantes)', fuente: 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2022-4417' },
  },
];

// Puntuaciones máximas del examen real.
const N1 = 80;
const N2 = 20;
const VALOR_SUPUESTO = 4; // en el modelo conjunto

// Fórmula de transformación del INAP: d directa, M mínimo, N máximo, E
// calificación máxima. El mínimo vale E/2.
export function transformada(d, M, N, E) {
  const t = d < M ? (E / 2) * (d / M) : (E / 2) * (1 + (d - M) / (N - M));
  return Math.max(0, Math.min(E, t));
}

// Si el intento no tiene exactamente 80 y 20 preguntas que puntúen, el
// mínimo se escala en proporción.
const escalar = (M, n, N) => (M * n) / N;

// partes: { primera?: { net, total }, segunda?: { net, total } }, con los
// netos calculados con −1/3 (PENALIZACION).
// Devuelve, para cada convocatoria que se pueda aplicar, si se aprobaría, la
// calificación estimada y si se habría tenido plaza (null si no se puede
// saber: un supuesto suelto no da una nota de 0 a 100 con la que compararse).
// Las convocatorias que no se pueden aplicar (el modelo conjunto sin las dos
// partes) no salen.
export function evaluarCortes(partes, cortes = CORTES) {
  return cortes.flatMap((c) =>
    evaluar(c, partes).map((e) => ({
      ...e,
      // Las notas oficiales van con dos decimales.
      plaza: e.max === 100 && c.plaza ? e.aprueba && Math.round(e.nota * 100) / 100 >= c.plaza.nota : null,
    })),
  );
}

function evaluar(c, { primera, segunda }) {
  if (c.modelo === 'conjunta') {
    if (!primera || !segunda) return [];
    const N = primera.total + segunda.total * VALOR_SUPUESTO;
    const M = escalar(c.minimo, N, N1 + N2 * VALOR_SUPUESTO);
    const d = primera.net + segunda.net * VALOR_SUPUESTO;
    return [{ corte: c, aprueba: d >= M, nota: transformada(d, M, N, 100), max: 100, detalle: [{ d, M, N }] }];
  }
  const detalle = [];
  if (primera) detalle.push({ parte: 'primera', d: primera.net, M: escalar(c.primera, primera.total, N1), N: primera.total });
  if (segunda) detalle.push({ parte: 'segunda', d: segunda.net, M: escalar(c.segunda, segunda.total, N2), N: segunda.total });
  if (!detalle.length) return [];
  return [
    {
      corte: c,
      aprueba: detalle.every((p) => p.d >= p.M),
      nota: detalle.reduce((n, p) => n + transformada(p.d, p.M, p.N, 50), 0),
      max: 50 * detalle.length,
      detalle,
    },
  ];
}

// Netos por parte de un resultado de scoreExam (corregido con −1/3): la
// primera parte y el supuesto (cualquier parte «supuesto…»).
export function partesDe(result) {
  const out = {};
  for (const [id, p] of Object.entries(result.parts)) {
    const key = id === 'primera' ? 'primera' : id.startsWith('supuesto') ? 'segunda' : null;
    if (key && p.total) out[key] = { net: p.net, total: p.total };
  }
  return out;
}
