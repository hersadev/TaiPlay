// Ejercicios de normalización: cierre de un conjunto de atributos, claves
// candidatas y forma normal más alta de una relación con sus dependencias
// funcionales. Todo se calcula (no hay respuestas escritas a mano), así
// que el mismo código sirve para generar el ejercicio y para corregirlo.
//
// Una dependencia funcional es { l: ['A', 'B'], r: ['C'] }: AB → C.

import { int, pick } from './random.js';

const sortAttrs = (xs) => [...new Set(xs)].sort((a, b) => (a < b ? -1 : 1));
const isLetters = (R) => R.every((a) => a.length === 1);
export const showSet = (xs, R) => (isLetters(R) ? sortAttrs(xs).join('') : sortAttrs(xs).join(', '));
const showFd = (fd, R) => `${showSet(fd.l, R)} → ${showSet(fd.r, R)}`;
export const showF = (F, R) => `{ ${F.map((fd) => showFd(fd, R)).join(';  ')} }`;

// X⁺: lo que determina X aplicando las dependencias hasta que no cambie.
// steps: qué dependencia añadió qué, para la explicación.
export function closure(X, F) {
  const s = new Set(X);
  const steps = [];
  let changed = true;
  while (changed) {
    changed = false;
    for (const fd of F) {
      const add = fd.r.filter((a) => !s.has(a));
      if (fd.l.every((a) => s.has(a)) && add.length) {
        add.forEach((a) => s.add(a));
        steps.push({ fd, add });
        changed = true;
      }
    }
  }
  return { set: sortAttrs(s), steps };
}

const isSuperkey = (X, R, F) => closure(X, F).set.length === R.length;

// Claves candidatas: superclaves mínimas, de menor a mayor tamaño.
export function candidateKeys(R, F) {
  const keys = [];
  const n = R.length;
  const subsets = [];
  for (let mask = 1; mask < 1 << n; mask++) subsets.push(R.filter((_, i) => mask & (1 << i)));
  subsets.sort((a, b) => a.length - b.length);
  for (const S of subsets) {
    if (keys.some((k) => k.every((a) => S.includes(a)))) continue;
    if (isSuperkey(S, R, F)) keys.push(sortAttrs(S));
  }
  return keys;
}

// Forma normal más alta, con la dependencia que impide subir de nivel.
export function normalForm(R, F, { multivalued = null } = {}) {
  if (multivalued) return { nf: 'ninguna', keys: [], prime: [], why: { multivalued } };
  const keys = candidateKeys(R, F);
  const prime = sortAttrs(keys.flat());
  const nonPrime = R.filter((a) => !prime.includes(a));
  // 2FN: ningún atributo no primo depende de una parte propia de una clave.
  for (const k of keys) {
    if (k.length < 2) continue;
    for (let mask = 1; mask < (1 << k.length) - 1; mask++) {
      const S = k.filter((_, i) => mask & (1 << i));
      const dep = closure(S, F).set.filter((a) => nonPrime.includes(a) && !S.includes(a));
      if (dep.length) return { nf: '1FN', keys, prime, why: { partial: { S, dep, key: k } } };
    }
  }
  const single = F.flatMap((fd) => fd.r.filter((a) => !fd.l.includes(a)).map((a) => ({ l: fd.l, r: [a] })));
  // 3FN: en cada X → A, X es superclave o A es primo.
  for (const fd of single) if (!isSuperkey(fd.l, R, F) && !prime.includes(fd.r[0])) return { nf: '2FN', keys, prime, why: { transitive: fd } };
  // FNBC: en cada X → A, X es superclave.
  for (const fd of single) if (!isSuperkey(fd.l, R, F)) return { nf: '3FN', keys, prime, why: { bcnf: fd } };
  return { nf: 'FNBC', keys, prime, why: {} };
}

export const NF_LABELS = {
  ninguna: 'Ninguna: no está ni en 1FN',
  '1FN': '1FN, pero no 2FN',
  '2FN': '2FN, pero no 3FN',
  '3FN': '3FN, pero no FNBC',
  FNBC: 'FNBC',
};

