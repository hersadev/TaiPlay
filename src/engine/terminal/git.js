// Git simulado para la terminal. El repositorio vive en el nodo .git del
// sistema de ficheros virtual (propiedad repo), así que si se borra .git
// deja de ser un repositorio, y si se mueve la carpeta el repositorio va
// con ella. El directorio de trabajo son los ficheros de verdad de la
// carpeta: cat, echo > y rm sobre ellos se notan en `git status`.
//
// Cubre lo que el examen pregunta y lo que se usa a diario: init, config,
// status, add, rm, commit (-a, --amend), log (--oneline, --graph, --all),
// show, diff, branch, switch, checkout, restore, merge (avance rápido, de
// tres vías y con conflictos), rebase, cherry-pick, revert, reset, stash,
// tag, reflog, y el trabajo con un remoto: clone, remote, fetch, pull y
// push. Los mensajes imitan a Git con el idioma en castellano.
//
// Los repositorios remotos («servidores») están en sh.git.servers, por URL.

import { getNode, setNode, removeNode, dir, file, resolve } from './vfs.js';
import {
  short,
  countChanges,
  unifiedDiff,
  mergeTrees,
  newCommit,
  START_TIME,
  fmtDate,
  ancestors,
  isAncestor,
  mergeBase,
  history,
  graph,
  resolveRev,
  headHash,
  remoteRef,
  blobHash,
  treeHash,
} from './gitcore.js';

export const GIT_MANUAL = {
  git: 'git orden — control de versiones. init crea un repositorio; status, add y commit -m guardan instantáneas; log (--oneline --graph --all) y diff las comparan; branch, switch -c, merge y rebase trabajan con ramas; reset, revert, restore y stash deshacen; clone, fetch, pull y push hablan con el remoto. «git help» las resume todas.',
};

const ok = (out = '') => ({ out, err: '', code: 0 });
const fail = (err, code = 1, out = '') => ({ out, err, code });
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const firstLine = (msg) => msg.split('\n')[0];

const HELP = `uso: git <orden> [<args>]

Empezar un área de trabajo
   clone      Clona un repositorio en un directorio nuevo
   init       Crea un repositorio de Git vacío

Trabajar con los cambios
   add        Agrega el contenido de archivos al índice (área de stage)
   mv         Mueve o renombra un archivo
   restore    Restaura archivos del árbol de trabajo
   rm         Borra archivos del árbol de trabajo y del índice

Examinar la historia y el estado
   diff       Muestra los cambios entre commits, el índice y el árbol de trabajo
   log        Muestra los commits
   show       Muestra un commit
   status     Muestra el estado del árbol de trabajo
   reflog     Muestra por dónde ha pasado HEAD

Hacer crecer, marcar y ajustar la historia
   branch     Lista, crea o borra ramas
   commit     Graba los cambios en el repositorio
   merge      Junta dos o más historias de desarrollo
   rebase     Vuelve a aplicar commits encima de otra base
   reset      Mueve HEAD (y el índice y los ficheros) a otro estado
   switch     Cambia de rama
   checkout   Cambia de rama o restaura ficheros
   cherry-pick  Aplica los cambios de commits existentes
   revert     Crea un commit que deshace otro
   stash      Guarda los cambios sin confirmar en un cajón aparte
   tag        Crea, lista o borra etiquetas

Colaborar
   fetch      Descarga objetos y referencias de otro repositorio
   pull       Trae los cambios y los integra en la rama actual
   push       Actualiza el remoto con tus commits
   remote     Gestiona los repositorios remotos

Y además: config, ls-files, cat-file, rev-parse.
`;

// ── Estado general ─────────────────────────────────────────────────────

function gitState(sh) {
  sh.git ??= { config: {}, servers: {}, clock: START_TIME, seq: 0 };
  return sh.git;
}

function tick(sh) {
  const g = gitState(sh);
  g.seq++;
  g.clock += 300 + ((g.seq * 137) % 600);
  return g.clock;
}

const emptyRepo = (branch = 'main') => ({
  commits: {},
  heads: {},
  tags: {},
  tagMessages: {},
  remotes: {},
  remoteRefs: {},
  upstream: {},
  branch,
  detached: null,
  index: {},
  unmerged: {},
  op: null,
  stash: [],
  reflog: [],
  special: {},
  config: {},
});

// Busca el .git subiendo desde el directorio actual.
function findRepo(ctx, from = ctx.cwd) {
  let p = from;
  for (;;) {
    const g = getNode(ctx.fs, p === '/' ? '/.git' : `${p}/.git`);
    if (g?.type === 'dir' && g.repo) return { root: p, repo: g.repo, node: g };
    if (p === '/') return null;
    p = p.slice(0, p.lastIndexOf('/')) || '/';
  }
}

const NOT_A_REPO = 'fatal: no es un repositorio git (ni ninguno de los directorios superiores): .git';

// ── Directorio de trabajo ──────────────────────────────────────────────

const joinPath = (root, rel) => (root === '/' ? `/${rel}` : `${root}/${rel}`);

function readWork(R) {
  const out = {};
  const visit = (node, rel) => {
    for (const [name, child] of Object.entries(node.children)) {
      const r = rel ? `${rel}/${name}` : name;
      if (child.type === 'dir') {
        if (name === '.git') continue;
        visit(child, r);
      } else out[r] = child.content;
    }
  };
  visit(getNode(R.ctx.fs, R.root), '');
  return out;
}

function writeWork(R, rel, content) {
  const segs = rel.split('/');
  let p = R.root;
  for (const s of segs.slice(0, -1)) {
    p = p === '/' ? `/${s}` : `${p}/${s}`;
    const n = getNode(R.ctx.fs, p);
    if (!n || n.type !== 'dir') setNode(R.ctx.fs, p, dir({}, '755', R.ctx.user));
  }
  const full = joinPath(R.root, rel);
  const old = getNode(R.ctx.fs, full);
  if (old?.type === 'file') old.content = content;
  else setNode(R.ctx.fs, full, file(content, '644', R.ctx.user));
}

// Borra el fichero y las carpetas que se queden vacías, como Git.
function delWork(R, rel) {
  removeNode(R.ctx.fs, joinPath(R.root, rel));
  const segs = rel.split('/');
  for (let k = segs.length - 1; k > 0; k--) {
    const d = joinPath(R.root, segs.slice(0, k).join('/'));
    const n = getNode(R.ctx.fs, d);
    if (n?.type === 'dir' && !Object.keys(n.children).length) removeNode(R.ctx.fs, d);
    else break;
  }
}

const setWork = (R, rel, content) => (content === undefined ? delWork(R, rel) : writeWork(R, rel, content));

// Ruta del usuario → ruta relativa a la raíz del repositorio ('' es la raíz).
function relOf(R, p) {
  const a = resolve(p, R.ctx.cwd, R.ctx.home);
  if (a === R.root) return '';
  const pre = R.root === '/' ? '/' : R.root + '/';
  return a.startsWith(pre) ? a.slice(pre.length) : null;
}

// Ruta relativa a la raíz → cómo se ve desde el directorio actual.
function show(R, rel) {
  const cwd = relOf(R, R.ctx.cwd) ?? '';
  if (!cwd) return rel;
  if (rel.startsWith(cwd + '/')) return rel.slice(cwd.length + 1);
  const up = cwd.split('/');
  const parts = rel.split('/');
  let k = 0;
  while (k < up.length && up[k] === parts[k]) k++;
  return '../'.repeat(up.length - k) + parts.slice(k).join('/');
}

const under = (rel, prefix) => prefix === '' || rel === prefix || rel.startsWith(prefix + '/');

function globRe(p) {
  return new RegExp('^' + p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]') + '$');
}

