// Lecciones de la ruta de Redes para los temas B4T04 (administración y
// monitorización de redes), B4T06 (comunicaciones) y B4T10 (redes locales):
// ejercicios al azar de PoE, Wi-Fi y cableado, dos de emparejar con la
// teoría, y dos prácticas de terminal: nmap, nc y tcpdump; SNMP y Nagios.

import { all, exists, fileContains, outputMatches, ran, ranCmd } from './_helpers.js';
import { drillGoal } from './_drillHelpers.js';
import { revisarNagios } from '../engine/terminal/netmon.js';

const instalados = (...pkgs) => (sh) => pkgs.every((p) => sh.packages.installed.includes(p));

export const rdLanPractica = {
  id: 'rd-lan-practica',
  type: 'drill',
  title: 'Practica: PoE, Wi-Fi y cableado',
  summary: 'Qué estándar PoE alimenta cada aparato, las generaciones de Wi-Fi y qué cable o transceptor pide cada velocidad.',
  exam: ['tai2019-S2-15', 'tai2022-S2R3', 'tai2024A-P65', 'tai2019-P71', 'tai2025X-S2R2', 'tai2022-S2-12', 'tai2019-P70', 'tai2024A-P66', 'tai2019-S2-16', 'tai2025X-P80', 'tai2024A-P70', 'tai2024A-P57'],
  body: `Tres familias de cifras que el examen pregunta casi todos los años y que solo se fijan practicando: cuánta potencia da cada versión de PoE, qué estándar IEEE hay detrás de cada Wi-Fi y qué cable o transceptor hace falta para cada velocidad.

## PoE: corriente por el cable de red
**PoE** (*Power over Ethernet*) lleva la alimentación eléctrica por el mismo cable de par trenzado que los datos, así que un teléfono IP, una cámara o un punto de acceso Wi-Fi no necesitan enchufe propio. Hay dos papeles:
- El **PSE** (*Power Sourcing Equipment*) es quien da la corriente: un **switch PoE** o un **inyector** intercalado en el cable.
- El **PD** (*Powered Device*) es el aparato que la recibe.

El **PoE activo** es el de los estándares IEEE: antes de dar corriente, el switch **negocia** con el aparato si es compatible y cuánta potencia necesita, así que no quema lo que se conecte por error. El **PoE pasivo** no se adhiere a ningún estándar IEEE: da siempre la misma tensión, sin preguntar. Los estándares activos son estos (el más reciente es el **802.3bt**, de 2018; el 802.3at es el anterior):

| Estándar | Nombre | En el switch (PSE) | En el aparato (PD) |
|---|---|---|---|
| IEEE 802.3af | PoE (tipo 1) | 15,4 W | 12,95 W |
| IEEE 802.3at | PoE+ (tipo 2) | 30 W | 25,5 W |
| IEEE 802.3bt | PoE++ tipo 3 | 60 W | 51 W |
| IEEE 802.3bt | PoE++ tipo 4 | 90 W | 71,3 W |

Dos trampas. La primera: la potencia que importa es la que **llega al aparato**, porque parte se pierde por el cable. Una sonda de 70 W necesita **802.3bt tipo 4**, que garantiza 71,3 W (supuesto de 2019; a veces se dice «hasta 100 W» para el tipo 4, por las cifras de los borradores). La segunda: **PoE++ es 802.3bt** y se divide en **tipo 3 y tipo 4**; los 25,5 W son de PoE+ (802.3at). Como el switch controla la corriente de cada puerto, desde él se puede **encender y apagar en remoto** lo que cuelga de ese puerto.

## Wi-Fi: generaciones y estándares
**IEEE 802.11** es la familia de estándares de las **redes inalámbricas** de área local (WLAN). En 2018 la Wi-Fi Alliance les puso nombres comerciales numerados, que son los que hay que saber traducir:

| Nombre | Estándar | Bandas |
|---|---|---|
| Wi-Fi 4 | IEEE 802.11n | 2,4 y 5 GHz |
| Wi-Fi 5 | IEEE 802.11ac | solo 5 GHz |
| Wi-Fi 6 | IEEE 802.11ax | 2,4 y 5 GHz (y 6 GHz en la variante Wi-Fi 6E) |
| Wi-Fi 7 | IEEE 802.11be | 2,4, 5 y 6 GHz |

En el supuesto de 2022 se preguntó qué estándar funciona a 2,4, 5 y 6 GHz, y la plantilla dio **802.11be** (Wi-Fi 7). Sobre las bandas: la de **2,4 GHz** llega más lejos y atraviesa mejor las paredes, pero tiene pocos canales y se **interfiere con Bluetooth** y los microondas, que usan la misma banda; la de **5 GHz** tiene más canales y más velocidad, pero **menos alcance**. En seguridad, **WEP** está roto desde hace años y es mucho **menos seguro que WPA2**; **WPA3** (2018) llegó, entre otras cosas, tras el ataque **KRACK** contra el saludo de cuatro pasos de WPA2.

## Cable de cobre: las categorías
La norma **ANSI/TIA-568** define las **categorías** del cable de par trenzado según la velocidad que soportan en un canal de 100 m:

| Categoría | Hasta |
|---|---|
| Cat 5e | 1 Gbps a 100 m |
| Cat 6 | 1 Gbps a 100 m; 10 Gbps solo en tramos cortos (hasta unos 55 m) |
| Cat 6A | 10 Gbps (10GBASE-T) a 100 m |
| Cat 8 | 25 o 40 Gbps, pero solo hasta 30 m: pensada para el CPD |

Para un enlace de cobre de unos **30 Gbps** hace falta **categoría 8** (supuesto de 2019). Las categorías **7 y 7A** no son de TIA-568 sino de la norma internacional **ISO/IEC 11801**, y en Ethernet tampoco pasan de 10 Gbps. (La pregunta de 2024 sobre qué categoría tiene 10.000 Mbps como tope se anuló.)

## Transceptores: SFP y QSFP
Los puertos de fibra de los switches no llevan el láser soldado: se enchufa un **transceptor**, un módulo que convierte la señal eléctrica en luz. Su formato indica la velocidad:

| Formato | Velocidad |
|---|---|
| SFP | 1 Gbps |
| SFP+ | 10 Gbps |
| SFP28 | 25 Gbps |
| QSFP+ | 40 Gbps |
| QSFP28 | 100 Gbps |

La **Q** viene de *quad*: el módulo agrupa **cuatro canales**. QSFP+ son 4 × 10 = **40 Gbps** (examen de 2025) y QSFP28, 4 × 25 = 100 Gbps.

## Y una cifra más: la trama jumbo
Una trama Ethernet normal lleva como mucho **1.500 bytes** de datos (la **MTU**, unidad máxima de transmisión). Las **tramas jumbo** (*jumbo frames*) llegan a unos **9.000 bytes** de carga útil: menos tramas para mover lo mismo, lo que alivia a los servidores en redes de almacenamiento. Solo funcionan si **todos** los equipos del camino las admiten.`,
  objectives: [drillGoal('poe', 4, 'Acierta 4 ejercicios de PoE'), drillGoal('wifi', 3, 'Acierta 3 de Wi-Fi'), drillGoal('cableado', 4, 'Acierta 4 de cable y transceptores')],
  hints: [],
};

