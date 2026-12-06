// Ruta «Docker y contenedores»: de «qué es un contenedor» al ciclo de vida
// completo que pregunta el examen (pull, run, ps, logs, exec, stop/kill, rm,
// rmi), construir imágenes propias con un Dockerfile, levantar varios
// servicios con Docker Compose y una introducción a Kubernetes. Las
// prácticas usan el Docker simulado de engine/terminal/docker.js y compose.js.

import {
  ranCmd,
  imageExists,
  imageMissing,
  containerExists,
  noContainer,
  containerFileContains,
  wasInsideContainer,
  backOnHost,
  ran,
  all,
} from './_helpers.js';

const H = '/home/alumno';
const BECAS_HTML = '<!DOCTYPE html>\n<html lang="es">\n<head><title>Becas</title></head>\n<body>\n  <h1>Convocatoria de becas 2026</h1>\n  <p>Plazo de solicitud: del 1 al 30 de diciembre.</p>\n</body>\n</html>\n';

// Algún curl cuya respuesta contiene el texto.
const curlShowed = (text) => (sh) => sh.log.some((e) => e.cmds.some((c) => c[0] === 'curl') && e.out.includes(text));

export const docker = [
  {
    id: 'dk-conceptos',
    type: 'concept',
    title: '¿Qué es un contenedor?',
    summary: 'Imágenes, contenedores, máquinas virtuales e hipervisores.',
    body: `Imagina que desarrollas una aplicación en tu portátil y funciona; la instalas en el servidor y falla, porque allí hay otra versión de Java o falta una biblioteca. Es el clásico «en mi máquina funciona». La **virtualización** y los **contenedores** nacieron para resolver este tipo de problemas, y para aprovechar mejor los servidores. Esta lección explica las dos ideas y en qué se diferencian, que es lo que pregunta el examen.

## Virtualización y máquinas virtuales
**Virtualizar** es crear, mediante software, una versión simulada de algo físico. Una **máquina virtual** (VM) es un ordenador completo simulado dentro de otro: tiene su procesador, su memoria y sus discos virtuales, y en ella se instala **su propio sistema operativo**, llamado **invitado** (*guest*). El ordenador real que la aloja es el **anfitrión** (*host*).

Su gran ventaja es que un solo servidor físico puede alojar muchas VM independientes, así que se **aprovecha mucho mejor el hardware** que ya se tiene: en lugar de diez servidores casi ociosos, uno bien usado. Por eso la virtualización **reduce** la inversión en hardware, no la aumenta, y tampoco exige un hardware especial. Esa fue la afirmación falsa que hubo que detectar en el examen de 2022. Otras ventajas: se crean y se copian en minutos, y se pueden mover de un servidor a otro.

## Hipervisores
El software que crea y ejecuta las máquinas virtuales, y que reparte entre ellas el hardware real, es el **hipervisor**. Hay dos tipos, y el examen los pregunta casi todos los años:
- **Tipo 1** (*bare-metal*, «sobre el metal», o nativo): se instala **directamente sobre el hardware físico**, sin ningún sistema operativo anfitrión debajo, y ejecuta encima los sistemas invitados. Es más eficiente y es lo que se usa en un centro de proceso de datos (CPD). Ejemplos: **VMware ESXi**, Microsoft **Hyper-V**, **KVM** o Xen.
- **Tipo 2** (alojado, *hosted*): es una **aplicación** más que se instala **sobre un sistema operativo** anfitrión, como cualquier otro programa. Es lo que usarías en tu portátil. Ejemplos: **VirtualBox**, **VMware Workstation** o **Parallels Desktop**.

Truco para recordarlo: el de tipo 1 es lo primero que hay encima del hardware; el de tipo 2 va en segundo lugar, después del sistema operativo.

## Imagen y contenedor
Un **contenedor** va un paso más allá: en lugar de simular un ordenador entero, **aísla una aplicación** con todo lo que necesita.
- Una **imagen** es una plantilla de **solo lectura** que contiene todo lo necesario para ejecutar una aplicación: el programa, sus bibliotecas y su configuración. Se descarga de un **registro**, un almacén de imágenes, como **Docker Hub**.
- Un **contenedor** es una imagen **en ejecución**. De una misma imagen se pueden arrancar muchos contenedores, cada uno aislado del resto.

Si lo comparas con la cocina: la imagen es la receta y el contenedor, el plato cocinado. Puedes cocinar muchos platos con la misma receta.

## Contenedor frente a máquina virtual
Es la diferencia clave:
- Una **máquina virtual** lleva **su propio sistema operativo completo**. Es pesada (ocupa gigas) y tarda en arrancar lo que tarda un ordenador.
- Un **contenedor** **comparte el kernel** (el núcleo) del sistema anfitrión y solo empaqueta la aplicación y sus bibliotecas. Es ligero (megas) y arranca en segundos.

La contrapartida es que el aislamiento de una VM es más fuerte, y que un contenedor de Linux necesita un kernel Linux debajo.

## Tecnologías de contenedores
- **Docker**: la herramienta de contenedores más popular, la que usarás en esta ruta.
- **Podman**: alternativa a Docker creada por Red Hat, que funciona **sin demonio** (sin un servicio central siempre en marcha).
- **containerd** y **CRI-O**: **motores de ejecución** (*runtimes*) de contenedores, la pieza de bajo nivel que los arranca. Kubernetes los usa por debajo.
- **Kubernetes**: **orquesta** muchos contenedores repartidos en muchas máquinas. Lo verás al final de la ruta.

**Trampa del examen**: en una de las opciones aparecían **nginx**, **Ubuntu** y **Debian**. nginx es un servidor web, y Ubuntu y Debian son distribuciones de Linux. No son tecnologías de contenedores, aunque existan imágenes con esos nombres. El trío correcto era **Docker, containerd y Podman**.

## Snapshot frente a backup
Un **snapshot** (instantánea) es una «foto» del estado completo de una VM o de un disco **en un instante concreto**, que permite volver a ese punto si algo sale mal (antes de una actualización, por ejemplo). Pero normalmente **depende del almacenamiento original**: guarda solo las diferencias desde ese momento, así que si se rompe el disco, se pierden los dos.

Un **backup** (copia de seguridad) es una **réplica independiente** de los datos, guardada aparte, con el propósito de **restaurarlos** en caso de pérdida, daño o error. Por eso un snapshot **no sustituye** a un backup.`,
    quiz: [
      {
        q: '¿Qué diferencia principal hay entre un contenedor y una máquina virtual?',
        options: [
          'El contenedor incluye su propio sistema operativo completo',
          'El contenedor comparte el kernel del anfitrión y es más ligero',
          'La máquina virtual no necesita hipervisor',
          'No hay diferencia',
        ],
        answer: 1,
        why: 'Los contenedores comparten el kernel del host; cada VM lleva su propio sistema operativo.',
      },
      {
        q: 'Un hipervisor de tipo 1 se caracteriza por…',
        options: [
          'ejecutarse como una aplicación sobre un SO anfitrión',
          'ejecutarse directamente sobre el hardware',
          'permitir una sola VM por equipo',
          'necesitar almacenamiento compartido',
        ],
        answer: 1,
        why: 'Tipo 1 = bare-metal, sobre el hardware. Tipo 2 = sobre un SO.',
      },
      {
        q: '¿Qué trío son todo tecnologías de contenedores?',
        options: ['Docker, containerd y Podman', 'Docker, CRI-O y nginx', 'Podman, Kubernetes y Ubuntu', 'Docker, Kubernetes y Debian'],
        answer: 0,
        why: 'nginx es un servidor web; Ubuntu y Debian son distribuciones Linux.',
      },
      {
        q: 'Una imagen de Docker es…',
        options: ['un contenedor en marcha', 'una plantilla de solo lectura a partir de la que se crean contenedores', 'una máquina virtual', 'una copia de seguridad'],
        answer: 1,
        why: 'La imagen es la plantilla; el contenedor es su ejecución.',
      },
    ],
    exam: ['tai2024A-P64', 'tai2025A-P62', 'tai2025A-P63', 'tai2025X-P59', 'tai2025X-P61', 'tai2022-P63'],
  },
  {
    id: 'dk-imagenes',
    type: 'terminal',
    title: 'Descargar imágenes',
    summary: 'docker pull y docker images.',
    body: `Antes de arrancar un contenedor hace falta su imagen. Las imágenes se guardan en **registros**, y el registro público por defecto es **Docker Hub**, donde están las imágenes oficiales de casi todo: nginx, MySQL, Ubuntu…

## Descargar: docker pull
\`docker pull nombre\` **descarga** una imagen del registro al equipo local. Es la respuesta del supuesto de 2025: para descargar «ImagenA» desde Docker Hub, \`docker pull ImagenA\`.

Cada imagen puede tener varias versiones, que se distinguen por su **etiqueta** (*tag*), escrita tras dos puntos. Si no indicas ninguna, Docker descarga la etiqueta \`latest\` («la última»). Para una versión concreta: \`docker pull nginx:1.27\`.

## Ver lo que tienes: docker images
\`docker images\` lista las imágenes que ya están en el equipo. Sus columnas:
- **REPOSITORY** y **TAG**: el nombre y la versión.
- **IMAGE ID**: un identificador hexadecimal único de la imagen.
- **SIZE**: lo que ocupa.

Fíjate en la diferencia de tamaño entre \`hello-world\` (unos KB: solo imprime un mensaje) y \`nginx\` (unos cientos de MB: lleva un sistema base y un servidor web completo).`,
    setup: {},
    objectives: [
      { label: 'Comprueba que todavía no tienes imágenes (docker images)', check: ranCmd('docker', (a) => a[1] === 'images') },
      { label: 'Descarga la imagen hello-world', check: imageExists('hello-world') },
      { label: 'Descarga la imagen nginx', check: imageExists('nginx') },
      {
        label: 'Vuelve a listar las imágenes y compara sus tamaños',
        check: (sh) => imageExists('nginx')(sh) && sh.log.slice(-3).some((e) => /^docker images/.test(e.line)),
      },
    ],
    hints: ['docker images', 'docker pull hello-world', 'docker pull nginx', 'docker images'],
    exam: ['tai2025A-S2-9'],
  },
  {
    id: 'dk-primer',
    type: 'terminal',
    title: 'Tu primer contenedor',
    summary: 'docker run, docker ps -a y entrar en un contenedor con -it.',
    body: `Ya tienes imágenes; ahora vas a convertirlas en contenedores. La orden central de Docker es \`docker run\`, y el examen la pregunta comparándola con otras parecidas.

## docker run
\`docker run imagen\` **crea y arranca** un contenedor nuevo a partir de una imagen, y ejecuta en él la orden que la imagen trae por defecto (o la que escribas detrás). Si la imagen no está en local, **la descarga automáticamente** primero: verás el mensaje *Unable to find image… locally* y después la descarga. Esa es justo la pregunta 64 del examen de 2025: la orden que crea, arranca, descarga si hace falta y ejecuta un comando es \`docker run\`.

Distingue tres órdenes que suenan parecido:
- \`docker run\` crea un contenedor **nuevo** y lo arranca. El supuesto de 2019 pedía «crear y arrancar» un contenedor a partir de la imagen SW2008: \`docker run SW2008\`.
- \`docker start\` arranca un contenedor que **ya existe** y estaba parado.
- \`docker exec\` ejecuta una orden dentro de un contenedor que **ya está en marcha** (lo verás en otra lección).

## Ver los contenedores: docker ps
- \`docker ps\` lista los contenedores **en marcha**.
- \`docker ps -a\` (*all*) lista **todos**, también los que ya han terminado.

\`hello-world\` imprime un mensaje y **termina**, así que no aparecerá en \`docker ps\`, pero sí en \`docker ps -a\`, con estado *Exited* (terminado).

## Entrar en un contenedor
Para abrir una terminal dentro de un contenedor nuevo: \`docker run -it ubuntu bash\`. La **-i** (interactivo) mantiene abierta la entrada para que puedas escribir, y la **-t** (*tty*, terminal) le da una pantalla de terminal. \`bash\` es la orden que se ejecuta dentro: una shell.

Verás que el prompt cambia a \`root@…\`: estás dentro de un Ubuntu aislado, como administrador de ese contenedor, sin tocar tu máquina. Explora (\`ls\`, \`cat /etc/os-release\`) y sal con \`exit\`.`,
    setup: {},
    objectives: [
      { label: 'Ejecuta un contenedor de hello-world', check: containerExists({ image: 'hello-world' }) },
      { label: 'Encuéntralo con docker ps -a (con docker ps solo no aparece)', check: ranCmd('docker', (a) => a[1] === 'ps' && a.includes('-a')) },
      { label: 'Entra en un contenedor de ubuntu con -it y ejecuta algo dentro', check: wasInsideContainer },
      { label: 'Sal del contenedor con exit', check: all(wasInsideContainer, backOnHost) },
    ],
    hints: ['docker run hello-world', 'docker ps y después docker ps -a', 'docker run -it ubuntu bash, y dentro: ls', 'exit'],
    exam: ['tai2025A-P64', 'tai2019-S2-13'],
  },
  {
    id: 'dk-servicios',
    type: 'terminal',
    title: 'Un servidor web en segundo plano',
    summary: 'docker run -d --name -p, docker ps y docker logs.',
    body: `Un servidor (web, base de datos…) **no termina**: se queda en marcha atendiendo peticiones indefinidamente. Si lo arrancas como \`hello-world\`, ocupará tu terminal hasta que lo pares. Para lanzarlo **en segundo plano** y seguir trabajando se usa la opción **-d** (*detached*, desacoplado).

Recuerda qué hace \`docker run\`, porque es lo que pregunta el examen: **crea un contenedor nuevo a partir de una imagen y lo arranca**, descargando antes la imagen si no la tienes, y ejecuta en él la orden indicada (o la que trae la imagen por defecto). No hay que confundirla con \`docker start\`, que vuelve a arrancar un contenedor **que ya existe** y está parado, ni con \`docker exec\`, que ejecuta una orden en uno **que ya está en marcha** (lo verás en la lección siguiente).

## Más opciones de docker run
- \`--name web\` le pone un **nombre** fácil de recordar, para referirte a él en otras órdenes. Si no, Docker inventa uno como *feliz_turing*.
- \`-p 8080:80\` **publica un puerto**. El contenedor tiene su propia red aislada: nginx escucha en el puerto 80, pero **dentro** del contenedor. Publicar significa que lo que llegue al puerto **8080 del anfitrión** se redirige al **80 del contenedor**. El formato es siempre **anfitrión:contenedor** (primero fuera, después dentro).

Juntándolo todo:

\`docker run -d --name web -p 8080:80 nginx\`

## Comprobarlo
- \`docker ps\` → el contenedor aparece con estado *Up* (en marcha), y la columna PORTS muestra \`0.0.0.0:8080->80/tcp\`: cualquier dirección del anfitrión, puerto 8080, hacia el 80 del contenedor.
- \`docker logs web\` → muestra lo que el servidor ha escrito en su salida al arrancar. Es la primera orden que se usa cuando un contenedor no hace lo que debe.

Pista extra: \`ss -ltn\` (de la ruta de Linux) también mostrará el puerto 8080 en escucha en el anfitrión.`,
    setup: { images: ['nginx'] },
    objectives: [
      { label: 'Arranca nginx en segundo plano, con nombre web y el puerto 8080 publicado al 80', check: containerExists({ name: 'web', image: 'nginx', port: 8080, status: 'running' }) },
      { label: 'Compruébalo con docker ps', check: ranCmd('docker', (a) => a[1] === 'ps') },
      { label: 'Consulta sus logs', check: ranCmd('docker', (a) => a[1] === 'logs') },
    ],
    hints: ['docker run -d --name web -p 8080:80 nginx', 'docker ps', 'docker logs web'],
    exam: ['tai2025A-P64'],
  },
  {
    id: 'dk-parar',
    type: 'terminal',
    title: 'Parar, matar y borrar',
    summary: 'stop frente a kill, rm frente a rmi, e IDs abreviados (examen 2025).',
    body: `Hay dos contenedores en marcha: \`web\` y uno de pruebas que está consumiendo demasiados recursos. Míralos con \`docker ps\`. Vas a pararlos y a borrarlos, y el examen pregunta la diferencia entre las órdenes que lo hacen.

## Parar: stop frente a kill
- \`docker stop contenedor\` le **pide** al proceso principal que termine **de forma ordenada**, enviándole la señal **SIGTERM** (el aviso de «termina, por favor»), para que pueda cerrar conexiones y guardar datos. Si a los 10 segundos no ha terminado, lo fuerza.
- \`docker kill contenedor\` lo **mata al instante**, con la señal **SIGKILL**, sin darle opción a nada. Es lo que pide el supuesto cuando un contenedor «debe interrumpirse **inmediatamente**».

Son las mismas señales que viste con \`kill\` en la ruta de Linux.

## Borrar: rm frente a rmi
- \`docker rm contenedor\` **elimina un contenedor**. Tiene que estar parado, o usar \`-f\` para forzarlo. En el supuesto, tras matar el contenedor 3f7 había que eliminarlo: \`docker rm 3f7\`.
- \`docker rmi imagen\` **elimina una imagen** (*rm image*). No se puede mientras algún contenedor, aunque esté parado, la use.

## Listar todos los contenedores
Un contenedor parado no desaparece: sigue existiendo, con estado *Exited*, hasta que lo borras. Para verlo hay que listar **todos**, estén o no en marcha: \`docker ps -a\`. La forma moderna y equivalente es \`docker container ls -a\`. Sin \`-a\`, solo salen los que están funcionando. Este par de órdenes ha caído en los supuestos de 2019 y de 2025.

## Truco: el ID abreviado
Cada contenedor tiene un **ID** hexadecimal largo, pero no hace falta escribirlo entero: basta con **los primeros caracteres**, siempre que no haya otro que empiece igual. \`docker kill 3f7\` funciona si solo un contenedor empieza por 3f7.`,
    setup: {
      images: ['nginx'],
      commands: ['docker run -d --name web -p 8080:80 nginx', 'docker run -d nginx'],
    },
    objectives: [
      {
        label: 'Mata de inmediato el contenedor de pruebas usando solo el principio de su ID',
        check: (sh) =>
          sh.docker.containers.some((c) => c.name !== 'web' && c.stoppedBy === 'kill') &&
          sh.log.some((e) => /^docker kill [0-9a-f]{2,11}$/.test(e.line)),
      },
      {
        label: 'Para web de forma ordenada',
        check: (sh) =>
          sh.docker.containers.some((c) => c.name === 'web' && c.stoppedBy === 'stop') ||
          sh.log.some((e) => e.code === 0 && /^docker stop .*\bweb\b/.test(e.line)),
      },
      { label: 'Elimina los dos contenedores', check: all(noContainer({ image: 'nginx' }), ranCmd('docker', (a) => a[1] === 'rm')) },
      { label: 'Elimina la imagen nginx', check: imageMissing('nginx') },
    ],
    hints: [
      'docker ps para ver los IDs. Si el de pruebas empieza por 3f7a…, docker kill 3f7',
      'docker stop web',
      'docker rm web y docker rm <id> (o ambos en una línea: docker rm web <id>)',
      'docker rmi nginx (si te da error, ¿queda algún contenedor que la use? Mira docker ps -a)',
    ],
    exam: ['tai2025A-S2-7', 'tai2025A-S2-8', 'tai2025X-S2-19', 'tai2019-S2-14'],
  },
  {
    id: 'dk-exec',
    type: 'terminal',
    title: 'Trabajar dentro de un contenedor',
    summary: 'docker exec para ejecutar órdenes en un contenedor que ya está en marcha.',
    body: `\`docker exec\` ejecuta una orden **dentro de un contenedor que ya está funcionando**. A diferencia de \`docker run\`, no crea un contenedor nuevo: se mete en uno existente.

## Dos formas de usarlo
- \`docker exec web ls /usr/share/nginx/html\` ejecuta esa orden dentro del contenedor \`web\`, muestra el resultado y te devuelve a tu terminal.
- \`docker exec -it web bash\` abre una **terminal interactiva** dentro del contenedor (las opciones \`-i\` y \`-t\` son las mismas que en \`docker run\`). Trabajas dentro como si fuera otra máquina, y sales con \`exit\`.

## run, start y exec: tres órdenes que se confunden
El examen de 2025 las puso juntas como opciones de la misma pregunta, así que conviene tenerlas claras:
- \`docker run imagen orden\` **crea** un contenedor nuevo a partir de la imagen (descargándola si hace falta), lo **arranca** y ejecuta la orden. Es la respuesta cuando piden «crear e iniciar un nuevo contenedor».
- \`docker start contenedor\` **vuelve a arrancar** un contenedor que ya existía y estaba parado. No crea nada ni descarga imágenes.
- \`docker exec contenedor orden\` ejecuta una orden **más** dentro de un contenedor que **ya está en marcha**.

## Por qué el contenedor sigue vivo al salir
Un contenedor vive mientras vive su **proceso principal**, el que se lanzó al crearlo:
- Al salir de un \`docker run -it ubuntu bash\`, el contenedor **se para**, porque esa shell era su proceso principal.
- Al salir de un \`docker exec -it web bash\`, **no se para**, porque la shell era un proceso extra; el principal (nginx) sigue funcionando.

## Tu misión
Cambiar la página de bienvenida de nginx, que está en \`/usr/share/nginx/html/index.html\` **dentro** del contenedor. Entra con \`docker exec -it\`, escribe en ese fichero (por ejemplo con \`echo "Hola TAI" > index.html\`, de la ruta de Linux), sal, y comprueba con \`docker ps\` que el contenedor sigue en marcha.

Ten en cuenta que los cambios hechos así viven solo en ese contenedor: si lo borras y creas otro de la misma imagen, la página vuelve a ser la original. Para cambios permanentes se construye una imagen propia, que es la siguiente lección.`,
    setup: { images: ['nginx'], commands: ['docker run -d --name web -p 8080:80 nginx'] },
    objectives: [
      {
        label: 'Lista desde fuera el contenido de /usr/share/nginx/html del contenedor web',
        check: ranCmd('docker', (a) => a[1] === 'exec' && a.includes('ls') && a.some((x) => x.includes('/usr/share/nginx/html'))),
      },
      { label: 'Entra en web con docker exec -it', check: wasInsideContainer },
      { label: 'Haz que index.html contenga el texto «Hola TAI»', check: containerFileContains('web', '/usr/share/nginx/html/index.html', 'Hola TAI') },
      { label: 'Sal con exit y comprueba que web sigue en marcha', check: all(backOnHost, containerExists({ name: 'web', status: 'running' }), wasInsideContainer) },
    ],
    hints: [
      'docker exec web ls /usr/share/nginx/html',
      'docker exec -it web bash',
      'echo "<h1>Hola TAI</h1>" > /usr/share/nginx/html/index.html',
      'exit y luego docker ps',
    ],
    exam: ['tai2025A-P64'],
  },
  {
    id: 'dk-build',
    type: 'terminal',
    title: 'Tu propia imagen: Dockerfile y docker build',
    summary: 'FROM, RUN, COPY, EXPOSE y CMD; capas, etiquetas y por qué falla un apt-get install.',
    body: `Hasta ahora has usado imágenes de otros. Para **empaquetar tu propia aplicación** se escribe un **Dockerfile**: un fichero de texto con la receta, paso a paso, para construir la imagen. Cualquiera que tenga el Dockerfile obtiene exactamente la misma imagen.

En \`~/becas-web\` tienes la web de la convocatoria y su Dockerfile. Léelo con \`cat Dockerfile\`. Cada línea empieza por una **instrucción**:

| Instrucción | Qué hace |
|---|---|
| \`FROM nginx:latest\` | La imagen **base** de la que partes. Es siempre la primera. |
| \`RUN orden\` | Ejecuta una orden **al construir** la imagen (instalar paquetes, crear carpetas…). |
| \`COPY origen destino\` | Copia ficheros de tu carpeta al interior de la imagen. |
| \`WORKDIR /ruta\` | Fija el directorio de trabajo para las instrucciones que siguen. |
| \`ENV CLAVE=valor\` | Define una variable de entorno, disponible dentro del contenedor. |
| \`EXPOSE 80\` | **Documenta** en qué puerto escucha la aplicación. No lo publica: eso lo hace \`-p\` al arrancar. |
| \`CMD [...]\` | La orden que se ejecuta **al arrancar** cada contenedor. |

La diferencia que más cae: **RUN** se ejecuta **una vez, al construir** la imagen, y su resultado queda guardado en ella; **CMD** se ejecuta **cada vez que arranca** un contenedor.

## Construir: docker build
\`\`\`
docker build -t becas-web:1.0 .
\`\`\`
- \`-t\` (*tag*) pone nombre y versión a la imagen.
- El \`.\` final es el **contexto de construcción**: la carpeta cuyos ficheros puede usar COPY. Aquí, la carpeta actual.
- \`-f\` permite usar un Dockerfile con otro nombre: \`docker build -f Dockerfile.roto .\`.

Cada instrucción crea una **capa**, un conjunto de cambios sobre la anterior; la imagen final es la suma de todas. \`docker history becas-web:1.0\` las enseña una por una, con lo que ocupa cada una.

## Un clásico: apt-get sin update
Las imágenes base de Debian o Ubuntu vienen **sin la lista de paquetes** disponibles, para ocupar menos. Si intentas instalar algo directamente, \`apt-get\` no lo encuentra. Por eso en un Dockerfile siempre se escribe:
\`\`\`
RUN apt-get update && apt-get install -y curl
\`\`\`
en la **misma** línea RUN: primero se descarga la lista (\`update\`, como viste en la ruta de Linux) y después se instala, con \`-y\` porque nadie va a contestar a la confirmación. \`Dockerfile.roto\` se salta el \`update\`: constrúyelo con \`-f\` y lee el error.`,
    setup: {
      cwd: `${H}/becas-web`,
      files: {
        [`${H}/becas-web/Dockerfile`]: '# Web estática de la convocatoria de becas\nFROM nginx:latest\nLABEL mantenedor="equipo-tai"\nRUN apt-get update && apt-get install -y curl\nCOPY html/ /usr/share/nginx/html/\nEXPOSE 80\nCMD ["nginx", "-g", "daemon off;"]\n',
        [`${H}/becas-web/Dockerfile.roto`]: 'FROM nginx:latest\nRUN apt-get install -y curl\nCOPY html/ /usr/share/nginx/html/\n',
        [`${H}/becas-web/html/index.html`]: BECAS_HTML,
        [`${H}/becas-web/html/estilos.css`]: 'body { font-family: sans-serif; }\n',
      },
    },
    objectives: [
      { label: 'Lee el Dockerfile', check: ranCmd('cat', (a) => a.some((x) => x.endsWith('Dockerfile'))) },
      { label: 'Construye la imagen becas-web con la etiqueta 1.0', check: (sh) => sh.docker.images.some((i) => i.name === 'becas-web' && i.tag === '1.0') },
      { label: 'Mira las capas de la imagen con docker history', check: ranCmd('docker', (a) => a[1] === 'history') },
      { label: 'Arranca un contenedor becas de becas-web:1.0 en segundo plano, con el puerto 8080 → 80', check: containerExists({ name: 'becas', image: 'becas-web', port: 8080, status: 'running' }) },
      { label: 'Comprueba con curl que sirve tu página', check: curlShowed('Convocatoria de becas') },
      { label: 'Construye Dockerfile.roto con -f y averigua por qué falla', check: ran(/^docker build .*-f\s+\S*Dockerfile\.roto/, { ok: false }) },
    ],
    hints: [
      'cat Dockerfile',
      'docker build -t becas-web:1.0 .   (¡el punto final es el contexto!)',
      'docker history becas-web:1.0',
      'docker run -d --name becas -p 8080:80 becas-web:1.0',
      'curl localhost:8080',
      'docker build -f Dockerfile.roto -t roto .   → «Unable to locate package curl»: faltaba apt-get update',
    ],
    curiosity: 'Docker reutiliza las capas que no cambian (la caché de construcción). Por eso se ponen primero las instrucciones que casi nunca cambian (FROM, RUN de paquetes) y al final el COPY del código: así, al tocar el código, solo se reconstruye la última capa.',
  },
  {
    id: 'dk-compose',
    type: 'terminal',
    title: 'Varios servicios con Docker Compose',
    summary: 'compose.yaml, docker compose up -d, ps, logs y down: web más base de datos de una vez.',
    body: `Una aplicación real tiene varias piezas: aquí, la **web** y una base de datos **MySQL**. Lanzar cada \`docker run\` a mano, con todas sus opciones y en el orden correcto, es tedioso y fácil de equivocarse. **Docker Compose** describe todas las piezas en un único fichero y las levanta juntas con una orden.

## El fichero compose.yaml
El fichero está escrito en **YAML**, un formato de texto para datos estructurados que se usa mucho en configuración. Mira \`~/becas/compose.yaml\` con \`cat\`:
\`\`\`
services:
  web:
    build: ./web            # se construye con ./web/Dockerfile
    ports:
      - "8080:80"
    depends_on:
      - db                  # arranca después de db
  db:
    image: mysql:8.0
\`\`\`
Cada entrada de \`services\` es un **servicio**, una pieza de la aplicación que se convertirá en uno o varios contenedores:
- \`build\` indica que la imagen se construye a partir de un Dockerfile en esa carpeta; \`image\`, que se usa una imagen ya hecha.
- \`ports\` es el equivalente de \`-p\` en \`docker run\`.
- \`depends_on\` fija el **orden de arranque**: web arranca después de db.

## Las órdenes
- \`docker compose up -d\`: construye o descarga lo que falte, crea una **red** propia para el proyecto y arranca los contenedores (\`becas-web-1\`, \`becas-db-1\`) en segundo plano.
- \`docker compose ps -a\`: estado de los servicios del proyecto, también los parados.
- \`docker compose logs db\`: los mensajes de un servicio concreto.
- \`docker compose down\`: **para y borra** los contenedores y la red. Las imágenes se quedan.

Si cambias el fichero, \`up -d\` otra vez **recrea solo** lo que ha cambiado.

## YAML en dos reglas
1. La **sangría se hace con espacios** (nunca con tabuladores) y define qué va dentro de qué: lo que está más a la derecha pertenece a lo de arriba.
2. Cada dato es \`clave: valor\`, y las listas se escriben con guiones.

Las **variables de entorno** (valores de configuración que el contenedor lee al arrancar, como la contraseña del administrador de MySQL) van en \`environment:\`, dentro de su servicio:
\`\`\`
    environment:
      MYSQL_ROOT_PASSWORD: Tai2026
\`\`\`
Como \`db\` es lo último del fichero, puedes añadir esas dos líneas al final con \`echo "…" >> compose.yaml\` (las comillas conservan los espacios del principio).

La versión antigua de Compose era un programa aparte, \`docker-compose\` (con guion). Hoy es un subcomando de Docker: \`docker compose\`.`,
    setup: {
      cwd: `${H}/becas`,
      files: {
        [`${H}/becas/compose.yaml`]: 'services:\n  web:\n    build: ./web\n    ports:\n      - "8080:80"\n    depends_on:\n      - db\n  db:\n    image: mysql:8.0\n',
        [`${H}/becas/web/Dockerfile`]: 'FROM nginx:latest\nCOPY html/ /usr/share/nginx/html/\n',
        [`${H}/becas/web/html/index.html`]: BECAS_HTML,
      },
    },
    objectives: [
      { label: 'Levanta la aplicación en segundo plano', check: containerExists({ name: 'becas-web-1', status: 'running' }) },
      { label: 'Mira el estado de todos los servicios, también los parados', check: ranCmd('docker', (a) => a[1] === 'compose' && a.includes('ps') && (a.includes('-a') || a.includes('--all'))) },
      { label: 'Lee los logs de db para saber por qué se ha parado', check: ranCmd('docker', (a) => a[1] === 'compose' && a.includes('logs')) },
      { label: 'Dale a db su MYSQL_ROOT_PASSWORD en compose.yaml y vuelve a levantarlo', check: containerExists({ name: 'becas-db-1', status: 'running' }) },
      { label: 'Comprueba con curl que la web responde en el puerto 8080', check: curlShowed('Convocatoria de becas') },
      { label: 'Para y borra todo el proyecto', check: (sh) => sh.log.some((e) => e.code === 0 && /^docker[- ]compose down/.test(e.line)) && !sh.docker.containers.some((c) => c.compose?.project === 'becas') },
    ],
    hints: [
      'cat compose.yaml y docker compose up -d',
      'docker compose ps -a   → db: Exited (1)',
      'docker compose logs db',
      'echo "    environment:" >> compose.yaml · echo "      MYSQL_ROOT_PASSWORD: Tai2026" >> compose.yaml · docker compose up -d',
      'curl localhost:8080',
      'docker compose down',
    ],
    curiosity: 'Dentro de la red del proyecto, cada servicio se encuentra por su nombre: la web llega a la base de datos con el host «db», sin saber su IP. Compose monta un DNS interno para eso.',
  },
  {
    id: 'dk-k8s',
    type: 'concept',
    title: 'Kubernetes: orquestar contenedores',
    summary: 'Pods, nodos y el plano de control (kube-scheduler, etcd, apiserver).',
    body: `Con un par de contenedores, Docker basta. Pero ¿y con 500 contenedores repartidos en 30 servidores, que deben reiniciarse si fallan, moverse si cae una máquina y multiplicarse si hay más demanda? Para eso existe un **orquestador**, un sistema que gestiona contenedores a gran escala de forma automática. El estándar es **Kubernetes** (abreviado **K8s**: una K, ocho letras y una s), una **plataforma de orquestación de contenedores de código abierto**, creada por Google. Kubernetes **no** es un motor de contenedores como Docker: usa uno por debajo y se encarga de decidir qué se ejecuta, dónde y cuántas veces.

## La idea clave: el estado deseado
En Kubernetes no se dan órdenes del tipo «arranca este contenedor». Se **declara** cómo quieres que esté el sistema («quiero 3 copias de la web») y Kubernetes trabaja sin parar para que el estado real coincida con ese **estado deseado**. Si un contenedor muere, crea otro; si un nodo cae, mueve sus contenedores a otro.

## El clúster y sus nodos
- **Clúster**: el conjunto de máquinas que gestiona Kubernetes.
- **Nodo**: cada máquina del clúster, física o virtual, donde se ejecutan contenedores.

## Los objetos básicos
Todo lo que se gestiona en Kubernetes es un **objeto**. Los **objetos básicos**, según la pregunta de 2022, son cuatro:
- **Pod**: la unidad mínima que despliega Kubernetes. Contiene uno o varios contenedores que comparten red y almacenamiento, y que siempre van juntos.
- **Service**: da una dirección estable para acceder a un grupo de Pods (los Pods nacen y mueren y cambian de IP; el Service no). Admite los protocolos **TCP** (el de por defecto), **UDP** y **SCTP**, como preguntó el supuesto de 2024.
- **Volume**: almacenamiento que sobrevive a los reinicios de los contenedores del Pod.
- **Namespace**: un espacio de nombres, una división lógica del clúster para separar proyectos o equipos.

Por encima de ellos hay **controladores** de nivel superior, que crean y vigilan Pods: el **Deployment** (mantiene un número de réplicas de un Pod y gestiona sus actualizaciones), el **StatefulSet** (para aplicaciones con estado, como bases de datos) o el **Job** (tareas que se ejecutan hasta terminar). **Trampa**: no son objetos básicos.

## Cómo se describe un objeto: metadata y spec
Los objetos se describen en ficheros YAML, y todos tienen las mismas partes:
- **metadata**: los datos que **identifican unívocamente** al objeto: su nombre (\`name\`), su espacio de nombres (\`namespace\`), su identificador único (\`uid\`) y sus etiquetas (\`labels\`). Es la respuesta de la pregunta de 2022.
- **spec**: la especificación del **estado deseado** (qué imagen, cuántas réplicas, qué puertos).
- **status**: el estado real, que rellena Kubernetes.

## El plano de control (control plane)
Son los componentes que **toman las decisiones globales** del clúster:
- **kube-apiserver**: la puerta de entrada. Todo, incluida la herramienta de línea de órdenes \`kubectl\`, habla con el clúster a través de esta API.
- **etcd**: la base de datos **clave-valor** donde se guarda **todo el estado** del clúster.
- **kube-scheduler** (planificador): decide **en qué nodo** se ejecuta cada Pod nuevo, según los recursos disponibles (CPU, memoria) de cada nodo. Es la respuesta de la pregunta de 2025.
- **kube-controller-manager**: vigila que el estado real coincida con el deseado; por ejemplo, si un Pod muere, crea otro.

En cada nodo trabajador corren el **kubelet** (el agente que arranca y vigila los Pods de ese nodo), **kube-proxy** (gestiona la red de los Services) y un motor de contenedores (**containerd** o **CRI-O**).`,
    quiz: [
      {
        q: '¿Qué componente decide en qué nodo se ejecuta un Pod?',
        options: ['kube-apiserver', 'etcd', 'kube-scheduler', 'kube-controller-manager'],
        answer: 2,
        why: 'El scheduler asigna los Pods a nodos según los recursos disponibles.',
      },
      {
        q: '¿Dónde guarda Kubernetes el estado del clúster?',
        options: ['En el kubelet', 'En etcd', 'En Docker Hub', 'En cada Pod'],
        answer: 1,
        why: 'etcd es la base de datos clave-valor del plano de control.',
      },
      {
        q: '¿Qué protocolos admiten los Services de Kubernetes?',
        options: ['SCTP, TCP (por defecto) y UDP', 'HTTP (por defecto), HTTPS y FTP', 'SSH, SFTP y UDP', 'Solo TCP'],
        answer: 0,
        why: 'TCP es el protocolo por defecto; también se admiten UDP y SCTP. Salió en el examen de 2024.',
      },
    ],
    exam: ['tai2025A-P65', 'tai2024A-S2-13', 'tai2025X-P64', 'tai2022-P23', 'tai2022-P65'],
  },
];
