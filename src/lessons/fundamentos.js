// Ruta «Empieza desde cero»: lecciones de lectura con un test corto al final.
// Pensadas para alguien que nunca ha estudiado informática: cada una explica
// un bloque de conceptos que luego aparecen una y otra vez en el examen.
//
// body se pinta con <RichText>: párrafos separados por línea en blanco,
// «## » para subtítulos, «- » para listas, `código` y **negrita**.
// exam: ids de preguntas reales relacionadas (se enlazan al final).

import { fBases, fAlmacenamiento } from './_calculos.js';
import { fArquitectura, fPerifericos, fEstructuras, fMoviles } from './_bloque2.js';

export const fundamentos = [
  {
    id: 'f-ordenador',
    type: 'concept',
    title: '¿Qué hay dentro de un ordenador?',
    summary: 'Hardware y software, CPU, memoria, disco y cómo se comunican.',
    body: `Un ordenador hace siempre lo mismo, por complicado que parezca lo que ves en pantalla: **recibe datos, los procesa y devuelve un resultado**. Todo lo físico, lo que se puede tocar (el procesador, la memoria, los cables), es el **hardware**. Los programas que le dicen qué hacer con esos datos son el **software**. En esta lección vas a ver las piezas del hardware que el examen pregunta una y otra vez, y para qué sirve cada una.

## La CPU, el «cerebro»
La **CPU** (*Central Processing Unit*, unidad central de proceso), también llamada **procesador**, es la pieza que **ejecuta las instrucciones** de los programas, una detrás de otra, a razón de miles de millones por segundo. Una instrucción es una orden elemental: «suma estos dos números», «copia este dato a la memoria», «salta a otra instrucción si esto vale cero».

Por dentro, la CPU tiene tres partes, y el examen pregunta por ellas:
- La **unidad de control** lee cada instrucción, la interpreta y da las órdenes al resto de piezas para que se cumpla. Es la que dirige el trabajo.
- La **ALU** (*Arithmetic Logic Unit*, unidad aritmético-lógica) es la que hace las cuentas: sumas, restas, comparaciones («¿es mayor?») y operaciones lógicas (AND, OR…). Trampa típica: la ALU es una parte **de la CPU**, no de la memoria ni de la placa.
- Los **registros** son memorias diminutas dentro de la propia CPU, las más rápidas que existen, donde se guardan los datos con los que se está trabajando en ese mismo instante.

Dos registros tienen nombre propio y caen a menudo:
- El **contador de programa** (PC, *Program Counter*) guarda **la dirección de la siguiente instrucción** que hay que ejecutar.
- El **registro de instrucción** (IR, *Instruction Register*) guarda **la instrucción que se está ejecutando ahora**. Si te preguntan cuál de los dos guarda «la siguiente», es el PC; si preguntan por «la que se ejecuta», es el IR.

Los procesadores actuales tienen varios **núcleos** (*cores*): cada núcleo es, en la práctica, una CPU completa capaz de ejecutar instrucciones por su cuenta, así que un procesador de 8 núcleos puede hacer 8 cosas a la vez.

## La memoria RAM, la mesa de trabajo
La **RAM** (*Random Access Memory*) es donde se cargan los programas que estás usando y los datos con los que trabajan. Es muy rápida, pero **volátil**: necesita corriente para conservar lo que guarda, así que **al apagar se borra**. Por eso, si se va la luz, pierdes lo que no habías guardado: estaba solo en la RAM.

Una buena forma de imaginarlo: la RAM es la mesa donde extiendes los papeles con los que trabajas ahora; el disco es el armario donde los guardas.

## La memoria caché
La RAM es rápida para nosotros, pero para la CPU sigue siendo lenta: el procesador pasaría buena parte del tiempo esperando datos. Para evitarlo, lleva dentro unas memorias pequeñas y rapidísimas llamadas **caché**, que guardan una copia de lo que se está usando más a menudo. Se organizan por niveles:
- **L1**: está **integrada dentro de cada núcleo**. Es la más rápida y la más pequeña (unas decenas de KB).
- **L2**: algo más grande y algo más lenta. Suele haber una por núcleo.
- **L3**: la más grande y la más lenta de las tres, y normalmente **compartida** entre todos los núcleos.

La regla que resuelve casi cualquier pregunta: **cuanto más cerca de la CPU, más rápida, más pequeña y más cara**.

## El almacenamiento, el armario
El **almacenamiento** guarda los datos de forma permanente, aunque se apague el equipo: es **no volátil**. Hay dos tecnologías:
- El **HDD** (*Hard Disk Drive*, disco duro) es magnético y mecánico: dentro tiene unos **platos** que giran a gran velocidad (5400, 7200 rpm…) y un **cabezal** en un brazo que se mueve sobre ellos para leer y escribir, como la aguja de un tocadiscos.
- El **SSD** (*Solid State Drive*, unidad de estado sólido) guarda los datos en **memoria flash** no volátil y **no tiene partes móviles**. Es mucho más rápido, silencioso y resistente a los golpes. «Estado sólido» significa precisamente eso: sin piezas que se muevan.

Como el HDD es mecánico, leer un dato lleva un tiempo que se descompone en partes, y el examen pregunta por ellas:
- El **tiempo de búsqueda** (*seek time*) es lo que tarda el brazo en llevar el cabezal hasta la pista (el círculo del plato) donde está el dato.
- La **latencia rotacional** es lo que tarda el disco en girar hasta que el sector buscado pasa justo por debajo del cabezal. De media es **media vuelta**: en un disco de 7200 rpm una vuelta dura 8,3 ms, así que la latencia media ronda los 4,2 ms. El enunciado oficial lo describió como «el tiempo medio que tarda la aguja en situarse en el sector físico deseado».
- El **tiempo de transferencia** es lo que se tarda en leer los datos una vez colocados.

Un SSD no tiene nada de esto: no hay brazo ni platos, y por eso es tan rápido.

Los SSD vienen en varios formatos. El que más se pregunta es **M.2**: una tarjetita del tamaño de un chicle que se pincha directamente en la placa base, muy usada en portátiles y equipos modernos. Otros SSD tienen forma de disco de 2,5 pulgadas y se conectan por cable SATA.

## La placa base, el bus y los periféricos
La **placa base** es la gran placa de circuito donde se conecta todo lo demás: procesador, memoria, discos y tarjetas.

Las piezas se comunican por el **bus del sistema**, un conjunto de líneas eléctricas que funcionan como carreteras compartidas. Por el bus viajan tres cosas, y por eso a veces se habla de tres buses:
- el **bus de datos**, que lleva los datos en sí;
- el **bus de direcciones**, que indica **dónde** se va a leer o escribir (en qué posición de memoria);
- el **bus de control**, que lleva las **órdenes** («lee», «escribe») y las señales de sincronización.

La pregunta de examen lo resume así: el bus del sistema transfiere **datos, direcciones y señales de control entre la CPU, la memoria y los periféricos**.

Los **periféricos** son lo que se conecta al ordenador desde fuera. Se clasifican por el sentido de los datos: de **entrada** (teclado, ratón, escáner), de **salida** (monitor, impresora) y de **entrada/salida** (un disco externo, una pantalla táctil).

## Varios discos a la vez: RAID
Un **RAID** (*Redundant Array of Independent Disks*) combina varios discos para que el sistema los vea como uno solo, y así ganar velocidad, seguridad frente a averías o ambas cosas. Los niveles que más se preguntan:
- **RAID 0** (*striping*, «en bandas»): reparte cada fichero entre los discos, así que lee y escribe más rápido. Pero no guarda copia: **si falla un disco, se pierde todo**.
- **RAID 1** (espejo): escribe lo mismo en dos discos. Si uno se rompe, el otro tiene todo.
- **RAID 5**: reparte los datos y además guarda **paridad**, una información calculada que permite reconstruir lo que había en un disco roto a partir de los demás. La paridad se reparte entre todos los discos. **Aguanta el fallo de 1 disco**.
- **RAID 6**: como el 5, pero con **doble paridad**. **Aguanta 2 fallos** a la vez.

En la lección de práctica de almacenamiento calcularás la capacidad útil de cada uno.`,
    quiz: [
      {
        q: 'Apagas el ordenador de golpe. ¿Qué pierdes?',
        options: ['Lo guardado en el SSD', 'Lo que estaba solo en la RAM', 'El sistema operativo', 'Los datos del disco duro'],
        answer: 1,
        why: 'La RAM es volátil: sin corriente se borra. Los discos (HDD o SSD) son no volátiles.',
      },
      {
        q: '¿Qué nivel de caché es el más rápido y el más pequeño?',
        options: ['L3', 'L2', 'L1', 'La RAM'],
        answer: 2,
        why: 'L1 está dentro de cada núcleo: es la más cercana a la CPU, la más rápida y la de menor capacidad.',
      },
      {
        q: 'Un SSD se diferencia de un HDD en que…',
        options: ['usa platos magnéticos que giran', 'no tiene partes móviles y usa memoria flash', 'es memoria volátil', 'necesita un cabezal de lectura'],
        answer: 1,
        why: 'El SSD guarda los datos en memoria flash no volátil y no tiene piezas mecánicas.',
      },
      {
        q: '¿Cuántos discos pueden fallar en un RAID 5 sin perder datos?',
        options: ['Ninguno', 'Uno', 'Dos', 'La mitad'],
        answer: 1,
        why: 'RAID 5 usa paridad distribuida y tolera el fallo de un único disco. RAID 6 tolera dos.',
      },
    ],
    exam: ['tai2025A-P23', 'tai2025A-P24', 'tai2025A-P25', 'tai2025A-P27', 'tai2024A-P21', 'tai2025X-P21', 'tai2025X-P23', 'tai2022-P24', 'tai2019-P28'],
  },
  {
    id: 'f-numeracion',
    type: 'concept',
    title: 'Bits, bytes y sistemas de numeración',
    summary: 'Binario, hexadecimal y unidades: la base de todo lo demás.',
    body: `Un ordenador está hecho de circuitos que solo distinguen **dos estados**: pasa corriente o no pasa. Por eso todo lo que guarda (números, textos, fotos, música) acaba escrito con solo dos cifras, el **0** y el **1**. Esta lección explica cómo se cuenta así y por qué aparecen tanto el binario y el hexadecimal en el examen.

## Bits y bytes
Cada uno de esos ceros o unos es un **bit** (de *binary digit*, dígito binario), la unidad mínima de información. Un bit solo puede valer 0 o 1, así que por sí solo dice muy poco. Por eso se agrupan: **8 bits forman un byte**, que es la unidad con la que se mide casi todo.

¿Cuántos valores distintos caben en un byte? Cada bit añadido **duplica** las combinaciones: con 1 bit hay 2 (0 y 1), con 2 bits hay 4 (00, 01, 10, 11), con 3 hay 8… Con 8 bits hay 2⁸ = **256** combinaciones, que permiten representar los números del 0 al 255.

Esta regla es la más útil de toda la lección: **con n bits se pueden formar 2ⁿ valores distintos**. Se usa, por ejemplo, para calcular subredes IP: si en una red quedan 12 bits para numerar equipos, hay 2¹² = 4096 combinaciones.

## El sistema binario (base 2)
En decimal, el sistema de siempre, cada posición vale **10 veces** más que la de su derecha: unidades, decenas, centenas, millares. Por eso 352 es 3 centenas + 5 decenas + 2 unidades.

El binario funciona igual, pero cada posición vale **el doble** que la de su derecha. Empezando por la derecha, los pesos son 1, 2, 4, 8, 16, 32, 64, 128… Para pasar un número binario a decimal, se suman los pesos de las posiciones donde hay un 1:

\`1011\` → hay unos en las posiciones de peso 8, 2 y 1 (la del 4 tiene un 0) → 8 + 2 + 1 = **11**.

\`1101\` → 8 + 4 + 1 = **13**.

## El sistema hexadecimal (base 16)
Escribir en binario es largo y fácil de equivocarse. El **hexadecimal** es una forma compacta de escribir lo mismo: usa **16 símbolos**, las cifras del 0 al 9 y las letras de la **A a la F**, que valen A = 10, B = 11, C = 12, D = 13, E = 14 y F = 15.

Su gracia es que **cada cifra hexadecimal equivale exactamente a 4 bits** (porque 2⁴ = 16), de modo que un byte se escribe siempre con dos cifras hexadecimales: \`11111111\` es \`FF\`. Lo verás en:
- las direcciones **MAC** de las tarjetas de red: \`3C:52:82:1A:FF:07\`;
- los colores de las páginas web: \`#FF8800\` (cantidad de rojo, verde y azul);
- las direcciones IPv6 y los identificadores de Docker o de Git.

**Trampa de examen**: en 2024 preguntaron qué palabra era además un número hexadecimal válido, y la respuesta era **ACCEDA**. Para resolverlo no hay que calcular nada: basta con comprobar que **todas las letras estén entre la A y la F**. CAFE o ACCEDA valen; HOLA, CASA o GAFE no, porque llevan H, O, L, S o G.

## Unidades de tamaño
Los bytes se agrupan en múltiplos: **kilobyte** (KB), **megabyte** (MB), **gigabyte** (GB) y **terabyte** (TB), cada uno unas **mil veces** el anterior. (En la lección de práctica verás que hay dos versiones, la de 1000 y la de 1024, y cuándo se usa cada una.)

## Bits por segundo frente a bytes
Una confusión que cae a menudo: la **velocidad** de una conexión se mide en **bits** por segundo, con **b minúscula** (Mbps, megabits por segundo), mientras que el **tamaño** de un fichero se mide en **bytes**, con **B mayúscula** (MB). Como 1 byte son 8 bits, para pasar de una a otra se divide o multiplica por 8. Una fibra de 100 Mbps descarga como máximo unos 100 ÷ 8 = **12,5 MB** por segundo.`,
    quiz: [
      {
        q: '¿Cuánto vale 1101 (binario) en decimal?',
        options: ['11', '13', '15', '1101'],
        answer: 1,
        why: '8 + 4 + 0 + 1 = 13.',
      },
      {
        q: '¿Cuál de estas palabras es un número hexadecimal válido?',
        options: ['CAFE', 'HOLA', 'CASA', 'GAFE'],
        answer: 0,
        why: 'Solo valen las letras A-F. C, A, F y E lo son; en las demás aparecen H, O, L, S o G.',
      },
      {
        q: 'Si una red deja 8 bits para identificar equipos, ¿cuántas combinaciones hay?',
        options: ['8', '64', '256', '255'],
        answer: 2,
        why: '2⁸ = 256. (En redes se restan 2: la dirección de red y la de broadcast, y quedan 254 equipos.)',
      },
      {
        q: 'Una conexión de 100 Mbps transmite como máximo…',
        options: ['100 megabytes por segundo', '100 megabits por segundo', '100 megas de fichero', '800 megabytes por segundo'],
        answer: 1,
        why: 'La b minúscula es de bits. 100 Mbps son unos 12,5 MB/s (se divide entre 8).',
      },
    ],
    exam: ['tai2024A-P20'],
  },
  fArquitectura,
  fPerifericos,
  fBases,
  fAlmacenamiento,
  {
    id: 'f-so',
    type: 'concept',
    title: 'El sistema operativo, archivos y carpetas',
    summary: 'Qué hace un sistema operativo, el kernel, procesos, hilos y rutas.',
    body: `El **sistema operativo** (SO) es el programa que hace de intermediario entre el hardware y el resto de programas. Sin él, cada aplicación tendría que saber cómo hablar con cada modelo de disco, de tarjeta de red o de pantalla. Con él, el navegador simplemente pide «guarda este fichero» y el sistema operativo se encarga del resto. Ejemplos: **Windows**, **Linux** (en sus distribuciones Ubuntu, Red Hat, Debian…), **macOS**, **Android** o **iOS**.

## El kernel (núcleo)
El **kernel** o **núcleo** es la parte central del sistema operativo, la que se carga primero al arrancar y la única que habla directamente con el hardware. Sus funciones, tal y como las pregunta el examen, son tres:
- **Gestionar los procesos**: decide qué programa usa la CPU en cada momento y durante cuánto tiempo, para que parezca que todos funcionan a la vez (**multitarea**).
- **Gestionar la memoria**: reparte la RAM entre los programas y evita que uno lea o pise la memoria de otro.
- **Gestionar los dispositivos**: habla con discos, tarjeta de red, teclado… a través de los **controladores** (*drivers*), pequeños programas que saben manejar un dispositivo concreto.

Los programas piden estos servicios al kernel mediante **llamadas al sistema** (*system calls*): «abre este fichero», «envía estos datos por la red».

La interfaz gráfica, el navegador o los servicios de red **no** son parte del kernel: son programas que funcionan **encima** de él. **Trampa de examen**: el kernel es el núcleo **del sistema operativo**, no «el núcleo del procesador»; son dos cosas distintas que comparten nombre.

Dato que cae: **Android usa el kernel de Linux**. En cambio, iOS y macOS usan un kernel llamado XNU, que deriva de Mach.

## Procesos e hilos
Un **programa** es un fichero en el disco; un **proceso** es ese programa **en ejecución**, con su propia memoria y su estado. Si abres dos ventanas de la misma aplicación, puedes tener dos procesos del mismo programa.

Para llevar la cuenta de cada proceso, el sistema operativo guarda una ficha llamada **bloque de control de proceso** (**PCB**, *Process Control Block*). Ahí apunta todo lo necesario para pararlo y retomarlo más tarde justo donde estaba: su identificador (PID), su estado (en ejecución, listo, bloqueado), el valor de los registros y del contador de programa, la memoria que tiene asignada y los ficheros que tiene abiertos.

Dentro de un proceso puede haber varios **hilos** (*threads*): flujos de ejecución que avanzan **a la vez** y **comparten la memoria** del proceso. Son lo que permite que un mismo proceso haga varias tareas simultáneas o concurrentes. Por ejemplo, un navegador descarga un fichero en un hilo mientras pinta la página en otro, y un procesador de textos revisa la ortografía mientras escribes.

## Planificación de la CPU
Como hay muchos más procesos que núcleos, el kernel tiene que decidir a cuál le toca la CPU. La parte que lo decide es el **planificador**, y hay varios algoritmos clásicos:
- **FCFS** (*First Come, First Served*): por orden de llegada, como la cola del pan.
- **SJF** (*Shortest Job First*): primero el trabajo más corto.
- **Por prioridades**: primero el de mayor prioridad.
- **Round Robin** (turno rotatorio): a cada proceso se le da un **quantum**, una pequeña porción fija de tiempo de CPU. Si al acabar su quantum no ha terminado, vuelve al final de la cola y pasa el siguiente. Es la base de la multitarea de los sistemas actuales. Si una pregunta habla de «quantum», la respuesta es Round Robin.

## Archivos, carpetas y rutas
Los datos se guardan en **ficheros**, organizados en **directorios** (carpetas) que forman un árbol: unas carpetas dentro de otras. La posición de un fichero se escribe con una **ruta**:
- En Linux todo cuelga de un único punto, la **raíz**, que se escribe \`/\`. Las carpetas se separan también con \`/\`: \`/home/ana/notas.txt\`.
- En Windows cada disco tiene su letra y las carpetas se separan con la barra invertida: \`C:\\Users\\Ana\\notas.txt\`.

Hay dos tipos de ruta:
- **Absoluta**: empieza desde la raíz (\`/etc/hosts\`). Funciona estés donde estés.
- **Relativa**: parte de la carpeta en la que estás ahora (\`documentos/carta.txt\`). Dos atajos: \`.\` es la carpeta actual y \`..\` es la carpeta **padre** (la de un nivel más arriba). Si estás en \`/home/ana\`, la ruta \`../luis\` sube a \`/home\` y entra en \`luis\`: **/home/luis**.

## Sistemas de ficheros
Un **sistema de ficheros** es el formato con el que se organiza un disco o una partición: cómo se guardan los ficheros, sus nombres, sus permisos y el espacio libre. Los más comunes:
- **NTFS**, el de Windows.
- **ext4** y **XFS**, los de Linux.
- **APFS**, el de macOS.
- **FAT32** y **exFAT**, los «universales», que entienden casi todos los sistemas y dispositivos (pendrives, cámaras).

FAT32 tiene un límite de **4 GB por fichero** y Windows no permite formatear con él volúmenes de más de 32 GB. **exFAT** quita esos límites y se lee y escribe **de forma nativa** (sin instalar nada) tanto en **Windows** como en **macOS**. Por eso es la respuesta cuando el examen pregunta por un formato compartido entre los dos con volúmenes grandes.

En la ruta de Linux aprenderás a moverte por este árbol con la terminal.`,
    quiz: [
      {
        q: '¿Qué parte del SO reparte la CPU y la memoria entre los programas?',
        options: ['La interfaz gráfica', 'El kernel', 'El navegador', 'La BIOS'],
        answer: 1,
        why: 'El kernel gestiona procesos, memoria y dispositivos.',
      },
      {
        q: 'Estás en /home/ana. ¿A qué carpeta lleva la ruta relativa ../luis?',
        options: ['/home/ana/luis', '/home/luis', '/luis', '/home/ana/../luis/ana'],
        answer: 1,
        why: '.. sube a /home y desde ahí se entra en luis: /home/luis.',
      },
      {
        q: '¿Qué permite que un proceso haga varias tareas a la vez compartiendo memoria?',
        options: ['La paginación', 'Los hilos', 'La segmentación', 'El RAID'],
        answer: 1,
        why: 'Los hilos (threads) son flujos de ejecución dentro de un mismo proceso.',
      },
      {
        q: '¿Qué formato de disco usan de forma nativa tanto Windows como macOS, sin el límite de 4 GB por fichero?',
        options: ['NTFS', 'APFS', 'exFAT', 'ext4'],
        answer: 2,
        why: 'exFAT funciona en ambos y admite ficheros grandes. Salió en el examen de 2025.',
      },
    ],
    exam: ['tai2024A-P26', 'tai2024A-P55', 'tai2025A-P31', 'tai2025A-P59', 'tai2025X-P25', 'tai2025X-P32', 'tai2022-P61'],
  },
  fMoviles,
  {
    id: 'f-redes',
    type: 'concept',
    title: 'Redes: IP, máscaras y el modelo OSI',
    summary: 'Cómo se comunican los equipos y cómo calcular subredes (cae siempre).',
    body: `Una **red** es un conjunto de equipos conectados que intercambian datos. Para que un dato llegue a su destino, cada equipo necesita una dirección, igual que una carta necesita unas señas. Esta lección explica las dos direcciones que tiene cada equipo, cómo se calcula el tamaño de una red (cae siempre en el supuesto práctico) y el modelo de capas con el que se describe todo lo demás.

## Dos direcciones: MAC e IP
- La dirección **MAC** es la dirección **física**: viene grabada de fábrica en la tarjeta de red y se escribe en hexadecimal, por ejemplo \`3C:52:82:1A:FF:07\`. Sirve para entregar datos **dentro de la misma red local**.
- La dirección **IP** es la dirección **lógica**: se asigna según la red en la que estés conectado, por ejemplo \`192.168.1.20\`. Si te llevas el portátil a otra oficina, la MAC es la misma pero la IP cambia. Sirve para llegar **de una red a otra**.

Tres protocolos ayudan a manejarlas:
- **ARP** (*Address Resolution Protocol*) averigua la **MAC a partir de una IP**, es decir, la dirección física a partir de la lógica. (Su contrario, el antiguo **RARP**, obtenía la IP a partir de la MAC.)
- **DHCP** reparte las IP automáticamente a los equipos que se conectan.
- **DNS** traduce nombres que entendemos (\`www.boe.es\`) a las IP que entienden las máquinas.

## Dirección IP: 32 bits en cuatro trozos
Un ordenador solo maneja **bits**, ceros y unos. Una dirección **IPv4** es una fila de **32 bits**; para que una persona pueda leerla se parte en **4 trozos de 8 bits**, llamados **octetos**, y cada trozo se escribe como un número decimal separado por puntos: \`192.168.1.20\`. Con 8 bits se pueden formar 256 combinaciones, por eso cada número va del **0 al 255**. Y como son 4 octetos de 8 bits, 4 × 8 = **32**: de ahí sale el 32 que vas a restar en todos los cálculos.

Una parte de esos 32 bits, la de la izquierda, identifica la **red**, y el resto identifica al **equipo** (*host*) dentro de esa red. Es como una dirección postal: todos los vecinos de una calle comparten el nombre de la calle (la red) y cada uno tiene su número de portal (el equipo).

## La máscara: dónde se corta
La **máscara** dice cuántos bits, contando desde la izquierda, son de red. Se escribe de dos formas que significan lo mismo:
- **Prefijo** (notación con barra): \`/24\` significa «los 24 primeros bits son la red».
- **Máscara decimal**: se escribe como una IP, poniendo a 1 los bits de red y a 0 los de equipo. /24 son 24 unos y 8 ceros, \`11111111.11111111.11111111.00000000\`, que en decimal es \`255.255.255.0\`.

Lo primero que se hace en **cualquier** ejercicio es una resta: **bits de equipo = 32 − prefijo**. Un /24 deja 32 − 24 = 8 bits para los equipos; un /26 deja 6; un /20 deja 12.

## El binario justo que hace falta
No hay que pasar direcciones enteras a binario, pero sí saber dos cosas.

**1. Lo que vale cada bit de un octeto.** Los 8 bits de un octeto valen, de izquierda a derecha:

| Bit | 1.º | 2.º | 3.º | 4.º | 5.º | 6.º | 7.º | 8.º |
|---|---|---|---|---|---|---|---|---|
| Vale | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |

Un octeto vale la suma de los bits que están a 1. Si están los 8: 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = **255**. En una máscara los unos van siempre seguidos desde la izquierda, así que un octeto de máscara solo puede valer uno de estos nueve números:

| Bits a 1 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|---|
| Valor | 0 | 128 | 192 | 224 | 240 | 248 | 252 | 254 | 255 |

No hace falta memorizarla: cada valor es el anterior más el bit siguiente (128; 128 + 64 = 192; 192 + 32 = 224…). Cualquier otro número, como 194, no es una máscara válida.

**2. Las potencias de 2.** 2ʰ («2 elevado a h») es multiplicar 2 por sí mismo h veces. Con h bits se pueden formar 2ʰ combinaciones, y cada bit más **duplica** la cantidad: 2¹ = 2, 2² = 4, 2³ = 8, 2⁴ = 16, 2⁵ = 32, 2⁶ = 64, 2⁷ = 128, 2⁸ = 256, 2⁹ = 512, 2¹⁰ = 1024, 2¹¹ = 2048, 2¹² = 4096.

## Pasar del prefijo a la máscara y al revés
**De prefijo a máscara**: reparte los bits de red en grupos de 8, de izquierda a derecha. Cada grupo completo es un 255; el grupo incompleto se busca en la tabla de arriba; y los octetos que no tienen ningún bit de red son 0.
- /26 = 8 + 8 + 8 + **2** → 255.255.255.**192** (2 bits a 1: 128 + 64).
- /20 = 8 + 8 + **4** → 255.255.**240**.0 (4 bits a 1: 128 + 64 + 32 + 16).
- /21 = 8 + 8 + **5** → 255.255.**248**.0.

**De máscara a prefijo**: se cuentan los unos. Cada 255 son 8 y el octeto incompleto se mira en la tabla. 255.255.255.128 son 8 + 8 + 8 + 1 = **/25**, como preguntó el supuesto de 2019.

## Cuántos equipos caben
Con **h** bits de equipo hay **2ʰ direcciones**. Pero en cada red hay dos direcciones reservadas que no se pueden dar a ningún equipo:
- la **dirección de red**, la **primera** del rango (todos los bits de equipo a 0), que sirve de «nombre» de la red;
- la de **broadcast** (difusión, «a todos»), la **última** del rango (todos los bits de equipo a 1): lo que se envía a ella les llega a todos los equipos de esa red.

Por eso caben **2ʰ − 2** equipos. Siempre son los mismos tres pasos:
1. Bits de equipo: 32 − prefijo.
2. Direcciones: 2 elevado a ese número.
3. Equipos: le restas 2.

Con un /24: 32 − 24 = 8 → 2⁸ = 256 direcciones → **254** equipos. Con un /20: 32 − 20 = 12 → 2¹² = 4096 → **4094** equipos.

## Red y broadcast de una IP: la receta
La pregunta típica es «el equipo 192.168.1.100/26, ¿en qué red está y cuál es su broadcast?». Se resuelve siempre igual:

**Paso 1. ¿En qué octeto corta el prefijo?** El 1.er octeto cubre los bits 1 a 8; el 2.º, del 9 al 16; el 3.º, del 17 al 24, y el 4.º, del 25 al 32. El 26 cae en el **4.º octeto**. Solo hay que hacer cuentas en ese octeto: los de su izquierda son enteros de red y se **copian tal cual** (192.168.1).

**Paso 2. Tamaño del bloque.** Toma el valor de la máscara en ese octeto y réstalo de 256. /26 es 255.255.255.**192**, así que el bloque es 256 − 192 = **64**: en ese octeto las redes van de 64 en 64.

**Paso 3. Escribe los múltiplos del bloque**, empezando en 0, hasta llegar a 256: **0, 64, 128, 192** (y 256). Cada uno es el principio de una red.

**Paso 4. Mira entre qué dos múltiplos cae la IP.** El 100 está entre el 64 y el 128:
- **red**: el múltiplo de abajo → 192.168.1.**64**;
- **broadcast**: el múltiplo de arriba menos 1 → 128 − 1 → 192.168.1.**127**;
- **equipos utilizables**: todo lo de en medio, de **192.168.1.65 a 192.168.1.126** (62 equipos, lo mismo que da 2⁶ − 2).

**Cuando el prefijo corta en el 3.er octeto** se hace exactamente igual, con un añadido: el octeto que queda a la **derecha** es entero de equipo, así que en la dirección de red vale **0** y en la de broadcast, **255**. Ejemplo: 172.16.37.200/20.
1. El 20 cae en el **3.er octeto** (bits 17 a 24). Se copia 172.16.
2. /20 es 255.255.**240**.0 → bloque 256 − 240 = **16**.
3. Múltiplos de 16: 0, 16, 32, 48, 64…
4. El 37 está entre el **32** y el **48**. Red: 172.16.**32.0**. Broadcast: 172.16.**47.255**. Equipos: de 172.16.32.1 a 172.16.47.254 (4094, lo que da 2¹² − 2).

**Error típico**: fijarse solo en el último número. En una /20 la red **no** es 172.16.37.0; hay que trabajar en el octeto donde corta la máscara.

## Dividir una red en subredes
Hacer **subredes** (*subnetting*) es partir una red grande en varias más pequeñas e iguales: una por planta, por departamento… Se consigue **tomando prestados bits** de la parte de equipo para usarlos como bits de red. Cada bit prestado **duplica** el número de subredes y parte por la mitad el tamaño de cada una.
1. **¿Cuántos bits hacen falta?** El menor número **n** con el que 2ⁿ llega a las subredes pedidas. Para 4 subredes, 2² = 4 → n = 2. Para 600, 2⁹ = 512 no llega y 2¹⁰ = 1024 sí → n = 10.
2. **Nuevo prefijo** = prefijo original + n.
3. **Lista las subredes** con el bloque del nuevo prefijo: la primera empieza donde empieza la red original y cada una empieza un bloque más allá.

Ejemplo del supuesto: **partir 10.30.24.0/21 en 4 subredes iguales y decir cuál es la tercera**.
1. 4 subredes → 2 bits prestados.
2. /21 + 2 = **/23**.
3. El 23 cae en el 3.er octeto, con 23 − 16 = 7 bits de red en él → máscara 255.255.**254**.0 → bloque 256 − 254 = **2**. Empezando en 24, de 2 en 2: 10.30.**24**.0, 10.30.**26**.0, **10.30.28.0** y 10.30.**30**.0. La tercera es **10.30.28.0/23**, que va de 10.30.28.0 a 10.30.29.255.

**Al revés: una subred para N equipos.** Si piden la máscara de una red donde quepan, por ejemplo, 50 equipos, busca el menor h con 2ʰ − 2 ≥ 50: con 5 bits, 32 − 2 = 30, no llega; con 6, 64 − 2 = 62, sí. h = 6 → prefijo 32 − 6 = **/26**.

## Ejemplos de examen
- **Hosts de 10.30.16.0/20**: 32 − 20 = 12 bits → 2¹² − 2 = **4094 hosts**.
- **Primera subred /25 de 10.30.16.0**: /25 corta en el 4.º octeto con 1 bit de red (máscara .128) → bloque 256 − 128 = 128. Va de **10.30.16.0** (red) a **10.30.16.127** (broadcast).
- **Broadcast de 192.168.1.0/26**: bloque 64, así que la red .0 llega hasta el 63: broadcast **192.168.1.63**.
- **Crear 600 subredes dentro de 10.0.0.0/8**: hacen falta 10 bits (2¹⁰ = 1024) → 8 + 10 = **/18**.

**¿Están dos IP en la misma red?** Calcula el bloque y mira en qué bloque cae cada una. Con máscara \`255.255.255.192\` (/26) los bloques son de 64: .0-.63, .64-.127, .128-.191 y .192-.255. La 192.168.123.**71** cae en el bloque .64-.127 y la .**133** en el .128-.191, así que están en **redes distintas**. En la ruta de Redes practicarás todo esto con ejercicios al azar que, si fallas, te enseñan la solución paso a paso.

## El modelo OSI (7 capas)
Enviar un dato por una red implica muchas tareas: convertirlo en señales eléctricas, decidir el camino, comprobar que llega entero… El **modelo OSI** (de la organización ISO) las ordena en **7 capas**, y cada una se ocupa de una cosa. De abajo a arriba:
1. **Física**: los cables, las señales y los conectores. Aquí trabaja el **hub** (concentrador), que se limita a repetir la señal por todos sus puertos.
2. **Enlace de datos**: entrega los datos dentro de la red local usando las MAC. Aquí trabajan el **switch** (conmutador) y el **puente** (*bridge*).
3. **Red**: lleva los datos de una red a otra eligiendo el camino. Aquí están **IP** y el **router** (enrutador o encaminador): el router es el equipo de interconexión de **nivel 3**.
4. **Transporte**: entrega los datos al programa correcto (mediante **puertos**) y, con **TCP**, garantiza que lleguen completos y en orden. **UDP** es la alternativa rápida, sin garantías.
5. **Sesión**: abre, mantiene y cierra el diálogo entre los dos extremos.
6. **Presentación**: se ocupa del **formato** de los datos: negocia la sintaxis de transferencia (cómo se codifican) y aplica transformaciones como el **cifrado** y la **compresión**.
7. **Aplicación**: los protocolos que usan los programas: HTTP (web), DNS, SMTP (correo)…

## Servicios y primitivas entre capas
En OSI, cada capa **da servicio a la de encima**: la capa N ofrece sus servicios a la N+1 y usa los de la N−1. Las capas se piden cosas con cuatro mensajes llamados **primitivas**:
- **Request** (petición): la capa de arriba pide algo en el emisor.
- **Indication** (indicación): se avisa a la capa de arriba en el receptor de que ha llegado la petición.
- **Response** (respuesta): el receptor contesta.
- **Confirm** (confirmación): se avisa al emisor de la respuesta.

Un **servicio confirmado** usa **las cuatro** primitivas, porque el emisor espera respuesta. Un **servicio no confirmado** usa solo **Request e Indication**: se envía y no se espera nada.

## El modelo TCP/IP y Ethernet
El modelo que se usa de verdad en Internet, **TCP/IP**, agrupa las 7 capas en 4: **acceso a red** (física y enlace), **Internet** (IP, ICMP), **transporte** (TCP, UDP) y **aplicación** (sesión, presentación y aplicación juntas).

Las normas de las redes locales las publica el **IEEE** en la familia **802**. La que más se pregunta es **IEEE 802.3**, que define **Ethernet**, las redes de cable: su capa física y su método de acceso al medio, **CSMA/CD** (cada equipo escucha antes de transmitir y, si dos chocan, esperan un tiempo al azar). Otras: **802.11** es el Wi-Fi y **802.15.1** el Bluetooth.

## Topologías
La **topología** es la forma en que se conectan los equipos. En **estrella**, todos se conectan a un nodo central (un switch): es lo habitual hoy, y si falla un cable solo cae ese equipo. En **bus**, todos comparten un único cable con **terminadores** en los extremos. En **anillo**, cada equipo se conecta al siguiente formando un círculo. En **malla**, hay varios caminos entre equipos (muy fiable). El **árbol** es una jerarquía de estrellas.`,
    quiz: [
      {
        q: '¿Cuántos equipos caben en una red /24?',
        options: ['256', '254', '255', '24'],
        answer: 1,
        why: '32 − 24 = 8 bits → 2⁸ − 2 = 254.',
      },
      {
        q: '¿Qué protocolo obtiene la MAC a partir de la IP?',
        options: ['DNS', 'DHCP', 'ARP', 'NAT'],
        answer: 2,
        why: 'ARP (Address Resolution Protocol).',
      },
      {
        q: '¿Cuál es el broadcast de 192.168.1.0/26?',
        options: ['192.168.1.255', '192.168.1.63', '192.168.1.64', '192.168.1.127'],
        answer: 1,
        why: 'Un /26 tiene 2⁶ = 64 direcciones: de .0 a .63. La última es el broadcast.',
      },
      {
        q: '¿Cuál es la dirección de red del equipo 192.168.1.100/26?',
        options: ['192.168.1.0', '192.168.1.64', '192.168.1.100', '192.168.1.127'],
        answer: 1,
        why: 'Bloque: 256 − 192 = 64. El 100 cae entre el 64 y el 128, así que la red es .64 (y el broadcast, .127).',
      },
      {
        q: '¿Cuál es el broadcast de 172.16.37.200/20?',
        options: ['172.16.37.255', '172.16.47.255', '172.16.32.255', '172.16.255.255'],
        answer: 1,
        why: '/20 corta en el tercer octeto (máscara 240): bloque 16. El 37 cae entre el 32 y el 48, así que el broadcast es 172.16.47.255, con el último octeto entero a 255.',
      },
      {
        q: '¿En qué capa OSI se cifran y comprimen los datos?',
        options: ['Sesión', 'Transporte', 'Presentación', 'Aplicación'],
        answer: 2,
        why: 'La capa 6, presentación, se ocupa del formato, el cifrado y la compresión.',
      },
    ],
    exam: ['tai2025A-S2-1', 'tai2025A-S2-2', 'tai2025A-S2-3', 'tai2025A-P73', 'tai2024A-S2-1', 'tai2024A-P74', 'tai2024A-P58', 'tai2025A-P71', 'tai2025X-P78', 'tai2022-P71', 'tai2022-P74'],
  },
  {
    id: 'f-programar',
    type: 'concept',
    title: '¿Qué es programar?',
    summary: 'Variables, condiciones, bucles y lógica booleana, sin instalar nada.',
    body: `**Programar** es escribir instrucciones precisas para que el ordenador las ejecute en orden. El ordenador no interpreta intenciones: hace exactamente lo que pone, ni más ni menos. Da igual el lenguaje (Java, C#, Python, JavaScript…): las ideas básicas son las mismas en todos, y el examen las pregunta con pequeños fragmentos de código que hay que leer.

## Variables y tipos
Una **variable** es una caja con nombre que guarda un valor, que puede cambiar mientras el programa se ejecuta: \`x = 5\` guarda un 5 en la caja \`x\`, y \`x = x + 1\` saca lo que hay, le suma 1 y lo vuelve a guardar.

Cada valor tiene un **tipo**, que indica qué clase de dato es y qué operaciones admite. Los más comunes:
- **entero** (\`int\`): números sin decimales, como 7 o −3;
- **decimal** (\`float\`, \`double\`): números con decimales, como 3,14;
- **texto** (\`string\`, cadena de caracteres): \`"Hola"\`;
- **booleano** (\`boolean\`): solo puede valer **verdadero** (\`true\`) o **falso** (\`false\`). Es el resultado de cualquier comparación.

## Operadores
Los **operadores** son los símbolos que combinan valores:
- **Aritméticos**: \`+\`, \`-\`, \`*\` (multiplicar), \`/\` (dividir) y \`%\`, el **módulo**, que da el **resto** de la división entera. \`17 % 5\` es **2**, porque 17 entre 5 cabe 3 veces (15) y sobran 2. Se usa mucho para saber si un número es par: \`14 % 2\` da 0 (par) y \`7 % 2\` da 1 (impar).
- **De comparación**: \`==\` (igual), \`!=\` (distinto), \`>\`, \`>=\`, \`<\`, \`<=\`. Ojo: un solo \`=\` **asigna** un valor; dos \`==\` **comparan**.
- **Lógicos**, que combinan booleanos:
  - **AND** (\`&&\`, «y»): es verdadero solo si **las dos** partes lo son.
  - **OR** (\`||\`, «o»): es verdadero si **al menos una** lo es.
  - **NOT** (\`!\`, «no»): le da la vuelta: lo verdadero pasa a falso y al revés.

**Cómo resolver las preguntas de lógica**: sustituye cada variable por su valor, resuelve cada comparación por separado y, al final, combina. Con a = 1, b = 2 y c = 3, en \`NOT (a == c) AND (c > b)\`: a == c es 1 == 3, falso, y NOT lo convierte en verdadero; c > b es 3 > 2, verdadero. Verdadero AND verdadero = **true**.

## Condiciones
Una **condición** hace que el programa tome un camino u otro: \`if (edad >= 18) { … } else { … }\` ejecuta el primer bloque si la condición es verdadera y el segundo si es falsa.

Su forma abreviada es el **operador ternario**, que devuelve un valor u otro: \`condición ? valorSiVerdadero : valorSiFalso\`.

Ejemplo del examen de 2025: con a = 10, b = 4 y c = 4, ¿cuánto vale \`(a + b) % 2 == 0 ? c + 4 : c - 2\`? Primero la condición: (10 + 4) % 2 es 14 % 2, que da 0, y 0 == 0 es verdadero. Como es verdadera, se toma la primera opción: c + 4 = **8**.

## Bucles
Un **bucle** repite un bloque de instrucciones mientras se cumpla una condición: \`while (x < 100) { … }\` vuelve a ejecutar el bloque una y otra vez hasta que x deje de ser menor que 100. Si dentro del bucle nada consigue que la condición llegue a ser falsa, el programa no termina nunca: es un **bucle infinito**.

Ejemplo del examen de 2024: \`x=0; while x<100 do (x=x+1; print x; x=x-1;)\`. Sigue cada vuelta a mano: x vale 0, sube a 1, se imprime un 1 y vuelve a bajar a 0. En la siguiente vuelta pasa lo mismo, así que x nunca llega a 100: es un **bucle infinito** que imprime 1 sin parar. Este es el método para cualquier pregunta de bucles: **haz una tabla con el valor de cada variable en cada vuelta**.

## Funciones y procedimientos
Una **función** es un bloque de instrucciones con nombre que se puede llamar desde varios sitios. Recibe datos de entrada, llamados **parámetros**, y puede **devolver** un resultado. Un **procedimiento** es lo mismo pero sin devolver nada (hace algo, como imprimir). Hay dos formas de pasar los parámetros:
- **Por valor**: la función recibe una **copia** del dato. Si la modifica, el original no cambia.
- **Por referencia**: la función recibe **el original** (en realidad, dónde está guardado). Si lo modifica, el cambio se ve fuera. Por eso un parámetro por referencia sirve como parámetro de **entrada/salida**: entra con un valor y sale con otro.

## Cómo se ejecuta un programa: compilador, intérprete y transpilador
El ordenador solo entiende **código máquina** (instrucciones binarias de su procesador), pero nosotros escribimos **código fuente** en un lenguaje legible. Hay tres formas de salvar esa distancia:
- Un **compilador** traduce **todo** el código fuente a código máquina (o a un código intermedio) **antes** de ejecutarlo, y genera un ejecutable. Así funcionan C o C++. Java y C# compilan a un código intermedio (*bytecode*) que luego ejecuta una máquina virtual.
- Un **intérprete** lee el código fuente y lo va **ejecutando instrucción a instrucción**, sin generar un ejecutable. Así funcionan tradicionalmente Python o JavaScript.
- Un **transpilador** traduce código fuente de un lenguaje a **otro lenguaje de nivel parecido**, también legible: por ejemplo, de **TypeScript a JavaScript**. **Trampa del examen de 2022**: un transpilador **no** es «un intérprete y un compilador al mismo tiempo»; es un traductor entre lenguajes de alto nivel.

En la ruta de Programación practicarás todo esto leyendo y ejecutando código de verdad en JavaScript, Java y C#.`,
    quiz: [
      {
        q: '¿Cuánto vale 17 % 5?',
        options: ['3', '2', '3,4', '12'],
        answer: 1,
        why: '17 entre 5 da 3 y sobran 2: el módulo es el resto, 2.',
      },
      {
        q: 'Con a = 1 y c = 3, ¿qué devuelve NOT (a == c) AND (c > a)?',
        options: ['true', 'false', 'Error', 'null'],
        answer: 0,
        why: 'a == c es false, así que NOT da true; c > a es true. true AND true = true.',
      },
      {
        q: '¿Qué tipo de paso de parámetros permite que la función modifique la variable original?',
        options: ['Por valor', 'Por referencia', 'Por copia', 'Ninguno'],
        answer: 1,
        why: 'Por referencia la función trabaja sobre el dato original.',
      },
    ],
    exam: ['tai2024A-P34', 'tai2024A-P35', 'tai2024A-P36', 'tai2025A-P40', 'tai2022-P38'],
  },
  fEstructuras,
];