export const rdLan = {
  id: 'rd-lan',
  type: 'match',
  title: 'Redes locales: topologías, acceso al medio y dispositivos',
  summary: 'Estrella, bus y sus terminadores, CSMA/CD y CSMA/CA, hub, switch, router y pasarela, piconet y scatternet. Empareja cada uno con lo que es.',
  leftTitle: 'Concepto',
  rightTitle: 'Qué es',
  exam: ['tai2024A-P59', 'tai2025A-P79', 'tai2022-P79', 'tai2022-P80', 'tai2024A-S2-5', 'tai2019-P79', 'tai2022-PR1', 'tai2024A-S2-9'],
  body: `Una **red de área local** (**LAN**, *Local Area Network*) une los equipos de un mismo edificio o campus. Para describirla hay que saber tres cosas: cómo están unidos los equipos (la **topología**), cómo se reparten el medio para no hablar a la vez (el **método de acceso**) y qué aparatos los interconectan.

## Topologías
La **topología física** es la forma en que se cablean los equipos:
- **Estrella**: todos los nodos se conectan **directamente a un nodo central**, hoy un switch. Si cae un cable, solo se pierde ese equipo; si cae el centro, cae todo. Es la de cualquier oficina (examen de 2024).
- **Bus**: todos cuelgan de **un único cable** común (el Ethernet antiguo de cable coaxial). En los dos extremos del bus van unos **terminadores**, resistencias que **absorben la señal al llegar al final** para que no **rebote** (se refleje) y choque con las siguientes (examen de 2025).
- **Anillo**: cada nodo se une al siguiente hasta cerrar el círculo, y los datos dan la vuelta (Token Ring, FDDI).
- **Malla**: hay varios caminos entre los nodos, así que si se corta uno el tráfico sigue por otro. Es la de las redes troncales.
- **Árbol**: estrellas colgadas unas de otras, en jerarquía.

## Métodos de acceso al medio
Si dos equipos transmiten a la vez por un medio compartido, sus señales se mezclan: es una **colisión**. Para evitarlas:
- **CSMA/CD** (*Carrier Sense Multiple Access with Collision Detection*): **acceso múltiple con detección de portadora y detección de colisiones**. Cada equipo escucha antes de hablar («detección de portadora») y, si aun así detecta una colisión, para y lo reintenta tras una espera al azar. Es el método de **Ethernet** (IEEE 802.3) clásico; con switches y enlaces dúplex completos ya no hay colisiones (examen de 2022).
- **CSMA/CA** (*Collision Avoidance*): en vez de detectar las colisiones, intenta **evitarlas**, porque una antena no puede escuchar mientras emite. Es el de **Wi-Fi** (IEEE 802.11).

## Dispositivos de interconexión
- **Hub** (concentrador): trabaja en la capa 1 (física) y **repite** lo que le llega **por todos los puertos**. Todos comparten un único dominio de colisión.
- **Switch** (conmutador): capa 2 (enlace). Aprende en qué puerto está cada **dirección MAC** y envía cada trama **solo** al puerto de su destino.
- **Puente** (*bridge*): también capa 2, une **dos segmentos** de LAN filtrando: el tráfico local se queda local y solo pasa al otro lado lo que va allí. (La pregunta de 2022 sobre esto se anuló, porque switch y puente hacen eso mismo.)
- **Router** (encaminador): capa 3 (red). Une **redes IP distintas** y decide el camino de cada paquete.
- **Pasarela** (*gateway*): une redes de **tecnologías o protocolos distintos**, traduciendo entre ellas. Para conectar las cámaras de un circuito cerrado sobre **coaxial** a la LAN Ethernet hace falta una pasarela (supuesto de 2024).

## Bluetooth: piconet y scatternet
Bluetooth forma redes de área personal muy pequeñas. Una **piconet** es un dispositivo principal con hasta **siete** secundarios activos. Una **scatternet** es un **grupo de piconets** interconectadas, porque algún dispositivo participa en varias a la vez (examen de 2019).

## Dos más
- **SOHO** (*Small Office, Home Office*): la red de una **pequeña oficina u oficina en casa**, con un router que hace de todo (examen de 2022).
- **El LED de la tarjeta de red**: en muchas tarjetas, el verde indica enlace a la velocidad máxima (1 Gbps) y el **naranja**, que el enlace se ha negociado a **menos velocidad** de la que permite la red (10 o 100 Mbps), por ejemplo por un cable de categoría baja (supuesto de 2024).`,
  pairs: [
    { left: 'Estrella', right: 'Todos los nodos conectados directamente a un nodo central' },
    { left: 'Bus', right: 'Todos los nodos cuelgan de un único cable común' },
    { left: 'Terminador', right: 'Absorbe la señal en el extremo del bus para que no rebote' },
    { left: 'Anillo', right: 'Cada nodo se une al siguiente hasta cerrar el círculo' },
    { left: 'Malla', right: 'Varios caminos entre los nodos: si se corta uno, se sigue por otro' },
    { left: 'CSMA/CD', right: 'Acceso múltiple con detección de portadora y de colisiones (Ethernet)' },
    { left: 'CSMA/CA', right: 'Acceso múltiple que intenta evitar las colisiones (Wi-Fi)' },
    { left: 'Hub', right: 'Repite lo que recibe por todos sus puertos (capa 1)' },
    { left: 'Switch', right: 'Envía cada trama solo al puerto de su MAC de destino (capa 2)' },
    { left: 'Router', right: 'Une redes IP distintas y elige el camino de cada paquete (capa 3)' },
    { left: 'Pasarela (gateway)', right: 'Une redes de tecnologías distintas, como coaxial y Ethernet' },
    { left: 'Scatternet', right: 'Un grupo de piconets de Bluetooth interconectadas' },
    { left: 'SOHO', right: 'Small Office, Home Office: la red de una oficina pequeña o en casa' },
    { left: 'LED naranja', right: 'La tarjeta enlaza a menos velocidad de la que permite la red' },
  ],
};

