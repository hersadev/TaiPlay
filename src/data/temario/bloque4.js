// Bloque IV · Sistemas y comunicaciones. Fichas de repaso propias (ver bloque1.js).

export const bloque4 = [
  {
    id: 'B4T01',
    short: 'Administración del sistema operativo',
    title:
      'Administración del sistema operativo y software de base. Actualización, mantenimiento y reparación del sistema operativo.',
    lessons: ['lx-sistema', 'lx-leer', 'lx-permisos', 'lx-procesos', 'lx-disco', 'lx-lvm', 'lx-cron', 'lx-paquetes', 'win-dc', 'win-replicacion', 'win-sfc'],
    body: `## Funciones del administrador
El **administrador de sistemas** se encarga de que los servidores y equipos de la organización funcionen de forma segura y continua. Sus tareas habituales son:
- **Gestionar usuarios y permisos**: dar de alta y de baja cuentas y decidir quién puede acceder a qué.
- **Instalar y actualizar software**, en especial los **parches de seguridad**, que corrigen vulnerabilidades conocidas.
- **Vigilar el rendimiento** (CPU, memoria, disco, red) y revisar los **registros** (*logs*), donde el sistema y los servicios anotan lo que pasa, para detectar problemas antes de que se conviertan en caídas.
- **Hacer copias de seguridad** y comprobar que se pueden restaurar.
- **Automatizar tareas** repetitivas con scripts y tareas programadas.
- **Documentar todos los cambios**, para que cualquier compañero sepa qué se hizo y pueda deshacerlo.

## Linux: chuleta de examen
Estas son las órdenes que más se preguntan. Debajo de la tabla se explica lo que no es evidente.

| Para… | Orden |
|---|---|
| Versión del kernel | \`uname -r\` |
| Arrancar un servicio al iniciar | \`systemctl enable nginx\` |
| Arrancarlo ahora / ver su estado | \`systemctl start\` / \`status\` |
| Puertos en escucha | \`ss -ltn\` (o \`netstat -tlnp\`) |
| Tabla de rutas / ruta a una IP | \`ip route show\` / \`ip route get IP\` |
| Seguir un log | \`tail -f fichero\` |
| Reparar un sistema de ficheros | \`fsck -y /dev/sda8\` (desmontado) |
| Copia comprimida | \`tar -czf copia.tar.gz dir/\` (extraer: \`-xzf\`) |
| Paquetes | \`dnf\`/\`yum\` (RHEL), \`apt\`/\`dpkg\` (Debian/Ubuntu) |
| Diario de systemd | \`journalctl -u servicio\`, \`journalctl -f\` |
| Auditoría | \`auditd\` (reglas con \`auditctl\`) |

- **systemd** es el sistema que arranca y gestiona los **servicios** (programas que se ejecutan en segundo plano, como un servidor web) en las distribuciones actuales. Su orden es \`systemctl\`. Ojo a la diferencia: \`enable\` hace que el servicio **arranque solo al iniciar el sistema**, pero no lo arranca ahora; \`start\` lo **arranca en ese momento**, pero no lo deja configurado para el próximo arranque.
- En \`ss -ltn\`, la **l** muestra solo los puertos en escucha (*listening*), la **t** los TCP y la **n** enseña los números de puerto en lugar de los nombres.
- \`tail -f\` muestra el final de un fichero y **sigue mostrando** las líneas nuevas según se escriben: ideal para ver un log en directo.
- \`fsck\` revisa y repara un sistema de ficheros; la opción \`-y\` responde «sí» a todas las reparaciones. Debe ejecutarse con el sistema de ficheros **desmontado**, porque si se está usando a la vez se puede corromper más.
- En \`tar -czf\`, la **c** crea el archivo, la **z** lo comprime con gzip y la **f** indica el nombre del fichero; para extraer se cambia la c por la **x**.
- Los **gestores de paquetes** instalan, actualizan y quitan software resolviendo sus dependencias: \`dnf\` (antes \`yum\`) en la familia Red Hat y \`apt\` en la familia Debian. \`dpkg\` es la herramienta de bajo nivel de Debian, que instala ficheros .deb sueltos.
- \`journalctl\` lee el **diario de systemd**, donde se guardan los logs de los servicios: \`-u\` filtra por servicio y \`-f\` sigue los mensajes nuevos.
- \`auditd\` es el servicio de **auditoría** del kernel: registra con detalle quién accede a qué ficheros o ejecuta qué órdenes, según las reglas que se definen con \`auditctl\`.

**Cron** es el programador de tareas de Linux: ejecuta órdenes automáticamente en los momentos indicados. Cada línea del fichero *crontab* empieza por **cinco campos**: **minuto**, **hora**, **día del mes**, **mes** y **día de la semana**, seguidos de la orden. Un \`*\` significa «cualquiera». Por ejemplo, \`0 5 8 11 *\` significa minuto 0, hora 5, día 8, mes 11 y cualquier día de la semana: **el 8 de noviembre a las 05:00**.

## LVM (gestión de volúmenes)
Con particiones normales, el tamaño de cada una queda fijado en el disco y es difícil cambiarlo. **LVM** (*Logical Volume Manager*) añade una capa intermedia que permite **juntar varios discos y repartir el espacio con flexibilidad**. Tiene tres niveles:
1. **PV** (*Physical Volume*, volumen físico): un disco o una partición que se pone a disposición de LVM.
2. **VG** (*Volume Group*, grupo de volúmenes): una «bolsa» de espacio que suma uno o varios PV.
3. **LV** (*Logical Volume*, volumen lógico): un trozo de esa bolsa, que funciona como una partición y sobre el que se crea el sistema de ficheros.

Para **ampliar un volumen en caliente** (sin parar el servicio) hay dos pasos, y el examen pregunta por el segundo:
1. Ampliar el volumen lógico con \`lvextend\`.
2. Hacer crecer el **sistema de ficheros** para que ocupe el nuevo espacio: \`xfs_growfs\` si es **XFS** o \`resize2fs\` si es **ext4**.

Un detalle importante: **XFS se puede ampliar, pero no reducir**.

## Windows
- \`sfc /scannow\` revisa los **archivos de sistema protegidos** y repara los dañados con una **copia en caché**. Si esa copia también está dañada, se usa \`DISM\`, que repara la imagen de Windows de la que salen. \`chkdsk\` revisa el disco y el sistema de ficheros. Las actualizaciones llegan por **Windows Update** o, en las organizaciones, por **WSUS** (*Windows Server Update Services*), un servidor propio que descarga las actualizaciones y decide cuáles se distribuyen a los equipos.
- **PowerShell** es la consola de administración de Windows. Sus órdenes (*cmdlets*) siguen la forma **verbo-sustantivo**:
  - \`Install-WindowsFeature -Name AD-Domain-Services -IncludeManagementTools\` **instala el rol** de Servicios de dominio de Active Directory, junto con sus herramientas de administración.
  - \`Copy-Item -Path origen -Destination destino -Recurse\` **copia de forma recursiva**, es decir, una carpeta con todo su contenido.`,
    quiz: [
      {
        q: '¿Qué orden hace que un servicio arranque al encender el servidor?',
        options: ['systemctl start', 'systemctl enable', 'service autostart', 'systemctl run'],
        answer: 1,
        why: 'enable lo deja activado al arranque; start lo arranca ahora.',
      },
      {
        q: 'Para reparar automáticamente un sistema de ficheros desmontado:',
        options: ['mount -T', 'fsck -y', 'chkdsk', 'mkfs'],
        answer: 1,
        why: 'fsck -y responde «sí» a todas las reparaciones.',
      },
      {
        q: '¿Cuándo se ejecuta «30 2 * * 1»?',
        options: ['El 2 de cada mes a las 00:30', 'Los lunes a las 02:30', 'Cada 30 minutos', 'El 30 de febrero'],
        answer: 1,
        why: 'Minuto 30, hora 2, día de la semana 1 (lunes).',
      },
    ],
  },
  {
    id: 'B4T02',
    short: 'Bases de datos, almacenamiento y backup',
    title:
      'Administración de bases de datos. Sistemas de almacenamiento y su virtualización. Políticas, sistemas y procedimientos de backup y su recuperación. Backup de sistemas físicos y virtuales. Virtualización de sistemas y virtualización de puestos de usuario.',
    lessons: ['dk-conceptos', 'f-almacenamiento', 'lx-disco', 'lx-lvm', 'lx-sistema'],
    body: `## El administrador de bases de datos (DBA)
El **DBA** (*Database Administrator*) es el responsable de que las bases de datos estén disponibles, sean rápidas y estén protegidas. Sus funciones son:
- **Instalar y configurar** el SGBD.
- **Gestionar usuarios y permisos**.
- Hacer **copias de seguridad** y **recuperaciones**.
- **Ajustar el rendimiento** (*tuning*): crear los **índices** adecuados y revisar los **planes de ejecución**, que son la estrategia que elige el SGBD para resolver cada consulta (qué índices usa, en qué orden une las tablas).
- **Vigilar la integridad y la seguridad** de los datos.

## Almacenamiento
Hay tres formas de conectar el almacenamiento a los servidores, y la diferencia clave es **qué ve el servidor**: ficheros o bloques. Un *bloque* es un trozo de disco en bruto, sin estructura; el servidor que lo recibe le pone su propio sistema de ficheros, como si fuera un disco local.
- **DAS** (*Direct Attached Storage*): discos **conectados directamente** al servidor (dentro o por cable). Simple, pero no se comparte.
- **NAS** (*Network Attached Storage*): un equipo de almacenamiento **en red** que comparte **ficheros**, con protocolos como **NFS** (habitual en Unix/Linux) o **SMB/CIFS** (habitual en Windows). Es **sencillo y barato**: las carpetas compartidas de una oficina.
- **SAN** (*Storage Area Network*): una **red dedicada** solo al almacenamiento, que entrega **bloques**. Usa **Fibre Channel** (una tecnología de red específica, muy rápida) o **iSCSI** (el protocolo de disco SCSI transportado por redes IP normales). Es **más rápida**, pero **cara y compleja**; la usan, por ejemplo, las bases de datos y la virtualización.

**RAID** combina varios discos para ganar rendimiento, tolerancia a fallos o ambas cosas:
- **RAID 0** (*striping*): **reparte** los datos entre los discos, sin redundancia. Es más rápido, pero si falla un disco **se pierde todo**.
- **RAID 1** (espejo): **duplica** los datos en dos discos. Si falla uno, el otro tiene todo. Se aprovecha la mitad de la capacidad.
- **RAID 5**: reparte los datos y la **paridad** (información calculada con la que se puede reconstruir lo que había en un disco perdido) entre todos los discos. **Tolera el fallo de 1 disco** y necesita al menos 3. Se pierde la capacidad de un disco.
- **RAID 6**: como el 5, pero con doble paridad: **tolera 2 fallos**. Necesita al menos 4 discos.
- **RAID 10** (1+0): **combina espejo y reparto**: primero se hacen espejos y luego se reparte entre ellos. Rápido y tolerante a fallos, pero se aprovecha la mitad.

Un RAID **no es una copia de seguridad**: si se borra un fichero por error o lo cifra un ransomware, el cambio se aplica a todos los discos a la vez.

## Copias de seguridad
**Tipos de copia**. Lo que se pregunta es desde cuándo copia cada una:
- **Completa**: copia **todo**. Es la más lenta de hacer y la que más ocupa, pero para restaurar basta con ella.
- **Incremental**: copia lo cambiado desde la **última copia de cualquier tipo** (completa o incremental). Es la **más rápida de hacer** y la que menos ocupa, pero la **más lenta de restaurar**: hace falta la última completa **y todas** las incrementales posteriores, en orden.
- **Diferencial**: copia lo cambiado desde la **última completa**. Cada día ocupa algo más que el anterior, pero para restaurar basta con la completa y **la última diferencial**.

Ejemplo: completa el domingo y una copia cada día. Si el jueves hay que restaurar, con incrementales se necesitan la del domingo y las de lunes, martes y miércoles; con diferenciales, solo la del domingo y la del miércoles.

**Regla 3-2-1**: tener **3** copias de los datos (la original y dos más), en **2** soportes distintos (por ejemplo, disco y cinta, o disco y nube) y con **1** de ellas **fuera de la sede** (o fuera de la organización), para sobrevivir a un incendio o a un ataque que afecte a todo el edificio.

**RPO y RTO**, los dos objetivos con los que se diseña la recuperación:
- **RPO** (*Recovery Point Objective*): **cuántos datos puedes permitirte perder**, medido en tiempo. Si el RPO es de 24 horas, basta con una copia diaria; si es de 5 minutos, hace falta replicación casi continua.
- **RTO** (*Recovery Time Objective*): **cuánto puedes tardar en recuperar el servicio** tras una caída.

**Snapshot frente a backup**: el **snapshot** (instantánea) es una **foto del estado** de un disco o una máquina virtual **en un instante**, que se hace en segundos y suele **depender del almacenamiento original** (si se estropea el disco, se pierde también el snapshot). El **backup** es una **copia independiente**, que puede guardarse **en otro medio y en otro lugar**. Por eso **un snapshot no sustituye a un backup**.

## Virtualización
La **virtualización** permite ejecutar **varias máquinas virtuales** (cada una con su propio sistema operativo) sobre un mismo servidor físico, repartiendo sus recursos. El software que lo hace posible es el **hipervisor**, y hay dos tipos:
- **Tipo 1** (*bare-metal*, «sobre el metal»): se instala **directamente sobre el hardware**, sin sistema operativo debajo. Es el de los centros de datos, por rendimiento y seguridad: **ESXi** (VMware), **Hyper-V** (Microsoft) y **KVM** (Linux).
- **Tipo 2** (alojado): se instala **como un programa más** sobre un sistema operativo normal. Es el de los ordenadores personales, para pruebas: **VirtualBox** y **VMware Workstation**.

Para los **puestos de usuario** existe la **VDI** (*Virtual Desktop Infrastructure*): los **escritorios** de los usuarios son máquinas virtuales que se ejecutan en el **CPD** (el centro de proceso de datos), y el usuario se conecta a ellos desde cualquier equipo. Ejemplos: **Citrix** o **VMware Horizon**. Así los datos no salen del CPD y es más fácil mantener los puestos.`,
    quiz: [
      {
        q: 'La copia que guarda los cambios desde la última completa es la…',
        options: ['incremental', 'diferencial', 'espejo', 'snapshot'],
        answer: 1,
        why: 'La diferencial siempre compara con la última completa.',
      },
      {
        q: '¿Qué sistema de almacenamiento trabaja a nivel de bloques?',
        options: ['NAS', 'SAN', 'NFS', 'SMB'],
        answer: 1,
        why: 'SAN, a nivel de bloques; NAS, a nivel de ficheros.',
      },
      {
        q: 'El RPO mide…',
        options: ['el tiempo de recuperación', 'la pérdida de datos aceptable', 'el número de copias', 'el tamaño del backup'],
        answer: 1,
        why: 'Recovery Point Objective. El RTO es el tiempo de recuperación.',
      },
    ],
  },
  {
    id: 'B4T03',
    short: 'Correo, contenedores y cloud',
    title:
      'Administración de servidores de correo electrónico y sus protocolos. Administración de contenedores y microservicios. Cloud Computing. IaaS, PaaS, SaaS. Nubes privadas, públicas e híbridas.',
    lessons: ['dk-conceptos', 'dk-imagenes', 'dk-primer', 'dk-servicios', 'dk-parar', 'dk-exec', 'dk-build', 'dk-compose', 'dk-k8s'],
    body: `## Correo electrónico
El correo usa protocolos distintos para **enviar** y para **leer**:
- **SMTP** (*Simple Mail Transfer Protocol*) **envía** el correo: desde el cliente al servidor y **entre servidores**. Usa el puerto **25** entre servidores, el **587** (*submission*) para que los clientes entreguen su correo con autenticación, y el **465** para SMTP directamente sobre TLS.
- **POP3** (puerto **110**; **995** con TLS) **descarga** el correo al cliente y normalmente lo borra del servidor. La sincronización va **en un solo sentido**: si lees un correo en el móvil, el ordenador no se entera.
- **IMAP** (puerto **143**; **993** con TLS) **mantiene el correo en el servidor** y lo **sincroniza** (carpetas, leídos, borrados) entre **todos los dispositivos**. Es el habitual hoy.

**Servidores de correo**: **Postfix** (el más común en Linux; se configura en \`/etc/postfix/main.cf\`, y el nombre con el que se presenta a otros servidores en el saludo HELO se fija con \`smtp_helo_name\`), **Sendmail**, **Exim** y **Exchange** (de Microsoft).

**Antispam y autenticación del remitente**: el correo se puede falsificar fácilmente, así que se usan tres mecanismos que se publican en el DNS del dominio:
- **SPF**: lista **qué servidores pueden enviar** correo en nombre del dominio.
- **DKIM**: el servidor que envía **firma** cada mensaje; el receptor comprueba la firma con una clave pública publicada en el DNS, lo que garantiza que el mensaje no se ha alterado.
- **DMARC**: indica **qué hacer** con los mensajes que no superan SPF o DKIM (dejarlos pasar, enviarlos a spam o rechazarlos) y a quién enviar informes.

## Contenedores
Un **contenedor** empaqueta una aplicación con **todo lo que necesita** (librerías, configuración) para que funcione igual en cualquier sitio. A diferencia de una máquina virtual, **no lleva un sistema operativo completo**: comparte el kernel del anfitrión, así que es mucho más ligero y arranca en segundos.

Dos conceptos de **Docker** que hay que distinguir:
- Una **imagen** es la **plantilla** de solo lectura (la aplicación y sus dependencias). Se construye con un **Dockerfile** (un fichero de instrucciones) y \`docker build\`, y se descarga de un **registro** como Docker Hub.
- Un **contenedor** es una **instancia en ejecución** de una imagen. De una imagen pueden lanzarse muchos contenedores.

**Órdenes de Docker** que se preguntan:
- \`pull\`: descarga una imagen. \`images\`: lista las imágenes locales.
- \`run\`: **crea y arranca** un contenedor, y **descarga la imagen si falta**.
- \`ps -a\`: lista los contenedores, también los parados (sin \`-a\`, solo los que están en marcha).
- \`logs\`: muestra la salida de un contenedor. \`exec\`: ejecuta una orden dentro de un contenedor en marcha (por ejemplo, abrir una shell).
- \`stop\`: envía **SIGTERM**, una señal que pide al proceso que **se cierre de forma ordenada**. \`kill\`: envía **SIGKILL**, que lo **mata inmediatamente**.
- \`rm\`: **borra contenedores**. \`rmi\`: **borra imágenes**.
- \`docker compose\`: **levanta varios servicios a la vez** (por ejemplo, una web y su base de datos) a partir de un fichero que los describe.

**Alternativas** a Docker: **Podman** (compatible con las órdenes de Docker, pero sin un servicio central y pudiendo funcionar sin privilegios de root), **containerd** y **CRI-O** (motores de contenedores de bajo nivel, los que usa Kubernetes).

## Microservicios y Kubernetes
Los **microservicios** dividen una aplicación en **servicios pequeños e independientes**, cada uno con una función, que se comunican por **API** y se **despliegan por separado**. Así se puede actualizar o escalar una parte sin tocar el resto, a cambio de más complejidad para gestionar tantas piezas.

**Kubernetes** es el **orquestador** de contenedores más usado: decide en qué servidor corre cada contenedor, los reinicia si fallan y los multiplica si hay más carga. Sus objetos básicos:
- **Pod**: la **unidad mínima**; uno o varios contenedores que se ejecutan juntos y comparten red y almacenamiento.
- **Deployment**: declara **cuántas copias** de un Pod deben estar en marcha y cómo actualizarlas sin cortes.
- **Service**: da una **dirección estable** a un grupo de Pods (que cambian continuamente) y reparte el tráfico entre ellos. Admite los protocolos **TCP**, **UDP** y **SCTP**.

El **plano de control** (el «cerebro» del clúster) lo forman:
- **kube-apiserver**: la puerta de entrada; todas las órdenes pasan por su API.
- **etcd**: la base de datos que guarda **el estado** del clúster.
- **kube-scheduler**: **decide en qué nodo va cada Pod**, según los recursos libres.
- **kube-controller-manager**: vigila que el estado real coincida con el deseado (si se cae un Pod, crea otro).

En **cada nodo** (cada servidor que ejecuta Pods) trabajan el **kubelet** (el agente que arranca y vigila los Pods del nodo) y **kube-proxy** (que configura la red para que funcionen los Services).

## Cloud computing
**Definición del NIST** (SP 800-145): la nube es un modelo para **acceder por red, bajo demanda**, a un **conjunto compartido de recursos configurables** (servidores, almacenamiento, aplicaciones) que se **aprovisionan y liberan rápidamente** con un esfuerzo mínimo de gestión.

**Cinco características esenciales**:
- **Autoservicio bajo demanda**: el cliente obtiene recursos él mismo, cuando quiere, sin hablar con nadie del proveedor.
- **Amplio acceso a la red**: se accede desde cualquier dispositivo a través de la red.
- **Agrupación de recursos** (*pooling*, multiusuario): los recursos del proveedor se comparten entre muchos clientes y se asignan dinámicamente.
- **Elasticidad rápida**: los recursos crecen o se reducen enseguida según la demanda.
- **Servicio medido**: el uso se mide y **se paga por lo que se usa**.

**Modelos de servicio**, de más a menos control para el cliente:
- **IaaS** (infraestructura como servicio): el proveedor da **máquinas virtuales, red y almacenamiento**; el cliente gestiona el **sistema operativo** y todo lo que hay encima. Ejemplos: **Amazon EC2**, **Azure Virtual Machines**, **Google Compute Engine**.
- **PaaS** (plataforma como servicio): el proveedor gestiona también el **sistema operativo** y el **entorno de ejecución**; el cliente **solo despliega su código y sus datos**. Ejemplos: **Azure App Service**, **Google App Engine**, **Heroku**.
- **SaaS** (software como servicio): el cliente **usa una aplicación terminada**, sin gestionar nada técnico. Ejemplos: **Microsoft 365**, **Gmail**, **Salesforce**.
- **FaaS** o *serverless* (funciones como servicio): se ejecutan **funciones sueltas** en respuesta a **eventos** (una subida de fichero, una petición) y se **paga por ejecución**. El cliente no ve ningún servidor, aunque los haya. Ejemplos: **AWS Lambda**, **Azure Functions**.

**Responsabilidad compartida**: la seguridad ***de* la nube** (los centros de datos, el hardware, la red del proveedor) es del **proveedor**, y la seguridad ***en* la nube** (los datos, las identidades, la configuración) es del **cliente**. Cuanto más se sube de IaaS a SaaS, más responsabilidad asume el proveedor; pero los **datos** y los **accesos** son **siempre del cliente**.

**Modelos de despliegue**:
- **Privada**: para **una sola organización**, en sus instalaciones o en las de un tercero; por ejemplo, montada con **OpenStack** (software libre para crear nubes propias).
- **Pública**: de un proveedor, **compartida por muchos clientes**: **AWS**, **Azure**, **Google Cloud**.
- **Comunitaria**: compartida por **organizaciones con necesidades comunes** (por ejemplo, varios organismos públicos).
- **Híbrida**: **combina dos o más nubes distintas** (lo normal, una privada y una pública), que siguen siendo independientes pero están unidas por una tecnología que permite la **portabilidad** de datos y aplicaciones entre ellas.
- **Multinube**: usar **varios proveedores públicos** a la vez.

**Riesgos**: la **dependencia del proveedor** (*vendor lock-in*: que cueste mucho cambiarse a otro), la **ubicación de los datos** (el RGPD limita enviarlos fuera de la UE), la **disponibilidad de la conexión** (sin red no hay servicio) y una **mala configuración** (la causa más frecuente de filtraciones en la nube).

En el **sector público**, los servicios en la nube deben cumplir el **ENS**: el proveedor necesita la **certificación de conformidad** en la categoría del sistema, y la guía **CCN-STIC 823** explica cómo usarlos de forma segura.`,
    quiz: [
      {
        q: 'Puerto estándar de IMAPS:',
        options: ['143', '110', '995', '993'],
        answer: 3,
        why: '993 es IMAP sobre TLS; 995 es POP3S.',
      },
      {
        q: '¿Qué protocolo deja el correo en el servidor y lo sincroniza entre dispositivos?',
        options: ['POP3', 'IMAP', 'SMTP', 'MIME'],
        answer: 1,
        why: 'IMAP.',
      },
      {
        q: 'docker stop frente a docker kill:',
        options: ['Son lo mismo', 'stop manda SIGTERM (cierre ordenado) y kill SIGKILL (inmediato)', 'kill borra el contenedor', 'stop borra la imagen'],
        answer: 1,
        why: 'kill corta al instante; ninguno de los dos borra nada.',
      },
      {
        q: 'Si el proveedor gestiona el sistema operativo y el entorno de ejecución, y el cliente solo despliega su código, el modelo es…',
        options: ['IaaS', 'PaaS', 'SaaS', 'On-premise'],
        answer: 1,
        why: 'En IaaS el cliente gestiona el sistema operativo; en SaaS ni siquiera despliega código.',
      },
      {
        q: '¿Cuál NO es una de las cinco características esenciales del cloud según el NIST?',
        options: ['Elasticidad rápida', 'Servicio medido', 'Autoservicio bajo demanda', 'Ubicación fija de los datos'],
        answer: 3,
        why: 'Las otras dos son el amplio acceso a la red y la agrupación de recursos.',
      },
    ],
  },
  {
    id: 'B4T04',
    short: 'Administración de redes locales',
    title: 'Administración de redes de área local. Gestión de usuarios. Gestión de dispositivos. Monitorización y control de tráfico.',
    lessons: ['f-redes', 'rd-vlan', 'rd-ios-vlan', 'rd-ios-svi', 'lx-red', 'rd-monitor', 'rd-snmp', 'rd-gestion', 'win-ad', 'win-red'],
    body: `## Usuarios: Active Directory
**Active Directory** (AD) es el **servicio de directorio** de Microsoft: una base de datos central con los usuarios, los equipos, los grupos y las impresoras de la organización, que permite iniciar sesión con la misma cuenta en cualquier equipo y gestionarlo todo desde un sitio. Los servidores que la guardan son los **controladores de dominio**.

**Estructura lógica**:
- **Dominio**: la unidad básica de administración; un conjunto de objetos que comparten la misma base de datos del directorio y las mismas políticas (por ejemplo, \`empresa.local\`).
- **Árbol**: varios dominios que comparten un **espacio de nombres contiguo** (\`empresa.local\` y \`ventas.empresa.local\`).
- **Bosque**: uno o varios árboles que comparten el mismo esquema y confían entre sí. Es el límite de seguridad de AD.
- **Unidades Organizativas (OU)**: **carpetas** dentro de un dominio que **organizan los objetos** (por departamento, por sede). A ellas se vinculan las **GPO** (directivas de grupo, *Group Policy Objects*), que aplican configuraciones a todos los usuarios o equipos que contienen: el fondo de pantalla, las restricciones de software, los requisitos de contraseña…

**Herramientas**:
- **dsa.msc**: la consola **Usuarios y equipos de Active Directory**, para crear y gestionar cuentas.
- **gpmc.msc**: la consola de **administración de directivas de grupo**.
- \`repadmin /replsummary\`: un **resumen de la replicación** entre controladores de dominio (los controladores se copian los cambios entre sí, y conviene comprobar que lo hacen bien).
- \`dcdiag\`: **diagnóstico** de un controlador de dominio.

Normalmente un dominio tiene **una sola política de contraseñas**. Los **PSO** (*Password Settings Objects*, o directivas de contraseña específicas) permiten aplicar **políticas de contraseña distintas** a usuarios o grupos concretos dentro del mismo dominio (por ejemplo, contraseñas más largas para los administradores).

**Protocolos de autenticación y acceso**:
- **LDAP** (*Lightweight Directory Access Protocol*): el protocolo estándar para **consultar y modificar directorios** como AD. Usa el puerto **389** (y el **636** con TLS, LDAPS).
- **RADIUS**: un servidor central de **autenticación** al que preguntan los equipos de red (puntos de acceso wifi, switches, VPN) si un usuario puede entrar.
- **802.1X**: un estándar de **control de acceso a la red por puerto**: un dispositivo que se conecta a un switch o a una wifi no obtiene acceso hasta que se **autentica**, normalmente contra un servidor RADIUS.

## Dispositivos (Cisco IOS)
Una **VLAN** (red de área local virtual) divide un switch físico en varias redes lógicas separadas: los equipos de la VLAN 10 no ven a los de la VLAN 20 aunque estén en el mismo switch. Hay dos tipos de puerto:
- **De acceso**: pertenece a **una sola VLAN** y se conecta a un equipo final. Se configura dentro de la interfaz con \`switchport access vlan 10\`.
- **Troncal** (*trunk*): lleva **varias VLAN** a la vez, marcando cada trama con su número (estándar 802.1Q). Se usa entre switches o hacia un router, y se configura con \`switchport mode trunk\`.

**Port-security**: **limita las direcciones MAC** (el identificador físico de cada tarjeta de red) que pueden conectarse a un puerto, para impedir que alguien enchufe un equipo no autorizado. Con la opción **sticky**, el switch **aprende** las MAC que se conectan y las añade a la **running-config** (la configuración activa, en memoria); de ahí se pueden **guardar** en la startup-config para que sobrevivan a un reinicio.

**DHCP relay**: un equipo que arranca pide su dirección IP por DHCP con un mensaje de **difusión** (*broadcast*), y los routers no dejan pasar las difusiones de una red a otra. Si el servidor DHCP está en otra red, en la interfaz o **SVI** (la interfaz virtual de una VLAN en el switch) se configura \`ip helper-address IP_del_servidor\`, que **reenvía esas peticiones** directamente al servidor.

**MDM** (*Mobile Device Management*, gestión de dispositivos móviles): herramientas para administrar de forma centralizada los móviles y tabletas de la organización (configuración, apps, borrado remoto si se pierden). **Enrolar** un móvil es **darlo de alta en el MDM** y asociarlo a su usuario.

## Monitorización
**SNMP** (*Simple Network Management Protocol*) es el protocolo estándar para **vigilar y gestionar equipos de red** (routers, switches, servidores, impresoras). Funciona así:
- En cada equipo hay un **agente**, que conoce el estado del equipo.
- Ese estado se organiza en una **MIB** (*Management Information Base*), una base de datos jerárquica de variables (tráfico de cada interfaz, temperatura, uso de CPU…).
- La consola de gestión **consulta** a los agentes por el puerto **161**, y los agentes envían avisos espontáneos (***traps***, por ejemplo «se ha caído un enlace») al puerto **162**.

**Herramientas**:
- **Nagios**: vigila servicios y equipos y avisa cuando algo falla. \`nagios -v nagios.cfg\` **verifica** que la configuración no tiene errores antes de aplicarla.
- **Zabbix** y **PRTG**: otras plataformas de monitorización.
- **Wireshark**: **captura y analiza el tráfico** de red paquete a paquete.
- **NetFlow/sFlow**: los routers y switches envían **estadísticas de los flujos** de tráfico (quién habla con quién y cuánto), para analizar el uso de la red.

**Diagnóstico de red**:
- \`ping\`: comprueba si un equipo **responde** (con mensajes ICMP) y cuánto tarda.
- \`traceroute\` (Linux) / \`tracert\` (Windows): muestra **los saltos** (los routers) por los que pasa el tráfico hasta un destino, para ver dónde se corta.
- \`nslookup\` / \`dig\`: consultan el **DNS** (qué IP tiene un nombre).
- \`nc -vz host puerto\`: **prueba si un puerto TCP responde** en un equipo, sin enviar datos.`,
    quiz: [
      {
        q: '¿Qué comando de Cisco IOS reenvía las peticiones DHCP a otra red?',
        options: ['ip dhcp server', 'ip helper-address', 'service dhcp forward', 'relay dhcp'],
        answer: 1,
        why: 'ip helper-address en la interfaz o SVI.',
      },
      {
        q: 'Antes de aplicar GPO a un grupo de usuarios, la buena práctica es crear…',
        options: ['un bosque nuevo', 'una Unidad Organizativa', 'una relación de confianza', 'un dominio hijo'],
        answer: 1,
        why: 'Las GPO se vinculan a OU.',
      },
      {
        q: '¿Qué puerto usa SNMP para las consultas?',
        options: ['161', '389', '514', '22'],
        answer: 0,
        why: '161 (y 162 para los traps).',
      },
    ],
  },
  {
    id: 'B4T05',
    short: 'Seguridad: conceptos, amenazas y criptografía',
    title:
      'Conceptos de seguridad de los sistemas de información. Seguridad física. Seguridad lógica. Amenazas y vulnerabilidades. Técnicas criptográficas y protocolos seguros. Mecanismos de firma digital. Infraestructura física de un CPD: acondicionamiento y equipamiento. Sistemas de gestión de incidencias. Control remoto de puestos de usuario.',
    lessons: ['sg-conceptos', 'sg-hashes', 'sg-permisos-calc', 'sg-bastionado', 'sg-ccn'],
    body: `## Dimensiones de la seguridad
La seguridad de la información se mide en varias **dimensiones** (las mismas que usa el ENS):
- **Confidencialidad**: que solo accedan a la información las personas autorizadas.
- **Integridad**: que la información sea correcta y completa, sin alteraciones no autorizadas.
- **Disponibilidad**: que la información y los servicios estén accesibles cuando se necesitan.
- **Autenticidad**: que las personas y los datos sean quienes dicen ser.
- **Trazabilidad**: poder saber quién hizo qué y cuándo.

Un ejemplo de examen: una base de datos **corrupta e inaccesible** afecta a la **integridad** (los datos están dañados) y a la **disponibilidad** (no se puede acceder a ellos).

## Amenazas y ataques
**Ingeniería social**: ataques que **engañan a las personas** en lugar de a las máquinas. Se distinguen por el canal o por la víctima:
- **Phishing**: por **correo** electrónico, suplantando a alguien de confianza (un banco, la propia organización) para robar credenciales o colar malware.
- **Smishing**: lo mismo por **SMS**. **Vishing**: por **teléfono** (voz).
- **Whaling**: phishing dirigido contra **directivos** («la ballena»).
- **Pharming**: **manipular el DNS** o el fichero **hosts** del equipo para que, aunque el usuario escriba bien la dirección, llegue a una **web falsa**.

**Ataques técnicos**:
- **Sniffing**: **capturar el tráfico** de la red para leer lo que no va cifrado.
- **Spoofing**: **falsear el origen** de una comunicación (una IP, una dirección de correo, una MAC) para hacerse pasar por otro.
- **DoS**: **denegación de servicio**, saturar un servicio para que deje de responder. **DDoS**: lo mismo, pero **desde muchos puntos a la vez** (normalmente, miles de equipos infectados).
- **Escaneo de puertos**: sondear un equipo para ver qué servicios tiene abiertos; suele ser el paso previo a un ataque.
- ***Man in the middle***: el atacante **se interpone** entre dos partes y lee o modifica lo que se dicen sin que lo noten.
- **Inyección SQL** (meter código SQL en un campo de entrada) y **XSS** (inyectar scripts en una web para que se ejecuten en el navegador de otros). Ambos se previenen **validando** las entradas y **escapando** las salidas.

**Físicos**: el **tailgating** o *piggybacking*: **colarse detrás de una persona autorizada** cuando abre una puerta con su tarjeta.

**APT** (*Advanced Persistent Threat*, amenaza persistente avanzada), según el CCN: un **ataque selectivo** de **ciberespionaje o cibersabotaje**, **patrocinado por un Estado** u organización, con fines que van **más allá de lo económico**. Es *persistente* porque el atacante permanece oculto en la red durante mucho tiempo.

**Malware** (software malicioso):
- **Virus**: se adhiere a otros programas o ficheros y se propaga cuando se ejecutan.
- **Gusano**: se **propaga solo** por la red, sin necesidad de que nadie lo ejecute.
- **Troyano**: se presenta como un **programa legítimo** pero esconde una función maliciosa (por ejemplo, abrir una puerta trasera).
- **Ransomware**: **cifra los ficheros** de la víctima y pide un **rescate** por la clave.
- **Spyware**: **espía** la actividad del usuario y envía la información. **Keylogger**: registra **las teclas** que se pulsan (y con ellas, las contraseñas).
- **Rootkit**: se instala con privilegios máximos y **oculta su presencia** y la de otro malware.

**Bases de datos de vulnerabilidades**:
- **CVE** (*Common Vulnerabilities and Exposures*): da un **identificador** único a cada vulnerabilidad conocida (CVE-2024-12345), para que todo el mundo hable de la misma.
- **NVD** (*National Vulnerability Database*): la base de datos del **NIST** estadounidense, que amplía la información de cada CVE.
- **CVSS** (*Common Vulnerability Scoring System*): la **puntuación de gravedad**, de 0 a 10.

## Autenticación
La **autenticación** es comprobar que alguien es quien dice ser. Se basa en tres tipos de **factores**:
- **Algo que sabes**: una contraseña, un PIN.
- **Algo que tienes**: el móvil, una tarjeta, una llave de seguridad.
- **Algo que eres**: la huella, la cara, el iris (biometría).

La **MFA** (autenticación multifactor) combina factores de **categorías distintas**. Por eso **iris más huella no es MFA**: los dos son «algo que eres». Contraseña más un código en el móvil sí lo es.

**Contraseñas según el CCN-CERT**: mejor **largas** que complicadas, preferiblemente **frases sin sentido** fáciles de recordar («caballo naranja escribe despacio») y **nunca con datos personales** (nombres, fechas de nacimiento), que son lo primero que prueba un atacante.

## Criptografía
**Cifrado simétrico**: se usa **la misma clave** para cifrar y descifrar. Es **muy rápido**, pero plantea un problema: cómo hacer llegar la clave al otro sin que nadie la intercepte. El estándar es **AES**.

**Cifrado asimétrico**: cada persona tiene **dos claves** relacionadas: una **pública**, que puede conocer cualquiera, y una **privada**, que solo tiene ella. Lo que se cifra con una solo se descifra con la otra. Resuelve el problema del reparto de claves, pero es **mucho más lento**. Ejemplos: **RSA** y **ECC** (criptografía de curva elíptica). En la práctica se combinan: con el asimétrico se intercambia una clave simétrica y con ella se cifra todo lo demás (es lo que hace TLS).

**Hash**: una función que calcula, a partir de cualquier dato, una **huella** de tamaño fijo. Es **irreversible** (de la huella no se puede obtener el dato) y cualquier cambio mínimo en el dato cambia la huella por completo. Por eso sirve para **comprobar la integridad**: si la huella coincide, el fichero no se ha modificado. Los algoritmos actuales son **SHA-256** y **SHA-3**; **MD5** y **SHA-1** están **obsoletos**, porque se han encontrado formas de generar dos datos distintos con la misma huella.

**Firma digital**: se calcula el **hash del documento** y se **cifra con la clave privada** del firmante. Cualquiera puede **verificarla con su clave pública**: si al descifrarla sale el mismo hash que el del documento, queda probado que lo firmó el titular de esa clave (**autenticidad**) y que no se ha modificado después (**integridad**).

**PKI** (infraestructura de clave pública): el sistema que permite **confiar en que una clave pública pertenece de verdad a alguien**. Sus elementos son:
- Las **autoridades de certificación** (CA), entidades de confianza que emiten los certificados.
- Los **certificados X.509**, el formato estándar de certificado: vinculan una clave pública con una identidad y van firmados por la CA.
- Los mecanismos de **revocación**, para anular certificados antes de que caduquen (por ejemplo, si se roba la clave privada): las **CRL** (listas de certificados revocados que se descargan) y **OCSP** (una consulta en línea del estado de un certificado concreto).

## CPD y su infraestructura
El **CPD** (centro de proceso de datos) es la sala o el edificio donde están los servidores. Su diseño se rige por la norma **TIA-942**, que define cuatro niveles de disponibilidad, **Tier I a IV**, de menor a mayor redundancia (desde 2014 la TIA los llama **Rated 1 a 4**, porque «Tier» es también la clasificación del Uptime Institute; el examen usa «Tier»):
- **Tier I**: básico, sin componentes redundantes.
- **Tier II**: con componentes redundantes.
- **Tier III**: **permite hacer mantenimiento sin parar** (*concurrentemente mantenible*): hay caminos alternativos de energía y refrigeración.
- **Tier IV**: **tolerante a fallos**: un fallo de cualquier componente no afecta al servicio.

La norma organiza el CPD en **zonas** según el cableado: la **MDA** (*Main Distribution Area*, distribución principal, donde están los equipos centrales de red), la **HDA** (*Horizontal Distribution Area*, distribución horizontal hacia las filas de armarios) y la **EDA** (*Equipment Distribution Area*, donde van los **equipos finales**, los servidores).

**Climatización**: la refrigeración y el control de la **humedad** deben ser **propios del CPD**, no los del edificio, porque los servidores generan mucho calor y lo necesitan continuamente.

**SAI** (sistema de alimentación ininterrumpida, en inglés **UPS**): baterías que mantienen la corriente cuando falla la red eléctrica. Hay tres tipos:
- **Off-line**: los equipos toman la corriente directamente de la red y, si falla, el SAI **conmuta** a batería (hay un cortísimo corte).
- **Interactivo** (*line-interactive*): como el anterior, pero además **regula la tensión** sin usar la batería.
- **On-line de doble conversión**: la corriente **siempre pasa por el SAI**, que la convierte a continua y otra vez a alterna. **No hay ningún corte** al fallar la red y protege de cualquier perturbación. Es el habitual en los CPD.

**Incendios**: detección temprana y **extinción con gas inerte**, que apaga el fuego sin dañar los equipos (el agua los destruiría).

**Herramientas del CCN-CERT** (la capacidad de respuesta a incidentes del CCN):
- **LUCIA**: **gestión de incidentes** de ciberseguridad (el sistema de tickets de los ciberincidentes).
- **CLAUDIA** y **microCLAUDIA**: detección de amenazas y **vacunas** contra el ransomware en el **puesto de usuario**.
- **EMMA**: **visibilidad y control** de la red (qué dispositivos hay conectados).
- **CARMEN**: **detección de amenazas** avanzadas en el tráfico de la red.
- **PILAR**: **análisis de riesgos**.
- **INES**: **informe del estado de seguridad** del ENS.
- **ATENEA**: **formación** (retos de ciberseguridad).

## Sistemas de gestión de incidencias
Se basan en **ITIL**, el marco de **buenas prácticas de gestión de servicios TI**: no es una norma obligatoria, sino una recopilación de cómo organizar el soporte y la operación. **ITIL 4** es de **2019**, y en **febrero de 2026** se publicó **ITIL (Version 5)**, que convive con ITIL 4; las definiciones de abajo son las de ITIL 4, las que siguen preguntándose. Distingue cuatro conceptos que se preguntan mucho:
- **Incidencia**: una **interrupción no planificada** de un servicio o una **reducción de su calidad** («no me funciona el correo»). El objetivo es **restablecer el servicio cuanto antes**, aunque sea con una solución provisional.
- **Problema**: la **causa, o causa potencial, de una o varias incidencias**. La **gestión de problemas** busca la **causa raíz** para que no se repitan. Cuando el problema ya se ha analizado y documentado, pero aún no está resuelto, es un **error conocido**, con su **solución provisional** (*workaround*), y se guarda en la base de datos de errores conocidos (**KEDB**).
- **Petición de servicio**: algo que el usuario **pide** y **no es un fallo**: una cuenta nueva, un programa, restablecer una contraseña olvidada.
- **Cambio**: **añadir, modificar o retirar** algo que puede afectar al servicio, con su **evaluación y aprobación** previas.

**Ciclo de una incidencia**: **registro** (se abre un *ticket*), **clasificación** (de qué tipo es), **priorización**, **diagnóstico**, **escalado** si hace falta, **resolución** y **cierre**, tras **confirmarlo con el usuario**.

**Prioridad = impacto × urgencia**:
- El **impacto** mide **a cuántos usuarios o servicios afecta** (un usuario o toda una sede).
- La **urgencia**, **cuánto puede esperar** (un informe para el mes que viene o el sistema de nóminas el día de pago).

**Niveles de soporte**:
- **Nivel 1**: el **service desk** o centro de atención a usuarios (**CAU**), el **punto único de contacto**. Registra todo y resuelve lo sencillo.
- **Nivel 2**: **técnicos especialistas** en un área (redes, sistemas, una aplicación).
- **Nivel 3**: **expertos**, los **desarrolladores** o el propio **fabricante**.

Hay dos tipos de **escalado**: el **funcional** pasa la incidencia a un nivel **más especializado** (porque hace falta más conocimiento) y el **jerárquico**, a un **responsable con más autoridad** (porque hace falta una decisión o más recursos).

Otros conceptos:
- Los **ANS** o **SLA** (acuerdos de nivel de servicio): fijan los **tiempos máximos de respuesta y de resolución** comprometidos con los usuarios.
- La **CMDB** (*Configuration Management Database*): la base de datos de los **elementos de configuración** (equipos, aplicaciones, licencias) y de cómo se relacionan.

**Herramientas**: **GLPI** (de software libre, con inventario), **OTRS/Znuny**, **osTicket**, **Jira Service Management**, **ServiceNow** y **Remedy**. Para los **ciberincidentes** en el sector público: **LUCIA** y la guía **CCN-STIC 817**.

## Control remoto de puestos de usuario
El control remoto sirve para dar **soporte sin desplazarse**: el técnico **ve la pantalla del usuario y maneja su equipo** desde el suyo.

**Protocolos**:
- **RDP** (*Remote Desktop Protocol*, de Microsoft, puerto **3389** TCP y UDP): el **Escritorio remoto** de Windows, que se abre con \`mstsc\`. Con **NLA** (*Network Level Authentication*, autenticación a nivel de red), el usuario **se autentica antes de que se abra la sesión**, lo que protege al servidor de conexiones no autenticadas.
- **VNC** (protocolo **RFB**, puerto **5900 + N**, donde N es el número de pantalla): **multiplataforma**, y **comparte la pantalla tal cual**, de modo que técnico y usuario ven lo mismo.
- **SSH** (puerto **22**): **acceso remoto seguro por línea de comandos**, el habitual para administrar servidores Linux.

**Otras herramientas**: la **Asistencia rápida** de Windows, **TeamViewer**, **AnyDesk**, **Chrome Remote Desktop** y las **consolas de gestión** de equipos (**Microsoft Intune**, **SCCM**), que además permiten instalar software o aplicar configuraciones a distancia.

**Seguridad**:
- Pedir el **consentimiento** del usuario antes de conectarse a su equipo.
- **Cifrar** la sesión y **autenticar con fuerza** (MFA).
- **No exponer RDP directamente a internet** (es uno de los vectores de entrada más usados por el ransomware): mejor **tras una VPN**.
- **Registrar** quién se conecta, a qué equipo y cuándo.`,
    quiz: [
      {
        q: 'Engañar a alguien por teléfono para robarle datos es…',
        options: ['phishing', 'smishing', 'vishing', 'pharming'],
        answer: 2,
        why: 'Voice phishing.',
      },
      {
        q: 'Una firma digital se genera cifrando el hash con…',
        options: ['la clave pública del firmante', 'la clave privada del firmante', 'una clave simétrica', 'la clave de la CA'],
        answer: 1,
        why: 'Se firma con la privada y se verifica con la pública.',
      },
      {
        q: '¿Qué herramienta del CCN gestiona incidentes de seguridad (ticketing)?',
        options: ['EMMA', 'LUCIA', 'PILAR', 'CARMEN'],
        answer: 1,
        why: 'LUCIA.',
      },
      {
        q: 'Según ITIL, la causa, o causa potencial, de una o varias incidencias es…',
        options: ['Una petición de servicio', 'Un problema', 'Un cambio', 'Un evento'],
        answer: 1,
        why: 'La incidencia se restablece; el problema busca la causa raíz.',
      },
      {
        q: 'Puerto por defecto del Escritorio remoto de Windows (RDP):',
        options: ['22', '3389', '5900', '8080'],
        answer: 1,
        why: '22 es SSH y 5900 es VNC.',
      },
    ],
  },
  {
    id: 'B4T06',
    short: 'Comunicaciones: medios, equipos y redes',
    title:
      'Comunicaciones. Medios de transmisión. Modos de comunicación. Equipos terminales y equipos de interconexión y conmutación. Redes de comunicaciones. Redes de conmutación y redes de difusión. Comunicaciones móviles e inalámbricas.',
    lessons: ['f-redes', 'rd-protocolos', 'rd-vlan', 'rd-comunicaciones', 'rd-lan-practica'],
    body: `## Medios de transmisión
El **medio de transmisión** es el soporte físico por el que viajan las señales. Los principales:

**Par trenzado**: hilos de cobre trenzados por parejas (el trenzado reduce las interferencias). Es el cable de red habitual, con conector RJ45. Puede ser **UTP** (sin apantallar) o **STP** (apantallado, con una malla que lo protege de interferencias). Se clasifica por **categorías**:
- **Cat 5e**: 1 Gbps.
- **Cat 6**: 1 Gbps; 10 Gbps solo en distancias cortas.
- **Cat 6A**: **10 Gbps a 100 m**.
- **Cat 8**: 25-40 Gbps, pero solo a 30 m (para conectar equipos dentro de un CPD).

**Fibra óptica**: transmite **luz** por un hilo de vidrio. Alcanza velocidades y distancias mucho mayores que el cobre y es **inmune a las interferencias electromagnéticas**. Hay dos tipos:
- **Monomodo**: un núcleo muy fino por el que la luz viaja en un único camino. Sirve para **largas distancias** (kilómetros).
- **Multimodo**: un núcleo más grueso con varios caminos de luz. Más barata, para **distancias cortas** (dentro de un edificio).

**Otros medios**: el **coaxial** (el cable de la antena de televisión) y los **inalámbricos**: radio, microondas y satélite.

## Modos y técnicas
**Modos de comunicación**, según el sentido en que viaja la información:
- **Símplex**: en **un solo sentido** (la radio FM).
- **Semidúplex** (*half-duplex*): en **los dos sentidos, pero por turnos** (un walkie-talkie).
- **Dúplex** (*full-duplex*): en **los dos sentidos a la vez** (una llamada telefónica).

**Multiplexación**: técnicas para que **varias comunicaciones compartan el mismo medio**:
- **FDM** (por división de **frecuencia**): cada comunicación usa una frecuencia distinta, como las emisoras de radio.
- **TDM** (por división de **tiempo**): cada comunicación usa el medio durante un pequeño turno, por rotación.
- **WDM** (por división de **longitud de onda**): la versión de FDM para la fibra óptica: cada comunicación viaja en un «color» de luz distinto.

## Conmutación
La **conmutación** es la forma de establecer el camino entre el origen y el destino a través de una red:
- **De circuitos**: se **reserva un camino dedicado** durante toda la comunicación, se use o no. Es la **telefonía clásica**: mientras dura la llamada, esa línea es solo tuya.
- **De paquetes**: la información se divide en **paquetes** que **comparten el ancho de banda** con los de otros usuarios. Cada paquete puede seguir una **ruta distinta** (**datagramas**, como en IP) o todos seguir el mismo **circuito virtual**, establecido al principio. Funciona con **almacenamiento y reenvío**: cada nodo recibe el paquete completo, lo guarda y lo reenvía hacia el siguiente. Aprovecha mucho mejor la red y es la base de internet.

## Equipos de interconexión
Se clasifican según la **capa del modelo OSI** en la que trabajan (ver el tema 7):
- **Repetidor** y **hub** (capa 1, física): **regeneran la señal** y la reenvían, sin entender lo que transporta. El hub la reenvía **a todos sus puertos**.
- **Puente** y **switch** (capa 2, enlace): leen la **dirección MAC** de cada trama y la envían **solo al puerto** donde está el destino.
- **Router** (capa 3, red): **encamina** los paquetes **entre redes distintas** según su **dirección IP**.
- **Pasarela o gateway**: **conecta redes con protocolos o tecnologías distintas** y traduce entre ellas (por ejemplo, la pasarela VoIP que une la red telefónica clásica con una red IP).

## Móviles e inalámbricas
**Generaciones de telefonía móvil**: **2G** (GSM, voz y SMS digitales), **3G** (UMTS, datos móviles), **4G** (LTE, banda ancha móvil) y **5G** (más velocidad, menos latencia y muchos más dispositivos conectados).

**LPWAN** (*Low Power Wide Area Network*, redes de área amplia y bajo consumo): pensadas para el **IoT** (internet de las cosas: sensores, contadores), que envían pocos datos, a gran distancia y con baterías que duran años. Ejemplos: **LoRaWAN**, **Sigfox** y **NB-IoT**. En cambio, **Bluetooth LE** (*Low Energy*) es de **corto** alcance: tiene **40 canales**, **3** de ellos **de anuncio primario** (los que usan los dispositivos para darse a conocer).

**VoIP** (voz sobre IP): las llamadas telefónicas por redes de datos. Se establecen con **SIP** y la voz viaja por **RTP**. El **NAT** (la traducción de direcciones privadas a públicas que hace el router) **da problemas** porque **SIP lleva las direcciones IP dentro del propio mensaje**: el router cambia la dirección de la cabecera, pero no la del contenido, y el otro extremo intenta enviar la voz a una dirección privada a la que no puede llegar.`,
    quiz: [
      {
        q: '¿Qué categoría de cable alcanza 10 Gbps a 100 metros?',
        options: ['Cat 5e', 'Cat 6', 'Cat 6A', 'Cat 3'],
        answer: 2,
        why: 'Cat 6A.',
      },
      {
        q: 'Transmitir en ambos sentidos pero no a la vez es…',
        options: ['símplex', 'semidúplex', 'dúplex', 'multiplexado'],
        answer: 1,
        why: 'Half-duplex.',
      },
      {
        q: '¿Qué dispositivo trabaja en la capa 3 (red)?',
        options: ['Hub', 'Switch', 'Router', 'Repetidor'],
        answer: 2,
        why: 'El router encamina por dirección IP.',
      },
    ],
  },
  {
    id: 'B4T07',
    short: 'Modelos OSI y TCP/IP, direccionamiento IP',
    title:
      'El modelo TCP/IP y el modelo de referencia de interconexión de sistemas abiertos (OSI) de ISO. Protocolos TCP/IP.',
    lessons: ['f-redes', 'rd-subnet-basico', 'rd-subnet-dividir', 'rd-protocolos', 'rd-puertos-ipv6'],
    body: `## OSI: 7 capas (ISO/IEC 7498-1:1994)
El **modelo OSI** es un modelo de referencia que divide la comunicación en red en **siete capas**, cada una con una función y que solo habla con la de encima y la de debajo. Al enviar, cada capa añade su propia cabecera a lo que recibe de la superior (**encapsulación**); al recibir, cada capa quita la suya.

1. **Física**: transmite **bits** por el medio: cables, conectores, señales eléctricas o de luz.
2. **Enlace**: organiza los bits en **tramas** y las entrega dentro de la misma red local, usando las **direcciones MAC** (el identificador físico de cada tarjeta de red). Se divide en dos subcapas: **LLC** (control del enlace lógico) y **MAC** (control de acceso al medio).
3. **Red**: lleva los **paquetes** de una red a otra; es la capa de **IP** y del **encaminamiento** (elegir la ruta).
4. **Transporte**: comunica los programas **de extremo a extremo** con **TCP** y **UDP**, usando **puertos** para saber a qué aplicación va cada dato.
5. **Sesión**: gestiona el **diálogo** entre aplicaciones y su **sincronización** (abrir, mantener y cerrar la sesión).
6. **Presentación**: se ocupa de la **sintaxis** de los datos (formatos y codificaciones), del **cifrado** y de la **compresión**.
7. **Aplicación**: los servicios que usa el usuario: **HTTP**, **DNS**, **SMTP**…

## TCP/IP: 4 capas
El modelo **TCP/IP** es el que usa realmente internet. Es más simple y agrupa las capas de OSI en cuatro:
- **Acceso a red**: equivale a las capas física y de enlace.
- **Internet**: el protocolo **IP** (direccionamiento y encaminamiento), **ICMP** (mensajes de control y error; es el que usa \`ping\`) y **ARP** (averigua la dirección MAC que corresponde a una IP de la red local).
- **Transporte**: **TCP** y **UDP**.
- **Aplicación**: equivale a las capas de sesión, presentación y aplicación.

**TCP frente a UDP**:
- **TCP** es **orientado a conexión**: antes de enviar datos, los dos extremos establecen la conexión con un ***handshake* de 3 pasos**: **SYN** (quiero conectar), **SYN-ACK** (de acuerdo) y **ACK** (confirmado). Es **fiable**: confirma la llegada de cada dato, retransmite lo que se pierde y lo entrega en orden. Se usa para la web, el correo o la transferencia de ficheros.
- **UDP** es **sin conexión**: envía los datos sin confirmar nada. Es **rápido** y ligero, y se usa donde importa más la velocidad que perder algún paquete: DNS, voz y vídeo en tiempo real.

**Protocolos de usuario y de soporte**:
- **De usuario**: los usa directamente la persona: **FTP**, **SMTP**, **Telnet**, **HTTP**.
- **De soporte**: dan servicio por debajo, sin que el usuario los vea: **DNS**, **SNMP**.

## Direccionamiento IPv4
Una dirección **IPv4** tiene **32 bits**, escritos como cuatro números de 0 a 255 separados por puntos (192.168.1.10). Una parte identifica la **red** y el resto, el **equipo** (*host*) dentro de ella; la **máscara** (o el prefijo, como /24) indica dónde está la frontera.

**Clases** (el sistema original, que se sigue preguntando), según el primer número:
- **Clase A**: de **1 a 126**, máscara **/8** (redes enormes).
- **Clase B**: de **128 a 191**, máscara **/16**.
- **Clase C**: de **192 a 223**, máscara **/24**, con **hasta 254 hosts**.

El 127 no está en ninguna porque se reserva para el **bucle local** (*loopback*: 127.0.0.1 es el propio equipo).

**Direcciones privadas** (RFC 1918): se usan dentro de las organizaciones y **no se enrutan en internet**; para salir, el router las traduce a una pública (NAT). Son **10.0.0.0/8**, **172.16.0.0/12** y **192.168.0.0/16**.

**Hosts por red** = 2^(bits de host) − 2. Se restan dos porque la primera dirección identifica **la red** y la última es la de **difusión** (*broadcast*, para enviar a todos). Por ejemplo, un **/20** deja 32 − 20 = 12 bits de host: 2¹² − 2 = **4094** hosts.

**Subredes**: para dividir una red se toman **bits prestados** de la parte de host. Con **n bits prestados** se obtienen **2ⁿ subredes**. Para **600 subredes** hacen falta **10 bits**, porque 2⁹ = 512 se queda corto y 2¹⁰ = 1024 ya basta.

**Herramientas**: \`ip route get IP\` (por qué ruta y qué interfaz saldría el tráfico hacia esa IP), \`ping\` (ICMP) y \`traceroute\`.

## IPv6
**IPv6** se creó porque las direcciones IPv4 se estaban agotando. Sus direcciones tienen **128 bits**, escritas en **hexadecimal** en ocho grupos separados por dos puntos. Para abreviar se pueden quitar los ceros a la izquierda de cada grupo y sustituir **una sola vez** una serie de grupos a cero por \`::\`; así, \`2001:0db8:0000:0000:0000:0000:0000:0001\` se escribe \`2001:db8::1\`.

**No existe el broadcast**. En su lugar hay:
- **Multicast**: envío a **un grupo** de equipos que se han apuntado a él.
- **Anycast**: envío al **equipo más cercano** de un grupo que comparte la misma dirección.

El campo **Hop Limit** (el antiguo **TTL** de IPv4) es el **número máximo de saltos** (routers) que puede atravesar el paquete antes de descartarse, para que un paquete no dé vueltas eternamente si hay un bucle (RFC 8200).

## Puertos que caen
Un **puerto** es un número (de 0 a 65535) que identifica a qué **servicio** de un equipo va dirigida una comunicación: la IP lleva el paquete al equipo y el puerto, a la aplicación correcta. Los servicios estándar usan puertos fijos («bien conocidos»):

| Servicio | Puerto |
|---|---|
| FTP | 20 (datos) / 21 (control) |
| **SSH / SFTP** | **22** |
| Telnet | 23 |
| SMTP | 25 |
| DNS | 53 |
| DHCP | 67 / 68 |
| HTTP | 80 |
| POP3 | 110 |
| IMAP | 143 |
| SNMP | 161 |
| LDAP | 389 |
| **HTTPS** | **443** |
| SMTPS | 465 |
| IMAPS | 993 |
| POP3S | 995 |
| MySQL | 3306 |
| **RDP** | **3389** |`,
    quiz: [
      {
        q: '¿En qué capa del modelo TCP/IP está ICMP?',
        options: ['Transporte', 'Internet', 'Aplicación', 'Acceso a red'],
        answer: 1,
        why: 'ICMP acompaña a IP en la capa de Internet.',
      },
      {
        q: '¿Cuántos hosts admite una red /22?',
        options: ['1022', '1024', '510', '2046'],
        answer: 0,
        why: '32 − 22 = 10 bits → 2¹⁰ − 2 = 1022.',
      },
      {
        q: '¿Cuál es el puerto de RDP?',
        options: ['389', '3389', '22', '445'],
        answer: 1,
        why: '3389. (El 389 es LDAP.)',
      },
    ],
  },
  {
    id: 'B4T08',
    short: 'Internet, HTTP y TLS',
    title: 'Internet: arquitectura de red. Origen, evolución y estado actual. Principales servicios. Protocolos HTTP, HTTPS y SSL/TLS.',
    lessons: ['sw-internet', 'sw-http', 'sw-codigos', 'sw-tls', 'sw-dns', 'rd-protocolos'],
    body: `## Arquitectura y gobierno de Internet
**Historia en tres fechas**: Internet nació con **ARPANET** (**1969**), una red del Departamento de Defensa de EE. UU.; en **1983** adoptó **TCP/IP** como protocolo común, y entre **1989 y 1991** llegó la **WWW** (la web), creada por **Tim Berners-Lee** en el **CERN**. Hay que distinguir internet (la red) de la web (un servicio que funciona sobre ella, como el correo).

**Cómo está organizada**: internet es una **red de redes**. Está formada por **sistemas autónomos** (**AS**): redes bajo una misma administración, como la de un operador o una gran organización, cada una con su propia política de rutas. Los AS se conectan entre sí y se intercambian las rutas con el protocolo **BGP**. Además hay **puntos neutros** (**IXP**, *Internet Exchange Points*), lugares donde muchos operadores se conectan directamente para intercambiar tráfico sin intermediarios; en España, **Espanix**.

**Organismos**:
- **IETF** (*Internet Engineering Task Force*): **crea los estándares técnicos** de internet, que se publican como **RFC** (*Request for Comments*).
- **ICANN/IANA**: coordinan los **nombres de dominio**, el reparto de **direcciones IP** y la **raíz del DNS**.
- **W3C** (*World Wide Web Consortium*): los **estándares web** (HTML, CSS, accesibilidad).
- **IGF** (*Internet Governance Forum*): el **foro de gobernanza** de internet, auspiciado por la ONU, donde gobiernos, empresas y sociedad civil debaten sus políticas.

## Servicios
**DNS** (*Domain Name System*): traduce los **nombres** (www.ejemplo.es) a **direcciones IP**, como una agenda de internet. La información se guarda en **registros** de distintos tipos:
- **A**: la dirección **IPv4** de un nombre. **AAAA**: la dirección **IPv6**.
- **MX**: el **servidor de correo** del dominio.
- **CNAME**: un **alias** (un nombre que apunta a otro nombre).
- **NS**: los **servidores DNS autorizados** para el dominio.
- **TXT**: **texto** libre, que se usa por ejemplo para publicar SPF o verificar la propiedad de un dominio.
- **PTR**: la resolución **inversa**, de IP a nombre.

**FTP** (*File Transfer Protocol*): transferencia de ficheros. Usa **dos canales**: uno de **control** (puerto 21), por el que van las órdenes, y otro de **datos**, por el que viajan los ficheros.
- El modo **ASCII** sirve para **texto plano** (adapta los saltos de línea entre sistemas) y el **binario**, para **todo lo demás** (imágenes, ejecutables, comprimidos), que se copian byte a byte.
- En modo **activo**, es el **servidor** quien abre la conexión de datos hacia el cliente; en modo **pasivo**, es el **cliente** quien la abre hacia el servidor, lo que funciona mejor con cortafuegos y NAT. En los dos hay canal de control y canal de datos.

**FTPS y SFTP**, que se confunden mucho:
- **FTPS** es **FTP sobre TLS**: el mismo FTP, con **dos canales**, pero cifrado. Se autentica por **usuario y contraseña** o por **certificado**.
- **SFTP** **no es FTP**: es un protocolo distinto que funciona **sobre SSH**, por el **puerto 22** y con **un único canal**.

Además, internet ofrece el **correo**, **DHCP** (que asigna automáticamente la configuración IP a los equipos) y los **servicios web**.

## HTTP
**HTTP** es el protocolo de la web: el cliente (el navegador) envía una **petición** y el servidor devuelve una **respuesta**.

**Métodos**, que indican qué se quiere hacer con el recurso:
- **GET**: obtener. **POST**: enviar datos o crear. **PUT**: reemplazar. **DELETE**: borrar.
- **PATCH**: modificar **parcialmente**. **HEAD**: como GET, pero solo devuelve las **cabeceras**, sin el contenido. **OPTIONS**: pregunta **qué métodos** admite el servidor para ese recurso.

HTTP es **sin estado**: cada petición es independiente y el servidor no recuerda las anteriores. Para mantener una sesión (saber que eres el mismo usuario que inició sesión antes) se usan **cookies** o **tokens** que el cliente envía en cada petición.

**Familias de códigos de respuesta**:
- **1xx**: informativos.
- **2xx**: **éxito** (200 OK).
- **3xx**: **redirección** (el recurso está en otro sitio).
- **4xx**: errores **del cliente**: **401** sin autenticar (no se sabe quién eres), **403** prohibido (se sabe quién eres, pero no tienes permiso), **404** no encontrado.
- **5xx**: errores **del servidor**.

**Versiones**: **HTTP/2** **multiplexa** las peticiones (envía varias a la vez por una sola conexión, en lugar de una tras otra) y **HTTP/3** funciona sobre **QUIC**, un protocolo de transporte basado en **UDP** que establece la conexión más rápido y aguanta mejor las pérdidas.

## SSL/TLS y HTTPS
**TLS** (*Transport Layer Security*) es el protocolo que **protege las comunicaciones**: **cifra** los datos, garantiza su **integridad** y **autentica al servidor** mediante su **certificado**. **SSL** es su predecesor y está **obsoleto**, aunque todavía se habla de «SSL» por costumbre.

**Versiones de TLS**: la **1.0** y la **1.1** están **obsoletas**; el **CCN** fija **TLS 1.2 como mínimo** y **recomienda TLS 1.3**.

**TLS 1.3**: el *handshake* (la negociación inicial en la que cliente y servidor acuerdan los algoritmos y las claves) se completa en **1-RTT**, es decir, en **un solo viaje de ida y vuelta** entre cliente y servidor (**0-RTT** al **reanudar** una conexión anterior), así que la conexión es más rápida. Además **elimina los algoritmos débiles** que admitían las versiones anteriores.

**HTTPS** = **HTTP sobre TLS**, por el **puerto 443**. Se recomienda dejar el puerto **80** (HTTP sin cifrar) solo para **redirigir automáticamente a HTTPS**, junto con **HSTS**: una cabecera que indica al navegador que, durante un tiempo, se conecte **siempre por HTTPS** a ese sitio, sin intentar siquiera HTTP.`,
    quiz: [
      {
        q: '¿Qué organismo publica los RFC?',
        options: ['W3C', 'IETF', 'ICANN', 'ISO'],
        answer: 1,
        why: 'Internet Engineering Task Force.',
      },
      {
        q: 'Versión mínima de TLS aceptable según el CCN:',
        options: ['1.0', '1.1', '1.2', '1.3'],
        answer: 2,
        why: 'Mínimo 1.2; se recomienda 1.3.',
      },
      {
        q: '¿Sobre qué protocolo funciona SFTP?',
        options: ['TLS', 'SSH', 'FTP', 'HTTP'],
        answer: 1,
        why: 'SFTP es un subsistema de SSH (puerto 22).',
      },
    ],
  },
  {
    id: 'B4T09',
    short: 'Seguridad en redes: perímetro, VPN y wifi',
    title:
      'Seguridad y protección en redes de comunicaciones. Seguridad perimetral. Acceso remoto seguro a redes. Redes privadas virtuales (VPN). Seguridad en el puesto del usuario.',
    lessons: ['sg-firewall', 'win-firewall', 'lx-red', 'rd-ios-svi'],
    body: `## Seguridad perimetral
La **seguridad perimetral** protege la frontera entre la red de la organización e internet (u otras redes no confiables), controlando qué tráfico entra y sale.

**Cortafuegos** (*firewall*): el equipo que **filtra el tráfico** según unas reglas. Han ido evolucionando:
- **De filtrado de paquetes**: miran cada paquete por separado (IP de origen y destino, puerto, protocolo) y lo dejan pasar o no.
- **Con estado** (*stateful*): **recuerdan las conexiones** abiertas, de modo que dejan pasar automáticamente las respuestas a lo que se pidió desde dentro.
- **De aplicación** (proxy): **entienden el protocolo** de la aplicación (HTTP, por ejemplo) y pueden filtrar por su contenido.
- **NGFW** (*Next Generation Firewall*, de nueva generación): añaden la identificación de aplicaciones y usuarios, la prevención de intrusiones y otras funciones.

Los **WAF** (*Web Application Firewall*) son cortafuegos especializados en **proteger aplicaciones web**: analizan las peticiones HTTP y bloquean ataques como la inyección SQL o el XSS.

**DMZ** (zona desmilitarizada): una **zona aislada** con cortafuegos, entre internet y la red interna, donde van los **servidores expuestos a internet** (web, correo). Si un atacante logra entrar en uno de ellos, la intrusión **no alcanza directamente la red interna**.

**Detección y respuesta**:
- **IDS** (*Intrusion Detection System*): **detecta** actividad sospechosa y **alerta**, pero no la bloquea.
- **IPS** (*Intrusion Prevention System*): **detecta y bloquea**.
- **SIEM** (*Security Information and Event Management*): **recoge los registros** de muchos equipos (cortafuegos, servidores, puestos) y los **correlaciona**, para descubrir ataques que no se ven mirando cada fuente por separado.
- **Honeypot** (tarro de miel): un **señuelo**, un sistema falso y deliberadamente vulnerable, para **atraer y estudiar** a los atacantes.

**UTM** (*Unified Threat Management*): **un único equipo** que reúne **cortafuegos, IPS, antivirus, VPN**… Es la opción habitual en organizaciones pequeñas.

## Linux
**firewalld** es el cortafuegos de las distribuciones de la familia Red Hat. Organiza las reglas en **zonas** (*public*, *internal*…), cada una con su nivel de confianza.
- \`firewall-cmd --zone=public --list-services\` **lista los servicios permitidos** en la zona pública.
- Las reglas normales solo duran hasta el próximo reinicio; con \`--permanent\` se guardan de forma **persistente**.
- Las ***rich rules*** permiten reglas más detalladas, con la forma \`rule family="ipv4" source address="RED" port port="3306" protocol="tcp" accept\` (en este ejemplo, **permitir el acceso a MySQL**, puerto 3306, **solo desde una red** concreta).

**Contra la suplantación de IP**: \`net.ipv4.conf.all.rp_filter=1\` activa el **filtrado de ruta inversa**: el kernel descarta los paquetes que llegan por una interfaz por la que nunca se respondería a su dirección de origen, lo que delata un origen falseado.

**En Windows**, el cortafuegos se configura desde la línea de órdenes con \`netsh advfirewall firewall add rule name=… dir=in action=allow protocol=TCP localport=8443\` (una regla de **entrada** que **permite** el puerto TCP 8443).

## Acceso remoto y VPN
Una **VPN** (red privada virtual) crea un **túnel cifrado sobre una red pública** como internet, de modo que los equipos se comunican como si estuvieran en la misma red privada. Hay dos usos:
- **De sitio a sitio**: une dos sedes de la organización.
- **De acceso remoto**: conecta a un usuario (por ejemplo, desde casa) con la red de la organización.

**Tecnologías**:
- **IPsec**: un conjunto de protocolos de la capa de red. **AH** autentica y garantiza la integridad de los paquetes, pero **no cifra**; **ESP** **cifra** y garantiza la integridad; **IKE** negocia las claves entre los extremos.
- **SSL/TLS**, como **OpenVPN**.
- **WireGuard**: moderna, sencilla y muy rápida.

**Administración remota**: **SSH** (puerto **22**) para servidores y **RDP** (puerto **3389**, mejor **a través de una VPN** y nunca expuesto directamente a internet). **SFTP** usa el puerto 22 de SSH; **FTPS** usa TLS con dos canales.

**Zero Trust** (confianza cero): un modelo de seguridad que **no confía nunca por defecto** en nada, ni siquiera en lo que está dentro de la red, y **verifica siempre** la identidad, el dispositivo y el permiso en cada acceso. Sustituye a la idea clásica de «dentro del perímetro es seguro».

## Wifi
La seguridad de las redes inalámbricas ha pasado por varios estándares:
- **WEP** y **WPA**: **obsoletos**; se pueden romper con facilidad.
- **WPA2**: cifra con **AES-CCMP**. En su versión doméstica, una contraseña débil puede adivinarse probando palabras sin conexión.
- **WPA3-Personal**: se basa en **SAE** (*Simultaneous Authentication of Equals*), un intercambio de claves que impide esos ataques de diccionario sin conexión.
- **WPA3-Enterprise**: para organizaciones. Cada usuario se autentica con **sus propias credenciales** mediante **802.1X con un servidor RADIUS** y el protocolo **EAP** (por ejemplo, **EAP-TLS**, que usa certificados en el servidor y en el cliente).

## Puesto del usuario
El puesto de trabajo es el punto más expuesto, porque es donde está el usuario. Las medidas básicas son:
- **Antivirus** y **EDR** (*Endpoint Detection and Response*: vigila el comportamiento del equipo y responde ante actividades sospechosas, no solo ante virus conocidos).
- Mantener las **actualizaciones** al día.
- **Mínimo privilegio**: trabajar sin permisos de administrador.
- **Cifrado del disco** (BitLocker) y **bloqueo de la sesión** al levantarse.
- **Formación del usuario**: el **pharming** y el **phishing** atacan precisamente al usuario, y ninguna herramienta los frena del todo si la persona cae en el engaño.`,
    quiz: [
      {
        q: '¿Qué detecta y además bloquea el tráfico malicioso?',
        options: ['IDS', 'IPS', 'SIEM', 'Honeypot'],
        answer: 1,
        why: 'Intrusion Prevention System.',
      },
      {
        q: 'WPA3-Enterprise autentica a los usuarios con…',
        options: ['una contraseña compartida', '802.1X y un servidor RADIUS', 'WEP', 'la dirección MAC'],
        answer: 1,
        why: 'Con EAP sobre 802.1X contra un servidor RADIUS.',
      },
      {
        q: '¿Dónde se colocan los servidores expuestos a Internet?',
        options: ['En la LAN interna', 'En la DMZ', 'En la VPN', 'En el SIEM'],
        answer: 1,
        why: 'En la zona desmilitarizada.',
      },
    ],
  },
  {
    id: 'B4T10',
    short: 'Redes locales y wifi',
    title: 'Redes locales. Tipología. Técnicas de transmisión. Métodos de acceso. Dispositivos de interconexión.',
    lessons: ['f-redes', 'rd-lan', 'rd-lan-practica', 'rd-vlan', 'rd-ios-vlan'],
    body: `## Topologías
La **topología** es la forma en que se conectan los equipos de una red:
- **Estrella**: todos se conectan a un **nodo central** (hoy, un **switch**). Es la **habitual**: si falla un cable, solo se pierde ese equipo; si falla el nodo central, cae toda la red.
- **Bus**: todos comparten **un cable común**, con **terminadores** en los extremos que **absorben la señal** y evitan que rebote y se mezcle con la siguiente. Un corte en el cable deja sin red a todos.
- **Anillo**: cada equipo se conecta con el siguiente formando un círculo, y la información va pasando de uno a otro.
- **Malla**: hay **enlaces redundantes** entre los nodos, así que si se corta uno el tráfico sigue por otro. Es muy fiable, pero cara.
- **Árbol**: **estrellas jerarquizadas**: un switch central del que cuelgan otros switches, y de ellos los equipos. Es lo que hay en un edificio con un switch por planta.

## Ethernet (IEEE 802.3)
**Ethernet** es la tecnología de las redes locales cableadas, definida por el estándar **IEEE 802.3**. La información viaja en **tramas**.
- La trama estándar lleva una **carga útil** (los datos) de **hasta 1500 bytes**: es la **MTU** (*Maximum Transmission Unit*, unidad máxima de transmisión). Las **jumbo frames** llegan a unos **9000 bytes** y se usan en redes de almacenamiento y CPD, donde reducen el trabajo de los equipos al enviar menos tramas.
- **Método de acceso: CSMA/CD** (*Carrier Sense Multiple Access with Collision Detection*). En las redes antiguas, todos compartían el medio: cada equipo **escucha** antes de transmitir y, si dos transmiten a la vez y se produce una **colisión**, la **detectan**, paran y esperan un tiempo aleatorio para reintentar. **Hoy**, con **switches** y enlaces **dúplex**, cada equipo tiene su propio enlace con el switch y **ya no hay colisiones**.
- **PoE** (*Power over Ethernet*): **alimentación eléctrica por el propio cable de red**, para que puntos de acceso wifi, cámaras o teléfonos IP no necesiten enchufe. Los estándares son **802.3af** (PoE, unos 15 W), **802.3at** (PoE+, unos 30 W) y el más reciente, **802.3bt** (PoE++, hasta unos 90 W). El PoE «**pasivo**» **no sigue ningún estándar**: envía corriente siempre, sin comprobar si el equipo la admite.
- El **LED** de la tarjeta de red suele indicar la **velocidad**: en muchas, **verde** significa **1 Gbps** y **ámbar o naranja**, una **velocidad menor**.

## Estándares IEEE 802 que caen
El **IEEE** es la organización que publica los estándares de redes locales, todos con el número **802**:
- **802.1Q**: las **VLAN**. Define una **etiqueta** que se añade a cada trama para indicar a qué VLAN pertenece. Esa etiqueta lleva el **PCP** (3 bits, **8 niveles de prioridad**, para dar preferencia por ejemplo a la voz), el bit **DEI/CFI** y el **VID**, el número de VLAN, de **12 bits** (por eso hay como máximo unas 4096 VLAN).
- **802.1D**: **STP** (*Spanning Tree Protocol*). Cuando hay enlaces redundantes entre switches, se forman **bucles** en los que las tramas darían vueltas sin fin y saturarían la red; STP los evita **bloqueando** algunos puertos y activándolos solo si falla otro enlace. **802.1w**: **RSTP** (*Rapid Spanning Tree*), la versión **rápida**, que se recupera de un fallo en segundos. **802.1s**: **MSTP**, que permite varios árboles distintos según la VLAN.
- **802.1X**: **control de acceso a la red** (el equipo debe autenticarse antes de que el puerto le dé acceso).
- **802.11**: la **wifi**. Las versiones tienen hoy nombre comercial: **802.11n** es **Wi-Fi 4**, **802.11ac** es **Wi-Fi 5**, **802.11ax** es **Wi-Fi 6/6E** y **802.11be** es **Wi-Fi 7**. Su método de acceso es **CSMA/CA** (*Collision Avoidance*): como en el aire un equipo no puede detectar una colisión mientras transmite, se intenta **evitarlas** antes, esperando y confirmando cada trama.
- **802.15**: las **redes personales** (de muy corto alcance, como **Bluetooth**). **802.3**: **Ethernet**.

## Dispositivos de interconexión
- **Hub** (capa 1): **reenvía todo lo que recibe a todos los puertos**. Ya apenas se usa.
- **Switch** (capa 2): aprende en qué puerto está cada **dirección MAC** y **conmuta** cada trama **solo al puerto de destino**. Además **separa las VLAN**.
- **Switch de capa 3** y **router**: **encaminan por IP**, es decir, pasan el tráfico de una red (o VLAN) a otra.
- **Punto de acceso** wifi: conecta los dispositivos inalámbricos a la red cableada.
- **Pasarela** (*gateway*): conecta redes de tecnologías o protocolos distintos y traduce entre ellas.`,
    quiz: [
      {
        q: '¿Qué estándar define las VLAN?',
        options: ['802.1D', '802.1Q', '802.11', '802.3af'],
        answer: 1,
        why: '802.1Q. (802.1D es STP.)',
      },
      {
        q: '¿Qué campo de la etiqueta 802.1Q marca la prioridad?',
        options: ['VID', 'TPID', 'PCP', 'CFI'],
        answer: 2,
        why: 'Priority Code Point (3 bits = 8 niveles).',
      },
      {
        q: 'Método de acceso al medio del wifi:',
        options: ['CSMA/CD', 'CSMA/CA', 'Token passing', 'TDMA'],
        answer: 1,
        why: 'Collision Avoidance (en el aire no se pueden detectar las colisiones).',
      },
    ],
  },
];
