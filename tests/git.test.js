import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createShell } from '../src/engine/terminal/shell.js';
import { gitServer, repoAt } from '../src/engine/terminal/git.js';
import { mergeText, diffLines, resolveRev } from '../src/engine/terminal/gitcore.js';

const H = '/home/alumno';
const ME = ['git config --global user.name "Ana Ruiz"', 'git config --global user.email ana@taiplay.es'];

function shell(lines = [], setup = {}) {
  const sh = createShell({ commands: [...ME, ...lines], ...setup });
  return sh;
}
const run = (sh, line) => sh.run(line);
const repo = (sh, p = `${H}/w`) => repoAt(sh, p).repo;

test('fusión de tres vías: acepta cambios en líneas distintas y marca los choques', () => {
  const base = 'a\nb\nc\nd\n';
  assert.deepEqual(mergeText(base, 'A\nb\nc\nd\n', 'a\nb\nc\nD\n'), { text: 'A\nb\nc\nD\n', conflict: false });
  const m = mergeText(base, 'a\nX\nc\nd\n', 'a\nY\nc\nd\n', 'HEAD', 'rama');
  assert.equal(m.conflict, true);
  assert.equal(m.text, 'a\n<<<<<<< HEAD\nX\n=======\nY\n>>>>>>> rama\nc\nd\n');
  assert.equal(mergeText(base, 'a\nX\nc\nd\n', 'a\nX\nc\nd\n').conflict, false);
});

test('diff de líneas', () => {
  const ops = diffLines(['a', 'b', 'c'], ['a', 'c', 'd']);
  assert.deepEqual(ops.map((o) => o.op + o.line), [' a', '-b', ' c', '+d']);
});

test('sin identidad no deja confirmar; init, add, commit y status', () => {
  const sh = createShell({ commands: ['mkdir w', 'cd w', 'git init', 'echo hola > a.txt', 'git add a.txt'] });
  const r = run(sh, 'git commit -m "uno"');
  assert.equal(r.code, 128);
  assert.match(r.err, /dime quién eres/);
  for (const l of ME) run(sh, l);
  assert.equal(run(sh, 'git commit -m "uno"').code, 0);
  assert.match(run(sh, 'git status').out, /nada para hacer commit/);
  run(sh, 'echo adios >> a.txt');
  assert.match(run(sh, 'git status -s').out, /^ M a\.txt$/m);
  assert.match(run(sh, 'git diff').out, /^\+adios$/m);
  run(sh, 'git commit -am "dos"');
  assert.equal(Object.keys(repo(sh).commits).length, 2);
  assert.match(run(sh, 'git log --oneline').out, /^[0-9a-f]{7} \(HEAD -> main\) dos\n[0-9a-f]{7} uno\n$/);
});

test('fuera de un repositorio, Git lo dice', () => {
  const sh = shell();
  const r = run(sh, 'git status');
  assert.equal(r.code, 128);
  assert.match(r.err, /no es un repositorio git/);
});

test('borrar .git deja de ser un repositorio', () => {
  const sh = shell(['git init w', 'cd w']);
  run(sh, 'rm -rf .git');
  assert.equal(run(sh, 'git status').code, 128);
});

test('.gitignore oculta los ficheros y git add no los coge', () => {
  const sh = shell(['git init w', 'cd w', 'echo x > debug.log', 'echo y > a.txt', 'echo "*.log" > .gitignore']);
  assert.doesNotMatch(run(sh, 'git status').out, /debug\.log/);
  run(sh, 'git add .');
  assert.equal(repo(sh).index['debug.log'], undefined);
  assert.equal(run(sh, 'git add debug.log').code, 1);
});

test('ramas: avance rápido, commit de fusión, grafo y borrar rama fusionada', () => {
  const sh = shell(['git init w', 'cd w', 'echo a > a.txt', 'git add .', 'git commit -m base', 'git switch -c f', 'echo b > b.txt', 'git add .', 'git commit -m "en f"', 'git switch main']);
  assert.equal(run(sh, 'ls').out.includes('b.txt'), false);
  assert.match(run(sh, 'git merge f').out, /Fast-forward/);
  run(sh, 'git switch -c g HEAD~1');
  run(sh, 'echo c > c.txt');
  run(sh, 'git add .');
  run(sh, 'git commit -m "en g"');
  run(sh, 'git switch main');
  assert.match(run(sh, 'git merge g').out, /estrategia 'ort'/);
  const r = repo(sh);
  assert.equal(r.commits[r.heads.main].parents.length, 2);
  const g = run(sh, 'git log --oneline --graph').out;
  assert.match(g, /^\* [0-9a-f]{7} \(HEAD -> main\) Merge branch 'g'\n\|\\\n/);
  assert.equal(run(sh, 'git branch -d f').code, 0);
});