// .gitignore de la raíz: patrones sencillos (*.log, build/, /secreto.txt).
function ignorer(work) {
  const pats = (work['.gitignore'] ?? '')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#') && !l.startsWith('!'));
  return (rel) =>
    pats.some((raw) => {
      const dirOnly = raw.endsWith('/');
      const p = raw.replace(/\/$/, '');
      const segs = rel.split('/');
      if (p.includes('/')) {
        const re = globRe(p.replace(/^\//, ''));
        return segs.some((_, k) => re.test(segs.slice(0, k + 1).join('/')) && (!dirOnly || k < segs.length - 1));
      }
      const re = globRe(p);
      return segs.some((s, k) => re.test(s) && (!dirOnly || k < segs.length - 1));
    });
}

// ── Repositorio ────────────────────────────────────────────────────────

const headTree = (repo) => {
  const h = headHash(repo);
  return h ? repo.commits[h].tree : {};
};

function identity(R) {
  const g = gitState(R.sh).config;
  const name = R.repo.config['user.name'] ?? g['user.name'];
  const email = R.repo.config['user.email'] ?? g['user.email'];
  return name && email ? { name, email } : null;
}

const NO_IDENTITY = (ctx) =>
  fail(`Autor desconocido

*** Por favor, dime quién eres.

Ejecuta

  git config --global user.email "tu@ejemplo.com"
  git config --global user.name "Tu Nombre"

para configurar la identidad por defecto de tu cuenta.
Omite --global para configurar la identidad solo en este repositorio.

fatal: no es posible autodetectar la dirección de correo (se obtuvo '${ctx.user}@${ctx.host}.(none)')`, 128);

function addCommit(R, { tree, parents, message, who }) {
  const c = newCommit({ parents, tree, message, author: who.name, email: who.email, time: tick(R.sh) });
  R.repo.commits[c.hash] = c;
  return c;
}

// Mueve HEAD (y la rama actual, si la hay) y lo anota en el reflog.
function moveHead(repo, hash, why) {
  if (repo.branch !== null) repo.heads[repo.branch] = hash;
  else repo.detached = hash;
  repo.reflog.unshift({ hash, why });
}

function decorations(repo, hash) {
  const d = [];
  const h = headHash(repo);
  if (h === hash) d.push(repo.branch !== null ? `HEAD -> ${repo.branch}` : 'HEAD');
  for (const [t, x] of Object.entries(repo.tags)) if (x === hash) d.push(`tag: ${t}`);
  for (const [r, refs] of Object.entries(repo.remoteRefs)) for (const [b, x] of Object.entries(refs)) if (x === hash) d.push(`${r}/${b}`);
  for (const [b, x] of Object.entries(repo.heads)) if (x === hash && b !== repo.branch) d.push(b);
  return d.length ? ` (${d.join(', ')})` : '';
}

const oneline = (repo, h) => `${short(h)}${decorations(repo, h)} ${firstLine(repo.commits[h].message)}`;

// Resumen de cambios de un commit: « 2 archivos cambiados, 3 inserciones(+)».
function statLine(from, to) {
  const paths = [...new Set([...Object.keys(from), ...Object.keys(to)])].filter((p) => from[p] !== to[p]).sort();
  let ins = 0;
  let del = 0;
  const per = [];
  const modes = [];
  for (const p of paths) {
    const c = countChanges(from[p] ?? '', to[p] ?? '');
    ins += c.ins;
    del += c.del;
    per.push({ p, ...c });
    if (from[p] === undefined) modes.push(` create mode 100644 ${p}`);
    if (to[p] === undefined) modes.push(` delete mode 100644 ${p}`);
  }
  let s = ` ${plural(paths.length, 'archivo cambiado', 'archivos cambiados')}`;
  if (ins || !del) s += `, ${plural(ins, 'inserción(+)', 'inserciones(+)')}`;
  if (del) s += `, ${plural(del, 'eliminación(-)', 'eliminaciones(-)')}`;
  const width = Math.max(0, ...per.map((x) => x.p.length));
  const bars = per.map((x) => ` ${x.p.padEnd(width)} | ${String(x.ins + x.del).padStart(2)} ${'+'.repeat(Math.min(x.ins, 30))}${'-'.repeat(Math.min(x.del, 30))}`);
  return { line: s, modes, bars, count: paths.length };
}

// Cambios locales (índice o fichero distintos de HEAD) en las rutas dadas.
function localChanges(R, paths) {
  const head = headTree(R.repo);
  const work = readWork(R);
  return paths.filter((p) => R.repo.index[p] !== head[p] || work[p] !== R.repo.index[p]);
}

// Lleva el directorio de trabajo y el índice de un árbol a otro sin pisar
// cambios locales. Devuelve un mensaje de error o null.
function switchTrees(R, from, to, verb = 'checkout') {
  const work = readWork(R);
  const idx = R.repo.index;
  const changed = [...new Set([...Object.keys(from), ...Object.keys(to)])].filter((p) => from[p] !== to[p]).sort();
  const dirty = changed.filter((p) => (idx[p] !== from[p] || work[p] !== idx[p]) && !(idx[p] === undefined && work[p] === undefined));
  if (dirty.length) {
    const untracked = dirty.filter((p) => idx[p] === undefined && from[p] === undefined);
    const tracked = dirty.filter((p) => !untracked.includes(p));
    const msgs = [];
    if (tracked.length)
      msgs.push(`error: Los cambios locales de los siguientes archivos serían sobrescritos por ${verb}:\n${tracked.map((p) => `\t${show(R, p)}`).join('\n')}\nPor favor, confirma tus cambios o guárdalos en un stash antes de ${verb === 'checkout' ? 'cambiar de rama' : 'continuar'}.`);
    if (untracked.length)
      msgs.push(`error: Los siguientes archivos sin seguimiento en el árbol de trabajo serían sobrescritos por ${verb}:\n${untracked.map((p) => `\t${show(R, p)}`).join('\n')}\nPor favor, muévelos o bórralos antes de ${verb === 'checkout' ? 'cambiar de rama' : 'continuar'}.`);
    return msgs.join('\n') + '\nAbortando';
  }
  for (const p of changed) {
    setWork(R, p, to[p]);
    if (to[p] === undefined) delete idx[p];
    else idx[p] = to[p];
  }
  return null;
}

// Aplica el resultado de una fusión de tres vías encima de HEAD.
function applyMerge(R, base, theirs, labelTheirs, verb) {
  const ours = headTree(R.repo);
  const m = mergeTrees(base, ours, theirs, 'HEAD', labelTheirs);
  const touched = [...new Set([...Object.keys(ours), ...Object.keys(m.tree), ...Object.keys(m.work)])].filter(
    (p) => ours[p] !== m.tree[p] || m.work[p] !== undefined,
  );
  const dirty = localChanges(R, touched);
  if (dirty.length)
    return {
      error: `error: Los cambios locales de los siguientes archivos serían sobrescritos por ${verb}:\n${dirty.map((p) => `\t${show(R, p)}`).join('\n')}\nPor favor, confirma tus cambios o guárdalos en un stash antes de ${verb === 'merge' ? 'fusionar' : 'continuar'}.\nAbortando`,
    };
  const lines = [];
  for (const p of touched) {
    const conflicted = m.conflicts.find((c) => c.path === p);
    if (conflicted) {
      setWork(R, p, m.work[p]);
      R.repo.index[p] = ours[p] ?? m.work[p];
      R.repo.unmerged[p] = conflicted.kind;
      if (conflicted.kind === 'contenido' || conflicted.kind === 'agregar/agregar') {
        lines.push(`Auto-fusionando ${show(R, p)}`);
        lines.push(`CONFLICTO (${conflicted.kind}): Conflicto de fusión en ${show(R, p)}`);
      } else lines.push(`CONFLICTO (${conflicted.kind}): ${show(R, p)} borrado en un lado y modificado en el otro. Versión modificada de ${show(R, p)} dejada en el árbol.`);
    } else {
      setWork(R, p, m.tree[p]);
      if (m.tree[p] === undefined) delete R.repo.index[p];
      else R.repo.index[p] = m.tree[p];
      if (ours[p] !== undefined && theirs[p] !== undefined && base[p] !== undefined && ours[p] !== base[p]) lines.push(`Auto-fusionando ${show(R, p)}`);
    }
  }
  return { tree: m.tree, conflicts: m.conflicts, lines };
}

function needIdentityOr(R) {
  return identity(R) ? null : NO_IDENTITY(R.ctx);
}

// Rellena la carpeta .git con lo que un curioso esperaría ver: HEAD, refs,
// logs, el índice y un fichero por objeto en objects/.
function syncGitDir(R) {
  const { repo, node } = R;
  const files = {};
  files.HEAD = repo.branch !== null ? `ref: refs/heads/${repo.branch}\n` : `${repo.detached}\n`;
  files.description = "Unnamed repository; edit this file 'description' to name the repository.\n";
  let cfg = '[core]\n\trepositoryformatversion = 0\n\tfilemode = true\n\tbare = false\n';
  for (const [n, url] of Object.entries(repo.remotes)) cfg += `[remote "${n}"]\n\turl = ${url}\n\tfetch = +refs/heads/*:refs/remotes/${n}/*\n`;
  for (const [b, up] of Object.entries(repo.upstream)) {
    const [r, ...rest] = up.split('/');
    cfg += `[branch "${b}"]\n\tremote = ${r}\n\tmerge = refs/heads/${rest.join('/')}\n`;
  }
  const userCfg = Object.entries(repo.config);
  if (userCfg.length) cfg += userCfg.map(([k, v]) => `# ${k} = ${v}`).join('\n') + '\n';
  files.config = cfg;
  for (const [b, h] of Object.entries(repo.heads)) files[`refs/heads/${b}`] = `${h}\n`;
  for (const [t, h] of Object.entries(repo.tags)) files[`refs/tags/${t}`] = `${h}\n`;
  for (const [r, refs] of Object.entries(repo.remoteRefs)) for (const [b, h] of Object.entries(refs)) files[`refs/remotes/${r}/${b}`] = `${h}\n`;
  for (const [k, h] of Object.entries(repo.special)) if (h) files[k] = `${h}\n`;
  if (repo.stash.length) files['refs/stash'] = `${repo.stash[0].hash}\n`;
  if (repo.reflog.length)
    files['logs/HEAD'] = [...repo.reflog]
      .reverse()
      .map((e) => `${e.hash} ${e.why}`)
      .join('\n') + '\n';
  const n = Object.keys(repo.index).length;
  if (n) files.index = `DIRC (índice binario: ${plural(n, 'entrada', 'entradas')}, una por fichero preparado)\n`;
  for (const h of Object.keys(repo.commits)) files[`objects/${h.slice(0, 2)}/${h.slice(2)}`] = '(objeto commit comprimido con zlib)\n';
  for (const content of new Set(Object.values(repo.index))) {
    const h = blobHash(content);
    files[`objects/${h.slice(0, 2)}/${h.slice(2)}`] = '(objeto blob comprimido con zlib)\n';
  }
  const root = { hooks: dir({}, '755', node.owner), info: dir({ exclude: file('# git ls-files --others --exclude-from=.git/info/exclude\n', '644', node.owner) }, '755', node.owner), objects: dir({ info: dir(), pack: dir() }, '755', node.owner), refs: dir({ heads: dir(), tags: dir() }, '755', node.owner) };
  for (const [path, content] of Object.entries(files)) {
    const segs = path.split('/');
    let d = root;
    for (const s of segs.slice(0, -1)) {
      d[s] ??= dir({}, '755', node.owner);
      d = d[s].children ?? d[s];
    }
    d[segs[segs.length - 1]] = file(content, '644', node.owner);
  }
  node.children = root;
}

// ── Las órdenes ────────────────────────────────────────────────────────

// Separa opciones de argumentos. withValue: opciones que llevan valor
// (['-m', '-b', '--source']…). -am equivale a -a -m.
function parseArgs(args, withValue = []) {
  const flags = new Set();
  const values = {};
  const pos = [];
  const paths = [];
  let rest = false;
  const setV = (k, v) => (values[k] ??= []).push(v);
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (rest) paths.push(a);
    else if (a === '--') rest = true;
    else if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      if (eq > 0) setV(a.slice(0, eq), a.slice(eq + 1));
      else if (withValue.includes(a) && i + 1 < args.length) setV(a, args[++i]);
      else flags.add(a);
    } else if (a.startsWith('-') && a.length > 1 && !/^-\d+$/.test(a)) {
      for (let j = 1; j < a.length; j++) {
        const f = `-${a[j]}`;
        if (withValue.includes(f)) {
          const v = a.slice(j + 1) || args[++i];
          if (v !== undefined) setV(f, v);
          break;
        }
        flags.add(f);
      }
    } else pos.push(a);
  }
  const has = (...names) => names.some((n) => flags.has(n));
  const val = (...names) => {
    for (const n of names) if (values[n]) return values[n][values[n].length - 1];
    return undefined;
  };
  return { flags, values, pos, paths, has, val };
}

export function makeGitCommands() {
  const sub = {
    help: () => ok(HELP),
    version: () => ok('git version 2.43.0\n'),
    init: cmdInit,
    config: cmdConfig,
    clone: cmdClone,
  };
  const inRepo = {
    status: cmdStatus,
    add: cmdAdd,
    rm: cmdRm,
    mv: cmdMv,
    commit: cmdCommit,
    log: cmdLog,
    show: cmdShow,
    diff: cmdDiff,
    branch: cmdBranch,
    switch: cmdSwitch,
    checkout: cmdCheckout,
    restore: cmdRestore,
    merge: cmdMerge,
    rebase: cmdRebase,
    'cherry-pick': cmdCherryPick,
    revert: cmdRevert,
    reset: cmdReset,
    stash: cmdStash,
    tag: cmdTag,
    reflog: cmdReflog,
    remote: cmdRemote,
    fetch: cmdFetch,
    pull: cmdPull,
    push: cmdPush,
    'ls-files': (R) => ok(Object.keys(R.repo.index).sort().map((p) => show(R, p) + '\n').join('')),
    'rev-parse': cmdRevParse,
    'cat-file': cmdCatFile,
  };

  const git = (sh, ctx, argv) => {
    const [, name, ...args] = argv;
    if (!name || name === '--help' || name === '-h') return ok(HELP);
    if (name === '--version') return sub.version();
    if (sub[name]) return sub[name](sh, ctx, args);
    if (!inRepo[name]) {
      const hint = { commmit: 'commit', comit: 'commit', stauts: 'status', staus: 'status', psuh: 'push', chekout: 'checkout', brach: 'branch', banana: 'cherry-pick' }[name];
      return fail(`git: '${name}' no es un comando de git. Mira 'git --help'.${hint ? `\n\nEl comando más similar es\n\t${hint}` : ''}`);
    }
    const found = findRepo(ctx);
    if (!found) return fail(NOT_A_REPO, 128);
    const R = { sh, ctx, ...found };
    const r = inRepo[name](R, args);
    if (findRepo(ctx)?.node === R.node) syncGitDir(R);
    return r;
  };

  return { git };
}

function cmdInit(sh, ctx, args) {
  const a = parseArgs(args, ['-b', '--initial-branch']);
  const target = resolve(a.pos[0] ?? '.', ctx.cwd, ctx.home);
  let p = '';
  for (const seg of target.split('/').filter(Boolean)) {
    p += '/' + seg;
    if (!getNode(ctx.fs, p)) setNode(ctx.fs, p, dir({}, '755', ctx.user));
  }
  const gitPath = target === '/' ? '/.git' : `${target}/.git`;
  const existing = getNode(ctx.fs, gitPath);
  if (existing?.repo) return ok(`Reinicializado el repositorio Git existente en ${gitPath}/\n`);
  const branch = a.val('-b', '--initial-branch') ?? gitState(sh).config['init.defaultBranch'] ?? 'main';
  const node = dir({}, '755', ctx.user);
  node.repo = emptyRepo(branch);
  setNode(ctx.fs, gitPath, node);
  syncGitDir({ sh, ctx, root: target, repo: node.repo, node });
  return ok(`Inicializado repositorio Git vacío en ${gitPath}/\n`);
}

function cmdConfig(sh, ctx, args) {
  const a = parseArgs(args);
  const found = findRepo(ctx);
  const global = a.has('--global', '--system');
  if (!global && !found && !a.has('--list', '-l')) return fail('fatal: no en un directorio git (usa --global para la configuración de tu usuario)', 128);
  const store = global || !found ? gitState(sh).config : found.repo.config;
  if (a.has('--list', '-l')) {
    const all = { ...gitState(sh).config, ...(found?.repo.config ?? {}) };
    return ok(Object.entries(all).map(([k, v]) => `${k}=${v}\n`).join(''));
  }
  const [key, ...rest] = a.pos;
  if (!key) return fail('uso: git config [--global] clave [valor]');
  if (a.has('--unset')) {
    delete store[key];
    return ok();
  }
  if (!rest.length) {
    const v = found?.repo.config[key] ?? gitState(sh).config[key];
    return v === undefined ? fail('', 1) : ok(v + '\n');
  }
  store[key] = rest.join(' ');
  return ok();
}

// ── status ─────────────────────────────────────────────────────────────

