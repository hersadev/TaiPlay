// Ruta «Linux y la terminal». Lecciones prácticas sobre la terminal
// simulada: el alumno escribe órdenes de verdad y los objetivos se validan
// mirando el estado de la máquina (ver _helpers.js). Termina con lo que el
// examen pregunta en los supuestos de sistemas: systemctl, ss, ip route, tar…
// y las prácticas de administración: procesos y journalctl, diagnóstico de
// red con firewalld, disco lleno y fsck, LVM con xfs_growfs, dnf y crontab.

import {
  ran,
  ranCmd,
  visited,
  cwdIs,
  exists,
  missing,
  fileContains,
  fileLines,
  modeIs,
  serviceIs,
  outputMatches,
  all,
  any,
} from './_helpers.js';
import { fsUsage } from '../engine/terminal/sysadmin.js';
import { lxCronCalc } from './_calculos.js';

const H = '/home/alumno';

const APP_LOG = Array.from({ length: 30 }, (_, i) => {
  const n = i + 1;
  const hh = String(8 + Math.floor(i / 6)).padStart(2, '0');
  const mm = String((i * 7) % 60).padStart(2, '0');
  const level = [4, 11, 17, 23, 28].includes(n) ? 'ERROR' : n % 5 === 0 ? 'WARN' : 'INFO';
  const msg = {
    ERROR: 'No se pudo conectar con la base de datos db01',
    WARN: 'Tiempo de respuesta alto en /solicitudes',
    INFO: `Petición atendida GET /becas/${n}`,
  }[level];
  return `2026-11-09 ${hh}:${mm}:00 ${level} ${msg}`;
}).join('\n') + '\n';