export const rdComunicaciones = {
  id: 'rd-comunicaciones',
  type: 'match',
  title: 'Comunicaciones: conmutación, multiplexación y tecnologías',
  summary: 'Circuitos y paquetes, CDMA y OFDM, MPLS y VPLS, LPWAN, H.323 y H.245, SIP tras NAT, la UIT, el plenum y la fibra plástica.',
  leftTitle: 'Término',
  rightTitle: 'Qué es',
  exam: ['tai2025A-P72', 'tai2025X-S2R1', 'tai2025X-P69', 'tai2024A-P71', 'tai2025A-PR5', 'tai2025X-P70', 'tai2024A-S2-17', 'tai2022-P75', 'tai2025X-P68', 'tai2022-P72'],
  body: `El tema de comunicaciones mezcla cómo viaja la información por una red (conmutación y multiplexación), las tecnologías de las redes de operador y de IoT, la voz sobre IP y algo de cableado. Lo que sigue es lo que se ha preguntado.

## Conmutación: circuitos o paquetes
**Conmutar** es decidir por dónde va la información entre los nodos de una red.
- En la **conmutación de circuitos** se establece un **camino dedicado y exclusivo** entre los dos extremos antes de empezar, y se mantiene reservado toda la comunicación aunque nadie hable. Es la telefonía clásica (examen de 2025).
- En la **conmutación de paquetes**, los datos se trocean en **paquetes** que comparten los enlaces con los de otros usuarios. Cada nodo **almacena y reenvía** cada paquete, y cada uno puede seguir **una ruta distinta**. Aprovecha mucho mejor el ancho de banda: es Internet. (En el examen, esas tres características eran las opciones falsas sobre los circuitos.)

## Multiplexación: varias señales por un medio
**Multiplexar** es enviar varias comunicaciones a la vez por el mismo medio:
- **FDM** (por división de **frecuencia**): cada una en su banda de frecuencias, como las emisoras de radio. En la fibra, su equivalente es **WDM**, con una **longitud de onda** (un color de luz) por canal.
- **TDM** (por división de **tiempo**): cada una habla por turnos, en su ranura de tiempo.
- **CDMA** (por división de **código**): todas comparten **la misma banda a la vez**, pero cada usuario lleva un **código** propio, una secuencia de bits llamada ***chips***, que permite al receptor separar su señal de las demás (supuesto de 2025).
- **OFDM**: reparte los datos en muchas **subportadoras ortogonales** (que no se interfieren). Es la base de Wi-Fi y 4G/5G.

No hay que confundirlas con **CSMA**, que no es multiplexación sino un método de acceso: **escuchar si el medio está libre antes de transmitir**.

## Redes de operador: MPLS y VPLS
- **MPLS** (*Multiprotocol Label Switching*): los routers del operador reenvían los paquetes mirando una **etiqueta** corta que se les pone a la entrada, en vez de la dirección IP completa.
- **VPLS** (*Virtual Private LAN Service*): sobre MPLS, une **redes Ethernet geográficamente dispersas** como si fueran una sola LAN, compartiendo **un mismo dominio de difusión** (examen de 2025). En esa pregunta, las otras opciones describían MPLS, IPsec y BGP.

## IoT: LPWAN y Bluetooth LE
Las **LPWAN** (*Low Power Wide Area Network*) son redes de **largo alcance y bajo consumo** para sensores que envían pocos datos durante años con una pila: **LoRaWAN**, **Sigfox** y **NB-IoT** (la versión para IoT de la red móvil). **Bluetooth LE** (*Low Energy*) también es de bajo consumo, pero de **corto alcance**: no es LPWAN (examen de 2024).

Bluetooth LE trabaja en la banda de 2,4 GHz con **40 canales**: 3 de anuncio primarios y 37 más. El **Extended Advertising** de Bluetooth 5.0 empieza el anuncio en los 3 primarios y sigue en los otros 37, así que usa los **40** (examen de 2025).

## Voz y vídeo sobre IP
- **H.323** es la familia de normas de la **UIT** para comunicación multimedia por redes de paquetes. Dentro de ella, **H.225.0** se encarga de la señalización de las llamadas y **H.245** es el **protocolo de control**: negocia qué sabe hacer cada terminal y abre los canales de audio y vídeo (examen de 2025).
- **SIP** es el protocolo de señalización de la VoIP actual. Escribe **direcciones IP dentro de sus mensajes**, y el **NAT** del router de salida a Internet las cambia en las cabeceras pero no dentro del mensaje. Resultado: con usuarios externos, la llamada se corta, se congela o va en un solo sentido, y entre internos no pasa nada (supuesto de 2024). Se arregla con un SBC (*Session Border Controller*) o con mecanismos como STUN e ICE.

## Organismos
- La **UIT** (*ITU*, Unión Internacional de Telecomunicaciones) es el **organismo especializado de la ONU** que regula las telecomunicaciones entre administraciones y operadores, y publica las recomendaciones de la serie H o G (examen de 2022).
- El **IEEE** hace los estándares de redes locales (802.3, 802.11); la **TIA**, los de cableado (568, 942); la **ICANN** coordina los nombres de dominio y las direcciones IP.

## Cableado: plenum y fibra plástica
- Según **ANSI/TIA-942-B** (la norma de los CPD), el **plenum** es un **compartimento conectado a uno o más conductos de aire** que forma parte del sistema de distribución del aire, como el hueco del falso techo o del suelo técnico. Por ahí solo puede ir cable de tipo *plenum*, que apenas da humo si arde (examen de 2025).
- La **fibra óptica plástica** (**POF**) se hace de **polimetilmetacrilato** (PMMA) y tiene un **núcleo mucho mayor** que la de vidrio, de alrededor de 1 mm: es flexible, barata y fácil de instalar, aunque solo sirve para distancias cortas. Lo falso en el examen de 2022 era que tuviera el núcleo menor.`,
  pairs: [
    { left: 'Conmutación de circuitos', right: 'Camino dedicado y exclusivo durante toda la comunicación' },
    { left: 'Conmutación de paquetes', right: 'Cada paquete puede seguir una ruta distinta por enlaces compartidos' },
    { left: 'CDMA', right: 'Cada usuario lleva un código (chips) y todos comparten la misma banda' },
    { left: 'OFDM', right: 'Reparte los datos en muchas subportadoras ortogonales' },
    { left: 'TDM', right: 'Cada comunicación transmite por turnos, en su ranura de tiempo' },
    { left: 'WDM', right: 'Una longitud de onda de luz por canal en la fibra' },
    { left: 'MPLS', right: 'Reenvía los paquetes según una etiqueta, no por la IP' },
    { left: 'VPLS', right: 'Une redes Ethernet dispersas en un mismo dominio de difusión' },
    { left: 'LoRaWAN', right: 'LPWAN: largo alcance y bajo consumo para sensores' },
    { left: 'Bluetooth LE', right: 'Bajo consumo pero corto alcance; 40 canales en 2,4 GHz' },
    { left: 'H.245', right: 'Protocolo de control de la comunicación multimedia en H.323' },
    { left: 'SIP tras NAT', right: 'Llamadas que se cortan o congelan solo con usuarios externos' },
    { left: 'UIT (ITU)', right: 'Organismo de la ONU especializado en telecomunicaciones' },
    { left: 'Plenum', right: 'Compartimento conectado a conductos de aire, como el falso techo' },
    { left: 'POF', right: 'Fibra de plástico (PMMA) con un núcleo de alrededor de 1 mm' },
  ],
};