function statusData(R) {
  const head = headTree(R.repo);
  const idx = R.repo.index;
  const work = readWork(R);
  const ignored = ignorer(work);
  const unmerged = Object.keys(R.repo.unmerged).sort();
  const staged = [];
  const unstaged = [];
  for (const p of [...new Set([...Object.keys(head), ...Object.keys(idx)])].sort()) {
    if (R.repo.unmerged[p]) continue;
    if (head[p] !== idx[p]) staged.push({ p, kind: head[p] === undefined ? 'nuevo archivo' : idx[p] === undefined ? 'borrado' : 'modificado', code: head[p] === undefined ? 'A' : idx[p] === undefined ? 'D' : 'M' });
  }
  for (const p of Object.keys(idx).sort()) {
    if (R.repo.unmerged[p]) continue;
    if (work[p] !== idx[p]) unstaged.push({ p, kind: work[p] === undefined ? 'borrado' : 'modificado', code: work[p] === undefined ? 'D' : 'M' });
  }
  // Los ficheros sin seguimiento se agrupan por la carpeta más alta que no
  // tenga nada seguido, como hace Git («docs/»).
  const tracked = Object.keys(idx);
  const untracked = new Set();
  for (const p of Object.keys(work).sort()) {
    if (idx[p] !== undefined || ignored(p)) continue;
    const segs = p.split('/');
    let shown = p;
    for (let k = 1; k < segs.length; k++) {
      const d = segs.slice(0, k).join('/');
      if (!tracked.some((t) => under(t, d))) {
        shown = d + '/';
        break;
      }
    }
    untracked.add(shown);
  }
  return { staged, unstaged, untracked: [...untracked], unmerged, work };
}

function aheadBehind(repo, branch) {
  const up = repo.upstream[branch];
  if (!up) return null;
  const local = repo.heads[branch];
  const remote = remoteRef(repo, up);
  if (!remote) return { up, gone: true };
  const A = ancestors(repo.commits, local);
  const B = ancestors(repo.commits, remote);
  return { up, ahead: [...A].filter((h) => !B.has(h)).length, behind: [...B].filter((h) => !A.has(h)).length };
}

function trackingLines(repo) {
  if (repo.branch === null) return [];
  const ab = aheadBehind(repo, repo.branch);
  if (!ab) return [];
  if (ab.gone) return [`Tu rama está basada en '${ab.up}', pero esa rama remota ya no existe.`];
  if (!ab.ahead && !ab.behind) return [`Tu rama está actualizada con '${ab.up}'.`];
  if (ab.ahead && !ab.behind) return [`Tu rama está adelantada a '${ab.up}' por ${plural(ab.ahead, 'commit', 'commits')}.`, '  (usa "git push" para publicar tus commits locales)'];
  if (!ab.ahead) return [`Tu rama está detrás de '${ab.up}' por ${plural(ab.behind, 'commit', 'commits')}, y puede ser avanzada rápido.`, '  (usa "git pull" para actualizar tu rama local)'];
  return [`Tu rama y '${ab.up}' han divergido,`, `y tienen ${ab.ahead} y ${ab.behind} commits diferentes cada una respectivamente.`, '  (usa "git pull" si quieres integrar la rama remota con la tuya)'];
}

function cmdStatus(R, args) {
  const a = parseArgs(args);
  const { repo } = R;
  const s = statusData(R);
  if (a.has('-s', '--short')) {
    const rows = new Map();
    for (const p of s.unmerged) rows.set(p, 'UU');
    for (const x of s.staged) rows.set(x.p, x.code + ' ');
    for (const x of s.unstaged) rows.set(x.p, (rows.get(x.p)?.[0] ?? ' ') + x.code);
    const out = [...rows.entries()].sort(([x], [y]) => (x < y ? -1 : 1)).map(([p, c]) => `${c} ${show(R, p)}`);
    out.push(...s.untracked.map((p) => `?? ${show(R, p)}`));
    return ok(out.map((l) => l + '\n').join(''));
  }
  const out = [];
  if (repo.branch !== null) out.push(`En la rama ${repo.branch}`);
  else out.push(`HEAD desacoplada en ${short(repo.detached)}`);
  if (repo.op?.kind === 'rebase') out.push(`Estás en medio de un rebase de la rama '${repo.op.branch}' sobre '${short(repo.op.onto)}'.`, s.unmerged.length ? '  (arregla los conflictos y ejecuta "git rebase --continue")' : '  (todos los conflictos están resueltos: ejecuta "git rebase --continue")', '  (usa "git rebase --abort" para volver a la rama original)');
  out.push(...trackingLines(repo));
  const noCommits = !headHash(repo);
  if (noCommits) out.push('', 'No hay commits todavía');
  if (repo.op?.kind === 'merge') {
    if (s.unmerged.length) out.push('', 'Tienes rutas no fusionadas.', '  (arregla los conflictos y ejecuta "git commit")', '  (usa "git merge --abort" para abortar la fusión)');
    else out.push('', 'Todos los conflictos resueltos pero sigues fusionando.', '  (usa "git commit" para concluir la fusión)');
  }
  if (repo.op?.kind === 'cherry-pick' || repo.op?.kind === 'revert') {
    const verb = repo.op.kind === 'revert' ? 'revirtiendo' : 'haciendo cherry-pick de';
    out.push('', `Estás ${verb} el commit ${short(repo.op.commit)}.`, s.unmerged.length ? `  (arregla los conflictos y ejecuta "git ${repo.op.kind} --continue")` : `  (todos los conflictos resueltos: ejecuta "git ${repo.op.kind} --continue")`, `  (usa "git ${repo.op.kind} --abort" para cancelar la operación)`);
  }
  if (s.staged.length) {
    out.push('', 'Cambios a ser confirmados:', noCommits ? '  (usa "git rm --cached <archivo>..." para sacar del área de stage)' : '  (usa "git restore --staged <archivo>..." para sacar del área de stage)');
    for (const x of s.staged) out.push(`\t${(x.kind + ':').padEnd(16)}${show(R, x.p)}`);
  }
  if (s.unmerged.length) {
    out.push('', 'Rutas no fusionadas:', '  (usa "git add <archivo>..." para marcar una resolución)');
    for (const p of s.unmerged) out.push(`\t${(repo.unmerged[p] === 'contenido' ? 'ambos modificados:' : repo.unmerged[p] === 'agregar/agregar' ? 'ambos agregados:' : repo.unmerged[p] === 'modificar/borrar' ? 'borrado por ellos:' : 'borrado por nosotros:').padEnd(20)}${show(R, p)}`);
  }
  if (s.unstaged.length) {
    out.push('', 'Cambios no rastreados para el commit:', '  (usa "git add <archivo>..." para actualizar lo que será confirmado)', '  (usa "git restore <archivo>..." para descartar los cambios en el directorio de trabajo)');
    for (const x of s.unstaged) out.push(`\t${(x.kind + ':').padEnd(16)}${show(R, x.p)}`);
  }
  if (s.untracked.length) {
    out.push('', 'Archivos sin seguimiento:', '  (usa "git add <archivo>..." para incluirlo a lo que será confirmado)');
    for (const p of s.untracked) out.push(`\t${show(R, p)}`);
  }
  out.push('');
  if (!s.staged.length && !s.unmerged.length && !(repo.op?.kind === 'merge')) {
    if (s.unstaged.length) out.push('sin cambios agregados al commit (usa "git add" y/o "git commit -a")');
    else if (s.untracked.length) out.push('no hay nada agregado al commit pero hay archivos sin seguimiento presentes (usa "git add" para hacerles seguimiento)');
    else if (noCommits) out.push('no hay nada para confirmar (crea/copia archivos y usa "git add" para hacerles seguimiento)');
    else out.push('nada para hacer commit, el árbol de trabajo está limpio');
  }
  return ok(out.join('\n').replace(/^\n/, '') + '\n');
}

// ── add, rm, mv ────────────────────────────────────────────────────────

function cmdAdd(R, args) {
  const a = parseArgs(args);
  const specs = [...a.pos, ...a.paths];
  const all = a.has('-A', '--all');
  const update = a.has('-u', '--update');
  if (!specs.length && !all && !update) return fail('Nada especificado, nada agregado.\nayuda: ¿Quizás quisiste decir \'git add .\'?');
  const work = readWork(R);
  const ignored = ignorer(work);
  const idx = R.repo.index;
  const prefixes = [];
  for (const sp of specs.length ? specs : ['']) {
    const rel = sp === '' ? '' : relOf(R, sp);
    if (rel === null) return fail(`fatal: ${sp}: '${sp}' está fuera del repositorio en '${R.root}'`, 128);
    if (rel === '.git' || rel.startsWith('.git/')) return fail(`fatal: ${sp}: '${sp}' está dentro del repositorio (.git)`, 128);
    const hits = [...Object.keys(work), ...Object.keys(idx)].some((p) => under(p, rel));
    if (!hits) return fail(`fatal: ruta especificada '${sp}' no concordó con ningún archivo`, 128);
    if (specs.length && rel && work[rel] !== undefined && idx[rel] === undefined && ignored(rel) && !a.has('-f', '--force'))
      return fail(`Las siguientes rutas son ignoradas por uno de tus archivos .gitignore:\n${sp}\nayuda: Usa -f si de verdad quieres agregarlas.`);
    prefixes.push(rel);
  }
  const paths = new Set([...Object.keys(work), ...Object.keys(idx)]);
  for (const p of paths) {
    if (!prefixes.some((pre) => under(p, pre))) continue;
    if (update && idx[p] === undefined) continue;
    if (idx[p] === undefined && ignored(p) && !a.has('-f', '--force')) continue;
    if (work[p] === undefined) delete idx[p];
    else idx[p] = work[p];
    delete R.repo.unmerged[p];
  }
  return ok();
}

function cmdRm(R, args) {
  const a = parseArgs(args);
  const out = [];
  for (const sp of [...a.pos, ...a.paths]) {
    const rel = relOf(R, sp);
    const hits = Object.keys(R.repo.index).filter((p) => under(p, rel ?? '\0'));
    if (!hits.length) return fail(`fatal: ruta especificada '${sp}' no concordó con ningún archivo`, 128);
    if (hits.length > 1 && !a.has('-r')) return fail(`fatal: no se borrará '${sp}' recursivamente sin -r`, 128);
    for (const p of hits) {
      delete R.repo.index[p];
      delete R.repo.unmerged[p];
      if (!a.has('--cached')) delWork(R, p);
      out.push(`rm '${show(R, p)}'`);
    }
  }
  return ok(out.map((l) => l + '\n').join(''));
}

function cmdMv(R, args) {
  const [from, to] = parseArgs(args).pos;
  const a = relOf(R, from ?? '');
  const b = relOf(R, to ?? '');
  if (!from || !to || a === null || b === null) return fail('uso: git mv <origen> <destino>');
  if (R.repo.index[a] === undefined) return fail(`fatal: no está bajo control de versiones, origen=${from}, destino=${to}`, 128);
  const work = readWork(R);
  writeWork(R, b, work[a] ?? R.repo.index[a]);
  delWork(R, a);
  R.repo.index[b] = R.repo.index[a];
  delete R.repo.index[a];
  return ok();
}

// ── commit ─────────────────────────────────────────────────────────────

function commitSummary(R, c, extra = '') {
  const parent = c.parents[0] ? R.repo.commits[c.parents[0]].tree : {};
  const st = statLine(parent, c.tree);
  const where = R.repo.branch !== null ? R.repo.branch : 'HEAD desacoplada';
  const root = c.parents.length ? '' : ' (commit-raíz)';
  return [`[${where}${root} ${short(c.hash)}] ${firstLine(c.message)}`, extra, st.line, ...st.modes].filter(Boolean).join('\n') + '\n';
}