function explainNf(R, F, r) {
  const keysTxt = r.keys.map((k) => showSet(k, R)).join(' y ');
  const head = r.keys.length ? `Clave${r.keys.length > 1 ? 's candidatas' : ' candidata'}: **${keysTxt}**; atributos primos (los que forman parte de alguna clave): ${r.prime.length ? showSet(r.prime, R) : 'ninguno'}. ` : '';
  const w = r.why;
  if (w.multivalued) return `**${w.multivalued}** guarda varios valores en un mismo campo: es un grupo repetitivo, y la **1FN** exige valores atómicos (uno por celda). No está en ninguna forma normal; se arregla con una tabla aparte, una fila por valor.`;
  if (w.partial) return `${head}**${showSet(w.partial.S, R)} → ${showSet(w.partial.dep, R)}**: ${w.partial.dep.length > 1 ? 'son atributos no primos que dependen' : 'es un atributo no primo que depende'} solo de **una parte** de la clave ${showSet(w.partial.key, R)} (dependencia parcial). Por eso no llega a **2FN**: está en **1FN**.`;
  if (w.transitive) return `${head}No hay dependencias parciales (2FN), pero en **${showFd(w.transitive, R)}** el determinante no es clave y ${showSet(w.transitive.r, R)} no es primo: es una **dependencia transitiva** (clave → ${showSet(w.transitive.l, R)} → ${showSet(w.transitive.r, R)}). Se queda en **2FN**.`;
  if (w.bcnf) return `${head}Cumple 3FN (todo lo que no es clave depende solo de las claves), pero en **${showFd(w.bcnf, R)}** el determinante no es superclave; como ${showSet(w.bcnf.r, R)} es primo, la 3FN lo permite y la **FNBC** no. Se queda en **3FN**.`;
  return `${head}En todas las dependencias el lado izquierdo es superclave: está en **FNBC** (y, por tanto, en 3FN, 2FN y 1FN).`;
}

// ── Relaciones al azar ─────────────────────────────────────────────────

function randomRelation(rng) {
  const n = int(rng, 4, 6);
  const R = 'ABCDEG'.slice(0, n).split(''); // sin F, que es el nombre del conjunto de dependencias
  const k = int(rng, 2, 4);
  const F = [];
  const seen = new Set();
  for (let tries = 0; F.length < k && tries < 40; tries++) {
    const lsize = rng() < 0.65 ? 1 : 2;
    const pool = [...R].sort(() => rng() - 0.5);
    const l = sortAttrs(pool.slice(0, lsize));
    const rest = R.filter((a) => !l.includes(a));
    const r = sortAttrs(rest.sort(() => rng() - 0.5).slice(0, rng() < 0.75 ? 1 : 2));
    const id = `${l.join('')}>${r.join('')}`;
    if (seen.has(id)) continue;
    seen.add(id);
    F.push({ l, r });
  }
  return { R, F };
}

// Una relación al azar cuya forma normal es `target` (lo intenta unas
// cuantas veces; las cuatro salen con facilidad).
function relationWithNf(rng, target) {
  let last = null;
  for (let i = 0; i < 300; i++) {
    const rel = randomRelation(rng);
    const r = normalForm(rel.R, rel.F);
    last = { ...rel, r };
    if (r.nf === target && r.keys.length && r.keys[0].length < rel.R.length) return last;
  }
  return last;
}

// Casos con nombres de verdad, como en los supuestos.
export const ESCENARIOS = [
  {
    name: 'MATRICULA',
    R: ['DNI', 'CodAsig', 'NombreAlumno', 'NombreAsig', 'Nota'],
    F: [{ l: ['DNI'], r: ['NombreAlumno'] }, { l: ['CodAsig'], r: ['NombreAsig'] }, { l: ['CodAsig', 'DNI'], r: ['Nota'] }],
  },
  {
    name: 'EMPLEADO',
    R: ['NumEmpleado', 'Nombre', 'CodUnidad', 'NombreUnidad'],
    F: [{ l: ['NumEmpleado'], r: ['CodUnidad', 'Nombre'] }, { l: ['CodUnidad'], r: ['NombreUnidad'] }],
  },
  {
    name: 'RESERVA',
    note: 'cada profesor da clase siempre en la misma sala',
    R: ['Sala', 'Hora', 'Profesor'],
    F: [{ l: ['Hora', 'Sala'], r: ['Profesor'] }, { l: ['Profesor'], r: ['Sala'] }],
  },
  {
    name: 'SOLICITUD',
    R: ['IdSolicitud', 'DNI', 'Fecha', 'Importe'],
    F: [{ l: ['IdSolicitud'], r: ['DNI', 'Fecha', 'Importe'] }],
  },
  {
    name: 'OPOSITOR',
    R: ['DNI', 'Nombre', 'CodProvincia', 'Provincia'],
    F: [{ l: ['DNI'], r: ['CodProvincia', 'Nombre'] }, { l: ['CodProvincia'], r: ['Provincia'] }],
  },
  {
    name: 'PERSONA',
    R: ['NIF', 'Nombre', 'Direccion', 'Telefonos'],
    F: [{ l: ['NIF'], r: ['Direccion', 'Nombre', 'Telefonos'] }],
    multivalued: 'Telefonos',
    row: 'NIF: 12345678Z · Nombre: Emilia · Direccion: Atocha 106 · Telefonos: 916666666; 917777777',
  },
  {
    name: 'EXAMEN',
    R: ['CodExamen', 'Fecha', 'Aula', 'CodTribunal', 'Presidente'],
    F: [{ l: ['CodExamen'], r: ['Aula', 'CodTribunal', 'Fecha'] }, { l: ['CodTribunal'], r: ['Presidente'] }],
  },
  {
    name: 'NOTA',
    R: ['DNI', 'Ejercicio', 'Nota', 'Convocatoria'],
    F: [{ l: ['DNI', 'Ejercicio'], r: ['Nota'] }, { l: ['Ejercicio'], r: ['Convocatoria'] }],
  },
];

