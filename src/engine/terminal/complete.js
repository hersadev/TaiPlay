// Autocompletado con Tab de la shell de Linux (shell.complete). Las otras
// consolas (IOS, PowerShell) traen el suyo; components/terminal/Terminal.jsx
// solo llama a complete() de la que le toque.
import { commands } from './commands.js';
import { getNode, resolve } from './vfs.js';

const COMMAND_NAMES = [...Object.keys(commands), 'docker', 'docker-compose', 'sudo', 'exit'].sort();
const DOCKER_SUBS = ['build', 'compose', 'exec', 'history', 'images', 'inspect', 'kill', 'logs', 'ps', 'pull', 'restart', 'rm', 'rmi', 'run', 'start', 'stop', 'tag', 'version'];
const COMPOSE_SUBS = ['build', 'config', 'down', 'exec', 'logs', 'ps', 'restart', 'start', 'stop', 'up', 'version'];

// Autocompletado con Tab: la primera palabra se completa con órdenes, la
// segunda de «docker» con subórdenes, y el resto con ficheros y carpetas.
export function completeLine(sh, line) {
  const m = line.match(/^(.*?)(\S*)$/);
  const before = m[1];
  const word = m[2];
  const words = before.trim().split(/\s+/).filter(Boolean);
  let candidates;
  if (words.length === 0 || (words.length === 1 && words[0] === 'sudo')) {
    candidates = COMMAND_NAMES.filter((c) => c.startsWith(word));
  } else if (words.length === 1 && words[0] === 'docker') {
    candidates = DOCKER_SUBS.filter((c) => c.startsWith(word));
  } else if ((words.length === 2 && words[0] === 'docker' && words[1] === 'compose') || (words.length === 1 && words[0] === 'docker-compose')) {
    candidates = COMPOSE_SUBS.filter((c) => c.startsWith(word));
  } else {
    const ctx = sh.ctx;
    const slash = word.lastIndexOf('/');
    const dirPart = slash >= 0 ? word.slice(0, slash + 1) : '';
    const prefix = word.slice(slash + 1);
    const dir = getNode(ctx.fs, resolve(dirPart || '.', ctx.cwd, ctx.home));
    if (dir?.type !== 'dir') return null;
    candidates = Object.entries(dir.children)
      .filter(([n]) => n.startsWith(prefix) && (prefix.startsWith('.') || !n.startsWith('.')))
      .map(([n, node]) => dirPart + n + (node.type === 'dir' ? '/' : ''));
  }
  if (candidates.length === 0) return null;
  if (candidates.length === 1) {
    const c = candidates[0];
    return { line: before + c + (c.endsWith('/') ? '' : ' ') };
  }
  // Prefijo común; si no avanza, se muestran las opciones.
  let common = candidates[0];
  for (const c of candidates) while (!c.startsWith(common)) common = common.slice(0, -1);
  return common.length > word.length ? { line: before + common } : { options: candidates };
}