function cmdCommit(R, args) {
  const a = parseArgs(args, ['-m', '--message', '-C']);
  const { repo } = R;
  const msgs = [...(a.values['-m'] ?? []), ...(a.values['--message'] ?? [])];
  if (Object.keys(repo.unmerged).length)
    return fail("error: No es posible realizar un commit porque tienes archivos sin fusionar.\nayuda: Corrígelos en el árbol de trabajo y entonces usa 'git add/rm <archivo>'\nayuda: como sea apropiado para marcar la resolución y realizar un commit.\nfatal: Saliendo porque existe un conflicto sin resolver.", 128);
  const noIdent = needIdentityOr(R);
  if (noIdent) return noIdent;
  if (a.has('-a', '--all')) {
    const work = readWork(R);
    for (const p of Object.keys(repo.index)) {
      if (work[p] === undefined) delete repo.index[p];
      else repo.index[p] = work[p];
    }
  }
  const head = headHash(repo);
  const amend = a.has('--amend');
  if (amend && !head) return fail('fatal: Estás en una rama que todavía no ha nacido: no hay commit que enmendar.', 128);
  const op = repo.op && ['merge', 'cherry-pick', 'revert'].includes(repo.op.kind) ? repo.op : null;
  if (repo.op?.kind === 'rebase') return fail('error: estás en medio de un rebase: usa «git rebase --continue» para crear este commit.');
  let message = msgs.join('\n\n');
  if (!message && amend && a.has('--no-edit')) message = repo.commits[head].message;
  if (!message && op) message = op.message;
  if (!message)
    return fail('Abortando commit debido a que el mensaje está en blanco.\n(En el simulador no hay editor: escribe el mensaje con -m, por ejemplo: git commit -m "Añade la portada")');
  const parents = amend ? repo.commits[head].parents : op?.kind === 'merge' ? [head, op.theirs] : head ? [head] : [];
  const tree = { ...repo.index };
  const prevTree = amend ? (parents[0] ? repo.commits[parents[0]].tree : {}) : headTree(repo);
  if (!amend && !op && treeHash(tree) === treeHash(prevTree) && !a.has('--allow-empty')) return fail('', 1, cmdStatus(R, []).out);
  const c = addCommit(R, { tree, parents, message, who: identity(R) });
  const why = amend ? `commit (amend): ${firstLine(message)}` : op?.kind === 'merge' ? `commit (merge): ${firstLine(message)}` : !head ? `commit (initial): ${firstLine(message)}` : `commit: ${firstLine(message)}`;
  moveHead(repo, c.hash, why);
  if (op) {
    repo.op = null;
    delete repo.special.MERGE_HEAD;
    delete repo.special.CHERRY_PICK_HEAD;
  }
  return ok(commitSummary(R, c, amend ? ` Date: ${fmtDate(c.time)}` : ''));
}

// ── log, show, diff ────────────────────────────────────────────────────

function cmdLog(R, args) {
  const max = args.find((x) => /^-\d+$/.test(x));
  const a = parseArgs(args.filter((x) => x !== max), ['-n', '--max-count', '--author', '--grep']);
  const { repo } = R;
  const limit = max ? Number(max.slice(1)) : a.val('-n', '--max-count') ? Number(a.val('-n', '--max-count')) : Infinity;
  let starts;
  let exclude = new Set();
  if (a.has('--all')) starts = [...Object.values(repo.heads), ...Object.values(repo.tags), ...Object.values(repo.remoteRefs).flatMap((r) => Object.values(r)), headHash(repo)].filter(Boolean);
  else if (a.pos.length) {
    starts = [];
    for (const spec of a.pos) {
      const range = /^(.*)\.\.(.*)$/.exec(spec);
      if (range) {
        const from = resolveRev(repo, range[1] || 'HEAD');
        const to = resolveRev(repo, range[2] || 'HEAD');
        if (!from || !to) return fail(`fatal: rango desconocido: '${spec}'`, 128);
        exclude = ancestors(repo.commits, from);
        starts.push(to);
      } else {
        const h = resolveRev(repo, spec);
        if (!h) return fail(`fatal: argumento ambiguo '${spec}': revisión desconocida o ruta fuera del árbol de trabajo.`, 128);
        starts.push(h);
      }
    }
  } else {
    const h = headHash(repo);
    if (!h) return fail(`fatal: tu rama actual '${repo.branch}' no tiene ningún commit todavía`, 128);
    starts = [h];
  }
  let order = history(repo.commits, starts, exclude);
  const author = a.val('--author');
  const grep = a.val('--grep');
  const pathFilter = a.paths.map((p) => relOf(R, p)).filter((p) => p !== null);
  order = order.filter((h) => {
    const c = repo.commits[h];
    if (author && !`${c.author} <${c.email}>`.toLowerCase().includes(author.toLowerCase())) return false;
    if (grep && !c.message.toLowerCase().includes(grep.toLowerCase())) return false;
    if (pathFilter.length) {
      const parent = c.parents[0] ? repo.commits[c.parents[0]].tree : {};
      if (!Object.keys({ ...parent, ...c.tree }).some((p) => parent[p] !== c.tree[p] && pathFilter.some((f) => under(p, f)))) return false;
    }
    return true;
  });
  order = order.slice(0, limit);
  const short1 = a.has('--oneline');
  const fmt = (h) => {
    if (short1) return [oneline(repo, h)];
    const c = repo.commits[h];
    const lines = [`commit ${h}${decorations(repo, h)}`];
    if (c.parents.length > 1) lines.push(`Merge: ${c.parents.map(short).join(' ')}`);
    lines.push(`Author: ${c.author} <${c.email}>`, `Date:   ${fmtDate(c.time)}`, '', ...c.message.split('\n').map((l) => `    ${l}`), '');
    return lines;
  };
  if (a.has('--graph')) {
    const rows = graph(repo.commits, order);
    const out = [];
    for (const r of rows) {
      if (!r.hash) out.push(r.text);
      else {
        const body = fmt(r.hash);
        out.push(`${r.text} ${body[0]}`);
        const pad = r.text.replace(/\*/, '|');
        for (const l of body.slice(1)) out.push(`${pad} ${l}`.trimEnd());
      }
    }
    return ok(out.join('\n') + '\n');
  }
  return ok(order.flatMap(fmt).join('\n').replace(/\n$/, '') + '\n');
}

function treeDiff(R, from, to, paths = []) {
  const all = [...new Set([...Object.keys(from), ...Object.keys(to)])].sort();
  return all
    .filter((p) => from[p] !== to[p] && (!paths.length || paths.some((f) => under(p, f))))
    .map((p) => unifiedDiff(p, from[p], to[p]))
    .join('');
}

function cmdShow(R, args) {
  const a = parseArgs(args);
  const spec = a.pos[0] ?? 'HEAD';
  const fileSpec = /^(.*?):(.+)$/.exec(spec);
  if (fileSpec) {
    const h = resolveRev(R.repo, fileSpec[1] || 'HEAD');
    const content = h && R.repo.commits[h].tree[fileSpec[2]];
    if (content === undefined) return fail(`fatal: la ruta '${fileSpec[2]}' no existe en '${fileSpec[1] || 'HEAD'}'`, 128);
    return ok(content);
  }
  const h = resolveRev(R.repo, spec);
  if (!h) return fail(`fatal: argumento ambiguo '${spec}': revisión desconocida o ruta fuera del árbol de trabajo.`, 128);
  const c = R.repo.commits[h];
  const head = [`commit ${h}${decorations(R.repo, h)}`];
  if (c.parents.length > 1) head.push(`Merge: ${c.parents.map(short).join(' ')}`);
  head.push(`Author: ${c.author} <${c.email}>`, `Date:   ${fmtDate(c.time)}`, '', ...c.message.split('\n').map((l) => `    ${l}`), '');
  if (a.has('--stat')) return ok(head.join('\n') + '\n' + statLine(c.parents[0] ? R.repo.commits[c.parents[0]].tree : {}, c.tree).bars.join('\n') + '\n');
  const diff = c.parents.length > 1 ? '' : treeDiff(R, c.parents[0] ? R.repo.commits[c.parents[0]].tree : {}, c.tree);
  return ok(head.join('\n') + '\n' + diff);
}

function cmdDiff(R, args) {
  const a = parseArgs(args);
  const { repo } = R;
  const paths = a.paths.map((p) => relOf(R, p)).filter((p) => p !== null);
  let from;
  let to;
  const work = readWork(R);
  const tracked = Object.fromEntries(Object.entries(work).filter(([p]) => repo.index[p] !== undefined || headTree(repo)[p] !== undefined));
  const revs = a.pos.flatMap((p) => {
    const m = /^(.*)\.\.(.*)$/.exec(p);
    return m ? [m[1] || 'HEAD', m[2] || 'HEAD'] : [p];
  });
  for (const r of revs) {
    if (!resolveRev(repo, r)) {
      const rel = relOf(R, r);
      if (rel !== null && (work[rel] !== undefined || repo.index[rel] !== undefined)) {
        paths.push(rel);
        continue;
      }
      return fail(`fatal: argumento ambiguo '${r}': revisión desconocida o ruta fuera del árbol de trabajo.`, 128);
    }
  }
  const realRevs = revs.filter((r) => resolveRev(repo, r));
  if (realRevs.length >= 2) {
    from = repo.commits[resolveRev(repo, realRevs[0])].tree;
    to = repo.commits[resolveRev(repo, realRevs[1])].tree;
  } else if (realRevs.length === 1) {
    from = repo.commits[resolveRev(repo, realRevs[0])].tree;
    to = a.has('--staged', '--cached') ? repo.index : tracked;
  } else if (a.has('--staged', '--cached')) {
    from = headTree(repo);
    to = repo.index;
  } else {
    from = repo.index;
    to = Object.fromEntries(Object.entries(tracked).filter(([p]) => repo.index[p] !== undefined));
    for (const p of Object.keys(repo.index)) if (work[p] === undefined) delete to[p];
  }
  if (a.has('--stat')) {
    const st = statLine(from, to);
    return ok(st.count ? st.bars.join('\n') + '\n' + st.line + '\n' : '');
  }
  if (a.has('--name-only')) return ok([...new Set([...Object.keys(from), ...Object.keys(to)])].filter((p) => from[p] !== to[p]).sort().map((p) => show(R, p) + '\n').join(''));
  return ok(treeDiff(R, from, to, paths));
}

// ── branch, switch, checkout, restore ──────────────────────────────────

const validBranch = (n) => /^[\w.-]+(\/[\w.-]+)*$/.test(n) && !n.startsWith('-') && !n.endsWith('.lock') && !n.includes('..');

function createBranch(R, name, startSpec) {
  const { repo } = R;
  if (!validBranch(name)) return `fatal: '${name}' no es un nombre de rama válido`;
  if (repo.heads[name] !== undefined) return `fatal: ya existe una rama llamada '${name}'`;
  const start = resolveRev(repo, startSpec ?? 'HEAD');
  if (!start) return startSpec ? `fatal: no es un nombre de objeto válido: '${startSpec}'` : `fatal: no es un nombre de objeto válido: '${repo.branch}'`;
  repo.heads[name] = start;
  if (startSpec && remoteRef(repo, startSpec)) repo.upstream[name] = startSpec;
  return null;
}

function cmdBranch(R, args) {
  const a = parseArgs(args, ['-u', '--set-upstream-to']);
  const { repo } = R;
  if (a.has('--show-current')) return ok(repo.branch !== null ? repo.branch + '\n' : '');
  const up = a.val('-u', '--set-upstream-to');
  if (up) {
    const b = a.pos[0] ?? repo.branch;
    if (!remoteRef(repo, up)) return fail(`error: la rama upstream solicitada '${up}' no existe`);
    repo.upstream[b] = up;
    return ok(`rama '${b}' configurada para rastrear '${up}'.\n`);
  }
  if (a.has('-d', '-D', '--delete')) {
    const out = [];
    for (const name of a.pos) {
      if (repo.heads[name] === undefined) return fail(`error: rama '${name}' no encontrada`);
      if (name === repo.branch) return fail(`error: no se puede borrar la rama '${name}' que está en uso en '${R.root}'`);
      const h = repo.heads[name];
      const into = repo.upstream[name] ? remoteRef(repo, repo.upstream[name]) ?? headHash(repo) : headHash(repo);
      if (!a.has('-D') && !(a.has('-f', '--force') && a.has('-d')) && !isAncestor(repo.commits, h, into))
        return fail(`error: La rama '${name}' no ha sido fusionada completamente.\nayuda: Si estás seguro de querer borrarla, ejecuta 'git branch -D ${name}'.`);
      delete repo.heads[name];
      delete repo.upstream[name];
      out.push(`Eliminada la rama ${name} (era ${short(h)}).`);
    }
    return ok(out.join('\n') + '\n');
  }
  if (a.has('-m', '-M', '--move')) {
    const [x, y] = a.pos.length === 2 ? a.pos : [repo.branch, a.pos[0]];
    if (!y) return fail('fatal: falta el nombre nuevo de la rama', 128);
    if (repo.heads[x] === undefined && x !== repo.branch) return fail(`error: no existe la rama '${x}'`);
    if (repo.heads[y] !== undefined && !a.has('-M')) return fail(`fatal: ya existe una rama llamada '${y}'`);
    if (repo.heads[x] !== undefined) repo.heads[y] = repo.heads[x];
    delete repo.heads[x];
    if (repo.upstream[x]) {
      repo.upstream[y] = repo.upstream[x];
      delete repo.upstream[x];
    }
    if (repo.branch === x) repo.branch = y;
    return ok();
  }
  if (a.pos.length && !a.has('-a', '-r', '--list', '-v')) {
    const e = createBranch(R, a.pos[0], a.pos[1]);
    return e ? fail(e, 128) : ok();
  }
  const verbose = a.has('-v', '-vv');
  const rows = [];
  if (!a.has('-r')) {
    if (repo.branch === null && repo.detached) rows.push(`* (HEAD desacoplada en ${short(repo.detached)})`);
    for (const b of Object.keys(repo.heads).sort()) {
      const mark = b === repo.branch ? '* ' : '  ';
      rows.push(verbose ? `${mark}${b} ${short(repo.heads[b])} ${firstLine(repo.commits[repo.heads[b]].message)}` : mark + b);
    }
  }
  if (a.has('-a', '-r'))
    for (const [r, refs] of Object.entries(repo.remoteRefs))
      for (const b of Object.keys(refs).sort()) rows.push(`  ${a.has('-a') ? 'remotes/' : ''}${r}/${b}`);
  return ok(rows.map((l) => l + '\n').join(''));
}

