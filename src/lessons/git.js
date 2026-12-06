// Ruta «Git y control de versiones» (B3T09). Lecciones de terminal sobre
// el Git simulado (engine/terminal/git.js): el alumno trabaja con un
// repositorio de verdad y los objetivos miran el repositorio, no lo que ha
// escrito. Del primer commit al trabajo en equipo con un remoto, y al
// final, qué hay dentro de .git (el modelo de datos que cae en el examen).

import { ranCmd } from './_helpers.js';
import { repoOf, gitRan, gitSaid, branchTip, treeOf, commitsOf, descends, workFile, status, findCommit } from './_gitHelpers.js';
import { gitServer } from '../engine/terminal/git.js';
import { isAncestor } from '../engine/terminal/gitcore.js';

const H = '/home/alumno';
const W = `${H}/becas-web`;
const ME = ['git config --global user.name "Alumno TAI"', 'git config --global user.email alumno@taiplay.es'];

const INDEX = '<!DOCTYPE html>\n<html lang="es">\n<head>\n  <title>Becas</title>\n  <link rel="stylesheet" href="estilo.css">\n</head>\n<body>\n  <h1>Becas de estudio</h1>\n</body>\n</html>\n';
const CSS = 'body { font-family: sans-serif; }\nh1 { color: navy; }\n';

// Repositorio de partida de casi todas las lecciones: becas-web con un
// commit en main, hecho por «Alumno TAI».
const baseRepo = (extra = []) => [...ME, 'git init', 'git add .', 'git commit -m "Primera versión de la web de becas"', ...extra];