export const rdMonitor = {
  id: 'rd-monitor',
  type: 'terminal',
  title: 'Ver qué pasa en la red: nmap, nc y tcpdump',
  summary: 'Escanear los puertos de un servidor, comprobar si un puerto concreto está abierto y capturar el tráfico de una interfaz en un fichero.',
  exam: ['tai2019-P58', 'tai2019-S2R2', 'tai2022-S2-15'],
  body: `Cuando algo de la red no funciona, hay tres preguntas que se hacen siempre: ¿qué servicios ofrece ese servidor?, ¿llego a este puerto concreto?, ¿qué está pasando de verdad por el cable? En RHEL se responden con **nmap**, **nc** y **tcpdump**. Vas a usarlas en **web01**, que tiene una segunda tarjeta, **eth1**, en la Subred de Aplicaciones.

## Instalar las herramientas
nmap y tcpdump no vienen en una instalación mínima de RHEL. Se instalan con el gestor de paquetes (necesita root):
\`\`\`
sudo dnf install -y nmap tcpdump
\`\`\`

## nmap: qué puertos tiene abiertos un servidor
**nmap** (*network mapper*) es el escáner de puertos de referencia: prueba a conectar con los puertos de un equipo y dice en qué **estado** está cada uno: **open** (hay un servicio escuchando), **closed** (el equipo responde que no hay nada) o **filtered** (un cortafuegos se traga la prueba). Es la respuesta a «¿qué usaría en Linux para saber qué puertos tiene abiertos un servidor?» (examen de 2019; ntpq es de NTP y traceroute muestra la ruta de los paquetes).
\`\`\`
nmap db01                     # los 1.000 puertos más comunes
nmap -p 22,80,3306 db01       # solo esos
nmap -sV -p 3306 db01         # y qué programa y versión hay detrás
nmap -sn 10.30.20.0/24        # qué equipos de la red responden, sin mirar puertos
\`\`\`
\`-sV\` (*version detection*) habla con cada servicio para identificarlo: así se descubre, por ejemplo, una versión de MySQL que hay que actualizar. Escanear equipos ajenos sin permiso puede ser delito: nmap es para tu red.

## nc: ¿está abierto este puerto?
Si solo quieres saber si **un** puerto acepta conexiones, **nc** (*netcat*) es más directo: intenta conectar y te lo dice. El orden es **primero la IP y luego el puerto**, separados por un espacio:
\`\`\`
nc -v 10.0.4.22 422
\`\`\`
\`-v\` (*verbose*) cuenta el resultado: «Connected to…» si está abierto, «Connection refused» si no hay nada escuchando y «TIMEOUT» si un cortafuegos lo bloquea. Con \`-z\` solo comprueba, sin dejar la conexión abierta. Las formas \`10.0.4.22:422\`, \`-port 422\` o con el puerto delante son las opciones falsas del supuesto de 2019.

## tcpdump: capturar el tráfico
**tcpdump** captura los paquetes que pasan por una interfaz de red. Como lee todo el tráfico, **necesita root**.
\`\`\`
sudo tcpdump -i eth1 -c 20                  # muestra 20 paquetes de eth1
sudo tcpdump -i eth1 -w fichero.out         # los guarda en un fichero
tcpdump -n -r fichero.out port 443          # lee la captura y filtra el HTTPS
\`\`\`
- \`-i\` elige la **interfaz** (\`-i any\`, todas). \`tcpdump -D\` las lista.
- \`-w\` **escribe** los paquetes en bruto en un fichero, en formato *pcap*, para analizarlos después con calma, con \`tcpdump -r\` o con **Wireshark**. Es la respuesta del supuesto de 2022: \`tcpdump -i eth1 -w fichero.out\`. (En tcpdump, \`-o\` no es la opción de escritura. \`snoop\` es el capturador equivalente de Solaris, y en él es al revés: la interfaz se indica con \`-d\` y el fichero con \`-o\`, por ejemplo \`snoop -d eth1 -o fichero.out\`.)
- \`-c N\` para tras N paquetes; sin ella, captura hasta pulsar Ctrl+C.
- \`-n\` no traduce IPs ni puertos a nombres (más rápido y más claro).
- Al final se puede poner un **filtro**: \`host 10.30.20.30\`, \`port 443\`, \`tcp\`, \`udp\`, \`icmp\`, unidos con \`and\`.`,
  setup: {
    setup: (sh) => {
      sh.net.ifaces.push({ name: 'eth1', addr: '172.19.60.10/24' });
      sh.net.routes.push({ dest: '172.19.60.0/24', dev: 'eth1', src: '172.19.60.10' });
      sh.net.remote['10.0.4.22'] = { name: 'intercambio', ports: [422] };
      sh.net.remote['10.30.20.30'].versions = { 3306: 'MySQL 8.0.36' };
    },
  },
  objectives: [
    { label: 'Instala nmap y tcpdump con dnf', check: instalados('nmap', 'tcpdump') },
    { label: 'Descubre con nmap qué puertos tiene abiertos db01', check: all(ranCmd('nmap', (a) => a.some((x) => /^(db01|10\.30\.20\.30)$/.test(x))), outputMatches(/3306\/tcp\s+open/)) },
    { label: 'Averigua con nmap -sV qué versión de MySQL tiene db01', check: outputMatches(/3306\/tcp\s+open\s+mysql\s+MySQL 8\.0\.36/) },
    { label: 'Comprueba con nc -v que el puerto 422 de 10.0.4.22 ya está abierto', check: all(ranCmd('nc', (a) => a.includes('10.0.4.22') && a.includes('422') && a.some((x) => /^-\w*v/.test(x))), outputMatches(/Connected to 10\.0\.4\.22:422/)) },
    { label: 'Captura el tráfico de eth1 en el fichero fichero.out', check: all(ranCmd('tcpdump', (a) => a.includes('eth1') && a.includes('-w')), exists('/home/alumno/fichero.out', 'file')) },
    { label: 'Lee la captura y quédate solo con el tráfico HTTPS (puerto 443)', check: all(ranCmd('tcpdump', (a) => a.includes('-r') && a.includes('443')), outputMatches(/\.443 [>:]|\.https [>:]|> [\d.]+\.(443|https):/)) },
  ],
  hints: [
    'sudo dnf install -y nmap tcpdump',
    'nmap db01 · nmap -sV -p 3306 db01',
    'nc -v 10.0.4.22 422 (primero la IP y luego el puerto)',
    'sudo tcpdump -i eth1 -c 20 -w fichero.out · tcpdump -n -r fichero.out port 443',
  ],
  curiosity: 'El formato pcap de tcpdump es de 1987, del Lawrence Berkeley Laboratory, y sigue siendo el estándar: Wireshark, Suricata o Zeek leen las mismas capturas.',
};

