// Lecciones de lectura del bloque IV que explican las preguntas oficiales
// que no tenían práctica: el CPD, el almacenamiento y las copias (B4T02),
// el correo y los microservicios (B4T03), la criptografía y la firma (B4T05),
// y las VPN, la wifi y la protección perimetral (B4T07 y B4T09).

export const svCpd = {
  id: 'sv-cpd-almacenamiento',
  type: 'concept',
  title: 'El CPD, el almacenamiento y las copias de seguridad',
  summary: 'Niveles Tier y zonas de TIA-942; DAS, NAS y SAN; thin provisioning; VDI; copias completas, incrementales y diferenciales, la regla 3-2-1, snapshots y VTL; RMAN y V$VERSION en Oracle.',
  body: `Un **CPD** (centro de proceso de datos) es la sala, o el edificio, donde están los servidores, el almacenamiento y la electrónica de red de una organización. El examen pregunta cómo se clasifica, cómo se guarda la información y cómo se hacen las copias.

## El estándar TIA-942
**ANSI/TIA-942** es el estándar de infraestructura de los CPD. Define **cuatro niveles** de disponibilidad, los **Tier**, **de menor a mayor**:
- **Tier I**: básico, sin redundancia; cualquier avería o mantenimiento para el CPD.
- **Tier II**: con componentes redundantes (fuentes de alimentación, refrigeración de reserva).
- **Tier III**: **mantenible sin parar**: tiene varias rutas de energía y refrigeración, y se puede hacer mantenimiento sin cortar el servicio.
- **Tier IV**: **tolerante a fallos**; el de **mayor** disponibilidad.

Las opciones falsas cambiaban el número de niveles (tres) o invertían el orden (Tier I el mejor).

También divide el CPD en **zonas**, según el cableado:
- **Cuarto de entrada**: donde llegan las líneas de los operadores.
- **MDA** (*Main Distribution Area*): la distribución **principal**, con los equipos de núcleo de la red.
- **IDA** (*Intermediate Distribution Area*): una distribución **intermedia**, en los CPD grandes.
- **HDA** (*Horizontal Distribution Area*): la distribución **horizontal** hacia los armarios de cada fila.
- **EDA** (*Equipment Distribution Area*): donde se instalan los **equipos finales**, como un **servidor** o un **mainframe**, y el almacenamiento.

## Dónde se guardan los datos
- **DAS** (*Direct Attached Storage*): discos conectados **directamente a un servidor**. Solo los usa ese servidor.
- **NAS** (*Network Attached Storage*): un **dispositivo de almacenamiento compartido basado en archivos**, conectado a la **red local**, al que **varios usuarios y equipos** acceden a sus carpetas por protocolos como **NFS** o **SMB**. Las siglas son *Network **Attached** Storage*, no «Network Area Storage».
- **SAN** (*Storage **Area** Network*, no «Storage Attached Network»): una **red dedicada** de almacenamiento (Fibre Channel o iSCSI) que entrega a los servidores **bloques** de disco, como si fueran discos locales. Es más rápida, pero **más cara y compleja** que una NAS.

**Thin provisioning** (aprovisionamiento ligero) es un método de **virtualización del almacenamiento** que asigna el espacio **bajo demanda**, justo cuando se necesita: a un servidor se le presenta, por ejemplo, un volumen de 1 TB, pero en la cabina solo se ocupa lo que de verdad se ha escrito. Lo contrario, reservar todo el espacio desde el principio, es el *thick provisioning*.

**VDI** (*Virtual Desktop Infrastructure*) consiste en **alojar los escritorios** de los usuarios **en un servidor central**, como máquinas virtuales, y verlos desde cualquier equipo. Los clientes necesitan estar **conectados al servidor** para trabajar. En el VDI **persistente**, cada usuario vuelve **siempre a su escritorio**, con sus cambios; en el **no persistente**, recibe uno **genérico del grupo**, que se restablece al cerrar la sesión. Las opciones falsas intercambiaban las dos definiciones.

## Las copias de seguridad
Una **copia de seguridad** (*backup*) es una **copia independiente** de los datos, que **puede guardarse en otros medios y en otros lugares**. No es lo mismo que una **instantánea** (*snapshot*), que es una **foto del estado del sistema en un momento** dado, guardada normalmente en el mismo almacenamiento: si se pierde el disco, se pierde con él.

**Tipos de copia**:
- **Completa**: copia **todos** los datos.
- **Incremental**: copia solo lo modificado **desde la última copia, sea completa o incremental**. Ocupa poco, pero para restaurar se necesitan la completa y todas las incrementales posteriores.
- **Diferencial**: partiendo de una copia completa, copia **todo lo modificado desde esa última completa**. Cada día crece, pero para restaurar basta con la completa y la última diferencial.
- **Espejo**: una réplica exacta; si se borra un archivo en el origen, también desaparece de la copia.

La **regla 3-2-1**: conservar **3 copias** de los datos, en **2 medios diferentes**, con **1 copia fuera** de la organización.

Una **VTL** (*Virtual Tape Library*) es una librería de cintas **virtual**: se presenta ante el programa de copias como si fuera una librería de cintas, pero por dentro guarda en disco. Permite **eliminar las cintas** sin cambiar el software de copias.

## Copias en Oracle
- **RMAN** (*Recovery Manager*) es la herramienta de Oracle para **hacer copias de seguridad** de la base de datos y **recuperarla**. DUMPALL, ORACLE_BCK o COPYDB no existen (\`pg_dumpall\` es de PostgreSQL).
- RMAN puede guardar **scripts** de órdenes, **locales** (de una base de datos) o **globales** (para todas). **\`LIST SCRIPT NAMES\`** lista **los dos tipos**; \`LIST GLOBAL SCRIPT NAMES\`, solo los globales.
- Para saber **qué versión de Oracle** hay instalada: **\`SELECT * FROM V$VERSION;\`**. Las vistas \`V$\` son las vistas dinámicas de rendimiento, con información del estado de la base de datos.`,
  quiz: [
    {
      q: 'Según TIA-942, el nivel de mayor disponibilidad es…',
      options: ['Tier I', 'Tier III', 'Tier IV', 'Tier V'],
      answer: 2,
      why: 'Cuatro niveles, de menor a mayor.',
    },
    {
      q: 'La zona del CPD donde están los servidores es…',
      options: ['MDA', 'HDA', 'EDA', 'IDA'],
      answer: 2,
      why: 'Equipment Distribution Area.',
    },
    {
      q: 'Un almacenamiento compartido basado en archivos en la red local es…',
      options: ['DAS', 'NAS', 'SAN', 'VTL'],
      answer: 1,
      why: 'La SAN entrega bloques por una red dedicada.',
    },
    {
      q: 'Una copia diferencial copia lo modificado desde…',
      options: ['la última copia de cualquier tipo', 'la última copia completa', 'el último snapshot', 'el principio'],
      answer: 1,
      why: 'La incremental es la que copia desde la última copia de cualquier tipo.',
    },
    {
      q: 'La regla 3-2-1 dice: 3 copias, 2 medios…',
      options: ['iguales y 1 copia interna', 'diferentes y 1 copia fuera', 'iguales y 1 copia fuera', 'diferentes y 1 copia interna'],
      answer: 1,
      why: 'Una copia fuera protege de un desastre en el edificio.',
    },
    {
      q: '¿Qué permite eliminar las cintas sin cambiar el software de copias?',
      options: ['VDI', 'VTL', 'Thin provisioning', 'RAID 1'],
      answer: 1,
      why: 'Emula una librería de cintas sobre disco.',
    },
  ],
  exam: ['tai2025A-P70', 'tai2025X-P60', 'tai2025X-P62', 'tai2025X-P63', 'tai2025X-S2-8', 'tai2024A-P60', 'tai2024A-P61', 'tai2024A-P62', 'tai2022-P64', 'tai2022-S2-3', 'tai2022-S2R4', 'tai2019-P60', 'tai2019-PR4', 'tai2019-S2-8'],
  temas: ['B4T02'],
};

