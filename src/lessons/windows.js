// Ruta «Windows y PowerShell»: de los primeros cmdlets a administrar un
// controlador de dominio, sobre el PowerShell simulado de
// engine/powershell/ps.js. Los objetivos miran el estado del equipo
// (ps.state) y lo que se ha ejecutado (ps.log, con los parámetros ya
// asociados a su nombre completo: -Rec cuenta como -Recurse).

import { psNode, replicationOk } from '../engine/powershell/ps.js';

// Algún cmdlet o programa ejecutado (con éxito, si ok) cumple el predicado.
const psRan = (name, pred = () => true, { ok = false } = {}) => (ps) =>
  ps.log.some((e) => (!ok || e.ok) && e.cmds.some((c) => c.name.toLowerCase() === name.toLowerCase() && pred(c)));
const args = (c) => (c.args ?? []).join(' ').toLowerCase();
const all = (...fns) => (ps) => fns.every((f) => f(ps));
const any = (...fns) => (ps) => fns.some((f) => f(ps));
const exists = (path, type) => (ps) => {
  const n = psNode(ps, path);
  return Boolean(n) && (!type || n.type === type);
};
const missing = (path) => (ps) => !psNode(ps, path);
const rule = (pred) => (ps) => ps.state.firewall.rules.some(pred);

const WIN11 = { os: 'win11' };

const SERVER_DC = (st) => {
  st.ad.role = 'dc';
  for (const f of ['AD-Domain-Services', 'RSAT-ADDS', 'DNS', 'RSAT-DNS-Server']) st.features[f].installed = true;
  st.services.NTDS = { display: 'Servicios de dominio de Active Directory', status: 'Running' };
  st.services.Netlogon = { display: 'Net Logon', status: 'Running' };
  st.services.DFSR = { display: 'Replicación DFS', status: 'Running' };
  st.services.DNS = { display: 'Servidor DNS', status: 'Stopped' };
  st.ad.replication.broken = true;
};