const SWITCH_MIB = {
  sysDescr: 'Cisco IOS Software, C2960X Software (C2960X-UNIVERSALK9-M), Version 15.2(7)E7',
  sysObjectID: 'SNMPv2-SMI::enterprises.9.1.1208',
  sysUpTime: 812345678,
  sysContact: 'cau@tai.local',
  sysName: 'sw-planta1',
  sysLocation: 'Edificio A, planta 1, armario 2',
  ifaces: [
    { descr: 'GigabitEthernet1/0/1', speed: 1000000000, inOctets: 1823998112, inErrors: 0, outOctets: 2988120034 },
    { descr: 'GigabitEthernet1/0/2', speed: 1000000000, oper: 2, inOctets: 0, inErrors: 0, outOctets: 0 },
    { descr: 'GigabitEthernet1/0/3', speed: 100000000, inOctets: 381223990, inErrors: 18234, outOctets: 120993381 },
    { descr: 'GigabitEthernet1/0/4', speed: 1000000000, inOctets: 912238100, inErrors: 2, outOctets: 733120998 },
  ],
};
const ROUTER_MIB = {
  sysDescr: 'Cisco IOS XE Software, ISR4331, Version 17.9.4a',
  sysObjectID: 'SNMPv2-SMI::enterprises.9.1.1861',
  sysUpTime: 2398877123,
  sysContact: 'redes@tai.local',
  sysName: 'rt-core',
  sysLocation: 'CPD, bastidor R3',
  ifaces: [
    { descr: 'GigabitEthernet0/0/0', speed: 1000000000, inOctets: 3887712001, outOctets: 2911200987 },
    { descr: 'GigabitEthernet0/0/1', speed: 1000000000, inOctets: 1299388120, outOctets: 3001228776 },
  ],
};