export const git = [
  {
    id: 'git-primeros-pasos',
    type: 'terminal',
    title: 'Tu primer repositorio: init, add y commit',
    summary: 'Qué es el control de versiones, las tres zonas de Git y tu primer commit.',
    exam: ['tai2019-P56', 'tai2025X-P55', 'tai2025X-P56', 'tai2019-S1-20'],
    body: `Un **sistema de control de versiones** guarda la historia de un proyecto: quién cambió qué, cuándo y por qué, y permite volver atrás o trabajar varias personas a la vez sin pisarse. **Git** es el más usado; lo creó Linus Torvalds en 2005 para el núcleo de Linux.

Git es **distribuido**: cada copia del proyecto (cada *repositorio*) tiene la historia entera, y puedes trabajar sin conexión. En los **centralizados**, como **Subversion (SVN)** o CVS, la historia vive solo en el servidor.

Un fichero pasa por **tres zonas**:
1. El **directorio de trabajo**: los ficheros que ves y editas.
2. El **área de preparación** (*staging area* o **índice**): lo que irá en el próximo commit. Un cambio **«staged»** es uno que ya has marcado con \`git add\` para el siguiente commit.
3. El **repositorio**: la historia. Un **commit** es una **instantánea** (*snapshot*) del proyecto entero, con autor, fecha y un mensaje.

Las órdenes:
- \`git config --global user.name "Tu Nombre"\` y \`git config --global user.email tu@correo.es\`: Git firma cada commit con esto. Sin ellos no te deja confirmar.
- \`git init\`: convierte la carpeta actual en un repositorio (crea la carpeta oculta \`.git\`).
- \`git status\`: qué ha cambiado y en qué zona está cada cosa. **Úsalo todo el rato.**
- \`git add fichero\` (o \`git add .\` para todo): prepara.
- \`git commit -m "mensaje"\`: confirma lo preparado.
- \`git log\`: la lista de commits, del más nuevo al más viejo.

Estás en la carpeta \`becas-web\`, con la web de las becas. Ponla bajo control de versiones.`,
    setup: {
      files: { [`${W}/index.html`]: INDEX, [`${W}/estilo.css`]: CSS },
      cwd: W,
    },
    objectives: [
      { label: 'Configura tu nombre y tu correo con git config --global', check: (sh) => Boolean(sh.git?.config['user.name'] && sh.git?.config['user.email']) },
      { label: 'Convierte la carpeta becas-web en un repositorio (git init)', check: (sh) => Boolean(repoOf(sh, W)) },
      { label: 'Mira el estado del repositorio con git status', check: gitRan('status') },
      { label: 'Prepara index.html y estilo.css (git add)', check: (sh) => { const r = repoOf(sh, W); return Boolean(r && (r.index['index.html'] !== undefined && r.index['estilo.css'] !== undefined)); } },
      { label: 'Haz el primer commit con un mensaje (git commit -m)', check: (sh) => { const t = treeOf(repoOf(sh, W), 'main'); return Boolean(t?.['index.html'] && t['estilo.css']); } },
      { label: 'Consulta la historia con git log', check: gitRan('log') },
    ],
    hints: [
      'git config --global user.name "Tu Nombre" y después git config --global user.email tu@correo.es',
      'git init (estando dentro de becas-web)',
      'git status: verás los dos ficheros como «sin seguimiento».',
      'git add . (el punto es «todo lo de esta carpeta»)',
      'git commit -m "Primera versión de la web"',
      'git log (o git log --oneline, una línea por commit)',
    ],
    curiosity: 'Linus Torvalds escribió la primera versión de Git en unos diez días de abril de 2005, cuando la herramienta que usaba el núcleo de Linux (BitKeeper) dejó de ser gratuita para ellos.',
  },
  {
    id: 'git-cambios',
    type: 'terminal',
    title: 'Ver y deshacer cambios: diff, restore y .gitignore',
    summary: 'Qué ha cambiado línea a línea, cómo descartar un cambio y cómo hacer que Git ignore ficheros.',
    body: `Ya tienes un commit. Desde entonces alguien ha tocado la web: \`git status\` te dice **qué ficheros** han cambiado y \`git diff\` te enseña **qué líneas**: las que empiezan por \`-\` se han quitado y las que empiezan por \`+\` se han añadido.

Para entender estas órdenes hay que tener presentes los **tres estados** de un cambio en Git, que el examen pregunta por su nombre en inglés:
- **modificado** (*modified*): has cambiado el fichero, pero Git aún no lo tiene apuntado para nada;
- **preparado** (*staged*): lo has marcado con \`git add\` para que entre en el **próximo commit**. Vive en el **índice** o área de preparación;
- **confirmado** (*committed*): ya está guardado en el repositorio local como parte de un commit.

La trampa: *staged* no significa que el cambio esté subido al remoto ni que tenga conflictos; solo que está apuntado para el siguiente commit.

- \`git diff\`: lo que has cambiado y **aún no** has preparado (directorio de trabajo frente al índice).
- \`git diff --staged\`: lo que **ya** has preparado y entrará en el próximo commit.
- \`git restore fichero\`: **descarta** los cambios de un fichero y lo deja como en el último commit. Cuidado: lo descartado no se recupera.
- \`git restore --staged fichero\`: lo saca del área de preparación sin perder tus cambios (lo contrario de \`git add\`).
- \`git show\`: el último commit con sus cambios.

**.gitignore**: hay ficheros que nunca deben ir al repositorio: registros (\`*.log\`), dependencias descargadas (\`node_modules/\`), contraseñas… Se escriben sus patrones en un fichero \`.gitignore\` en la raíz, uno por línea, y Git deja de mostrarlos. El propio \`.gitignore\` sí se confirma, para que valga para todo el equipo.

Aquí: \`estilo.css\` se ha estropeado y hay que descartarlo, \`index.html\` tiene un cambio bueno y \`debug.log\` no debe subirse nunca.`,
    setup: {
      files: { [`${W}/index.html`]: INDEX, [`${W}/estilo.css`]: CSS },
      commands: [
        ...baseRepo(),
        'echo "<p>Plazo de solicitud: hasta el 30 de junio</p>" >> index.html',
        'echo "h1 { color: rojo-chillon; font-size: 900px; }" > estilo.css',
        'echo "ERROR 09:58 no se pudo conectar con db01" > debug.log',
      ],
      cwd: W,
    },
    objectives: [
      { label: 'Mira línea a línea qué ha cambiado con git diff', check: gitSaid('diff', /^\+.*Plazo/m) },
      { label: 'Descarta el destrozo de estilo.css (git restore)', check: (sh) => workFile(sh, `${W}/estilo.css`) === CSS },
      { label: 'Crea un .gitignore para que Git no vea los .log', check: (sh) => { const s = status(sh, W); return Boolean(s && workFile(sh, `${W}/debug.log`) !== null && workFile(sh, `${W}/.gitignore`) !== null && !s.untracked.includes('debug.log')); } },
      { label: 'Confirma index.html y el .gitignore en un commit (sin debug.log)', check: (sh) => { const t = treeOf(repoOf(sh, W), 'main'); return Boolean(t?.['.gitignore'] !== undefined && t['index.html']?.includes('Plazo') && t['debug.log'] === undefined); } },
      { label: 'Revisa el commit que acabas de hacer con git show', check: gitSaid('show', /\+\+\+ b\/\.gitignore/) },
    ],
    hints: [
      'git diff',
      'git restore estilo.css (y cat estilo.css para comprobarlo)',
      'echo "*.log" > .gitignore y luego git status: debug.log ya no sale.',
      'git add index.html .gitignore y git commit -m "Añade el plazo e ignora los logs"',
      'git show',
    ],
    exam: ['tai2025X-P55'],
    curiosity: 'GitHub mantiene una colección pública de .gitignore para casi cualquier lenguaje y herramienta (github.com/github/gitignore). Es lo primero que se copia al empezar un proyecto.',
  },
  {
    id: 'git-ramas',
    type: 'terminal',
    title: 'Ramas: branch, switch y merge',
    summary: 'Trabajar en paralelo sin romper main, y juntar el trabajo con merge (avance rápido y commit de fusión).',
    body: `Una **rama** es una línea de desarrollo independiente. En Git es solo una **etiqueta móvil** que apunta a un commit: crear una es instantáneo. La rama principal suele llamarse **main** (antes, *master*). **HEAD** indica en qué rama estás.

Lo normal es no trabajar directamente en main: cada funcionalidad o corrección va en su rama y, cuando está lista, se **fusiona**.

- \`git branch\`: lista las ramas (la actual con \`*\`). \`git branch nombre\` crea una.
- \`git switch nombre\`: cambia de rama (y cambia los ficheros que ves). \`git switch -c nombre\` la crea y se cambia. La orden antigua, \`git checkout -b nombre\`, hace lo mismo.
- \`git merge otra\`: trae a la rama actual el trabajo de \`otra\`.
- \`git branch -d nombre\`: borra una rama **ya fusionada** (con \`-D\` la borra aunque no lo esté).
- \`git log\`: **lista los commits anteriores**, del más reciente al más antiguo, con su autor, fecha y mensaje. Con \`--oneline --graph --all\` dibuja la historia de todas las ramas, una línea por commit.

Hay dos tipos de fusión:
- **Avance rápido** (*fast-forward*): si main no se ha movido desde que creaste la rama, Git solo adelanta la etiqueta main. No hay commit nuevo.
- **De tres vías**: si las dos ramas tienen commits nuevos, Git combina los cambios de ambas desde su **ancestro común** y crea un **commit de fusión** con dos padres.

En un equipo, la fusión no suele hacerse a mano en main: en plataformas como GitHub o GitLab se abre una **pull request** (en GitLab, *merge request*), que es una **propuesta para fusionar** los cambios de una rama en otra, para que alguien los revise antes de aceptarla. No es una orden de Git ni tiene que ver con \`git pull\`; lo verás con más detalle en la lección del trabajo en equipo.

En el repositorio hay ya una rama \`accesibilidad\` de una compañera. Tú vas a hacer el formulario en tu propia rama.`,
    setup: {
      files: { [`${W}/index.html`]: INDEX, [`${W}/estilo.css`]: CSS },
      commands: baseRepo([
        'git switch -c accesibilidad',
        'echo "a:focus { outline: 3px solid orange; }" >> estilo.css',
        'git commit -am "Marca el foco del teclado"',
        'git switch main',
      ]),
      cwd: W,
    },
    objectives: [
      { label: 'Crea la rama formulario y cámbiate a ella', check: (sh) => Boolean(repoOf(sh, W)?.reflog.some((e) => / to formulario$/.test(e.why))) },
      { label: 'En la rama formulario, confirma un fichero nuevo formulario.html', check: (sh) => Object.values(repoOf(sh, W)?.commits ?? {}).some((c) => c.tree['formulario.html'] !== undefined) },
      { label: 'Vuelve a main y fusiona formulario (avance rápido)', check: (sh) => treeOf(repoOf(sh, W), 'main')?.['formulario.html'] !== undefined },
      { label: 'Fusiona también la rama accesibilidad (commit de fusión)', check: (sh) => { const r = repoOf(sh, W); return commitsOf(r, 'main').some((c) => c.parents.length === 2) && descends(r, findCommit(r, /^Marca el foco/)?.hash, 'main'); } },
      { label: 'Dibuja la historia con git log --oneline --graph --all', check: gitRan('log', (a) => a.includes('--graph')) },
      { label: 'Borra la rama formulario, que ya está fusionada', check: (sh) => { const r = repoOf(sh, W); return Boolean(r && r.heads.formulario === undefined && treeOf(r, 'main')?.['formulario.html'] !== undefined); } },
    ],
    hints: [
      'git switch -c formulario',
      'echo "<form></form>" > formulario.html, git add formulario.html y git commit -m "Añade el formulario"',
      'git switch main (verás con ls que formulario.html desaparece: no está en main) y git merge formulario',
      'git merge accesibilidad',
      'git log --oneline --graph --all',
      'git branch -d formulario',
    ],
    exam: ['tai2019-S1-20', 'tai2025A-P57'],
    curiosity: 'En 2020 GitHub, GitLab y el propio Git empezaron a usar «main» como nombre por defecto de la rama principal en lugar de «master». Para Git es un nombre como cualquier otro.',
  },
  {
    id: 'git-conflictos',
    type: 'terminal',
    title: 'Resolver un conflicto de fusión',
    summary: 'Qué pasa cuando dos ramas cambian la misma línea, cómo leer los marcadores y cómo terminar la fusión.',
    body: `Git fusiona solo lo que puede: si dos ramas cambian **líneas distintas**, junta los dos cambios sin preguntar. Pero si las dos cambian **la misma línea** de forma distinta, no sabe cuál quieres: hay un **conflicto**. La fusión se para y el fichero queda así:

\`\`\`
<<<<<<< HEAD
lo que hay en tu rama (la actual)
=======
lo que viene de la otra rama
>>>>>>> otra-rama
\`\`\`

Para resolverlo:
1. \`git status\` te dice qué ficheros están en conflicto («ambos modificados»).
2. **Edita** el fichero hasta dejarlo como debe quedar, **sin los marcadores**. Puedes quedarte con una versión, con la otra, o mezclar. (También existen \`git checkout --ours fichero\` y \`--theirs\` para quedarte entera con una de las dos.)
3. \`git add fichero\` para marcarlo como resuelto.
4. \`git commit\` para terminar la fusión (el mensaje ya lo propone Git).

Si te lías, \`git merge --abort\` lo deja todo como antes de fusionar.

En el simulador no hay editor de texto: reescribe el fichero con \`echo "…" > fichero\` y \`echo "…" >> fichero\`.

**La situación**: en main alguien cambió el plazo al 20 de junio y el correo de contacto. En la rama \`plazos\`, Lucía puso el plazo correcto según la convocatoria: **30 de junio**. El resultado debe tener el plazo del 30 de junio **y** el correo nuevo de main.`,
    setup: {
      files: {
        [`${W}/index.html`]: '<h1>Becas de estudio</h1>\n<p>Plazo: hasta el 15 de junio</p>\n<p>Requisitos: estar matriculado este curso</p>\n<p>Contacto: becas@taiplay.es</p>\n',
      },
      commands: baseRepo([
        'git switch -c plazos',
        'echo "<h1>Becas de estudio</h1>" > index.html',
        'echo "<p>Plazo: hasta el 30 de junio</p>" >> index.html',
        'echo "<p>Requisitos: estar matriculado este curso</p>" >> index.html',
        'echo "<p>Contacto: becas@taiplay.es</p>" >> index.html',
        'git commit -am "Corrige el plazo según la convocatoria"',
        'git switch main',
        'echo "<h1>Becas de estudio</h1>" > index.html',
        'echo "<p>Plazo: hasta el 20 de junio</p>" >> index.html',
        'echo "<p>Requisitos: estar matriculado este curso</p>" >> index.html',
        'echo "<p>Contacto: ayudas@taiplay.es</p>" >> index.html',
        'git commit -am "Cambia el correo y amplía el plazo"',
      ]),
      cwd: W,
    },
    objectives: [
      { label: 'Fusiona la rama plazos en main y lee el conflicto', check: gitSaid('merge', /CONFLICTO/) },
      { label: 'Mira con git status qué fichero está en conflicto', check: gitSaid('status', /Rutas no fusionadas/) },
      { label: 'Deja index.html con el plazo del 30 de junio, el correo nuevo y sin marcadores', check: (sh) => { const t = workFile(sh, `${W}/index.html`) ?? ''; return t.includes('30 de junio') && t.includes('ayudas@') && !/^(<{7}|={7}|>{7})/m.test(t); } },
      { label: 'Márcalo como resuelto y termina la fusión con un commit', check: (sh) => { const r = repoOf(sh, W); const h = branchTip(r, 'main'); const c = h && r.commits[h]; return Boolean(c && c.parents.length === 2 && c.tree['index.html'].includes('30 de junio') && c.tree['index.html'].includes('ayudas@') && !/^(<{7}|={7}|>{7})/m.test(c.tree['index.html'])); } },
    ],
    hints: [
      'git merge plazos',
      'git status, y cat index.html para ver los marcadores',
      'echo "<h1>Becas de estudio</h1>" > index.html y después, con >>, las otras tres líneas: el plazo del 30 de junio, los requisitos y el contacto ayudas@taiplay.es',
      'git add index.html y git commit',
    ],
    curiosity: 'Los marcadores <<<<<<< y >>>>>>> tienen siete caracteres a propósito: es raro que una línea normal de código empiece así, y los editores los reconocen para ofrecer botones de «aceptar el actual / el entrante».',
  },
  {
    id: 'git-rebase',
    type: 'terminal',
    title: 'Rebase y cherry-pick',
    summary: 'Reescribir una rama encima de otra para tener una historia lineal, y traer un único commit de otra rama.',
    exam: ['tai2025X-S1-18'],
    body: `**Rebase** es la alternativa a merge para integrar cambios. En vez de crear un commit de fusión, \`git rebase main\` (estando en tu rama) **coge tus commits y los vuelve a aplicar uno a uno encima de la punta de main**, como si hubieras empezado a trabajar hoy. El resultado es una historia **lineal**, sin bifurcaciones, y después main puede integrarla con un simple avance rápido.

Ojo: los commits «rebasados» son **commits nuevos** (con otro hash), aunque tengan el mismo contenido y el mismo mensaje. Por eso la regla de oro es **no hacer rebase de commits que ya has publicado** y que otros pueden estar usando.

| | merge | rebase |
|---|---|---|
| Historia | Conserva cómo pasó, con bifurcaciones | Lineal, más fácil de leer |
| Commits | Añade un commit de fusión | Reescribe los tuyos (hashes nuevos) |
| Seguro en ramas compartidas | Sí | No |

**Cherry-pick**: \`git cherry-pick <commit>\` coge **un único commit** de cualquier rama y aplica sus cambios en la rama actual como un commit nuevo. Sirve para llevar una corrección urgente a producción sin traerte el resto de la rama, o, como en el examen, para incorporar un commit sospechoso a una rama aparte e investigarlo.

Para referirte a un commit puedes usar su hash abreviado (\`git log --oneline otra-rama\` te los da) o una ruta relativa: \`rama~1\` es el commit anterior a la punta de \`rama\`, y \`HEAD~2\`, dos antes del actual.

En el repositorio: tu rama \`buscador\` se quedó atrás respecto a main, y en la rama \`experimentos\` hay un commit que corrige un error de cálculo que se necesita ya en main (el resto de esa rama no debe entrar).`,
    setup: {
      files: {
        [`${W}/index.html`]: INDEX,
        [`${W}/cuantia.js`]: 'function cuantia(renta) {\n  return renta < 20000 ? 1500 : 500;\n}\n',
      },
      commands: baseRepo([
        'git switch -c buscador',
        'echo "function buscar(texto) { return becas.filter((b) => b.nombre.includes(texto)); }" > buscador.js',
        'git add buscador.js',
        'git commit -m "Añade el buscador de becas"',
        'echo "function porProvincia(p) { return becas.filter((b) => b.provincia === p); }" >> buscador.js',
        'git commit -am "Filtra las becas por provincia"',
        'git switch main',
        'git switch -c experimentos',
        'echo "body { background: black; color: white; }" > oscuro.css',
        'git add oscuro.css',
        'git commit -m "Prueba un diseño oscuro"',
        'echo "function cuantia(renta) {" > cuantia.js',
        'echo "  return renta <= 20000 ? 1500 : 500;" >> cuantia.js',
        'echo "}" >> cuantia.js',
        'git commit -am "Corrige el umbral de renta de la cuantía"',
        'echo "body { background: purple; }" > oscuro.css',
        'git commit -am "Otra prueba de colores"',
        'git switch main',
        'echo "<footer>Ministerio de Educación</footer>" >> index.html',
        'git commit -am "Añade el pie de página"',
      ]),
      cwd: W,
    },
    objectives: [
      { label: 'Haz rebase de la rama buscador sobre main', check: (sh) => { const r = repoOf(sh, W); const pie = findCommit(r, /^Añade el pie/)?.hash; return Boolean(r?.reflog.some((e) => e.why === 'rebase (finish): returning to refs/heads/buscador') && descends(r, pie, 'buscador')); } },
      { label: 'Comprueba con git log --oneline --graph --all que la historia es lineal', check: (sh) => { const r = repoOf(sh, W); return Boolean(r?.reflog.some((e) => e.why.startsWith('rebase (finish)'))) && sh.log.some((e) => e.cmds.some((a) => a[0] === 'git' && a[1] === 'log' && a.includes('--graph')) && /buscador/.test(e.out) && e.out.indexOf('Filtra') < e.out.indexOf('pie')); } },
      { label: 'Integra buscador en main con un avance rápido (sin commit de fusión)', check: (sh) => { const r = repoOf(sh, W); return Boolean(r && treeOf(r, 'main')?.['buscador.js'] && !commitsOf(r, 'main').some((c) => c.parents.length > 1)); } },
      { label: 'Trae a main solo el commit que corrige la cuantía (cherry-pick)', check: (sh) => { const t = treeOf(repoOf(sh, W), 'main'); return Boolean(t?.['cuantia.js']?.includes('<=') && t['oscuro.css'] === undefined); } },
    ],
    hints: [
      'git switch buscador y después git rebase main',
      'git log --oneline --graph --all',
      'git switch main y git merge buscador (verás «Fast-forward»)',
      'git log --oneline experimentos para ver los hashes; luego git cherry-pick <hash del commit «Corrige el umbral…»> (o git cherry-pick experimentos~1)',
    ],
    curiosity: 'En el examen de 2025 se preguntó por git cherry-pick y las otras tres opciones eran «banana-pick», «berry-pick» y «grape-pick». Prueba a escribir git banana-pick aquí.',
  },
  {
    id: 'git-deshacer',
    type: 'terminal',
    title: 'Deshacer: stash, reset, revert y reflog',
    summary: 'Guardar trabajo a medias, deshacer commits locales, revertir los ya publicados y recuperar lo que creías perdido.',
    body: `Casi todo se puede deshacer en Git. La clave es saber si el commit **ya lo has compartido** o no.

- \`git stash\`: guarda tus cambios sin confirmar en un «cajón» y deja el directorio limpio, como en el último commit. Ideal cuando te interrumpen con algo urgente. \`git stash list\` los muestra y \`git stash pop\` los recupera (y los saca del cajón).
- \`git reset HEAD~1\`: **mueve la rama hacia atrás**: el último commit desaparece de la historia. Tres variantes:
  - \`--soft\`: los cambios de ese commit siguen **preparados**.
  - \`--mixed\` (la de por defecto): siguen en tus ficheros, pero **sin preparar**.
  - \`--hard\`: **se borran** también de tus ficheros. Peligroso.

  Como reescribe la historia, úsalo **solo con commits que no hayas publicado**.
- \`git revert <commit>\`: crea un commit **nuevo** que hace lo contrario de otro. No reescribe nada, así que es la forma segura de deshacer algo que **ya está publicado**.
- \`git commit --amend -m "…"\`: rehace el último commit (para corregir el mensaje o añadir un fichero olvidado).
- \`git reflog\`: el diario de todo lo que ha hecho HEAD (commits, cambios de rama, resets…). Si un \`reset --hard\` te borra algo, ahí está el hash para volver con \`git reset --hard HEAD@{1}\`. Los **reflogs** son tan importantes que la documentación de Git los cuenta entre los **cuatro tipos de datos** de su modelo: **objetos** (*objects*: los commits, árboles y ficheros), **referencias** (*references*: ramas y etiquetas), el **índice** (*index*: el área de preparación) y los **reflogs**. Los verás por dentro en la última lección.

**La situación**: estabas cambiando \`index.html\` cuando te avisan de dos problemas. Tu último commit (sin publicar) sube \`config.php\` con la contraseña de la base de datos: hay que sacarlo de la historia, pero sin perder el fichero (luego se añadirá al .gitignore). Y hace dos commits alguien quitó el aviso legal, que es obligatorio, y eso ya está publicado.`,
    setup: {
      files: { [`${W}/index.html`]: INDEX, [`${W}/estilo.css`]: CSS },
      commands: baseRepo([
        'echo "<p>Aviso legal: los datos se tratan según el RGPD.</p>" > aviso.html',
        'git add aviso.html',
        'git commit -m "Añade el aviso legal"',
        'git rm aviso.html',
        'git commit -m "Quita el aviso legal"',
        'echo "<?php define(\'DB_PASSWORD\', \'Becas2026!\'); ?>" > config.php',
        'git add config.php',
        'git commit -m "Sube la configuración de la base de datos"',
        'echo "<p>Nueva convocatoria 2026-2027</p>" >> index.html',
      ]),
      cwd: W,
    },
    objectives: [
      { label: 'Guarda tu trabajo a medias en el stash', check: gitSaid('stash', /guardados/) },
      { label: 'Saca de la historia el commit de config.php sin perder el fichero (reset)', check: (sh) => { const r = repoOf(sh, W); return Boolean(r && !commitsOf(r, 'main').some((c) => /^Sube la configuración/.test(c.message)) && workFile(sh, `${W}/config.php`)?.includes('Becas2026') && commitsOf(r, 'main').length >= 3); } },
      { label: 'Recupera el aviso legal revirtiendo el commit que lo quitó', check: (sh) => { const r = repoOf(sh, W); return commitsOf(r, 'main').some((c) => c.message.startsWith('Revert "Quita el aviso legal"')) && treeOf(r, 'main')?.['aviso.html'] !== undefined; } },
      { label: 'Recupera tu trabajo a medias del stash', check: (sh) => { const r = repoOf(sh, W); return Boolean(r && r.stash.length === 0 && workFile(sh, `${W}/index.html`)?.includes('convocatoria 2026') && gitRan('stash', (a) => a[2] === 'pop' || a[2] === 'apply')(sh)); } },
      { label: 'Mira en el reflog todo lo que ha hecho HEAD', check: gitRan('reflog') },
    ],
    hints: [
      'git stash (y git status: el directorio queda limpio)',
      'git reset HEAD~1 (sin --hard: config.php se queda en la carpeta, sin seguimiento)',
      'git log --oneline para ver el commit «Quita el aviso legal» y git revert <su hash> (o git revert HEAD si ya has hecho el reset)',
      'git stash pop',
      'git reflog',
    ],
    exam: ['tai2025A-S1R3'],
    curiosity: 'Si una contraseña llega a publicarse en un repositorio, quitarla de la historia no basta: hay que darla por comprometida y cambiarla. Hay bots que rastrean GitHub buscando claves en cuestión de minutos.',
  },
  {
    id: 'git-remoto',
    type: 'terminal',
    title: 'Trabajo en equipo: clone, fetch, pull y push',
    summary: 'Repositorios remotos, ramas de seguimiento, por qué te rechazan un push y qué es una pull request.',
    exam: ['tai2025A-S1-19', 'tai2025X-S1R4', 'tai2025A-P57', 'tai2025A-S1R1'],
    body: `Para trabajar en equipo hay un repositorio **remoto** común, normalmente en una plataforma como **GitHub**, **GitLab** o Bitbucket. Cada persona tiene su copia local completa.

- \`git clone <url>\`: descarga un repositorio entero (toda la historia) en una carpeta nueva y deja configurado el remoto con el nombre **origin**. Es lo que haces en un ordenador nuevo.
- \`git remote -v\`: a qué remotos apunta tu repositorio.
- \`git fetch\`: **descarga** los commits y ramas nuevas del remoto y actualiza tus **ramas de seguimiento** (\`origin/main\`), pero **no toca tu rama** ni tus ficheros. Lo descargado queda anotado en \`.git/FETCH_HEAD\`.
- \`git pull\`: \`fetch\` **más** \`merge\` (o rebase, con \`--rebase\`): descarga e integra en tu rama.
- \`git push\`: sube tus commits al remoto. Si el remoto tiene commits que tú no tienes, **lo rechaza**: primero tienes que integrarlos (\`git pull\`) y volver a intentarlo. Así nadie borra sin querer el trabajo de otro.
- \`git push -u origin rama\`: publica una rama nueva y la deja **enlazada** (*upstream*), para que luego baste con \`git push\` y \`git pull\`.

Fíjate en que \`git status\` compara con \`origin/main\` **tal como lo viste la última vez**: si no haces \`fetch\`, no sabe que hay cosas nuevas.

**Pull request** (en GitLab, *merge request*): no es una orden de Git, sino una función de la plataforma. Es una **propuesta para fusionar los cambios de una rama en otra**, que el equipo revisa y comenta antes de aceptarla. Las plataformas también ejecutan **integración continua**: en GitHub Actions, los flujos se definen en ficheros \`.yml\` o \`.yaml\` dentro de \`.github/workflows/\`.

**La situación**: ya tienes clonado \`becas\`. Mientras tanto, tu compañera Lucía ha publicado un cambio. Tienes que añadir una línea, publicarla y abrir una rama para una corrección. Además, te piden clonar el repositorio de la intranet.`,
    setup: {
      prepare: (sh) => {
        gitServer(sh, 'https://git.taiplay.es/becas.git', [
          { files: { 'README.md': '# Web de becas\n', 'index.html': '<h1>Becas de estudio</h1>\n<p>Requisitos: estar matriculado</p>\n' }, message: 'Primera versión' },
          { files: { 'estilo.css': 'h1 { color: navy; }\n' }, message: 'Añade los estilos' },
        ]);
        gitServer(sh, 'https://git.taiplay.es/intranet.git', [{ files: { 'README.md': '# Intranet de la Subdirección\n' }, message: 'Primer commit', author: 'Carlos Martín', email: 'carlos.martin@taiplay.es' }]);
      },
      commands: [...ME, 'git clone https://git.taiplay.es/becas.git', 'cd becas'],
      setup: (sh) => gitServer(sh, 'https://git.taiplay.es/becas.git', [{ files: { 'README.md': '# Web de becas del Ministerio\n\nCómo publicar: ver docs/publicar.md\n' }, message: 'Amplía el README' }]),
    },
    objectives: [
      { label: 'Clona el repositorio https://git.taiplay.es/intranet.git en tu carpeta personal', check: (sh) => Boolean(repoOf(sh, `${H}/intranet`)) },
      { label: 'En becas, mira a qué remoto apunta (git remote -v)', check: gitRan('remote', (a) => a.includes('-v')) },
      { label: 'Descarga lo nuevo del servidor sin integrarlo (git fetch)', check: (sh) => gitRan('fetch')(sh) && Boolean(repoOf(sh, `${H}/becas`)?.remoteRefs.origin?.main && findCommit(repoOf(sh, `${H}/becas`), /^Amplía el README/)) },
      { label: 'Publica en main un commit tuyo encima del de Lucía', check: (sh) => { const s = sh.git?.servers['https://git.taiplay.es/becas.git']; if (!s) return false; const lucia = Object.values(s.commits).find((c) => c.message === 'Amplía el README'); const mine = Object.values(s.commits).find((c) => c.author === 'Alumno TAI'); return Boolean(lucia && mine && isAncestor(s.commits, lucia.hash, s.heads.main) && isAncestor(s.commits, mine.hash, s.heads.main)); } },
      { label: 'Publica una rama nueva correccion-plazos y déjala enlazada (push -u)', check: (sh) => Boolean(sh.git?.servers['https://git.taiplay.es/becas.git']?.heads['correccion-plazos'] && repoOf(sh, `${H}/becas`)?.upstream['correccion-plazos']) },
    ],
    hints: [
      'cd ~ y git clone https://git.taiplay.es/intranet.git (luego vuelve con cd ~/becas)',
      'git remote -v',
      'git fetch y después git status y git log --oneline --all',
      'Añade una línea (echo "<p>Plazo: hasta el 30 de junio</p>" >> index.html), git commit -am "Añade el plazo", git push (te lo rechazará), git pull y git push otra vez',
      'git switch -c correccion-plazos y git push -u origin correccion-plazos',
    ],
    curiosity: 'GitHub nació en 2008 y Microsoft la compró en 2018. GitLab, su principal alternativa, se puede instalar en servidores propios, y por eso es habitual en la Administración.',
  },
  {
    id: 'git-interior',
    type: 'terminal',
    title: 'Por dentro de .git: objetos, referencias, índice y reflog',
    summary: 'El modelo de datos de Git (pregunta del examen de 2025) y su lugar entre las herramientas de control de versiones.',
    exam: ['tai2025A-S1R3', 'tai2022-P60', 'tai2024A-P53'],
    body: `Todo el repositorio está en la carpeta oculta \`.git\`. Según la documentación de Git, su modelo de datos tiene **cuatro tipos de datos**:

1. **Objetos** (*objects*), en \`.git/objects\`, cada uno identificado por el **hash** de su contenido (SHA-1 de 40 caracteres hexadecimales). Hay cuatro tipos de objeto:
   - **blob**: el contenido de un fichero (sin su nombre).
   - **tree**: una carpeta: lista de nombres que apuntan a blobs y a otros trees.
   - **commit**: apunta a un tree (la instantánea), a su commit padre (o a dos, si es una fusión), y lleva autor, fecha y mensaje.
   - **tag**: una etiqueta anotada con su propio mensaje.
2. **Referencias** (*references*), en \`.git/refs\`: nombres legibles que apuntan a commits. Una rama es un fichero de texto con un hash dentro. \`.git/HEAD\` dice en qué rama estás.
3. El **índice** (*index*), en \`.git/index\`: el área de preparación, lo que irá en el próximo commit.
4. Los **reflogs**, en \`.git/logs\`: el diario de por dónde ha pasado cada referencia.

Ojo a la trampa del examen: «commits, trees, blobs y tags» son los tipos de **objeto**, no los cuatro tipos de **datos**.

\`git cat-file -p <objeto>\` enseña un objeto por dentro y \`git cat-file -t <objeto>\` dice de qué tipo es.

**Herramientas**: de **control de versiones** son Git, Mercurial (distribuidos), Subversion (SVN) y CVS (centralizados). **GitHub, GitLab** y Bitbucket son **plataformas** de desarrollo colaborativo sobre Git. En cambio **JMeter** (pruebas de carga y rendimiento), **Selenium** (automatizar el navegador para probar webs) y **Cucumber** (pruebas BDD escritas en lenguaje natural con Gherkin) son herramientas de **pruebas**, no de control de versiones.`,
    setup: {
      files: { [`${W}/index.html`]: INDEX, [`${W}/estilo.css`]: CSS },
      commands: baseRepo(['echo "<p>Plazo: hasta el 30 de junio</p>" >> index.html', 'git commit -am "Añade el plazo"']),
      cwd: W,
    },
    objectives: [
      { label: 'Mira a qué apunta HEAD (cat .git/HEAD)', check: ranCmd('cat', (a) => a.some((x) => /\.git\/HEAD$/.test(x))) },
      { label: 'Lista las ramas como ficheros (ls .git/refs/heads) y mira el contenido de main', check: ranCmd('cat', (a) => a.some((x) => /\.git\/refs\/heads\/main$/.test(x))) },
      { label: 'Abre el último commit con git cat-file -p HEAD', check: (sh) => sh.log.some((e) => e.cmds.some((a) => a[0] === 'git' && a[1] === 'cat-file' && a.includes('-p')) && /^tree [0-9a-f]{40}$/m.test(e.out)) },
      { label: 'Abre el tree de ese commit (copia su hash) con git cat-file -p', check: (sh) => sh.log.some((e) => e.cmds.some((a) => a[0] === 'git' && a[1] === 'cat-file') && /^100644 blob [0-9a-f]{40}\tindex\.html$/m.test(e.out)) },
      { label: 'Pregunta de qué tipo es un objeto con git cat-file -t', check: gitSaid('cat-file', /^(commit|tree|blob)\n$/) },
      { label: 'Lista los ficheros del índice con git ls-files', check: gitRan('ls-files') },
    ],
    hints: [
      'cat .git/HEAD (verás «ref: refs/heads/main»)',
      'ls .git/refs/heads y cat .git/refs/heads/main: una rama es solo un hash',
      'git cat-file -p HEAD',
      'Copia el hash que sale tras «tree» y escribe git cat-file -p <ese hash>',
      'git cat-file -t HEAD',
      'git ls-files',
    ],
    curiosity: 'Como cada objeto se nombra por el hash de su contenido, dos ficheros idénticos se guardan una sola vez, aunque estén en mil commits. Por eso los repositorios de Git ocupan tan poco.',
  },
];
