// Piezas de Git que no dependen de la terminal: diferencias entre textos,
// fusión de tres vías con marcadores de conflicto, resolución de
// revisiones (HEAD~2, main^, abc1234…), ancestros y fechas.
//
// Un árbol (tree) es un objeto { 'ruta/relativa': contenido }. Un commit es
// { hash, parents, tree, message, author, email, time } y no cambia nunca
// una vez creado, así que los repositorios clonados comparten los objetos.

import { sha256 } from './hash.js';

export const short = (h) => (h ? h.slice(0, 7) : '0000000');

// ── Texto y diferencias ────────────────────────────────────────────────

export const toLines = (text) => {
  if (!text) return [];
  const ls = text.split('\n');
  if (ls[ls.length - 1] === '') ls.pop();
  return ls;
};
const fromLines = (ls) => (ls.length ? ls.join('\n') + '\n' : '');

// Tabla de la subsecuencia común más larga: para los ficheros de las
// lecciones (decenas de líneas) basta y sobra.
function lcsTable(a, b) {
  const t = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  return t;
}

// Operaciones de edición de a a b: [{ op: ' ' | '-' | '+', line }].
export function diffLines(a, b) {
  const t = lcsTable(a, b);
  const ops = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      ops.push({ op: ' ', line: a[i] });
      i++;
      j++;
    } else if (t[i + 1][j] >= t[i][j + 1]) ops.push({ op: '-', line: a[i++] });
    else ops.push({ op: '+', line: b[j++] });
  }
  while (i < a.length) ops.push({ op: '-', line: a[i++] });
  while (j < b.length) ops.push({ op: '+', line: b[j++] });
  return ops;
}

// Para cada línea de a, la posición de b con la que casa (o -1).
function matches(a, b) {
  const t = lcsTable(a, b);
  const m = new Array(a.length).fill(-1);
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      m[i] = j;
      i++;
      j++;
    } else if (t[i + 1][j] >= t[i][j + 1]) i++;
    else j++;
  }
  return m;
}

export function countChanges(a, b) {
  let ins = 0;
  let del = 0;
  for (const o of diffLines(toLines(a), toLines(b))) {
    if (o.op === '+') ins++;
    else if (o.op === '-') del++;
  }
  return { ins, del };
}

// Diferencia unificada de un fichero, como `git diff`, con 3 líneas de
// contexto alrededor de cada cambio.
export function unifiedDiff(path, a, b) {
  const head = [`diff --git a/${path} b/${path}`];
  const ha = a === undefined ? '0000000' : short(blobHash(a));
  const hb = b === undefined ? '0000000' : short(blobHash(b));
  if (a === undefined) head.push('new file mode 100644', `index ${ha}..${hb}`, '--- /dev/null', `+++ b/${path}`);
  else if (b === undefined) head.push('deleted file mode 100644', `index ${ha}..${hb}`, `--- a/${path}`, '+++ /dev/null');
  else head.push(`index ${ha}..${hb} 100644`, `--- a/${path}`, `+++ b/${path}`);
  const ops = diffLines(toLines(a), toLines(b));
  const out = [...head];
  const CTX = 3;
  let k = 0;
  while (k < ops.length) {
    if (ops[k].op === ' ') {
      k++;
      continue;
    }
    // Un trozo: desde 3 líneas antes del cambio hasta 3 después del último
    // cambio que quede a menos de 2·3 líneas del anterior.
    let start = Math.max(0, k - CTX);
    let end = k;
    while (end < ops.length) {
      if (ops[end].op !== ' ') {
        end++;
        continue;
      }
      let run = 0;
      while (end + run < ops.length && ops[end + run].op === ' ') run++;
      if (end + run >= ops.length || run > 2 * CTX) {
        end = Math.min(ops.length, end + CTX);
        break;
      }
      end += run;
    }
    let la = 1;
    let lb = 1;
    for (let x = 0; x < start; x++) {
      if (ops[x].op !== '+') la++;
      if (ops[x].op !== '-') lb++;
    }
    const chunk = ops.slice(start, end);
    const na = chunk.filter((o) => o.op !== '+').length;
    const nb = chunk.filter((o) => o.op !== '-').length;
    const rng = (l, n) => (n === 1 ? `${l}` : `${n ? l : l - 1},${n}`);
    out.push(`@@ -${rng(la, na)} +${rng(lb, nb)} @@`);
    for (const o of chunk) out.push(o.op + o.line);
    k = end;
    start = end;
  }
  return out.join('\n') + '\n';
}