const NAGIOS = '/usr/local/nagios';
const nagiosFiles = {
  [`${NAGIOS}/bin/nagios`]: { content: '(binario de Nagios Core 4.4.6)', mode: '755', owner: 'root' },
  [`${NAGIOS}/etc/nagios.cfg`]: `# Configuración principal de Nagios Core
log_file=${NAGIOS}/var/nagios.log
cfg_file=${NAGIOS}/etc/objects/commands.cfg
cfg_file=${NAGIOS}/etc/objects/timeperiods.cfg
cfg_file=${NAGIOS}/etc/objects/localhost.cfg
cfg_file=${NAGIOS}/etc/objects/profesores.cfg
check_external_commands=1
`,
  [`${NAGIOS}/etc/objects/commands.cfg`]: `define command {
    command_name    check-host-alive
    command_line    $USER1$/check_ping -H $HOSTADDRESS$ -w 3000.0,80% -c 5000.0,100% -p 5
}

define command {
    command_name    check_ping
    command_line    $USER1$/check_ping -H $HOSTADDRESS$ -w $ARG1$ -c $ARG2$ -p 5
}

define command {
    command_name    check_ssh
    command_line    $USER1$/check_ssh $ARG1$ $HOSTADDRESS$
}

define command {
    command_name    check_http
    command_line    $USER1$/check_http -I $HOSTADDRESS$ $ARG1$
}

define command {
    command_name    check_local_disk
    command_line    $USER1$/check_disk -w $ARG1$ -c $ARG2$ -p $ARG3$
}
`,
  [`${NAGIOS}/etc/objects/timeperiods.cfg`]: `define timeperiod {
    timeperiod_name 24x7
    alias           Siempre
    monday          00:00-24:00
    tuesday         00:00-24:00
    wednesday       00:00-24:00
    thursday        00:00-24:00
    friday          00:00-24:00
    saturday        00:00-24:00
    sunday          00:00-24:00
}
`,
  [`${NAGIOS}/etc/objects/localhost.cfg`]: `define host {
    host_name       localhost
    alias           web01
    address         127.0.0.1
    check_command   check-host-alive
}

define service {
    host_name           localhost
    service_description PING
    check_command       check_ping!100.0,20%!500.0,60%
}

define service {
    host_name           localhost
    service_description SSH
    check_command       check_ssh
}

define service {
    host_name           localhost
    service_description Disco raiz
    check_command       check_local_disk!20%!10%!/
}
`,
  [`${NAGIOS}/etc/objects/profesores.cfg`]: `# Web de profesores (https://profesores.es)
define host {
    host_name       profesores
    alias           Portal de profesores
    address         profesores.es
    check_command   check-host-alive
}

define service {
    host_name           profesores-web
    service_description HTTPS
    check_command       check_http!-S -u /
}
`,
};

// La última comprobación de Nagios salió bien y después se reinició.
const nagiosReiniciado = (sh) => {
  const okAt = sh.log.findLastIndex((e) => /Things look okay/.test(e.out));
  if (okAt < 0 || revisarNagios(sh).errores?.length) return false;
  return sh.log.slice(okAt + 1).some((e) => e.code === 0 && e.cmds.some((a) => (a[0] === 'sudo' ? a.slice(1) : a)[0] === 'systemctl' && a.includes('restart') && a.some((x) => /^nagios(\.service)?$/.test(x))));
};