// Cambia a una rama (o a un commit, desacoplando HEAD).
function goTo(R, target, { create = false, start, detach = false, verb = 'switch' } = {}) {
  const { repo } = R;
  const from = headTree(repo);
  const out = [];
  if (create) {
    const e = createBranch(R, target, start);
    if (e) return fail(e, 128);
    const to = repo.commits[repo.heads[target]]?.tree ?? {};
    const err = switchTrees(R, from, to);
    if (err) {
      delete repo.heads[target];
      return fail(err);
    }
    const prev = repo.branch ?? short(repo.detached);
    repo.branch = target;
    repo.detached = null;
    repo.reflog.unshift({ hash: repo.heads[target], why: `checkout: moving from ${prev} to ${target}` });
    if (repo.upstream[target]) out.push(`rama '${target}' configurada para rastrear '${repo.upstream[target]}'.`);
    out.push(`Cambiado a nueva rama '${target}'`);
    return ok((out.join('\n')) + '\n');
  }
  if (!detach && repo.heads[target] !== undefined) {
    if (repo.branch === target) return ok((`Ya en '${target}'`) + '\n');
    const to = repo.commits[repo.heads[target]].tree;
    const err = switchTrees(R, from, to);
    if (err) return fail(err);
    const prev = repo.branch ?? short(repo.detached);
    repo.branch = target;
    repo.detached = null;
    repo.reflog.unshift({ hash: repo.heads[target], why: `checkout: moving from ${prev} to ${target}` });
    return ok([`Cambiado a rama '${target}'`, ...trackingLines(repo)].join('\n') + '\n');
  }
  // Rama remota con el mismo nombre: se crea la local que la sigue.
  if (!detach && Object.values(repo.remoteRefs).some((refs) => refs[target])) {
    const remote = Object.keys(repo.remoteRefs).find((r) => repo.remoteRefs[r][target]);
    return goTo(R, target, { create: true, start: `${remote}/${target}` });
  }
  const h = resolveRev(repo, target);
  if (!h) return fail(verb === 'switch' ? `fatal: referencia no válida: ${target}` : `error: la especificación de ruta '${target}' no concordó con ningún archivo conocido por git`, verb === 'switch' ? 128 : 1);
  if (verb === 'switch' && !detach) return fail(`fatal: se esperaba una rama, se obtuvo el commit '${target}'\nayuda: Si quieres desacoplar HEAD en el commit, prueba de nuevo con la opción --detach.`, 128);
  const err = switchTrees(R, from, repo.commits[h].tree);
  if (err) return fail(err);
  const prev = repo.branch ?? short(repo.detached);
  repo.branch = null;
  repo.detached = h;
  repo.reflog.unshift({ hash: h, why: `checkout: moving from ${prev} to ${target}` });
  return ok(`Nota: cambiando a '${target}'.\n\nTe encuentras en estado 'HEAD desacoplada'. Puedes mirar alrededor, hacer cambios\nexperimentales y confirmarlos, y descartarlos sin afectar a ninguna rama\nvolviendo a una rama.\n\nSi quieres crear una rama nueva para conservar los commits que hagas, puedes\nhacerlo (ahora o después) usando -c con el comando switch. Ejemplo:\n\n  git switch -c <nombre-de-rama-nueva>\n\nO deshacer la operación con:\n\n  git switch -\n\nHEAD está ahora en ${short(h)} ${firstLine(repo.commits[h].message)}` + '\n');
}

function cmdSwitch(R, args) {
  const a = parseArgs(args, ['-c', '-C', '--create']);
  const create = a.val('-c', '-C', '--create');
  if (create) return goTo(R, create, { create: true, start: a.pos[0] });
  const t = a.pos[0];
  if (!t) return fail('fatal: falta el nombre de la rama; prueba con -c', 128);
  if (t === '-') {
    const prev = R.repo.reflog.find((e) => e.why.startsWith('checkout: moving from '));
    const name = prev?.why.match(/^checkout: moving from (\S+) to/)?.[1];
    if (!name) return fail('fatal: no hay rama anterior', 128);
    return goTo(R, name, { detach: R.repo.heads[name] === undefined, verb: 'checkout' });
  }
  return goTo(R, t, { detach: a.has('--detach', '-d') });
}

// Restaura rutas. src: árbol del que se copia (por defecto el índice, o
// HEAD si se restaura el índice). toIndex/toWork: qué se sobrescribe.
// side: 'ours' | 'theirs' en un conflicto (la versión de cada lado).
function restorePaths(R, specs, { source = null, toIndex = false, toWork = true, side = null }) {
  const { repo } = R;
  const src = side ? {} : source ?? (toIndex ? headTree(repo) : repo.index);
  const sel = new Set();
  for (const sp of specs) {
    const rel = relOf(R, sp);
    const pool = new Set([...Object.keys(repo.index), ...Object.keys(src), ...Object.keys(repo.unmerged)]);
    const hits = rel === null ? [] : [...pool].filter((p) => under(p, rel));
    if (!hits.length) return fail(`error: la especificación de ruta '${sp}' no concordó con ningún archivo conocido por git`);
    for (const p of hits) sel.add(p);
  }
  for (const p of sel) {
    if (side) {
      const v = side === 'ours' ? headTree(repo)[p] : repo.op?.theirsTree?.[p];
      if (v === undefined) return fail(`error: la ruta '${p}' no tiene versión «${side === 'ours' ? 'nuestra' : 'suya'}»`);
      writeWork(R, p, v);
      continue;
    }
    const v = src[p];
    if (toIndex) {
      if (v === undefined) delete repo.index[p];
      else repo.index[p] = v;
      delete repo.unmerged[p];
    }
    if (toWork) setWork(R, p, v);
  }
  return ok();
}

function cmdCheckout(R, args) {
  const a = parseArgs(args, ['-b', '-B']);
  const { repo } = R;
  const nb = a.val('-b', '-B');
  if (nb) return goTo(R, nb, { create: true, start: a.pos[0], verb: 'checkout' });
  if (a.has('--ours', '--theirs')) return restorePaths(R, [...a.pos, ...a.paths], { side: a.has('--ours') ? 'ours' : 'theirs' });
  if (a.paths.length) {
    if (a.pos[0]) {
      const h = resolveRev(repo, a.pos[0]);
      if (!h) return fail(`fatal: referencia no válida: ${a.pos[0]}`, 128);
      return restorePaths(R, a.paths, { source: repo.commits[h].tree, toIndex: true });
    }
    return restorePaths(R, a.paths, {});
  }
  const t = a.pos[0];
  if (!t) return fail('fatal: ¿qué quieres extraer? (una rama, un commit o «-- fichero»)', 128);
  if (t === '-') return cmdSwitch(R, ['-']);
  const remoteBranch = Object.values(repo.remoteRefs).some((refs) => refs[t]);
  if (repo.heads[t] !== undefined || remoteBranch || resolveRev(repo, t)) return goTo(R, t, { verb: 'checkout', detach: repo.heads[t] === undefined && !remoteBranch });
  return restorePaths(R, [t], {});
}

function cmdRestore(R, args) {
  const a = parseArgs(args, ['-s', '--source']);
  const specs = [...a.pos, ...a.paths];
  if (!specs.length) return fail('fatal: debes especificar la(s) ruta(s) a restaurar', 128);
  if (a.has('--ours', '--theirs')) return restorePaths(R, specs, { side: a.has('--ours') ? 'ours' : 'theirs' });
  const src = a.val('-s', '--source');
  let source = null;
  if (src) {
    const h = resolveRev(R.repo, src);
    if (!h) return fail(`fatal: referencia no válida: ${src}`, 128);
    source = R.repo.commits[h].tree;
  }
  const staged = a.has('--staged', '-S');
  return restorePaths(R, specs, { source, toIndex: staged, toWork: !staged || a.has('--worktree', '-W') });
}

// ── merge ──────────────────────────────────────────────────────────────

function fastForward(R, to, label) {
  const { repo } = R;
  const from = headHash(repo);
  const before = headTree(repo);
  const err = switchTrees(R, before, repo.commits[to].tree, 'merge');
  if (err) return fail(err);
  moveHead(repo, to, `merge ${label}: Fast-forward`);
  const st = statLine(before, repo.commits[to].tree);
  return ok([`Actualizando ${short(from)}..${short(to)}`, 'Fast-forward', ...st.bars, st.line, ...st.modes].join('\n') + '\n');
}

function cmdMerge(R, args) {
  const a = parseArgs(args, ['-m']);
  const { repo } = R;
  if (a.has('--abort')) {
    if (repo.op?.kind !== 'merge') return fail('fatal: No hay una fusión en progreso (MERGE_HEAD no existe).', 128);
    const orig = repo.op.orig;
    repo.op = null;
    repo.unmerged = {};
    delete repo.special.MERGE_HEAD;
    hardReset(R, orig);
    return ok();
  }
  if (a.has('--continue')) {
    if (repo.op?.kind !== 'merge') return fail('fatal: No hay una fusión en progreso (MERGE_HEAD no existe).', 128);
    return cmdCommit(R, []);
  }
  if (repo.op) return fail(`error: Tienes una operación sin terminar (${repo.op.kind}).\nayuda: Termínala o cancélala con --abort antes de fusionar.\nfatal: Saliendo por conflicto sin resolver.`, 128);
  const spec = a.pos[0];
  if (!spec) {
    const up = repo.branch !== null && repo.upstream[repo.branch];
    if (!up) return fail('fatal: No hay un remoto para la rama actual.', 128);
    return cmdMerge(R, [up, ...args]);
  }
  const theirs = resolveRev(repo, spec);
  if (!theirs) return fail(`merge: ${spec} - nada que podamos fusionar`);
  const ours = headHash(repo);
  if (!ours) {
    const err = switchTrees(R, {}, repo.commits[theirs].tree, 'merge');
    if (err) return fail(err);
    moveHead(repo, theirs, `merge ${spec}: Fast-forward`);
    return ok();
  }
  if (isAncestor(repo.commits, theirs, ours)) return ok('Ya está actualizado.\n');
  if (isAncestor(repo.commits, ours, theirs) && !a.has('--no-ff')) return fastForward(R, theirs, spec);
  if (a.has('--ff-only')) return fail('ayuda: No es posible avanzar rápido; abortando.\nfatal: No es posible hacer fast-forward, abortando.', 128);
  const noIdent = needIdentityOr(R);
  if (noIdent) return noIdent;
  const base = mergeBase(repo.commits, ours, theirs);
  const theirsTree = repo.commits[theirs].tree;
  const label = repo.heads[spec] !== undefined || remoteRef(repo, spec) ? spec : short(theirs);
  const message = a.val('-m') ?? (remoteRef(repo, spec) ? `Merge remote-tracking branch '${spec}'` : repo.heads[spec] !== undefined ? `Merge branch '${spec}'` : `Merge commit '${short(theirs)}'`) + (repo.branch !== null && repo.branch !== 'main' && repo.branch !== 'master' ? ` into ${repo.branch}` : '');
  const before = headTree(repo);
  const m = applyMerge(R, base ? repo.commits[base].tree : {}, theirsTree, label, 'merge');
  if (m.error) return fail(m.error);
  repo.special.ORIG_HEAD = ours;
  if (m.conflicts.length) {
    repo.op = { kind: 'merge', theirs, orig: ours, message, theirsTree };
    repo.special.MERGE_HEAD = theirs;
    return fail([...m.lines, 'Fusión automática falló; arregla los conflictos y luego realiza un commit con el resultado.'].join('\n'));
  }
  const c = addCommit(R, { tree: { ...repo.index }, parents: [ours, theirs], message, who: identity(R) });
  moveHead(repo, c.hash, `merge ${spec}: Merge made by the 'ort' strategy.`);
  const st = statLine(before, c.tree);
  return ok([...m.lines, "Merge hecho por la estrategia 'ort'.", ...st.bars, st.line, ...st.modes].join('\n') + '\n');
}