// Fusión de tres vías línea a línea (el diff3 clásico): los trozos que solo
// cambió un lado se aceptan; los que cambiaron los dos de forma distinta
// quedan entre marcadores <<<<<<< ======= >>>>>>>.
export function mergeText(base, ours, theirs, labelOurs = 'HEAD', labelTheirs = 'theirs') {
  const B = toLines(base);
  const O = toLines(ours);
  const T = toLines(theirs);
  const mo = matches(B, O);
  const mt = matches(B, T);
  const out = [];
  let conflict = false;
  let i = 0;
  let o = 0;
  let t = 0;
  const same = (x, y) => x.length === y.length && x.every((l, k) => l === y[k]);
  while (i < B.length || o < O.length || t < T.length) {
    if (i < B.length && mo[i] === o && mt[i] === t) {
      out.push(B[i]);
      i++;
      o++;
      t++;
      continue;
    }
    let j = i;
    while (j < B.length && (mo[j] === -1 || mt[j] === -1)) j++;
    const oe = j < B.length ? mo[j] : O.length;
    const te = j < B.length ? mt[j] : T.length;
    const b = B.slice(i, j);
    const oo = O.slice(o, oe);
    const tt = T.slice(t, te);
    if (same(oo, b)) out.push(...tt);
    else if (same(tt, b) || same(oo, tt)) out.push(...oo);
    else {
      conflict = true;
      out.push(`<<<<<<< ${labelOurs}`, ...oo, '=======', ...tt, `>>>>>>> ${labelTheirs}`);
    }
    i = j;
    o = oe;
    t = te;
  }
  return { text: fromLines(out), conflict };
}

// Fusiona tres árboles. Devuelve el árbol resultante (para los conflictos,
// la versión propia), los conflictos y el texto con marcadores que se deja
// en el directorio de trabajo.
export function mergeTrees(base, ours, theirs, labelOurs, labelTheirs) {
  const tree = {};
  const conflicts = [];
  const work = {};
  const paths = new Set([...Object.keys(base), ...Object.keys(ours), ...Object.keys(theirs)]);
  for (const p of [...paths].sort()) {
    const b = base[p];
    const o = ours[p];
    const t = theirs[p];
    let r;
    if (o === t || t === b) r = o;
    else if (o === b) r = t;
    else if (o === undefined || t === undefined) {
      conflicts.push({ path: p, kind: o === undefined ? 'borrar/modificar' : 'modificar/borrar' });
      r = o ?? t;
      work[p] = r;
    } else {
      const m = mergeText(b ?? '', o, t, labelOurs, labelTheirs);
      if (m.conflict) {
        conflicts.push({ path: p, kind: b === undefined ? 'agregar/agregar' : 'contenido' });
        r = o;
        work[p] = m.text;
      } else r = m.text;
    }
    if (r !== undefined) tree[p] = r;
  }
  return { tree, conflicts, work };
}

// ── Objetos ────────────────────────────────────────────────────────────

export const blobHash = (content) => sha256(`blob ${content.length}\0${content}`).slice(0, 40);
export const treeHash = (tree) =>
  sha256(
    Object.keys(tree)
      .sort()
      .map((p) => `100644 ${p}\0${blobHash(tree[p])}`)
      .join(''),
  ).slice(0, 40);

export function newCommit({ parents, tree, message, author, email, time }) {
  const hash = sha256(JSON.stringify([parents, treeHash(tree), message, author, email, time])).slice(0, 40);
  return { hash, parents, tree: { ...tree }, message, author, email, time };
}

// Fechas: el reloj de Git avanza unos minutos con cada commit desde el
// 27 de noviembre de 2026 a las 9:00 (hora peninsular, +0100).
export const START_TIME = Date.UTC(2026, 10, 27, 8, 0, 0) / 1000;
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const two = (n) => String(n).padStart(2, '0');
export function fmtDate(t) {
  const d = new Date((t + 3600) * 1000);
  return `${DAYS[d.getUTCDay()]} ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()} ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}:${two(d.getUTCSeconds())} ${d.getUTCFullYear()} +0100`;
}

// ── Historia ───────────────────────────────────────────────────────────

export function ancestors(commits, start) {
  const seen = new Set();
  const stack = start ? [start] : [];
  while (stack.length) {
    const h = stack.pop();
    if (!h || seen.has(h) || !commits[h]) continue;
    seen.add(h);
    stack.push(...commits[h].parents);
  }
  return seen;
}

export const isAncestor = (commits, a, b) => ancestors(commits, b).has(a);

// El ancestro común más reciente.
export function mergeBase(commits, a, b) {
  const A = ancestors(commits, a);
  let best = null;
  for (const h of ancestors(commits, b)) if (A.has(h) && (!best || commits[h].time > commits[best].time)) best = h;
  return best;
}