export const svCorreo = {
  id: 'sv-correo',
  type: 'concept',
  title: 'El correo electrónico y la composición de microservicios',
  summary: 'Qué protocolo actúa en cada tramo de un correo (SMTP, POP3, IMAP), el saludo HELO de Postfix y la coreografía y la orquestación de microservicios.',
  body: `## El viaje de un correo
Cuando alguien envía un correo, intervienen su **cliente de correo** (el programa con el que escribe, como **Outlook** o Thunderbird), su **servidor de correo**, el servidor del destinatario y el cliente del destinatario. Cada tramo usa un protocolo:
1. **Del cliente al servidor de origen: SMTP** (*Simple Mail Transfer Protocol*), el protocolo de **envío**.
2. **Del servidor de origen al de destino: también SMTP**. El servidor de origen busca en el DNS el registro **MX** del dominio del destinatario para saber a qué servidor entregar.
3. El mensaje queda en el buzón del servidor de destino hasta que el destinatario lo lee. **Del servidor de destino al cliente del destinatario: POP3 o IMAP**, los protocolos de **acceso al buzón**. **POP3** descarga los mensajes al equipo (y normalmente los borra del servidor); **IMAP** los deja en el servidor y sincroniza carpetas y estados, para consultarlos desde varios dispositivos.

Resumiendo: **SMTP envía y transporta; POP3 e IMAP sirven para leer**. Las opciones falsas ponían POP3 o IMAP entre servidores, o SMTP hasta el destinatario.

**Outlook no es un protocolo**: es un **cliente de correo** de Microsoft. IMAP, SMTP y POP3 sí lo son.

## El saludo HELO en Postfix
Al empezar una conversación SMTP, el servidor que envía se presenta con la orden **HELO** (o **EHLO**, su versión ampliada) seguida de su nombre. En **Postfix**, el servidor de correo más usado en Linux, la configuración general está en **\`/etc/postfix/main.cf\`**, y el nombre con el que saluda se define con un parámetro de ese fichero (\`smtp_helo_name\`, que por defecto toma el nombre del equipo, \`$myhostname\`; la plantilla oficial lo llama \`$helo_name\`). Después se **reinicia Postfix** para aplicar el cambio. El otro fichero, **\`master.cf\`**, define los **servicios** que arranca Postfix (el de envío, el de recepción…), no los parámetros generales. «EHLO -name» en una consola no existe: EHLO es una orden del protocolo, no un programa.

## Microservicios: coreografía y orquestación
En una arquitectura de **microservicios**, cada funcionalidad es un servicio pequeño e independiente, y las operaciones completas se construyen **combinando varios**. Hay **dos estrategias** para coordinarlos:
- **Orquestación**: un servicio central, el **orquestador**, **dirige** a los demás, diciendo a cada uno qué hacer y cuándo, como el director de una orquesta.
- **Coreografía**: **no hay coordinador**; cada servicio **reacciona a los eventos** que publican los otros y sabe qué le toca hacer, como los bailarines de una coreografía.

Las opciones falsas añadían «coordinación» o «gestión», que no son estrategias con nombre propio.`,
  quiz: [
    {
      q: '¿Qué protocolo se usa entre el servidor de correo de origen y el de destino?',
      options: ['POP3', 'IMAP', 'SMTP', 'HTTP'],
      answer: 2,
      why: 'SMTP envía y transporta.',
    },
    {
      q: '¿Cuál NO es un protocolo de correo?',
      options: ['IMAP', 'SMTP', 'Outlook', 'POP3'],
      answer: 2,
      why: 'Outlook es un cliente.',
    },
    {
      q: 'En Postfix, los parámetros generales del servidor están en…',
      options: ['master.cf', 'main.cf', 'postfix.conf', 'smtpd.conf'],
      answer: 1,
      why: 'master.cf define los servicios que arranca.',
    },
    {
      q: 'Si cada microservicio reacciona a los eventos de los demás sin coordinador central, es…',
      options: ['orquestación', 'coreografía', 'coordinación', 'federación'],
      answer: 1,
      why: 'En la orquestación hay un servicio que dirige.',
    },
  ],
  exam: ['tai2024A-S2R1', 'tai2022-P66', 'tai2019-P62', 'tai2019-P63'],
  temas: ['B4T03'],
};