// ── cherry-pick, revert, rebase ────────────────────────────────────────

// Aplica el cambio de un commit (o su contrario) encima de HEAD. Si hay
// conflicto deja la operación a medias en repo.op.
function pick(R, h, { revert = false, kind }) {
  const { repo } = R;
  const c = repo.commits[h];
  if (c.parents.length > 1) return { error: `error: el commit ${short(h)} es una fusión pero no se proporcionó la opción -m.\nfatal: ${revert ? 'revert' : 'cherry-pick'} falló` };
  const parentTree = c.parents[0] ? repo.commits[c.parents[0]].tree : {};
  const base = revert ? c.tree : parentTree;
  const theirs = revert ? parentTree : c.tree;
  const label = `${short(h)} (${firstLine(c.message)})`;
  const m = applyMerge(R, base, theirs, revert ? `parent of ${label}` : label, kind);
  if (m.error) return { error: m.error };
  const message = revert ? `Revert "${firstLine(c.message)}"\n\nThis reverts commit ${h}.` : c.message;
  if (m.conflicts.length) return { conflict: true, lines: m.lines, message, theirsTree: theirs };
  const headT = headTree(repo);
  if (treeHash(repo.index) === treeHash(headT)) return { empty: true, lines: m.lines, message };
  const who = revert ? identity(R) : { name: c.author, email: c.email };
  const nc = addCommit(R, { tree: { ...repo.index }, parents: [headHash(repo)], message, who });
  return { commit: nc, lines: m.lines };
}

function cmdCherryPick(R, args) {
  const a = parseArgs(args);
  const { repo } = R;
  if (a.has('--abort')) {
    if (repo.op?.kind !== 'cherry-pick') return fail('error: no hay un cherry-pick en curso\nfatal: falló cherry-pick', 128);
    const orig = repo.op.orig;
    repo.op = null;
    repo.unmerged = {};
    delete repo.special.CHERRY_PICK_HEAD;
    hardReset(R, orig);
    return ok();
  }
  if (a.has('--continue')) {
    if (repo.op?.kind !== 'cherry-pick') return fail('error: no hay un cherry-pick en curso\nfatal: falló cherry-pick', 128);
    return cmdCommit(R, []);
  }
  if (repo.op) return fail(`error: hay una operación sin terminar (${repo.op.kind}): termínala o cancélala con --abort.`, 128);
  if (!a.pos.length) return fail('uso: git cherry-pick <commit>...', 129);
  const noIdent = needIdentityOr(R);
  if (noIdent) return noIdent;
  const out = [];
  for (const spec of a.pos) {
    const h = resolveRev(repo, spec);
    if (!h) return fail(`fatal: mala revisión '${spec}'`, 128);
    const orig = headHash(repo);
    const r = pick(R, h, { kind: 'cherry-pick' });
    if (r.error) return fail(r.error, 128, out.join('\n'));
    if (r.conflict) {
      repo.op = { kind: 'cherry-pick', commit: h, orig, message: r.message, theirsTree: r.theirsTree };
      repo.special.CHERRY_PICK_HEAD = h;
      return fail([...out, ...r.lines, `error: no se pudo aplicar ${short(h)}... ${firstLine(repo.commits[h].message)}\nayuda: Después de resolver los conflictos, marca las rutas corregidas\nayuda: con 'git add <rutas>' o 'git rm <rutas>'\nayuda: y haz un commit del resultado con 'git commit' (o «git cherry-pick --continue»).`].join('\n'));
    }
    if (r.empty) return fail(`El cherry-pick anterior ahora está vacío: probablemente ya estaba aplicado.\n(Usa «git cherry-pick --abort» o «git reset» para seguir.)`, 1, out.join('\n'));
    moveHead(repo, r.commit.hash, `cherry-pick: ${firstLine(r.commit.message)}`);
    out.push(...r.lines, commitSummary(R, r.commit, ` Date: ${fmtDate(repo.commits[h].time)}`).trimEnd());
  }
  return ok(out.join('\n') + '\n');
}

function cmdRevert(R, args) {
  const a = parseArgs(args);
  const { repo } = R;
  if (a.has('--abort')) {
    if (repo.op?.kind !== 'revert') return fail('error: no hay un revert en curso', 128);
    const orig = repo.op.orig;
    repo.op = null;
    repo.unmerged = {};
    hardReset(R, orig);
    return ok();
  }
  if (a.has('--continue')) {
    if (repo.op?.kind !== 'revert') return fail('error: no hay un revert en curso', 128);
    return cmdCommit(R, []);
  }
  if (repo.op) return fail(`error: hay una operación sin terminar (${repo.op.kind}): termínala o cancélala con --abort.`, 128);
  if (!a.pos.length) return fail('uso: git revert <commit>...', 129);
  const noIdent = needIdentityOr(R);
  if (noIdent) return noIdent;
  const out = [];
  for (const spec of a.pos) {
    const h = resolveRev(repo, spec);
    if (!h) return fail(`fatal: mala revisión '${spec}'`, 128);
    const orig = headHash(repo);
    const r = pick(R, h, { revert: true, kind: 'revert' });
    if (r.error) return fail(r.error, 128);
    if (r.conflict) {
      repo.op = { kind: 'revert', commit: h, orig, message: r.message, theirsTree: r.theirsTree };
      return fail([...out, ...r.lines, `error: no se pudo revertir ${short(h)}... ${firstLine(repo.commits[h].message)}\nayuda: Después de resolver los conflictos, marca las rutas corregidas\nayuda: con 'git add <rutas>' y ejecuta «git revert --continue».`].join('\n'));
    }
    if (r.empty) return fail('No hay nada que revertir: los cambios de ese commit ya no están.', 1);
    moveHead(repo, r.commit.hash, `revert: ${firstLine(r.commit.message)}`);
    out.push(...r.lines, commitSummary(R, r.commit).trimEnd());
  }
  return ok(out.join('\n') + '\n');
}

// Sigue aplicando los commits pendientes del rebase.
function rebaseRun(R, out) {
  const { repo } = R;
  const op = repo.op;
  while (op.todo.length) {
    const h = op.todo[0];
    const r = pick(R, h, { kind: 'rebase' });
    if (r.error) return fail(r.error, 1, out.join('\n'));
    if (r.conflict) {
      op.message = r.message;
      op.current = h;
      op.theirsTree = r.theirsTree;
      return fail([...out, ...r.lines, `error: no se pudo aplicar ${short(h)}... ${firstLine(repo.commits[h].message)}\nayuda: Resuelve todos los conflictos manualmente, márcalos como resueltos con\nayuda: "git add/rm <archivos_en_conflicto>", luego ejecuta "git rebase --continue".\nayuda: También puedes saltarte este commit: ejecuta "git rebase --skip".\nayuda: Para abortar y volver al estado anterior al "git rebase", ejecuta "git rebase --abort".`].join('\n'));
    }
    op.todo.shift();
    if (r.commit) moveHead(repo, r.commit.hash, `rebase (pick): ${firstLine(r.commit.message)}`);
  }
  const final = headHash(repo);
  repo.heads[op.branch] = final;
  repo.branch = op.branch;
  repo.detached = null;
  repo.op = null;
  repo.reflog.unshift({ hash: final, why: `rebase (finish): returning to refs/heads/${op.branch}` });
  out.push(`Rebase aplicado satisfactoriamente y actualizado refs/heads/${op.branch}.`);
  return ok(out.join('\n') + '\n');
}

function cmdRebase(R, args) {
  const a = parseArgs(args, ['--onto']);
  const { repo } = R;
  if (a.has('-i', '--interactive')) return fail('El rebase interactivo abre un editor para elegir qué hacer con cada commit (pick, reword, squash, drop…). En el simulador no hay editor: usa «git rebase <rama>».');
  if (a.has('--abort')) {
    if (repo.op?.kind !== 'rebase') return fail('fatal: No hay un rebase en progreso', 128);
    const { orig, branch } = repo.op;
    repo.op = null;
    repo.unmerged = {};
    repo.branch = branch;
    repo.detached = null;
    repo.heads[branch] = orig;
    hardReset(R, orig, true);
    repo.reflog.unshift({ hash: orig, why: `rebase (abort): returning to refs/heads/${branch}` });
    return ok();
  }
  if (a.has('--continue') || a.has('--skip')) {
    if (repo.op?.kind !== 'rebase') return fail('fatal: No hay un rebase en progreso', 128);
    if (Object.keys(repo.unmerged).length && !a.has('--skip'))
      return fail(`${Object.keys(repo.unmerged).map((p) => `${show(R, p)}: necesita fusión`).join('\n')}\nNo puedes hacer --continue sin resolver los conflictos.\nayuda: Arregla los ficheros, usa «git add» para marcarlos como resueltos y vuelve a ejecutar «git rebase --continue».`);
    const op = repo.op;
    const h = op.todo.shift();
    if (a.has('--skip')) {
      repo.unmerged = {};
      hardReset(R, headHash(repo), true);
    } else if (treeHash(repo.index) !== treeHash(headTree(repo))) {
      const c = repo.commits[h];
      const nc = addCommit(R, { tree: { ...repo.index }, parents: [headHash(repo)], message: c.message, who: { name: c.author, email: c.email } });
      moveHead(repo, nc.hash, `rebase (continue): ${firstLine(c.message)}`);
    }
    return rebaseRun(R, []);
  }
  if (repo.op) return fail(`error: hay una operación sin terminar (${repo.op.kind}): termínala o cancélala con --abort.`, 128);
  if (repo.branch === null) return fail('fatal: no estás en ninguna rama: crea una con «git switch -c» antes de hacer rebase.', 128);
  const spec = a.pos[0] ?? repo.upstream[repo.branch];
  if (!spec) return fail('No hay información de rastreo para la rama actual.\nPor favor, especifica sobre qué rama quieres hacer rebase: git rebase <rama>', 1);
  const upstream = resolveRev(repo, spec);
  if (!upstream) return fail(`fatal: upstream inválido '${spec}'`, 128);
  const ontoSpec = a.val('--onto');
  const onto = ontoSpec ? resolveRev(repo, ontoSpec) : upstream;
  if (!onto) return fail(`fatal: no existe la referencia: ${ontoSpec}`, 128);
  const head = headHash(repo);
  const s = statusData(R);
  if (s.staged.length || s.unstaged.length) return fail('error: no se puede hacer rebase: tienes cambios sin confirmar.\nerror: Por favor, confírmalos o guárdalos en un stash.');
  if (!ontoSpec && isAncestor(repo.commits, upstream, head)) return ok(`La rama actual ${repo.branch} está actualizada.\n`);
  const noIdent = needIdentityOr(R);
  if (noIdent) return noIdent;
  if (!ontoSpec && isAncestor(repo.commits, head, upstream)) {
    const r = fastForward(R, upstream, spec);
    if (r.code) return r;
    return ok(`Rebase aplicado satisfactoriamente y actualizado refs/heads/${repo.branch}.\n`);
  }
  const exclude = ancestors(repo.commits, upstream);
  const todo = history(repo.commits, [head], exclude)
    .filter((h) => repo.commits[h].parents.length < 2)
    .reverse();
  const branch = repo.branch;
  repo.special.ORIG_HEAD = head;
  const err = switchTrees(R, headTree(repo), repo.commits[onto].tree, 'rebase');
  if (err) return fail(err);
  repo.branch = null;
  repo.detached = onto;
  repo.reflog.unshift({ hash: onto, why: `rebase (start): checkout ${ontoSpec ?? spec}` });
  repo.op = { kind: 'rebase', onto, todo, orig: head, branch };
  return rebaseRun(R, []);
}

// ── reset ──────────────────────────────────────────────────────────────

// Índice y ficheros seguidos iguales al commit; los no seguidos se quedan.
function hardReset(R, h, keepHead = false) {
  const { repo } = R;
  const to = h ? repo.commits[h].tree : {};
  const work = readWork(R);
  for (const p of new Set([...Object.keys(repo.index), ...Object.keys(to)])) if (work[p] !== to[p]) setWork(R, p, to[p]);
  repo.index = { ...to };
  repo.unmerged = {};
  if (!keepHead && h && headHash(repo) !== h) moveHead(repo, h, `reset: moving to ${short(h)}`);
}