export const windows = [
  {
    id: 'win-basico',
    type: 'powershell',
    title: 'PowerShell desde cero',
    summary: 'Cmdlets Verbo-Sustantivo, Get-Help, Get-Command, alias y tus primeras carpetas.',
    exam: ['tai2025X-S2-20', 'tai2022-S2-2'],
    body: `**PowerShell** es la consola de administración de Windows: el equivalente a la terminal de Linux. Windows tiene además la vieja consola **cmd** (el «símbolo del sistema»), heredada de MS-DOS, cuyas órdenes (\`dir\`, \`copy\`, \`net user\`…) siguen funcionando dentro de PowerShell. Pero lo propio de PowerShell son los **cmdlets** (se pronuncia *command-lets*, «pequeñas órdenes»), y lo bueno de ellos es que sus nombres son largos pero **predecibles**.

## Verbo-Sustantivo
Todo cmdlet se llama **Verbo-Sustantivo**: el verbo dice qué haces y el sustantivo, sobre qué. Sabiendo los verbos más comunes, se puede adivinar el nombre de casi cualquier cmdlet:

| Verbo | Para… | Ejemplos |
|---|---|---|
| \`Get\` | consultar | \`Get-ChildItem\`, \`Get-Service\`, \`Get-LocalUser\` |
| \`Set\` | cambiar | \`Set-Location\`, \`Set-Content\` |
| \`New\` / \`Remove\` | crear / borrar | \`New-Item\`, \`Remove-Item\` |
| \`Copy\` / \`Move\` | copiar / mover | \`Copy-Item\`, \`Move-Item\` |
| \`Install\` / \`Start\` / \`Stop\` | instalar / arrancar / parar | \`Install-WindowsFeature\`, \`Start-Service\` |

Algunos para empezar: \`Get-Location\` dice en qué carpeta estás (el \`pwd\` de Linux) y \`Get-ChildItem\` lista su contenido (el \`ls\`). El nombre «Item» (elemento) se usa porque estos cmdlets valen tanto para ficheros como para carpetas, e incluso para otras cosas, como claves del registro.

## Parámetros
Los **parámetros** modifican lo que hace el cmdlet y se escriben con un guion delante y su valor detrás: \`-Path C:\\Informes\`, \`-Recurse\`. A diferencia de Linux, **no distinguen mayúsculas** y se pueden **abreviar** mientras no haya ambigüedad (\`-Rec\` vale por \`-Recurse\`).

Para crear cosas se usa \`New-Item\`, indicando con \`-ItemType\` qué se crea:
- \`New-Item -Path Informes -ItemType Directory\` crea una carpeta;
- \`New-Item -Path notas.txt -ItemType File -Value "texto"\` crea un fichero con ese contenido.

## Cómo no aprenderse nada de memoria
- \`Get-Help Copy-Item\` explica un cmdlet; con \`-Examples\`, enseña solo ejemplos de uso.
- \`Get-Command *-Item\` busca cmdlets con comodines: todos los que tienen el sustantivo Item.
- Muchos cmdlets tienen **alias**, nombres cortos que imitan a cmd o a Linux: \`ls\` y \`dir\` son \`Get-ChildItem\`; \`cd\` es \`Set-Location\`; \`cat\` es \`Get-Content\`. \`Get-Alias ls\` dice qué cmdlet se esconde detrás de un alias.

## La tubería y los objetos
Como en Linux, el símbolo \`|\` pasa el resultado de un cmdlet al siguiente. La diferencia es que en PowerShell no viaja texto, sino **objetos** con **propiedades** (un servicio tiene la propiedad \`Name\`, la propiedad \`Status\`…). Por eso se puede filtrar y elegir columnas por su nombre. El supuesto de 2025 preguntó cómo sacar los nombres de los servicios que están funcionando:
\`\`\`
Get-Service | Where-Object {$_.Status -eq "Running"} | Select-Object Name
\`\`\`
- \`Get-Service\` lista todos los servicios.
- \`Where-Object\` deja pasar solo los que cumplen la condición. Dentro de las llaves, \`$_\` es «el objeto que está pasando ahora», y \`-eq\` significa «es igual a» (los operadores de comparación de PowerShell son palabras: \`-eq\`, \`-ne\`, \`-gt\`, \`-lt\`).
- \`Select-Object Name\` se queda solo con la propiedad Name.

**Trampa**: el estado de un servicio en marcha es **Running**; los otros posibles son Stopped o Paused. Valores como *Enabled*, *Started* o *Active* no existen en \`Get-Service\`.

## Usuarios locales
Para ver la información de una cuenta de usuario **local** (de ese equipo, no del dominio) sigue valiendo la orden clásica \`net user Infocentro\`, que muestra su nombre completo, si está activa, cuándo caduca la contraseña y a qué grupos pertenece. El cmdlet moderno equivalente es \`Get-LocalUser\`. Y \`net localgroup administradores\` lista quién pertenece al grupo de administradores locales (en un Windows en español el grupo se llama así).`,
    setup: WIN11,
    objectives: [
      { label: 'Muestra en qué carpeta estás con Get-Location', check: psRan('Get-Location') },
      { label: 'Lista su contenido con Get-ChildItem', check: psRan('Get-ChildItem') },
      { label: 'Crea la carpeta Informes en tu carpeta personal', check: exists('C:\\Users\\alumno\\Informes', 'dir') },
      { label: 'Crea dentro el fichero notas.txt con el texto «Oposición TAI»', check: (ps) => /oposición tai/i.test(psNode(ps, 'C:\\Users\\alumno\\Informes\\notas.txt')?.content ?? '') },
      { label: 'Busca todos los cmdlets cuyo sustantivo es Item', check: psRan('Get-Command', (c) => /item/i.test(`${c.params.Name ?? ''} ${c.params.Noun ?? ''}`)) },
      { label: 'Descubre qué cmdlet se esconde detrás del alias ls', check: any(psRan('Get-Alias', (c) => /ls/i.test(c.params.Name ?? '')), psRan('Get-Help', (c) => /^ls$/i.test(c.params.Name ?? '')), psRan('Get-Command', (c) => /^ls$/i.test(c.params.Name ?? ''))) },
    ],
    hints: [
      'Get-Location',
      'Get-ChildItem (o su alias ls)',
      'New-Item -Path Informes -ItemType Directory',
      'New-Item -Path Informes\\notas.txt -ItemType File -Value "Oposición TAI"',
      'Get-Command *-Item (o Get-Command -Noun Item)',
      'Get-Alias ls',
    ],
    curiosity: 'Por dentro, PowerShell no pasa texto de una orden a otra, sino objetos .NET con propiedades. Por eso «Get-Service | Where-Object Status -eq Running» funciona sin recortar columnas como harías con grep y awk.',
  },
  {
    id: 'win-copiar',
    type: 'powershell',
    title: 'Copiar carpetas con Copy-Item',
    summary: '-Path, -Destination y -Recurse (no -Recursive): copiar el contenido o la carpeta (examen 2025).',
    body: `Te piden copiar **todo el contenido** de \`C:\\DirectorioA\` en \`C:\\DirectorioB\`, que **ya existe**, de forma **recursiva** (es decir, entrando en todas las subcarpetas). Es la pregunta 20 del supuesto II de 2025, y la respuesta correcta es esta:

\`\`\`
Copy-Item -Path "C:\\DirectorioA\\*" -Destination "C:\\DirectorioB" -Recurse
\`\`\`

Parece sencilla, pero el examen ofrecía cuatro variantes casi iguales. Hay tres detalles que deciden cuál es la buena.

## 1. El nombre del cmdlet
Se copia con **Copy-Item** (copiar un elemento, que puede ser un fichero o una carpeta). No existe *Copy-Path* ni *Copy-Directory*. Si sigues la regla Verbo-Sustantivo de la lección anterior, el sustantivo para ficheros y carpetas es siempre **Item**.

## 2. El parámetro -Recurse
Para que entre en las subcarpetas hace falta **-Recurse**. Ojo con la palabra exacta: *-Recursive* **no existe** y PowerShell da un error (pruébalo en la consola).

Sin \`-Recurse\`, Copy-Item copia los ficheros de la primera carpeta y crea las subcarpetas, pero **vacías**: no entra en ellas.

## 3. El asterisco
El \`\\*\` final del origen cambia el resultado:
- \`C:\\DirectorioA\\*\` significa «todo lo que hay **dentro** de A». Su contenido queda directamente en B.
- \`C:\\DirectorioA\`, sin \`\\*\`, significa «la carpeta A». Se copia la carpeta entera dentro de B y acabarías con \`C:\\DirectorioB\\DirectorioA\\…\`.

Como el enunciado pedía copiar el **contenido** en un destino **que ya existe**, la opción correcta es la del asterisco.

## Parámetros con nombre o por posición
\`-Path\` (origen) y \`-Destination\` (destino) son **posicionales**: si no escribes su nombre, PowerShell los asigna por orden, así que \`Copy-Item "C:\\A\\*" "C:\\B" -Recurse\` también funciona. Aun así, escribir el nombre de cada parámetro es más claro, y así aparece en la respuesta del examen.

Para comprobar el resultado, \`Get-ChildItem C:\\DirectorioB -Recurse\` lista el destino con todas sus subcarpetas.`,
    setup: {
      ...WIN11,
      files: {
        'C:\\DirectorioA\\acta.txt': 'Acta de la reunión del 3 de noviembre.\n',
        'C:\\DirectorioA\\presupuesto.xlsx': { content: '(hoja de cálculo)', size: 18432 },
        'C:\\DirectorioA\\Informes\\2025\\memoria.docx': { content: '(documento)', size: 40960 },
        'C:\\DirectorioA\\Informes\\2026\\memoria.docx': { content: '(documento)', size: 52224 },
        'C:\\DirectorioB\\LEEME.txt': 'Carpeta de destino de la copia.\n',
      },
    },
    objectives: [
      { label: 'Consulta la ayuda de Copy-Item', check: psRan('Get-Help', (c) => /^(copy-item|cp|copy|cpi)$/i.test(c.params.Name ?? '')) },
      { label: 'Mira todo lo que hay en C:\\DirectorioA, subcarpetas incluidas', check: psRan('Get-ChildItem', (c) => c.params.Recurse && /directorioa/i.test(c.params.Path ?? '')) },
      {
        label: 'Copia todo el contenido de A dentro de B, subcarpetas incluidas',
        check: all(exists('C:\\DirectorioB\\acta.txt', 'file'), exists('C:\\DirectorioB\\Informes\\2026\\memoria.docx', 'file'), exists('C:\\DirectorioB\\Informes\\2025\\memoria.docx', 'file'), missing('C:\\DirectorioB\\DirectorioA')),
      },
      {
        label: 'Comprueba el resultado listando C:\\DirectorioB de forma recursiva',
        check: all(exists('C:\\DirectorioB\\Informes\\2026\\memoria.docx'), (ps) => {
          const e = ps.log.at(-1);
          return e?.cmds.some((c) => c.name === 'Get-ChildItem' && c.params.Recurse && /directoriob/i.test(c.params.Path ?? ''));
        }),
      },
    ],
    hints: [
      'Get-Help Copy-Item (o Get-Help Copy-Item -Examples)',
      'Get-ChildItem C:\\DirectorioA -Recurse',
      'Copy-Item -Path "C:\\DirectorioA\\*" -Destination "C:\\DirectorioB" -Recurse   (si copiaste la carpeta entera, bórrala: Remove-Item C:\\DirectorioB\\DirectorioA -Recurse)',
      'Get-ChildItem C:\\DirectorioB -Recurse',
    ],
    curiosity: 'En cmd, lo mismo se hace con «xcopy C:\\DirectorioA C:\\DirectorioB /E /I» o, mejor, «robocopy C:\\DirectorioA C:\\DirectorioB /E», que además reintenta si falla la red y puede reanudar copias a medias.',
    exam: ['tai2025A-S2-20'],
  },
  {
    id: 'win-firewall',
    type: 'powershell',
    title: 'El Firewall de Windows: netsh y New-NetFirewallRule',
    summary: 'Consola de administrador, netsh advfirewall firewall add rule y su equivalente en PowerShell (examen 2025).',
    body: `En un **Windows 11** de la red de usuarios hay que permitir conexiones **entrantes TCP al puerto 8443** con una regla llamada **Puerto8443**. El cortafuegos de Windows (el **Firewall de Windows Defender**) se puede manejar con dos herramientas, y el examen pregunta por las dos, sobre todo por la más antigua, **netsh**.

## Los perfiles
El firewall de Windows tiene tres **perfiles**, cada uno con sus reglas y su propio estado (activado o no): **Dominio** (cuando el equipo ve a su controlador de dominio), **Privado** (una red de confianza, como la de casa) y **Público** (una red desconocida, como la de una cafetería). El **perfil actual** (*current profile*) es el que se está aplicando según la red a la que estás conectado.

## Primero, una consola de administrador
Cambiar el cortafuegos exige **elevación**, es decir, permisos de administrador. En Windows no hay \`sudo\`: se abre otra consola «como administrador» (clic derecho → *Ejecutar como administrador*) o, desde PowerShell:
\`\`\`
Start-Process powershell -Verb RunAs
\`\`\`
Aparece el aviso del **Control de cuentas de usuario** (UAC, la ventana que pide confirmar los cambios importantes) y, en la consola nueva, el título empieza por «Administrador:».

## netsh advfirewall
\`netsh\` (*network shell*) es una herramienta de configuración de red que funciona igual en cmd y en PowerShell. El cortafuegos está en su contexto **advfirewall**, y hay dos grupos de órdenes que conviene distinguir:

**El estado del firewall** (encendido o apagado, en cada perfil):
\`\`\`
netsh advfirewall show currentprofile            # estado del perfil activo
netsh advfirewall show allprofiles               # estado de los tres
netsh advfirewall set currentprofile state on    # activarlo en el perfil actual
netsh advfirewall set allprofiles state on       # activarlo en todos
\`\`\`
Se consulta con **show** y se cambia con **set ... state on**. Si el enunciado dice «algunos equipos no tienen el firewall habilitado», la respuesta es \`set allprofiles state on\`.

**Las reglas** (qué tráfico se deja pasar), dentro del subcontexto **advfirewall firewall**:
\`\`\`
netsh advfirewall firewall add rule name="Puerto8443" dir=in action=allow protocol=TCP localport=8443
netsh advfirewall firewall show rule name="Puerto8443"
\`\`\`
Fíjate bien en cada palabra, porque las opciones falsas del examen cambian solo una:
- el verbo es **add rule** (no *create* ni *set*);
- **dir=in** es entrante (para saliente, \`dir=out\`);
- **action=allow** permite (no existe *permit*; para bloquear, \`block\`);
- **localport** es el puerto de **este** equipo, el que recibe la conexión.

La misma plantilla sirve para cualquier puerto: el supuesto de 2019 pedía abrir el 4433 para un software de inventariado, con \`name="Inventariado" ... localport=4433\`. Y \`netsh firewall\`, sin *adv*, es el contexto antiguo de Windows XP, ya en desuso.

## Con PowerShell: New-NetFirewallRule
\`\`\`
New-NetFirewallRule -DisplayName "Puerto8443" -Direction Inbound -Protocol TCP -LocalPort 8443 -Action Allow
\`\`\`
Es lo mismo con nombres más claros: **-Direction** Inbound (entrante) u Outbound (saliente) y **-Action** Allow (permitir) o Block (bloquear). Para las conexiones **salientes** se filtra por el puerto **remoto** (\`-RemotePort\`), que es el del servidor al que te conectas: bloquear Telnet es \`-Direction Outbound -RemotePort 23 -Action Block\`.

## Comprobar la conexión
\`Test-NetConnection equipo -Port N\` intenta abrir una conexión TCP a ese puerto y dice si lo ha logrado (*TcpTestSucceeded*): es el equivalente en Windows del \`nc -vz\` de Linux.`,
    setup: WIN11,
    objectives: [
      { label: 'Consulta el estado del cortafuegos en todos los perfiles', check: psRan('netsh', (c) => args(c).includes('show allprofiles')) },
      { label: 'Abre una consola de PowerShell como administrador', check: (ps) => ps.state.elevated },
      { label: 'Crea con netsh la regla Puerto8443: TCP entrante al 8443, permitido', check: rule((r) => r.via === 'netsh' && r.name.toLowerCase() === 'puerto8443' && r.dir === 'in' && r.action === 'allow' && r.protocol === 'TCP' && r.localport === '8443') },
      { label: 'Compruébala con netsh', check: all(rule((r) => r.name.toLowerCase() === 'puerto8443'), psRan('netsh', (c) => /show rule name=(puerto8443|all)/.test(args(c)))) },
      { label: 'Con New-NetFirewallRule, bloquea las conexiones salientes a Telnet (TCP 23)', check: rule((r) => r.via === 'powershell' && r.dir === 'out' && r.action === 'block' && r.protocol === 'TCP' && String(r.remoteport) === '23') },
      { label: 'Comprueba con Test-NetConnection que llegas al puerto 3306 de db01', check: psRan('Test-NetConnection', (c) => c.params.Port === '3306' && /db01|10\.30\.20\.30/i.test(c.params.ComputerName ?? '')) },
    ],
    hints: [
      'netsh advfirewall show allprofiles',
      'Start-Process powershell -Verb RunAs',
      'netsh advfirewall firewall add rule name="Puerto8443" dir=in action=allow protocol=TCP localport=8443',
      'netsh advfirewall firewall show rule name="Puerto8443"',
      'New-NetFirewallRule -DisplayName "Bloquear-Telnet" -Direction Outbound -Protocol TCP -RemotePort 23 -Action Block',
      'Test-NetConnection db01 -Port 3306',
    ],
    curiosity: 'El Firewall de Windows Defender tiene tres perfiles: Dominio (cuando el equipo ve a su controlador de dominio), Privado y Público. Una regla puede aplicarse a uno, a varios o a todos (profile=any).',
    exam: ['tai2025A-S2R3', 'tai2025X-S2-4', 'tai2025X-S2-5', 'tai2019-S2-17', 'tai2019-S2R1'],
  },
  {
    id: 'win-red',
    type: 'powershell',
    title: 'El puesto de usuario: caché DNS y política de contraseñas',
    summary: 'ipconfig /displaydns y /flushdns (o Clear-DnsClientCache) y net accounts para ver y cambiar la política de cuentas local.',
    body: `Dos tareas de soporte al puesto que caen en los supuestos: arreglar un equipo que sigue buscando un servidor en su IP antigua y revisar la política de contraseñas de una máquina local. Estás en **PC-TAI-07**, un Windows 11 donde el cliente de correo no conecta desde que el servidor **correo.tai.local** se migró a otra máquina.

## La caché DNS del cliente
Cada vez que Windows traduce un nombre a una IP preguntando al servidor **DNS**, guarda la respuesta en su **caché de resolución** durante el tiempo de vida (**TTL**) que indica el registro. Así no tiene que volver a preguntar en cada conexión. El problema llega cuando el servidor cambia de IP: el equipo sigue usando la dirección vieja que tiene guardada hasta que caduca.
\`\`\`
ipconfig /displaydns          # lo que hay en la caché
ipconfig /flushdns            # vaciarla
\`\`\`
\`ipconfig /flushdns\` **vacía (purga) la caché de resolución DNS**, de modo que la próxima conexión vuelve a preguntar al servidor y obtiene la IP nueva. Es la respuesta de dos supuestos (2019 y 2022): \`ifconfig\` es de Unix, y \`/cleardns\` o \`/dnsflush\` no existen. En PowerShell, los cmdlets equivalentes son:
\`\`\`
Get-DnsClientCache            # como /displaydns
Clear-DnsClientCache          # como /flushdns
\`\`\`
Para comprobar si llegas al servicio, \`Test-NetConnection correo.tai.local -Port 993\` prueba el puerto de IMAPS (el correo entrante cifrado) y dice **TcpTestSucceeded: True** si responde.

## La política de cuentas: net accounts
La **política de cuentas** fija cómo tienen que ser las contraseñas de las cuentas locales del equipo y qué pasa si alguien se equivoca muchas veces. La orden clásica **\`net accounts\`** la muestra entera: longitud mínima de la contraseña, cuántos días dura como mínimo y como máximo, cuántas anteriores se recuerdan para no repetirlas, y el umbral y la duración del **bloqueo** de la cuenta (supuesto de 2019). Sus compañeras de la familia \`net\` hacen otras cosas: \`net user\` lista las cuentas, \`net localgroup\` los grupos, \`net config\` la configuración del servicio de estación de trabajo o servidor y \`net computer\` añade o quita equipos del dominio. Ninguna de ellas muestra la política de contraseñas.

Ver la política lo puede hacer cualquiera; **cambiarla exige una consola de administrador** (si no, «Error de sistema 5. Acceso denegado»):
\`\`\`
net accounts /minpwlen:12 /maxpwage:90
\`\`\`
\`/minpwlen\` es la longitud mínima (de 0 a 14), \`/maxpwage\` los días hasta que caduca la contraseña (o UNLIMITED), \`/minpwage\` los días que hay que esperar para volver a cambiarla y \`/uniquepw\` cuántas contraseñas anteriores se recuerdan. En un equipo unido al dominio manda la política que llega por **GPO** (directiva de grupo) desde Active Directory, que se impone a la local: \`net accounts\` sirve para ver lo que se está aplicando y para los equipos que no están en el dominio.`,
    setup: {
      os: 'win11',
      dnsCache: [
        { name: 'correo.tai.local', data: '10.30.20.99', ttl: 2711 },
        { name: 'srv-dc01.tai.local', data: '10.30.20.10', ttl: 3240 },
      ],
      setup: (st) => {
        st.remote['10.30.20.25'] = { name: 'correo', ports: [25, 443, 587, 993] };
      },
    },
    objectives: [
      { label: 'Mira qué tiene guardado la caché DNS del equipo', check: any(psRan('ipconfig', (c) => args(c).includes('/displaydns')), psRan('Get-DnsClientCache')) },
      { label: 'Comprueba con Test-NetConnection que el puerto 993 de correo.tai.local no responde', check: (ps) => ps.log.some((e) => e.cmds.some((c) => c.name === 'Test-NetConnection' && /correo/i.test(c.params?.ComputerName ?? '') && c.params?.Port === '993') && /TcpTestSucceeded : False/.test(e.out)) },
      { label: 'Vacía la caché DNS', check: all(any(psRan('ipconfig', (c) => args(c).includes('/flushdns')), psRan('Clear-DnsClientCache')), (ps) => !ps.state.dnsCache.some((e) => e.data === '10.30.20.99')) },
      { label: 'Comprueba que ahora sí llegas al 993 de correo.tai.local', check: (ps) => ps.log.some((e) => e.cmds.some((c) => c.name === 'Test-NetConnection' && /correo/i.test(c.params?.ComputerName ?? '') && c.params?.Port === '993') && /TcpTestSucceeded : True/.test(e.out)) },
      { label: 'Consulta la política de cuentas y contraseñas del equipo', check: psRan('net', (c) => /^accounts$/i.test(c.args?.[0] ?? '') && c.args.length === 1) },
      { label: 'Como administrador, exige contraseñas de al menos 12 caracteres', check: (ps) => ps.state.accounts.minLen >= 12 },
      { label: 'Y haz que caduquen a los 90 días', check: (ps) => ps.state.accounts.maxAge === 90 },
    ],
    hints: [
      'ipconfig /displaydns (o Get-DnsClientCache)',
      'Test-NetConnection correo.tai.local -Port 993',
      'ipconfig /flushdns (o Clear-DnsClientCache) y vuelve a probar el 993',
      'net accounts · Start-Process powershell -Verb RunAs · net accounts /minpwlen:12 /maxpwage:90',
    ],
    curiosity: 'La caché también guarda las respuestas negativas («ese nombre no existe») durante unos minutos: por eso, tras dar de alta un registro DNS nuevo, a veces un equipo sigue sin encontrarlo hasta que se hace /flushdns.',
    exam: ['tai2019-S2-11', 'tai2019-S2-20', 'tai2022-S2-1'],
  },
  {
    id: 'win-ad',
    type: 'concept',
    title: 'Active Directory en lo esencial',
    summary: 'Dominio, controlador de dominio, OU, GPO, PSO, FSMO y las consolas que hay que reconocer.',
    body: `En una organización con cientos de equipos Windows no se puede crear cada usuario en cada ordenador. Para eso existe **Active Directory**: un sistema que centraliza quién es quién y qué puede hacer cada uno.

## Qué es
**Active Directory** (AD), cuyo servicio principal se llama **AD DS** (*Active Directory Domain Services*, servicios de dominio), es el **servicio de directorio** de Windows Server. Un directorio es una base de datos que **almacena información sobre los objetos de la red** (usuarios, grupos, equipos, impresoras) y facilita a administradores y usuarios **buscarlos y usarlos**. Además, AD **autentica** a los usuarios (comprueba que son quienes dicen ser) mediante el protocolo **Kerberos**, que funciona con «tickets» que el usuario obtiene al iniciar sesión, con **NTLM** como mecanismo antiguo de reserva. Y les **aplica políticas** de configuración.

## Las piezas
- **Dominio**: la unidad de administración, con un nombre DNS (\`tai.local\`). Todos los usuarios y equipos de un dominio comparten las mismas reglas de seguridad. Varios dominios relacionados forman un **árbol**, y varios árboles, un **bosque**, el límite máximo de la organización.
- **Controlador de dominio (DC)**: un Windows Server que guarda una copia del directorio y atiende los inicios de sesión. Lo normal es tener **al menos dos**, que **replican** los cambios entre sí, para que si uno cae nadie se quede sin poder entrar.
- **Unidad organizativa (OU)**: una «carpeta» dentro del dominio para ordenar los objetos (por departamentos, por sedes) y **delegar** su administración en otra persona. Sobre todo: **a las OU se vinculan las GPO**.
- **Grupos**: conjuntos de usuarios que sirven para dar **permisos** de una vez. Según su **ámbito** (hasta dónde llegan) son de *dominio local*, *globales* o *universales*.
- **Sitios**: representan las ubicaciones físicas de la red (cada sede, con su conexión). Sirven para que la replicación entre sedes se haga de forma ordenada. Se crean en la consola de Sitios y servicios o con el cmdlet \`New-ADReplicationSite\`: \`New-ADReplicationSite PLANI\` crea el sitio PLANI (el nombre es el primer parámetro). *New-ADSite* no existe.

## Directivas de grupo (GPO)
Una **GPO** (*Group Policy Object*, objeto de directiva de grupo) es un paquete de configuración: reglas de contraseñas, fondo de escritorio, scripts de inicio, programas que se instalan, restricciones… Se **vincula** a un sitio, a un dominio o a una **OU**, y se aplica a los usuarios y equipos que contiene.

**Trampa del examen**: a pesar de su nombre, las GPO **no se vinculan a grupos**. Si quieres aplicar políticas a los «Profesores», la buena práctica es crear **primero una OU** para ellos y vincularle la GPO (también se puede filtrar una GPO por grupo de seguridad, pero no es lo primero).

Dos órdenes en los equipos cliente:
- \`gpupdate /force\` obliga a aplicar ya las directivas, sin esperar al ciclo de refresco.
- \`gpresult\` muestra el **conjunto resultante de directivas** (**RSoP**, *Resultant Set of Policy*): qué directivas se están aplicando de verdad a un usuario y a un equipo, después de combinar todas las GPO. \`gpresult /r\` da el resumen.

## Contraseñas distintas en un mismo dominio
La directiva de contraseñas del dominio (longitud mínima, caducidad…) es **una sola** para todos. Para que, por ejemplo, los administradores tengan una más estricta, se usan los **PSO** (*Password Settings Objects*), también llamados directivas de contraseña **específicas** o *fine-grained*. Se aplican directamente a **usuarios o grupos**, no a OU.

## Roles FSMO
Casi todo en AD lo puede hacer cualquier DC, pero hay cinco tareas que, para evitar conflictos, solo puede hacer **un** DC a la vez. Son los **roles FSMO** (*Flexible Single Master Operations*): maestro de **esquema** (la definición de qué objetos existen), de **nombres de dominio**, **emulador de PDC** (hora y contraseñas), maestro **RID** (reparte los identificadores) y de **infraestructura**. \`netdom query fsmo\` dice quién tiene cada uno.

## Las consolas que hay que reconocer
Las herramientas gráficas de administración son ficheros \`.msc\` que se abren escribiendo su nombre:

| Consola | Para… |
|---|---|
| \`dsa.msc\` | **Usuarios y equipos de Active Directory**: crear usuarios, grupos y OU, y añadir usuarios a grupos del dominio |
| \`gpmc.msc\` | Administración de directivas de grupo (GPO) |
| \`dnsmgmt.msc\` | DNS |
| \`dssite.msc\` | Sitios y servicios (replicación entre sedes) |
| \`lusrmgr.msc\` | Usuarios y grupos **locales** de un equipo (no del dominio) |

**Trampa**: para añadir un usuario a un grupo **global** del dominio desde el DC, la herramienta es \`dsa.msc\`; \`lusrmgr.msc\` solo ve las cuentas locales del equipo.`,
    quiz: [
      {
        q: 'Se quiere aplicar GPO al grupo de usuarios Profesores. ¿Qué conviene definir primero?',
        options: ['Una unidad organizativa (OU) para ellos', 'Un bosque nuevo', 'Una relación de confianza', 'Un rol FSMO'],
        answer: 0,
        why: 'Las GPO se vinculan a sitios, dominios y OU; agrupar a los Profesores en una OU es la buena práctica.',
      },
      {
        q: '¿Qué objeto permite aplicar una política de contraseñas distinta a un grupo dentro del mismo dominio?',
        options: ['Una GPO vinculada al grupo', 'Un PSO (Password Settings Object)', 'Un rol FSMO de PDC', 'Una OU nueva'],
        answer: 1,
        why: 'Las directivas de contraseña específicas (fine-grained) se crean como PSO y se aplican a usuarios o grupos.',
      },
      {
        q: 'Para añadir un usuario a un grupo global desde el DC, la herramienta gráfica nativa es…',
        options: ['lusrmgr.msc', 'netplwiz', 'dsa.msc (Usuarios y equipos de AD)', 'certmgr.msc'],
        answer: 2,
        why: 'lusrmgr.msc gestiona usuarios LOCALES; los de dominio se gestionan con dsa.msc.',
      },
      {
        q: '¿Qué protocolo usa Active Directory para autenticar a los usuarios?',
        options: ['RADIUS', 'Kerberos', 'TACACS+', 'SNMP'],
        answer: 1,
        why: 'Kerberos (con NTLM como reserva heredada).',
      },
    ],
    exam: ['tai2025A-P66', 'tai2025A-S2-18', 'tai2024A-S2-20', 'tai2025X-P27', 'tai2025X-S2-12', 'tai2022-S2R1', 'tai2019-S2-10'],
  },
  {
    id: 'win-dc',
    type: 'powershell',
    title: 'Instalar un controlador de dominio',
    summary: 'Install-WindowsFeature AD-Domain-Services -IncludeManagementTools y la promoción con Install-ADDSDomainController (examen 2025).',
    body: `**SRV-DC02** es un Windows Server 2019 unido al dominio **tai.local**. Hay que convertirlo en un **segundo controlador de dominio** (DC), para que el dominio no dependa de un solo servidor. Son **dos pasos** distintos, y el examen pregunta por el primero.

## Roles y características
En Windows Server, las funciones que puede cumplir un servidor se instalan como **roles** (servidor web, DNS, DHCP, Servicios de dominio de Active Directory…) y **características** (herramientas y componentes auxiliares). \`Get-WindowsFeature\` los lista todos, y marca con \`[X]\` los que ya están instalados.

## 1. Instalar el rol
\`\`\`
Install-WindowsFeature -Name AD-Domain-Services -IncludeManagementTools
\`\`\`
- **AD-Domain-Services** es el nombre interno del rol de Servicios de dominio de Active Directory (AD DS).
- \`-IncludeManagementTools\` añade las **herramientas de administración**: las consolas gráficas (\`dsa.msc\`…) y los cmdlets que hacen falta para el paso 2. Sin ellas no podrías promocionar el servidor.
- *Add-ADDSRole* y *New-ADDomainService* **no existen**: son las trampas del examen.

## 2. Promocionarlo
Instalar el rol solo deja preparado el software: el servidor **todavía no es un DC**. Convertirlo se llama **promocionar**, y hay tres cmdlets según lo que se quiera:
- **Install-ADDSDomainController**: lo añade como DC **adicional** de un dominio que **ya existe**. Es este caso.
- **Install-ADDSForest**: crea un **bosque nuevo** con su primer dominio (la primera vez que se monta Active Directory).
- **Install-ADDSDomain**: crea un dominio nuevo dentro de un bosque que ya existe.

\`\`\`
Install-ADDSDomainController -DomainName tai.local -InstallDns
\`\`\`
\`-InstallDns\` instala también el servidor DNS, que AD necesita para que los equipos encuentren a los controladores. El cmdlet pide la contraseña del **modo de restauración de servicios de directorio** (DSRM, un modo de arranque de emergencia para reparar el directorio) y reinicia el servidor.

Después quedan en marcha los servicios **NTDS** (el propio directorio, cuyo nombre viene de *NT Directory Services*) y **DNS**. Compruébalo con \`Get-Service\`.`,
    setup: {},
    objectives: [
      { label: 'Mira qué roles de Active Directory hay disponibles', check: psRan('Get-WindowsFeature') },
      { label: 'Instala el rol AD DS con sus herramientas de administración', check: (ps) => ps.state.features['AD-Domain-Services'].installed && ps.state.features['RSAT-ADDS'].installed },
      { label: 'Promociona SRV-DC02 a controlador de dominio adicional de tai.local, con DNS', check: (ps) => ps.state.ad.role === 'dc' && ps.state.ad.promotedWith === 'Install-ADDSDomainController' && ps.state.services.DNS?.status === 'Running' },
      {
        label: 'Comprueba que los servicios NTDS y DNS están en marcha',
        check: (ps) => ps.state.ad.role === 'dc' && Boolean(ps.log.at(-1)?.ok) && ps.log.at(-1).cmds.some((c) => c.name === 'Get-Service' && (!c.params.Name || c.params.Name.some((n) => /ntds/i.test(n)))),
      },
    ],
    hints: [
      'Get-WindowsFeature *AD*',
      'Install-WindowsFeature -Name AD-Domain-Services -IncludeManagementTools',
      'Install-ADDSDomainController -DomainName tai.local -InstallDns',
      'Get-Service NTDS, DNS',
    ],
    curiosity: 'Hasta Windows Server 2012 la promoción se hacía con el asistente dcpromo.exe. Hoy dcpromo solo avisa de que ya no se usa: el Administrador del servidor y estos cmdlets de ADDSDeployment lo sustituyen.',
    exam: ['tai2025A-S2-19'],
  },
  {
    id: 'win-replicacion',
    type: 'powershell',
    title: 'Errores de replicación: repadmin y dcdiag',
    summary: 'repadmin /replsummary, dcdiag y repadmin /syncall para encontrar y arreglar un DC que no replica (examen 2025).',
    body: `Tras instalar **SRV-DC02**, los cambios que se hacen en SRV-DC01 (un usuario nuevo, una contraseña cambiada) no llegan al otro controlador. Hay **errores de replicación**.

## Qué es la replicación
Cada controlador de dominio guarda **una copia completa** del directorio. La **replicación** es el mecanismo por el que los DC se envían los cambios unos a otros para que todas las copias sean iguales. Es **multimaestro**: cualquier DC acepta cambios y los propaga. Si la replicación falla, cada DC tiene una versión distinta: un usuario puede cambiar su contraseña en uno y no poder entrar con ella en otro.

## Las herramientas
- \`repadmin /replsummary\` da un **resumen del estado de replicación** entre todos los DC: con quién replica cada uno, cuántos intentos han fallado y el último error. Es lo primero que se mira, y la respuesta del examen.
- \`repadmin /showrepl\` da el **detalle** de la replicación de **este** DC con cada uno de sus vecinos.
- \`dcdiag\` hace un **diagnóstico completo** del DC: conectividad, DNS, servicios, replicación… \`dcdiag /q\` (*quiet*) muestra **solo los errores**, y \`dcdiag /test:dns\` lanza una prueba concreta.
- \`repadmin /syncall /AdeP\` **fuerza** la replicación con todos los asociados, sin esperar al siguiente ciclo. Las letras significan: **A**, todas las particiones del directorio; **d**, mostrar los servidores con su nombre completo; **e**, en toda la empresa (todos los sitios); **P**, empujar (*push*) los cambios de este DC hacia los demás.

Las otras opciones que aparecían en el examen hacen otras cosas: \`netdom query fsmo\` dice qué DC tiene cada rol FSMO, y \`nltest /sc_verify\` comprueba el **canal seguro** entre un equipo y su dominio (la relación de confianza que le permite autenticarse).

## Pista para la práctica
Active Directory depende del **DNS**: los DC se encuentran entre sí buscando su nombre en el DNS. Un error **8524** («error de búsqueda DNS») apunta a que algo falla ahí, por ejemplo que el servicio DNS esté parado.`,
    setup: { setup: SERVER_DC },
    objectives: [
      { label: 'Obtén el resumen del estado de replicación entre los DC', check: psRan('repadmin', (c) => args(c).startsWith('/replsummary')) },
      { label: 'Diagnostica el controlador de dominio con dcdiag', check: psRan('dcdiag') },
      { label: 'Arranca el servicio que está provocando el error', check: (ps) => ps.state.services.DNS.status === 'Running' },
      { label: 'Fuerza la replicación con todos los asociados', check: (ps) => ps.state.ad.replication.synced },
      { label: 'Comprueba que el resumen ya no tiene errores', check: (ps) => replicationOk(ps.state) && ps.state.ad.replication.checkedAfterFix === true },
    ],
    hints: [
      'repadmin /replsummary',
      'dcdiag /q (solo los errores) o dcdiag /test:dns',
      'Get-Service DNS · Start-Service DNS',
      'repadmin /syncall /AdeP',
      'repadmin /replsummary',
    ],
    curiosity: 'La replicación de AD es multimaestro: cualquier DC acepta cambios y los propaga a los demás. Dentro de un mismo sitio tarda segundos; entre sitios va por horarios que se configuran en Sitios y servicios (dssite.msc).',
    exam: ['tai2025A-S2R4'],
  },
  {
    id: 'win-sfc',
    type: 'powershell',
    title: 'Reparar Windows: sfc y DISM',
    summary: 'sfc /scannow, por qué a veces no puede reparar y DISM /RestoreHealth (examen 2024).',
    body: `SRV-DC02 da errores raros y pantallazos al arrancar algunos servicios. Sospechas que hay **ficheros del sistema dañados**: una actualización que se cortó, un disco con sectores defectuosos o un malware pueden corromper las bibliotecas y programas de los que depende Windows.

## sfc: el comprobador de recursos
\`\`\`
sfc /scannow
\`\`\`
\`sfc\` (*System File Checker*, comprobador de archivos de sistema) **examina todos los ficheros protegidos del sistema** y **reemplaza los dañados por una copia en caché**, guardada en el *almacén de componentes* (la carpeta \`C:\\Windows\\WinSxS\`, donde Windows conserva una copia buena de cada pieza del sistema). Necesita una consola de **administrador**. Con \`sfc /verifyonly\` solo comprueba, sin reparar nada.

Esta es literalmente la definición que dio el examen de 2024: «examina todos los archivos de sistema protegidos y reemplaza los archivos dañados con una copia en caché».

## ¿Y si la copia en caché también está mal?
Entonces sfc termina diciendo que encontró archivos dañados «pero **no pudo corregir** algunos»: no tiene de dónde sacar una copia buena. Primero hay que reparar el propio almacén con **DISM** (*Deployment Image Servicing and Management*, la herramienta de mantenimiento de imágenes de Windows), que descarga las piezas buenas de Windows Update:
\`\`\`
DISM /Online /Cleanup-Image /CheckHealth      # ¿está marcado como dañado?
DISM /Online /Cleanup-Image /RestoreHealth    # repáralo
\`\`\`
\`/Online\` indica que se trabaja sobre el Windows que está en marcha (y no sobre una imagen guardada en un fichero). Después se pasa **otra vez** \`sfc /scannow\`, que ahora sí podrá reparar todo. El orden correcto es, por tanto: sfc, DISM si sfc no pudo, y sfc de nuevo.

## No confundir
Cada herramienta repara una capa distinta del sistema:

| Herramienta | Repara… |
|---|---|
| \`sfc /scannow\` | los ficheros del **sistema** operativo |
| \`DISM /RestoreHealth\` | el **almacén de componentes** (la imagen de Windows de la que sfc saca las copias) |
| \`chkdsk /f\` | el **sistema de ficheros** del disco (NTFS); es el \`fsck\` de Windows |
| \`bootrec\`, \`bcdboot\` | el **arranque**, desde el entorno de recuperación |`,
    setup: {
      setup: (st) => {
        st.sfc.corrupt = ['C:\\Windows\\System32\\drivers\\netio.sys', 'C:\\Windows\\System32\\ntdsai.dll'];
        st.sfc.storeCorrupt = true;
      },
    },
    objectives: [
      { label: 'Examina y repara los ficheros protegidos del sistema', check: psRan('sfc', (c) => args(c) === '/scannow') },
      { label: 'Repara el almacén de componentes que usa sfc', check: (ps) => !ps.state.sfc.storeCorrupt },
      { label: 'Vuelve a pasar sfc hasta que repare todos los ficheros', check: (ps) => ps.state.sfc.repaired },
    ],
    hints: ['sfc /scannow', 'DISM /Online /Cleanup-Image /RestoreHealth', 'sfc /scannow'],
    curiosity: 'sfc deja un registro detallado de cada fichero que revisa en C:\\Windows\\Logs\\CBS\\CBS.log. Es enorme: lo habitual es filtrar las líneas con «[SR]» para ver solo las de sfc.',
    exam: ['tai2024A-P56'],
  },
  {
    id: 'win-iis',
    type: 'powershell',
    title: 'El servidor web IIS y la red desde la consola',
    summary: 'net start, iisreset y las copias de configuración con appcmd; route print, rutas persistentes con route -p y la caché ARP.',
    body: `Estás en **SRV-WEB01**, un Windows Server que publica la intranet con **IIS** (*Internet Information Services*, el servidor web de Microsoft). Los supuestos de sistemas preguntan casi siempre la orden exacta de tareas como estas: ver qué servicios están en marcha, reiniciar IIS, guardar su configuración antes de tocarla y revisar la red del servidor. Las vas a hacer todas.

## Qué servicios están en marcha: net start
Un **servicio** de Windows es un programa que funciona en segundo plano, sin ventana, y que normalmente arranca con el equipo: el cliente DNS, el cortafuegos o el propio servidor web. La orden clásica **\`net start\`**, **sin nada detrás**, **lista los servicios que están en ejecución**. Con un nombre detrás, \`net start W3SVC\`, arranca ese servicio, y \`net stop W3SVC\` lo para (las dos cosas, como administrador). En el examen, las opciones falsas eran «net view services», «net start process» y «net start all»: ninguna existe. En PowerShell, lo mismo se ve con \`Get-Service\`, que además enseña los parados.

IIS funciona con dos servicios: **W3SVC** (el **servicio de publicación World Wide Web**, el que atiende las peticiones HTTP) y **WAS** (el servicio de activación de procesos, que arranca los procesos que ejecutan cada aplicación).

## Reiniciar IIS: iisreset
Después de cambiar la configuración, o cuando una aplicación se queda colgada, se reinicia IIS con **\`iisreset\`**, todo junto y sin espacios (ni «IIS RESET», ni «RESET IIS», ni «RESETIIS»). Sin opciones **detiene y vuelve a arrancar** todos sus servicios. Con \`/stop\` solo los para, con \`/start\` solo los arranca y con \`/status\` dice en qué estado están. Como todo lo que toca servicios, necesita una consola de administrador.

## Copias de la configuración: AppCmd
Toda la configuración de IIS (los sitios, sus enlaces y puertos, los grupos de aplicaciones) se guarda en ficheros XML, sobre todo \`applicationHost.config\`. Antes de tocarla conviene hacer una **copia de seguridad de la configuración**, para poder volver atrás si algo sale mal. Se hace con **AppCmd** (\`appcmd.exe\`), la herramienta de línea de órdenes de IIS, que está en \`C:\\Windows\\System32\\inetsrv\` (en el simulador, esa carpeta está en el PATH, como suelen dejarla los administradores).

Todas las órdenes de AppCmd tienen la misma forma: **primero el verbo y después el objeto**, \`appcmd verbo objeto [nombre]\`. Los verbos son siempre los mismos (**list**, **add**, **delete**, **set**…) y los objetos son las piezas de IIS (**site**, **apppool**, **backup**…). Así:
\`\`\`
appcmd add backup "BackupManual"      # crea la copia
appcmd list backup                    # lista las copias que hay
appcmd restore backup "BackupManual"  # vuelve a esa configuración
appcmd list site                      # los sitios web
\`\`\`
Por eso, en el examen, la copia se crea con **\`appcmd add backup\`** y se listan con **\`appcmd list backup\`**: «create», «new», «show», «get» o «enumerate» no son verbos de AppCmd, y «backup add» tiene el orden al revés. El objeto se puede escribir en singular o en plural: la documentación de Microsoft usa \`list backups\`. Si se prefiere PowerShell, el módulo WebAdministration ofrece \`Backup-WebConfiguration\` y \`Restore-WebConfiguration\`.

## La tabla de rutas: route print
Cada equipo tiene una **tabla de enrutamiento**: la lista de redes que conoce y por qué **puerta de enlace** (*gateway*) se llega a cada una. Lo que no está en la tabla sale por la **ruta por defecto** (destino 0.0.0.0). En Windows se consulta con **\`route print\`** (o con \`netstat -r\`, que enseña lo mismo). En Linux es \`ip route\`, así que «route show», «ip route ls» o «ip route print» no valen en Windows.

Para llegar a una red que no está en la tabla, se añade una ruta con **\`route add\`**: la red de destino, su máscara detrás de la palabra \`mask\` y la puerta de enlace, que tiene que estar en la misma red que el equipo. Una ruta así **se pierde al reiniciar**; con **\`-p\`** (*persistent*) se guarda y sobrevive a los reinicios:
\`\`\`
route -p add 10.0.5.0 mask 255.255.255.0 10.30.20.150
\`\`\`
Las rutas persistentes salen al final de \`route print\`, en su propio apartado. En **Solaris** la idea es la misma con otra sintaxis, y es otra pregunta de examen: \`route -p add -net 10.0.5.0/24 -gateway 10.0.5.150\` añade una ruta **persistente** (\`-p\`) a la red (\`-net\`) a través de esa puerta de enlace (\`-gateway\`); «-static» o «route new» no existen.

## La caché ARP: arp -d
Dentro de una red local, los equipos no se envían las tramas por IP sino por la **dirección física** de la tarjeta de red, la **MAC**. Para averiguar la MAC que corresponde a una IP se usa el protocolo **ARP**, y cada equipo guarda las respuestas en su **caché ARP**. Si se cambia un equipo de la red por otro con la misma IP, la caché puede seguir apuntando a la MAC antigua y no habrá comunicación hasta que se borre.

\`arp -a\` **muestra** la caché, y **\`arp -d\`** **borra** sus entradas: con una IP detrás, solo esa; sin nada o con \`*\`, todas (hace falta ser administrador). En el examen, las opciones falsas eran «ip delete cache», «iptables -d mac» e «ip flush». En Linux moderno se hace con \`ip neigh flush all\`. La caché se vuelve a llenar sola en cuanto el equipo necesita hablar con alguien: lo verás si haces un \`ping\` después.`,
    setup: { host: 'SRV-WEB01', iis: {} },
    objectives: [
      { label: 'Lista los servicios que están en marcha con la orden clásica net', check: psRan('net', (c) => /^start$/i.test(c.args?.[0] ?? '') && c.args.length === 1) },
      { label: 'Reinicia IIS desde la línea de órdenes', check: (ps) => ps.state.iis.resets > 0 },
      { label: 'Guarda una copia de la configuración de IIS llamada BackupManual', check: (ps) => ps.state.iis.backups.includes('BackupManual') },
      { label: 'Lista las copias de configuración de IIS', check: psRan('appcmd', (c) => /^list$/i.test(c.args?.[0] ?? '') && /^backups?$/i.test(c.args?.[1] ?? ''), { ok: true }) },
      { label: 'Consulta la tabla de rutas del servidor', check: psRan('route', (c) => /\bprint\b/.test(args(c))) },
      { label: 'Añade una ruta persistente a 10.0.5.0/24 a través de 10.30.20.150', check: (ps) => ps.state.routes.some((r) => r.dest === '10.0.5.0' && r.mask === '255.255.255.0' && r.gw === '10.30.20.150' && r.persistent) },
      { label: 'Borra la caché ARP del servidor', check: psRan('arp', (c) => /^[-/]d$/i.test(c.args?.[0] ?? ''), { ok: true }) },
    ],
    hints: [
      'net start (sin nada detrás)',
      'iisreset',
      'appcmd add backup "BackupManual" · appcmd list backup',
      'route print · route -p add 10.0.5.0 mask 255.255.255.0 10.30.20.150',
      'arp -a · arp -d',
    ],
    curiosity: 'iisreset reinicia todo IIS de golpe, y con él todas las aplicaciones del servidor. Si solo falla una, es más fino reciclar su grupo de aplicaciones (appcmd recycle apppool /apppool.name:"NombreDelGrupo"), que no toca a las demás.',
    exam: ['tai2019-P64', 'tai2022-S2-14', 'tai2025X-S2-6', 'tai2025X-S2-7', 'tai2022-S2-20', 'tai2019-S2-6', 'tai2022-S2-6'],
  },
];