export const linux = [
  {
    id: 'lx-terminal',
    type: 'terminal',
    title: 'Tu primera terminal',
    summary: 'Qué es la terminal y tus tres primeras órdenes: whoami, pwd y ls.',
    body: `La **terminal** (también llamada consola o línea de órdenes) es una forma de manejar el ordenador **escribiendo órdenes** en lugar de pulsar con el ratón sobre ventanas e iconos. Detrás de la terminal hay un programa, el **intérprete de órdenes** o **shell** (en Linux casi siempre **bash**), que lee lo que escribes, lo ejecuta y te enseña el resultado.

¿Por qué importa tanto? Porque en los servidores Linux de la Administración casi nunca hay entorno gráfico: se administran a distancia, escribiendo órdenes. Por eso el examen, sobre todo en los supuestos prácticos, pregunta tantas órdenes concretas.

## El prompt
La línea que ves al empezar, \`alumno@web01:~$\`, es el **prompt** (el «indicador»): la terminal te dice que está lista para recibir una orden, y de paso te da tres datos:
- **quién** eres: el usuario \`alumno\`;
- en qué **máquina** estás: \`web01\` (el nombre del servidor);
- en qué **carpeta** estás: \`~\`, que es la abreviatura de **tu carpeta personal** (\`/home/alumno\`).

El símbolo final también informa: \`$\` indica que eres un **usuario normal**; si fueras el administrador del sistema, que en Linux se llama **root**, verías \`#\`.

## Tus tres primeras órdenes
Una orden es una palabra (a veces seguida de más datos) que se escribe y se ejecuta pulsando **Intro**. Empieza por estas tres, que responden a las preguntas básicas de cualquiera que entra en una máquina:
- \`whoami\` («¿quién soy?») muestra el usuario con el que estás conectado.
- \`pwd\` (*print working directory*, «muestra el directorio de trabajo») dice **en qué carpeta estás**, con su ruta completa.
- \`ls\` (*list*) **lista lo que hay** en la carpeta actual. Aquí, las carpetas aparecen con una \`/\` al final para distinguirlas de los ficheros.

Dos trucos que usarás todo el rato: \`clear\` limpia la pantalla cuando se llena, y las flechas **↑** y **↓** recuperan las órdenes que ya escribiste, para no teclearlas otra vez.`,
    setup: {
      files: {
        [`${H}/notas.txt`]: 'Recordatorio: el examen TAI tiene una primera parte de 80 preguntas y un supuesto práctico.\n',
      },
      dirs: [`${H}/documentos`, `${H}/descargas`],
    },
    objectives: [
      { label: 'Averigua con qué usuario estás conectado (whoami)', check: ranCmd('whoami') },
      { label: 'Muestra la carpeta en la que estás (pwd)', check: ranCmd('pwd') },
      { label: 'Lista el contenido de la carpeta (ls)', check: ranCmd('ls') },
    ],
    hints: ['Escribe exactamente whoami y pulsa Intro.', 'Luego pwd, y después ls.'],
    curiosity: 'La primera versión de Unix, abuela de Linux, se escribió en 1969. Muchas órdenes de entonces (ls, cat, cp…) se siguen usando hoy casi igual.',
  },
  {
    id: 'lx-navegar',
    type: 'terminal',
    title: 'Moverse por las carpetas',
    summary: 'cd, rutas absolutas y relativas, .. y los ficheros ocultos.',
    exam: ['tai2025X-P29', 'tai2019-P31'],
    body: `Moverse por las carpetas es lo primero que se hace en cualquier servidor. Antes de ver la orden, conviene saber cómo está organizado el disco de un Linux, porque el examen pregunta para qué sirve cada carpeta del sistema.

## El árbol de directorios
En Linux no hay letras de unidad como \`C:\`: todo cuelga de un único punto de partida, la **raíz**, que se escribe \`/\`. Debajo hay unas carpetas con nombres y funciones fijas, iguales en casi todas las distribuciones (lo marca una norma llamada FHS, *Filesystem Hierarchy Standard*):
- \`/etc\` guarda los **ficheros de configuración**: los del propio sistema operativo y los de los programas que se instalan después (\`/etc/hosts\`, \`/etc/nginx/\`, \`/etc/fstab\`…). Es la respuesta más preguntada.
- \`/home\` contiene las **carpetas personales** de los usuarios: \`/home/alumno\`, \`/home/ana\`…
- \`/root\` es la carpeta personal del **superusuario** root (no confundir con la raíz \`/\`).
- \`/bin\` y \`/usr/bin\` guardan los **programas** (binarios) que usan todos los usuarios, como \`ls\` o \`cp\`; \`/sbin\` y \`/usr/sbin\`, los de administración.
- \`/var\` guarda datos **variables**, que crecen con el uso. Dentro está \`/var/log\`, la carpeta estándar donde el sistema y los servicios escriben sus **registros** (*logs*).
- \`/dev\` contiene los **dispositivos** representados como ficheros: el primer disco es \`/dev/sda\`, y su octava partición, \`/dev/sda8\`.
- \`/tmp\` es para ficheros temporales, que se borran al reiniciar.

## Cambiar de carpeta con cd
La orden \`cd\` (*change directory*) te lleva a otra carpeta. Se le indica el destino con una ruta:
- \`cd documentos\` entra en la carpeta documentos que hay **dentro de la actual**. Es una ruta **relativa**: se interpreta desde donde estás.
- \`cd ..\` sube un nivel, a la carpeta **padre**. Los dos puntos siempre significan «la carpeta de arriba».
- \`cd /var/log\` va directo a esa carpeta, estés donde estés. Es una ruta **absoluta**: empieza por \`/\`, la raíz.
- \`cd\` a secas, o \`cd ~\`, te devuelve a tu carpeta personal (\`/home/alumno\`).

## Ficheros ocultos y opciones
En Linux, los ficheros cuyo nombre empieza por un punto (\`.bashrc\`, \`.config\`) están **ocultos**: \`ls\` no los muestra, para no llenar la pantalla de ficheros de configuración. Para verlos se usa \`ls -a\` (*all*, todos).

Ese \`-a\` es una **opción**: una letra precedida de un guion que modifica lo que hace la orden. Casi todas las órdenes tienen opciones, y se pueden combinar: \`ls -la\` lista todo (\`-a\`) en formato largo (\`-l\`).`,
    setup: {
      dirs: [`${H}/documentos/oposicion`, `${H}/.config`],
      files: {
        [`${H}/documentos/temario.txt`]: 'Bloque I: Organización del Estado\nBloque II: Tecnología básica\nBloque III: Desarrollo\nBloque IV: Sistemas y comunicaciones\n',
        [`${H}/.bashrc`]: '# configuración de la terminal\nalias ll="ls -l"\n',
      },
    },
    objectives: [
      { label: 'Entra en la carpeta documentos', check: visited(`${H}/documentos`) },
      { label: 'Ve a /var/log usando una ruta absoluta', check: visited('/var/log') },
      { label: 'Vuelve a tu carpeta personal y muestra los ocultos con ls -a', check: all(ranCmd('ls', (a) => a.slice(1).some((x) => /^-\w*a/.test(x))), cwdIs(H)) },
    ],
    hints: [
      'cd documentos (y pwd para comprobar dónde estás).',
      'cd /var/log: la barra inicial hace que la ruta sea absoluta.',
      'cd (sin nada) te devuelve a casa. Después: ls -a',
    ],
    curiosity: 'En Windows, la orden equivalente a ls es dir, y las rutas usan \\ en vez de /. Prueba a escribir dir aquí y verás qué pasa.',
  },
  {
    id: 'lx-crear',
    type: 'terminal',
    title: 'Crear y borrar',
    summary: 'mkdir, touch, rm y rmdir. Y por qué en Linux no hay papelera.',
    exam: ['tai2025X-S2-2'],
    body: `Ahora vas a preparar la estructura de carpetas de un proyecto web. Necesitas cuatro órdenes, dos para crear y dos para borrar. Antes de empezar, mira con \`ls\` qué hay en tu carpeta.

## Crear
- \`mkdir nombre\` crea una carpeta (*make directory*). Si escribes \`mkdir a/b/c\` y no existen \`a\` ni \`b\`, falla. Con la opción \`-p\` (*parents*, padres) crea también todas las carpetas intermedias que falten: \`mkdir -p proyecto/web/css\` crea las tres de una vez.
- \`touch fichero\` crea un **fichero vacío** (si ya existía, solo le cambia la fecha de modificación, que es para lo que se inventó).

**Trampa del examen**: para crear un directorio en Linux la orden es \`mkdir\`. \`md\` es su equivalente en el **cmd de Windows**, y \`touch\` crea ficheros, no carpetas.

## Borrar
- \`rm fichero\` borra un fichero (*remove*). **Cuidado: en la terminal no hay papelera**; lo borrado desaparece y no se puede recuperar.
- \`rmdir carpeta\` borra una carpeta, pero **solo si está vacía**. Es una protección: así no te llevas nada por delante sin querer.
- Para borrar una carpeta **con todo lo que tiene dentro** se usa \`rm -r carpeta\`. La \`-r\` significa *recursivo*: entra en cada subcarpeta y lo borra todo.`,
    setup: {
      files: { [`${H}/basura.txt`]: 'esto sobra\n' },
      dirs: [`${H}/vacia`],
    },
    objectives: [
      { label: 'Crea de una vez la ruta proyecto/web/css (mkdir -p)', check: exists(`${H}/proyecto/web/css`, 'dir') },
      { label: 'Crea un fichero vacío proyecto/web/index.html', check: exists(`${H}/proyecto/web/index.html`, 'file') },
      { label: 'Borra el fichero basura.txt', check: missing(`${H}/basura.txt`) },
      { label: 'Borra la carpeta vacia con rmdir', check: all(missing(`${H}/vacia`), ranCmd('rmdir')) },
    ],
    hints: [
      'mkdir -p proyecto/web/css',
      'touch proyecto/web/index.html',
      'rm basura.txt',
      'rmdir vacia',
    ],
    curiosity: 'rm -rf / (borrar todo el sistema a la fuerza) es la broma más famosa de Linux. Las versiones modernas de rm se niegan a hacerlo sin una opción extra muy explícita.',
  },
  {
    id: 'lx-leer',
    type: 'terminal',
    title: 'Leer ficheros y vigilar logs',
    summary: 'cat, head, tail y tail -f (pregunta del examen 2025).',
    body: `Leer ficheros de texto es la tarea más habitual de un administrador: configuraciones, informes y, sobre todo, **logs**, los ficheros donde las aplicaciones van apuntando lo que hacen y los errores que encuentran. En tu carpeta hay un \`app.log\` con los registros de una aplicación de becas.

## Ver un fichero entero o solo un trozo
- \`cat fichero\` muestra el fichero **entero** de una vez (el nombre viene de *concatenate*, porque también sirve para juntar varios).
- \`head fichero\` muestra solo las **primeras 10 líneas** (la «cabeza»). Con \`-n\` eliges cuántas: \`head -n 5 fichero\`.
- \`tail fichero\` muestra las **últimas 10 líneas** (la «cola»). \`tail -n 3 fichero\`, las tres últimas. En un log, lo último es lo más reciente, así que \`tail\` es lo que más se usa.

## Vigilar un log en tiempo real
\`tail -f fichero\` (*follow*, seguir) muestra el final del fichero y **se queda esperando**: cada línea nueva que la aplicación escriba aparece en pantalla en el momento. Es la forma clásica de **vigilar un log en directo** mientras reproduces un fallo, y es la respuesta cuando el examen pregunta cómo ver un registro «a medida que crece». Para salir, **Ctrl+C**.

## Qué versión de Linux tengo
Muchas distribuciones guardan su nombre y versión en un fichero de texto dentro de \`/etc\`. En Red Hat (RHEL) es \`/etc/redhat-release\`, así que \`cat /etc/redhat-release\` responde «Red Hat Enterprise Linux release 8.8». En casi todas las distribuciones modernas existe también \`/etc/os-release\`, con más detalle. El supuesto de 2019 preguntó justo esto, y entre las opciones había una que **borraba** el fichero: lee siempre la orden entera antes de elegirla.`,
    setup: {
      files: {
        [`${H}/app.log`]: APP_LOG,
        [`${H}/LEEME.txt`]: 'Este servidor aloja la aplicación de becas.\nLos registros están en app.log\n',
      },
    },
    objectives: [
      { label: 'Muestra entero el fichero LEEME.txt', check: ranCmd('cat', (a) => a.includes('LEEME.txt')) },
      { label: 'Muestra solo las 5 primeras líneas de app.log', check: ranCmd('head', (a) => a.includes('app.log') && (a.includes('5') || a.includes('-n5') || a.includes('-5'))) },
      { label: 'Muestra las 3 últimas líneas de app.log', check: ranCmd('tail', (a) => a.includes('app.log') && (a.includes('3') || a.includes('-n3') || a.includes('-3'))) },
      { label: 'Sigue app.log en tiempo real', check: ranCmd('tail', (a) => a.includes('-f') && a.includes('app.log')) },
    ],
    hints: ['cat LEEME.txt', 'head -n 5 app.log', 'tail -n 3 app.log', 'tail -f app.log'],
    exam: ['tai2025A-P60', 'tai2019-S2-5'],
    curiosity: 'En los servidores con systemd (como RHEL 8), muchos logs se consultan con journalctl; «journalctl -f» es el equivalente de tail -f para el diario del sistema.',
  },
  {
    id: 'lx-copiar',
    type: 'terminal',
    title: 'Copiar, mover y escribir en ficheros',
    summary: 'cp, mv y las redirecciones > y >>.',
    exam: ['tai2025X-P30'],
    body: `Para organizar ficheros hacen falta dos órdenes, copiar y mover, y una idea nueva: mandar el resultado de una orden a un fichero en vez de a la pantalla.

## Copiar y mover
- \`cp origen destino\` **copia** un fichero (*copy*). Si el destino es una carpeta, la copia se deja dentro con el mismo nombre. Para copiar una carpeta entera, con todo lo que contiene, hace falta \`-r\` (recursivo): \`cp -r web web_copia\`.
- \`mv origen destino\` **mueve** un fichero (*move*). Y como mover un fichero a la misma carpeta con otro nombre es cambiarle el nombre, \`mv\` es también la orden para **renombrar**: \`mv PAGOS RECIBOS\` deja el fichero PAGOS con el nombre RECIBOS. En Linux no existe una orden «rename» de uso habitual: se renombra con \`mv\`.

## Redirecciones
Normalmente, lo que imprime una orden sale en la pantalla. Una **redirección** lo manda a un fichero:
- \`echo "hola" > fichero.txt\` escribe «hola» en el fichero. Si el fichero no existía, lo crea; si existía, **lo sobrescribe** y se pierde lo que hubiera.
- \`echo "adiós" >> fichero.txt\` **añade** la línea al final, sin borrar nada.

\`echo\` simplemente imprime el texto que le das; combinado con una redirección, sirve para escribir en ficheros. Confundir \`>\` con \`>>\` es la forma más rápida de perder un fichero de configuración: si dudas, \`>>\`.`,
    setup: {
      files: {
        [`${H}/config.txt`]: 'puerto=8080\nbbdd=db01\n',
        [`${H}/borrador.txt`]: 'Informe de incidencias (versión final)\n',
      },
      dirs: [`${H}/copia_seguridad`],
    },
    objectives: [
      { label: 'Copia config.txt dentro de copia_seguridad', check: all(exists(`${H}/copia_seguridad/config.txt`, 'file'), exists(`${H}/config.txt`, 'file')) },
      { label: 'Renombra borrador.txt a informe.txt', check: all(missing(`${H}/borrador.txt`), exists(`${H}/informe.txt`, 'file')) },
      { label: 'Crea diario.txt con una línea usando echo y >', check: all(exists(`${H}/diario.txt`, 'file'), ran(/^echo .*>\s*diario\.txt/)) },
      { label: 'Añádele una segunda línea con >> (sin borrar la primera)', check: all(fileLines(`${H}/diario.txt`, 2), ran(/>>\s*diario\.txt/)) },
    ],
    hints: [
      'cp config.txt copia_seguridad/',
      'mv borrador.txt informe.txt',
      'echo "Hoy he aprendido cp y mv" > diario.txt',
      'echo "Y las redirecciones" >> diario.txt — y comprueba con cat diario.txt',
    ],
  },
  {
    id: 'lx-buscar',
    type: 'terminal',
    title: 'Buscar: grep, find y tuberías',
    summary: 'Encontrar texto dentro de ficheros y ficheros dentro de carpetas.',
    body: `Cuando un log tiene miles de líneas, no se lee entero: se busca. Esta lección enseña a buscar **dentro** de los ficheros, a buscar **ficheros** por su nombre, y a encadenar órdenes, que es lo que hace realmente potente la terminal.

## Buscar texto: grep
\`grep patrón fichero\` muestra solo las **líneas que contienen** el patrón (el texto buscado). \`grep ERROR app.log\` enseña únicamente las líneas con la palabra ERROR. Sus opciones más útiles:
- \`-i\` ignora mayúsculas y minúsculas (encuentra «error», «Error» y «ERROR»);
- \`-n\` numera las líneas, para saber dónde están;
- \`-c\` no las muestra, solo **las cuenta**;
- \`-v\` invierte la búsqueda: muestra las líneas que **no** contienen el patrón;
- \`-r\` busca en todos los ficheros de una carpeta y sus subcarpetas.

## Buscar ficheros: find
\`find ruta -name "patrón"\` recorre la carpeta indicada y todas las que tiene dentro, y lista los ficheros cuyo nombre encaja. El asterisco \`*\` es un **comodín** que significa «cualquier cosa»: \`find /etc -name "*.conf"\` encuentra todos los ficheros acabados en .conf. Las comillas evitan que la shell intente expandir el asterisco antes de tiempo.

## Tuberías
La **tubería** (*pipe*), el símbolo \`|\`, conecta la salida de una orden con la entrada de la siguiente, de modo que el resultado de una pasa a ser el material de trabajo de la otra. Así se construyen operaciones complejas con piezas sencillas:

\`grep ERROR app.log | wc -l\` → \`grep\` saca las líneas de error y \`wc -l\` (*word count*, contar líneas) cuenta las que le llegan. En total: «cuántos errores hay».

Y se combina con las redirecciones de la lección anterior: \`grep ERROR app.log > errores.txt\` guarda solo las líneas de error en un fichero nuevo.`,
    setup: {
      files: {
        [`${H}/app.log`]: APP_LOG,
        '/etc/nginx/conf.d/becas.conf': 'server {\n    listen 80;\n    server_name becas.example.es;\n}\n',
        '/etc/ssh/sshd_config': 'PermitRootLogin no\n',
      },
    },
    objectives: [
      { label: 'Muestra las líneas de app.log que contienen ERROR', check: ranCmd('grep', (a) => a.includes('ERROR') || a.includes('error')) },
      { label: 'Cuenta cuántos errores hay (grep -c o grep … | wc -l)', check: outputMatches(/^5\n$/) },
      { label: 'Guarda solo las líneas de error en errores.txt', check: all(fileContains(`${H}/errores.txt`, 'ERROR'), (sh) => !fileContains(`${H}/errores.txt`, 'INFO')(sh)) },
      { label: 'Encuentra todos los ficheros .conf dentro de /etc', check: ranCmd('find', (a) => a.includes('-name') && a.some((x) => x.includes('.conf'))) },
    ],
    hints: [
      'grep ERROR app.log',
      'grep -c ERROR app.log   (o bien: grep ERROR app.log | wc -l)',
      'grep ERROR app.log > errores.txt',
      'find /etc -name "*.conf"',
    ],
  },
  {
    id: 'lx-permisos',
    type: 'terminal',
    title: 'Permisos, chmod y sudo',
    summary: 'Leer rwxr-xr-x, cambiar permisos y actuar como administrador.',
    body: `En Linux cada fichero tiene un **dueño**, un **grupo** y unos **permisos** que dicen quién puede hacer qué con él. Es la primera línea de defensa del sistema: impide que un usuario lea los datos de otro o que cualquiera modifique la configuración.

## Leer los permisos
\`ls -l\` muestra los ficheros en **formato largo**, con una línea por fichero. La primera columna son los permisos, por ejemplo \`-rwxr-xr--\`. Se leen así:
- El **primer carácter** indica el tipo: \`-\` es un fichero normal y \`d\` un directorio.
- Los nueve siguientes son **tres grupos de tres letras**: los permisos del **dueño**, los del **grupo** y los de **todos los demás** (*otros*).
- En cada grupo, **r** (*read*) es leer, **w** (*write*) es escribir y **x** (*execute*) es ejecutar. Un guion en su lugar significa que ese permiso falta.

En el ejemplo, el dueño puede todo (\`rwx\`), el grupo puede leer y ejecutar (\`r-x\`) y los demás solo leer (\`r--\`).

## Los permisos en números
Cada permiso tiene un valor: **r vale 4, w vale 2 y x vale 1**. Sumando los de cada grupo sale una cifra del 0 al 7:
- \`rwx\` = 4 + 2 + 1 = **7**;
- \`r-x\` = 4 + 1 = **5**;
- \`rw-\` = 4 + 2 = **6**;
- \`r--\` = **4**.

Con tres cifras, una por grupo, se describen todos los permisos: \`755\` es \`rwxr-xr-x\` (lo típico de un programa) y \`644\` es \`rw-r--r--\` (lo típico de un fichero de texto). Esa notación de una cifra por cada trío de bits es **octal**.

## Cambiarlos: chmod
\`chmod\` (*change mode*) cambia los permisos. Admite dos formas:
- **numérica**: \`chmod 600 claves.txt\` deja \`rw-------\`: solo el dueño lee y escribe, y nadie más puede ni mirarlo;
- **simbólica**: \`chmod +x script.sh\` añade el permiso de ejecución, \`chmod g-w fichero\` quita la escritura al grupo, \`chmod o=r fichero\` deja a los demás solo lectura.

En la forma simbólica, la letra de delante dice **a quién** se aplica: **u** (*user*, el dueño), **g** (*group*, el grupo), **o** (*others*, los demás) y **a** (*all*, todos). Detrás va \`+\` (añadir), \`-\` (quitar) o \`=\` (dejar exactamente esos). La trampa del examen: si te piden un fichero «ejecutable **solo por el propietario** sin tocar los permisos del grupo ni de los demás», la respuesta es \`chmod u+x\`. \`chmod a+x\` da la ejecución a todos, y \`chmod +x\` también (salvo lo que bloquee la *umask*, la máscara de permisos por defecto, que normalmente no bloquea la x), y \`chmod 755\` también se la da al grupo y a los demás. Al revés, para traducir un número basta con descomponer cada cifra: \`chmod 640\` es 6 = \`rw-\` para el dueño, 4 = \`r--\` para el grupo y 0 = \`---\` para los demás.

Un **script** es un fichero de texto con una lista de órdenes. Para lanzarlo se escribe su ruta, \`./script.sh\` (el \`./\` significa «el que está en esta carpeta»), y para eso necesita **permiso de ejecución**.

## El administrador: root y sudo
Hay carpetas del sistema, como \`/etc\`, donde solo puede escribir **root**, el superusuario, que tiene permiso para todo. Trabajar siempre como root es peligroso (un error borra el sistema), así que se trabaja como usuario normal y, cuando hace falta, se antepone \`sudo\` a la orden: \`sudo touch /etc/taiplay.conf\` la ejecuta con los privilegios de root, tras pedir tu contraseña.`,
    setup: {
      files: {
        [`${H}/backup.sh`]: '#!/bin/bash\necho "Copiando ficheros de configuración..."\nmkdir -p /tmp/backup\ncp config.txt /tmp/backup/\necho "Copia terminada"\n',
        [`${H}/config.txt`]: 'puerto=8080\n',
        [`${H}/claves.txt`]: { content: 'usuario: admin\nclave: NoLaCompartas123\n', mode: '644' },
      },
    },
    objectives: [
      { label: 'Mira los permisos de tus ficheros con ls -l', check: ranCmd('ls', (a) => a.slice(1).some((x) => /^-\w*l/.test(x))) },
      { label: 'Da permiso de ejecución a backup.sh y ejecútalo', check: ran(/^\.\/backup\.sh$/) },
      { label: 'Deja claves.txt legible y modificable solo por ti (600)', check: modeIs(`${H}/claves.txt`, '600') },
      { label: 'Crea el fichero /etc/taiplay.conf (necesitarás sudo)', check: exists('/etc/taiplay.conf', 'file') },
    ],
    hints: [
      'ls -l',
      'chmod +x backup.sh y luego ./backup.sh',
      'chmod 600 claves.txt (6 = rw para el dueño; 0 para grupo y otros)',
      'touch /etc/taiplay.conf fallará: prueba sudo touch /etc/taiplay.conf',
    ],
    exam: ['tai2019-P32', 'tai2025X-S2-1'],
  },
  {
    id: 'lx-sistema',
    type: 'terminal',
    title: 'Administrar el servidor web01',
    summary: 'Exactamente lo que preguntan los supuestos: uname, hostname, systemctl, ss, ip route y tar, más init, UID y VirtualHost.',
    body: `Eres el técnico de sistemas del **supuesto II de 2025**: el servidor **web01** (con RHEL 8.8, Red Hat Enterprise Linux, y situado en la **DMZ**, la zona de la red que da servicio hacia fuera) tiene que servir la web con **nginx**, un servidor web. Cada objetivo de esta práctica corresponde a una pregunta real de aquel examen.

## La versión del kernel: uname
Cuando se publica una vulnerabilidad que afecta a cierta versión del kernel de Linux, lo primero es saber cuál tiene tu servidor. \`uname\` muestra información del sistema, y su opción \`-r\` (*release*) muestra **la versión del kernel**: \`uname -r\` → \`4.18.0-477.el8.x86_64\`. Otras opciones: \`-o\` muestra el nombre del sistema operativo y \`-a\`, todo junto.

## El nombre del equipo: hostname
\`hostname\` a secas muestra el nombre del equipo (web01). Sus opciones caen en los supuestos:
- **\`hostname -f\`** muestra el **FQDN** (*Fully Qualified Domain Name*, el nombre completo cualificado): el nombre del equipo **con su dominio**, como web01.tai.local o web01.ministerio.es. Es el nombre que identifica al equipo sin ambigüedad en toda la red.
- \`hostname -s\` muestra el nombre **corto**, sin el dominio (web01), y \`hostname -d\` solo el dominio.
- \`hostname -I\` muestra **todas sus direcciones IP**.

Las opciones falsas del examen («la forma abreviada», «el formato del nombre», «la función de resolución») se descartan sabiendo que la **f** es de *fully qualified*.

## Usuarios, grupos y el proceso init
Cada usuario de un sistema UNIX o Linux tiene un número, el **UID** (*User ID*), y cada grupo el suyo, el **GID** (*Group ID*): el sistema trabaja con esos números, y los nombres son solo para las personas. El **administrador** se llama **root** y su UID es el **0**. El primer proceso que arranca el kernel al encender el equipo es **init**, con el **PID 1**: es el padre de todos los demás y el que pone en marcha los servicios. En RHEL y en casi todas las distribuciones actuales, init es **systemd**. Por eso es falso que «init sea el proceso de arranque de un usuario»: arranca el sistema entero, no la sesión de nadie.

## Los servicios: systemctl
Un **servicio** (o demonio) es un programa que funciona en segundo plano, sin ventana, esperando peticiones: el servidor web, la base de datos, el SSH. En las distribuciones actuales los gestiona **systemd**, y se manejan con la orden \`systemctl\` seguida de una acción y del nombre del servicio:
- \`systemctl status nginx\` muestra si está activo, desde cuándo y sus últimos mensajes.
- \`systemctl start nginx\` lo **arranca ahora**; \`stop\` lo para.
- \`systemctl restart nginx\` lo **reinicia** (lo para y lo vuelve a arrancar), por ejemplo tras cambiar su configuración. Si el servicio se llama \`tomcat9.service\`, se reinicia con \`systemctl restart tomcat9\`: el sufijo \`.service\` es opcional.
- \`systemctl enable nginx\` hace que **arranque automáticamente al encender** el servidor; \`disable\` lo quita del arranque.

**Trampa típica**: \`start\` y \`enable\` son cosas distintas. \`start\` lo arranca ahora, pero tras reiniciar el servidor no volverá; \`enable\` lo deja configurado para el arranque, pero no lo arranca en ese momento. Para las dos cosas a la vez existe \`systemctl enable --now nginx\`.

## Los puertos en escucha: ss
Un servicio de red **escucha** en un puerto (el 80 para la web) a la espera de conexiones. \`ss\` (*socket statistics*) lista las conexiones y puertos del sistema. Con \`ss -ltn\` pides los que están en escucha (**l**, *listening*), solo **TCP** (**t**) y en formato **numérico** (**n**: el puerto como 80 y no como «http»). Es la forma rápida de comprobar si nginx está atendiendo. (La orden antigua equivalente era \`netstat -ltn\`.)

## La tabla de rutas: ip route
La **tabla de rutas** dice por dónde debe salir cada paquete según su destino. En Linux moderno se consulta con \`ip route show\` (o \`ip route\` a secas). Y \`ip route get 10.30.20.30\` va más allá: dice qué ruta **efectiva** usaría el kernel para llegar a esa IP concreta, con la **interfaz** de red y el **siguiente salto** (el router al que se entrega). **Trampa**: \`route print\` y \`tracert\` son órdenes de **Windows**.

## Copias comprimidas: tar
\`tar\` empaqueta muchos ficheros en uno solo, y puede además comprimirlo. Sus opciones se escriben juntas:
- **c**: crear un paquete nuevo (para extraer se usa **x**);
- **z**: comprimirlo con gzip, por eso el resultado acaba en \`.tar.gz\`;
- **f**: el siguiente argumento es el nombre del fichero que se crea.

\`tar -czf config_backup.tar.gz /srv/app/config/\` crea la copia de esa carpeta. Fíjate en el orden: **primero el fichero destino** y después lo que se copia. Es la misma respuesta que la del supuesto de 2019, que pedía la copia comprimida con gzip de la carpeta de un usuario: \`tar -czf TEMAS.tar.gz /home/opositor/temas/\`. Las opciones falsas cambiaban la **c** por la **x** (eso **extrae**), ponían la **j** (que comprime con **bzip2**, no con gzip) o daban la vuelta al orden de los argumentos. Para ver qué hay dentro de una copia sin extraerla se usa la **t**: \`tar -tzf TEMAS.tar.gz\`.

## Varios dominios en un servidor: VirtualHost
Un mismo servidor web puede servir **varias webs con dominios distintos**: son los **hosts virtuales**. En **Apache 2.4** cada uno se declara con un bloque **\`<VirtualHost>\`**, con el dominio que atiende (\`ServerName\`) y la carpeta de sus páginas (\`DocumentRoot\`):
\`\`\`
<VirtualHost *:80>
    ServerName intranet.sgi.es
    DocumentRoot /var/www/intranet
</VirtualHost>
\`\`\`
Apache mira el nombre que pide el navegador (la cabecera Host de HTTP) y elige el bloque que le corresponde. «VirtualMachine», «VirtualDomain» o «VirtualIp» no son directivas de Apache. En nginx, lo mismo se consigue con varios bloques \`server\`, cada uno con su \`server_name\`.`,
    setup: {
      cwd: H,
      files: {
        '/srv/app/config/app.properties': 'db.host=10.30.20.30\ndb.port=3306\n',
        '/srv/app/config/logging.properties': 'level=INFO\n',
      },
    },
    objectives: [
      { label: 'Consulta la versión del kernel', check: ranCmd('uname', (a) => a.includes('-r') || a.includes('-a')) },
      { label: 'Muestra el nombre completo cualificado (FQDN) del servidor', check: ranCmd('hostname', (a) => a.includes('-f') || a.includes('--fqdn')) },
      { label: 'Haz que nginx arranque automáticamente al iniciar el servidor', check: serviceIs('nginx', { enabled: true }) },
      { label: 'Arranca nginx ahora y comprueba que escucha en el puerto 80 (ss -ltn)', check: all(serviceIs('nginx', { active: true }), ranCmd('ss', (a) => a.slice(1).some((x) => x.includes('l')))) },
      { label: 'Averigua por qué ruta llega web01 a db01 (10.30.20.30)', check: ranCmd('ip', (a) => a.includes('get') && a.includes('10.30.20.30')) },
      { label: 'Haz una copia config_backup.tar.gz de /srv/app/config/', check: all(exists(`${H}/config_backup.tar.gz`, 'file'), fileContains(`${H}/config_backup.tar.gz`, 'TARGZ:')) },
    ],
    hints: [
      'uname -r · hostname -f',
      'sudo systemctl enable nginx',
      'sudo systemctl start nginx y después ss -ltn',
      'ip route get 10.30.20.30',
      'tar -czf config_backup.tar.gz /srv/app/config/',
    ],
    exam: ['tai2024A-S2-10', 'tai2025A-S2-5', 'tai2025A-S2-6', 'tai2025A-S2-11', 'tai2025A-S2-13', 'tai2025A-S2-15', 'tai2025X-S2-10', 'tai2025X-S2-3', 'tai2019-S2-9', 'tai2022-P62', 'tai2022-S2-16'],
  },
  {
    id: 'lx-procesos',
    type: 'terminal',
    title: 'Procesos, journalctl y kill',
    summary: 'Por qué no arranca un servicio: el diario de systemd, quién ocupa el puerto y cómo terminar un proceso.',
    exam: ['tai2025X-S2-14'],
    body: `La aplicación de becas de **web01** es el servicio \`becas\` y escucha en el puerto **8080**. Esta mañana no arranca, y además el servidor va lentísimo. Vas a resolver los dos problemas con las herramientas que se usan en cualquier servidor real.

## Cuando un servicio no arranca: journalctl
\`systemctl start becas\` solo te dirá algo como «Job for becas.service failed»: que ha fallado, pero no por qué. El **porqué** está en el **diario** (*journal*) de systemd, el registro centralizado donde todos los servicios dejan sus mensajes. Se consulta con \`journalctl\`, y sus opciones sirven para filtrar:
\`\`\`
journalctl -u becas          # solo las entradas de esa unidad (servicio)
journalctl -u nginx -n 50    # las 50 últimas líneas de nginx
journalctl -xeu becas        # salta al final (-e) y añade explicaciones (-x)
journalctl -p err            # solo los errores, de todo el sistema
journalctl -f                # en directo, como tail -f
\`\`\`
- \`-u\` (*unit*) elige el servicio.
- \`-n\` dice **cuántas líneas** del final mostrar. El examen preguntó cómo ver las 50 últimas de nginx: \`journalctl -u nginx -n 50\`.

\`systemctl status becas\` también enseña las últimas líneas del diario de ese servicio, y suele bastar para ver el error.

## Quién ocupa un puerto
Dos programas no pueden escuchar a la vez en el mismo puerto. Si otro proceso ya tiene el 8080, \`becas\` no puede arrancar. \`ss -ltnp\` añade a la lista de puertos en escucha la columna **Process**: qué programa los ocupa y su **PID**. Sin \`sudo\` solo verás los procesos que son tuyos.

## Procesos: ps y top
Un **proceso** es un programa en ejecución, y cada uno tiene un número único, el **PID** (*process identifier*).
- \`ps aux\` lista **todos** los procesos, con su usuario, PID, porcentaje de CPU (%CPU) y de memoria (%MEM). \`ps -ef\` es una variante con otro formato (el estilo de los Unix System V).
- \`ps aux --sort=-%cpu\` los ordena por consumo de CPU, de más a menos (el \`-\` significa descendente). \`top\` muestra lo mismo en directo, refrescándose cada pocos segundos.

## Terminar un proceso: kill
\`kill\` envía una **señal** a un proceso, un aviso que le dice qué hacer:
- \`kill PID\` envía **SIGTERM** (la señal 15): le **pide** que termine de forma ordenada, cerrando ficheros y guardando lo que tenga pendiente.
- \`kill -9 PID\` envía **SIGKILL**: el kernel lo **mata en seco**, sin darle opción a limpiar nada. Úsalo solo si el primero no funciona.

Solo puedes terminar tus propios procesos; los de otros usuarios necesitan \`sudo\`.`,
    setup: {
      services: { becas: { description: 'Aplicación de becas', active: false, enabled: true, port: 8080, cmd: '/usr/bin/java -jar /srv/becas/becas.jar' } },
      procs: [
        { pid: 2211, user: 'alumno', cmd: 'python3 -m http.server 8080', cpu: 0.2, mem: 0.4, port: 8080 },
        { pid: 2245, user: 'alumno', cmd: 'python3 /home/alumno/informe.py', cpu: 97.8, mem: 3.1 },
      ],
      files: { [`${H}/informe.py`]: 'while True:\n    pass  # ¡un bucle infinito!\n' },
    },
    objectives: [
      { label: 'Intenta arrancar el servicio becas', check: ranCmd('systemctl', (a) => /^(re)?start$/.test(a[1] ?? '') && /^becas/.test(a[2] ?? '')) },
      { label: 'Lee en el diario de systemd por qué ha fallado', check: ranCmd('journalctl', (a) => a.join(' ').includes('becas')) },
      { label: 'Averigua qué proceso ocupa el puerto 8080 (ss -ltnp)', check: ranCmd('ss', (a) => a.slice(1).some((x) => /^-\w*p/.test(x))) },
      { label: 'Termina ese proceso con kill', check: (sh) => !sh.procs.some((p) => p.pid === 2211) },
      { label: 'Arranca becas y comprueba que queda activo', check: serviceIs('becas', { active: true }) },
      { label: 'Localiza el proceso que se come la CPU (top o ps aux --sort=-%cpu) y termínalo', check: all((sh) => !sh.procs.some((p) => p.pid === 2245), any(ranCmd('top'), ranCmd('ps', (a) => a.some((x) => x.includes('cpu'))))) },
    ],
    hints: [
      'sudo systemctl start becas',
      'journalctl -u becas (o journalctl -xeu becas): busca «Address already in use»',
      'ss -ltnp → el PID aparece en users:(("python3",pid=…))',
      'kill 2211 · sudo systemctl start becas · systemctl status becas',
      'ps aux --sort=-%cpu (o top) y luego kill con el PID de informe.py',
    ],
    curiosity: 'El PID 1 es systemd, el primer proceso que arranca el kernel y padre de todos los demás. Si muriera, el sistema entero se detendría: por eso ni root puede matarlo con kill.',
  },
  {
    id: 'lx-red',
    type: 'terminal',
    title: 'Diagnosticar la red y abrir el cortafuegos',
    summary: 'ping, traceroute, ss y firewall-cmd --add-port: de «no llega» a la causa.',
    body: `Los usuarios de la red **10.30.16.0/20** dicen que no pueden abrir la nueva aplicación de **web01** (\`https://web01:8443\`). Vas a diagnosticarlo **de abajo arriba**, capa a capa, como se hace en la realidad: primero si hay red, luego por dónde va, después si el servicio escucha y, al final, si el cortafuegos lo deja pasar.

## 1. ¿Hay red? ping
\`ping\` envía paquetes **ICMP** de eco (ICMP es un protocolo de control que acompaña a IP; el «eco» es un mensaje que pide «devuélveme esto») y mide cuánto tardan en volver.
\`\`\`
ping -c 3 172.19.50.1       # la puerta de enlace
ping -c 3 db01              # por nombre: comprueba también la resolución (/etc/hosts o DNS)
\`\`\`
En Linux, \`ping\` **no se para solo**: sigue hasta que pulsas Ctrl+C. Con \`-c\` (*count*) indicas cuántos paquetes enviar. (En Windows envía 4 y para, y el número se cambia con \`-n\`.)

Ojo: que un equipo no responda al ping **no** demuestra que esté caído, porque muchos cortafuegos bloquean ICMP. Y hacer ping a un **nombre** comprueba dos cosas a la vez: que el nombre se traduce a IP y que esa IP responde.

## 2. ¿Por dónde va? traceroute
\`traceroute 10.30.16.45\` lista los **routers** (los saltos) que atraviesan los paquetes hasta el destino. Un salto con \`* * *\` no ha respondido; si a partir de uno ya no contesta nadie, el problema está ahí. En Windows la orden se llama \`tracert\`.

## 3. ¿Escucha el servicio? ss y nc
\`ss -ltn\` muestra los puertos TCP en escucha en la propia máquina. Si la aplicación no aparece, el problema es del servicio, no de la red.

Desde **otra** máquina se comprueba con **netcat** (\`nc\`), la navaja suiza de las conexiones: \`nc -vz 10.30.20.30 3306\` intenta abrir una conexión TCP a ese puerto y dice si lo ha conseguido, sin enviar datos (**-z**, modo de exploración) y explicando el resultado (**-v**, *verbose*). Es una prueba de **capa 4** (transporte): sirve para saber si llegas al puerto de MySQL sin tener instalado el cliente de MySQL. El supuesto de 2025 lo preguntó tal cual.

## 4. ¿Lo deja pasar el cortafuegos? firewall-cmd
Si el servicio escucha pero desde fuera no se llega, el culpable suele ser el **cortafuegos** (*firewall*), el filtro que decide qué conexiones entran. En RHEL es **firewalld**, y se maneja con \`firewall-cmd\`:
- \`firewall-cmd --list-all\` muestra lo que está permitido en la zona activa.
- Para abrir un **puerto** concreto (en lugar de un servicio con nombre, como \`--add-service=https\`):
\`\`\`
sudo firewall-cmd --permanent --add-port=8443/tcp
sudo firewall-cmd --reload
\`\`\`
\`--permanent\` guarda la regla para que sobreviva a un reinicio, pero **no la aplica todavía**; \`--reload\` recarga la configuración y la pone en marcha. Hacen falta los dos pasos.

Para la tabla de rutas, recuerda de la lección anterior: \`ip route show\` en Linux; \`route print\` es de Windows.`,
    setup: {
      services: { becas: { description: 'Aplicación de becas (HTTPS)', active: true, enabled: true, port: 8443 } },
      setup: (sh) => {
        sh.net.remote['10.30.16.45'] = { name: 'pc-usuario', ports: [] };
        sh.net.remote['10.30.20.99'] = { name: 'app02', ports: [], icmp: false };
      },
    },
    objectives: [
      { label: 'Comprueba con 3 pings que responde la puerta de enlace (172.19.50.1)', check: ranCmd('ping', (a) => a.includes('172.19.50.1') && a.some((x) => /^-c/.test(x))) },
      { label: 'Haz ping a db01 por su nombre', check: ran(/^ping .*\bdb01\b/) },
      { label: 'Averigua con traceroute por qué router se llega a la red de usuarios (10.30.16.45)', check: ranCmd('traceroute', (a) => a.includes('10.30.16.45')) },
      { label: 'Comprueba que la aplicación escucha en el puerto 8443', check: ranCmd('ss', (a) => a.slice(1).some((x) => x.includes('l'))) },
      { label: 'Abre 8443/tcp en firewalld, de forma permanente y en caliente', check: (sh) => ['runtime', 'permanent'].every((k) => sh.firewall[k].ports.includes('8443/tcp')) },
    ],
    hints: [
      'ping -c 3 172.19.50.1',
      'ping -c 3 db01',
      'traceroute 10.30.16.45',
      'ss -ltn',
      'sudo firewall-cmd --permanent --add-port=8443/tcp y después sudo firewall-cmd --reload',
    ],
    curiosity: 'traceroute funciona con un truco: envía paquetes con TTL 1, 2, 3… Cada router resta 1 al TTL y, cuando llega a 0, descarta el paquete y avisa con un ICMP «Time Exceeded». Esos avisos son los que van dibujando el camino.',
    exam: ['tai2025A-S2-5', 'tai2025A-S2-12'],
  },
  {
    id: 'lx-disco',
    type: 'terminal',
    title: 'Disco lleno y fsck',
    summary: 'df -h, du -sh, vaciar un log y reparar una partición con fsck -y (examen 2024).',
    body: `Llegan dos avisos del servidor: **/var está casi lleno** y, tras un reinicio, **la partición de la web de profesores (/dev/sda8) no se ha montado** por errores. Primero hay que liberar espacio y después reparar el disco.

## Cuánto espacio queda: df
\`df\` (*disk free*) muestra cada **sistema de ficheros montado** (cada disco o partición que está en uso) con su tamaño, lo usado, lo disponible y el **porcentaje de uso**. Con \`-h\` (*human*) las cifras salen en unidades legibles (G, M) en vez de en bloques.

## Qué ocupa tanto: du
\`du\` (*disk usage*) dice **cuánto ocupa** una carpeta. Con \`-s\` da el total de cada elemento en vez de listar cada fichero, y con \`-h\`, en unidades legibles. Para encontrar al culpable se va bajando: \`du -sh /var/*\`, luego \`du -sh /var/log/*\`, y así hasta dar con el fichero enorme.

Para recuperar el espacio de un log gigante, lo más seguro es **vaciarlo** sin borrarlo:
\`\`\`
sudo truncate -s 0 /var/log/becas/debug.log
\`\`\`
\`truncate -s 0\` deja el fichero con tamaño cero. ¿Por qué no \`rm\`? Porque si lo borras mientras el servicio lo tiene abierto, el espacio **no se libera** hasta que el servicio se reinicia: el fichero desaparece de la carpeta, pero el proceso lo sigue usando.

## Reparar un sistema de ficheros: fsck
Un apagado brusco puede dejar inconsistente la estructura interna de un sistema de ficheros, y entonces el sistema se niega a montarlo. \`fsck\` (*file system check*) lo **comprueba y lo repara**:
- El sistema de ficheros debe estar **desmontado**: reparar algo que se está usando lo destrozaría.
- Sin opciones, \`fsck\` **pregunta** antes de cada reparación. Con \`-y\` responde «sí» a todo y repara de forma **automática**, que es lo que se hace en un servidor (y lo que pidió el supuesto de 2024: \`fsck -y /dev/sda8\`). Con \`-n\` solo revisa, sin tocar nada.
- Su **código de salida** (el número que devuelve al terminar) dice cómo ha ido: **0** estaba limpio, **1** había errores y se han corregido, **4** quedan errores sin corregir.

## Montarlo de nuevo: mount
**Montar** es enganchar un sistema de ficheros a una carpeta del árbol, para que su contenido aparezca ahí. \`mount /dev/sda8 /srv/profesores\` lo monta en esa carpeta. Si la partición está declarada en **/etc/fstab** (el fichero que lista lo que se monta al arrancar), basta con \`mount /srv/profesores\` o con \`mount -a\`, que monta todo lo que falte de esa lista.`,
    setup: {
      dirs: ['/srv/profesores'],
      files: {
        '/var/log/becas/debug.log': { content: '2026-11-10 09:00:00 DEBUG petición recibida…\n', size: 9.8 * 1024 ** 3 },
        '/var/log/becas/app.log': { content: '2026-11-10 09:00:00 INFO arranque\n', size: 120 * 1024 ** 2 },
        '/var/log/messages': { content: 'Nov 10 09:00:01 web01 systemd[1]: Started Session 12 of user alumno.\n', size: 48 * 1024 ** 2 },
        '/etc/fstab': '/dev/mapper/rhel-root   /                xfs   defaults  0 0\n/dev/mapper/rhel-var    /var             xfs   defaults  0 0\n/dev/sda8               /srv/profesores  ext4  defaults  0 2\n',
      },
      setup: (sh) => {
        sh.storage.disks[0] = { name: 'sda', size: 120, parts: [{ name: 'sda1', size: 1 }, { name: 'sda2', size: 99 }, { name: 'sda8', size: 20 }] };
        sh.storage.fss.push({ dev: '/dev/sda8', type: 'ext4', size: 20, used: 3.2, mount: null, errors: 3 });
        sh.journal.push({ t: 'nov 10 09:00:04', unit: 'systemd', ident: 'systemd-fsck[612]', prio: 3, msg: '/dev/sda8 contiene un sistema de ficheros con errores: REPARACIÓN MANUAL necesaria (ejecute fsck manualmente).' });
      },
    },
    objectives: [
      { label: 'Mira el espacio de cada sistema de ficheros en formato legible', check: ranCmd('df', (a) => a.slice(1).some((x) => /^-\w*h/.test(x))) },
      { label: 'Encuentra con du qué ocupa tanto dentro de /var/log', check: ranCmd('du', (a) => a.some((x) => x.startsWith('/var/log'))) },
      { label: 'Deja /var por debajo del 80 % de uso', check: (sh) => fsUsage(sh, '/var').pct < 80 },
      { label: 'Repara /dev/sda8 sin que fsck te pregunte nada', check: (sh) => sh.storage.fss.find((f) => f.dev === '/dev/sda8').errors === 0 },
      { label: 'Monta /dev/sda8 en /srv/profesores', check: (sh) => sh.storage.fss.find((f) => f.dev === '/dev/sda8').mount === '/srv/profesores' },
    ],
    hints: [
      'df -h',
      'du -sh /var/log/* y después du -sh /var/log/becas/*',
      'sudo truncate -s 0 /var/log/becas/debug.log (y df -h para comprobarlo)',
      'sudo fsck -y /dev/sda8',
      'sudo mount /dev/sda8 /srv/profesores (o sudo mount -a, que lee /etc/fstab)',
    ],
    curiosity: 'El último campo de cada línea de /etc/fstab dice en qué orden pasa fsck al arrancar: 1 para la raíz, 2 para el resto y 0 para no revisarla nunca. Los XFS llevan 0 porque su reparación es otra herramienta, xfs_repair.',
    exam: ['tai2024A-S2-2'],
  },
  {
    id: 'lx-lvm',
    type: 'terminal',
    title: 'Ampliar un volumen LVM en caliente',
    summary: 'pvs, vgs, lvs, lvextend y xfs_growfs: el supuesto de db01 (examen 2025).',
    body: `Estás en **db01** (RHEL 8.8). La carpeta \`/contenido\` está casi llena y hay que ampliarla a **600 GiB** sin parar el servicio, sin cambiar el punto de montaje y sin añadir discos. Con particiones normales sería casi imposible; con **LVM** es una tarea de dos órdenes.

## Qué es LVM
**LVM** (*Logical Volume Manager*, gestor de volúmenes lógicos) es una capa entre los discos físicos y los sistemas de ficheros. En vez de formatear directamente una partición, se juntan los discos en un «saco» de espacio y de ahí se reparten volúmenes del tamaño que se quiera, que pueden **crecer** después sin tocar particiones. Tiene tres capas:
1. **PV** (*physical volume*, volumen físico): un disco o una partición que aporta su espacio a LVM. Se listan con \`pvs\`.
2. **VG** (*volume group*, grupo de volúmenes): el saco que junta el espacio de uno o varios PV. \`vgs\` muestra su tamaño y, en la columna **VFree**, el espacio **libre** todavía sin repartir.
3. **LV** (*logical volume*, volumen lógico): un trozo del VG que se formatea y se monta como si fuera un disco. Se listan con \`lvs\`, y su ruta es \`/dev/<grupo>/<volumen>\`, por ejemplo \`/dev/vg_datos/lv_contenido\`.

La ventaja: un LV puede ampliarse **mientras haya espacio libre en su VG**, y si no lo hay, se añade otro disco al VG.

## Ampliar son DOS pasos
Un volumen y el sistema de ficheros que lleva dentro son cosas distintas, como una caja y el mueble que has montado dentro de ella. Primero se agranda la caja y después el mueble:
\`\`\`
sudo lvextend -L 600G /dev/vg_datos/lv_contenido    # 1. el volumen lógico
sudo xfs_growfs /contenido                           # 2. el sistema de ficheros
\`\`\`
- En \`lvextend\`, \`-L 600G\` fija el **tamaño final**; \`-L +100G\` **suma** esa cantidad; \`-l +100%FREE\` usa todo lo libre del grupo.
- Tras el paso 1, \`df\` **sigue diciendo 500G**: el sistema de ficheros no se entera de que tiene más sitio hasta el paso 2. Con \`lvextend -r\` se hacen los dos a la vez.
- **XFS** (el sistema de ficheros por defecto de RHEL) se amplía **montado y en uso** con \`xfs_growfs\`, pero **no se puede reducir**. Para ext4 la herramienta es \`resize2fs\`.

No hacen falta instantáneas (*snapshots*), ni \`fsck\`, ni desmontar: es una **ampliación en línea**. Esa es exactamente la secuencia que pedía la pregunta de reserva del supuesto de 2025: extender el volumen lógico y después ampliar en línea el XFS.`,
    setup: {
      dirs: ['/contenido'],
      setup: (sh) => {
        sh.system.host = 'db01';
        sh.hostCtx.host = 'db01';
        const st = sh.storage;
        st.disks.push({ name: 'sdb', size: 700, parts: [] });
        st.pvs.push({ dev: '/dev/sdb', vg: 'vg_datos', size: 700 });
        st.lvs.push({ vg: 'vg_datos', name: 'lv_contenido', size: 500 });
        st.fss.push({ dev: '/dev/mapper/vg_datos-lv_contenido', type: 'xfs', size: 500, used: 471, mount: '/contenido' });
      },
    },
    objectives: [
      { label: 'Comprueba cuánto espacio queda en /contenido', check: ranCmd('df') },
      { label: 'Mira los volúmenes LVM y el espacio libre de vg_datos', check: any(ranCmd('vgs'), ranCmd('lvs'), ranCmd('pvs')) },
      { label: 'Amplía el volumen lógico lv_contenido a 600 GiB', check: (sh) => sh.storage.lvs.find((l) => l.name === 'lv_contenido').size === 600 },
      { label: 'Amplía en línea el sistema de ficheros XFS de /contenido', check: (sh) => fsUsage(sh, '/contenido').size === 600 },
      { label: 'Comprueba con df que /contenido ya tiene 600G', check: (sh) => fsUsage(sh, '/contenido').size === 600 && sh.log.at(-1)?.cmds.some((c) => (c[0] === 'sudo' ? c[1] : c[0]) === 'df') },
    ],
    hints: [
      'df -h /contenido',
      'sudo vgs (VFree: 200g) y sudo lvs',
      'sudo lvextend -L 600G /dev/vg_datos/lv_contenido (y fíjate en que df aún dice 500G)',
      'sudo xfs_growfs /contenido',
      'df -h /contenido',
    ],
    curiosity: 'Con «lvextend -r» LVM llama él solo a la herramienta del sistema de ficheros que toque (xfs_growfs o resize2fs). Es la forma más segura de no olvidarse del segundo paso.',
    exam: ['tai2025A-S2R5'],
  },
  {
    id: 'lx-cron',
    type: 'concept',
    title: 'Tareas programadas con cron',
    summary: 'Leer una línea de crontab sin equivocarse (pregunta del examen 2025).',
    body: `**cron** es el servicio de Linux que ejecuta tareas automáticamente en fechas y horas fijas: copias de seguridad nocturnas, limpieza de logs, informes de cada lunes… Cada usuario tiene su propia lista de tareas, llamada **crontab** (tabla de cron). Se edita con \`crontab -e\` y se consulta con \`crontab -l\`.

## Los cinco campos
Cada línea de la crontab es una tarea. Empieza con **5 campos de tiempo**, separados por espacios, y después va la orden que hay que ejecutar:

\`\`\`
┌──────── minuto        (0-59)
│ ┌────── hora          (0-23)
│ │ ┌──── día del mes   (1-31)
│ │ │ ┌── mes           (1-12)
│ │ │ │ ┌ día de semana (0-7, 0 y 7 = domingo)
│ │ │ │ │
0 5 8 11 *  /usr/local/bin/backup.sh
\`\`\`

La tarea se ejecuta cuando **todos** los campos coinciden con la fecha y hora actuales. Un asterisco \`*\` significa «cualquiera», es decir, ese campo no pone condiciones.

La línea de arriba se lee campo a campo: minuto 0, hora 5, día 8, mes 11 (noviembre) y cualquier día de la semana. Es decir, **el 8 de noviembre a las 05:00**. Es exactamente la pregunta del examen de 2025.

## Rangos, listas e intervalos
Además de un número o un asterisco, cada campo admite:
- un **rango** con guion: \`1-5\` en el día de la semana es de lunes a viernes;
- una **lista** con comas: \`0,6\` es sábado y domingo;
- un **intervalo** con barra: \`*/15\` en los minutos significa «cada 15 minutos» (en el 0, el 15, el 30 y el 45).

Más ejemplos:
- \`30 2 * * *\` → todos los días a las 02:30.
- \`45 23 * * *\` → todos los días a las 23:45.
- \`0 9 * * 1-5\` → de lunes a viernes a las 09:00.
- \`*/10 * * * *\` → cada 10 minutos.
- \`0 0 1 * *\` → el día 1 de cada mes a medianoche.

## La trampa
Lo natural es leer la hora como «horas y minutos», pero cron lo pone al revés: **primero los minutos y después la hora**. \`0 5\` son las **05:00**, no las 00:05. Para escribir «a las 23:45» hay que poner \`45 23\`.`,
    quiz: [
      {
        q: '¿Cuándo se ejecuta «0 5 8 11 *»?',
        options: ['A las 00:05 del 11 de agosto', 'A las 05:00 del 8 de noviembre', 'A las 05:00 del 11 de agosto', 'A las 00:05 del 8 de noviembre'],
        answer: 1,
        why: 'minuto 0, hora 5, día 8, mes 11.',
      },
      {
        q: '¿Qué línea ejecuta una tarea todos los días a las 23:45?',
        options: ['23 45 * * *', '45 23 * * *', '* * 23 45 *', '45 23 1 * *'],
        answer: 1,
        why: 'Primero el minuto (45) y después la hora (23).',
      },
      {
        q: '¿Qué significa «*/10 * * * *»?',
        options: ['A las 10:00 cada día', 'Cada 10 minutos', 'El día 10 de cada mes', 'Cada 10 horas'],
        answer: 1,
        why: '*/N en el campo de minutos significa «cada N minutos».',
      },
    ],
    exam: ['tai2025A-P61'],
  },
  lxCronCalc,
  {
    id: 'lx-paquetes',
    type: 'terminal',
    title: 'Instalar software y programar tareas',
    summary: 'dnf (y su equivalente apt) y crontab: instala rsync y programa la copia nocturna.',
    exam: ['tai2019-P59'],
    body: `Hay que dejar programada una copia de seguridad nocturna con el script \`backup.sh\`, que usa **rsync** (un programa que copia carpetas transfiriendo solo lo que ha cambiado). Primero hay que comprobar si rsync está instalado e instalarlo si falta, y después programar la tarea.

## Paquetes y gestores de paquetes
En Linux, el software no se instala descargando un instalador de una web: se instala en forma de **paquetes** (ficheros que contienen el programa, su configuración y la lista de otros paquetes que necesita, sus **dependencias**) desde unos **repositorios**, servidores oficiales de la distribución. Un **gestor de paquetes** se encarga de buscarlos, descargarlos con sus dependencias e instalarlos. Cuál se usa depende de la familia de la distribución:

| | RHEL, Rocky, Fedora | Debian, Ubuntu |
|---|---|---|
| Gestor | \`dnf\` (antes \`yum\`) | \`apt\` (o \`apt-get\`) |
| Formato de paquete | \`.rpm\` | \`.deb\` |
| Instalar | \`dnf install -y x\` | \`apt update\` y \`apt install -y x\` |
| Quitar | \`dnf remove x\` | \`apt remove x\` |
| ¿Está instalado? | \`dnf list installed x\` | \`apt list --installed x\` |

Instalar y quitar programas necesita **root**, así que se antepone \`sudo\`. La opción \`-y\` contesta «sí» a la pregunta de confirmación, imprescindible en scripts que no tienen a nadie delante.

## apt update frente a apt upgrade
Es la confusión más preguntada en Debian/Ubuntu:
- \`apt update\` **no actualiza ningún programa**: descarga de todas las fuentes configuradas (los repositorios) **la lista de paquetes disponibles** y sus versiones. Si no lo haces nunca, \`apt install\` puede responder *Unable to locate package*, porque no conoce el paquete.
- \`apt upgrade\` **instala** las versiones nuevas de los paquetes que ya tienes, según esa lista.

Por eso lo habitual es ejecutar los dos seguidos: \`apt update && apt upgrade\`.

## Programar la tarea con crontab
Ya sabes leer una línea de cron (lección anterior). Para manejar tu crontab:
- \`crontab -l\` la muestra; \`crontab -e\` la abre en el editor de texto; \`crontab -r\` la **borra** entera.
- Sin editor (como aquí, o dentro de un script), se instala desde una tubería: \`crontab -\` lee la tabla de lo que le llega por la entrada.
\`\`\`
echo "30 2 * * * /home/alumno/backup.sh" | crontab -
\`\`\`
Cuidado: eso **sustituye** la crontab entera por esa única línea; si ya tenías otras tareas, se pierden.`,
    setup: {
      files: { [`${H}/backup.sh`]: { content: '#!/bin/bash\nrsync -a /srv/app/ /backup/app/\n', mode: '755' } },
    },
    objectives: [
      { label: 'Comprueba si rsync está instalado', check: any(ranCmd('dnf', (a) => a.includes('list') || a.includes('info')), ranCmd('yum', (a) => a.includes('list') || a.includes('info')), ranCmd('rpm')) },
      { label: 'Instálalo sin que dnf te pida confirmación', check: (sh) => sh.packages.installed.includes('rsync') },
      { label: 'Programa backup.sh en tu crontab todos los días a las 02:30', check: (sh) => /^30 2 \* \* \* \S*backup\.sh/m.test(sh.crontabs.alumno ?? '') },
      { label: 'Comprueba tu crontab', check: (sh) => Boolean(sh.crontabs.alumno) && sh.log.some((e) => e.code === 0 && /^crontab -l/.test(e.line)) },
    ],
    hints: [
      'dnf list installed rsync',
      'sudo dnf install -y rsync',
      'echo "30 2 * * * /home/alumno/backup.sh" | crontab -',
      'crontab -l',
    ],
    curiosity: 'dnf significa «Dandified YUM»: es la reescritura de yum que estrenó Fedora y que RHEL usa desde la versión 8. Por compatibilidad, la orden yum sigue existiendo y llama a dnf.',
  },
];