// «AB», «A B», «{A, B}» o «ba» valen lo mismo.
const normAttrs = (raw) => {
  const letters = raw.toUpperCase().replace(/[^A-EG]/g, '');
  return letters ? sortAttrs(letters.split('')).join('') : null;
};
// Claves separadas por comas, punto y coma o «y»: «AB, CD» = «dc y ab».
const normKeys = (raw) => {
  const groups = raw
    .split(/[,;|/]|\by\b/i)
    .map((g) => normAttrs(g))
    .filter(Boolean);
  return groups.length ? [...new Set(groups)].sort().join(', ') : null;
};
export const NORM_FIELD_TYPES = { attrs: normAttrs, keys: normKeys };

const relPrompt = (R, F) => `**R(${R.join(', ')})** con las dependencias funcionales\n\n**F = ${showF(F, R)}**`;

export const NORM_KINDS = {
  cierre: {
    label: 'cierre X⁺',
    make(rng) {
      for (;;) {
        const { R, F } = randomRelation(rng);
        const X = sortAttrs([...R].sort(() => rng() - 0.5).slice(0, rng() < 0.6 ? 1 : 2));
        const c = closure(X, F);
        if (c.set.length === X.length && rng() < 0.85) continue;
        const steps = c.steps.length
          ? c.steps.map((s) => `con **${showFd(s.fd, R)}** se añade ${showSet(s.add, R)}`).join('; ')
          : 'ninguna dependencia tiene su lado izquierdo dentro de X, así que no se añade nada';
        return {
          prompt: `${relPrompt(R, F)}\n\n¿Cuál es el cierre **{${showSet(X, R)}}⁺** (todos los atributos que determina ${showSet(X, R)})?`,
          fields: [{ key: 'cierre', label: `{${showSet(X, R)}}⁺`, type: 'attrs', answer: c.set.join(''), placeholder: 'ABC' }],
          explain: `Se empieza con {${showSet(X, R)}} y se aplica cada dependencia cuyo lado izquierdo ya esté dentro, hasta que no cambie nada: ${steps}. Resultado: **{${showSet(c.set, R)}}**${c.set.length === R.length ? `, que es toda R: ${showSet(X, R)} es superclave` : ''}.`,
        };
      }
    },
  },

  claves: {
    label: 'claves candidatas',
    make(rng) {
      for (;;) {
        const { R, F } = randomRelation(rng);
        const keys = candidateKeys(R, F);
        if (keys[0].length === R.length && rng() < 0.9) continue;
        const neverRight = R.filter((a) => !F.some((fd) => fd.r.includes(a)));
        const answer = keys.map((k) => k.join('')).sort().join(', ');
        return {
          prompt: `${relPrompt(R, F)}\n\n¿Cuáles son sus **claves candidatas**? (Si hay varias, sepáralas con comas: AB, CD)`,
          fields: [{ key: 'claves', label: 'Claves candidatas', type: 'keys', answer, placeholder: 'AB, CD' }],
          explain: `Una clave candidata es un conjunto **mínimo** de atributos cuyo cierre es toda R. Truco: los atributos que **nunca aparecen a la derecha** (${neverRight.length ? showSet(neverRight, R) : 'aquí, ninguno'}) tienen que estar en todas las claves. ${keys.map((k) => `{${showSet(k, R)}}⁺ = ${showSet(R, R)}`).join('; ')}, y ningún subconjunto suyo lo consigue. Claves: **${answer}**.`,
        };
      }
    },
  },

  'forma-normal': {
    label: 'forma normal',
    make(rng) {
      let R;
      let F;
      let r;
      let title = '';
      let extra = '';
      if (rng() < 0.4) {
        const e = pick(rng, ESCENARIOS);
        ({ R, F } = e);
        r = normalForm(R, F, { multivalued: e.multivalued });
        title = `La tabla ${e.name}${e.note ? ` (${e.note})` : ''}: `;
        if (e.row) extra = `\n\nUn registro de ejemplo: \`${e.row}\``;
      } else {
        const target = pick(rng, ['1FN', '2FN', '3FN', 'FNBC']);
        ({ R, F, r } = relationWithNf(rng, target));
      }
      return {
        prompt: `${title}${relPrompt(R, F)}${extra}\n\n¿En qué forma normal está, como máximo? (Se supone que los valores son atómicos salvo que se vea lo contrario.)`,
        choices: Object.values(NF_LABELS),
        fields: [{ key: 'nf', label: 'Forma normal', type: 'choice', answer: NF_LABELS[r.nf] }],
        explain: explainNf(R, F, r),
      };
    },
  },
};
