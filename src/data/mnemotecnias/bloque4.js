// Reglas mnemotécnicas de las preguntas oficiales del bloque IV que entran
// en el Road (ver bloque1.js).
export default {
  // B4T01 · Administración de sistemas
  'tai2025A-P60':
    '**tail** = la **cola** del fichero, y **-f** = **follow**: **seguirla** mientras crece.',
  'tai2025A-P61':
    'Crontab, de lo pequeño a lo grande: «**M**i **H**ermano **D**uerme **M**ucho **S**iempre» = **M**inuto, **H**ora, **D**ía, **M**es, día de la **S**emana. `0 5 8 11 *` → **05:00 del 8 de noviembre**.',
  'tai2024A-P56':
    '**SFC** = **S**ystem **F**ile **C**hecker: **revisa ya** (scan now) los **archivos del sistema** y repone los dañados con la copia en caché.',
  'tai2022-P62':
    '**init** = **inicio del sistema**: el proceso número **1**, padre de todos los demás. No tiene nada que ver con el arranque de un usuario.',
  'tai2019-P59':
    '**update** = **actualizar la lista** (el catálogo de paquetes); **upgrade** = **subir de versión** lo instalado. Primero se mira el catálogo y luego se compra.',
  'tai2019-P64':
    '`net start` **a secas** = «¿qué está **arrancado**?»: lista los servicios en marcha. Con un nombre detrás, arranca ese servicio.',

  // B4T02 · Almacenamiento, copias de seguridad y CPD
  'tai2025A-P27':
    'RAID **5** = **una** paridad = aguanta **un** disco roto. RAID 6 = dos paridades = dos discos.',
  'tai2025A-P63':
    '**Snapshot** = una **foto** del momento, pegada al almacenamiento original (si se pierde el disco, se pierde la foto). **Backup** = **copia independiente** para restaurar.',
  'tai2025X-P59':
    '**Tipo 1** va **primero**, directamente sobre el **hierro** (bare-metal). **Tipo 2** va **segundo**, encima de un sistema operativo anfitrión.',
  'tai2025X-P60':
    '**NAS** = **N**etwork **A**ttached **S**torage: un almacenamiento **enchufado a la red local** que comparte **ficheros**. La **SAN** es una **red** aparte que sirve **bloques**.',
  'tai2025X-P61':
    'Tipo 1 = de **servidor** (ESXi, Hyper-V, Xen). Tipo 2 = de **escritorio**: VirtualBox, VMware **Workstation**, Parallels **Desktop**. Si el nombre suena a escritorio, es tipo 2.',
  'tai2025X-P62':
    '**VDI** = **V**irtual **D**esktop **I**nfrastructure: tu escritorio **vive en un servidor central** y tú solo lo ves desde tu equipo.',
  'tai2025X-P63':
    '«**Sin apellido, la lista entera**»: `LIST SCRIPT NAMES` muestra los locales **y** los globales. Con **GLOBAL** delante, solo los globales.',
  'tai2024A-P60':
    '**3-2-1**, como una cuenta atrás: **3 copias**, en **2 medios** distintos, **1 fuera** de la organización.',
  'tai2024A-P61':
    '**NAS = archivos** (carpetas compartidas por la red); **SAN = bloques** (discos «en crudo» por una red dedicada, más cara y compleja).',
  'tai2024A-P62':
    'Un **backup** es **independiente**: puede irse **a otro medio y a otro lugar** (la regla 3-2-1 lo pide). El que se queda pegado al original es el snapshot.',
  'tai2022-P63':
    'Virtualizar = **meter muchas máquinas en un solo servidor**: se **ahorra** hardware. Decir que obliga a invertir más es lo falso.',
  'tai2022-P64':
    '**Diferencial** = la **diferencia con la completa**: todo lo cambiado **desde la última completa** (crece cada día). **Incremental** = solo lo cambiado desde la **última copia** de cualquier tipo.',
  'tai2019-P60':
    '**Thin** = **delgado**: el espacio se asigna **justo cuando se usa**, como un bufé en el que solo te sirven lo que te vas a comer.',
  'tai2019-PR4':
    '**Tier I a IV**, como los pisos de un edificio: **cuanto más alto, más disponible**. El IV es el tolerante a fallos.',

  // B4T03 · Virtualización, contenedores, nube y correo
  'tai2025A-P62':
    '**Tipo 1** va **primero**, directamente sobre el **hierro** (bare-metal), sin anfitrión. **Tipo 2** va **segundo**, encima de un sistema operativo.',
  'tai2025A-P64':
    '**run** = **echar a correr desde cero**: crea el contenedor, lo arranca y, si hace falta, **descarga la imagen**. **start** arranca uno que ya existe; **exec** mete un comando en uno que ya corre.',
  'tai2025A-P65':
    '**Scheduler** = el que hace el **horario**: decide **en qué nodo** va cada Pod. etcd guarda, apiserver atiende y controller-manager vigila.',
  'tai2025X-P64':
    '**Kubernetes** significa «**timonel**» en griego: **dirige** (orquesta) los contenedores. Docker los crea; Kubernetes los coordina.',
  'tai2024A-P63':
    '**POP** hace «**pop**»: saca el correo del servidor y se lo **lleva**. **IMAP** lo **deja en el servidor** y lo miras sincronizado desde cualquier dispositivo.',
  'tai2024A-P64':
    'Busca los contenedores en el nombre: **container**d, **Pod**man (un pod es un grupo de contenedores) y **Docker** (el estibador). nginx es un servidor web; Ubuntu y Debian, distribuciones.',
  'tai2022-P23':
    'Objetos básicos de Kubernetes: «**P**ara **S**ervir **V**ino **N**uevo» = **P**od, **S**ervice, **V**olume y **N**amespace. Deployment y compañía son controladores por encima.',
  'tai2022-P65':
    '**Meta**datos = datos **sobre** el objeto: nombre, namespace, uid, etiquetas → lo **identifican**. **spec** dice cómo quieres que sea.',
  'tai2022-P66':
    'Los **protocolos** son siglas (**SMTP, POP3, IMAP**); **Outlook** es un **programa** de Microsoft.',
  'tai2019-P62':
    '«**S**MTP **s**ale»: lleva el correo desde tu ordenador a tu servidor y **de servidor a servidor**. **POP3 o IMAP** lo **recogen** del servidor de destino al ordenador del destinatario.',
  'tai2019-P63':
    'Microservicios como el **baile o la música**: **coreografía** (cada bailarín sabe sus pasos y reacciona a los demás) u **orquestación** (un director manda a todos).',

  // B4T04 · Gestión y monitorización de redes y dispositivos
  'tai2025A-P66':
    '**PSO** = **P**assword **S**ettings **O**bject: ajustes de **contraseña** «a la carta» para usuarios o grupos concretos del mismo dominio.',
  'tai2025A-P67':
    '**Sticky** = **pegajosa**: la MAC se aprende sola y se **queda pegada** a la configuración en ejecución, desde donde puede guardarse.',
  'tai2025X-P58':
    '**Datadog** = el **perro guardián de los datos**: vigila servidores y aplicaciones, con APM incluido. Voldemort y Cockroach son bases de datos.',
  'tai2025X-P65':
    '**Jamf** vive solo en el mundo **Apple**: MDM para Mac, iPhone e iPad. Las demás gestionan de todo.',
  'tai2025X-P66':
    '**Remedy** = **remedio**: la herramienta que **arregla** las incidencias de los usuarios → **ITSM**. RabbitMQ mueve mensajes, Hibernate es un ORM y Snort, un IDS.',
  'tai2025X-P71':
    '**FCAPS** = **F**allos, **C**onfiguración, contabilidad (**A**ccounting), rendimiento (**P**erformance) y **S**eguridad. Ninguna letra es de almacenamiento.',
  'tai2022-P67':
    '**CMIP** = **C**ommon **M**anagement **I**nformation **P**rotocol: la **M** de **Management**, gestión. Es el «SNMP» del modelo OSI.',
  'tai2022-P68':
    '**Bulk** = **a granel**: muchos datos de una tacada. Para tablas MIB grandes, **GetBulk**.',
  'tai2019-P58':
    '**nmap** = **n**etwork **map**: hace el **mapa** de la red y de sus **puertos abiertos**.',
  'tai2019-P65':
    'SNMP **v3**: «a la **tercera** va la vencida». Es la última y la única con autenticación y cifrado.',
  'tai2019-P76':
    '**BYOD** = **B**ring **Y**our **O**wn **D**evice: «**trae tu propio** dispositivo». COPE y COBO son de la empresa (Corporate-Owned).',

  // B4T05 · Seguridad
  'tai2025A-P55':
    'MFA = factores de **familias distintas**: algo que **sabes**, algo que **tienes** y algo que **eres**. Iris + huella son los dos «algo que **eres**»: un solo factor repetido.',
  'tai2025A-P68':
    '**NVD** = **N**ational **V**ulnerability **D**atabase: la **V** de vulnerabilidad y la **D** de base de datos (del NIST).',
  'tai2025A-P69':
    'Contraseña robusta: una **frase corta sin sentido** («caballo grapa batería»): larga para la máquina y fácil de recordar para ti.',
  'tai2025A-P70':
    '**EDA** = **E**quipment **D**istribution **A**rea: la zona de los **E**quipos finales (servidores, mainframes). Las otras áreas reparten cableado.',
  'tai2025A-P77':
    '**Ph**arming = una **granja** (farm) de webs falsas: **envenena el DNS o el fichero hosts** y te lleva a la falsa **aunque escribas bien** la dirección. El phishing te **pesca** con un enlace.',
  'tai2025A-PR2':
    '**112**, como el teléfono de emergencias: la fortaleza mínima para intercambiar claves.',
  'tai2025X-P67':
    'Metodologías de riesgos: **MAGERIT, OCTAVE y NIST SP 800-30**. «PRICE3» imita a **PRINCE2**, que además es de gestión de proyectos.',
  'tai2025X-P79':
    '**RSA** (Rivest, Shamir y Adleman) es el **asimétrico** por excelencia: **clave pública** y clave privada.',
  'tai2024A-P67':
    '«**LUCÍA** **l**leva los incidentes»: la herramienta de **ticketing** de incidentes del CCN-CERT.',
  'tai2024A-P69':
    '**Escanear** = **llamar a todas las puertas** (puertos) para ver **qué servicios** hay. Sniffing **husmea** el tráfico y spoofing **falsea** el origen.',
  'tai2024A-P78':
    'Los «-ishing» por canal: **V**ishing = **v**oz (teléfono); **S**mishing = **S**MS; whaling = pesca de **ballenas** (directivos); pharming = DNS.',
  'tai2022-P69':
    '**ECDSA** = **E**lliptic **C**urve **D**igital **S**ignature **A**lgorithm: la **S** es de **Signature**, firma.',
  'tai2022-P70':
    '**P**AdES = **P**DF: firma avanzada para documentos **PDF**. Ni es «propietario» ni es de Microsoft Office.',
  'tai2019-P66':
    'La firma da **autenticidad e integridad**, **no** confidencialidad: se cifra **el hash** con la clave privada, no el documento. Un documento firmado lo puede leer cualquiera.',
  'tai2019-P69':
    'Asimétricos famosos: **RSA, ElGamal** y los de **curva elíptica** (ECDSA). **GOST** es el «DES ruso»: **simétrico** de bloque.',
  'tai2019-P77':
    '«**MARÍA** **m**ira el **m**alware con **m**uchos **m**otores»: análisis estático de código dañino. PILAR, riesgos; CLARA, cumplimiento del ENS; REYES, ciberinteligencia.',

  // B4T06 · Comunicaciones
  'tai2025A-P72':
    '**Circuito** = **camino reservado** de principio a fin, como una **llamada de teléfono** clásica. En paquetes, cada trozo va por donde puede.',
  'tai2025A-PR5':
    'Bluetooth LE tiene **40 canales**: **3** de anuncio + **37** de datos. Extended Advertising usa **todos**: 3 + 37 = 40.',
  'tai2025X-P68':
    '**Plenum** = espacio **lleno de aire**: el hueco del falso techo o del suelo técnico por donde **circula el aire**. Por eso el cable que pasa por ahí tiene que ser de tipo plenum.',
  'tai2025X-P69':
    '**VPLS** = **V**irtual **P**rivate **L**AN **S**ervice: la **LAN** está en el nombre. Sedes lejanas que se ven como **una misma LAN** (mismo dominio de difusión).',
  'tai2025X-P70':
    'Familia H.323: «**225 llama, 245 controla**». H.225.0 hace la señalización de llamada y **H.245** negocia capacidades y abre los canales: **control**.',
  'tai2025X-P72':
    '**SIP** = **5060**, en TCP y en UDP; con TLS, **5061**.',
  'tai2025X-P80':
    '**Q**SFP = **Q**uad SFP: **4 × 10 Gbps** del SFP+ = **40 Gbps**.',
  'tai2024A-P71':
    '**LPWAN** = **L**ow **P**ower **W**ide **A**rea: **largo** alcance. Bluetooth es de **corto** alcance (metros), por muy Low Energy que sea.',
  'tai2022-P72':
    'La fibra **plástica** es la **gorda**: núcleo de ~1 mm, mucho **mayor** que el de vidrio. Por eso es fácil de manejar (aunque atenúa más).',
  'tai2022-P75':
    '**ITU** = **I**nternational **T**elecommunication **U**nion (UIT): la **T** es de **telecomunicaciones**. Es el organismo de la ONU.',

  // B4T07 · Redes, OSI y TCP/IP
  'tai2025A-P71':
    'Capas OSI de abajo arriba: «**F**ísicamente **E**n **R**ed **T**odo **S**e **P**uede **A**prender» = Física, Enlace, Red, Transporte, Sesión, **Presentación** y Aplicación. Cifrar, comprimir y codificar = **presentar** los datos.',
  'tai2025A-P73':
    'Busca la potencia de 2 que **alcanza**: 2⁹ = 512 no llega, **2¹⁰ = 1024** sí. Esos 10 bits se suman a la máscara original: **8 + 10 = /18**.',
  'tai2025A-P74':
    '**Hop** = **salto**: el número máximo de **saltos** antes de descartar el paquete. Es el TTL de IPv4 con un nombre más honesto.',
  'tai2025X-P73':
    '**CG** = **C**arrier-**G**rade: NAT **del operador**. Muchos clientes salen a Internet con **la misma IPv4** pública.',
  'tai2025X-P74':
    'Primer octeto: **A 1-126**, B 128-191, C 192-223, D 224-239. «La **A** es la primera, la de los números **pequeños**»: 2.x → clase A.',
  'tai2025X-P75':
    'Puertos seguidos: **20-21 FTP, 22 SSH, 23 Telnet, 25 SMTP**. SSH, el sustituto seguro de Telnet, va **justo antes** que él.',
  'tai2024A-P58':
    '**ARP** = **A**ddress **R**esolution **P**rotocol: de **IP → MAC**. **R**ARP es el **R**everse, al revés.',
  'tai2024A-P72':
    'OSI tiene **7** capas y su norma empieza por **7**: **ISO/IEC 7498-1:1994**.',
  'tai2024A-P73':
    '**ICMP** lleva dentro las letras de su compañero **IP**: viven juntos en la capa de **Internet**. Es el que usa ping.',
  'tai2024A-P74':
    'Máscara **.192 = /26 → bloques de 64**: 0-63, **64-127**, **128-191**, 192-255. La .71 y la .133 caen en bloques **distintos**: no es la misma red.',
  'tai2022-P73':
    'Multicast IPv6 empieza por **FF**: **FF00::/8**. (FE80 es enlace local, FC00::/7 local única y ::1, loopback).',
  'tai2022-P74':
    '**Confirmado** = ida y vuelta completa: pido (**Request**), te llega (**Indication**), respondes (**Response**) y me lo **confirman** (**Confirm**). Sin confirmar, solo las dos primeras.',
  'tai2019-P72':
    'Multicast IPv6 empieza por **FF**: **FF00::/8**. (FE80::/10 es enlace local y ::1, loopback).',
  'tai2019-P73':
    'Vector de distancia = los clásicos «**R**outing **P**rotocol»: **RIP e IGRP** (este, de Cisco). **OSPF e IS-IS** son de estado de enlace.',
  'tai2019-P80':
    '**UDP** = «**U**n **D**isparo y **P**unto»: envía y se olvida, **no verifica** nada. Lo fiable es TCP.',

  // B4T08 · Servicios de Internet, HTTP y TLS
  'tai2025A-P75':
    'TLS **1.3** saluda en **1** viaje (**1-RTT**); TLS 1.2 necesitaba dos. «La versión acaba en 3, pero el saludo cabe en 1».',
  'tai2025A-P76':
    'Códigos HTTP: 2xx bien, 3xx redirige y luego «**el 4 eres tú, el 5 soy yo**»: **4xx = error del cliente**, 5xx = error del servidor.',
  'tai2025X-P76':
    '**HttpOnly** = **solo HTTP**: la cookie viaja en las peticiones, pero **JavaScript no puede leerla**, así que un XSS no la roba. (Secure = solo por HTTPS).',
  'tai2024A-P75':
    '**401** = «¿**quién** eres?» (falta autenticarse); **403** = «sé quién eres, pero **no pasas**» (prohibido). 404 = no existe.',
  'tai2024A-P76':
    '**IETF** = **I**nternet **E**ngineering **T**ask **F**orce: los **ingenieros** que escriben los **RFC**, los estándares de Internet.',
  'tai2024A-P77':
    '**ASCII** son los códigos de las letras → modo para **texto plano**. Todo lo demás (imágenes, ejecutables), **binario**.',
  'tai2022-P76':
    'Lo que el sitio **reparte** en su certificado es lo **público**: la **clave pública**. La privada nunca sale del servidor.',
  'tai2019-P68':
    '**TLS 1.3** (2018) es la última: no existe la 1.4 y SSL está jubilado.',
  'tai2019-P74':
    '5xx = culpa del servidor: 500 error interno, 502 mala pasarela y **503 servicio no disponible**. «503: cerrado por obras».',
  'tai2019-P75':
    '**SOA** = **S**tart **O**f **A**uthority: el **DNI de la zona** (servidor primario, responsable, número de serie y tiempos). A/AAAA son direcciones, MX correo y PTR la inversa.',

  // B4T09 · Seguridad perimetral y VPN
  'tai2025A-P78':
    '**DMZ** = **zona desmilitarizada**, la **tierra de nadie** entre dos fronteras: los servidores públicos van ahí, entre cortafuegos, lejos de la red interna.',
  'tai2025X-P77':
    '**WireGuard** = el «**guardián del cable**»: un túnel VPN de capa 3 que vive en el **kernel de Linux** como una interfaz más (wg0).',
  'tai2025X-PR3':
    'MACsec = **802.1AE**. Léelo como «**A**utentica y **E**ncripta» las tramas en la capa 2.',
  'tai2024A-P79':
    '**Honeypot** = **tarro de miel**: lo dejas a la vista para que el oso (el atacante) acuda y así **estudiarlo**.',
  'tai2024A-P80':
    '«**EMMA** **m**ira y **m**anda en la red»: visibilidad y control de la red. LUCÍA lleva incidentes, PILAR riesgos y MARÍA malware.',
  'tai2022-P77':
    '**Cautivo** = te **retiene** en una página hasta que aceptas o te identificas: la wifi del **hotel o del aeropuerto**.',
  'tai2022-P78':
    'Protocolos VPN reales: **PPTP, L2TP e IPsec** (y OpenVPN o WireGuard). «KSEC 1.1» es una sigla **inventada** que imita a IPsec.',
  'tai2022-PR5':
    'WPS, cuatro maneras de entrar: **teclear (PIN), pulsar (PBC), acercar (NFC) o enchufar (USB)**.',
  'tai2019-P78':
    'VPN de enlace: **PPTP, L2F y L2TP**. «P2TP» es un **cruce inventado** entre PPTP y L2TP.',

  // B4T10 · Redes de área local e inalámbricas
  'tai2025A-P79':
    'El **terminador** es el **tapón** al final del cable: **absorbe** la señal para que no **rebote** (reflexión) y vuelva como un eco.',
  'tai2025A-P80':
    '**PCP** = **P**riority **C**ode **P**oint: la **P** de **prioridad**. Son 3 bits → 2³ = **8 niveles**.',
  'tai2025X-P78':
    '**802.3 = Ethernet** (cable), **802.11 = Wi-Fi** (aire), **802.15.1 = Bluetooth**. «El 3 es el del cable».',
  'tai2024A-P57':
    'Trama normal: **1.500** bytes; trama **jumbo** (gigante): unos **9.000**, seis veces más.',
  'tai2024A-P59':
    'Todos al **centro** = **estrella**: los rayos salen del punto central (el switch).',
  'tai2024A-P65':
    'PoE va por orden alfabético: **af** (PoE) → **at** (PoE+) → **bt** (PoE++). El **último** es el de la **b**: 802.3**bt**.',
  'tai2024A-P66':
    '**802.11 = Wi-Fi**, con sus letras detrás (b, g, n, ac, ax...). «Los **dos unos** son dos antenas».',
  'tai2024A-PR3':
    '**802.1w** = **RSTP**, el **R**ápido: «**w**ow, qué rápido». 802.1D es el STP clásico y 802.1Q, las VLAN.',
  'tai2022-P71':
    'Nivel **3**, **red** = **router**: el que **enruta** por IP. Switch y puente son nivel 2 (MAC) y el hub, nivel 1.',
  'tai2022-P79':
    '**CSMA/CD**: **C**arrier **S**ense (escucho si hay **portadora**), **M**ultiple **A**ccess (hablamos todos) / **C**ollision **D**etection (detecto los **choques**). El Wi-Fi usa CA, de Avoidance: evitarlos.',
  'tai2022-PR1':
    '**SOHO** = **S**mall **O**ffice, **H**ome **O**ffice: la red de la **oficina pequeña o de casa**.',
  'tai2019-P70':
    'Seguridad wifi de menos a más: **WEP < WPA < WPA2 < WPA3**. WEP es el **abuelo** roto.',
  'tai2019-P71':
    'Wi-Fi 4 = **n**, Wi-Fi 5 = **ac**, **Wi-Fi 6 = ax** (y Wi-Fi 7 = be). De la **c** a la **x**: un paso más.',
  'tai2019-P79':
    '**Pico**net = red **pequeñita** (un maestro y sus esclavos). **Scatter**net = **dispersa**: varias piconets unidas.',
};