// Commits alcanzables desde los dados, del más nuevo al más viejo.
export function history(commits, starts, exclude = new Set()) {
  const all = new Set();
  for (const s of starts) for (const h of ancestors(commits, s)) if (!exclude.has(h)) all.add(h);
  return [...all].sort((x, y) => commits[y].time - commits[x].time || (x < y ? 1 : -1));
}

// Dibujo de `git log --graph`: una columna por línea de historia abierta.
// Basta para dos o tres ramas, que es lo que se ve en las lecciones.
export function graph(commits, order) {
  const lanes = [];
  const rows = [];
  const put = (chars, n, pos, ch) => {
    while (chars.length < n) chars.push(' ');
    chars[pos] = ch;
  };
  for (const h of order) {
    let idx = lanes.map((x, i) => (x === h ? i : -1)).filter((i) => i >= 0);
    if (!idx.length) {
      lanes.push(h);
      idx = [lanes.length - 1];
    }
    const col = idx[0];
    // Varias líneas esperaban a este commit: se juntan (|/).
    for (const d of idx.slice(1).reverse()) {
      const chars = [];
      lanes.forEach((_, j) => {
        if (j < d) put(chars, 2 * j + 1, 2 * j, '|');
        else if (j === d) put(chars, 2 * j, 2 * j - 1, '/');
        else put(chars, 2 * j, 2 * j - 1, '/');
      });
      rows.push({ text: chars.join('').trimEnd() });
      lanes.splice(d, 1);
    }
    rows.push({ text: lanes.map((x, i) => (i === col ? '*' : '|')).join(' '), hash: h });
    const ps = commits[h].parents;
    if (!ps.length) lanes.splice(col, 1);
    else {
      lanes[col] = ps[0];
      if (ps[1] && !lanes.includes(ps[1])) {
        lanes.splice(col + 1, 0, ps[1]);
        const chars = [];
        lanes.forEach((_, j) => {
          if (j <= col) put(chars, 2 * j + 1, 2 * j, '|');
          else if (j === col + 1) put(chars, 2 * j, 2 * j - 1, '\\');
          else put(chars, 2 * j, 2 * j - 1, '\\');
        });
        rows.push({ text: chars.join('').trimEnd() });
      }
    }
  }
  return rows;
}

// ── Revisiones ─────────────────────────────────────────────────────────

// HEAD, main, origin/main, v1.0, abc1234, HEAD~2, main^, HEAD^2, HEAD@{1}…
// Devuelve el hash o null.
export function resolveRev(repo, spec) {
  if (!spec) return null;
  const m = /^(.*?)((?:[~^]\d*)*)$/.exec(spec);
  let base = m[1] || 'HEAD';
  const suffix = m[2];
  let h = null;
  if (base === '@') base = 'HEAD';
  const reflog = /^HEAD@\{(\d+)\}$/.exec(base);
  if (base === 'HEAD') h = headHash(repo);
  else if (reflog) h = repo.reflog[Number(reflog[1])]?.hash ?? null;
  else if (['ORIG_HEAD', 'MERGE_HEAD', 'FETCH_HEAD', 'CHERRY_PICK_HEAD'].includes(base)) h = repo.special[base] ?? null;
  else if (repo.heads[base] !== undefined) h = repo.heads[base];
  else if (base.startsWith('refs/heads/') && repo.heads[base.slice(11)]) h = repo.heads[base.slice(11)];
  else if (repo.tags[base]) h = repo.tags[base];
  else if (remoteRef(repo, base.replace(/^remotes\//, ''))) h = remoteRef(repo, base.replace(/^remotes\//, ''));
  else if (/^[0-9a-f]{4,40}$/.test(base)) {
    const found = Object.keys(repo.commits).filter((x) => x.startsWith(base));
    if (found.length === 1) h = found[0];
  }
  if (!h) return null;
  for (const [, op, n] of suffix.matchAll(/([~^])(\d*)/g)) {
    const k = n === '' ? 1 : Number(n);
    if (op === '~') {
      for (let x = 0; x < k && h; x++) h = repo.commits[h].parents[0] ?? null;
    } else if (k > 0) h = repo.commits[h].parents[k - 1] ?? null;
    if (!h) return null;
  }
  return h;
}

export const headHash = (repo) => (repo.branch !== null ? repo.heads[repo.branch] ?? null : repo.detached);

export function remoteRef(repo, name) {
  const [remote, ...rest] = name.split('/');
  return repo.remoteRefs[remote]?.[rest.join('/')] ?? null;
}