function cmdReset(R, args) {
  const a = parseArgs(args);
  const { repo } = R;
  const head = headHash(repo);
  // git reset [<commit>] -- rutas | git reset rutas → sacar del índice
  const first = a.pos[0];
  const firstIsRev = first && resolveRev(repo, first);
  const pathSpecs = [...(firstIsRev ? a.pos.slice(1) : a.pos), ...a.paths];
  if (pathSpecs.length) {
    if (a.has('--hard', '--soft')) return fail('fatal: no se puede hacer un reset --hard/--soft con rutas.', 128);
    const src = firstIsRev ? repo.commits[firstIsRev].tree : headTree(repo);
    for (const sp of pathSpecs) {
      const rel = relOf(R, sp);
      const hits = [...new Set([...Object.keys(src), ...Object.keys(repo.index)])].filter((p) => rel !== null && under(p, rel));
      if (!hits.length) return fail(`fatal: argumento ambiguo '${sp}': revisión desconocida o ruta fuera del árbol de trabajo.`, 128);
      for (const p of hits) {
        if (src[p] === undefined) delete repo.index[p];
        else repo.index[p] = src[p];
        delete repo.unmerged[p];
      }
    }
    return unstagedReport(R);
  }
  const target = first ? firstIsRev : head;
  if (first && !target) return fail(`fatal: argumento ambiguo '${first}': revisión desconocida o ruta fuera del árbol de trabajo.`, 128);
  if (!target) {
    repo.index = {};
    return ok();
  }
  repo.special.ORIG_HEAD = head;
  const why = `reset: moving to ${first ?? 'HEAD'}`;
  if (repo.op) {
    repo.op = null;
    delete repo.special.MERGE_HEAD;
    delete repo.special.CHERRY_PICK_HEAD;
  }
  if (a.has('--hard')) {
    hardReset(R, target, true);
    moveHead(repo, target, why);
    return ok(`HEAD está ahora en ${short(target)} ${firstLine(repo.commits[target].message)}\n`);
  }
  moveHead(repo, target, why);
  if (a.has('--soft')) return ok();
  repo.index = { ...repo.commits[target].tree };
  repo.unmerged = {};
  return unstagedReport(R);
}

function unstagedReport(R) {
  const s = statusData(R);
  if (!s.unstaged.length) return ok();
  return ok(`Cambios fuera del área de stage tras el reset:\n${s.unstaged.map((x) => `${x.code}\t${show(R, x.p)}`).join('\n')}\n`);
}

// ── stash ──────────────────────────────────────────────────────────────

function cmdStash(R, args) {
  const [action = 'push', ...rest] = args[0] && !args[0].startsWith('-') ? args : ['push', ...args];
  const a = parseArgs(rest, ['-m', '--message']);
  const { repo } = R;
  const ref = (spec) => {
    const m = /^stash@\{(\d+)\}$/.exec(spec ?? 'stash@{0}') ?? /^(\d+)$/.exec(spec);
    return m ? Number(m[1]) : -1;
  };
  if (action === 'list') return ok(repo.stash.map((s, i) => `stash@{${i}}: ${s.label}\n`).join(''));
  if (action === 'push' || action === 'save') {
    const head = headHash(repo);
    if (!head) return fail('No se puede guardar el estado actual: aún no hay ningún commit');
    const work = readWork(R);
    const headT = headTree(repo);
    const s = statusData(R);
    const withUntracked = a.has('-u', '--include-untracked');
    const untracked = withUntracked ? Object.keys(work).filter((p) => repo.index[p] === undefined && !ignorer(work)(p)) : [];
    if (!s.staged.length && !s.unstaged.length && !untracked.length) return ok('No hay cambios locales para guardar\n');
    const tracked = Object.fromEntries(Object.keys({ ...repo.index }).filter((p) => work[p] !== undefined).map((p) => [p, work[p]]));
    for (const p of untracked) tracked[p] = work[p];
    const msg = a.val('-m', '--message') ?? (action === 'save' ? a.pos.join(' ') : '');
    const where = repo.branch ?? '(sin rama)';
    const label = msg ? `On ${where}: ${msg}` : `WIP on ${where}: ${short(head)} ${firstLine(repo.commits[head].message)}`;
    const deleted = Object.keys(repo.index).filter((p) => work[p] === undefined);
    repo.stash.unshift({ base: headT, index: { ...repo.index }, work: tracked, deleted, label, hash: newCommit({ parents: [head], tree: tracked, message: label, author: 'stash', email: '', time: tick(R.sh) }).hash });
    for (const p of untracked) delWork(R, p);
    hardReset(R, head, true);
    return ok(`Directorio de trabajo y estado de índice guardados ${label}\n`);
  }
  if (action === 'pop' || action === 'apply' || action === 'drop' || action === 'show') {
    const i = ref(a.pos[0]);
    const s = repo.stash[i];
    if (!s) return fail(repo.stash.length ? `error: ${a.pos[0]} no es una referencia válida` : 'No se encontraron entradas de stash.');
    if (action === 'show') return ok(statLine(s.base, s.work).bars.join('\n') + '\n' + statLine(s.base, s.work).line + '\n');
    if (action === 'drop') {
      repo.stash.splice(i, 1);
      return ok(`Descartado refs/stash@{${i}} (${s.hash})\n`);
    }
    const theirs = { ...s.work };
    for (const p of s.deleted) delete theirs[p];
    const before = { ...repo.index };
    const m = applyMerge(R, s.base, theirs, 'Stash entrante', 'stash');
    if (m.error) return fail(m.error);
    // El stash no prepara nada salvo lo que ya estaba preparado al guardarlo.
    const headT = headTree(repo);
    for (const p of Object.keys({ ...repo.index, ...before })) {
      if (repo.unmerged[p]) continue;
      if (s.index[p] !== s.base[p] && s.index[p] !== undefined) repo.index[p] = s.index[p];
      else if (headT[p] !== undefined) repo.index[p] = headT[p];
      else delete repo.index[p];
    }
    if (m.conflicts.length) return fail([...m.lines, 'La entrada de stash se guarda en caso de que la necesites de nuevo.'].join('\n'));
    const status = cmdStatus(R, []).out;
    if (action === 'pop') {
      repo.stash.splice(i, 1);
      return ok(`${status}Descartado refs/stash@{${i}} (${s.hash})\n`);
    }
    return ok(status);
  }
  if (action === 'clear') {
    repo.stash = [];
    return ok();
  }
  return fail(`error: subcomando de stash desconocido: ${action}\nuso: git stash list | push [-m msg] | pop | apply | drop | show | clear`, 129);
}

// ── tag, reflog, rev-parse, cat-file ───────────────────────────────────

function cmdTag(R, args) {
  const a = parseArgs(args, ['-m']);
  const { repo } = R;
  if (a.has('-d', '--delete')) {
    const out = [];
    for (const t of a.pos) {
      if (!repo.tags[t]) return fail(`error: etiqueta '${t}' no encontrada.`);
      out.push(`Eliminada la etiqueta '${t}' (era ${short(repo.tags[t])})`);
      delete repo.tags[t];
      delete repo.tagMessages[t];
    }
    return ok(out.join('\n') + '\n');
  }
  if (!a.pos.length || a.has('-l', '--list')) return ok(Object.keys(repo.tags).sort().map((t) => t + '\n').join(''));
  const [name, spec] = a.pos;
  if (repo.tags[name] && !a.has('-f')) return fail(`fatal: la etiqueta '${name}' ya existe`, 128);
  const h = resolveRev(repo, spec ?? 'HEAD');
  if (!h) return fail(`fatal: no es un nombre de objeto válido: '${spec ?? 'HEAD'}'.`, 128);
  if (a.has('-a') && !a.val('-m')) return fail('(En el simulador no hay editor: escribe el mensaje de la etiqueta anotada con -m, por ejemplo: git tag -a v1.0 -m "Primera versión")');
  repo.tags[name] = h;
  if (a.val('-m')) repo.tagMessages[name] = a.val('-m');
  return ok();
}

function cmdReflog(R, args) {
  const a = parseArgs(args, ['-n']);
  const n = a.val('-n') ? Number(a.val('-n')) : Infinity;
  return ok(
    R.repo.reflog
      .slice(0, n)
      .map((e, i) => `${short(e.hash)}${i === 0 ? decorations(R.repo, e.hash) : ''} HEAD@{${i}}: ${e.why}\n`)
      .join(''),
  );
}

function cmdRevParse(R, args) {
  const a = parseArgs(args);
  if (a.has('--show-toplevel')) return ok(R.root + '\n');
  if (a.has('--abbrev-ref')) return ok((R.repo.branch ?? 'HEAD') + '\n');
  const out = [];
  for (const spec of a.pos) {
    const h = resolveRev(R.repo, spec);
    if (!h) return fail(`fatal: argumento ambiguo '${spec}': revisión desconocida o ruta fuera del árbol de trabajo.`, 128);
    out.push(a.has('--short') ? short(h) : h);
  }
  return ok(out.map((l) => l + '\n').join(''));
}

// Los cuatro tipos de objeto: commit, tree, blob (y tag, que aquí no hace
// falta). Basta para ver por dentro cómo guarda Git una instantánea.
function cmdCatFile(R, args) {
  const a = parseArgs(args);
  const spec = a.pos[0];
  if (!spec) return fail('uso: git cat-file (-t | -p) <objeto>', 129);
  const { repo } = R;
  const h = resolveRev(repo, spec);
  let obj = null;
  if (h) obj = { type: 'commit', c: repo.commits[h] };
  else {
    const fileSpec = /^(.*?):(.+)$/.exec(spec);
    for (const c of Object.values(repo.commits)) {
      if (obj) break;
      if (treeHash(c.tree).startsWith(spec) && spec.length >= 4) obj = { type: 'tree', tree: c.tree };
      for (const content of Object.values(c.tree)) if (spec.length >= 4 && blobHash(content).startsWith(spec)) obj = { type: 'blob', content };
    }
    if (!obj && fileSpec) {
      const fh = resolveRev(repo, fileSpec[1] || 'HEAD');
      const content = fh && repo.commits[fh].tree[fileSpec[2]];
      if (content !== undefined) obj = { type: 'blob', content };
    }
  }
  if (!obj) return fail(`fatal: no es un nombre de objeto válido ${spec}`, 128);
  if (a.has('-t')) return ok(obj.type + '\n');
  if (obj.type === 'blob') return ok(obj.content);
  if (obj.type === 'tree') {
    // Un tree lista los ficheros y subcarpetas de un nivel.
    const entries = new Map();
    for (const p of Object.keys(obj.tree).sort()) {
      const [first, ...rest] = p.split('/');
      if (!rest.length) entries.set(first, `100644 blob ${blobHash(obj.tree[p])}\t${first}`);
      else if (!entries.has(first)) {
        const sub = Object.fromEntries(Object.entries(obj.tree).filter(([q]) => q.startsWith(first + '/')).map(([q, v]) => [q.slice(first.length + 1), v]));
        entries.set(first, `040000 tree ${treeHash(sub)}\t${first}`);
      }
    }
    return ok([...entries.values()].join('\n') + '\n');
  }
  const c = obj.c;
  const lines = [`tree ${treeHash(c.tree)}`, ...c.parents.map((p) => `parent ${p}`), `author ${c.author} <${c.email}> ${c.time} +0100`, `committer ${c.author} <${c.email}> ${c.time} +0100`, '', c.message];
  return ok(lines.join('\n') + '\n');
}

// ── Remotos ────────────────────────────────────────────────────────────

const serverOf = (sh, url) => gitState(sh).servers[url] ?? null;

// Copia todos los objetos y devuelve las ramas del servidor.
function download(repo, server) {
  for (const [h, c] of Object.entries(server.commits)) repo.commits[h] ??= c;
  return { ...server.heads };
}

function cmdClone(sh, ctx, args) {
  const a = parseArgs(args, ['-b', '--branch']);
  const [url, target] = a.pos;
  if (!url) return fail('fatal: Tienes que especificar un repositorio para clonar.\n\nuso: git clone <repositorio> [<directorio>]', 129);
  const server = serverOf(sh, url);
  const name = target ?? url.replace(/\/$/, '').split('/').pop().replace(/\.git$/, '');
  const dest = resolve(name, ctx.cwd, ctx.home);
  const existing = getNode(ctx.fs, dest);
  if (existing && (existing.type !== 'dir' || Object.keys(existing.children).length)) return fail(`fatal: la ruta de destino '${name}' ya existe y no es un directorio vacío.`, 128);
  if (!server) return fail(`Clonando en '${name}'...\nremote: Repository not found.\nfatal: repositorio '${url}' no encontrado`, 128);
  const parent = getNode(ctx.fs, dest.slice(0, dest.lastIndexOf('/')) || '/');
  if (!parent || parent.type !== 'dir') return fail(`fatal: no se pudo crear el directorio '${name}'`, 128);
  if (!existing) setNode(ctx.fs, dest, dir({}, '755', ctx.user));
  const node = dir({}, '755', ctx.user);
  const branch = a.val('-b', '--branch') ?? server.head;
  node.repo = emptyRepo(branch);
  setNode(ctx.fs, `${dest}/.git`, node);
  const R = { sh, ctx, root: dest, repo: node.repo, node };
  const repo = node.repo;
  repo.remotes.origin = url;
  repo.remoteRefs.origin = download(repo, server);
  const n = Object.keys(server.commits).length;
  const out = [`Clonando en '${name}'...`];
  if (repo.remoteRefs.origin[branch]) {
    repo.heads[branch] = repo.remoteRefs.origin[branch];
    repo.upstream[branch] = `origin/${branch}`;
    repo.reflog.unshift({ hash: repo.heads[branch], why: `clone: from ${url}` });
    switchTrees(R, {}, repo.commits[repo.heads[branch]].tree);
    out.push(`remote: Enumerando objetos: ${n * 3}, listo.`, `Recibiendo objetos: 100% (${n * 3}/${n * 3}), listo.`);
  } else out.push('warning: Pareces haber clonado un repositorio vacío.');
  syncGitDir(R);
  return ok((out.join('\n')) + '\n');
}