export const rdSnmp = {
  id: 'rd-snmp',
  type: 'terminal',
  title: 'Gestionar la red: SNMP y Nagios',
  summary: 'Preguntar a un switch por SNMP (MIB, OID, GetBulk, v2c y v3) y comprobar la configuración de Nagios antes de reiniciarlo.',
  exam: ['tai2019-P65', 'tai2022-P68', 'tai2025X-S2R3', 'tai2022-P67', 'tai2024A-S2R4'],
  body: `Con decenas de switches, routers y servidores no se puede entrar en cada uno a mirar si va bien. Para eso están los **protocolos de gestión de red**, que permiten consultar el estado de cada equipo desde un puesto central, y las **herramientas de monitorización**, que lo hacen solas cada pocos minutos y avisan cuando algo falla. Vas a usar las dos cosas desde **web01**.

## SNMP en cuatro ideas
**SNMP** (*Simple Network Management Protocol*) es el protocolo de gestión de las redes TCP/IP. En el mundo OSI, su equivalente es **CMIP** (*Common Management Information Protocol*): si el examen pregunta qué protocolo «se utiliza para administrar dispositivos de una red» y no está SNMP entre las opciones, es CMIP (examen de 2022; SMTP, DNS y FTP no gestionan nada).
1. Hay un **gestor** (*manager*), el puesto o programa que pregunta, y un **agente** en cada equipo gestionado, que responde. Las consultas van al **puerto UDP 161** del agente; los avisos que el agente envía por su cuenta, las ***traps***, llegan al **UDP 162** del gestor.
2. Lo que se puede consultar de un equipo son **objetos**, y cada uno tiene un **OID** (*Object IDentifier*): una ruta numérica en un árbol mundial, como \`1.3.6.1.2.1.1.5\` (sysName, el nombre del equipo). El conjunto de OID que tiene disponible un dispositivo es su **MIB** (*Management Information Base*), la respuesta del supuesto de 2025 (MIR, *OID Database* y *OID Group* no existen).
3. Los objetos simples llevan la instancia **.0** al final: se pide \`sysName.0\`, no \`sysName\`. Los de tabla llevan el número de fila: \`ifDescr.3\` es el nombre de la interfaz 3 y \`ifInErrors.3\`, sus errores de entrada.
4. Las operaciones (PDU) son: **Get** (dame este objeto), **GetNext** (dame el siguiente, para recorrer), **GetBulk** (dame muchos de una vez, añadida en SNMPv2 para **recuperar tablas grandes** sin cientos de peticiones: la respuesta de 2022), **Set** (cambia un valor), **Response** (la respuesta del agente) y **Trap**/**Inform** (avisos).

## Versiones: v1, v2c y v3
- **SNMPv1** y **v2c** se protegen solo con la **comunidad**, una especie de contraseña que viaja **en claro**: cualquiera que capture el tráfico la ve.
- **SNMPv3** es la **última versión** (no hay v4 ni v5: examen de 2019) y añade seguridad de verdad por usuario: **autenticación** (\`-a SHA -A clave\`) y **cifrado** (\`-x AES -X clave\`). Los tres niveles son *noAuthNoPriv*, *authNoPriv* y **authPriv** (las dos cosas), que es el que exige el ENS.

Con el paquete net-snmp-utils:
\`\`\`
snmpget  -v 2c -c tai-lectura sw-planta1 sysName.0
snmpwalk -v 2c -c tai-lectura sw-planta1 system
snmpbulkwalk -v 2c -c tai-lectura sw-planta1 ifInErrors
snmpget -v 3 -u monitor -l authPriv -a SHA -A clave -x AES -X clave rt-core sysUpTime.0
\`\`\`
\`snmpwalk\` recorre todo lo que cuelga de un OID con GetNext, de uno en uno; \`snmpbulkwalk\` hace lo mismo con GetBulk. Si la comunidad es incorrecta, el agente no contesta y sale «Timeout: No Response».

## Gestión de red según OSI: FCAPS
El modelo OSI divide la gestión de una red en cinco áreas, con el acrónimo **FCAPS**: **F**allos (*Fault*), **C**onfiguración, **C**ontabilidad (*Accounting*), **P**restaciones o rendimiento (*Performance*) y **S**eguridad. El almacenamiento **no** es una de ellas (examen de 2025).

## Nagios: comprobar antes de reiniciar
**Nagios** es el clásico de la monitorización: cada pocos minutos ejecuta **comprobaciones** (*plugins* como \`check_ping\` o \`check_http\`) contra los **hosts** y **servicios** que tiene definidos y avisa si alguno falla. Su configuración son ficheros de texto con bloques \`define host { … }\`, \`define service { … }\` y \`define command { … }\`, enlazados desde \`nagios.cfg\`.

Un error en esos ficheros (un servicio que apunta a un host que no existe, una orden mal escrita) hace que Nagios **no arranque**. Por eso, antes de reiniciarlo, se comprueba la configuración con:
\`\`\`
nagios -v /usr/local/nagios/etc/nagios.cfg
\`\`\`
Es el *pre-flight check*: lee todo, lo valida y acaba con «Total Errors» y, si no hay ninguno, «Things look okay». Es la respuesta del supuesto de 2024 (\`systemctl status nagios\` solo dice si el servicio está en marcha, no si su configuración es correcta). Corregido el error, ya se puede reiniciar: \`sudo systemctl restart nagios\`.`,
  setup: {
    files: {
      '/home/alumno/LEEME.txt': `Equipos de red de la planta 1
- sw-planta1 (10.30.16.2): switch de acceso. SNMP v2c, comunidad de solo lectura: tai-lectura
- rt-core (10.30.16.254): router del CPD. Solo admite SNMPv3 con autenticación y cifrado (ver snmpv3.txt)
`,
      '/home/alumno/snmpv3.txt': `Credenciales SNMPv3 de rt-core (nivel authPriv)
usuario:        monitor
autenticación:  SHA, clave Vigila-Red-2026
cifrado:        AES, clave Cifra-Red-2026
`,
      ...nagiosFiles,
    },
    services: { nagios: { description: 'Nagios Core 4.4.6', active: true, enabled: true } },
    setup: (sh) => {
      sh.packages.installed.push('net-snmp-utils');
      sh.net.remote['10.30.16.2'] = { name: 'sw-planta1', ports: [22], snmp: { community: 'tai-lectura', mib: SWITCH_MIB } };
      sh.net.remote['10.30.16.254'] = { name: 'rt-core', ports: [22], snmp: { v3: { user: 'monitor', level: 'authPriv', auth: 'SHA', authPass: 'Vigila-Red-2026', priv: 'AES', privPass: 'Cifra-Red-2026' }, mib: ROUTER_MIB } };
    },
  },
  objectives: [
    { label: 'Pide al switch sw-planta1 su nombre (sysName.0) con SNMPv2c', check: all(ranCmd('snmpget', (a) => a.includes('2c') || a.includes('-v2c')), outputMatches(/sysName\.0 = STRING: sw-planta1/)) },
    { label: 'Recorre con snmpwalk el grupo system del switch', check: all(ranCmd('snmpwalk'), outputMatches(/sysLocation\.0 = STRING/)) },
    { label: 'Saca con GetBulk (snmpbulkwalk) los errores de entrada de todas sus interfaces', check: all((sh) => (sh.snmpLog ?? []).some((r) => r.pdu === 'GETBULK' && r.ok), outputMatches(/ifInErrors\.3 = Counter32: 18234/)) },
    { label: 'Apunta en incidencia.txt el nombre (ifDescr) de la interfaz con errores', check: fileContains('/home/alumno/incidencia.txt', /GigabitEthernet1\/0\/3/) },
    { label: 'Consulta el router rt-core por SNMPv3 con autenticación y cifrado', check: (sh) => (sh.snmpLog ?? []).some((r) => r.host === '10.30.16.254' && r.version === '3' && r.nivel === 'authPriv' && r.ok) },
    { label: 'Comprueba la configuración de Nagios y déjala sin errores', check: all(ran(/^nagios\s+-v\b/), outputMatches(/Things look okay/)) },
    { label: 'Reinicia Nagios con la configuración ya corregida', check: nagiosReiniciado },
  ],
  hints: [
    'cat LEEME.txt · snmpget -v 2c -c tai-lectura sw-planta1 sysName.0',
    'snmpwalk -v 2c -c tai-lectura sw-planta1 system · snmpbulkwalk -v 2c -c tai-lectura sw-planta1 ifInErrors',
    'snmpget -v 2c -c tai-lectura sw-planta1 ifDescr.3 · echo GigabitEthernet1/0/3 > incidencia.txt',
    'snmpget -v 3 -u monitor -l authPriv -a SHA -A Vigila-Red-2026 -x AES -X Cifra-Red-2026 rt-core sysUpTime.0',
    "nagios -v /usr/local/nagios/etc/nagios.cfg · sudo sed -i 's/profesores-web/profesores/' /usr/local/nagios/etc/objects/profesores.cfg · sudo systemctl restart nagios",
  ],
  curiosity: 'Los OID de los fabricantes cuelgan de 1.3.6.1.4.1 («enterprises»): el 9 es Cisco, por eso el sysObjectID del switch empieza por enterprises.9. Cualquier organización puede pedir su número a la IANA, gratis.',
};

