// Ruta «Seguridad». Conceptos del ENS y tipos de ataque, permisos (con
// ejercicios generados y bastionado real en la terminal), huellas hash,
// el cortafuegos de RHEL y las herramientas del CCN-CERT.

import { ranCmd, modeIs, exists, missing, all, serviceIs } from './_helpers.js';
import { drillGoal } from './_drillHelpers.js';
import { hostNode } from '../engine/terminal/shell.js';
import { walk } from '../engine/terminal/vfs.js';
import { sha256 } from '../engine/terminal/hash.js';
import { sgCripto } from './_bloque4.js';

const H = '/home/alumno';
const D = `${H}/descargas`;

// Ningún fichero ni carpeta bajo `path` es escribible por «otros».
const noWorldWritable = (path) => (sh) => {
  const root = hostNode(sh, path);
  if (!root) return false;
  let ok = true;
  walk(root, path, (_p, n) => {
    if (Number(n.mode[2]) & 2) ok = false;
  });
  return ok;
};

const ownedBy = (path, user) => (sh) => {
  const root = hostNode(sh, path);
  if (!root) return false;
  let ok = true;
  walk(root, path, (_p, n) => {
    if (n.owner !== user) ok = false;
  });
  return ok;
};

const fwHas = (service, has = true) => (sh) =>
  ['runtime', 'permanent'].every((k) => sh.firewall[k].services.includes(service) === has);

// Descargas de la lección de hashes: pilar.zip llega alterado.
const MICRO = 'microclaudia 2.3 — vacunas contra ransomware (paquete de ejemplo de TaiPlay)\n';
const PILAR = 'pilar 2024.1 — análisis y gestión de riesgos (paquete de ejemplo de TaiPlay)\n';
const PILAR_ALTERADO = PILAR.replace('2024.1', '2024.l');
const SUMS = `${sha256(MICRO)}  microclaudia.zip\n${sha256(PILAR)}  pilar.zip\n`;

