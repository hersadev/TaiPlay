// Ruta «Redes y comunicaciones». Subnetting con ejercicios generados al azar
// (engine/drills) y un switch Cisco simulado (engine/ios) para configurar
// VLAN, puertos de acceso y troncales, la SVI con ip helper-address y
// port-security, que es lo que preguntan los supuestos de sistemas.

import { drillGoal } from './_drillHelpers.js';
import { iosRan, vlanNamed, accessPort, trunkPort, sviIs, stickyOn, routingOn, savedConfig } from './_iosHelpers.js';
import { rdPuertosIpv6 } from './_calculos.js';
import { rdAcceso } from './_bloque4.js';
import { rdLanPractica, rdLan, rdComunicaciones, rdMonitor, rdSnmp, rdGestion } from './_gestionRed.js';

export const redes = [
  {
    id: 'rd-subnet-basico',
    type: 'drill',
    title: 'Subnetting I: máscaras, hosts, red y broadcast',
    summary: 'Ejercicios generados al azar hasta que el cálculo salga solo.',
    body: `En el supuesto práctico de sistemas y redes **siempre** caen cálculos de subredes: cuántos equipos caben, cuál es la dirección de red, cuál la de broadcast. Asustan, pero no hace falta pasar todo a binario: basta con entender qué es la máscara, seguir **siempre la misma receta** y practicar. Esta lección la explica paso a paso, con ejemplos resueltos de cada tipo de ejercicio.

## Lo que hay que saber antes
Una dirección **IPv4** son **32 bits** (ceros y unos). Para leerla se parte en **4 trozos de 8 bits**, llamados **octetos**, que se escriben en decimal separados por puntos: \`192.168.1.20\`. Con 8 bits hay 256 combinaciones, por eso cada octeto va del **0 al 255**; y 4 octetos × 8 bits = **32**, que es el número del que se resta en todos los cálculos.

Los bits de la izquierda identifican la **red** y los de la derecha, al **equipo** (*host*) dentro de esa red, como el nombre de la calle y el número del portal en una dirección postal. La **máscara** dice dónde está el corte, y se escribe de dos formas:
- **Prefijo**: \`/26\` significa «los 26 primeros bits son de red».
- **Máscara decimal**: como una IP, con los bits de red a 1 y los de equipo a 0. /26 es \`255.255.255.192\`.

La primera cuenta de cualquier ejercicio es **bits de equipo = 32 − prefijo**. Un /26 deja 32 − 26 = **6 bits de equipo**.

## Las dos tablas que hacen falta
**Lo que vale cada bit de un octeto**, de izquierda a derecha. Un octeto vale la suma de los bits que están a 1, y con los 8 a 1 da 255:

| Bit | 1.º | 2.º | 3.º | 4.º | 5.º | 6.º | 7.º | 8.º |
|---|---|---|---|---|---|---|---|---|
| Vale | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |

**Los valores posibles de un octeto de máscara.** En una máscara los unos van seguidos desde la izquierda, así que un octeto solo puede valer uno de estos nueve números. Cada uno es el anterior más el bit siguiente (128; 128 + 64 = 192; 192 + 32 = 224…), y la última fila es el **bloque**, que se usa en la receta de más abajo (256 menos el valor):

| Bits a 1 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| Valor | 0 | 128 | 192 | 224 | 240 | 248 | 252 | 254 | 255 |
| Bloque | 256 | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |

Cualquier otro valor (194, 196, 190…) **no es una máscara válida**; el examen lo usa como trampa.

Y las **potencias de 2**, porque con h bits se forman 2ʰ combinaciones y cada bit más duplica la cantidad: 2¹ = 2, 2² = 4, 2³ = 8, 2⁴ = 16, 2⁵ = 32, 2⁶ = 64, 2⁷ = 128, 2⁸ = 256, 2⁹ = 512, 2¹⁰ = 1024, 2¹¹ = 2048, 2¹² = 4096, 2¹⁶ = 65 536.

## Ejercicio 1: del prefijo a la máscara y al revés
**De prefijo a máscara**: reparte los bits de red en grupos de 8, de izquierda a derecha. Cada grupo completo es un **255**, el grupo incompleto se busca en la tabla y los octetos sin bits de red son **0**.
- /26 = 8 + 8 + 8 + 2 → 255.255.255.**192**.
- /27 = 8 + 8 + 8 + 3 → 255.255.255.**224**.
- /30 = 8 + 8 + 8 + 6 → 255.255.255.**252**.
- /20 = 8 + 8 + 4 → 255.255.**240**.0.
- /22 = 8 + 8 + 6 → 255.255.**252**.0.
- /12 = 8 + 4 → 255.**240**.0.0.
- /16 = 8 + 8 → 255.255.0.0 (justo dos octetos enteros).

**De máscara a prefijo**: se cuentan los unos. Cada 255 son 8 bits, el octeto incompleto se mira en la tabla y los 0 no suman.
- 255.255.255.128 → 8 + 8 + 8 + 1 = **/25**. Lo preguntó el supuesto de 2019 con la red 10.0.4.0.
- 255.255.240.0 → 8 + 8 + 4 = **/20**.
- 255.255.252.0 → 8 + 8 + 6 = **/22**.

## Ejercicio 2: cuántos equipos caben
Con **h** bits de equipo hay **2ʰ direcciones**, pero dos de ellas no se pueden dar a ningún equipo: la **dirección de red**, la primera del rango (todos los bits de equipo a 0), que es el nombre de la red, y la de **broadcast** (difusión), la última (todos a 1), que sirve para enviar algo a todos los equipos de la red a la vez. Por eso caben **2ʰ − 2** equipos. Tres pasos:
1. Bits de equipo: 32 − prefijo.
2. Direcciones: 2 elevado a ese número.
3. Equipos: restar 2.

Ejemplos:
- **10.30.16.0/20** (supuestos de 2024 y 2025): 32 − 20 = 12 → 2¹² = 4096 → **4094** equipos. La trampa es la opción 4096, que olvida restar 2.
- **10.0.0.0/21** (supuesto de 2019): 32 − 21 = 11 → 2¹¹ = 2048 → **2046**.
- **/24**: 8 bits → 256 → **254**.
- **/26**: 6 bits → 64 → **62**.
- **/30**: 2 bits → 4 → **2**. Es la red típica de un enlace entre dos routers: solo hacen falta dos direcciones.
- **/16**: 16 bits → 65 536 → **65 534**.

| Prefijo | Máscara | Direcciones | Hosts |
|---|---|---|---|
| /16 | 255.255.0.0 | 65 536 | 65 534 |
| /20 | 255.255.240.0 | 4096 | 4094 |
| /21 | 255.255.248.0 | 2048 | 2046 |
| /24 | 255.255.255.0 | 256 | 254 |
| /25 | 255.255.255.128 | 128 | 126 |
| /26 | 255.255.255.192 | 64 | 62 |
| /27 | 255.255.255.224 | 32 | 30 |
| /28 | 255.255.255.240 | 16 | 14 |
| /30 | 255.255.255.252 | 4 | 2 |

## Ejercicio 3: red y broadcast de una IP
Es el ejercicio que más asusta y el que más cae. La receta tiene cuatro pasos y sirve para cualquier prefijo:
1. **¿En qué octeto corta el prefijo?** El 1.er octeto cubre los bits 1 a 8; el 2.º, del 9 al 16; el 3.º, del 17 al 24; el 4.º, del 25 al 32. Ese es el **octeto de trabajo**: los de su izquierda se **copian** tal cual de la IP.
2. **Tamaño del bloque** = 256 − valor de la máscara en el octeto de trabajo (o la fila «Bloque» de la tabla).
3. **Escribe los múltiplos del bloque** desde 0: son los principios de cada red.
4. **Busca entre qué dos múltiplos cae la IP** en el octeto de trabajo. La **red** empieza en el de abajo y el **broadcast** acaba en el de arriba menos 1. Los octetos a la **derecha** del de trabajo valen **0** en la red y **255** en el broadcast.

Los equipos utilizables son todo lo de en medio: de la red + 1 al broadcast − 1.

**Ejemplo 1: corte en el 4.º octeto. 192.168.1.100/26.**
1. El 26 está entre 25 y 32 → 4.º octeto. Se copia 192.168.1.
2. /26 es 255.255.255.**192** → bloque 256 − 192 = **64**.
3. Múltiplos: 0, 64, 128, 192, 256.
4. El 100 cae entre **64** y **128**. Red: **192.168.1.64**. Broadcast: 128 − 1 → **192.168.1.127**. Equipos: de .65 a .126.

**Ejemplo 2: la primera subred (supuesto de 2022). 10.20.30.0/26.**
1. 4.º octeto; se copia 10.20.30.
2. Bloque 64.
3. Múltiplos: 0, 64…
4. El 0 cae en el primer bloque, 0-63. Red: **10.20.30.0**. Broadcast: **10.20.30.63**. Las opciones con .1 y .62 eran el primer y el último equipo, no la red y el broadcast.

**Ejemplo 3: primera subred /25 de 10.30.16.0/20 (supuesto de 2025).** Se trabaja con el prefijo de la subred, /25.
1. 4.º octeto; se copia 10.30.16.
2. /25 es .**128** → bloque **128**.
3. Múltiplos: 0, 128, 256.
4. La primera subred es la que empieza en 0. Red: **10.30.16.0**. Broadcast: **10.30.16.127**.

**Ejemplo 4: corte en el 3.er octeto. 172.16.37.200/20.**
1. El 20 está entre 17 y 24 → 3.er octeto. Se copia 172.16.
2. /20 es 255.255.**240**.0 → bloque **16**.
3. Múltiplos: 0, 16, 32, 48, 64…
4. El 37 cae entre **32** y **48**. Red: 172.16.32.**0**. Broadcast: 172.16.47.**255** (el 4.º octeto, a la derecha, pasa a 0 y a 255). Equipos: de 172.16.32.1 a 172.16.47.254.

El error típico aquí es mirar solo el último número y contestar 172.16.37.0: en una /20 se trabaja en el tercer octeto.

**Ejemplo 5: otra en el 3.er octeto. 10.0.0.0/21 (supuesto de 2019).**
1. 3.er octeto; se copia 10.0.
2. /21 es 255.255.**248**.0 → bloque **8**.
3. Múltiplos: 0, 8, 16…
4. El 0 cae en 0-7. Red: **10.0.0.0**. Broadcast: **10.0.7.255**. Equipos: de **10.0.0.1 a 10.0.7.254**, los 2046 del ejercicio anterior.

**Ejemplo 6: corte en el 2.º octeto. 10.45.130.7/12.**
1. El 12 está entre 9 y 16 → 2.º octeto. Se copia 10.
2. /12 es 255.**240**.0.0 → bloque **16**.
3. Múltiplos: 0, 16, 32, 48…
4. El 45 cae entre **32** y **48**. Red: 10.32.**0.0**. Broadcast: 10.47.**255.255**.

**Ejemplo 7: prefijo justo en el borde de un octeto. 172.20.45.9/16.** Si el prefijo es 8, 16 o 24, no hay octeto a medias: los octetos de red se copian y los demás valen 0 en la red y 255 en el broadcast. Red: **172.20.0.0**. Broadcast: **172.20.255.255**. Con 192.168.5.77/24 serían **192.168.5.0** y **192.168.5.255**.

## Ejercicio 4: ¿están en la misma red?
Dos IP están en la misma red si, con la misma máscara, **caen en el mismo bloque** del octeto de trabajo (y los octetos de su izquierda coinciden). Se hacen los pasos 1 a 3 de la receta y se mira dónde cae cada una.

**Ejemplo 1 (examen de 2024).** 192.168.123.71 y 192.168.123.133 con máscara 255.255.255.192. Bloque 64, en el 4.º octeto: 0-63, 64-127, 128-191, 192-255. El 71 cae en 64-127 y el 133 en 128-191: **redes distintas**. El examen lo presentaba como verdadero, y era la afirmación incorrecta.

**Ejemplo 2.** 10.1.5.20 y 10.1.6.200 con /22. El 22 corta en el 3.er octeto, máscara 252, bloque **4**: 0-3, 4-7, 8-11… El 5 y el 6 caen los dos en 4-7: **misma red**, la 10.1.4.0/22. Fíjate en que el último octeto no importa: el 20 y el 200 son solo el número de equipo.

**Ejemplo 3.** 172.18.33.10 y 172.18.35.10 con /23. Máscara 254 en el 3.er octeto, bloque **2**: 32-33, 34-35… El 33 y el 35 caen en bloques distintos: **redes distintas**, aunque se parezcan mucho.

## Las clases de direcciones
Antes de que existieran los prefijos, las redes se repartían en **clases** según el **primer octeto**, y el examen sigue preguntándolas:

| Clase | Primer octeto | Máscara por defecto | Uso |
|---|---|---|---|
| A | 1 – 126 | /8 | Redes muy grandes |
| B | 128 – 191 | /16 | Redes medianas |
| C | 192 – 223 | /24 | Redes pequeñas |
| D | 224 – 239 | — | **Multicast** (envío a un grupo) |
| E | 240 – 255 | — | Experimental |

El 127 no está en ninguna: es el **loopback** (127.0.0.1, el propio equipo). Así, 2.17.39.162 y 10.0.4.0 son de **clase A**, 142.x y 172.16.52.63 son de clase B, 192.168.x de clase C y 239.x de clase D.

Dentro de las clases hay rangos **privados**, que se usan dentro de las organizaciones y no salen a Internet: **10.0.0.0/8** (en la clase A), **172.16.0.0/12** (de 172.16 a 172.31, en la B) y **192.168.0.0/16** (en la C). Por eso la red 10.0.4.0 del supuesto de 2019 es de clase A y, además, privada.

## Cómo funcionan los ejercicios
En el panel tienes cuatro tipos de ejercicio, uno por cada apartado de esta lección. Cada uno es distinto y, si fallas, verás la solución explicada paso a paso; los fallos no restan. El prefijo puedes escribirlo como \`/26\`, \`26\` o \`255.255.255.192\`.`,
    objectives: [
      drillGoal('mascara', 3, 'Acierta 3 conversiones entre prefijo y máscara'),
      drillGoal('hosts', 3, 'Acierta 3 cálculos de hosts utilizables'),
      drillGoal('red', 4, 'Calcula la red y el broadcast en 4 ejercicios'),
      drillGoal('misma-red', 3, 'Decide bien 3 veces si dos IP están en la misma red'),
    ],
    hints: [
      'Bloque = 256 − (valor de la máscara en el octeto que corta). /27 → 256 − 224 = 32.',
      'Red: el múltiplo del bloque justo por debajo de la IP. Broadcast: la red + bloque − 1.',
      'Octetos a la derecha del que corta: 0 en la red y 255 en el broadcast. /20 → 172.16.32.0 a 172.16.47.255.',
      'Misma red: calcula la red de cada IP con la misma máscara y compáralas.',
    ],
    curiosity: 'Antes de 1993 no había prefijos: las redes eran de clase A (/8), B (/16) o C (/24). CIDR, la notación con barra, se inventó porque las direcciones IPv4 se estaban acabando a toda velocidad.',
    exam: ['tai2025A-S2-1', 'tai2025A-S2-2', 'tai2024A-S2-1', 'tai2024A-P74', 'tai2025X-P74', 'tai2022-S2-7', 'tai2019-S2-1', 'tai2019-S2-2', 'tai2019-S2-3'],
  },
  {
    id: 'rd-subnet-dividir',
    type: 'drill',
    title: 'Subnetting II: dividir una red',
    summary: 'Partir en N subredes, la máscara mínima para N subredes o N hosts.',
    body: `La otra mitad de lo que cae en el supuesto: **dividir** una red en trozos más pequeños, llamados **subredes**, por ejemplo una para cada planta o cada departamento. La idea es siempre la misma: los bits que se añaden a la parte de red se quitan de la parte de host.

## Pedir bits prestados
Para partir una red en **N subredes iguales** se toman bits de la parte de host y se pasan a la parte de red. Con **k** bits prestados salen **2ᵏ** subredes:
- 2 subredes → 1 bit; 4 → 2 bits; 8 → 3 bits; 16 → 4 bits.

Ejemplos de examen:
- **10.30.24.0/21 en 4 subredes** (supuesto de 2025): 4 subredes son 2 bits → /21 + 2 = **/23**. Un /23 deja 1 bit de host en el tercer octeto, así que cada subred ocupa un bloque de 2 en ese octeto: .24, .26, **.28** y .30. La tercera subred es **10.30.28.0/23**.
- **10.20.30.0/24 en 4 subredes** (supuesto de 2022): 2 bits más → /26, que en decimal es **255.255.255.192**. Las otras opciones (194, 196, 190) no eran máscaras válidas: recuerda que un octeto de máscara solo puede valer 0, 128, 192, 224, 240, 248, 252, 254 o 255.

## Máscara mínima para N subredes
Si te piden un número de subredes que no es potencia de 2, busca la primera potencia de 2 que **llegue o supere** N.
- **600 subredes en 10.0.0.0/8** (examen de 2025): con 9 bits salen 2⁹ = 512 (no llega) y con 10, 2¹⁰ = 1024 (sí llega). Se toman 10 bits → 8 + 10 = **/18**.

## Máscara para N hosts
Al revés: ahora te dicen cuántos equipos debe admitir cada subred, y cuentas bits de **host**. No olvides el **−2** (red y broadcast).
- **Al menos 100 equipos por subred en 192.168.1.0/24** (supuesto de 2025): con 6 bits de host caben 2⁶ − 2 = 62 (no basta) y con 7, 2⁷ − 2 = 126 (sí). Quedan 7 bits de host → 32 − 7 = **/25**. Un /26 se quedaría corto.

## La primera y la última IP de host
La **primera IP válida** es la dirección de red + 1, y la **última** es el broadcast − 1. Muchas organizaciones usan una de las dos como **puerta de enlace** (*default gateway*, el router por el que se sale de la subred).

En el supuesto de 2022, la red 10.20.30.0/24 se partía en cuatro /26 y la subred de Aplicaciones era la **tercera**: .0, .64, **.128** y .192 → 10.20.30.128/26, con rango .128-.191. Si la puerta de enlace es la última IP válida, es la anterior al broadcast: **10.20.30.190**.

## Más subredes = menos hosts
Cada bit que pasa a la red **divide entre dos** los hosts de cada subred. Un /16 partido en 16 subredes (4 bits) queda en /20, con 4094 hosts cada una (supuesto de 2024).

En el panel practicarás los tres tipos de ejercicio: localizar la subred que piden al dividir una red, la máscara mínima para N subredes y la máscara para N hosts.`,
    objectives: [
      drillGoal('dividir', 4, 'Divide una red y localiza la subred pedida en 4 ejercicios'),
      drillGoal('n-subredes', 3, 'Acierta 3 veces la máscara mínima para N subredes'),
      drillGoal('n-hosts', 3, 'Acierta 3 veces la máscara para N hosts'),
    ],
    hints: [
      'N subredes iguales: k = bits tales que 2ᵏ = N. Prefijo nuevo = prefijo + k.',
      'La m-ésima subred empieza en: red base + (m − 1) × tamaño del bloque nuevo.',
      'Para hosts: el menor h con 2ʰ − 2 ≥ N. Prefijo = 32 − h.',
    ],
    curiosity: 'Las subredes de tamaño distinto dentro de una misma red se llaman VLSM (máscaras de longitud variable). Permiten dar un /30 a un enlace entre dos routers y un /24 a una planta llena de equipos.',
    exam: ['tai2025A-S2-3', 'tai2025A-P73', 'tai2024A-S2-1', 'tai2025X-S2-17', 'tai2022-S2-5', 'tai2022-S2R5', 'tai2019-S2-4'],
  },
  {
    id: 'rd-protocolos',
    type: 'concept',
    title: 'Capas, protocolos y puertos',
    summary: 'OSI frente a TCP/IP, TCP frente a UDP y los puertos que hay que saberse.',
    body: `Una red funciona gracias a decenas de **protocolos**: reglas pactadas sobre cómo se intercambian los datos. Para ordenarlos se usan los modelos de capas, y para que cada servicio sepa a qué programa va dirigido un dato, los **puertos**. Esta lección junta las dos cosas, que en el examen salen todos los años.

## El modelo OSI
El modelo **OSI** (*Open Systems Interconnection*) es un modelo de referencia de la **ISO**. La versión vigente de la norma es la **ISO/IEC 7498-1:1994**, otra pregunta que ha caído. Divide la comunicación en **7 capas**; cada una se ocupa de una tarea, da servicio a la de encima y usa la de debajo. Cada capa tiene además su **unidad de datos** (cómo se llama el trozo de información con el que trabaja) y sus aparatos:

| Capa OSI | Qué hace | Unidad | Ejemplos |
|---|---|---|---|
| 7 Aplicación | Servicios al usuario | Datos | HTTP, SMTP, DNS, FTP |
| 6 Presentación | Sintaxis, **cifrado, compresión** | Datos | TLS (en parte), JPEG |
| 5 Sesión | Diálogo entre extremos | Datos | RPC |
| 4 Transporte | Extremo a extremo, puertos | Segmento | TCP, UDP |
| 3 Red | Direccionamiento IP y rutas | Paquete | IP, **ICMP**, router |
| 2 Enlace | Tramas y direcciones MAC | Trama | Ethernet, **switch**, ARP |
| 1 Física | Bits por el cable o el aire | Bit | Cable, hub |

La capa de **presentación** (6) es la que más se pregunta: negocia la **sintaxis de transferencia** (cómo se codifican los datos para que los dos extremos los entiendan) y aplica transformaciones como el **cifrado** y la **compresión**.

**ARP** obtiene la dirección **física** (MAC) a partir de la **lógica** (IP). RARP hacía lo contrario.

## El modelo TCP/IP
El modelo que se usa de verdad en Internet, **TCP/IP**, reduce las capas a 4: **acceso a red**, **Internet** (IP y **ICMP**, el protocolo de mensajes de control que usa \`ping\`), **transporte** (TCP y UDP) y **aplicación**. **No tiene** capas de sesión ni de presentación: sus funciones van dentro de la de aplicación.

TCP/IP distingue además entre dos tipos de protocolos de la capa de aplicación:
- los de **usuario**, que la persona usa directamente para hacer algo: **FTP** (transferir ficheros), SMTP (enviar correo), HTTP (la web), Telnet;
- los de **soporte**, que usan otros protocolos por debajo sin que el usuario los vea: **DNS** (traducir nombres), ARP, ICMP, SNMP.

Por eso, en el supuesto de 2024, la diferencia entre DNS y FTP seguro era que **FTP es de usuario y DNS es de soporte**.

## TCP o UDP
Los dos protocolos de transporte se diferencian en las garantías:
- **TCP** (*Transmission Control Protocol*) es **orientado a conexión**: antes de enviar datos, los dos extremos se saludan en tres pasos (**SYN**, **SYN-ACK**, **ACK**). Es **fiable**: numera los datos, confirma lo recibido, reenvía lo perdido y entrega todo **en orden**. Trata los datos como un **flujo de bytes** continuo. Lo usan la web, el correo, SSH o las bases de datos.
- **UDP** (*User Datagram Protocol*) es **sin conexión** y **no fiable**: envía mensajes sueltos (datagramas) sin comprobar si llegan, y **no obliga a nadie**, ni al nivel de red ni a ningún otro, a verificar la entrega. A cambio, es más rápido y ligero. Lo usan las consultas DNS, DHCP, la voz sobre IP y el *streaming*, donde es preferible perder un trozo que esperar a que se reenvíe.

## Puertos
Un **puerto** es un número (del 0 al 65 535) que identifica a qué servicio va dirigido un dato dentro de un equipo: la IP lleva el paquete hasta la máquina y el puerto lo entrega al programa correcto. Los servidores usan puertos fijos y conocidos, asignados por la **IANA** (el organismo que reparte números en Internet). Los que caen:

| Servicio | Puerto |
|---|---|
| FTP datos / control | 20 / 21 |
| SSH, SFTP y SCP | 22 |
| Telnet (inseguro) | 23 |
| SMTP / SMTPS / envío con STARTTLS | 25 / 465 / 587 |
| DNS | 53 (UDP y TCP) |
| DHCP | 67 servidor, 68 cliente (UDP) |
| TFTP | 69 (UDP) |
| HTTP / HTTPS | 80 / 443 |
| POP3 / **POP3S** | 110 / **995** |
| IMAP / **IMAPS** | 143 / **993** |
| LDAP / LDAPS | 389 / 636 |
| MySQL | 3306 |
| RDP (escritorio remoto) | 3389 |
| SIP / SIP con TLS | 5060 / 5061 (TCP y UDP) |

Algunas aclaraciones que deciden preguntas:
- **SCP** (copiar ficheros) y **SFTP** funcionan **dentro de SSH**, así que usan su mismo puerto, el **22**. Para administrar por SSH y copiar por SCP basta con abrir el 22.
- **Telnet** es el puerto TCP **23**. Permite conectarse a otro equipo como SSH, pero sin cifrar nada, ni siquiera la contraseña: hoy no debe usarse.
- **SIP** (*Session Initiation Protocol*), el protocolo que establece las llamadas de voz sobre IP, usa por defecto el **5060 tanto en TCP como en UDP**, y el 5061 con TLS.

## El correo: SMTP, POP3 e IMAP
Enviar y leer correo son tareas distintas, con protocolos distintos:
- **SMTP** **envía** el correo: del programa del usuario a su servidor, y de un servidor a otro.
- **POP3** y **IMAP** sirven para **leer** el correo que está en el servidor.

La diferencia entre los dos de lectura:
- **POP3** **descarga** el correo a un dispositivo (y normalmente lo borra del servidor). Lo que organices ahí, como carpetas, **no se replica** en tus otros dispositivos. Esa era la afirmación incorrecta del supuesto de 2024.
- **IMAP** **deja el correo en el servidor** y permite verlo sin descargarlo. Las carpetas, los leídos y los borrados se **sincronizan** entre todos los dispositivos. Es su gran ventaja.

**Versiones seguras**. Hay dos formas de cifrar estos protocolos con **TLS** (el cifrado de HTTPS):
- **TLS implícito**: la conexión va cifrada desde el primer momento, en un **puerto propio**. Son **SMTPS (465)**, **POP3S (995)** e **IMAPS (993)**.
- **STARTTLS**: la conexión empieza sin cifrar en el puerto normal y, con la orden STARTTLS, se pasa a cifrado. Es lo habitual para que una aplicación **envíe** correo autenticado: el puerto de envío (*submission*) **587**. Microsoft 365, por ejemplo, usa \`smtp.office365.com:587\`.

Así: si piden los puertos seguros de POP, SMTP e IMAP, son **995, 465 y 993**; si piden SMTP autenticado con STARTTLS, **587**.

## Transferir ficheros: FTP, SFTP y FTPS
- **FTP** es el protocolo clásico de transferencia de ficheros (puertos 20 y 21), sin cifrar. Tiene dos **modos de transferencia**: **ASCII**, adecuado para ficheros de **texto plano** (adapta los saltos de línea entre sistemas), y **binario**, para todo lo demás (imágenes, ejecutables, comprimidos), que se copia byte a byte sin tocarlo.
- **SFTP** (*SSH File Transfer Protocol*) es un protocolo distinto que va **dentro de SSH**, por el puerto 22.
- **FTPS** es el FTP de siempre **sobre TLS**.

**Trampa del supuesto de 2024**: los **dos** admiten autenticación con **contraseña** y con **certificados o claves**. Es falso que SFTP use solo clave pública y FTPS solo usuario y contraseña.`,
    quiz: [
      { q: '¿En qué capa del modelo TCP/IP está ICMP?', options: ['Acceso a red', 'Internet', 'Transporte', 'Aplicación'], answer: 1, why: 'ICMP (el de ping) va junto a IP, en la capa de Internet.' },
      { q: '¿Qué puerto debe exponerse para IMAPS?', options: ['143', '995', '993', '587'], answer: 2, why: 'IMAPS es 993. IMAP sin cifrar va por el 143 y POP3S por el 995.' },
      { q: 'Ventaja de IMAP frente a POP3:', options: ['Descarga el correo y lo borra del servidor', 'Mantiene el correo en el servidor, sincronizado entre dispositivos', 'Envía correo', 'No necesita usuario'], answer: 1, why: 'POP3 descarga; IMAP sincroniza.' },
      { q: 'La capa OSI que cifra, comprime y negocia la sintaxis es…', options: ['Sesión', 'Presentación', 'Aplicación', 'Transporte'], answer: 1, why: 'La 6, presentación.' },
      { q: '¿Qué protocolo obtiene la MAC a partir de la IP?', options: ['RARP', 'DNS', 'ARP', 'ICMP'], answer: 2, why: 'ARP. RARP hacía lo contrario.' },
    ],
    exam: ['tai2024A-P58', 'tai2024A-P72', 'tai2024A-P73', 'tai2025A-P71', 'tai2024A-S2-6', 'tai2024A-P63', 'tai2024A-S2-18', 'tai2025A-S2-17', 'tai2024A-S2-11', 'tai2024A-P77', 'tai2025X-P72', 'tai2025X-P75', 'tai2025X-S2-11', 'tai2022-S2-10', 'tai2022-S2-13', 'tai2019-P80', 'tai2019-S2-19', 'tai2019-S2R5'],
  },
  rdPuertosIpv6,
  {
    id: 'rd-vlan',
    type: 'concept',
    title: 'Switches y VLAN',
    summary: 'Qué es una VLAN, puertos de acceso y troncales, 802.1Q, STP y port-security.',
    body: `Un **switch** (conmutador) es el aparato al que se enchufan los equipos de una red local. Trabaja en la **capa 2** (enlace): mira la dirección MAC de destino de cada **trama** (el paquete de capa 2), y la envía solo por el puerto donde está ese equipo. Para saberlo, va construyendo una **tabla MAC**: anota qué MAC ha visto entrar por cada puerto.

## VLAN: varias redes en un mismo switch
En un instituto, los alumnos y los profesores comparten edificio y switches, pero no deberían compartir red. Una **VLAN** (*Virtual LAN*, red local virtual) divide un switch físico en varios switches **lógicos** independientes. Los equipos de la VLAN 10 (alumnos) no ven el tráfico de la VLAN 20 (profesores), ni siquiera las **difusiones** (*broadcast*, los mensajes «a todos»), aunque estén enchufados al mismo aparato. Cada VLAN es una red IP distinta, con su propia subred.

Ventajas: más **seguridad** (separas a quién ve a quién), menos tráfico de difusión y redes organizadas por función en lugar de por ubicación física.

## Puertos de acceso y troncales
- Un **puerto de acceso** (*access*) pertenece a **una sola VLAN**. Ahí se conectan los PC, que no saben nada de VLAN. En Cisco se configura dentro de la interfaz con \`switchport mode access\` y \`switchport access vlan 10\`. Así, \`switchport access vlan 1\` **asigna ese puerto a la VLAN 1**.
- Un **puerto troncal** (*trunk*) lleva **varias VLAN** por un mismo cable: se usa entre switches o hacia el router. Para que el otro extremo sepa a qué VLAN pertenece cada trama, se le añade una **etiqueta** según la norma **IEEE 802.1Q**.

En la terminología de otros fabricantes, un puerto cuyas tramas **llevan la etiqueta** con el VLAN ID se llama **tagged** (etiquetado), y uno cuyas tramas van sin ella, **untagged**. Un puerto troncal es *tagged*; uno de acceso, *untagged*.

## La etiqueta 802.1Q
Son **4 bytes** que se insertan en la trama Ethernet, entre las direcciones y el tipo. Tiene cuatro campos:
- **TPID** (16 bits): vale 0x8100 e indica «esta trama va etiquetada».
- **PCP** (*Priority Code Point*, 3 bits): la **prioridad**. Con 3 bits hay 2³ = **8 niveles** de clase de servicio (**CoS**), para que, por ejemplo, la voz pase antes que una descarga. Es la respuesta de la pregunta de 2025.
- **DEI** (antes CFI, 1 bit): marca las tramas que se pueden descartar primero si hay congestión.
- **VID** (*VLAN ID*, 12 bits): el número de VLAN, de 1 a 4094.

La **VLAN nativa** de un troncal es la que viaja **sin** etiqueta (por defecto, la 1).

## Comunicar VLAN entre sí
Como cada VLAN es una red distinta, para pasar de una a otra hace falta **enrutar**: un **router** o un **switch de capa 3** (multicapa, capaz de enrutar). En un switch multicapa se crea una **SVI** (*Switched Virtual Interface*, una interfaz virtual por VLAN: \`interface vlan 10\`) con la IP que hará de **puerta de enlace** de esa VLAN, y se activa el enrutamiento con \`ip routing\`.

**DHCP relay**: DHCP, el protocolo que reparte IP automáticamente, funciona con difusiones, y las difusiones no salen de su VLAN. Si el servidor DHCP está en otra red, la SVI tiene que recoger esas peticiones y reenviarlas al servidor. Eso es el **DHCP relay** (agente de retransmisión), que en Cisco se configura en la SVI con \`ip helper-address IP_del_servidor\`.

## Bucles y Spanning Tree
Para que la red aguante si se corta un cable, se ponen enlaces **redundantes** entre switches. Pero entonces se forman **bucles**: una difusión sale por un enlace, vuelve por otro y da vueltas sin fin, multiplicándose hasta colapsar la red. **STP** (*Spanning Tree Protocol*, IEEE **802.1D**) lo evita: los switches se ponen de acuerdo para **bloquear** los enlaces sobrantes y los reactivan si falla el principal.
- **RSTP** (*Rapid STP*, **802.1w**) es su versión rápida: reacciona en segundos en lugar de casi un minuto.
- **MSTP** (802.1s) permite varias instancias de árbol, por grupos de VLAN.
- No confundir con **802.1Q** (VLAN) ni con **802.1X** (control de acceso a la red por puerto, con usuario o certificado).

\`spanning-tree portfast\` hace que un puerto donde hay un PC (que no puede crear bucles) pase a reenviar tráfico al momento, sin esperar a STP.

## Port-security
**Port-security** limita qué direcciones MAC pueden usar un puerto de acceso, para que nadie desenchufe un PC del aula y conecte el suyo. Las MAC permitidas se pueden escribir a mano o aprender:
- Con \`switchport port-security mac-address sticky\`, el switch **aprende dinámicamente** la MAC del equipo conectado y la escribe en la **running-config** (la configuración en ejecución, en memoria). Si después guardas la configuración, se queda **de forma permanente**. Eso es una MAC «sticky» («pegajosa»).
- Si aparece otra MAC, el puerto reacciona según el modo \`violation\`: \`shutdown\` (el de por defecto: el puerto se apaga y queda *err-disabled*), \`restrict\` (descarta el tráfico y lo registra) o \`protect\` (lo descarta sin avisar).`,
    quiz: [
      { q: '«switchport access vlan 1» dentro de una interfaz…', options: ['Asigna ese puerto a la VLAN 1', 'Asigna el puerto 1 a la VLAN actual', 'Muestra los hosts de la VLAN 1', 'Pasa todos los puertos a la VLAN 1'], answer: 0, why: 'Configura el puerto en el que estás como puerto de acceso de la VLAN 1.' },
      { q: '¿Qué campo de 802.1Q da 8 niveles de prioridad?', options: ['VID', 'TPID', 'PCP', 'CFI'], answer: 2, why: 'PCP, 3 bits → 8 niveles (CoS).' },
      { q: 'El estándar de Rapid Spanning Tree es…', options: ['802.1D', '802.1Q', '802.1w', '802.1X'], answer: 2, why: '802.1w. 802.1D es STP clásico y 802.1X, el control de acceso por puerto.' },
      { q: 'Una MAC «sticky» en port-security…', options: ['Se borra al reiniciar siempre', 'Se aprende sola y pasa a la running-config, desde donde puede guardarse', 'Apaga el puerto si llega una BPDU', 'Hace que el puerto ignore STP'], answer: 1, why: 'Se aprende dinámicamente y se convierte en configuración.' },
      { q: '¿Con qué orden se configura el DHCP relay en la SVI?', options: ['ip dhcp server', 'ip helper-address', 'service dhcp forward', 'relay dhcp'], answer: 1, why: 'ip helper-address IP_del_servidor_DHCP.' },
    ],
    exam: ['tai2024A-S2-7', 'tai2025A-P80', 'tai2024A-PR3', 'tai2025A-P67', 'tai2025A-S2-4', 'tai2022-S2-17'],
  },
  {
    id: 'rd-ios-vlan',
    type: 'ios',
    title: 'Cisco IOS I: crear VLAN y asignar puertos',
    summary: 'Modos de la CLI de Cisco, vlan, name, interface y switchport access vlan.',
    body: `Estás en la **consola** del switch del aula, **SW-AULA**, un Cisco con puertos \`GigabitEthernet1/0/1\` a \`1/0/24\` (el 1/0/5 se lee «pila 1, módulo 0, puerto 5»). Los PC de los alumnos están en los puertos 1 a 10 y los de los profesores en el 11 y el 12. Vas a crear las dos VLAN y a meter cada puerto en la suya.

## Cisco IOS y sus modos
Los switches y routers de Cisco se manejan con **IOS**, un sistema con su propia línea de órdenes. Su peculiaridad es que funciona por **modos**: cada orden solo existe en su modo, y el prompt te dice siempre en cuál estás:

| Prompt | Modo | Cómo se entra |
|---|---|---|
| \`SW-AULA>\` | Usuario: solo mirar | (al conectar) |
| \`SW-AULA#\` | Privilegiado: ver todo y guardar | \`enable\` |
| \`SW-AULA(config)#\` | Configuración global | \`configure terminal\` |
| \`SW-AULA(config-vlan)#\` | Una VLAN | \`vlan 10\` |
| \`SW-AULA(config-if)#\` | Una interfaz | \`interface gi1/0/5\` |

\`exit\` sube un nivel y \`end\` vuelve directamente al modo privilegiado.

## Las órdenes
\`\`\`
enable
configure terminal
vlan 10
 name ALUMNOS
interface gi1/0/5
 switchport mode access
 switchport access vlan 10
\`\`\`
Línea a línea:
- \`enable\` pasa al modo privilegiado, y \`configure terminal\` al de configuración global.
- \`vlan 10\` crea la VLAN 10 (o entra en ella si existe) y \`name ALUMNOS\` le pone nombre.
- \`interface gi1/0/5\` entra en la configuración de ese puerto.
- \`switchport mode access\` lo convierte en **puerto de acceso** (una sola VLAN, para un PC).
- \`switchport access vlan 10\` dice **a qué VLAN** pertenece.

Para un PC hacen falta **las dos** últimas: es la respuesta del supuesto de 2025. Los modos *trunk* son para los enlaces entre switches, y \`switchport access vlan 1\` asigna el puerto a la VLAN 1.

Para configurar varios puertos a la vez: \`interface range gi1/0/11 - 12\`.

## Trucos de IOS
- IOS acepta **abreviaturas** siempre que no sean ambiguas: \`conf t\`, \`int gi1/0/5\`, \`sw mo acc\`.
- Si escribes \`?\` verás qué puedes poner en cada momento, y **Tab** completa la palabra.
- Para comprobar el resultado: \`show vlan brief\` en el modo privilegiado o, desde la configuración, \`do show vlan brief\` (el \`do\` permite lanzar órdenes del modo privilegiado sin salir).`,
    setup: {
      hostname: 'SW-AULA',
      connected: Object.fromEntries([...Array.from({ length: 12 }, (_, i) => [`gi1/0/${i + 1}`, {}]), ['gi1/0/24', { description: 'Uplink SW-DIST' }]]),
    },
    objectives: [
      { label: 'Entra en el modo de configuración global (enable y configure terminal)', check: iosRan(/^configure terminal$/) },
      { label: 'Crea la VLAN 10 con el nombre ALUMNOS', check: vlanNamed(10, 'ALUMNOS') },
      { label: 'Crea la VLAN 20 con el nombre PROFESORES', check: vlanNamed(20, 'PROFESORES') },
      { label: 'Haz del puerto Gi1/0/5 un puerto de acceso de la VLAN 10', check: accessPort('gi1/0/5', 10) },
      { label: 'Pon los puertos Gi1/0/11 y Gi1/0/12 en la VLAN 20 como puertos de acceso', check: (sw) => accessPort('gi1/0/11', 20)(sw) && accessPort('gi1/0/12', 20)(sw) },
      { label: 'Comprueba el resultado con show vlan brief', check: (sw) => vlanNamed(20, 'PROFESORES')(sw) && iosRan(/^(do )?show vlan brief$/)(sw) },
    ],
    hints: [
      'enable → configure terminal (o «conf t»).',
      'vlan 10 → name ALUMNOS → vlan 20 → name PROFESORES',
      'interface gi1/0/5 → switchport mode access → switchport access vlan 10',
      'interface range gi1/0/11 - 12 → switchport mode access → switchport access vlan 20 → do show vlan brief',
    ],
    curiosity: 'Las VLAN no aparecen en la running-config de la mayoría de switches Cisco: se guardan solas en un fichero aparte de la flash, vlan.dat. Por eso, si borras la configuración para empezar de cero, las VLAN siguen ahí.',
    exam: ['tai2024A-S2-7', 'tai2025X-S2-13'],
  },
  {
    id: 'rd-ios-svi',
    type: 'ios',
    title: 'Cisco IOS II: SVI, DHCP relay, troncal y port-security',
    summary: 'El switch de distribución del supuesto de 2025: ip helper-address, 802.1Q, sticky y guardar.',
    body: `Ahora estás en **SW-DIST**, el switch de **capa 3** (capaz de enrutar) de la red **10.30.16.0/20** del supuesto de 2025. Ya tiene creadas las VLAN 10 (ALUMNOS) y 20 (PROFESORES), y el puerto Gi1/0/1 está en la VLAN 10. Vas a hacer que las VLAN se comuniquen, que reciban IP por DHCP, a conectar el switch con el resto de la red y a proteger un puerto.

## Los datos del supuesto
La VLAN 10 usa la **primera subred /25** de 10.30.16.0/20: de 10.30.16.0 (red) a 10.30.16.127 (broadcast), exactamente lo que preguntaba el supuesto. Su puerta de enlace será la primera IP válida, **10.30.16.1**, con máscara **255.255.255.128** (el /25 escrito en decimal). El servidor DHCP está en otra red, en **10.30.20.5**.

## Enrutar entre VLAN: la SVI
Una **SVI** (*Switched Virtual Interface*) es una interfaz virtual que representa a una VLAN dentro del switch. Al darle una IP, se convierte en la **puerta de enlace** de los equipos de esa VLAN.
\`\`\`
ip routing
interface vlan 10
 ip address 10.30.16.1 255.255.255.128
 ip helper-address 10.30.20.5
 no shutdown
\`\`\`
- \`ip routing\` activa el enrutamiento en el switch; sin él, solo conmuta dentro de cada VLAN.
- \`ip address\` da a la SVI su IP y su máscara.
- \`ip helper-address 10.30.20.5\` activa el **DHCP relay**: las peticiones DHCP de los equipos (que son difusiones y no saldrían de la VLAN) se reenvían al servidor de 10.30.20.5. Es la respuesta de la pregunta 4 del supuesto.
- \`no shutdown\` la enciende. La SVI nace **apagada** (*administratively down*): sin esta orden no funciona.

## Troncal 802.1Q hacia el resto de la red
El puerto que une este switch con el resto de la red debe llevar varias VLAN, así que es un **troncal**:
\`\`\`
interface gi1/0/24
 switchport mode trunk
 switchport trunk allowed vlan 10,20
\`\`\`
\`allowed vlan\` limita qué VLAN pueden pasar por él; por defecto pasarían todas.

## Port-security con sticky
Solo se puede activar en puertos de **acceso** (si el puerto no lo es, IOS lo rechaza):
\`\`\`
interface gi1/0/1
 switchport port-security
 switchport port-security mac-address sticky
\`\`\`
La primera línea activa la protección; la segunda hace que el switch **aprenda** la MAC del equipo conectado y la apunte en la configuración. Mira después \`show running-config interface gi1/0/1\`: aparecerá la MAC aprendida.

## La prioridad en el troncal
Por el troncal, cada trama lleva la etiqueta **802.1Q**. Además del número de VLAN, la etiqueta tiene un campo de 3 bits, el **PCP** (*Priority Code Point*), que marca **8 niveles de prioridad** (clase de servicio, CoS) para que, por ejemplo, la voz pase antes que una descarga.

## Guardar
Todo lo anterior está en la **running-config**, la configuración en ejecución, que vive en la **RAM**. Si el switch se reinicia, se pierde. Para guardarlo en la **startup-config**, la que se carga al arrancar y que está en la **NVRAM** (memoria no volátil), desde el modo privilegiado:
\`\`\`
copy running-config startup-config
\`\`\`
o el atajo clásico \`write memory\` (abreviado \`wr\`). Desde el modo de configuración: \`do wr\`.`,
    setup: {
      hostname: 'SW-DIST',
      connected: {
        'gi1/0/1': { description: 'PC-aula-01', mac: '0050.7966.6801' },
        'gi1/0/2': { description: 'PC-aula-02', mac: '0050.7966.6802' },
        'gi1/0/24': { description: 'Uplink CPD' },
      },
      commands: ['configure terminal', 'vlan 10', 'name ALUMNOS', 'vlan 20', 'name PROFESORES', 'interface gi1/0/1', 'switchport mode access', 'switchport access vlan 10', 'interface gi1/0/2', 'switchport mode access', 'switchport access vlan 10', 'end'],
    },
    objectives: [
      { label: 'Activa el enrutamiento entre VLAN (ip routing)', check: routingOn },
      { label: 'Crea la SVI de la VLAN 10 con la IP 10.30.16.1/25 y levántala', check: sviIs(10, { ip: '10.30.16.1', mask: '255.255.255.128', up: true }) },
      { label: 'Configura en la SVI el DHCP relay hacia 10.30.20.5', check: sviIs(10, { helper: '10.30.20.5' }) },
      { label: 'Convierte Gi1/0/24 en troncal que solo deje pasar las VLAN 10 y 20', check: trunkPort('gi1/0/24', [10, 20]) },
      { label: 'Activa port-security con MAC sticky en Gi1/0/1', check: stickyOn('gi1/0/1') },
      { label: 'Guarda la configuración en la startup-config', check: savedConfig },
    ],
    hints: [
      'enable → conf t → ip routing',
      'interface vlan 10 → ip address 10.30.16.1 255.255.255.128 → ip helper-address 10.30.20.5 → no shutdown',
      'interface gi1/0/24 → switchport mode trunk → switchport trunk allowed vlan 10,20',
      'interface gi1/0/1 → switchport port-security → switchport port-security mac-address sticky → end → copy running-config startup-config',
    ],
    curiosity: 'Se llama «helper» porque no solo reenvía DHCP: por defecto también reenvía otros siete servicios UDP de difusión, como TFTP, DNS o NetBIOS. Por eso en redes grandes se suele afinar con «ip forward-protocol».',
    exam: ['tai2025A-S2-4', 'tai2025A-S2-1', 'tai2025A-P67', 'tai2025A-P80'],
  },
  rdLanPractica,
  rdLan,
  rdComunicaciones,
  rdMonitor,
  rdSnmp,
  rdGestion,
  rdAcceso,
];