export const rdGestion = {
  id: 'rd-gestion',
  type: 'match',
  title: 'Gestión de red y de dispositivos: monitorización, MDM e ITSM',
  summary: 'Nagios, Check_MK y Datadog; BYOD, COPE, enrolamiento y Jamf Now; Remedy como ITSM. Empareja cada uno con lo que es.',
  leftTitle: 'Nombre',
  rightTitle: 'Qué es',
  exam: ['tai2022-S2-4', 'tai2025X-P58', 'tai2025X-P71', 'tai2019-P76', 'tai2024A-S2-14', 'tai2025X-P65', 'tai2025X-P66'],
  body: `Administrar la red de un organismo no es solo configurar equipos: hay que **vigilar** que todo funcione, **controlar** los móviles y portátiles que se conectan y **gestionar** las incidencias de los usuarios. Cada cosa tiene sus herramientas, y el examen pregunta por sus nombres.

## Monitorización
Un sistema de **monitorización** comprueba sin parar que los equipos y servicios responden y avisa cuando algo falla o va lento.
- **Nagios**: el clásico de código abierto. Ejecuta comprobaciones (*plugins*) y avisa; en los equipos Linux remotos se apoya en un agente, **NRPE**. Su configuración se valida con \`nagios -v\` (lo practicas en «Gestionar la red: SNMP y Nagios»).
- **Check_MK** (hoy **Checkmk**): nació como complemento de Nagios y es un sistema completo de **monitorización para Linux** (supuesto de 2022). En esa pregunta, **Nagstamon** era una trampa: solo es un pequeño visor de escritorio de las alertas de Nagios; Jenkins es integración continua y «Reddis» no existe (Redis es una base de datos en memoria).
- **Zabbix**: otra plataforma libre muy extendida, con agentes y plantillas.
- **Datadog**: plataforma comercial **en la nube** (SaaS) de **monitorización y seguridad**, que entre sus servicios incluye la **monitorización del rendimiento de aplicaciones** (**APM**) (examen de 2025; Voldemort y Cockroach son bases de datos).
- **Prometheus** recoge métricas y **Grafana** las dibuja en paneles.

Toda esta vigilancia encaja en las cinco áreas de gestión de red de OSI, **FCAPS**: **F**allos, **C**onfiguración, **C**ontabilidad (*Accounting*), **P**restaciones y **S**eguridad. El almacenamiento no es una de ellas (examen de 2025).

## Gestión de dispositivos móviles (MDM)
Un **MDM** (*Mobile Device Management*) administra de forma centralizada los móviles y tabletas de la organización: les instala aplicaciones y configuración, obliga a usar PIN y cifrado, y si uno se pierde lo **bloquea o borra en remoto**.
- **Enrolar** un móvil es darlo de alta en el MDM y **emparejarlo con su usuario**, para que a partir de ahí se pueda gestionar (supuesto de 2024). No es meter la SIM ni restaurarlo de fábrica.
- Según **de quién es el aparato**, hay cuatro modalidades:
  - **BYOD** (*Bring Your Own Device*): el usuario trabaja con **su propio dispositivo personal** (examen de 2019).
  - **CYOD** (*Choose Your Own Device*): la organización ofrece un catálogo y el usuario elige.
  - **COPE** (*Corporate Owned, Personally Enabled*): el aparato es de la organización, pero se permite un uso personal.
  - **COBO** (*Corporate Owned, Business Only*): de la organización y solo para trabajar.
- Productos: **Jamf Now** es un MDM **exclusivo para dispositivos Apple** (examen de 2025); Microsoft **Intune**, Citrix Endpoint Management, Miradore o Scalefusion son **multiplataforma**.

## Gestión de servicios TI (ITSM)
La **gestión de servicios de TI** (**ITSM**, *IT Service Management*) organiza cómo el departamento atiende a los usuarios: registrar cada **incidencia** y cada **petición**, priorizarlas, asignarlas, cumplir los plazos acordados y llevar el catálogo de servicios, normalmente siguiendo **ITIL**. Las herramientas ITSM son el «sistema de tiques» del CAU: **BMC Remedy** (hoy **BMC Helix**), **ServiceNow**, **GLPI** u **OTRS**. En el examen de 2025, la ITSM era **Remedy/Helix**: RabbitMQ es un intermediario de mensajes, Hibernate un ORM de Java y Snort un detector de intrusiones (IDS).`,
  pairs: [
    { left: 'Nagios', right: 'Monitorización libre por comprobaciones (plugins) que avisa si algo falla' },
    { left: 'Check_MK', right: 'Sistema de monitorización para Linux nacido sobre Nagios' },
    { left: 'Nagstamon', right: 'Visor de escritorio de las alertas de Nagios' },
    { left: 'Datadog', right: 'Plataforma SaaS de monitorización y seguridad con APM' },
    { left: 'FCAPS', right: 'Fallos, configuración, contabilidad, prestaciones y seguridad' },
    { left: 'MDM', right: 'Gestión centralizada de móviles: apps, políticas y borrado remoto' },
    { left: 'Enrolar', right: 'Dar de alta el móvil en el MDM y emparejarlo con su usuario' },
    { left: 'BYOD', right: 'El usuario trabaja con su propio dispositivo personal' },
    { left: 'COPE', right: 'Dispositivo de la organización que admite uso personal' },
    { left: 'CYOD', right: 'El usuario elige su dispositivo de un catálogo de la organización' },
    { left: 'Jamf Now', right: 'MDM exclusivo para dispositivos Apple' },
    { left: 'Remedy/Helix', right: 'Herramienta ITSM: incidencias, peticiones y catálogo de servicios' },
    { left: 'Snort', right: 'Sistema de detección de intrusiones (IDS)' },
  ],
};