function cmdRemote(R, args) {
  const a = parseArgs(args);
  const { repo } = R;
  const [action, name, url] = a.pos;
  if (!action) {
    const names = Object.keys(repo.remotes);
    if (!a.has('-v')) return ok(names.map((n) => n + '\n').join(''));
    return ok(names.flatMap((n) => [`${n}\t${repo.remotes[n]} (fetch)`, `${n}\t${repo.remotes[n]} (push)`]).join('\n') + (names.length ? '\n' : ''));
  }
  if (action === 'add') {
    if (!name || !url) return fail('uso: git remote add <nombre> <url>', 129);
    if (repo.remotes[name]) return fail(`error: el remoto ${name} ya existe.`, 3);
    repo.remotes[name] = url;
    repo.remoteRefs[name] ??= {};
    return ok();
  }
  if (action === 'remove' || action === 'rm') {
    if (!repo.remotes[name]) return fail(`error: No existe el remoto '${name}'`, 2);
    delete repo.remotes[name];
    delete repo.remoteRefs[name];
    for (const [b, up] of Object.entries(repo.upstream)) if (up.startsWith(name + '/')) delete repo.upstream[b];
    return ok();
  }
  if (action === 'set-url') {
    if (!repo.remotes[name]) return fail(`error: No existe el remoto '${name}'`, 2);
    repo.remotes[name] = url;
    return ok();
  }
  if (action === 'show' || action === 'get-url') {
    if (!repo.remotes[name]) return fail(`error: No existe el remoto '${name}'`, 2);
    if (action === 'get-url') return ok(repo.remotes[name] + '\n');
    return ok(`* remoto ${name}\n  URL para obtener: ${repo.remotes[name]}\n  URL para publicar: ${repo.remotes[name]}\n  Rama HEAD: ${serverOf(R.sh, repo.remotes[name])?.head ?? '(desconocida)'}\n`);
  }
  return fail(`error: subcomando desconocido: ${action}`, 129);
}

function fetchFrom(R, remote) {
  const { repo } = R;
  const url = repo.remotes[remote];
  if (!url) return { error: `fatal: '${remote}' no parece ser un repositorio git\nfatal: No se pudo leer del repositorio remoto.\n\nPor favor, asegúrate de que tienes los permisos de acceso correctos\ny de que el repositorio existe.` };
  const server = serverOf(R.sh, url);
  if (!server) return { error: `fatal: repositorio '${url}' no encontrado` };
  const before = { ...(repo.remoteRefs[remote] ?? {}) };
  const now = download(repo, server);
  repo.remoteRefs[remote] = now;
  const lines = [];
  for (const [b, h] of Object.entries(now)) {
    if (!before[b]) lines.push(` * [nueva rama]      ${b.padEnd(10)} -> ${remote}/${b}`);
    else if (before[b] !== h) {
      const forced = !isAncestor(repo.commits, before[b], h);
      lines.push(`${forced ? ' + ' : '   '}${short(before[b])}${forced ? '...' : '..'}${short(h)}  ${b.padEnd(10)} -> ${remote}/${b}${forced ? '  (actualización forzada)' : ''}`);
    }
  }
  for (const b of Object.keys(before)) if (!now[b]) lines.push(` - [eliminada]       (nada)     -> ${remote}/${b}`);
  const head = now[server.head];
  if (head) repo.special.FETCH_HEAD = head;
  return { lines: lines.length ? [`Desde ${url}`, ...lines] : [] };
}

function cmdFetch(R, args) {
  const a = parseArgs(args);
  const remotes = a.has('--all') ? Object.keys(R.repo.remotes) : [a.pos[0] ?? 'origin'];
  const out = [];
  for (const r of remotes) {
    const f = fetchFrom(R, r);
    if (f.error) return fail(f.error, 128);
    out.push(...f.lines);
  }
  return ok((out.join('\n')) + '\n');
}

function cmdPull(R, args) {
  const a = parseArgs(args);
  const { repo } = R;
  if (repo.branch === null) return fail('No estás en ninguna rama.\nPor favor, especifica qué rama quieres fusionar.', 1);
  const remote = a.pos[0] ?? repo.upstream[repo.branch]?.split('/')[0];
  const branch = a.pos[1] ?? repo.upstream[repo.branch]?.split('/').slice(1).join('/');
  if (!remote || !branch)
    return fail(`No hay información de rastreo para la rama actual.\nPor favor, especifica qué rama quieres fusionar.\n\n    git pull <remoto> <rama>\n\nSi deseas configurar el rastreo de información para esta rama, puedes hacerlo con:\n\n    git branch --set-upstream-to=origin/<rama> ${repo.branch}\n`, 1);
  const f = fetchFrom(R, remote);
  if (f.error) return fail(f.error, 128);
  const fetchText = f.lines.join('\n');
  if (!repo.remoteRefs[remote]?.[branch]) return fail(`fatal: no se encontró la referencia remota ${branch}`, 1, '');
  const r = a.has('--rebase', '-r') ? cmdRebase(R, [`${remote}/${branch}`]) : cmdMerge(R, [`${remote}/${branch}`, ...(a.has('--ff-only') ? ['--ff-only'] : [])]);
  return { out: (fetchText ? fetchText + '\n' : '') + r.out, err: r.err, code: r.code };
}

function cmdPush(R, args) {
  const a = parseArgs(args);
  const { repo } = R;
  const force = a.has('-f', '--force', '--force-with-lease');
  let [remote, refspec] = a.pos;
  if (a.has('--tags')) {
    remote ??= 'origin';
    const url = repo.remotes[remote];
    const server = url && serverOf(R.sh, url);
    if (!server) return fail(`fatal: '${remote}' no parece ser un repositorio git`, 128);
    const lines = [];
    for (const [t, h] of Object.entries(repo.tags)) if (!server.tags[t]) {
      server.tags[t] = h;
      lines.push(` * [new tag]         ${t} -> ${t}`);
    }
    for (const h of ancestors(repo.commits, Object.values(repo.tags)[0])) server.commits[h] ??= repo.commits[h];
    return ok((lines.length ? `To ${url}\n${lines.join('\n')}` : 'Todo actualizado') + '\n');
  }
  if (!remote) {
    if (repo.branch === null) return fail('fatal: No estás en ninguna rama ahora mismo.', 128);
    const up = repo.upstream[repo.branch];
    if (!up) {
      if (!Object.keys(repo.remotes).length) return fail('fatal: No hay destino configurado para push.\nEspecifica la URL desde la línea de comandos o configura un repositorio remoto usando\n\n    git remote add <nombre> <url>\n\ny luego haz push usando el nombre del remoto\n\n    git push <nombre>\n', 128);
      return fail(`fatal: La rama actual ${repo.branch} no tiene una rama upstream.\nPara empujar la rama actual y configurar el remoto como upstream, usa\n\n    git push --set-upstream origin ${repo.branch}\n`, 128);
    }
    remote = up.split('/')[0];
    refspec = `${repo.branch}:${up.split('/').slice(1).join('/')}`;
  }
  const url = repo.remotes[remote];
  if (!url) return fail(`fatal: '${remote}' no parece ser un repositorio git\nfatal: No se pudo leer del repositorio remoto.`, 128);
  const server = serverOf(R.sh, url);
  if (!server) return fail(`fatal: repositorio '${url}' no encontrado`, 128);
  refspec ??= repo.branch;
  const [srcName, dstName = srcName] = refspec.split(':');
  if (srcName === '' && dstName) {
    if (!server.heads[dstName]) return fail(`error: no se puede borrar '${dstName}': la referencia remota no existe`);
    delete server.heads[dstName];
    delete repo.remoteRefs[remote]?.[dstName];
    return ok((`To ${url}\n - [deleted]         ${dstName}`) + '\n');
  }
  const src = resolveRev(repo, srcName === 'HEAD' ? 'HEAD' : srcName);
  if (!src) return fail(`error: src refspec ${srcName} no concuerda con ninguno\nerror: falló el push de algunas referencias a '${url}'`);
  const old = server.heads[dstName];
  const lines = [`To ${url}`];
  if (old === src) return ok(('Everything up-to-date') + '\n');
  if (old && !isAncestor(repo.commits, old, src) && !force) {
    const known = Boolean(repo.commits[old]);
    lines.push(` ! [rejected]        ${srcName} -> ${dstName} (${known ? 'non-fast-forward' : 'fetch first'})`);
    return fail(
      `${lines.join('\n')}\nerror: falló el push de algunas referencias a '${url}'\nayuda: Las actualizaciones fueron rechazadas porque el remoto contiene trabajo que\nayuda: no tienes en local. Normalmente lo causa otro repositorio que ha hecho push\nayuda: a la misma referencia. Quizás quieras integrar primero los cambios remotos\nayuda: (ej. 'git pull ...') antes de volver a hacer push.`,
      1,
    );
  }
  for (const h of ancestors(repo.commits, src)) server.commits[h] ??= repo.commits[h];
  server.heads[dstName] = src;
  repo.remoteRefs[remote] ??= {};
  repo.remoteRefs[remote][dstName] = src;
  if (!old) lines.push(` * [new branch]      ${srcName} -> ${dstName}`);
  else if (force && !isAncestor(repo.commits, old, src)) lines.push(` + ${short(old)}...${short(src)} ${srcName} -> ${dstName} (forced update)`);
  else lines.push(`   ${short(old)}..${short(src)}  ${srcName} -> ${dstName}`);
  if (a.has('-u', '--set-upstream') && repo.heads[srcName] !== undefined) {
    repo.upstream[srcName] = `${remote}/${dstName}`;
    lines.push(`rama '${srcName}' configurada para rastrear '${remote}/${dstName}'.`);
  }
  return ok((lines.join('\n')) + '\n');
}

// ── Para preparar escenarios (lecciones y pruebas) ─────────────────────

// Crea (o amplía) un repositorio remoto en sh.git.servers[url]. commits:
// [{ files: { ruta: contenido | null }, message, author, email, branch?, from? }]
// Cada commit va encima del último de su rama (from: rama de la que nace).
export function gitServer(sh, url, commits = [], head = 'main') {
  const g = gitState(sh);
  const server = (g.servers[url] ??= { commits: {}, heads: {}, tags: {}, head });
  for (const spec of commits) {
    const branch = spec.branch ?? head;
    const parent = server.heads[branch] ?? (spec.from ? server.heads[spec.from] : null);
    const tree = { ...(parent ? server.commits[parent].tree : {}) };
    for (const [p, v] of Object.entries(spec.files ?? {})) {
      if (v === null) delete tree[p];
      else tree[p] = v;
    }
    const c = newCommit({ parents: parent ? [parent] : [], tree, message: spec.message, author: spec.author ?? 'Lucía Gómez', email: spec.email ?? 'lucia.gomez@taiplay.es', time: tick(sh) });
    server.commits[c.hash] = c;
    server.heads[branch] = c.hash;
  }
  return server;
}

// El repositorio de una carpeta (para los validadores). Devuelve
// { root, repo } o null.
export function repoAt(sh, path) {
  const g = getNode(sh.hostCtx.fs, path === '/' ? '/.git' : `${path}/.git`);
  return g?.type === 'dir' && g.repo ? { root: path, repo: g.repo, node: g } : null;
}

// Estado de un repositorio visto desde fuera, para los validadores.
export function repoStatus(sh, path) {
  const found = repoAt(sh, path);
  if (!found) return null;
  const R = { sh, ctx: { ...sh.hostCtx, cwd: path }, ...found };
  return statusData(R);
}