export const sgCripto = {
  id: 'sg-cripto',
  type: 'concept',
  title: 'Criptografía y firma: algoritmos, formatos y fortaleza mínima',
  summary: 'Cifrado simétrico y asimétrico (RSA, ECDSA, ElGamal, GOST), cómo se calcula una firma digital, los formatos XAdES, CAdES y PAdES, la fortaleza de 112 bits del CCN, BitLocker y las metodologías de riesgos.',
  body: `## Simétrico y asimétrico
- En el cifrado **simétrico** (o de **clave privada** compartida), **la misma clave** cifra y descifra: AES, 3DES, ChaCha20 y **GOST** (un antiguo cifrado de bloque ruso, el GOST 28147-89). Es rápido, pero las dos partes tienen que compartir la clave en secreto.
- En el cifrado **asimétrico** (o de **clave pública**), cada persona tiene **dos claves**: una **pública**, que conoce todo el mundo, y una **privada**, que solo tiene ella. Lo que cifra una solo lo descifra la otra. Son asimétricos **RSA** (basado en lo difícil que es descomponer un número enorme en sus factores primos), **ElGamal**, **Diffie-Hellman** (para acordar claves) y **ECDSA**.

**ECDSA** (*Elliptic Curve Digital Signature Algorithm*) es un **algoritmo de firma** digital basado en **curvas elípticas**: con claves mucho más cortas que RSA consigue la misma seguridad. No es un estándar de cableado ni un protocolo. Las opciones falsas de RSA hablaban de criptosistemas «lineales» o «elipsoidales», que no existen.

## Cómo se hace una firma digital
1. La aplicación calcula un **resumen** (*hash*) del documento con una función hash, como SHA-256: una huella de tamaño fijo que cambia por completo si cambia una sola letra.
2. **Cifra ese resumen con la clave privada** del firmante. El resultado es la **firma**.
3. Quien la recibe descifra la firma con la **clave pública** del firmante, calcula él mismo el resumen del documento y comprueba que **coinciden**. Si coinciden, sabe **quién** firmó (autenticidad) y que el documento **no ha cambiado** (integridad).

Lo que **no hace** la firma es **cifrar el documento**: no aporta **confidencialidad**, cualquiera puede leer un documento firmado. Esa era la afirmación falsa del examen.

## Formatos de firma
- **XAdES** (*XML Advanced Electronic Signatures*): el resultado es un fichero **XML**. Según dónde quede el documento original, la firma es **separada** (*detached*: el documento va aparte), **envolvente** (*enveloping*: la firma contiene el documento) o **envuelta** (*enveloped*: la firma va dentro del documento).
- **CAdES** (*CMS Advanced Electronic Signatures*): firma binaria, válida para cualquier tipo de fichero.
- **PAdES** (*PDF Advanced Electronic Signatures*): la firma va **dentro del PDF**, y se ve al abrirlo. **No** es un formato propietario de Microsoft Office: esa era la afirmación incorrecta.

Cuando firman varias personas: la **cofirma** es una firma múltiple en la que **todos están al mismo nivel** y el orden da igual; la **contrafirma** firma **la firma de otro** (por ejemplo, el jefe que da el visto bueno a lo que firmó un técnico), así que el orden importa.

## Cuánto tiene que resistir una clave
La **fortaleza** de un algoritmo se mide en **bits de seguridad**: el número de intentos que necesitaría un ataque, como potencia de 2. El **CCN-CERT**, en sus guías sobre algoritmos criptográficos, **solo autoriza** los métodos de **intercambio de claves** con una fortaleza de **al menos 112 bits** (lo que da, por ejemplo, RSA o Diffie-Hellman de 2048 bits).

## Cifrado de disco: BitLocker
**BitLocker** es el cifrado de disco de Windows. Si un equipo cifrado falla y hay que **recuperar o restaurar** sus datos, se necesita la **clave de recuperación de BitLocker** (un número de 48 dígitos que se guarda al activarlo, por ejemplo en el directorio activo). Un certificado o una clave de sesión no sirven.

## Metodologías de análisis de riesgos
**MAGERIT** (la española, del CCN), **OCTAVE** (de la Universidad Carnegie Mellon) y **NIST SP 800-30** (la guía estadounidense) son metodologías de **análisis y gestión de riesgos**. **«PRICE3» no existe**: recuerda a **PRINCE2**, que es de gestión de **proyectos**.`,
  quiz: [
    {
      q: '¿Cuál de estos NO es un algoritmo asimétrico?',
      options: ['RSA', 'GOST', 'ECDSA', 'ElGamal'],
      answer: 1,
      why: 'GOST es un cifrado simétrico de bloque.',
    },
    {
      q: 'En una firma digital, ¿qué se cifra con la clave privada?',
      options: ['El documento entero', 'El resumen (hash) del documento', 'La clave pública', 'Nada'],
      answer: 1,
      why: 'La firma no aporta confidencialidad.',
    },
    {
      q: 'PAdES es el formato de firma avanzada para…',
      options: ['documentos de Office', 'ficheros XML', 'documentos PDF', 'correo electrónico'],
      answer: 2,
      why: 'PDF Advanced Electronic Signatures.',
    },
    {
      q: 'Fortaleza mínima que exige el CCN-CERT a los métodos de intercambio de claves:',
      options: ['80 bits', '112 bits', '128 bits', '256 bits'],
      answer: 1,
      why: 'Equivale a RSA de 2048 bits.',
    },
    {
      q: '¿Cuál NO es una metodología de análisis de riesgos?',
      options: ['MAGERIT', 'OCTAVE', 'NIST SP 800-30', 'PRINCE2'],
      answer: 3,
      why: 'PRINCE2 es de gestión de proyectos.',
    },
  ],
  exam: ['tai2025A-PR2', 'tai2025X-P67', 'tai2025X-P79', 'tai2022-P69', 'tai2022-P70', 'tai2019-P66', 'tai2019-P69', 'tai2019-S2R3'],
  temas: ['B4T05'],
};

