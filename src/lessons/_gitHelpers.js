// Validadores de las lecciones de Git. Miran el repositorio de verdad (el
// nodo .git del sistema de ficheros simulado) y, cuando lo que cuenta es
// haber usado una orden, el historial de la terminal (sh.log).

import { repoAt, repoStatus } from '../engine/terminal/git.js';
import { history, isAncestor } from '../engine/terminal/gitcore.js';
import { getNode } from '../engine/terminal/vfs.js';

export const repoOf = (sh, path) => repoAt(sh, path)?.repo ?? null;

// Se ejecutó `git <sub> …` (con éxito, salvo ok: false) y argv cumple pred.
export const gitRan = (sub, pred = () => true, { ok = true } = {}) => (sh) =>
  sh.log.some((e) => (!ok || e.code === 0) && e.cmds.some((a) => a[0] === 'git' && a[1] === sub && pred(a)));

// Alguna ejecución de `git <sub>` dejó en pantalla un texto que encaja.
export const gitSaid = (sub, re) => (sh) =>
  sh.log.some((e) => e.cmds.some((a) => a[0] === 'git' && a[1] === sub) && re.test(e.out + e.err));

export const branchTip = (repo, b) => repo?.heads[b] ?? null;

// El árbol (ficheros) de la punta de una rama.
export const treeOf = (repo, b) => {
  const h = branchTip(repo, b);
  return h ? repo.commits[h].tree : null;
};

// Commits alcanzables desde la rama, del más nuevo al más viejo.
export const commitsOf = (repo, b) => {
  const h = branchTip(repo, b);
  return h ? history(repo.commits, [h]).map((x) => repo.commits[x]) : [];
};

export const descends = (repo, ancestor, b) => Boolean(repo && ancestor && branchTip(repo, b) && isAncestor(repo.commits, ancestor, branchTip(repo, b)));

export const workFile = (sh, path) => {
  const n = getNode(sh.hostCtx.fs, path);
  return n?.type === 'file' ? n.content : null;
};

export const status = (sh, path) => repoStatus(sh, path);

// El hash del commit de una rama con ese mensaje (para preparar escenarios).
export const findCommit = (repo, re) => Object.values(repo?.commits ?? {}).find((c) => re.test(c.message)) ?? null;