test('git branch -d se niega a borrar una rama sin fusionar', () => {
  const sh = shell(['git init w', 'cd w', 'echo a > a.txt', 'git add .', 'git commit -m base', 'git switch -c f', 'echo b > a.txt', 'git commit -am cambio', 'git switch main']);
  const r = run(sh, 'git branch -d f');
  assert.equal(r.code, 1);
  assert.match(r.err, /no ha sido fusionada/);
  assert.equal(run(sh, 'git branch -D f').code, 0);
});

test('cambiar de rama no pisa cambios locales', () => {
  const sh = shell(['git init w', 'cd w', 'echo a > a.txt', 'git add .', 'git commit -m base', 'git switch -c f', 'echo b > a.txt', 'git commit -am cambio', 'git switch main', 'echo local > a.txt']);
  const r = run(sh, 'git switch f');
  assert.equal(r.code, 1);
  assert.match(r.err, /serían sobrescritos/);
});

test('conflicto: marcadores, status, commit bloqueado, --theirs y fin de la fusión', () => {
  const sh = shell([
    'git init w', 'cd w', 'echo uno > a.txt', 'echo dos >> a.txt', 'git add .', 'git commit -m base',
    'git switch -c f', 'echo uno > a.txt', 'echo DOS-f >> a.txt', 'git commit -am f',
    'git switch main', 'echo uno > a.txt', 'echo DOS-main >> a.txt', 'git commit -am main',
  ]);
  const m = run(sh, 'git merge f');
  assert.equal(m.code, 1);
  assert.match(m.err, /CONFLICTO \(contenido\)/);
  assert.match(run(sh, 'cat a.txt').out, /<<<<<<< HEAD\nDOS-main\n=======\nDOS-f\n>>>>>>> f/);
  assert.match(run(sh, 'git status').out, /ambos modificados:\s+a\.txt/);
  assert.equal(run(sh, 'git commit -m x').code, 128);
  run(sh, 'git checkout --theirs a.txt');
  run(sh, 'git add a.txt');
  assert.equal(run(sh, 'git commit').code, 0);
  const r = repo(sh);
  assert.equal(r.commits[r.heads.main].message, "Merge branch 'f'");
  assert.equal(r.commits[r.heads.main].tree['a.txt'], 'uno\nDOS-f\n');
});

test('merge --abort deja todo como estaba', () => {
  const sh = shell([
    'git init w', 'cd w', 'echo uno > a.txt', 'git add .', 'git commit -m base',
    'git switch -c f', 'echo f > a.txt', 'git commit -am f', 'git switch main', 'echo m > a.txt', 'git commit -am m', 'git merge f',
  ]);
  run(sh, 'git merge --abort');
  assert.equal(run(sh, 'cat a.txt').out, 'm\n');
  assert.match(run(sh, 'git status').out, /árbol de trabajo está limpio/);
});

test('rebase deja la historia lineal y con hashes nuevos', () => {
  const sh = shell([
    'git init w', 'cd w', 'echo a > a.txt', 'git add .', 'git commit -m base',
    'git switch -c f', 'echo b > b.txt', 'git add .', 'git commit -m "f1"',
    'git switch main', 'echo c > c.txt', 'git add .', 'git commit -m "m1"', 'git switch f',
  ]);
  const before = repo(sh).heads.f;
  assert.match(run(sh, 'git rebase main').out, /Rebase aplicado satisfactoriamente/);
  const r = repo(sh);
  assert.notEqual(r.heads.f, before);
  assert.equal(r.commits[r.heads.f].parents[0], r.heads.main);
  assert.deepEqual(Object.keys(r.commits[r.heads.f].tree).sort(), ['a.txt', 'b.txt', 'c.txt']);
});

test('rebase con conflicto: --continue tras resolverlo', () => {
  const sh = shell([
    'git init w', 'cd w', 'echo a > a.txt', 'git add .', 'git commit -m base',
    'git switch -c f', 'echo f > a.txt', 'git commit -am f1',
    'git switch main', 'echo m > a.txt', 'git commit -am m1', 'git switch f',
  ]);
  assert.equal(run(sh, 'git rebase main').code, 1);
  assert.match(run(sh, 'git status').out, /rebase de la rama 'f'/);
  assert.equal(run(sh, 'git rebase --continue').code, 1);
  run(sh, 'echo fm > a.txt');
  run(sh, 'git add a.txt');
  assert.equal(run(sh, 'git rebase --continue').code, 0);
  const r = repo(sh);
  assert.equal(r.branch, 'f');
  assert.equal(r.commits[r.heads.f].tree['a.txt'], 'fm\n');
  assert.equal(r.commits[r.heads.f].message, 'f1');
});