export const rdAcceso = {
  id: 'rd-acceso-seguro',
  type: 'concept',
  title: 'Acceso seguro a la red: VPN, wifi, perímetro y enrutamiento',
  summary: 'VPN de nivel de enlace y sus RFC, MACsec, WPA3-Enterprise y WPS, portal cautivo, doble factor, WAF e IPS de tipo NBA; y además CG-NAT y los protocolos de vector de distancia.',
  body: `## VPN
Una **VPN** (red privada virtual) crea un **túnel cifrado** a través de internet, para que un teletrabajador o una sede remota trabajen como si estuvieran en la red interna. Protocolos:
- **De nivel de enlace** (capa 2), que transportan tramas PPP dentro del túnel: **PPTP** (*Point-to-Point Tunneling Protocol*, de Microsoft, definido en el **RFC 2637** y cifrado con **MPPE**; hoy se considera inseguro), **L2F** (*Layer Two Forwarding*, de Cisco) y **L2TP** (*Layer Two Tunneling Protocol*, **RFC 2661**, que une los dos anteriores y, como no cifra, se combina con IPsec: **L2TP/IPsec**). El RFC 1661 es el del propio **PPP**.
- **De nivel de red**: **IPsec**.
- **Inventados** en las opciones: «**P2TP**» y «**KSEC 1.1**».

## Seguridad en la LAN: MACsec
**MACsec** (*MAC Security*) es el estándar **IEEE 802.1AE**: **cifra y protege la integridad** de las tramas en la **capa de enlace** de las redes Ethernet, entre dos equipos conectados. No confundir con **802.1X**, que **autentica** a quien se conecta a un puerto.

## Wifi
- **WPA3-Personal** usa una contraseña compartida. **WPA3-Enterprise** autentica a **cada usuario** con **802.1X**: hace falta un **servidor RADIUS** (o una solución equivalente) con métodos **EAP**, como **EAP-TLS**, que usa certificados. Su «modo de 192 bits» es un nivel de seguridad del cifrado (con GCMP-256), no una contraseña.
- **WPS** (*Wi-Fi Protected Setup*) sirve para conectar un dispositivo sin escribir la contraseña. Contempla **cuatro métodos**: **PIN**, **PBC** (pulsar un botón en el router), **NFC** y **USB**. Es una debilidad conocida (el PIN se puede adivinar por fuerza bruta), así que se recomienda desactivarlo.
- Un **portal cautivo** es la **página web que gestiona el acceso** de los usuarios a una red, normalmente **inalámbrica**: la que aparece en un hotel o un aeropuerto pidiendo aceptar las condiciones o identificarse antes de navegar.

## Proteger el acceso y el perímetro
- **Doble factor de autenticación** (2FA): pedir **dos pruebas de tipos distintos**, por ejemplo algo que **sabes** (la contraseña) y algo que **tienes** (el móvil que recibe un **código por SMS**).
- **WAF** (*Web Application Firewall*): un cortafuegos especializado en **HTTP** que **filtra y monitoriza el tráfico hacia las aplicaciones web**, y bloquea ataques como la inyección SQL o el XSS. Los otros nombres de la pregunta («WAT», «VFN», «WFL7») no existen.
- **Tipos de IPS** (sistemas de prevención de intrusiones), según la guía NIST SP 800-94: **de red**, que analizan el tráfico de un segmento; **WIPS**, para redes **inalámbricas**; **HIPS**, instalados **en un equipo** (*host*); y **NBA** (*Network Behavior Analysis*), que **estudian el comportamiento** de la red y detectan **tráfico inusual**, como el de un ataque de **denegación de servicio** o el de un *malware* que se propaga.

## Dos preguntas de redes
- **CG-NAT** (*Carrier-Grade NAT*, NAT a escala de operador): como no quedan direcciones IPv4 libres, el **operador** hace NAT en su propia red para que **muchos clientes salgan a internet compartiendo la misma dirección IPv4 pública**. Entre el cliente y el operador se usa un rango reservado para esto, el **100.64.0.0/10**.
- **Protocolos de enrutamiento**: los de **vector de distancia** conocen solo la distancia y la dirección hacia cada red, según les cuentan sus vecinos: **RIP** e **IGRP** (de Cisco). Los de **estado de enlace** tienen el mapa completo de la red y calculan el camino más corto: **OSPF** e **IS-IS**. **OLSR** es un protocolo de estado de enlace para redes **ad hoc** móviles.`,
  quiz: [
    {
      q: 'MACsec es el estándar…',
      options: ['IEEE 802.1X', 'IEEE 802.1AE', 'IEEE 802.1Q', 'IEEE 802.11i'],
      answer: 1,
      why: '802.1X autentica y 802.1Q etiqueta VLAN.',
    },
    {
      q: '¿En qué RFC se define PPTP?',
      options: ['RFC 1661', 'RFC 2661', 'RFC 2637', 'RFC 2472'],
      answer: 2,
      why: 'El 2661 es L2TP y el 1661, PPP.',
    },
    {
      q: 'Para conectarse a una wifi WPA3-Enterprise hace falta…',
      options: ['una contraseña de 128 bits', 'un servidor RADIUS con EAP', 'WPS', 'un portal cautivo'],
      answer: 1,
      why: 'Usa 802.1X.',
    },
    {
      q: 'Un IPS que analiza el comportamiento del tráfico para detectar anomalías es de tipo…',
      options: ['HIPS', 'WIPS', 'NBA', 'DIPS'],
      answer: 2,
      why: 'Network Behavior Analysis.',
    },
    {
      q: '¿Cuál es un protocolo de vector de distancia?',
      options: ['OSPF', 'IS-IS', 'IGRP', 'OLSR'],
      answer: 2,
      why: 'Como RIP.',
    },
  ],
  exam: ['tai2025X-PR3', 'tai2025X-P73', 'tai2024A-S2R2', 'tai2022-P77', 'tai2022-P78', 'tai2022-PR5', 'tai2022-S2-9', 'tai2022-S2-19', 'tai2022-S2R2', 'tai2019-P73', 'tai2019-P78', 'tai2019-S2-18'],
  temas: ['B4T09', 'B4T07'],
};