export const seguridad = [
  {
    id: 'sg-conceptos',
    type: 'concept',
    title: 'Dimensiones de la seguridad y tipos de ataque',
    summary: 'Las cinco dimensiones del ENS, los ataques con nombre propio y las defensas que caen.',
    body: `La seguridad de la información no es un producto que se instala, sino un conjunto de propiedades que hay que proteger. Esta lección da el vocabulario básico: qué se protege (las dimensiones), de qué (los ataques) y con qué (las defensas). Es la base de muchas preguntas sueltas y de los supuestos de sistemas.

## Las dimensiones de la seguridad
El **ENS** (Esquema Nacional de Seguridad, regulado por el Real Decreto 311/2022), que obliga a todas las administraciones públicas, valora cada sistema en cinco **dimensiones**:
- **Confidencialidad**: la información solo la conoce quien está autorizado.
- **Integridad**: la información no se altera sin autorización (ni por un atacante ni por un fallo).
- **Disponibilidad**: la información y los servicios están accesibles cuando se necesitan.
- **Autenticidad**: se puede confiar en que cada uno es quien dice ser, y en el origen de los datos.
- **Trazabilidad**: se puede saber quién hizo qué y cuándo.

Así se razona el caso del supuesto de 2024: la base de datos se ha **corrompido** (está alterada: **integridad**) y los usuarios **no pueden acceder** (**disponibilidad**). Pero como se sabe quién lo causó, cómo y por qué, la **trazabilidad no** está afectada.

## Ataques con nombre propio
| Nombre | Qué es |
|---|---|
| Phishing | Engaño por correo, haciéndose pasar por una entidad de confianza, para robar credenciales |
| **Vishing** | Lo mismo por **teléfono** (de *voice phishing*) |
| Smishing | Lo mismo por SMS |
| Whaling | Phishing dirigido a altos cargos (las «ballenas») |
| **Pharming** | Altera la **resolución de nombres** (el fichero hosts o la caché DNS) para llevarte a una web falsa **aunque escribas bien la dirección** |
| Spoofing | Falsear el origen de algo: una IP, una MAC, un remitente de correo |
| Sniffing | Capturar y leer el tráfico de la red |
| **Escaneo de puertos** | Probar los puertos de un sistema para averiguar **qué servicios ofrece** y detalles técnicos suyos, como paso previo a atacarlo |
| DoS / DDoS | Saturar un servicio para dejarlo inaccesible (DDoS: desde **muchos** equipos a la vez) |
| Ransomware | Cifra tus ficheros y pide un rescate para devolverlos |
| **APT** | Amenaza persistente avanzada (ver abajo) |
| **Tailgating** o *piggybacking* | Colarse en una zona protegida pasando detrás de una persona autorizada |
| XSS | Inyectar código JavaScript en una web para que se ejecute en el navegador de otros. OWASP recomienda **codificar (escapar) la salida** |
| Inyección SQL | Meter SQL en un campo de entrada para que la base de datos lo ejecute. Se evita con consultas parametrizadas |

Una **APT** (*Advanced Persistent Threat*), según la define el CCN, es un ataque **selectivo** de **ciberespionaje o cibersabotaje**, llevado a cabo bajo el auspicio o la dirección de un **país u organización adversaria**, por razones que **van más allá de las meramente financieras**, delictivas o de protesta política. Son ataques largos y silenciosos: el atacante entra y se queda meses moviéndose por la red (**movimiento lateral**).

El **tailgating** es un ejemplo de **ingeniería social**: atacar a las personas en vez de a las máquinas, aprovechando la cortesía, la confianza o el descuido. En el supuesto de 2024, alguien esperó agazapado junto a la puerta del CPD (que se abría con tarjeta y PIN) y entró detrás de un operador.

## Defensas que caen
- **Honeypot** («tarro de miel»): un **señuelo** atractivo, un sistema que parece valioso y vulnerable, para **atraer a los atacantes y estudiar sus técnicas** y así poder defenderse en el futuro.
- **DMZ** (zona desmilitarizada): una zona de la red, **separada con cortafuegos**, donde se colocan los servidores que dan servicio al exterior (la web, el correo). Si un atacante compromete uno, sigue sin llegar a la red interna.
- **IDS** (sistema de detección de intrusiones) **detecta** y avisa; **IPS** (de prevención) además las **bloquea**.
- **MFA** (autenticación multifactor): combinar factores de **categorías distintas**: algo que **sabes** (una contraseña, un PIN), algo que **tienes** (el móvil, una tarjeta) y algo que **eres** (la huella, el iris). **Trampa del examen de 2025**: iris más huella **no es** MFA, porque los dos son «algo que eres».
- **Contraseñas** según el CCN-CERT: largas, y mejor **frases sin sentido** («caballo-lápiz-nube-rojo»), fáciles de recordar y difíciles de adivinar; nunca con datos personales.
- **Copias de seguridad, regla 3-2-1**: **3** copias de los datos, en **2** soportes distintos, con **1** de ellas fuera de la sede. Recuerda la diferencia: un **snapshot** es la foto del estado en un instante y depende del almacenamiento original; un **backup** es una copia independiente para restaurar.
- **TLS**: el CCN fija la **1.2 como mínima** y **recomienda la 1.3**.
- **Vulnerabilidades**: cada una se identifica con un código **CVE** (*Common Vulnerabilities and Exposures*, como CVE-2024-3094) y se consultan en bases de datos como la **NVD** (*National Vulnerability Database*), del NIST estadounidense.`,
    quiz: [
      { q: 'Suplantar a una entidad legítima mediante llamadas telefónicas es…', options: ['Smishing', 'Vishing', 'Pharming', 'Whaling'], answer: 1, why: 'Vishing = voice phishing.' },
      { q: 'Un señuelo para atraer atacantes y estudiar sus técnicas es un…', options: ['IDS', 'Honeypot', 'Proxy', 'Bastión'], answer: 1, why: 'Honeypot, el «tarro de miel».' },
      { q: '¿Cuál NO es autenticación multifactor?', options: ['Contraseña + SMS', 'Tarjeta + PIN', 'Iris + huella', 'Huella + PIN'], answer: 2, why: 'Iris y huella son la misma categoría: algo que eres.' },
      { q: 'Regla 3-2-1:', options: ['3 copias, 2 soportes distintos, 1 fuera de la sede', '3 soportes, 2 copias, 1 en la nube', '3 días, 2 semanas, 1 mes', '3 copias en el mismo disco'], answer: 0, why: 'Tres copias, dos soportes y una fuera.' },
      { q: 'Datos corruptos y usuarios que no pueden acceder afectan a…', options: ['Confidencialidad y trazabilidad', 'Integridad y disponibilidad', 'Solo disponibilidad', 'Autenticidad'], answer: 1, why: 'Corrupción = integridad; sin acceso = disponibilidad.' },
      { q: 'Para aislar los servidores expuestos a Internet de la red interna se usa…', options: ['Una VPN', 'Una DMZ entre cortafuegos', 'Un IDS en modo promiscuo', 'IP públicas en los puestos'], answer: 1, why: 'La DMZ.' },
    ],
    exam: ['tai2024A-S2-8', 'tai2024A-P78', 'tai2025A-P77', 'tai2024A-P69', 'tai2024A-S2-12', 'tai2024A-S2-4', 'tai2024A-P79', 'tai2025A-P78', 'tai2025A-P55', 'tai2025A-P69', 'tai2025A-S2-14', 'tai2025A-P63', 'tai2024A-S2R5', 'tai2025A-P68'],
  },
  {
    id: 'sg-permisos-calc',
    type: 'drill',
    title: 'Permisos de Linux: octal, rwx y umask',
    summary: 'Ejercicios al azar para traducir permisos de memoria.',
    exam: ['tai2025X-S2-1', 'tai2019-P32'],
    body: `Los permisos de Linux salen en el examen y en cada servidor que toques. Aquí vas a practicar a convertirlos entre sus dos notaciones y a calcular la umask, con ejercicios generados al azar.

## Los tres tríos
Cada fichero tiene **tres tríos** de permisos: los del **propietario** (*user*, u), los del **grupo** (g) y los de los **otros** (o, todos los demás). Cada trío tiene tres permisos:
- **r** (*read*): leer el fichero, o listar el contenido de una carpeta;
- **w** (*write*): modificarlo, o crear y borrar ficheros dentro de una carpeta;
- **x** (*execute*): ejecutarlo como programa o, en una carpeta, **entrar** en ella.

## De rwx a número
Cada letra vale un número, y se suman los de cada trío:
- **r = 4**, **w = 2**, **x = 1**.
- \`rwx\` = 7, \`rw-\` = 6, \`r-x\` = 5, \`r--\` = 4, \`---\` = 0.

Así, \`-rwxr-x---\` es **750**: el propietario lo hace todo, el grupo lee y ejecuta, y el resto nada. El primer carácter no cuenta para el número: es el tipo (\`-\` fichero, \`d\` directorio).

Y al revés, cada cifra se descompone: \`chmod 640\` da 6 (rw-) al propietario, 4 (r--) al grupo y 0 (---) al resto. Es decir, **lectura y escritura al propietario, lectura al grupo y nada a los demás** (examen de 2019).

## Los que hay que reconocer
| Modo | rwx | Para qué |
|---|---|---|
| 755 | rwxr-xr-x | Programas y carpetas públicas |
| 644 | rw-r--r-- | Ficheros normales |
| 600 | rw------- | Secretos: claves privadas, contraseñas |
| 700 | rwx------ | Carpetas privadas (~/.ssh) |
| 640 | rw-r----- | Configuración que lee un grupo |
| 777 | rwxrwxrwx | **Nunca**: cualquiera puede modificarlo |

## La notación simbólica
Además de los números, \`chmod\` admite letras, que cambian **solo** lo que indicas y dejan el resto como estaba:
- **a quién**: \`u\` (propietario), \`g\` (grupo), \`o\` (otros) o \`a\` (todos);
- **qué operación**: \`+\` (añadir), \`-\` (quitar) o \`=\` (fijar exactamente);
- **qué permiso**: \`r\`, \`w\` o \`x\`.

En el supuesto de 2025 extraordinario, \`script.sh\` tenía \`-rw-r--r--\` y había que hacerlo ejecutable **solo para el propietario**, sin tocar el grupo ni los otros: \`chmod u+x script.sh\`, que deja \`-rwxr--r--\`. Las trampas: \`chmod +x\` y \`chmod a+x\` añaden la ejecución a **todos**, y \`chmod 755\` cambia también los permisos del grupo y de los otros (a r-x).

## umask
La **umask** dice qué permisos se **quitan** a todo lo que se crea nuevo. Se parte de un máximo: los ficheros nacen como mucho con **666** (nunca nacen ejecutables, por seguridad) y las carpetas con **777**. A eso se le quitan los bits de la umask.
- Con la umask típica, **022** (quitar la escritura a grupo y otros), un fichero nace con **644** y una carpeta con **755**.
- Con **027** (quitar la escritura al grupo y todo a los otros), un fichero nace con **640** y una carpeta con **750**.

Cuidado: no es una resta cifra a cifra en todos los casos, sino «quitar bits». Con umask 033, un fichero queda en 644 (666 sin los bits de 033: a 6 = rw- quitarle 3 = -wx deja r--, es decir 4).`,
    objectives: [
      drillGoal('octal', 4, 'Pasa 4 permisos de rwx a octal'),
      drillGoal('simbolico', 4, 'Pasa 4 permisos de octal a rwx'),
      drillGoal('umask', 3, 'Calcula 3 veces el resultado de una umask'),
    ],
    hints: ['r=4, w=2, x=1. Suma dentro de cada trío.', '6 = rw-, 5 = r-x, 4 = r--, 7 = rwx.', 'umask: apaga en 666 (ficheros) o 777 (carpetas) los bits que marca.'],
    curiosity: 'Existe una cuarta cifra delante (chmod 4755) para los bits especiales: setuid, setgid y sticky. El sticky bit es el que tiene /tmp (1777): todos pueden escribir, pero cada uno solo puede borrar lo suyo.',
  },
  {
    id: 'sg-bastionado',
    type: 'terminal',
    title: 'Bastionar ficheros: find -perm, chmod y chown',
    summary: 'Encuentra lo que cualquiera puede modificar, protege secretos y ajusta propietarios.',
    exam: ['tai2019-S2-7'],
    body: `**Bastionar** (del inglés *hardening*) un sistema es reducir su superficie de ataque: quitar lo que sobra, cerrar lo que no hace falta y dejar cada permiso en el mínimo imprescindible. Una auditoría ha encontrado problemas de permisos en la aplicación web de **web01**, y vas a corregirlos.

## 1. Buscar lo peligroso
Un fichero que **cualquiera puede modificar** (con escritura para «otros») es una puerta abierta: cualquier usuario, o un servicio comprometido, podría cambiarlo. \`find\` los encuentra todos:
\`\`\`
find /srv -perm -o+w
\`\`\`
\`-perm -o+w\` (o su equivalente numérico \`-perm -002\`) significa «que tenga **al menos** el bit de escritura para otros», tenga lo que tenga en los demás. Sin el guion, \`-perm 777\` busca ese modo **exacto**.

## 2. Quitar ese permiso
\`chmod o-w fichero\` quita la escritura a los otros sin tocar el resto (es la notación simbólica de la lección anterior). Los ficheros de root solo los cambia root: usa \`sudo\`.

## 3. Proteger los secretos
- Un fichero con contraseñas, como la configuración de la base de datos, debe ser **600**: solo su propietario lee y escribe.
- La **clave privada SSH** (\`~/.ssh/id_rsa\`) también **600**. Si otros pueden leerla, el propio SSH se niega a usarla («UNPROTECTED PRIVATE KEY FILE»).

## Dónde guarda Linux las contraseñas
Las contraseñas de los usuarios no se guardan tal cual, sino como **hash** (una huella de la que no se puede sacar la contraseña; lo verás en la lección siguiente), y están en **/etc/shadow**, un fichero que **solo puede leer root**. Es la respuesta del supuesto de 2019. El fichero **/etc/passwd** tiene la lista de usuarios (nombre, identificador, carpeta personal…) y todos pueden leerlo, así que hace mucho que ya no contiene las contraseñas: en su lugar pone una \`x\`.

## 4. El propietario correcto
El servidor web se ejecuta con el usuario **nginx**, así que la carpeta que sirve debe pertenecerle:
\`\`\`
sudo chown -R nginx:nginx /srv/app/public
\`\`\`
\`chown\` (*change owner*) cambia el propietario. \`usuario:grupo\` cambia los dos a la vez y \`-R\` (recursivo) lo aplica a todo el contenido de la carpeta. Solo root puede cambiar el propietario de un fichero.

Comprueba cada paso con \`ls -l\`.`,
    setup: {
      cwd: '/srv/app',
      files: {
        '/srv/app/config/db.conf': { content: 'DB_HOST=10.30.20.30\nDB_USER=becas\nDB_PASS=Tai-2026-secreta\n', mode: '666' },
        '/srv/app/public/index.html': { content: '<h1>Becas</h1>\n', mode: '644' },
        '/srv/app/public/subir.php': { content: '<?php // subida de documentación\n', mode: '777' },
        '/srv/app/logs/app.log': { content: '2026-11-09 10:00:00 INFO arranque\n', mode: '644' },
        [`${H}/.ssh/id_rsa`]: { content: '-----BEGIN OPENSSH PRIVATE KEY-----\n(clave de ejemplo)\n-----END OPENSSH PRIVATE KEY-----\n', mode: '644' },
        [`${H}/.ssh/id_rsa.pub`]: { content: 'ssh-ed25519 AAAAC3Nz… alumno@web01\n', mode: '644' },
      },
    },
    objectives: [
      { label: 'Localiza con find los ficheros de /srv que cualquiera puede modificar', check: ranCmd('find', (a) => a.includes('-perm')) },
      { label: 'Quítales a todos el permiso de escritura para «otros»', check: noWorldWritable('/srv') },
      { label: 'Deja db.conf legible y escribible solo por su propietario (600)', check: modeIs('/srv/app/config/db.conf', '600') },
      { label: 'Protege tu clave privada ~/.ssh/id_rsa (600)', check: modeIs(`${H}/.ssh/id_rsa`, '600') },
      { label: 'Haz que /srv/app/public y todo su contenido sean del usuario nginx', check: ownedBy('/srv/app/public', 'nginx') },
    ],
    hints: [
      'find /srv -perm -o+w',
      'sudo chmod o-w config/db.conf public/subir.php',
      'sudo chmod 600 config/db.conf · chmod 600 ~/.ssh/id_rsa',
      'sudo chown -R nginx:nginx /srv/app/public',
    ],
    curiosity: 'En RHEL hay una capa más por encima de los permisos: SELinux. Aunque un fichero tenga 777, si su etiqueta SELinux no es la adecuada, nginx no podrá leerlo. Por eso «ls -Z» muestra un contexto además de los permisos.',
  },
  {
    id: 'sg-hashes',
    type: 'terminal',
    title: 'Comprobar descargas con hashes',
    summary: 'sha256sum, sha256sum -c y por qué un hash garantiza la integridad.',
    body: `Has descargado dos herramientas de la web del CCN-CERT a \`~/descargas\`. Junto a cada descarga, la web publica su **hash** (su huella) en el fichero \`SHA256SUMS\`. ¿Para qué sirve? Para comprobar que lo que has descargado es exactamente lo que el CCN publicó.

## Qué es un hash
Una **función hash** convierte cualquier contenido, sea un texto de tres letras o un fichero de varios gigas, en una **huella** de tamaño fijo (un número largo, escrito en hexadecimal). Tiene tres propiedades:
- **Siempre da lo mismo** para el mismo contenido.
- **Cambiar un solo bit** del contenido cambia la huella por completo: es el **efecto avalancha**.
- **No se puede volver atrás**: de la huella no se puede sacar el contenido original (por eso se usan para guardar contraseñas).

## Para qué sirve aquí: integridad
El hash publicado es una medida para asegurar la **integridad** del fichero descargado. Si la huella que calculas tú **coincide** con la publicada, el fichero es idéntico al original. Si **no coincide**, se ha alterado (un atacante lo ha modificado, o se ha corrompido al descargarlo) y **no debe usarse**. Es la respuesta del supuesto de 2024.

Ojo con lo que el hash **no** hace: no limpia el fichero de virus ni prueba quién lo hizo. Si un atacante cambiara a la vez el fichero y el hash de la web, no lo notarías. Para garantizar el **autor** están las **firmas digitales**.

## Las órdenes
\`\`\`
sha256sum microclaudia.zip
sha256sum -c SHA256SUMS
\`\`\`
La primera calcula la huella de un fichero. La segunda (\`-c\`, *check*) lee la lista de huellas publicada y comprueba cada fichero: «La suma coincide» o «FALLÓ».

## Algoritmos
- **MD5** (128 bits) y **SHA-1** (160 bits) están **rotos**: se pueden fabricar dos ficheros distintos con la misma huella (una **colisión**), así que un atacante podría colar un fichero falso con el hash del bueno. No deben usarse para seguridad.
- **SHA-256** y **SHA-512** (de la familia **SHA-2**) y **SHA-3** son los recomendados.

Prueba también el efecto avalancha: \`echo hola | sha256sum\` y luego \`echo Hola | sha256sum\`.`,
    setup: {
      cwd: D,
      files: {
        [`${D}/microclaudia.zip`]: MICRO,
        [`${D}/pilar.zip`]: PILAR_ALTERADO,
        [`${D}/SHA256SUMS`]: SUMS,
      },
    },
    objectives: [
      { label: 'Calcula la huella SHA-256 de microclaudia.zip', check: ranCmd('sha256sum', (a) => a.some((x) => x.endsWith('microclaudia.zip')) && !a.includes('-c')) },
      { label: 'Comprueba las dos descargas contra SHA256SUMS de una vez', check: ranCmd('sha256sum', (a) => a.includes('-c') || a.includes('--check')) },
      { label: 'Borra la descarga cuya huella no coincide', check: all(missing(`${D}/pilar.zip`), exists(`${D}/microclaudia.zip`)) },
      {
        label: 'Comprueba el efecto avalancha: la huella de dos textos que solo se diferencian en un carácter',
        check: (sh) => new Set(sh.log.filter((e) => e.cmds[0]?.[0] === 'echo' && e.cmds.some((c) => c[0] === 'sha256sum') && e.code === 0).map((e) => e.out)).size >= 2,
      },
      { label: 'Calcula también el MD5 de microclaudia.zip y compara su longitud', check: ranCmd('md5sum', (a) => a.some((x) => x.endsWith('microclaudia.zip'))) },
    ],
    hints: ['sha256sum microclaudia.zip', 'sha256sum -c SHA256SUMS', 'rm pilar.zip', 'echo hola | sha256sum y después echo Hola | sha256sum · md5sum microclaudia.zip'],
    curiosity: 'En 2017 Google publicó dos PDF distintos con el mismo SHA-1 (el ataque «SHAttered»). Hicieron falta unos 9 trillones de cálculos, pero bastó para dar SHA-1 por muerto en firmas y certificados.',
    exam: ['tai2024A-S2-16'],
  },
  {
    id: 'sg-firewall',
    type: 'terminal',
    title: 'El cortafuegos de RHEL: firewall-cmd',
    summary: 'Zonas y servicios, --permanent y --reload, nc -vz y rp_filter contra el spoofing.',
    body: `**web01** sirve la aplicación por HTTPS. Su cortafuegos, **firewalld**, tiene abierto un servicio que no debería (telnet, que envía todo sin cifrar) y le falta lo que sí necesita. Vas a dejarlo bien, y de paso verás dos preguntas de los supuestos sobre seguridad de red.

## firewalld en dos ideas
Un **cortafuegos** (*firewall*) decide qué conexiones de red se dejan pasar. En RHEL es **firewalld**, y se maneja con \`firewall-cmd\`. Funciona así:
1. Las reglas se agrupan en **zonas**, cada una con un nivel de confianza. La interfaz de red eth0 está en la zona **public**, y en ella se abren **servicios** con nombre (ssh, https…) o **puertos** sueltos (8080/tcp).
2. Hay **dos configuraciones**: la que está **en marcha** (*runtime*) y la **guardada** (*permanent*). Sin \`--permanent\`, el cambio se aplica al momento pero se pierde al reiniciar; con \`--permanent\`, se guarda pero **no se aplica** hasta hacer \`--reload\`.

\`\`\`
firewall-cmd --list-all
sudo firewall-cmd --permanent --add-service=https
sudo firewall-cmd --permanent --remove-service=telnet
sudo firewall-cmd --reload
\`\`\`

## ¿Y el puerto 80?
Si la web es HTTPS (puerto 443), ¿hay que cerrar el 80? El CCN recomienda **mantener el puerto TCP/80 abierto**, pero solo para que el servidor web **redirija automáticamente a HTTPS**. Así, quien escriba la dirección sin «https» no se queda sin servicio y acaba en la conexión cifrada (supuesto de 2024).

## Probar un puerto remoto sin cliente
Para saber si llegas a la base de datos de **db01** (10.30.20.30, puerto 3306) sin instalar el cliente de MySQL, se hace una prueba de **capa 4** (transporte) con netcat:
\`\`\`
nc -vz 10.30.20.30 3306
\`\`\`
\`-z\` solo comprueba si el puerto TCP acepta la conexión, sin enviar datos, y \`-v\` cuenta el resultado.

## Contra la suplantación de IP
En un ataque de **IP spoofing**, el atacante envía paquetes con una dirección de origen falsa. El **filtrado de ruta inversa** (*reverse path filtering*) lo frena: el kernel descarta los paquetes cuyo origen **no podría llegar por la interfaz** por la que han entrado (si llega por la interfaz de Internet un paquete que dice venir de la red interna, es falso). Se activa con un parámetro del kernel (supuesto de 2025):
\`\`\`
sudo sysctl -w net.ipv4.conf.all.rp_filter=1
\`\`\`
\`sysctl\` lee y cambia los parámetros del kernel en caliente. Para que el cambio dure tras reiniciar, se escribe en un fichero de \`/etc/sysctl.d/\`.

## Recuerda: la DMZ
El cortafuegos también sirve para segmentar la red: los servidores expuestos a Internet, como web01, se colocan en una **DMZ** (zona desmilitarizada), separada de la red interna por cortafuegos, para que una intrusión en ellos no comprometa directamente el resto.`,
    setup: {
      services: { nginx: { description: 'The nginx HTTP and reverse proxy server', active: true, enabled: true, port: 443 } },
      setup: (sh) => {
        for (const k of ['runtime', 'permanent']) sh.firewall[k].services = ['cockpit', 'dhcpv6-client', 'ssh', 'telnet'];
      },
    },
    objectives: [
      { label: 'Revisa la configuración del cortafuegos (--list-all)', check: ranCmd('firewall-cmd', (a) => a.includes('--list-all')) },
      { label: 'Cierra telnet, en caliente y de forma permanente', check: fwHas('telnet', false) },
      { label: 'Abre https, en caliente y de forma permanente', check: fwHas('https') },
      { label: 'Abre también http, para redirigir a HTTPS como recomienda el CCN', check: fwHas('http') },
      { label: 'Comprueba con nc que el puerto 3306 de db01 (10.30.20.30) acepta conexiones', check: ranCmd('nc', (a) => a.includes('10.30.20.30') && a.includes('3306') && a.some((x) => /^-\w*z/.test(x))) },
      { label: 'Activa el filtrado de ruta inversa contra el IP spoofing', check: (sh) => sh.sysctl['net.ipv4.conf.all.rp_filter'] === '1' },
    ],
    hints: [
      'firewall-cmd --list-all',
      'sudo firewall-cmd --permanent --remove-service=telnet · sudo firewall-cmd --permanent --add-service=https · sudo firewall-cmd --permanent --add-service=http',
      'sudo firewall-cmd --reload (para que lo permanente pase a estar en marcha)',
      'nc -vz 10.30.20.30 3306 · sudo sysctl -w net.ipv4.conf.all.rp_filter=1',
    ],
    curiosity: 'firewalld no filtra nada por sí mismo: traduce tus zonas y servicios a reglas de nftables (antes, iptables), que es lo que de verdad aplica el kernel.',
    exam: ['tai2024A-S2-3', 'tai2025A-S2-12', 'tai2025A-S2R2', 'tai2025A-P78'],
  },
  {
    id: 'sg-ccn',
    type: 'match',
    title: 'Las herramientas del CCN-CERT',
    summary: 'LUCIA, EMMA, CLAUDIA, PILAR, INES… Empareja cada nombre con su función.',
    body: `El **Centro Criptológico Nacional** (**CCN**, adscrito al CNI) vela por la seguridad de las tecnologías de la información en la Administración. Su equipo de respuesta a incidentes, el **CCN-CERT**, ofrece a los organismos del ENS un catálogo de herramientas, casi todas con nombre de mujer. El examen pregunta cuál es cuál, así que conviene saber qué hace cada una.

## Gestionar la seguridad
- **LUCIA**: la herramienta de **gestión de ciberincidentes** (*ticketing*: abrir, seguir y cerrar cada incidente) de los organismos del ENS. Respuesta del examen de 2024.
- **INES**: el **informe del estado de la seguridad**: cada organismo declara cómo cumple el ENS.
- **PILAR**: **análisis y gestión de riesgos**, siguiendo la metodología **MAGERIT**.

## Vigilar la red
- **EMMA**: **visibilidad y control** de los dispositivos conectados a la red: quién se conecta y si debe. Respuesta del examen de 2024.
- **CARMEN**: detección de amenazas avanzadas **analizando el tráfico de red**.
- Los **SAT** (sistemas de alerta temprana): **SAT-INET** vigila el tráfico hacia Internet y **SAT-SARA**, la red SARA que une a las administraciones. En SAT-INET, la **sonda** instalada en el organismo **inicia un túnel cifrado hacia el sistema central** del CCN-CERT y le envía los eventos (supuesto de 2025 extraordinario). Que la conexión salga de la sonda evita abrir puertos de entrada en el organismo.

## Proteger el puesto de usuario
- **CLAUDIA**: detección de **amenazas complejas (APT)** y de su movimiento lateral en los puestos de usuario. Una **APT** es, según el CCN, un **ataque selectivo de ciberespionaje o cibersabotaje** llevado a cabo **bajo el auspicio o la dirección de un país u organización adversaria**, por razones que van más allá de las financieras o delictivas (supuesto de 2024).
- **microCLAUDIA**: **vacunas contra el ransomware** en el puesto de usuario.

## Analizar
- **GLORIA**: gestión y correlación de **logs** y eventos: un **SIEM** (*Security Information and Event Management*), que junta los registros de muchos sistemas para detectar patrones de ataque.
- **MARTA**: análisis automático de **ficheros sospechosos** en varios entornos aislados a la vez (*multi-sandbox*, «cajas de arena» donde se ejecuta el fichero sin riesgo).
- **ADA**: la **plataforma de análisis avanzado de malware**, que integra a MARTA. Respuesta del supuesto de 2022.
- **MARIA**: **análisis estático** de código dañino con **múltiples motores antivirus** y antimalware, para Windows y Linux (examen de 2019). «Estático» significa que examina el fichero sin ejecutarlo.
- **REYES**: **intercambio de información** sobre ciberamenazas (ciberinteligencia).

## Auditar
- **ANA**: automatización y normalización de **auditorías**.
- **CLARA**: auditoría del **cumplimiento técnico del ENS** en los equipos Windows y Linux.
- **ROCÍO**: auditoría de la configuración de **routers y switches**.

## Otras
- **ATENEA**: plataforma de **retos de ciberseguridad** para formarse.
- **ELENA**: **simulador de técnicas de cibervigilancia** (supuesto de 2022).
- **OLVIDO**: **borrado seguro** de ficheros y de sus metadatos.

## VPN según el CCN-CERT
Una **VPN** (red privada virtual) crea un **túnel** cifrado a través de una red insegura, como Internet. El CCN-CERT recomienda tecnologías concretas, y el examen de 2025 extraordinario preguntó por **WireGuard**: un túnel seguro que opera en la **capa de red** y que en Linux se implementa como una **interfaz de red virtual dentro del kernel**. No confundir con **MACsec** (cifra en la capa 2, entre equipos de la misma red local), **IKEv2** (el protocolo que negocia las claves de IPsec) y **EAPoL** (transporta la autenticación 802.1X en la red local).

Para recordar el catálogo, agrúpalo por función: gestionar (LUCIA, INES, PILAR), vigilar la red (EMMA, CARMEN, SAT), proteger el puesto (CLAUDIA, microCLAUDIA), analizar (GLORIA, MARTA, ADA, MARIA, REYES), auditar (ANA, CLARA, ROCÍO) y otras (ATENEA, ELENA, OLVIDO).`,
    leftTitle: 'Herramienta',
    rightTitle: 'Para qué sirve',
    pairs: [
      { left: 'LUCIA', right: 'Gestión de ciberincidentes (ticketing) en los organismos del ENS' },
      { left: 'EMMA', right: 'Visibilidad y control de los dispositivos conectados a la red' },
      { left: 'CARMEN', right: 'Detección de amenazas avanzadas analizando el tráfico de red' },
      { left: 'CLAUDIA', right: 'Detección de amenazas complejas (APT) en el puesto de usuario' },
      { left: 'microCLAUDIA', right: 'Vacunas contra el ransomware en el puesto de usuario' },
      { left: 'PILAR', right: 'Análisis y gestión de riesgos (metodología MAGERIT)' },
      { left: 'INES', right: 'Informe del estado de seguridad de los organismos según el ENS' },
      { left: 'GLORIA', right: 'Gestión y correlación de logs y eventos (SIEM)' },
      { left: 'MARTA', right: 'Análisis automático de ficheros sospechosos en varios entornos aislados (multi-sandbox)' },
      { left: 'REYES', right: 'Intercambio de información sobre ciberamenazas' },
      { left: 'ANA', right: 'Automatización y normalización de auditorías' },
      { left: 'CLARA', right: 'Auditoría del cumplimiento técnico del ENS en los equipos (Windows y Linux)' },
      { left: 'ROCÍO', right: 'Auditoría de la configuración de routers y switches' },
      { left: 'ATENEA', right: 'Plataforma de retos de ciberseguridad para formarse' },
      { left: 'OLVIDO', right: 'Borrado seguro de ficheros y de sus metadatos' },
    ],
    exam: ['tai2024A-P67', 'tai2024A-P80', 'tai2024A-S2-12', 'tai2025X-P77', 'tai2025X-S2-16', 'tai2022-P17', 'tai2022-S2-18', 'tai2019-P77'],
  },
  {
    id: 'sg-selinux',
    type: 'terminal',
    title: 'SELinux, reglas enriquecidas y auditoría en RHEL',
    summary: 'Un nginx que no arranca por SELinux (getenforce, sealert, restorecon), firewall-cmd con --zone y --add-rich-rule, y auditd para vigilar ficheros.',
    body: `Alguien ha copiado la web de **web01** desde su carpeta personal a \`/var/www/html\`, y ahora **nginx no arranca**: el registro dice «Permission denied», aunque los permisos de los ficheros parecen correctos. Es exactamente el supuesto de 2025, y la culpa es de **SELinux**. Después vas a revisar el cortafuegos y a dejar vigilado un fichero crítico, otras tres preguntas de los mismos supuestos.

## Qué es SELinux
Los permisos normales de Linux (\`rwx\` para el propietario, el grupo y los demás) los decide el **dueño** de cada fichero: es un control de acceso **discrecional**. **SELinux** (*Security-Enhanced Linux*), activo por defecto en RHEL, añade encima un control de acceso **obligatorio**, que no depende de lo que decida cada usuario:
- Cada proceso y cada fichero llevan una **etiqueta**, su **contexto**. La parte que importa es el **tipo**: nginx se ejecuta en el dominio \`httpd_t\`, y las páginas web deben tener el tipo \`httpd_sys_content_t\`.
- Una **política** dice qué tipos pueden acceder a cuáles. Si el acceso no está permitido, se **deniega aunque los permisos rwx lo dejen**, y queda registrado en el log de auditoría, \`/var/log/audit/audit.log\`, como un mensaje **AVC** (*Access Vector Cache*).

SELinux tiene tres modos, y \`getenforce\` dice cuál está activo: **Enforcing** (bloquea y registra), **Permissive** (solo registra, útil para diagnosticar) y **Disabled**. El problema típico es justo el de esta práctica: los ficheros creados en una carpeta personal tienen el tipo \`user_home_t\` y, si se **mueven** con \`mv\`, se lo llevan consigo; nginx no puede leerlos.

## Diagnosticar: sealert
La herramienta que **analiza la causa concreta** de un bloqueo es **\`sealert\`** (del paquete setroubleshoot-server). \`sealert -a /var/log/audit/audit.log\` lee las denegaciones AVC del log, explica en lenguaje claro qué se ha bloqueado y por qué, y **propone la solución**. Es la respuesta del examen. Las otras opciones eran herramientas de SELinux, pero no analizan nada:
- **\`restorecon\`** **restaura el contexto** correcto de los ficheros según la política. Es la **solución** de este caso, no el análisis: \`restorecon -Rv /var/www/html\` (\`-R\` entra en las subcarpetas y \`-v\` cuenta qué cambia).
- **\`semanage\`** define reglas permanentes, por ejemplo qué contexto le toca a una carpeta nueva o en qué puertos puede escuchar un servicio (la opción «semange» del examen era una errata).
- **\`getsebool\`** y \`setsebool\` consultan y cambian los **booleanos**, interruptores de la política como \`httpd_can_network_connect\` (que nginx pueda abrir conexiones a otros equipos).

Para ver los AVC en bruto se usa \`ausearch -m avc\`. Lo que **nunca** se debe hacer es desactivar SELinux para «arreglarlo»: se pierde toda la protección que da.

## El cortafuegos por zonas
firewalld agrupa sus reglas en **zonas** (lo viste en la práctica del cortafuegos). Para comprobar si **HTTPS está permitido en la zona pública**, la orden que lo verifica es **\`firewall-cmd --zone=public --list-services\`**: lista los servicios permitidos en esa zona. \`--list-ports\` solo enseña los puertos sueltos (y HTTPS, abierto como servicio, no saldría), \`--get-active-zones\` dice qué zonas están activas y en qué interfaces, y \`iptables -L -n nat\` mira otra tabla de otra herramienta.

## Reglas enriquecidas
Abrir un servicio lo abre **para todo el mundo**. Si la base de datos (puerto 3306) solo debe aceptar conexiones **desde la DMZ** 172.19.50.0/27, hace falta una **regla enriquecida** (*rich rule*), que combina origen, puerto y acción:
\`\`\`
firewall-cmd --permanent --zone=public --add-rich-rule='rule family="ipv4" source address="172.19.50.0/27" port port="3306" protocol="tcp" accept'
\`\`\`
Se lee por partes: \`rule\`; la familia de direcciones, \`family="ipv4"\`; el **origen**, \`source address="…"\` (la palabra \`source\` es obligatoria); el **puerto**, \`port port="3306" protocol="tcp"\` (el elemento se llama port y su atributo también: no es «port number»); y la acción al final, \`accept\`. Toda la regla va **entre comillas simples**, porque lleva dentro comillas dobles y espacios. Con \`--permanent\` se guarda en la configuración, pero no se aplica hasta un \`firewall-cmd --reload\`. Las opciones falsas del examen usaban «--permanent-direct» (no existe), «rule ip=» o \`address=\` sin \`source\`.

## Auditar accesos: auditd
Para cumplir normativas de seguridad hay que poder saber **quién ha accedido o modificado** ficheros críticos y cuándo. El componente de RHEL diseñado para una **auditoría detallada** según unas reglas es **\`auditd\`**, el demonio de auditoría del kernel: registra cada evento en \`/var/log/audit/audit.log\`. Las reglas se ponen con \`auditctl\` y los eventos se buscan con \`ausearch\`:
\`\`\`
auditctl -w /etc/passwd -p wa -k cuentas   # vigila escrituras (w) y cambios de atributos (a)
auditctl -l                                # lista las reglas
ausearch -k cuentas                        # los eventos con esa clave
\`\`\`
\`-w\` es la ruta vigilada, \`-p\` los accesos que interesan (**r** lectura, **w** escritura, **x** ejecución, **a** atributos) y \`-k\` una **clave** para encontrar luego sus eventos. Lo primero que verás con ausearch es el propio alta de la regla (un evento CONFIG_CHANGE): auditd también registra los cambios en su configuración. \`journalctl\` lee los registros de los servicios y \`top\` muestra los procesos, pero ninguno audita accesos a ficheros. Para que las reglas sobrevivan al reinicio se escriben en \`/etc/audit/rules.d/\`.`,
    setup: {
      services: { nginx: { description: 'The nginx HTTP and reverse proxy server', active: false, enabled: true, port: 443, docroot: '/var/www/html' } },
      setup: (sh) => {
        sh.selinux.labels['/var/www/html'] = 'user_home_t';
      },
    },
    objectives: [
      { label: 'Comprueba en qué modo está SELinux', check: ranCmd('getenforce') },
      { label: 'Intenta arrancar nginx y mira el error', check: ranCmd('systemctl', (a) => a.includes('nginx') && (a.includes('start') || a.includes('restart'))) },
      { label: 'Analiza la causa concreta del bloqueo con la herramienta de SELinux', check: (sh) => sh.log.some((e) => e.code === 0 && e.cmds.some((a) => (a[0] === 'sudo' ? a[1] : a[0]) === 'sealert')) },
      { label: 'Devuelve a /var/www/html la etiqueta que le corresponde', check: (sh) => sh.selinux.labels['/var/www/html'] === 'httpd_sys_content_t' },
      { label: 'Arranca nginx', check: serviceIs('nginx', { active: true }) },
      { label: 'Comprueba qué servicios permite la zona public', check: ranCmd('firewall-cmd', (a) => a.includes('--list-services') && a.includes('--zone=public')) },
      { label: 'Deja guardada una regla que permita el 3306/tcp solo desde 172.19.50.0/27', check: (sh) => (sh.firewall.permanent.rich ?? []).includes('rule family="ipv4" source address="172.19.50.0/27" port port="3306" protocol="tcp" accept') },
      { label: 'Vigila con auditd las escrituras en /etc/passwd, con la clave cuentas', check: (sh) => sh.audit.rules.some((r) => r.path === '/etc/passwd' && r.perms.includes('w') && r.key === 'cuentas') },
      { label: 'Busca los eventos de la clave cuentas', check: (sh) => sh.log.some((e) => e.code === 0 && e.cmds.some((a) => (a[0] === 'sudo' ? a[1] : a[0]) === 'ausearch' && a.includes('cuentas'))) },
    ],
    hints: [
      'getenforce · sudo systemctl start nginx',
      'sudo sealert -a /var/log/audit/audit.log',
      'sudo restorecon -Rv /var/www/html · sudo systemctl start nginx',
      'firewall-cmd --zone=public --list-services',
      `sudo firewall-cmd --permanent --zone=public --add-rich-rule='rule family="ipv4" source address="172.19.50.0/27" port port="3306" protocol="tcp" accept'`,
      'sudo auditctl -w /etc/passwd -p wa -k cuentas · sudo ausearch -k cuentas',
    ],
    curiosity: 'Si la web estuviera en una carpeta que no es la estándar (por ejemplo /srv/web), restorecon no bastaría: primero hay que decirle a la política qué contexto le corresponde, con semanage fcontext -a -t httpd_sys_content_t "/srv/web(/.*)?", y después aplicar restorecon.',
    exam: ['tai2025X-S2-15', 'tai2025A-S2-10', 'tai2025A-S2R1', 'tai2025A-S2-16'],
  },
  sgCripto,
];