test('cherry-pick trae un solo commit; revert lo deshace con otro commit', () => {
  const sh = shell([
    'git init w', 'cd w', 'echo a > a.txt', 'git add .', 'git commit -m base',
    'git switch -c x', 'echo 1 > uno.txt', 'git add .', 'git commit -m "uno"', 'echo 2 > dos.txt', 'git add .', 'git commit -m "dos"', 'git switch main',
  ]);
  assert.equal(run(sh, 'git cherry-pick x').code, 0);
  let r = repo(sh);
  assert.deepEqual(Object.keys(r.commits[r.heads.main].tree).sort(), ['a.txt', 'dos.txt']);
  assert.equal(r.commits[r.heads.main].message, 'dos');
  run(sh, 'git revert HEAD');
  r = repo(sh);
  assert.match(r.commits[r.heads.main].message, /^Revert "dos"/);
  assert.equal(r.commits[r.heads.main].tree['dos.txt'], undefined);
});

test('reset --soft, --mixed y --hard; el reflog permite volver', () => {
  const sh = shell(['git init w', 'cd w', 'echo a > a.txt', 'git add .', 'git commit -m uno', 'echo b > a.txt', 'git commit -am dos']);
  run(sh, 'git reset --soft HEAD~1');
  assert.match(run(sh, 'git status -s').out, /^M {2}a\.txt$/m);
  run(sh, 'git reset HEAD@{1}');
  run(sh, 'git reset HEAD~1');
  assert.match(run(sh, 'git status -s').out, /^ M a\.txt$/m);
  run(sh, 'git reset --hard');
  assert.equal(run(sh, 'cat a.txt').out, 'a\n');
  assert.match(run(sh, 'git reflog').out, /HEAD@\{\d+\}: commit: dos/);
  const dos = resolveRev(repo(sh), 'HEAD@{2}');
  assert.equal(repo(sh).commits[dos].message, 'dos');
});

test('stash guarda y recupera el trabajo a medias', () => {
  const sh = shell(['git init w', 'cd w', 'echo a > a.txt', 'git add .', 'git commit -m uno', 'echo wip >> a.txt']);
  assert.match(run(sh, 'git stash').out, /guardados WIP on main/);
  assert.equal(run(sh, 'cat a.txt').out, 'a\n');
  assert.match(run(sh, 'git stash list').out, /^stash@\{0\}/);
  run(sh, 'git stash pop');
  assert.equal(run(sh, 'cat a.txt').out, 'a\nwip\n');
  assert.equal(repo(sh).stash.length, 0);
});

test('remoto: clone, push rechazado, fetch, pull y push -u', () => {
  const URL = 'https://git.taiplay.es/p.git';
  const sh = createShell({
    prepare: (s) => gitServer(s, URL, [{ files: { 'a.txt': 'a\n' }, message: 'inicio' }]),
    commands: [...ME, `git clone ${URL}`, 'cd p'],
    setup: (s) => gitServer(s, URL, [{ files: { 'b.txt': 'b\n' }, message: 'de Lucía' }]),
  });
  const r = repo(sh, `${H}/p`);
  assert.equal(r.upstream.main, 'origin/main');
  assert.match(run(sh, 'git status').out, /actualizada con 'origin\/main'/);
  run(sh, 'echo c > c.txt');
  run(sh, 'git add .');
  run(sh, 'git commit -m mío');
  const rejected = run(sh, 'git push');
  assert.equal(rejected.code, 1);
  assert.match(rejected.err, /\[rejected\]/);
  assert.match(run(sh, 'git fetch').out, /-> origin\/main/);
  assert.match(run(sh, 'git status').out, /han divergido/);
  assert.equal(run(sh, 'git pull').code, 0);
  assert.equal(run(sh, 'git push').code, 0);
  const server = sh.git.servers[URL];
  assert.equal(server.heads.main, r.heads.main);
  run(sh, 'git switch -c nueva');
  assert.equal(run(sh, 'git push').code, 128);
  assert.match(run(sh, 'git push -u origin nueva').out, /\[new branch\]/);
  assert.equal(r.upstream.nueva, 'origin/nueva');
});

test('la carpeta .git refleja HEAD, las ramas y FETCH_HEAD', () => {
  const sh = shell(['git init w', 'cd w', 'echo a > a.txt', 'git add .', 'git commit -m uno', 'git branch otra']);
  assert.equal(run(sh, 'cat .git/HEAD').out, 'ref: refs/heads/main\n');
  assert.equal(run(sh, 'cat .git/refs/heads/otra').out, repo(sh).heads.otra + '\n');
  assert.match(run(sh, 'git cat-file -p HEAD').out, /^tree [0-9a-f]{40}\nauthor Ana Ruiz/);
  assert.equal(run(sh, 'git cat-file -t HEAD').out, 'commit\n');
});

test('una errata con sugerencia', () => {
  const sh = shell(['git init w', 'cd w']);
  const r = run(sh, 'git banana-pick abc');
  assert.match(r.err, /no es un comando de git/);
});
