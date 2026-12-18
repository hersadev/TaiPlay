// Bloque IV · Sistemas y comunicaciones. Fichas de repaso propias (ver bloque1.js).

export const bloque4 = [
  {
    id: 'B4T01',
    short: 'Administración del sistema operativo',
    title:
      'Administración del sistema operativo y software de base. Actualización, mantenimiento y reparación del sistema operativo.',
    lessons: ['lx-sistema', 'lx-leer', 'lx-permisos', 'lx-procesos', 'lx-disco', 'lx-lvm', 'lx-cron', 'lx-paquetes', 'win-dc', 'win-replicacion', 'win-sfc', 'win-iis'],
    body: `## Funciones del administrador
El **administrador de sistemas** se encarga de que los servidores y equipos de la organización funcionen de forma segura y continua. Sus tareas habituales son:
- **Gestionar usuarios y permisos**: dar de alta y de baja cuentas y decidir quién puede acceder a qué.
- **Instalar y actualizar software**, en especial los **parches de seguridad**, que corrigen vulnerabilidades conocidas.
- **Vigilar el rendimiento** (CPU, memoria, disco, red) y revisar los **registros** (*logs*), donde el sistema y los servicios anotan lo que pasa, para detectar problemas antes de que se conviertan en caídas.
- **Hacer copias de seguridad** y comprobar que se pueden restaurar. Hay tres tipos: la **completa** copia todo; la **diferencial** copia lo modificado **desde la última completa** (crece cada día, pero para restaurar basta la completa más la última diferencial), y la **incremental**, lo modificado **desde la última copia de cualquier tipo** (ocupa menos, pero para restaurar hacen falta la completa y **todas** las incrementales posteriores).
- **Automatizar tareas** repetitivas con scripts y tareas programadas.
- **Documentar todos los cambios**, para que cualquier compañero sepa qué se hizo y pueda deshacerlo.

**Gestión de cambios**: en un sistema en producción, cualquier cambio (instalar un parche, tocar la configuración de un servidor) puede provocar una caída. Por eso los cambios siguen un **proceso de control**: se **registran**, se **evalúan** (riesgo, impacto, plan de vuelta atrás), se **aprueban**, se aplican en una ventana acordada y se revisan después. Quien aprueba los cambios importantes es el **comité de control de cambios** (**CAB**, *Change Advisory Board* en ITIL), con representantes técnicos y de negocio. ITIL distingue los cambios **estándar** (de bajo riesgo y ya **preautorizados**, como dar de alta un usuario), los **normales** (pasan por el CAB) y los **de emergencia** (urgentes, con una aprobación rápida).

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

- **systemd** es el sistema que arranca y gestiona los **servicios** (programas que se ejecutan en segundo plano, como un servidor web) en las distribuciones actuales. Su orden es \`systemctl\`. Ojo a la diferencia: \`enable\` hace que el servicio **arranque solo al iniciar el sistema**, pero no lo arranca ahora; \`start\` lo **arranca en ese momento**, pero no lo deja configurado para el próximo arranque. \`systemctl enable --now\` hace las dos cosas.
- Los antiguos **niveles de ejecución** (*runlevels*) son ahora **destinos** (*targets*) de systemd: **multi-user.target** equivale al nivel **3** (multiusuario sin entorno gráfico), **graphical.target** al **5** (con entorno gráfico) y **rescue.target** al **1** (monousuario, para reparaciones).
- En \`ss -ltn\`, la **l** muestra solo los puertos en escucha (*listening*), la **t** los TCP y la **n** enseña los números de puerto en lugar de los nombres.
- \`tail -f\` muestra el final de un fichero y **sigue mostrando** las líneas nuevas según se escriben: ideal para ver un log en directo.
- \`fsck\` revisa y repara un sistema de ficheros; la opción \`-y\` responde «sí» a todas las reparaciones. Debe ejecutarse con el sistema de ficheros **desmontado**, porque si se está usando a la vez se puede corromper más.
- En \`tar -czf\`, la **c** crea el archivo, la **z** lo comprime con gzip y la **f** indica el nombre del fichero; para extraer se cambia la c por la **x**.
- Los **gestores de paquetes** instalan, actualizan y quitan software resolviendo sus dependencias: \`dnf\` en la familia Red Hat (es el de **RHEL 8 y 9**; \`yum\` sigue existiendo como alias), \`apt\` en la familia Debian y Ubuntu, \`pacman\` en Arch y \`zypper\` en SUSE. \`dpkg\` es la herramienta de bajo nivel de Debian, que instala ficheros .deb sueltos. En Debian, \`apt update\` **descarga la información de los paquetes** (la lista de lo disponible) desde **todas las fuentes configuradas**, sin instalar nada; después, \`apt upgrade\` **instala** las actualizaciones.
- \`journalctl\` lee el **diario de systemd**, donde se guardan los logs de los servicios: \`-u\` filtra por servicio y \`-f\` sigue los mensajes nuevos.
- \`auditd\` es el servicio de **auditoría** del kernel: registra con detalle quién accede a qué ficheros o ejecuta qué órdenes, según las reglas que se definen con \`auditctl\`.

**Usuarios y procesos**. Cada usuario tiene un número, el **UID** (*User ID*), y cada grupo otro, el **GID** (*Group ID*): el sistema trabaja con esos números, no con los nombres. El administrador es **root**, que tiene siempre el **UID 0**: el kernel concede los privilegios por el número, no por el nombre. Los usuarios normales empiezan en el **1000** en la mayoría de distribuciones, y el 65534 suele ser \`nobody\`.

**Ver los procesos**: \`top\` (o \`htop\`) muestra **en tiempo real** los procesos que más CPU y memoria consumen; \`ps\` saca una **foto** en un instante (\`ps aux --sort=-%cpu\`). Otras dos que se confunden: \`df\` muestra el **espacio libre** de los discos y \`lsblk\`, los **dispositivos de bloque** (discos y particiones). El primer proceso que arranca el kernel es **init** (**PID 1**), el que pone en marcha todos los demás servicios del sistema; hoy en casi todas las distribuciones ese papel lo hace **systemd**. Que init sea «el proceso de arranque de un usuario» es falso.

**Cron** es el programador de tareas de Linux: ejecuta órdenes automáticamente en los momentos indicados. Cada línea del fichero *crontab* empieza por **cinco campos**: **minuto**, **hora**, **día del mes**, **mes** y **día de la semana**, seguidos de la orden. Un \`*\` significa «cualquiera». Por ejemplo, \`0 5 8 11 *\` significa minuto 0, hora 5, día 8, mes 11 y cualquier día de la semana: **el 8 de noviembre a las 05:00**. En Windows, el equivalente de cron es el **Programador de tareas** (\`schtasks\` desde la línea de órdenes).

**Ficheros, permisos y usuarios**:
- \`mkdir nombre\` **crea un directorio** (\`mkdir -p a/b/c\` crea también los intermedios). \`touch fichero\` crea un **fichero vacío** (o actualiza su fecha), y \`md\` es la orden de la consola de **Windows**.
- **\`chmod\`** cambia los permisos, en **octal** (explicado en el tema 4 del bloque II) o en **modo simbólico**: a **quién** (\`u\` el propietario, \`g\` el grupo, \`o\` los otros, \`a\` todos), **qué** se hace (\`+\` añade, \`-\` quita, \`=\` fija) y **qué permiso** (\`r\`, \`w\`, \`x\`). Así, **\`chmod u+x script.sh\`** hace el script ejecutable **solo para el propietario**: de \`-rw-r--r--\` pasa a \`-rwxr--r--\`, sin tocar el grupo ni los otros. \`chmod +x\` o \`a+x\` lo darían a todos, y \`chmod 755\` cambiaría además los permisos del grupo y los otros (\`r-x\`).
- Las cuentas de usuario están en **\`/etc/passwd\`** (legible por todos), pero las **contraseñas cifradas** (sus *hash*) están en **\`/etc/shadow\`**, que **solo puede leer root**. Los grupos, en \`/etc/group\`.

**Saber qué sistema es**:
- \`cat /etc/redhat-release\` muestra la **versión de RHEL** (o de CentOS, Rocky o Alma). En cualquier distribución moderna vale también \`cat /etc/os-release\` o \`hostnamectl\`.
- \`hostname\` muestra el nombre del equipo: **\`hostname -f\`** el **FQDN** (*Fully Qualified Domain Name*, el nombre completo con el dominio, como web01.ministerio.es), \`hostname -s\` el nombre **corto** (web01) e \`hostname -I\` sus direcciones IP.

**Servicios y registros**:
- \`systemctl restart servicio\` lo **reinicia** (\`stop\` + \`start\`). El nombre es el de su **unidad** de systemd, que pone el paquete al instalarse: si el servicio está registrado como \`tomcat9.service\`, la orden es **\`systemctl restart tomcat9\`** (el sufijo .service es opcional). \`systemctl list-units --type=service\` muestra los nombres.
- **\`journalctl -u nginx -n 50\`** enseña las **50 últimas líneas** del diario de la unidad nginx: \`-u\` elige la unidad y **\`-n\`** el número de líneas (con \`-f\` se siguen en directo).

**Rutas persistentes**: una ruta añadida con \`ip route add\` se pierde al reiniciar. En **Solaris**, \`route -p add -net 10.0.5.0/24 -gateway 10.0.5.150\` la añade de forma **persistente** (\`-p\`). En **Windows** existe la misma opción: \`route -p add 10.0.5.0 mask 255.255.255.0 10.0.5.150\`. En Linux moderno se guarda en la configuración de NetworkManager (\`nmcli\`).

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
- \`sfc /scannow\` revisa los **archivos de sistema protegidos** y repara los dañados con una **copia en caché**. Si esa copia también está dañada, se usa antes \`DISM /Online /Cleanup-Image /RestoreHealth\`, que repara la imagen de Windows de la que salen. \`chkdsk\` revisa el disco y el sistema de ficheros. Las actualizaciones llegan por **Windows Update** o, en las organizaciones, por **WSUS** (*Windows Server Update Services*), un rol de Windows Server que **descarga las actualizaciones una vez**, permite **aprobarlas** y las **distribuye** a los equipos, que se apuntan a él normalmente mediante una directiva de grupo (GPO).
- **Cuando Windows no arranca o falla**: el **modo seguro** lo inicia solo con los **controladores y servicios mínimos**, para quitar el que da problemas; **Restaurar sistema** vuelve a un **punto de restauración** anterior (devuelve los programas, los controladores y la configuración a como estaban, pero **no toca los documentos** del usuario); y el **Entorno de recuperación** (**WinRE**) ofrece la **reparación de inicio**, la desinstalación de las últimas actualizaciones y una consola donde **\`bootrec\`** y **\`bcdedit\`** reparan el arranque. En Linux, el menú de **GRUB** permite arrancar con un **kernel anterior** o en **modo de rescate** (*rescue.target*), y si ni eso funciona se arranca desde un USB de instalación para reparar el sistema montado (\`fsck\`, reinstalar GRUB).
- Los registros de sucesos (**Aplicación**, **Seguridad** y **Sistema**) se consultan en el **Visor de eventos** (\`eventvwr.msc\`); en Linux con systemd, el equivalente es \`journalctl\`.
- En la consola clásica de Windows, \`net start\` **sin argumentos lista los servicios en ejecución** (con un nombre, arranca ese servicio; \`net stop\` lo para).
- **PowerShell** es la consola de administración de Windows. Sus órdenes (*cmdlets*) siguen la forma **verbo-sustantivo**:
  - \`Install-WindowsFeature -Name AD-Domain-Services -IncludeManagementTools\` **instala el rol** de Servicios de dominio de Active Directory, junto con sus herramientas de administración.
  - \`Copy-Item -Path origen -Destination destino -Recurse\` **copia de forma recursiva**, es decir, una carpeta con todo su contenido.

- **Filtrar con PowerShell**: los cmdlets devuelven **objetos**, no texto, y se encadenan con la tubería \`|\`. **\`Get-Service | Where-Object {$_.Status -eq "Running"} | Select-Object Name\`** obtiene los servicios **en ejecución**: \`Get-Service\` lista todos, \`Where-Object\` se queda con los que cumplen la condición (\`$_\` es el objeto que pasa por la tubería y \`-eq\` significa «igual a») y \`Select-Object Name\` muestra solo su nombre. El estado de un servicio en marcha es **Running** (otros: **Stopped**, **Paused**); «Enabled», «Started» o «Active» no son estados válidos.
- **Usuarios locales**: \`net user Infocentro\` muestra la información de la cuenta local Infocentro (en PowerShell, \`Get-LocalUser Infocentro\`); \`net user\` sin nombre las lista todas.

**Servidores web**:
- **IIS** (*Internet Information Services*) es el servidor web de Windows. **\`iisreset\`** **reinicia** todos sus servicios desde la línea de órdenes (\`iisreset /stop\` y \`/start\` los paran y arrancan). Su configuración se administra con **AppCmd** (\`%windir%\\system32\\inetsrv\\appcmd.exe\`), cuyas órdenes tienen la forma **verbo + objeto**: **\`appcmd add backup "BackupManual"\`** guarda una **copia de la configuración**, **\`appcmd list backup\`** **lista** las copias que hay (AppCmd usa siempre \`list\` para listar, y admite el objeto en singular o en plural: la documentación de Microsoft escribe \`list backups\`) y \`appcmd restore backup "BackupManual"\` la restaura.
- En **Apache 2.4**, para que un mismo servidor sirva **varios dominios** se usan **hosts virtuales**: un bloque **\`<VirtualHost *:80>\`** por sitio, con su \`ServerName\` (el dominio) y su \`DocumentRoot\` (la carpeta de sus páginas). Apache elige el bloque según el nombre que pide el navegador.`,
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
    lessons: ['dk-conceptos', 'f-almacenamiento', 'lx-disco', 'lx-lvm', 'lx-sistema', 'sv-cpd-almacenamiento'],
    body: `## El administrador de bases de datos (DBA)
El **DBA** (*Database Administrator*) es el responsable de que las bases de datos estén disponibles, sean rápidas y estén protegidas. Sus funciones son:
- **Instalar y configurar** el SGBD.
- **Gestionar usuarios y permisos**.
- Hacer **copias de seguridad** y **recuperaciones**.
- **Ajustar el rendimiento** (*tuning*): crear los **índices** adecuados y revisar los **planes de ejecución**, que son la estrategia que elige el SGBD para resolver cada consulta (qué índices usa, en qué orden une las tablas).
- **Vigilar la integridad y la seguridad** de los datos.

Cada SGBD trae sus herramientas de copia. En **Oracle** es **RMAN** (*Recovery Manager*), que permite guardar secuencias de órdenes como **scripts** locales (de una base de datos) o globales (compartidos). \`LIST SCRIPT NAMES\` muestra **los locales y los globales** disponibles; \`LIST GLOBAL SCRIPT NAMES\`, solo los globales.

Ficheros de una base de datos **Oracle** que se preguntan: los **redo log** registran **cada cambio** antes de que llegue a los ficheros de datos, y con ellos se rehace lo pendiente tras una caída; los **ficheros de control** describen la estructura física de la base de datos, y el **spfile** guarda los parámetros de la instancia.

**Puertos por defecto** de los SGBD: **PostgreSQL 5432**, **MySQL/MariaDB 3306**, **SQL Server 1433** y el *listener* de **Oracle 1521**.

**Tareas del DBA en la consola** que han caído:
- Crear el usuario con el que se conectará una aplicación: en **Oracle**, \`CREATE USER EDUCA_USER IDENTIFIED BY clave;\` (después se le conceden permisos con GRANT, como se ve en el tema 3 del bloque III).
- Saber **quién puede conectarse y desde dónde** en **MySQL**: los usuarios están en la tabla del sistema \`mysql.user\`, y **\`SELECT user, host FROM mysql.user\`** los lista con el **equipo o IP** desde el que se les permite entrar (en MySQL, una cuenta es la pareja \`'usuario'@'host'\`).
- Conocer la **versión de Oracle**: \`SELECT * FROM V$VERSION\`. Las vistas que empiezan por **V$** son las **vistas dinámicas** de rendimiento, que muestran el estado de la instancia.

## Almacenamiento
Hay tres formas de conectar el almacenamiento a los servidores, y la diferencia clave es **qué ve el servidor**: ficheros o bloques. Un *bloque* es un trozo de disco en bruto, sin estructura; el servidor que lo recibe le pone su propio sistema de ficheros, como si fuera un disco local.
- **DAS** (*Direct Attached Storage*): discos **conectados directamente** al servidor (dentro o por cable). Simple, pero no se comparte.
- **NAS** (*Network Attached Storage*): un equipo de almacenamiento **en red** que comparte **ficheros**, con protocolos como **NFS** (habitual en Unix/Linux) o **SMB/CIFS** (habitual en Windows). Es **sencillo y barato**: las carpetas compartidas de una oficina.
- **SAN** (*Storage Area Network*): una **red dedicada** solo al almacenamiento, que entrega **bloques**. Usa **Fibre Channel** (una tecnología de red específica, muy rápida) o **iSCSI**, que lleva los comandos de disco **SCSI** sobre **TCP/IP**: el servidor ve un volumen remoto como si fuera un disco local, usando la red Ethernet normal en lugar de Fibre Channel. Es **más rápida**, pero **cara y compleja**; la usan, por ejemplo, las bases de datos y la virtualización.

El **thin provisioning** (aprovisionamiento ligero) es un método de **virtualización del almacenamiento** que asigna el espacio **justo cuando se necesita**: a un servidor se le «promete» un volumen de 1 TB, pero solo ocupa en el disco real lo que va escribiendo. Así no se reserva de antemano espacio que quizá nunca se use.

**RAID** combina varios discos para ganar rendimiento, tolerancia a fallos o ambas cosas:
- **RAID 0** (*striping*): **reparte** los datos entre los discos, sin redundancia. Es más rápido, pero si falla un disco **se pierde todo**.
- **RAID 1** (espejo): **duplica** los datos en dos discos. Si falla uno, el otro tiene todo. Se aprovecha la mitad de la capacidad.
- **RAID 5**: reparte los datos y la **paridad** (información calculada con la que se puede reconstruir lo que había en un disco perdido) entre todos los discos. **Tolera el fallo de 1 disco** y necesita al menos 3. Se pierde la capacidad de un disco: con cinco discos de 4 TB quedan (5 − 1) × 4 = **16 TB** útiles.
- **RAID 6**: como el 5, pero con doble paridad: **tolera 2 fallos**. Necesita al menos 4 discos y se pierde la capacidad de dos (con cinco de 4 TB, 12 TB útiles).
- **RAID 10** (1+0): **combina espejo y reparto**: primero se hacen espejos y luego se reparte entre ellos. Rápido y tolerante a fallos, pero se aprovecha la mitad.

!figura raid

Un RAID **no es una copia de seguridad**: si se borra un fichero por error o lo cifra un ransomware, el cambio se aplica a todos los discos a la vez.

**Ampliar un volumen sin parar el servicio**: si el sistema de ficheros está sobre **LVM** y hay espacio libre en el grupo de volúmenes, basta con **extender el volumen lógico** (\`lvextend\`) y después **ampliar en línea el sistema de ficheros** (\`xfs_growfs\` en XFS), sin desmontarlo, sin crear volúmenes nuevos ni añadir discos (el detalle está en el tema 1 de este bloque).

## Copias de seguridad
**Tipos de copia**. Lo que se pregunta es desde cuándo copia cada una:
- **Completa**: copia **todo**. Es la más lenta de hacer y la que más ocupa, pero para restaurar basta con ella.
- **Incremental**: copia lo cambiado desde la **última copia de cualquier tipo** (completa o incremental). Es la **más rápida de hacer** y la que menos ocupa, pero la **más lenta de restaurar**: hace falta la última completa **y todas** las incrementales posteriores, en orden.
- **Diferencial**: copia lo cambiado desde la **última completa**. Cada día ocupa algo más que el anterior, pero para restaurar basta con la completa y **la última diferencial**.
- **Espejo**: una réplica exacta y continua de los datos tal como están ahora; si se borra algo en el original, también desaparece del espejo.

Ejemplo: completa el domingo y una copia cada día. Si el jueves hay que restaurar, con incrementales se necesitan la del domingo y las de lunes, martes y miércoles; con diferenciales, solo la del domingo y la del miércoles.

**Soportes de copia**: las **cintas** (LTO) siguen siendo baratas y duraderas para guardar copias fuera de línea. Una **VTL** (*Virtual Tape Library*, librería de cintas virtual) **emula una librería de cintas sobre discos**: el software de copias cree que escribe en cintas, de modo que se pueden **eliminar las cintas físicas** sin cambiarlo, y las copias y restauraciones son más rápidas. No confundir con **VDI** (*Virtual Desktop Infrastructure*, escritorios virtuales).

**Regla 3-2-1**: tener **3** copias de los datos (la original y dos más), en **2** soportes distintos (por ejemplo, disco y cinta, o disco y nube) y con **1** de ellas **fuera de la sede** (o fuera de la organización), para sobrevivir a un incendio o a un ataque que afecte a todo el edificio.

**RPO y RTO**, los dos objetivos con los que se diseña la recuperación:
- **RPO** (*Recovery Point Objective*): **cuántos datos puedes permitirte perder**, medido en tiempo. Si el RPO es de 24 horas, basta con una copia diaria; si es de 5 minutos, hace falta replicación casi continua.
- **RTO** (*Recovery Time Objective*): **cuánto puedes tardar en recuperar el servicio** tras una caída.

**Snapshot frente a backup**: el **snapshot** (instantánea) es una **foto del estado** de un disco o una máquina virtual **en un instante**, que se hace en segundos y suele **depender del almacenamiento original** (si se estropea el disco, se pierde también el snapshot). El **backup** es una **copia independiente**, que puede guardarse **en otro medio y en otro lugar**. Por eso **un snapshot no sustituye a un backup**.

**Deduplicación**: detecta los bloques o ficheros **idénticos** y guarda **una sola copia**, con referencias en lugar de las demás. Ahorra muchísimo espacio en las copias de seguridad, donde de un día a otro casi todo se repite.

## Virtualización
La **virtualización** permite ejecutar **varias máquinas virtuales** (cada una con su propio sistema operativo) sobre un mismo servidor físico, repartiendo sus recursos. El software que lo hace posible es el **hipervisor**, y hay dos tipos:
- **Tipo 1** (*bare-metal*, «sobre el metal»): se instala **directamente sobre el hardware**, sin sistema operativo debajo. Es el de los centros de datos, por rendimiento y seguridad: **ESXi** (VMware), **Hyper-V** (Microsoft) y **KVM** (Linux).
- **Tipo 2** (alojado): se instala **como un programa más** sobre un sistema operativo normal. Es el de los ordenadores personales, para pruebas: **VirtualBox**, **VMware Workstation** y **Parallels Desktop** (en Mac).

**Migración en caliente** (*vMotion* en VMware, *Live Migration* en Hyper-V): mueve una máquina virtual **en ejecución** de un servidor físico a otro **sin apagarla**, trasladando su memoria y su estado, con una interrupción mínima (de milisegundos a pocos segundos) que el usuario apenas nota. Sirve para hacer mantenimiento de un servidor o repartir la carga. No confundir con **P2V**, que es convertir un servidor físico en una máquina virtual.

La virtualización **aprovecha mejor el hardware que ya existe** (un servidor que antes estaba al 10 % de uso aloja ahora diez máquinas), así que **reduce** la inversión en equipos: no exige comprar hardware específico, que es la afirmación falsa típica.

Para los **puestos de usuario** existe la **VDI** (*Virtual Desktop Infrastructure*): los **escritorios** de los usuarios son máquinas virtuales que se ejecutan en el **CPD** (el centro de proceso de datos), y el usuario se conecta a ellos desde cualquier equipo. Ejemplos: **Citrix** o **VMware Horizon**. Así los datos no salen del CPD y es más fácil mantener los puestos. El equipo del usuario necesita estar **conectado** al servidor para trabajar. Hay dos modalidades:
- **Persistente**: cada usuario tiene **su propio escritorio**, que conserva sus cambios entre sesiones.
- **No persistente**: el usuario recibe un escritorio **genérico** de un grupo común, que **se restablece** al cerrar la sesión.

## Disponibilidad del CPD
El estándar **ANSI/TIA-942** (antes EIA/TIA 942) clasifica los CPD según su disponibilidad en **cuatro niveles**, de **Tier I** (el de **menor** disponibilidad: sin redundancia) a **Tier IV** (el de **mayor**: tolerante a fallos, con todos los sistemas duplicados). Cuanto mayor es el Tier, más redundancia en electricidad, refrigeración y comunicaciones, y menos horas de parada al año.`,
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
    lessons: ['dk-conceptos', 'dk-imagenes', 'dk-primer', 'dk-servicios', 'dk-parar', 'dk-exec', 'dk-build', 'dk-compose', 'dk-k8s', 'sv-correo'],
    body: `## Correo electrónico
El correo usa protocolos distintos para **enviar** y para **leer**:
- **SMTP** (*Simple Mail Transfer Protocol*) **envía** el correo: desde el cliente al servidor y **entre servidores**. Usa el puerto **25** entre servidores, el **587** (*submission*) para que los clientes entreguen su correo con autenticación, y el **465** para SMTP directamente sobre TLS.
- **POP3** (puerto **110**; **995** con TLS) **descarga** el correo al cliente y normalmente lo borra del servidor. La sincronización va **en un solo sentido**: si lees un correo en el móvil, el ordenador no se entera.
- **IMAP** (puerto **143**; **993** con TLS) **mantiene el correo en el servidor** y lo **sincroniza** (carpetas, leídos, borrados) entre **todos los dispositivos**. Es el habitual hoy.

Ojo con los intrusos: **Outlook** o Thunderbird son **clientes** de correo (programas), no protocolos.

**Servidores de correo**: **Postfix** (el más común en Linux; se configura en \`/etc/postfix/main.cf\`, y el nombre con el que se presenta a otros servidores en el saludo HELO se fija con \`smtp_helo_name\`), **Sendmail**, **Exim** y **Exchange** (de Microsoft).

**Los agentes del correo**: un mensaje pasa por varios programas, cada uno con su papel:
- El **MUA** (*Mail User Agent*): el **cliente** con el que el usuario escribe y lee (Outlook, Thunderbird, la app del móvil). El **webmail** es un MUA dentro del navegador (Outlook en la web, Roundcube, Gmail), sin instalar nada.
- El **MTA** (*Mail Transfer Agent*): el **servidor** que recibe el correo y lo **reenvía** por SMTP hacia el servidor del destinatario (Postfix, Sendmail, Exim, Microsoft Exchange). Para saber a qué servidor entregarlo, consulta el registro **MX** del dominio de destino en el DNS.
- El **MDA** (*Mail Delivery Agent*): el que **deja el mensaje en el buzón** del destinatario, de donde el cliente lo recoge luego por POP3 o IMAP (Dovecot, por ejemplo).

**Microsoft Exchange** es el servidor de correo y colaboración de Microsoft (correo, calendarios, contactos compartidos); en la nube se ofrece como **Exchange Online**, dentro de Microsoft 365, donde las aplicaciones envían correo autenticado por \`smtp.office365.com\`, puerto **587** con STARTTLS.

**Antispam y autenticación del remitente**: el correo se puede falsificar fácilmente, así que se usan tres mecanismos que se publican en el DNS del dominio:
- **SPF**: lista **qué servidores pueden enviar** correo en nombre del dominio.
- **DKIM**: el servidor que envía **firma** cada mensaje; el receptor comprueba la firma con una clave pública publicada en el DNS, lo que garantiza que el mensaje no se ha alterado.
- **DMARC** (RFC 7489): se apoya en SPF y DKIM e indica **qué hacer** con los mensajes que no los superan, y a quién enviar informes. Su política **p** tiene tres valores: **none** (solo supervisar), **quarantine** (tratar como sospechoso, por ejemplo enviarlo a spam) y **reject** (rechazarlo). *Pass*, *fail* y *softfail* son otra cosa: resultados de SPF.

**Correo cifrado y firmado de extremo a extremo**: TLS protege el correo mientras viaja entre servidores, pero en cada servidor queda en claro. Para proteger **el propio mensaje** hay dos estándares:
- **S/MIME**: firma y cifra los correos usando **certificados X.509**, emitidos por una **autoridad de certificación** (la misma PKI de la firma electrónica). Lo integran Outlook y la mayoría de clientes corporativos.
- **PGP** (y su versión abierta, **OpenPGP**, que implementa **GnuPG**): hace lo mismo, pero **sin autoridad central**: los usuarios firman las claves de los demás y forman una **red de confianza** (*web of trust*).

En los dos casos la **firma** garantiza la **autenticidad y la integridad** (se hace con la clave privada del remitente) y el **cifrado**, la **confidencialidad** (se hace con la clave pública del destinatario, que es el único que puede descifrar).

## Contenedores
Un **contenedor** empaqueta una aplicación con **todo lo que necesita** (librerías, configuración) para que funcione igual en cualquier sitio. A diferencia de una máquina virtual, **no lleva un sistema operativo completo**: comparte el kernel del anfitrión, así que es mucho más ligero y arranca en segundos. Una máquina virtual, en cambio, necesita un **hipervisor**: el de **tipo 1** se ejecuta **directamente sobre el hardware**, sin sistema operativo anfitrión (ESXi, Hyper-V, KVM), y el de **tipo 2**, como un programa sobre un sistema operativo (VirtualBox). Se explica en el tema 2 de este bloque.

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

Una funcionalidad suele necesitar a varios microservicios, y hay dos estrategias para **componerlos**:
- **Orquestación**: un servicio **central** (el orquestador) dirige a los demás y les dice qué hacer y en qué orden.
- **Coreografía**: **no hay coordinador**; cada servicio **reacciona a los eventos** que publican los otros y sabe por sí mismo qué le toca hacer.

**Kubernetes** es el **orquestador** de contenedores más usado: decide en qué servidor corre cada contenedor, los reinicia si fallan y los multiplica si hay más carga. Sus objetos básicos:
- **Pod**: la **unidad mínima**; uno o varios contenedores que se ejecutan juntos y comparten red y almacenamiento.
- **Deployment**: declara **cuántas copias** de un Pod deben estar en marcha y cómo actualizarlas sin cortes.
- **Service**: da una **dirección estable** a un grupo de Pods (que cambian continuamente) y reparte el tráfico entre ellos. Admite los protocolos **TCP**, **UDP** y **SCTP**.
- **Volume**: almacenamiento que se monta en los contenedores de un Pod y que sobrevive a sus reinicios.
- **Namespace**: un espacio de nombres que divide el clúster en zonas aisladas (por ejemplo, desarrollo y producción).

Los **objetos básicos** son **Pod, Service, Volume y Namespace**; el Deployment, el Job o el StatefulSet son **controladores** de nivel superior construidos sobre ellos. Todo objeto se describe en un fichero (normalmente YAML) con dos campos principales: **metadata**, con los datos que lo **identifican unívocamente** (nombre, namespace, uid, etiquetas), y **spec**, con el **estado deseado**.

El **plano de control** (el «cerebro» del clúster) lo forman:
- **kube-apiserver**: la puerta de entrada; todas las órdenes pasan por su API.
- **etcd**: el **almacén clave-valor**, consistente y de alta disponibilidad, que guarda **todos los datos y el estado** del clúster.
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
- **Servicio medido**: los sistemas **controlan y optimizan** el uso de los recursos con una capacidad de **medición** (almacenamiento, proceso, ancho de banda, cuentas activas), de modo que el uso se **supervisa y se informa** con transparencia al proveedor y al cliente. Es lo que permite **pagar por lo que se usa**.

Ojo a la trampa: la **ubicación física de los datos** no es una de las cinco; con la agrupación de recursos, el cliente normalmente **no la controla**.

**Modelos de servicio**, de más a menos control para el cliente:
- **IaaS** (infraestructura como servicio): el proveedor da **máquinas virtuales, red y almacenamiento**; el cliente controla los **sistemas operativos**, el **almacenamiento** y las **aplicaciones desplegadas** (y quizá algún elemento de red, como el cortafuegos del host), pero no la infraestructura de debajo. Ejemplos: **Amazon EC2**, **Azure Virtual Machines**, **Google Compute Engine**.
- **PaaS** (plataforma como servicio): el proveedor gestiona también el **sistema operativo** y el **entorno de ejecución**; el cliente **solo despliega su código y sus datos**, creados con los lenguajes y herramientas que admite el proveedor, y **controla esas aplicaciones y su configuración**, pero no la red, los servidores, los sistemas operativos ni el almacenamiento. Ejemplos: **Azure App Service**, **Google App Engine**, **Heroku**.
- **SaaS** (software como servicio): el cliente **usa una aplicación terminada**, sin gestionar nada técnico. Ejemplos: **Microsoft 365**, **Gmail**, **Salesforce**.
- **FaaS** o *serverless* (funciones como servicio): se ejecutan **funciones sueltas** en respuesta a **eventos** (una subida de fichero, una petición) y se **paga por ejecución**. El cliente no ve ningún servidor, aunque los haya. Ejemplos: **AWS Lambda**, **Azure Functions**.

**Responsabilidad compartida**: la seguridad ***de* la nube** (los centros de datos, el hardware, la red del proveedor) es del **proveedor**, y la seguridad ***en* la nube** (los datos, las identidades, la configuración) es del **cliente**. Cuanto más se sube de IaaS a SaaS, más responsabilidad asume el proveedor; pero los **datos** y los **accesos** son **siempre del cliente**.

**Modelos de despliegue**:
- **Privada**: para **una sola organización**, en sus instalaciones o en las de un tercero; por ejemplo, montada con **OpenStack** (software libre para crear nubes propias).
- **Pública**: de un proveedor, **para uso abierto**, compartida por muchos clientes: **AWS**, **Azure**, **Google Cloud**.
- **Comunitaria**: reservada al **uso exclusivo de una comunidad de organizaciones con intereses compartidos** (misión, requisitos de seguridad o de cumplimiento), por ejemplo varios organismos públicos.
- **Híbrida**: la **composición de dos o más nubes distintas** (privada, comunitaria o pública), que siguen siendo entidades separadas pero están unidas por una tecnología que permite la **portabilidad** de datos y aplicaciones; por ejemplo, para desbordar a la nube pública en los picos de carga (*cloud bursting*).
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

**Orden de aplicación de las GPO**: **LSDOU**: **local**, **sitio**, **dominio** y **unidad organizativa**, de la más externa a la más interna. Como se aplican en ese orden y en un conflicto prevalece la última, **gana la de la OU** más cercana al objeto, salvo que una directiva superior esté marcada como obligatoria (*Enforced*).

**Roles FSMO** (maestros de operaciones): hay operaciones que no admiten varios maestros, así que **solo un controlador de dominio** las hace a la vez. Son **cinco**: dos por **bosque** (**maestro de esquema** y **maestro de nombres de dominio**) y tres por **dominio** (**maestro de RID**, **emulador de PDC** y **maestro de infraestructura**).

**Herramientas**:
- **dsa.msc**: la consola **Usuarios y equipos de Active Directory**, para crear y gestionar cuentas.
- **gpmc.msc**: la consola de **administración de directivas de grupo**.
- \`repadmin /replsummary\`: un **resumen de la replicación** entre controladores de dominio (los controladores se copian los cambios entre sí, y conviene comprobar que lo hacen bien).
- \`dcdiag\`: **diagnóstico** de un controlador de dominio.
- \`gpupdate /force\`: **vuelve a aplicar todas las directivas** en ese momento, sin esperar al refresco periódico. \`gpresult /r\` muestra **cuáles se están aplicando** (el conjunto resultante).
- **Sitios**: un **sitio** de AD representa una **ubicación física** (una sede, con sus subredes); sirve para que los equipos inicien sesión en un controlador cercano y para controlar la **replicación** entre sedes. Se administran en la consola *Sitios y servicios de Active Directory* (\`dssite.msc\`) o con PowerShell: **\`New-ADReplicationSite PLANI\`** crea el sitio PLANI (el nombre es el primer parámetro, \`-Name\`). «New-ADSite» no existe.
- **Cuentas locales** de un equipo, desde la consola: \`net localgroup administradores\` lista los **miembros del grupo de administradores locales** (en un Windows en español el grupo se llama así); \`net localgroup\` sin más lista los grupos, y **\`net accounts\`** muestra la **política de cuentas y contraseñas** del equipo: longitud mínima, caducidad, historial y bloqueo.

Normalmente un dominio tiene **una sola política de contraseñas**. Los **PSO** (*Password Settings Objects*, o directivas de contraseña específicas) permiten aplicar **políticas de contraseña distintas** a usuarios o grupos concretos dentro del mismo dominio (por ejemplo, contraseñas más largas para los administradores).

**Protocolos de autenticación y acceso**:
- **LDAP** (*Lightweight Directory Access Protocol*): el protocolo estándar para **consultar y modificar directorios** como AD. Usa el puerto **389** (donde también puede cifrarse con StartTLS) y el **636** con TLS (**LDAPS**). El **3268** es el **catálogo global** de Active Directory.
- **RADIUS**: un servidor central de **autenticación** al que preguntan los equipos de red (puntos de acceso wifi, switches, VPN) si un usuario puede entrar. Usa los puertos UDP **1812** (autenticación y autorización) y **1813** (**contabilidad**, *accounting*). No confundir con Kerberos (88 y 464) ni con SNMP (161 y 162).
- **802.1X**: un estándar de **control de acceso a la red por puerto**: un dispositivo que se conecta a un switch o a una wifi no obtiene acceso hasta que se **autentica**, normalmente contra un servidor RADIUS. Intervienen tres papeles: el **suplicante** (el equipo que quiere conectarse), el **autenticador** (el switch o el punto de acceso, que le abre o no el puerto) y el **servidor de autenticación** (normalmente RADIUS, que decide si las credenciales valen).

**Recursos compartidos de la red**: además de las cuentas, el administrador gestiona:
- La **impresión**: un **servidor de impresión** publica las impresoras en la red y gestiona sus **colas** (los trabajos esperan su turno en el *spooler*), de modo que se pueden pausar, reordenar o cancelar, y se controla quién imprime y cuánto.
- Los **ficheros**: carpetas compartidas con sus **permisos** (de recurso compartido y NTFS) y **cuotas de disco**, que limitan el espacio que puede ocupar cada usuario. Para revisar quién accede a qué, se activa la **auditoría** de acceso a objetos y se consulta el registro de **Seguridad** del Visor de eventos.

## Dispositivos (Cisco IOS)
Una **VLAN** (red de área local virtual) divide un switch físico en varias redes lógicas separadas: los equipos de la VLAN 10 no ven a los de la VLAN 20 aunque estén en el mismo switch. Hay dos tipos de puerto:
- **De acceso**: pertenece a **una sola VLAN** y se conecta a un equipo final. Se configura dentro de la interfaz con \`switchport access vlan 10\`.
- **Troncal** (*trunk*): lleva **varias VLAN** a la vez, marcando cada trama con su número (estándar 802.1Q). Se usa entre switches o hacia un router, y se configura con \`switchport mode trunk\`.
- En los switches de otros fabricantes los puertos se describen como **tagged** y **untagged**: en un puerto **tagged** (etiquetado), las tramas llevan la **etiqueta 802.1Q con el VLAN ID**, como en un troncal; en uno **untagged**, viajan **sin etiqueta**, como en un puerto de acceso. Un PC de la VLAN 10 se conecta, por tanto, a un puerto de acceso: \`switchport mode access\` y \`switchport access vlan 10\` (los modos *trunk* y *dynamic desirable* son para enlaces entre switches).

**Port-security**: **limita las direcciones MAC** (el identificador físico de cada tarjeta de red) que pueden conectarse a un puerto, para impedir que alguien enchufe un equipo no autorizado. Con la opción **sticky**, el switch **aprende** las MAC que se conectan y las añade a la **running-config** (la configuración activa, en memoria); de ahí se pueden **guardar** en la startup-config para que sobrevivan a un reinicio.

**DHCP relay**: un equipo que arranca pide su dirección IP por DHCP con un mensaje de **difusión** (*broadcast*), y los routers no dejan pasar las difusiones de una red a otra. Si el servidor DHCP está en otra red, en la interfaz o **SVI** (la interfaz virtual de una VLAN en el switch) se configura \`ip helper-address IP_del_servidor\`, que **reenvía esas peticiones** directamente al servidor.

**MDM** (*Mobile Device Management*, gestión de dispositivos móviles): herramientas para administrar de forma centralizada los móviles y tabletas de la organización (configuración, apps, borrado remoto si se pierden). **Enrolar** un móvil es **darlo de alta en el MDM** y asociarlo a su usuario. Hay MDM multiplataforma (Citrix Endpoint Management, Miradore, Scalefusion) y otros **exclusivos de Apple**, como **Jamf Now**.

Según **de quién es el dispositivo**, hay varias modalidades:
- **BYOD** (*Bring Your Own Device*): el usuario usa **su propio dispositivo personal** para el trabajo o los estudios.
- **CYOD** (*Choose Your Own Device*): el usuario **elige** uno de un catálogo de la empresa.
- **COPE** (*Corporate Owned, Personally Enabled*): el dispositivo es **corporativo**, pero se permite un uso personal.
- **COBO** (*Corporate Owned, Business Only*): **corporativo** y **solo para el trabajo**.

## Monitorización
**Gestión de red según OSI**: el modelo OSI divide la gestión de una red en **cinco áreas funcionales**, que se recuerdan con el acrónimo **FCAPS**: **F**allos (*Fault*: detectar y corregir averías), **C**onfiguración, **A**ccounting (**contabilidad** del uso de los recursos), **P**restaciones (*Performance*: rendimiento) y **S**eguridad. La gestión del **almacenamiento** no es una de ellas. El protocolo de gestión de red de OSI es **CMIP** (*Common Management Information Protocol*), el equivalente de SNMP en el mundo TCP/IP.

**SNMP** (*Simple Network Management Protocol*) es el protocolo estándar para **vigilar y gestionar equipos de red** (routers, switches, servidores, impresoras). Funciona así:
- En cada equipo hay un **agente**, que conoce el estado del equipo.
- Ese estado se organiza en una **MIB** (*Management Information Base*), una base de datos jerárquica de variables (tráfico de cada interfaz, temperatura, uso de CPU…).
- La consola de gestión **consulta** a los agentes por el puerto **161**, y los agentes envían avisos espontáneos (***traps***, por ejemplo «se ha caído un enlace») al puerto **162**.
- Las operaciones de consulta son **Get** (pide un valor), **GetNext** (pide el **siguiente** objeto de la MIB, para recorrerla) y **GetBulk** (añadida en SNMPv2: recupera **de una vez muchos datos**, ideal para leer una **tabla MIB grande**); el agente contesta con **Response**, y **Set** cambia un valor. La consulta de **GetBulk** se llama **GetBulkRequest**, y sustituye a ir variable a variable con **GetNextRequest**.
- La **última versión** es **SNMPv3**, que añade lo que faltaba a las anteriores: **autenticación** y **cifrado**. SNMPv1 y v2c se protegen solo con una «comunidad», una contraseña que viaja en claro. SNMPv3 lo resuelve con el **USM** (modelo de seguridad basado en usuarios), que da **autenticación** e integridad de los mensajes y **cifrado** opcional, y con el **VACM** para el control de acceso.

**Syslog** (RFC 5424) es el protocolo estándar para **enviar mensajes de registro** (*logs*) a un servidor central, habitualmente por **UDP 514**. Cada mensaje lleva un nivel de **severidad**, de **0** (el más grave) a **7**: **0 Emergency** (el sistema no se puede usar), 1 Alert, 2 Critical, 3 Error, 4 Warning, 5 Notice, 6 Informational y **7 Debug**.

**Herramientas**:
- **Nagios**: vigila servicios y equipos y avisa cuando algo falla. \`nagios -v nagios.cfg\` **verifica** que la configuración no tiene errores antes de aplicarla.
- **Zabbix** y **PRTG**: otras plataformas de monitorización.
- **Checkmk** (antes **Check_MK**): sistema de monitorización para Linux nacido como complemento de Nagios. **Icinga** es otra bifurcación de Nagios. **Nagstamon** solo es un visor de escritorio de las alertas de Nagios, **Grafana** dibuja paneles con métricas y **InfluxDB** es una base de datos de series temporales. Jenkins (CI/CD) y Redis (base de datos en memoria) no monitorizan.
- **Datadog**: una plataforma en la nube (SaaS) que integra **monitorización y seguridad**, incluida la **monitorización del rendimiento de las aplicaciones** (**APM**). Voldemort y CockroachDB, que aparecieron como opciones, son bases de datos.
- Las herramientas **ITSM** (*IT Service Management*, gestión de servicios TI) llevan las incidencias, peticiones y cambios: **BMC Remedy** (hoy **BMC Helix**), ServiceNow o GLPI. No confundir con RabbitMQ (un gestor de colas de mensajes), Hibernate (un ORM) o Snort (un detector de intrusiones).
- **Wireshark**: **captura y analiza el tráfico** de red paquete a paquete.
- **\`tcpdump\`**: el capturador de la **línea de órdenes** en Linux. **\`tcpdump -i eth1 -w fichero.out\`** captura el tráfico de la interfaz **eth1** (\`-i\`) y lo **escribe** en un fichero (\`-w\`) para analizarlo después, por ejemplo con Wireshark; \`tcpdump -r fichero.out\` lo **lee**. En **Solaris** su equivalente es \`snoop\` (allí la interfaz se indica con \`-d\`, el fichero donde se guarda con \`-o\` y el que se lee con \`-i\`).
- **NetFlow/sFlow**: los routers y switches envían **estadísticas de los flujos** de tráfico (quién habla con quién y cuánto), para analizar el uso de la red.

**Diagnóstico de red**:
- \`ping\`: comprueba si un equipo **responde** (con mensajes ICMP) y cuánto tarda.
- \`traceroute\` (Linux) / \`tracert\` (Windows): muestra **los saltos** (los routers) por los que pasa el tráfico hasta un destino, para ver dónde se corta.
- \`nslookup\` / \`dig\`: consultan el **DNS** (qué IP tiene un nombre).
- \`nc -vz host puerto\`: **prueba si un puerto TCP responde** en un equipo, sin enviar datos.
- \`nmap\`: **escanea los puertos abiertos** de un servidor (y los servicios que hay detrás). No confundir con \`ntpq\`, que consulta el servicio de hora NTP.

- **\`nc\`** (netcat) recibe primero el **equipo** y después el **puerto**: \`nc -v 10.0.4.22 422\` intenta conectar y dice si el puerto está abierto; con \`-z\` solo lo comprueba, sin enviar datos. Formas como \`nc -v 10.0.4.22:422\` o con el puerto delante no valen.
- **Caché DNS de Windows**: el equipo guarda las respuestas DNS recientes para no repetir consultas; si un nombre cambió de IP, la caché puede llevar al sitio antiguo. **\`ipconfig /flushdns\`** la **vacía** (también desde PowerShell, o con el cmdlet \`Clear-DnsClientCache\`) e \`ipconfig /displaydns\` la muestra. \`ifconfig\` es una orden de Unix, y «/dnsflush» o «/cleardns» no existen.

## Control del tráfico
Monitorizar es **ver** qué pasa en la red; **controlar** el tráfico es **decidir** qué pasa y con qué prioridad:
- **Listas de control de acceso** (**ACL**): reglas en los routers y switches de capa 3 que **permiten o deniegan** el tráfico. Las **estándar** filtran solo por la IP de **origen**; las **extendidas**, también por destino, protocolo y puerto. Se leen de arriba abajo, se aplica la **primera** regla que coincide y al final hay un **denegar todo** implícito.
- **Calidad de servicio** (**QoS**): dar **prioridad** a unos tráficos sobre otros cuando la red se satura, para que la **voz** y la **videoconferencia**, que no toleran retrasos, pasen antes que una descarga. Primero se **clasifica** y se **marca** el tráfico (con el campo **DSCP** de la cabecera IP, o con la prioridad **802.1p** de la etiqueta de VLAN) y después cada tipo va a su **cola**, con su prioridad.
- **Limitación del ancho de banda**: el ***policing*** **descarta** lo que supera el límite fijado, y el ***shaping*** lo **retiene en una cola** y lo envía después, suavizando los picos.
- **Control de tormentas** (*storm control*): el switch limita el tráfico de **difusión** (*broadcast*) de un puerto cuando pasa de un umbral, para que un bucle o un equipo averiado no colapsen la red.
- **Puerto espejo** (**SPAN** en Cisco, *port mirroring*): el switch **copia** el tráfico de uno o varios puertos a otro, donde se conecta el analizador (Wireshark o un IDS), para ver ese tráfico sin cortarlo.`,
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
    lessons: ['sg-conceptos', 'sg-hashes', 'sg-permisos-calc', 'sg-bastionado', 'sg-ccn', 'sg-cripto', 'web-seguridad', 'sg-selinux'],
    body: `## Dimensiones de la seguridad
La seguridad de la información se mide en varias **dimensiones** (las mismas que usa el ENS):
- **Confidencialidad**: que solo accedan a la información las personas autorizadas.
- **Integridad**: que la información sea correcta y completa, sin alteraciones no autorizadas.
- **Disponibilidad**: que la información y los servicios estén accesibles cuando se necesitan.
- **Autenticidad**: que las personas y los datos sean quienes dicen ser.
- **Trazabilidad**: poder saber quién hizo qué y cuándo.

Un ejemplo de examen: una base de datos **corrupta e inaccesible** afecta a la **integridad** (los datos están dañados) y a la **disponibilidad** (no se puede acceder a ellos).
La **trazabilidad** se consigue registrando lo que pasa. En Linux (RHEL), el componente diseñado para una **auditoría detallada** de los accesos y modificaciones de ficheros y directorios, según unas **reglas** configuradas, es **\`auditd\`**, el demonio de auditoría del kernel (las reglas se definen con \`auditctl\` y se consultan con \`ausearch\`). \`journalctl\` lee los registros de los servicios y \`top\` muestra los procesos; ninguno audita accesos.

**Formas de clasificar la seguridad**:
- **Física** (protege el hardware y las instalaciones: control de acceso al CPD, cámaras, extinción de incendios) y **lógica** (protege los datos y el software: contraseñas, permisos, cifrado, antivirus).
- **Activa** (**evita** que ocurran los incidentes: contraseñas robustas, cortafuegos, cifrado, antivirus) y **pasiva** (**reduce los daños** cuando ya han ocurrido: copias de seguridad, RAID, SAI).

## Amenazas y ataques
**Los ataques según su efecto** sobre la información que viaja de un origen a un destino:
- **Interrupción**: la información **no llega** (se corta un cable, un DoS). Ataca la **disponibilidad**.
- **Intercepción**: alguien **no autorizado accede** a ella (escuchar el tráfico). Ataca la **confidencialidad**.
- **Modificación**: alguien la **captura y la altera** antes de que llegue. Ataca la **integridad**.
- **Fabricación**: alguien **inventa** información y la hace pasar por auténtica. Ataca la **autenticidad**.

La intercepción es un ataque **pasivo** (solo observa, no cambia nada, y por eso es difícil de detectar); los otros tres son **activos**.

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

**Metodologías de análisis y gestión de riesgos**: **MAGERIT** (la española, del Consejo Superior de Administración Electrónica, que aplica la herramienta PILAR), **OCTAVE** (de la Universidad Carnegie Mellon) y la guía **NIST SP 800-30**. «PRICE3» no es ninguna (recuerda a **PRINCE2**, que es de **gestión de proyectos**).

## Autenticación
La **autenticación** es comprobar que alguien es quien dice ser. Se basa en tres tipos de **factores**:
- **Algo que sabes**: una contraseña, un PIN.
- **Algo que tienes**: el móvil, una tarjeta, una llave de seguridad.
- **Algo que eres**: la huella, la cara, el iris (biometría).

La **MFA** (autenticación multifactor) combina factores de **categorías distintas**. Por eso **iris más huella no es MFA**: los dos son «algo que eres». Contraseña más un código en el móvil sí lo es.

**Contraseñas según el CCN-CERT**: mejor **largas** que complicadas, preferiblemente **frases sin sentido** fáciles de recordar («caballo naranja escribe despacio») y **nunca con datos personales** (nombres, fechas de nacimiento), que son lo primero que prueba un atacante.

## Criptografía
**Cifrado simétrico**: se usa **la misma clave** para cifrar y descifrar. Es **muy rápido**, pero plantea un problema: cómo hacer llegar la clave al otro sin que nadie la intercepte. El estándar es **AES**; otros simétricos son 3DES o el ruso **GOST** (GOST 28147-89), un cifrado de bloque.

**Cifrado asimétrico**: cada persona tiene **dos claves** relacionadas: una **pública**, que puede conocer cualquiera, y una **privada**, que solo tiene ella. Lo que se cifra con una solo se descifra con la otra. Resuelve el problema del reparto de claves, pero es **mucho más lento**. Ejemplos: **RSA** (un criptosistema **de clave pública** cuya seguridad se basa en lo difícil que es **factorizar** números muy grandes), **ElGamal** y **ECC** (criptografía de curva elíptica). **ECDSA** (*Elliptic Curve Digital Signature Algorithm*) es un **algoritmo de firma** digital basado en curvas elípticas. En la práctica se combinan: con el asimétrico se intercambia una clave simétrica y con ella se cifra todo lo demás (es lo que hace TLS).

**Hash**: una función que calcula, a partir de cualquier dato, una **huella** de tamaño fijo. Es **irreversible** (de la huella no se puede obtener el dato) y cualquier cambio mínimo en el dato cambia la huella por completo. Por eso sirve para **comprobar la integridad**: si la huella coincide, el fichero no se ha modificado. Los algoritmos actuales son **SHA-256** y **SHA-3**; **MD5** y **SHA-1** están **obsoletos**, porque se han encontrado formas de generar dos datos distintos con la misma huella.
Por eso las webs que ofrecen descargas publican el **hash del fichero** junto al enlace (como hace el CCN-CERT con sus herramientas): se calcula el hash de lo descargado (\`sha256sum fichero\` en Linux, \`Get-FileHash\` en PowerShell) y, si **no coincide** con el publicado, el fichero se ha **alterado o corrompido** y no debe usarse. Es una medida de **integridad**: no limpia el malware ni certifica el producto (eso lo haría una firma digital del fabricante).

**Firma digital**: se calcula el **hash del documento** y se **cifra con la clave privada** del firmante. Cualquiera puede **verificarla con su clave pública**: si al descifrarla sale el mismo hash que el del documento, queda probado que lo firmó el titular de esa clave (**autenticidad**) y que no se ha modificado después (**integridad**). Ojo: la firma **no cifra el documento** y, por tanto, **no aporta confidencialidad**; lo que se cifra es solo el **resumen**. Si además se quiere que nadie lo lea, hay que cifrarlo aparte.

!figura firma-digital

Los **formatos** de firma avanzada (explicados en el tema 6 del bloque I) son **CAdES** (binario, para cualquier fichero), **XAdES** (en XML) y **PAdES** (*PDF Advanced Electronic Signatures*, la firma **incrustada en un PDF**). PAdES no tiene nada que ver con Microsoft Office.

El **CCN-CERT**, en sus guías de configuración segura, solo autoriza métodos de **intercambio de claves** (*key exchange*) que ofrezcan una **fortaleza de seguridad de al menos 112 bits** (la que da, por ejemplo, RSA de 2048 bits).

**PKI** (infraestructura de clave pública): el sistema que permite **confiar en que una clave pública pertenece de verdad a alguien**. Sus elementos son:
- Las **autoridades de certificación** (CA), entidades de confianza que emiten los certificados.
- Los **certificados X.509**, el formato estándar de certificado: vinculan una clave pública con una identidad y van firmados por la CA.
- Los mecanismos de **revocación**, para anular certificados antes de que caduquen (por ejemplo, si se roba la clave privada): las **CRL** (listas de certificados revocados que se descargan) y **OCSP** (una consulta en línea del estado de un certificado concreto).

**Cifrado de discos**: si un portátil o un disco se pierde, el cifrado completo impide leer los datos. En Windows lo hace **BitLocker** (que guarda la clave en el chip **TPM** del equipo); en Linux, **LUKS**, y en macOS, **FileVault**. Para recuperar o restaurar los datos de un disco cifrado con BitLocker fuera de su equipo, o tras un fallo, hace falta su **clave de recuperación** (48 dígitos), que conviene custodiar, por ejemplo, en el Directorio Activo.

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
- **MARIA**: **análisis estático de código dañino** con **múltiples motores antivirus** y antimalware, para Windows y Linux.
- **ADA**: plataforma de **análisis avanzado de malware**, que estudia de forma automatizada (también ejecutándolo en un entorno aislado) cómo se comporta un fichero sospechoso.
- **CLARA**: comprobación del **cumplimiento del ENS** en los equipos. **REYES**: intercambio de información de **ciberamenazas** (ciberinteligencia).
- **INES**: **informe del estado de seguridad** del ENS.
- **ATENEA**: **formación** (retos de ciberseguridad).

## Sistemas de gestión de incidencias
Se basan en **ITIL**, el marco de **buenas prácticas de gestión de servicios TI**: no es una norma obligatoria, sino una recopilación de cómo organizar el soporte y la operación. **ITIL 4** es de **2019**, y en **febrero de 2026** se publicó **ITIL (Version 5)**, que convive con ITIL 4; las definiciones de abajo son las de ITIL 4, las que siguen preguntándose. Distingue cuatro conceptos que se preguntan mucho:
- **Incidencia**: una **interrupción no planificada** de un servicio o una **reducción de su calidad** («no me funciona el correo»). El objetivo de la **gestión de incidencias** es **restablecer el servicio cuanto antes** y **minimizar el impacto en el negocio**, aunque sea con una solución provisional.
- **Problema**: la **causa, o causa potencial, de una o varias incidencias**. La **gestión de problemas** busca la **causa raíz** para que no se repitan. Cuando el problema ya se ha analizado y documentado, pero aún no está resuelto, es un **error conocido**, con su **solución provisional** (*workaround*), y se guarda en la base de datos de errores conocidos (**KEDB**).
- **Petición de servicio**: algo que el usuario **pide** y **no es un fallo**: una cuenta nueva, un programa, restablecer una contraseña olvidada.
- **Cambio**: **añadir, modificar o retirar** algo que puede afectar al servicio, con su **evaluación y aprobación** previas.

**Ciclo de una incidencia**: **registro** (se abre un *ticket*), **clasificación** (de qué tipo es), **priorización**, **diagnóstico**, **escalado** si hace falta, **resolución** y **cierre**, tras **confirmarlo con el usuario**.

**Prioridad = impacto × urgencia**:
- El **impacto** mide **a cuántos usuarios o servicios afecta** (un usuario o toda una sede).
- La **urgencia**, **cuánto puede esperar** (un informe para el mes que viene o el sistema de nóminas el día de pago).

**Niveles de soporte**:
- **Nivel 1**: el **service desk** o centro de atención a usuarios (**CAU**), el **punto único de contacto** (**SPOC**, *Single Point of Contact*) entre el proveedor de servicios y los usuarios. Registra todo y resuelve lo sencillo.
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
- **VNC** (protocolo **RFB**, puerto **5900 + N**, donde N es el número de pantalla: la pantalla 0 en el 5900 y la **1 en el 5901**): **multiplataforma**, y **comparte la pantalla tal cual**, de modo que técnico y usuario ven lo mismo.
- **SSH** (puerto **22**): **acceso remoto seguro por línea de comandos**, el habitual para administrar servidores Linux. Cifra toda la sesión, incluida la autenticación; **Telnet** y **FTP**, en cambio, envían las credenciales **en claro** y no deben usarse.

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

**Gigabit Ethernet sobre cobre** (**1000BASE-T**) usa **los cuatro pares a la vez y en los dos sentidos** (dúplex completo), unos 250 Mbps por par. El anterior, 100BASE-TX, solo usaba dos pares. Se definió sobre categoría 5, aunque se recomienda la 5e o superior.

**PoE** (*Power over Ethernet*) lleva también la **alimentación eléctrica** por el cable de red, para puntos de acceso, cámaras o teléfonos. La potencia por puerto en el equipo que alimenta (el **PSE**) es de **15,4 W** con **802.3af** (PoE), **30 W** con **802.3at** (**PoE+**) y **60 o 90 W** con **802.3bt** (PoE++). Al equipo alimentado llega algo menos, por las pérdidas del cable.

**Fibra óptica**: transmite **luz** por un hilo de vidrio. Alcanza velocidades y distancias mucho mayores que el cobre y es **inmune a las interferencias electromagnéticas**. Hay dos tipos:
- **Monomodo**: un núcleo muy fino, de **unos 9 µm** (la fibra 9/125), por el que la luz viaja en un único camino. Usa láser en **1310 y 1550 nm** y sirve para **largas distancias** (kilómetros).
- **Multimodo**: un núcleo más grueso, de **50 o 62,5 µm**, con varios caminos de luz; normalmente trabaja en **850 nm**. Más barata, para **distancias cortas** (dentro de un edificio o un CPD).
- La **fibra óptica plástica** (**POF**) usa plástico en lugar de vidrio. Su núcleo es **mucho mayor** que el de la fibra tradicional (alrededor de **1 mm**), lo que la hace barata y fácil de manipular y empalmar, a cambio de **más atenuación**: solo sirve para distancias muy cortas (en casa, en coches).

Para enchufar la fibra o el cobre a los switches se usan **transceptores** (módulos que se insertan en el puerto): **SFP** (1 Gbps), **SFP+** (10 Gbps), **QSFP+** (que agrupa **4 canales de 10 Gbps**, es decir, **40 Gbps**) y **QSFP28** (100 Gbps).

En los CPD, el cable que va por el **plenum** debe ser de un tipo especial, que emite pocos humos si se quema. Según **ANSI/TIA-942-B**, el **plenum** es el **compartimento al que se conectan uno o más conductos de aire** y que **forma parte del sistema de distribución del aire** (el hueco del falso techo o del suelo técnico por el que circula el aire de la climatización).

**Otros medios**: el **coaxial** (el cable de la antena de televisión) y los **inalámbricos**: radio, microondas y satélite.

## Modos y técnicas
**Modos de comunicación**, según el sentido en que viaja la información:
- **Símplex**: en **un solo sentido** (la radio FM).
- **Semidúplex** (*half-duplex*): en **los dos sentidos, pero por turnos** (un walkie-talkie).
- **Dúplex** (*full-duplex*): en **los dos sentidos a la vez** (una llamada telefónica).

**Cómo se envían los bits**:
- **Serie** (los bits van **uno detrás de otro** por una sola línea: USB, SATA, Ethernet) o **paralelo** (varios bits **a la vez** por varias líneas, como el antiguo puerto de impresora). A altas velocidades se impuso la transmisión en serie, porque en paralelo los bits llegan desacompasados.
- **Asíncrona** (cada carácter va **por separado**, con un **bit de arranque** y otro **de parada** que avisan al receptor; así funcionaba el puerto serie RS-232) o **síncrona** (emisor y receptor **comparten el reloj** y se envían **bloques** continuos de datos, más eficiente).

**Señales analógicas y digitales**: una señal **analógica** varía de forma **continua** (la voz en la línea telefónica clásica); una **digital** solo toma unos pocos **valores discretos** (los 0 y 1). Para enviar datos digitales por un medio analógico se **modula** una onda portadora, cambiando su **amplitud** (**ASK**), su **frecuencia** (**FSK**) o su **fase** (**PSK**), o amplitud y fase a la vez (**QAM**). El **módem** (modulador-demodulador) hace esa conversión.

**Equipos de una comunicación de datos**: el **ETD** (equipo terminal de datos, en inglés **DTE**) es el que **genera o recibe los datos** (un ordenador, un terminal); el **ETCD** (equipo terminal del circuito de datos, **DCE**) es el que **adapta la señal a la línea** (un módem, un router de acceso). Entre los dos ETCD va la **línea** o circuito de datos.

**Multiplexación**: técnicas para que **varias comunicaciones compartan el mismo medio**:
- **FDM** (por división de **frecuencia**): cada comunicación usa una frecuencia distinta, como las emisoras de radio.
- **TDM** (por división de **tiempo**): cada comunicación usa el medio durante un pequeño turno, por rotación.
- **WDM** (por división de **longitud de onda**): la versión de FDM para la fibra óptica: cada comunicación viaja en un «color» de luz distinto. Tiene dos variantes:
  - **DWDM** (*dense*, densa): canales **muy juntos** (rejilla de 100 o 50 GHz, ITU-T G.694.1), **muchos canales** por fibra y **largas distancias** con amplificación.
  - **CWDM** (*coarse*, gruesa): canales separados **20 nm** (G.694.2): menos canales, distancias menores y equipos más baratos.

**Acceso múltiple**, las técnicas para que muchos usuarios compartan un mismo canal **de radio**:
- **FDMA** y **TDMA**: cada usuario tiene su **frecuencia** o su **turno de tiempo** (la telefonía 2G, GSM, usaba TDMA).
- **CDMA** (por división de **código**): todos transmiten **a la vez y en la misma banda de frecuencia**, pero cada uno **multiplica sus bits por un código propio**, una secuencia de *chips* mucho más rápida, y el receptor separa cada señal con ese código. Lo usó la telefonía 3G.
- **OFDM**: divide el canal en muchas **subportadoras ortogonales** (que no se interfieren aunque se solapen), cada una con una parte de los datos. Es la base de la wifi, el 4G y el 5G; su variante **OFDMA** reparte esas subportadoras entre varios usuarios.
- **CSMA**: cada equipo **escucha** si el medio está libre **antes de transmitir** (en Ethernet, **CSMA/CD**; en la wifi, **CSMA/CA**). Es un método de acceso al medio, no una multiplexación.

**Capacidad de un canal**. Dos fórmulas que se preguntan:
- **Nyquist**, para un canal **sin ruido**: C = 2B · log2 M, donde B es el ancho de banda y M el número de niveles de la señal.
- **Shannon-Hartley**, para un canal **con ruido**: C = B · log2 (1 + S/N). La capacidad máxima depende del **ancho de banda** y de la **relación señal/ruido** (S/N).

**Decibelios**: miden la relación entre dos potencias, dB = 10 · log10 (P2/P1). Perder **3 dB** es perder aproximadamente **la mitad de la potencia**, y perder **10 dB**, quedarse con **la décima parte**. Como son logarítmicos, las pérdidas en dB de cada tramo de un enlace **se suman**.

## Conmutación
La **conmutación** es la forma de establecer el camino entre el origen y el destino a través de una red:
- **De circuitos**: se **reserva un camino dedicado** durante toda la comunicación, se use o no. Es la **telefonía clásica**: mientras dura la llamada, esa línea es solo tuya.
- **De paquetes**: la información se divide en **paquetes** que **comparten el ancho de banda** con los de otros usuarios. Cada paquete puede seguir una **ruta distinta** (**datagramas**, como en IP) o todos seguir el mismo **circuito virtual**, establecido al principio. Funciona con **almacenamiento y reenvío**: cada nodo recibe el paquete completo, lo guarda y lo reenvía hacia el siguiente. Aprovecha mucho mejor la red y es la base de internet.

En las redes de los operadores, **MPLS** encamina los paquetes por etiquetas, y sobre él se ofrece **VPLS** (*Virtual Private LAN Service*): une **redes Ethernet geográficamente dispersas** (las sedes de una organización) haciendo que **compartan un mismo dominio de difusión**, como si todas estuvieran en el mismo switch.

## Equipos de interconexión
Se clasifican según la **capa del modelo OSI** en la que trabajan (ver el tema 7):
- **Repetidor** y **hub** (capa 1, física): **regeneran la señal** y la reenvían, sin entender lo que transporta. El hub la reenvía **a todos sus puertos**.
- **Puente** y **switch** (capa 2, enlace): leen la **dirección MAC** de cada trama y la envían **solo al puerto** donde está el destino. Un switch puede reenviar de dos formas: en **store-and-forward** recibe la trama **completa**, comprueba su **CRC** (el código que detecta errores) y descarta las erróneas; en **cut-through** empieza a reenviarla **en cuanto lee la MAC de destino**, con menos latencia, pero puede propagar tramas con errores.
- **Router** (capa 3, red): **encamina** los paquetes **entre redes distintas** según su **dirección IP**.
- **Pasarela o gateway**: **conecta redes con protocolos o tecnologías distintas** y traduce entre ellas (por ejemplo, la pasarela VoIP que une la red telefónica clásica con una red IP).

**Dominios de colisión y de difusión**: un **dominio de colisión** es la parte de la red en la que dos equipos que transmiten a la vez chocan; un **dominio de difusión**, la parte a la que llega un *broadcast*. El **hub** es **un único dominio de colisión**; el **switch** crea **un dominio de colisión por puerto**, pero mantiene un solo dominio de difusión (salvo que se usen VLAN), y el **router** **separa dominios de difusión**.

## Móviles e inalámbricas
El organismo de la **ONU** especializado en telecomunicaciones es la **UIT** (en inglés, **ITU**, *International Telecommunication Union*): regula las telecomunicaciones internacionales entre administraciones y operadores, y su sector de normalización (UIT-T) publica las recomendaciones de la serie H, G, X…

**Generaciones de telefonía móvil**: **2G** (GSM, voz y SMS digitales), **3G** (UMTS, datos móviles), **4G** (LTE, banda ancha móvil) y **5G** (más velocidad, menos latencia y muchos más dispositivos conectados).
**Redes inalámbricas por alcance**: **WPAN** (personal, de unos metros: **Bluetooth**, Zigbee, de la familia IEEE 802.15), **WLAN** (local: la **wifi**, IEEE 802.11), **WMAN** (metropolitana: **WiMAX**, IEEE 802.16) y **WWAN** (de área amplia: las **redes móviles** 4G y 5G).

**Wi-Fi** (IEEE 802.11). La Wi-Fi Alliance les puso nombres comerciales a sus versiones: **Wi-Fi 4 = 802.11n**, **Wi-Fi 5 = 802.11ac**, **Wi-Fi 6 = 802.11ax** (en la banda de 6 GHz se llama **Wi-Fi 6E**) y **Wi-Fi 7 = 802.11be**. Para acceder al medio usa **CSMA/CA** (*collision avoidance*): una estación de radio no puede escuchar mientras transmite, así que en lugar de **detectar** las colisiones **las evita**, con esperas aleatorias y confirmaciones (y, opcionalmente, el intercambio RTS/CTS). El **CSMA/CD** (*collision detection*) era el de la Ethernet antigua semidúplex.

**LPWAN** (*Low Power Wide Area Network*, redes de área amplia y bajo consumo): pensadas para el **IoT** (internet de las cosas: sensores, contadores), que envían pocos datos, a gran distancia y con baterías que duran años. Ejemplos: **LoRaWAN**, **Sigfox** y **NB-IoT**. En cambio, **Bluetooth LE** (*Low Energy*) es de **corto** alcance: tiene **40 canales**, **3** de ellos **de anuncio primario** (los que usan los dispositivos para darse a conocer). El **Extended Advertising** de Bluetooth 5.0 usa **los 40**: empieza el anuncio en los 3 primarios y lo continúa en los **37 secundarios**, que antes solo servían para datos.

**VoIP** (voz sobre IP): las llamadas telefónicas por redes de datos. Se establecen con **SIP**, que usa por defecto el puerto **5060**, **tanto en TCP como en UDP** (y el **5061** con TLS), y la voz viaja por **RTP**.
**SIP y el NAT**: SIP escribe **direcciones IP y puertos dentro de sus propios mensajes** (en la descripción de la sesión, SDP), para decir a dónde debe enviarse el audio. El **NAT** de la salida a internet cambia las direcciones de las **cabeceras** de los paquetes, pero **no las que van dentro del mensaje**, así que el otro extremo intenta enviar el audio a una dirección privada que no alcanza. Por eso las llamadas **con usuarios externos** se cortan, se congelan o se oyen en un solo sentido, mientras que **entre usuarios internos**, sin NAT por medio, funcionan bien. Se resuelve con técnicas como **STUN**, **TURN** o **ICE**, con un **SBC** (*Session Border Controller*) en la frontera o con un ALG de SIP en el router.

La alternativa clásica a SIP es la familia **H.323** de la UIT, que reúne varios protocolos: **H.225.0** para la **señalización de las llamadas** y el registro, y **H.245** como **protocolo de control para la comunicación multimedia** (negocia las capacidades de cada extremo, como los códecs, y abre los canales lógicos por los que irán el audio y el vídeo). El **NAT** (la traducción de direcciones privadas a públicas que hace el router) **da problemas** porque **SIP lleva las direcciones IP dentro del propio mensaje**: el router cambia la dirección de la cabecera, pero no la del contenido, y el otro extremo intenta enviar la voz a una dirección privada a la que no puede llegar.`,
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
    lessons: ['f-redes', 'rd-subnet-basico', 'rd-subnet-dividir', 'rd-protocolos', 'rd-puertos-ipv6', 'rd-acceso-seguro'],
    body: `## OSI: 7 capas (ISO/IEC 7498-1:1994)
El **modelo OSI** es un modelo de referencia que divide la comunicación en red en **siete capas**, cada una con una función y que solo habla con la de encima y la de debajo. Al enviar, cada capa añade su propia cabecera a lo que recibe de la superior (**encapsulación**); al recibir, cada capa quita la suya.

1. **Física**: transmite **bits** por el medio: cables, conectores, señales eléctricas o de luz.
2. **Enlace**: organiza los bits en **tramas** y las entrega dentro de la misma red local, usando las **direcciones MAC** (el identificador físico de cada tarjeta de red). Se divide en dos subcapas: **LLC** (control del enlace lógico) y **MAC** (control de acceso al medio).
3. **Red**: lleva los **paquetes** de una red a otra; es la capa de **IP** y del **encaminamiento** (elegir la ruta).
4. **Transporte**: comunica los programas **de extremo a extremo** con **TCP** y **UDP**, usando **puertos** para saber a qué aplicación va cada dato.
5. **Sesión**: gestiona el **diálogo** entre aplicaciones y su **sincronización** (abrir, mantener y cerrar la sesión).
6. **Presentación**: se ocupa de la **sintaxis** de los datos (formatos y codificaciones), del **cifrado** y de la **compresión**.
7. **Aplicación**: los servicios que usa el usuario: **HTTP**, **DNS**, **SMTP**…

Cada capa **N** da servicio a la de encima (**N+1**) mediante **primitivas**, los mensajes entre capas. Hay cuatro: **Request** (petición), **Indication** (aviso al otro extremo), **Response** (respuesta) y **Confirm** (confirmación). Un **servicio confirmado** usa **las cuatro**; uno **no confirmado**, solo Request e Indication.

## TCP/IP: 4 capas
El modelo **TCP/IP** es el que usa realmente internet. Es más simple y agrupa las capas de OSI en cuatro:
- **Acceso a red**: equivale a las capas física y de enlace.
- **Internet**: el protocolo **IP** (direccionamiento y encaminamiento), **ICMP** (mensajes de control y error; es el que usa \`ping\`) y **ARP** (obtiene la **dirección física**, la MAC, a partir de la **dirección lógica**, la IP, en la red local). **RARP** hacía lo contrario: obtener la IP a partir de la MAC.
- **Transporte**: **TCP** y **UDP**.
- **Aplicación**: equivale a las capas de sesión, presentación y aplicación.

!figura osi-tcpip

**TCP frente a UDP**:
- **TCP** es **orientado a conexión**: antes de enviar datos, los dos extremos establecen la conexión con un ***handshake* de 3 pasos**: **SYN** (quiero conectar), **SYN-ACK** (de acuerdo) y **ACK** (confirmado). Es **fiable** y **orientado a flujo de bytes**: confirma la llegada de cada dato, retransmite lo que se pierde y lo entrega en orden. Se usa para la web, el correo o la transferencia de ficheros. La conexión se cierra con segmentos **FIN**.
- **UDP** es **sin conexión** y **no fiable**: envía los datos sin confirmar nada, ni verifica la entrega ni obliga a la capa de red a hacerlo. Es **rápido** y ligero, y se usa donde importa más la velocidad que perder algún paquete: DNS, voz y vídeo en tiempo real. Se nota en la cabecera: la de **UDP** ocupa solo **8 bytes** (puerto de origen, puerto de destino, longitud y suma de comprobación); la de **TCP**, **20 bytes** como mínimo (hasta 60 con opciones), por todo lo que necesita para ser fiable.

**Protocolos de usuario y de soporte**:
- **De usuario**: los usa directamente la persona: **FTP**, **SMTP**, **Telnet**, **HTTP**.
- **De soporte**: dan servicio por debajo, sin que el usuario los vea: **DNS**, **SNMP**.

## Direccionamiento IPv4
Una dirección **IPv4** tiene **32 bits**, escritos como cuatro números de 0 a 255 separados por puntos (192.168.1.10). Una parte identifica la **red** y el resto, el **equipo** (*host*) dentro de ella; la **máscara** (o el prefijo, como /24) indica dónde está la frontera.

**Clases** (el sistema original, que se sigue preguntando), según el primer número:
- **Clase A**: de **1 a 126**, máscara **/8** (redes enormes).
- **Clase B**: de **128 a 191**, máscara **/16**.
- **Clase C**: de **192 a 223**, máscara **/24**, con **hasta 254 hosts**.

El 127 no está en ninguna porque se reserva para el **bucle local** (*loopback*: 127.0.0.1 es el propio equipo). Por encima de la C están la **clase D**, de **224 a 239**, reservada al **multicast** (224.0.0.0/4), y la **E** (240-255), experimental.

**Direcciones privadas** (RFC 1918): se usan dentro de las organizaciones y **no se enrutan en internet**; para salir, el router las traduce a una pública (NAT). Son **10.0.0.0/8**, **172.16.0.0/12** y **192.168.0.0/16**.

**NAT y PAT**: el **NAT estático** asigna a un equipo interno **una IP pública fija**. El **PAT** (*Port Address Translation*, también llamado **NAT con sobrecarga** o NAPT) hace que **toda una red privada salga a internet con una sola IP pública**: el router anota qué **puerto** usa cada conexión para devolver las respuestas al equipo correcto. Es lo que hace el router de casa.

**APIPA**: si un equipo no consigue dirección por DHCP, se asigna él mismo una de **enlace local**, del rango **169.254.0.0/16** (en concreto, entre 169.254.1.0 y 169.254.254.255). Sirve para hablar con los vecinos del mismo segmento, pero no se enruta. Ver una 169.254.x.x en un equipo suele significar que **no le ha llegado el DHCP**.

**DHCP** reparte las direcciones en cuatro mensajes, el proceso **DORA**: el cliente busca servidores con un **DISCOVER** (por difusión), un servidor le **ofrece** una dirección (**OFFER**), el cliente la **pide** (**REQUEST**) y el servidor la **confirma** (**ACK**). Como el DISCOVER es una difusión, si el servidor está en otra red hace falta un **relay** (\`ip helper-address\`).

Como las IPv4 públicas escasean, muchos operadores aplican **CG-NAT** (*Carrier-Grade NAT*): un NAT a gran escala en su propia red, que hace que **muchos clientes salgan a internet compartiendo la misma dirección IPv4 pública**.

**Hosts por red** = 2^(bits de host) − 2. Se restan dos porque la primera dirección identifica **la red** y la última es la de **difusión** (*broadcast*, para enviar a todos). Por ejemplo, un **/20** deja 32 − 20 = 12 bits de host: 2¹² − 2 = **4094** hosts.

**Subredes**: para dividir una red se toman **bits prestados** de la parte de host. Con **n bits prestados** se obtienen **2ⁿ subredes**. Para **600 subredes** hacen falta **10 bits**, porque 2⁹ = 512 se queda corto y 2¹⁰ = 1024 ya basta: partiendo de 10.0.0.0/8, la máscara mínima es 8 + 10 = **/18**.

**¿Están dos direcciones en la misma red?** Se mira el tamaño de los bloques que deja la máscara. Con **255.255.255.192** (/26) el último octeto avanza de **64 en 64**: las redes son .0, .64, .128 y .192. Así, 192.168.123.**71** está en la red .64-.127 y 192.168.123.**133** en la .128-.191: **redes distintas**.

**Calcular el broadcast**: un **/27** deja 5 bits de host, bloques de **32** direcciones. La red 192.168.10.64/27 va de **.64** a **.95**: .64 es la red, **.95 el broadcast** y los hosts van del .65 al .94. La siguiente red empieza en .96.

**Protocolos de encaminamiento**: los routers se intercambian información para calcular las rutas. Los de **vector de distancia** (**RIP** e **IGRP**, de Cisco) envían a sus vecinos su tabla con la distancia a cada red; los de **estado de enlace** (**OSPF** e **IS-IS**) conocen el mapa completo de la red y calculan el camino más corto con el algoritmo de Dijkstra. **OLSR** es para redes inalámbricas *ad hoc*.

**Herramientas**: \`ip route get IP\` (por qué ruta y qué interfaz saldría el tráfico hacia esa IP), \`ping\` y \`traceroute\`, que se apoyan en **ICMP**:
- \`ping\` envía mensajes **Echo Request** (tipo 8) y espera **Echo Reply** (tipo 0). Si no se puede llegar, un router avisa con **Destination Unreachable**.
- \`traceroute\` descubre los routers del camino enviando paquetes con un **TTL que va creciendo** (1, 2, 3…). Cada router **resta 1 al TTL** y, si llega a **0**, descarta el paquete y avisa con **ICMP Time Exceeded**: con TTL 1 responde el primer router, con TTL 2 el segundo, y así se dibuja el camino.

**Dividir una red en subredes iguales**: para partir 10.30.24.0/21 en **4 subredes** hacen falta **2 bits** más (2^2 = 4), así que cada una es un **/23**. Un /23 deja libres 9 bits (512 direcciones), que en el **tercer octeto** son **saltos de 2**: las subredes son 10.30.**24**.0, .**26**.0, .**28**.0 y .**30**.0, y la **tercera** es **10.30.28.0/23**. Del mismo modo, para 4 subredes a partir de un /24 se usa un **/26 = 255.255.255.192** (bloques de 64). Y al revés: para que cada subred tenga **al menos 100 hosts** hacen falta **7 bits de host** (2^7 - 2 = 126; con 6 bits solo hay 62), es decir, un **/25**.

**Rango de una red**: la primera dirección es la **de red**, la última la **de difusión**, y los hosts van entre medias. 10.20.30.0/26 va de .0 (red) a **.63** (difusión); la tercera /26, 10.20.30.**128**/26, va de .128 a .191, así que su **último host válido** (el que se suele dar a la puerta de enlace) es **.190**. 10.0.0.0/21 abarca 10.0.0.0 a 10.0.**7**.255, con los hosts de **10.0.0.1 a 10.0.7.254** (2.046 en total). Para pasar de máscara decimal a prefijo se cuentan los unos: 255.255.255.**128** son 8 + 8 + 8 + **1** = **/25**.

**Herramientas del equipo**:
- La **caché ARP** guarda las correspondencias **IP → MAC** ya resueltas. \`arp -a\` la muestra y **\`arp -d\`** **borra** sus entradas (en Linux moderno, \`ip neigh show\` e \`ip neigh flush\`).
- La **tabla de rutas** se consulta en **Windows** con **\`route print\`** (o \`netstat -r\`) y en **Linux** con \`ip route\` (\`ip route show\`).

## IPv6
**IPv6** se creó porque las direcciones IPv4 se estaban agotando. Sus direcciones tienen **128 bits**, escritas en **hexadecimal** en ocho grupos separados por dos puntos. Para abreviar se pueden quitar los ceros a la izquierda de cada grupo y sustituir **una sola vez** una serie de grupos a cero por \`::\`; así, \`2001:0db8:0000:0000:0000:0000:0000:0001\` se escribe \`2001:db8::1\`.

**No existe el broadcast**. En su lugar hay:
- **Multicast**: envío a **un grupo** de equipos que se han apuntado a él.
- **Anycast**: envío al **equipo más cercano** de un grupo que comparte la misma dirección.

**Prefijos IPv6** que se preguntan: **FF00::/8**, **multicast**; **FE80::/10**, **enlace local** (solo válidas dentro de la red local); **FC00::/7**, **locales únicas** (el equivalente de las privadas); y **::1/128**, el **loopback** (el equivalente de 127.0.0.1). La dirección **::** (todo ceros) es la **sin especificar**, y **ff02::1** es el grupo multicast de **todos los nodos** del enlace. No confundir con 224.0.0.0/4, que es el multicast de IPv4.

El campo **Hop Limit** (el antiguo **TTL** de IPv4) es el **número máximo de saltos** (routers) que puede atravesar el paquete antes de descartarse, para que un paquete no dé vueltas eternamente si hay un bucle (RFC 8200).

## Puertos que caen
Un **puerto** es un número (de 0 a 65535) que identifica a qué **servicio** de un equipo va dirigida una comunicación: la IP lleva el paquete al equipo y el puerto, a la aplicación correcta. Los rangos que fija la IANA son **0-1023**, los **bien conocidos** o del sistema, para los servicios estándar; **1024-49151**, los **registrados**, y **49152-65535**, los **dinámicos** o privados, que el sistema asigna al cliente para cada conexión. Los servicios estándar usan puertos fijos:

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
| **RDP** | **3389** |

**SCP** (copia segura de ficheros) y **SFTP** funcionan **sobre SSH**, así que usan su mismo puerto, el **22**: para administrar por SSH y copiar con SCP basta con abrir el 22 (el 21 es el de control de FTP).`,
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

**Cómo está organizada**: internet es una **red de redes**. Está formada por **sistemas autónomos** (**AS**): redes bajo una misma administración, como la de un operador o una gran organización, cada una con su propia política de rutas. Los AS se conectan entre sí y se intercambian las rutas con el protocolo **BGP-4**, el protocolo de encaminamiento **entre sistemas autónomos**: es el que mantiene unida internet. **OSPF**, **RIP** o **EIGRP** son, en cambio, protocolos **interiores**, para encaminar dentro de una misma organización. Además hay **puntos neutros** (**IXP**, *Internet Exchange Points*), lugares donde muchos operadores se conectan directamente para intercambiar tráfico sin intermediarios; en España, **Espanix**.

**Organismos**:
- **IETF** (*Internet Engineering Task Force*): **crea los estándares técnicos** de internet, que se publican como **RFC** (*Request for Comments*).
- **ICANN/IANA**: coordinan los **nombres de dominio**, el reparto de **direcciones IP** y la **raíz del DNS**.
- **W3C** (*World Wide Web Consortium*): los **estándares web** (HTML, CSS, accesibilidad).
- **IGF** (*Internet Governance Forum*): el **foro de gobernanza** de internet, auspiciado por la ONU, donde gobiernos, empresas y sociedad civil debaten sus políticas.

**Evolución de la web**: la **Web 1.0** eran páginas **estáticas** que el usuario solo podía leer; la **Web 2.0** (el término se popularizó en 2004) es la web **participativa**, en la que los usuarios **crean el contenido** (redes sociales, blogs, wikis); y la **Web 3.0** es la **web semántica**, con datos descritos de forma que las máquinas puedan entender su significado y enlazarlos (el término se usa también para la web descentralizada).

**Intranet y extranet**: una **intranet** es una red **privada** de la organización que usa las mismas tecnologías que internet (web, correo) pero **solo para sus empleados**; una **extranet** es la parte de esa intranet que se **abre de forma controlada a colaboradores externos** (proveedores, otras administraciones, clientes), normalmente con usuario y contraseña o mediante una VPN.

## Servicios
**DNS** (*Domain Name System*): traduce los **nombres** (www.ejemplo.es) a **direcciones IP**, como una agenda de internet. La información se guarda en **registros** de distintos tipos:
- **A**: la dirección **IPv4** de un nombre. **AAAA**: la dirección **IPv6**.
- **MX**: el **servidor de correo** del dominio.
- **CNAME**: un **alias** (un nombre que apunta a otro nombre).
- **NS**: los **servidores DNS autorizados** para el dominio.
- **TXT**: **texto** libre, que se usa por ejemplo para publicar SPF o verificar la propiedad de un dominio.
- **PTR**: la resolución **inversa**, de IP a nombre, en las zonas especiales \`in-addr.arpa\` (IPv4) e \`ip6.arpa\` (IPv6).
- **SOA** (*Start of Authority*): las **características básicas del dominio y de su zona**: el servidor DNS primario, el correo del responsable, el **número de serie** de la zona (que se incrementa con cada cambio) y los tiempos de refresco entre servidores.

DNS usa el **puerto 53** por **UDP** para las consultas normales, pero también por **TCP** cuando la respuesta no cabe en UDP y para las **transferencias de zona** entre servidores; todo servidor DNS debe admitir los dos.
**Cómo se resuelve un nombre**: el equipo pregunta a su **resolvedor** (el servidor DNS que tiene configurado) y le pide una respuesta completa: es una **consulta recursiva**, en la que el servidor hace todo el trabajo. El resolvedor, a su vez, hace **consultas iterativas**: pregunta a un **servidor raíz**, que le remite al del dominio de primer nivel (.es), que le remite al **autoritativo** del dominio, que da la respuesta. Después la guarda en su **caché** el tiempo que indique el **TTL** del registro.

**Tipos de servidores DNS**: el **primario** (o maestro) tiene la **copia original** de la zona, la que se edita; el **secundario** (o esclavo) tiene una **copia** que obtiene del primario mediante **transferencias de zona** (por TCP), por si este cae; y el **de caché** (o reenviador) no es autoritativo de ninguna zona: solo resuelve consultas y guarda las respuestas.

**Seguridad del DNS**: **DNSSEC** **firma** los registros, de modo que se puede comprobar que las respuestas son **auténticas y no se han alterado** (protege, por ejemplo, frente al envenenamiento de caché). Pero **no cifra**: para que nadie vea las consultas existen **DNS sobre TLS** (DoT) y **DNS sobre HTTPS** (DoH).

**FTP** (*File Transfer Protocol*): transferencia de ficheros. Usa **dos canales**: uno de **control** (puerto 21), por el que van las órdenes, y otro de **datos**, por el que viajan los ficheros.
- El modo **ASCII** sirve para **texto plano** (adapta los saltos de línea entre sistemas) y el **binario**, para **todo lo demás** (imágenes, ejecutables, comprimidos), que se copian byte a byte.
- En modo **activo**, es el **servidor** quien abre la conexión de datos hacia el cliente; en modo **pasivo** (orden PASV), es el **cliente** quien abre también la de datos, hacia el puerto que le indica el servidor, lo que funciona mejor con cortafuegos y NAT. En los dos hay canal de control y canal de datos.

**FTPS y SFTP**, que se confunden mucho:
- **FTPS** es **FTP sobre TLS**: el mismo FTP, con **dos canales**, pero cifrado. Se autentica por **usuario y contraseña** o por **certificado**.
- **SFTP** **no es FTP**: es un protocolo distinto que funciona **sobre SSH**, por el **puerto 22** y con **un único canal**.

**Protocolos de usuario y de soporte**: entre los protocolos de aplicación de TCP/IP, los **de usuario** son los que usa directamente la persona para un servicio (**FTP**, **HTTP**, SMTP, Telnet), y los **de soporte** son los que trabajan por debajo para que los demás funcionen (**DNS**, DHCP, SNMP). Es la división que hace el RFC 1122 (requisitos de los equipos de internet), que deja los requisitos de cada uno de estos protocolos a su compañero, el RFC 1123. **Telnet** (puerto **23**) da una sesión remota de línea de órdenes, pero **sin cifrar nada**, ni siquiera la contraseña; por eso lo sustituyó **SSH**.

**Proxy-caché**: un **proxy** es un intermediario por el que pasan las peticiones web de los usuarios hacia internet. Si además es **caché**, guarda las páginas y ficheros pedidos y los sirve él mismo a los siguientes que los pidan, lo que ahorra ancho de banda y acelera el acceso; también permite filtrar y registrar la navegación. El más conocido es **Squid** (software libre, para HTTP, HTTPS y FTP, puerto **3128** por defecto). InfluxDB es una base de datos de series temporales, y Grafana y Checkmk son de monitorización.

Además, internet ofrece el **correo** (entre servidores, por el puerto **25**; el cliente entrega al servidor el correo que quiere enviar por el **587**, el de ***submission***, autenticándose), **DHCP** (que asigna automáticamente la configuración IP a los equipos) y los **servicios web**.

## HTTP
**HTTP** es el protocolo de la web: el cliente (el navegador) envía una **petición** y el servidor devuelve una **respuesta**.

**Métodos**, que indican qué se quiere hacer con el recurso:
- **GET**: obtener. **POST**: enviar datos o crear. **PUT**: reemplazar. **DELETE**: borrar.
- **PATCH**: modificar **parcialmente**. **HEAD**: como GET, pero solo devuelve las **cabeceras**, sin el contenido. **OPTIONS**: pregunta **qué métodos** admite el servidor para ese recurso.

HTTP es **sin estado**: cada petición es independiente y el servidor no recuerda las anteriores. Para mantener una sesión (saber que eres el mismo usuario que inició sesión antes) se usan **cookies** o **tokens** que el cliente envía en cada petición.

El servidor crea una cookie con la cabecera \`Set-Cookie\`, a la que se añaden **atributos** de seguridad:
- **HttpOnly**: **impide que los scripts** del navegador (JavaScript, con \`document.cookie\`) **lean la cookie**. Así, aunque un atacante consiga inyectar código (**XSS**), no puede robar la cookie de sesión.
- **Secure**: la cookie solo se envía por **HTTPS**.
- **Domain** y **Path**: a qué dominio y rutas se envía. Sin **Expires** ni Max-Age, es una cookie **de sesión**, que se borra al cerrar el navegador.
- **SameSite**: el navegador **solo envía la cookie en peticiones del mismo sitio** que la creó (con \`Strict\`, nunca desde otra web; con \`Lax\`, solo al seguir un enlace normal; con \`None\`, siempre, y entonces exige Secure). Es la defensa principal de las cookies contra el **CSRF**, el ataque que aprovecha que el navegador manda la cookie de sesión aunque la petición la provoque otra web.

**Familias de códigos de respuesta**:
- **1xx**: informativos.
- **2xx**: **éxito** (200 OK).
- **3xx**: **redirección** (el recurso está en otro sitio).
- **4xx**: errores **del cliente**: **401** sin autenticar (no se sabe quién eres), **403** prohibido (se sabe quién eres, pero no tienes permiso), **404** no encontrado.
- **429 Too Many Requests**: el cliente ha superado el **límite de peticiones** permitido en un periodo (*rate limiting*, una defensa contra los abusos y la denegación de servicio); puede llevar la cabecera \`Retry-After\` con el tiempo que debe esperar. No confundir con **503 Service Unavailable** (el servidor está saturado o en mantenimiento), **502 Bad Gateway** ni **425 Too Early**.
- **5xx**: errores **del servidor**: **500** error interno, **501** no implementado, **502** *Bad Gateway* (un servidor intermedio recibió una respuesta no válida) y **503** *Service Unavailable*, el **servicio no está disponible** (por sobrecarga o mantenimiento).

**Versiones**: **HTTP/2** usa **tramas binarias**, **multiplexa** las peticiones (envía varias a la vez por **una sola conexión TCP**, en lugar de una tras otra) y comprime las cabeceras. **HTTP/3** funciona sobre **QUIC**, un protocolo de transporte basado en **UDP** que integra el cifrado de TLS 1.3, establece la conexión más rápido y aguanta mejor las pérdidas: un paquete perdido no frena al resto de peticiones, como pasaba en TCP.

## SSL/TLS y HTTPS
**TLS** (*Transport Layer Security*) es el protocolo que **protege las comunicaciones**: **cifra** los datos, garantiza su **integridad** y **autentica al servidor** mediante su **certificado**. **SSL** es su predecesor y está **obsoleto**, aunque todavía se habla de «SSL» por costumbre.

**Versiones de TLS**: la **1.0** y la **1.1** están **obsoletas**; el **CCN** fija **TLS 1.2 como mínimo** y **recomienda TLS 1.3**, que es la **última versión estable** (**RFC 8446**, de 2018). TLS 1.4 no existe.

Para establecer la conexión, el navegador necesita la **clave pública** que va en el **certificado** del sitio web (firmado por una autoridad de certificación): con ella **verifica la identidad** del servidor y acuerda la clave de sesión. La **clave privada** nunca sale del servidor.
**El saludo (*handshake*) de TLS 1.3**: el cliente abre con un mensaje **ClientHello**, en el que propone las versiones y los algoritmos de cifrado que admite y envía su parte del intercambio de claves. Si el servidor **acepta** esos parámetros, responde con **ServerHello** (con los algoritmos elegidos y su parte de la clave) y, ya cifrados, sus extensiones, su **certificado**, la prueba de que tiene la clave privada (CertificateVerify) y un mensaje **Finished**; el cliente comprueba el certificado y cierra con su propio Finished. Todo ocurre en **un solo viaje de ida y vuelta**. Si el servidor no acepta la propuesta, responde con un HelloRetryRequest o con una **alerta** que termina la conexión.

Los certificados siguen el estándar **X.509**, y sus **extensiones** se preguntan:
- **Subject Alternative Name** (**SAN**): lista **todos los nombres de dominio** para los que vale el certificado (por ejemplo, becas.example y www.becas.example). Es lo que permite que un certificado sirva para **varios dominios**, y donde los navegadores comprueban el nombre.
- **Key Usage**: para qué puede usarse la clave (firmar, cifrar…).
- **Basic Constraints**: si el certificado es de una **autoridad de certificación**.
- **CRL Distribution Points**: dónde consultar la lista de certificados **revocados**.

**TLS 1.3**: el *handshake* (la negociación inicial en la que cliente y servidor acuerdan los algoritmos y las claves) se completa en **1-RTT**, es decir, en **un solo viaje de ida y vuelta** entre cliente y servidor (**0-RTT** al **reanudar** una conexión anterior), así que la conexión es más rápida. Además **elimina los algoritmos débiles** que admitían las versiones anteriores.

**HTTPS** = **HTTP sobre TLS**, por el **puerto 443**. Se recomienda dejar el puerto **80** (HTTP sin cifrar) solo para **redirigir automáticamente a HTTPS**, junto con **HSTS**: la cabecera \`Strict-Transport-Security\`, que indica al navegador que, durante los segundos que fija **max-age**, se conecte **siempre por HTTPS** a ese sitio: convierte cualquier intento por HTTP **antes de enviarlo**, lo que evita los ataques que fuerzan conexiones sin cifrar.`,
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
    lessons: ['sg-firewall', 'win-firewall', 'lx-red', 'rd-ios-svi', 'sg-selinux', 'rd-acceso-seguro'],
    body: `## Seguridad perimetral
La **seguridad perimetral** protege la frontera entre la red de la organización e internet (u otras redes no confiables), controlando qué tráfico entra y sale.

**Cortafuegos** (*firewall*): el equipo que **filtra el tráfico** según unas reglas. Han ido evolucionando:
- **De filtrado de paquetes**: miran cada paquete por separado (IP de origen y destino, puerto, protocolo) y lo dejan pasar o no.
- **Con estado** (*stateful*): **recuerdan las conexiones** abiertas en una **tabla de estado**, de modo que dejan pasar automáticamente las respuestas a lo que se pidió desde dentro. Basta una regla para la salida; un filtro **sin estado** necesita reglas para cada sentido.
- **De aplicación** (proxy): **entienden el protocolo** de la aplicación (HTTP, por ejemplo) y pueden filtrar por su contenido.
- **NGFW** (*Next Generation Firewall*, de nueva generación): añaden la identificación de aplicaciones y usuarios, la prevención de intrusiones y otras funciones.

Los **WAF** (*Web Application Firewall*) son cortafuegos especializados en **proteger aplicaciones web**: analizan las peticiones HTTP y bloquean ataques como la inyección SQL o el XSS.

**DMZ** (zona desmilitarizada): una **zona aislada** con cortafuegos, entre internet y la red interna, donde van los **servidores expuestos a internet** (web, correo). Si un atacante logra entrar en uno de ellos, la intrusión **no alcanza directamente la red interna**.
Un **host bastión** es un equipo **especialmente reforzado** (*bastionado*: sin servicios innecesarios, con todos los parches) que queda **expuesto** y hace de punto de entrada controlado desde el exterior. La idea general es la **defensa en profundidad** o **seguridad por capas**: varias barreras sucesivas (perímetro, red interna, servidores, aplicaciones, datos), de modo que si una falla, la siguiente sigue protegiendo.

**El puerto 80 en un servidor HTTPS**: el CCN recomienda **mantener el puerto TCP/80 abierto solo para redirigir automáticamente** de HTTP a HTTPS (y reforzarlo con HSTS), para que quien escriba la dirección sin «https» llegue igualmente al sitio seguro. No hace falta mover HTTPS a otro puerto ni servir una página distinta en el 80.

**Detección y respuesta**:
- **IDS** (*Intrusion Detection System*): **detecta** actividad sospechosa y **alerta**, pero no la bloquea.
- **IPS** (*Intrusion Prevention System*): se sitúa **en línea** con el tráfico, así que **detecta y bloquea**. Herramientas como **Snort** o **Suricata** pueden funcionar de las dos formas.
- Según **dónde y cómo** vigilan, el NIST distingue cuatro tipos de IDS/IPS: **de red** (NIDS/NIPS, analizan el tráfico de un segmento), **de host** (**HIPS**, instalados **en un equipo** concreto), **inalámbricos** (**WIPS**, vigilan la wifi) y **NBA** (*Network Behavior Analysis*), que estudian el **comportamiento** del tráfico (volúmenes, flujos inusuales) para detectar **anomalías** como un **DoS** o un malware que se propaga.
- **SIEM** (*Security Information and Event Management*): **recoge los registros** de muchos equipos (cortafuegos, servidores, puestos) y los **correlaciona**, para descubrir ataques que no se ven mirando cada fuente por separado.
- **Honeypot** (tarro de miel): un **señuelo**, un sistema falso y deliberadamente vulnerable, para **atraer y estudiar** a los atacantes.
- **EMMA**, del CCN-CERT: la herramienta que da **visibilidad y control sobre la red** (qué dispositivos hay conectados y si deben estarlo).
- **SAT-INET**, el sistema de **alerta temprana** del CCN-CERT para las redes de las Administraciones conectadas a internet: una **sonda** instalada en el organismo analiza el tráfico y envía los eventos al sistema central del CCN-CERT. Es **la sonda la que inicia el túnel cifrado** hacia el sistema central, nunca al revés (su equivalente para la Red SARA es SAT-SARA).

**Ataque de inundación SYN** (*SYN flood*): el atacante envía muchos **SYN** sin completar nunca el *handshake* de TCP, y el servidor **agota su cola de conexiones a medio abrir**: es una **denegación de servicio**. Se mitiga con las **SYN cookies**, que permiten al servidor no reservar recursos hasta que la conexión se completa.

**UTM** (*Unified Threat Management*): **un único equipo** que reúne **cortafuegos, IPS, antivirus, VPN**… Es la opción habitual en organizaciones pequeñas.

## Linux
**firewalld** es el cortafuegos de las distribuciones de la familia Red Hat. Organiza las reglas en **zonas** (*public*, *internal*…), cada una con su nivel de confianza.
- \`firewall-cmd --zone=public --list-services\` **lista los servicios permitidos** en la zona pública.
- Las reglas normales solo duran hasta el próximo reinicio; con \`--permanent\` se guardan de forma **persistente**.
- Las ***rich rules*** permiten reglas más detalladas, con la forma \`rule family="ipv4" source address="RED" port port="3306" protocol="tcp" accept\` (en este ejemplo, **permitir el acceso a MySQL**, puerto 3306, **solo desde una red** concreta).

**Contra la suplantación de IP**: \`net.ipv4.conf.all.rp_filter=1\` activa el **filtrado de ruta inversa**: el kernel descarta los paquetes que llegan por una interfaz por la que nunca se respondería a su dirección de origen, lo que delata un origen falseado.

**En Windows**, el cortafuegos se configura desde la línea de órdenes con \`netsh advfirewall firewall add rule name=… dir=in action=allow protocol=TCP localport=8443\` (una regla de **entrada** que **permite** el puerto TCP 8443).
El Firewall de Windows tiene **tres perfiles** (**dominio**, **privado** y **público**), según la red a la que está conectado el equipo, y \`netsh advfirewall\` los maneja todos:
- **\`netsh advfirewall show currentprofile\`** muestra la configuración y el **estado del perfil activo** (\`show allprofiles\`, de todos).
- **\`netsh advfirewall set currentprofile state on\`** **activa** el cortafuegos en el perfil actual, y \`set allprofiles state on\` en **todos** (\`off\` lo desactiva). El valor es \`state on\`: ni «enable», ni «online», ni \`on\` sin la palabra state.
- Para crear una regla se usa siempre **\`add rule\`** con **\`action=allow\`** (o \`block\`): \`netsh advfirewall firewall add rule name="Inventariado" dir=in action=allow protocol=TCP localport=4433\`. «create rule», «new rule» o «action=permit» no existen.

**SELinux** (*Security-Enhanced Linux*), activo por defecto en RHEL, añade un control de acceso **obligatorio**: cada proceso y cada fichero tienen una **etiqueta** (un **contexto**), y una política decide qué contextos pueden acceder a cuáles, por encima de los permisos normales. Funciona en modo **enforcing** (bloquea y registra), **permissive** (solo registra) o **disabled** (\`getenforce\` dice cuál). Cuando nginx no puede leer \`/var/www/html\` con un «permission denied» aunque los permisos sean correctos, suele ser SELinux:
- **\`sealert\`** (paquete setroubleshoot-server) **analiza las denegaciones** registradas (los mensajes AVC de \`/var/log/audit/audit.log\`), **explica la causa** y propone la solución.
- \`restorecon\` **restaura el contexto** correcto de los ficheros (es una solución, no un análisis); \`semanage\` define contextos y puertos; y \`getsebool\`/\`setsebool\` consultan y cambian los **booleanos**, interruptores de la política como \`httpd_can_network_connect\`.

## Acceso remoto y VPN
Una **VPN** (red privada virtual) crea un **túnel cifrado sobre una red pública** como internet, de modo que los equipos se comunican como si estuvieran en la misma red privada. Hay dos usos:
- **De sitio a sitio**: une dos sedes de la organización.
- **De acceso remoto**: conecta a un usuario (por ejemplo, desde casa) con la red de la organización.

**Tecnologías**:
- **IPsec**: un conjunto de protocolos de la capa de red. **AH** autentica y garantiza la integridad de los paquetes, pero **no cifra**; **ESP** **cifra** y garantiza la integridad; **IKE** negocia las claves y las asociaciones de seguridad entre los extremos. Tiene **dos modos**: en **modo túnel** se encapsula y protege **el paquete IP completo** dentro de un paquete IP nuevo (es el de las VPN entre sedes), y en **modo transporte** solo se protege la **carga útil** (típico entre dos equipos).
- **SSL/TLS**, como **OpenVPN**.
- **WireGuard**: moderna, sencilla y muy rápida. Según el CCN-CERT, es un **túnel seguro que opera en la capa de red** y que en Linux se implementa como una **interfaz de red virtual dentro del kernel**.
- **VPN de nivel de enlace** (capa 2): **PPTP** (que cifra con **MPPE**, hoy inseguro), **L2F** y **L2TP**, que no cifra por sí mismo y por eso se combina con IPsec (**L2TP/IPsec**). «P2TP» o «KSEC 1.1» no existen: son las opciones inventadas de dos preguntas.
- Sus RFC, por si se preguntan: **PPTP** es el **RFC 2637**, **L2TP** el **RFC 2661** y **PPP**, el protocolo punto a punto sobre el que se apoyan los dos, el **RFC 1661**.

No confundir con otras siglas que salen en las mismas preguntas: **MACsec** (**IEEE 802.1AE**, *MAC Security*) **cifra y protege la integridad** de las tramas en la **capa de enlace** de las redes locales Ethernet, entre equipos vecinos; **IKEv2** es el protocolo que negocia las claves de IPsec, y **EAPoL** transporta la autenticación 802.1X dentro de la red local.

**Split tunneling**: en una VPN de acceso remoto, enviar **por el túnel solo el tráfico dirigido a la red corporativa** y el resto directamente a internet. Ahorra ancho de banda, pero deja el equipo expuesto a internet sin pasar por los controles de la organización, y muchas políticas de seguridad lo prohíben.

Para reforzar el acceso remoto se añade un **segundo factor** a la contraseña, como un código enviado por **SMS** al móvil del trabajador o generado en una app: es la **autenticación de doble factor** (algo que **sabes** más algo que **tienes**; los factores se explican en el tema 5).

**Administración remota**: **SSH** (puerto **22**) para servidores y **RDP** (puerto **3389**, mejor **a través de una VPN** y nunca expuesto directamente a internet). **SFTP** usa el puerto 22 de SSH; **FTPS** usa TLS con dos canales.

**Zero Trust** (confianza cero): un modelo de seguridad que **no confía nunca por defecto** en nada, ni siquiera en lo que está dentro de la red, y **verifica siempre** la identidad, el dispositivo y el permiso en cada acceso. Sustituye a la idea clásica de «dentro del perímetro es seguro».

## Wifi
La seguridad de las redes inalámbricas ha pasado por varios estándares:
- **WEP** y **WPA**: **obsoletos**; se pueden romper con facilidad.
- **WPA2**: cifra con **AES-CCMP**. En su versión doméstica, una contraseña débil puede adivinarse probando palabras sin conexión.
- **WPA3-Personal**: sustituye la clave precompartida (**PSK**) de WPA2 por **SAE** (*Simultaneous Authentication of Equals*, también llamado *Dragonfly*), un intercambio de claves que resiste los ataques de diccionario sin conexión que permitía capturar el *handshake* de WPA2 y ofrece **secreto perfecto hacia adelante** (si se descubre la contraseña, no se pueden descifrar las sesiones grabadas antes). **TKIP** y WEP están obsoletos.
- **WPS** (*Wi-Fi Protected Setup*): un mecanismo para conectar dispositivos a la wifi sin teclear la contraseña. Admite cuatro métodos de configuración: **PIN**, **PBC** (*Push Button Configuration*, pulsar un botón en el router), **NFC** y **USB**. El método PIN es vulnerable y conviene desactivarlo.
- **WPA3-Enterprise**: para organizaciones. Cada usuario se autentica con **sus propias credenciales** mediante **802.1X con un servidor RADIUS** (en 802.1X participan el **suplicante**, que es el equipo; el **autenticador**, el switch o el punto de acceso, y el **servidor de autenticación**, normalmente RADIUS) y el protocolo **EAP** (por ejemplo, **EAP-TLS**, que usa certificados en el servidor y en el cliente).

Un **portal cautivo** es la **página web que gestiona el acceso de los usuarios a una red**, normalmente inalámbrica: la que aparece en la wifi de un hotel o un aeropuerto pidiendo aceptar las condiciones o identificarse antes de dejar navegar.

## Puesto del usuario
El puesto de trabajo es el punto más expuesto, porque es donde está el usuario. Las medidas básicas son:
- **Antivirus** y **EDR** (*Endpoint Detection and Response*): **monitoriza de forma continua** la actividad del equipo, detecta comportamientos sospechosos (no solo firmas de virus conocidos) y permite **responder**: aislar el equipo, matar procesos… En el CCN-CERT, **CLAUDIA** detecta amenazas complejas en el puesto de usuario y **microCLAUDIA** aplica vacunas contra el ransomware.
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

Una red **SOHO** (*Small Office, Home Office*) es la de una **pequeña oficina u oficina en casa**: unos pocos equipos con un único router que hace también de switch, punto de acceso wifi y cortafuegos.

## Ethernet (IEEE 802.3)
**Ethernet** es la tecnología de las redes locales cableadas, definida por el estándar **IEEE 802.3**. La información viaja en **tramas**.
- Cada tarjeta de red tiene una **dirección MAC** de **48 bits** (6 bytes), escrita en hexadecimal (00:1A:2B:3C:4D:5E). Los **24 primeros** son el **OUI**, que el IEEE asigna a cada **fabricante**, y el resto los asigna el fabricante a cada tarjeta. La MAC de **difusión** es **FF:FF:FF:FF:FF:FF** (todos los bits a 1), la que usan, por ejemplo, ARP y el DHCP DISCOVER; las que empiezan por **01:00:5E** son direcciones multicast de IPv4.
- **Cableado de cobre**: la **categoría 5e** llega a **1 Gbit/s**; la **6**, a 10 Gbit/s solo en tramos cortos (unos **55 m**), y la **6A**, a **10 Gbit/s a 100 m** (es la que necesita 10GBASE-T).
- **Fibra**: la **monomodo** tiene un núcleo de unas 9 µm por el que la luz va en **un único modo**, sin dispersión entre caminos, y alcanza **decenas de kilómetros**; la **multimodo** (núcleo de 50 o 62,5 µm) es más barata y se usa en **distancias cortas**. Ninguna sufre interferencias electromagnéticas.
- La trama estándar lleva una **carga útil** (los datos) de **hasta 1500 bytes**: es la **MTU** (*Maximum Transmission Unit*, unidad máxima de transmisión). Las **jumbo frames** llegan a unos **9000 bytes** y se usan en redes de almacenamiento y CPD, donde reducen el trabajo de los equipos al enviar menos tramas.
- **Método de acceso: CSMA/CD** (*Carrier Sense Multiple Access with Collision Detection*). En las redes antiguas, todos compartían el medio: cada equipo **escucha** antes de transmitir y, si dos transmiten a la vez y se produce una **colisión**, la **detectan**, paran y esperan un tiempo aleatorio para reintentar. **Hoy**, con **switches** y enlaces **dúplex**, cada equipo tiene su propio enlace con el switch y **ya no hay colisiones**.
- **El otro método de acceso: el paso de testigo** (*token passing*). En lugar de competir por el medio, los equipos se pasan por turnos una trama especial, el **testigo**, y **solo transmite quien lo tiene**. No hay colisiones y el tiempo de espera es **predecible** (es un método **determinista**, frente al de contienda de CSMA/CD). Lo usaban **Token Ring** (IEEE **802.5**, en anillo), **Token Bus** (802.4) y FDDI; Ethernet lo desplazó.
- **PoE** (*Power over Ethernet*): **alimentación eléctrica por el propio cable de red**, para que puntos de acceso wifi, cámaras o teléfonos IP no necesiten enchufe. Los estándares son **802.3af** (PoE, unos 15 W), **802.3at** (PoE+, unos 30 W) y el más reciente, **802.3bt** (PoE++, hasta unos 90 W). El PoE «**pasivo**» **no sigue ningún estándar**: envía corriente siempre, sin comprobar si el equipo la admite.
- **PoE++** es el **IEEE 802.3bt** y tiene **dos tipos**: el **Tipo 3** (hasta **60 W** en el switch) y el **Tipo 4** (hasta **90 W** en el switch, unos **71 W** en el equipo). Así se pueden alimentar equipos de unos 70 W, como una sonda, y además el puerto se puede **encender y apagar en remoto** desde el switch. Las cifras de los demás: **802.3af** (PoE) da 15,4 W en el switch (unos 13 W en el equipo) y **802.3at** (PoE+), 30 W (**25,5 W** en el equipo).
- El **LED** de la tarjeta de red suele indicar la **velocidad**: en muchas, **verde** significa **1 Gbps** y **ámbar o naranja**, una **velocidad menor**.

## Estándares IEEE 802 que caen
El **IEEE** es la organización que publica los estándares de redes locales, todos con el número **802**:
- **802.1Q**: las **VLAN**. Define una **etiqueta** que se añade a cada trama para indicar a qué VLAN pertenece. Esa etiqueta lleva el **PCP** (3 bits, **8 niveles de prioridad**, para dar preferencia por ejemplo a la voz), el bit **DEI/CFI** y el **VID**, el número de VLAN, de **12 bits**. Con 12 bits hay 4096 valores, pero el **0** y el **4095** están reservados, así que quedan **4094 VLAN utilizables** (de la 1 a la 4094). La VLAN 1 suele ser la predeterminada de los switches.
- **802.1D**: **STP** (*Spanning Tree Protocol*). Cuando hay enlaces redundantes entre switches, se forman **bucles** en los que las tramas darían vueltas sin fin y saturarían la red; STP calcula un **árbol** sin bucles y los evita **bloqueando** los enlaces sobrantes, que se activan solo si falla otro. Sin él, una trama de difusión daría vueltas sin fin y saturaría la red: es la **tormenta de difusión**. **802.1w**: **RSTP** (*Rapid Spanning Tree*), la versión **rápida**, que se recupera de un fallo en segundos. **802.1s**: **MSTP**, que permite varios árboles distintos según la VLAN.
- **802.1X**: **control de acceso a la red** (el equipo debe autenticarse antes de que el puerto le dé acceso).
- **802.11**: la **wifi**. Las versiones tienen hoy nombre comercial: **802.11n** es **Wi-Fi 4**, **802.11ac** es **Wi-Fi 5**, **802.11ax** es **Wi-Fi 6/6E** y **802.11be** es **Wi-Fi 7**. **Wi-Fi 6E** es Wi-Fi 6 **ampliado a la banda de 6 GHz**, con muchos más canales libres de interferencias además de 2,4 y 5 GHz; para usar los 6 GHz se exige **WPA3**. Su método de acceso es **CSMA/CA** (*Collision Avoidance*): como en el aire un equipo no puede detectar una colisión mientras transmite, se intenta **evitarlas** antes, esperando y confirmando cada trama.
- **Bandas de cada versión**: **802.11ac** (Wi-Fi 5) trabaja solo en **5 GHz**; **802.11ax** nació para 2,4 y 5 GHz y su extensión **Wi-Fi 6E** añadió los **6 GHz**; y **802.11be** (**Wi-Fi 7**) funciona en las tres, **2,4, 5 y 6 GHz**, incluso a la vez.
  - **Bandas**: la de **2,4 GHz** llega más lejos y atraviesa mejor las paredes, pero está más saturada y **coincide con Bluetooth** y los microondas; la de **5 GHz** es más rápida y tiene **menos alcance**.
  - **Seguridad**: **WEP** está roto y es **mucho menos seguro que WPA2**. WPA2 sufrió en 2017 el ataque **KRACK** (reinstalación de claves), y **WPA3** surgió, entre otras cosas, para responder a él (se explica en el tema 9).
- **802.15**: las **redes personales** (de muy corto alcance, como **Bluetooth**, que es la 802.15.1). En Bluetooth clásico, una **piconet** es un dispositivo maestro con **hasta siete esclavos activos** a la vez (puede haber más «aparcados»), y una **scatternet** es un **grupo de piconets** interconectadas, porque algún dispositivo participa en varias a la vez. **802.3**: **Ethernet**.

## Técnicas de transmisión
- **Banda base**: la señal **digital** se envía directamente por el cable, ocupando **todo su ancho de banda** con **un solo canal**. Es la técnica de Ethernet, y por eso sus nombres llevan **BASE**: en **100BASE-TX**, el 100 son los Mb/s, BASE significa banda base y TX, el par trenzado. Para que el receptor no pierda el ritmo, los bits se **codifican**: **Manchester** (10BASE-T, con una transición en mitad de cada bit), **4B/5B** (100BASE-TX) o **PAM** con varios niveles (Gigabit y superiores).
- **Banda ancha**: la información **modula** una o varias **portadoras** de distinta frecuencia, de modo que por el mismo medio viajan **varios canales a la vez** (multiplexación por frecuencia). Es la técnica de la televisión por cable, el ADSL y la wifi.

## Dispositivos de interconexión
- **Repetidor** (capa 1): **regenera** la señal para alargar un tramo de cable más allá de su longitud máxima. No entiende de direcciones.
- **Hub** (capa 1): **reenvía todo lo que recibe a todos los puertos**. Es un repetidor multipuerto, y ya apenas se usa.
- **Puente** (*bridge*, capa 2): une **dos segmentos** de una red local y deja pasar una trama de uno a otro **solo si su destino está al otro lado**, según su dirección MAC. Así separa los **dominios de colisión**. Un switch es, en el fondo, un puente con muchos puertos.
- **Switch** (capa 2): aprende en qué puerto está cada **dirección MAC** y **conmuta** cada trama **solo al puerto de destino**. Si la MAC de destino **no está en su tabla**, **inunda** la trama por todos los puertos de esa VLAN salvo por el que llegó; cuando el destino responda, aprenderá su MAC y su puerto. Además **separa las VLAN**.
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
