// Bloque II · Tecnología básica. Fichas de repaso propias (ver bloque1.js).

export const bloque2 = [
  {
    id: 'B2T01',
    short: 'Informática básica y arquitectura',
    title:
      'Informática básica. Representación y comunicación de la información: elementos constitutivos de un sistema de información. Características y funciones. Arquitectura de ordenadores. Componentes internos de los equipos microinformáticos.',
    lessons: ['f-ordenador', 'f-numeracion', 'f-bases', 'f-almacenamiento'],
    body: `## Datos, información y sistemas de información
Un **dato** es un hecho sin interpretar: el número «38,5», por ejemplo. La **información** es el dato procesado y puesto en contexto, de forma que tiene significado para alguien: «el paciente tiene 38,5 ºC de fiebre». La informática es, precisamente, el tratamiento **automático** de la información.

Un **sistema de información** es el conjunto de elementos que **recoge, almacena, procesa y distribuye** información para una organización. Sus elementos son las **personas**, los **procedimientos** (las normas sobre cómo se trabaja), los **datos** y los **recursos técnicos** (hardware y software). El **sistema informático** es solo la parte técnica: un sistema de información puede existir incluso en papel, pero el sistema informático es el que lo automatiza.

## Arquitectura de Von Neumann
Es el modelo en el que se basan casi todos los ordenadores actuales. Su idea central es que **el programa y los datos comparten la misma memoria**: las instrucciones se guardan como si fueran datos, y por eso basta con cargar otro programa para que el ordenador haga otra cosa.

Sus componentes son:
- La **CPU** (unidad central de proceso), que ejecuta las instrucciones. A su vez tiene tres partes:
  - La **unidad de control**, que lee cada instrucción, la interpreta y coordina al resto de componentes.
  - La **ALU** (unidad aritmético-lógica), que hace las operaciones: sumas, restas, comparaciones, operaciones lógicas (AND, OR…).
  - Los **registros**, pequeñas memorias dentro de la CPU, muy rápidas, que guardan los datos con los que se está trabajando en ese instante.
- La **memoria**, donde están el programa y los datos.
- Las unidades de **entrada/salida**, que comunican con los periféricos.
- Los **buses**, los caminos por los que viaja la información entre componentes. Hay tres: el **bus de datos** (transporta los datos), el **bus de direcciones** (indica en qué posición de memoria se lee o escribe) y el **bus de control** (lleva las órdenes, como «leer» o «escribir»).

La arquitectura **Harvard**, en cambio, **separa la memoria de instrucciones de la de datos**, con buses distintos, de modo que puede leer una instrucción y un dato a la vez. Se usa en microcontroladores y procesadores de señal, y los procesadores actuales la aplican dentro de la caché L1.

**Ciclo de instrucción**: la CPU repite sin parar dos fases:
1. **Búsqueda** (o captación, *fetch*): el **contador de programa** indica la dirección de la siguiente instrucción, que se trae de memoria al **registro de instrucción**.
2. **Ejecución**: la unidad de control descodifica la instrucción y la ejecuta (normalmente con la ALU). Después, el contador de programa avanza a la siguiente.

**Registros que se preguntan**:
- **PC** (*Program Counter*, contador de programa): guarda la **dirección de la siguiente instrucción** que se va a ejecutar.
- **IR** (*Instruction Register*, registro de instrucción): guarda la **instrucción** que se está ejecutando.
- **MAR** (*Memory Address Register*): la **dirección** de memoria a la que se va a acceder. **MDR** (*Memory Data Register*): el **dato** que se lee de memoria o se va a escribir en ella.
- El **acumulador**: guarda los resultados intermedios de la ALU.

## Taxonomía de Flynn (arquitecturas paralelas)
Clasifica los ordenadores según cuántos **flujos de instrucciones** y cuántos **flujos de datos** procesan a la vez:
- **SISD** (*Single Instruction, Single Data*): una instrucción sobre un dato cada vez. Es el ordenador clásico de un solo núcleo.
- **SIMD** (*Single Instruction, Multiple Data*): la **misma instrucción sobre muchos datos** a la vez. Es lo que hacen los procesadores vectoriales y las **GPU** (tarjetas gráficas), por ejemplo al aplicar el mismo cálculo a todos los píxeles de una imagen.
- **MISD** (*Multiple Instruction, Single Data*): varias instrucciones sobre el mismo dato. Es un caso **teórico**, sin apenas uso práctico.
- **MIMD** (*Multiple Instruction, Multiple Data*): varias instrucciones sobre varios datos, de forma independiente. Son los procesadores **multinúcleo** y los **clústeres** (grupos de ordenadores que trabajan juntos).

## Memoria
**Jerarquía de memoria**: ninguna memoria es a la vez rápida, grande y barata, así que se combinan varias. Van de la más rápida, pequeña y cara a la más lenta, grande y barata:

registros → caché **L1 → L2 → L3** → memoria RAM → disco

La **caché** es una memoria pequeña y muy rápida, situada entre la CPU y la RAM, que guarda copia de los datos que se usan más a menudo. La L1 es la más cercana al núcleo y la más rápida; la L3 suele ser compartida por todos los núcleos.

**Tipos de memoria**:
- **RAM** (*Random Access Memory*): se puede leer y escribir, y es **volátil**: pierde su contenido al apagar. Hay dos tecnologías:
  - **DRAM** (dinámica): necesita «refrescarse» continuamente, es más barata y densa, y se usa para la **memoria principal**.
  - **SRAM** (estática): no necesita refresco, es más rápida y cara, y se usa para la **caché**.
- **ROM** (*Read Only Memory*): **no volátil**, conserva los datos sin corriente. Sus variantes son la **PROM** (se programa una sola vez), la **EPROM** (se borra con luz ultravioleta) y la **EEPROM** (se borra eléctricamente). La memoria **flash**, la de los pendrives y los SSD, es un tipo de EEPROM que se borra por bloques.

**Principio de localidad**: los programas no acceden a la memoria al azar. Hay localidad **temporal** (un dato usado hace poco probablemente se volverá a usar pronto) y **espacial** (si se usa un dato, probablemente se usarán los que están a su lado). Es lo que hace útil la caché: si guarda lo usado recientemente y lo que está cerca, acierta la mayoría de las veces.

## Representación de la información
El ordenador trabaja internamente en **binario** (solo ceros y unos), porque sus circuitos tienen dos estados.

**Sistemas de numeración**: el **binario** (base 2), el **octal** (base 8) y el **hexadecimal** (base 16, con los dígitos 0-9 y las letras A-F para los valores del 10 al 15). El hexadecimal se usa mucho porque cada dígito equivale exactamente a 4 bits, así que es una forma corta de escribir binario: \`FF\` = \`11111111\` = 255.

**Códigos de caracteres**: asignan un número a cada letra o símbolo.
- **ASCII**: usa **7 bits**, así que tiene 128 caracteres (letras inglesas, cifras, signos y caracteres de control). No incluye la ñ ni los acentos.
- **ASCII extendido**: usa **8 bits** (256 caracteres) y añade esos caracteres, pero cada fabricante lo hizo a su manera.
- **Unicode**: un catálogo único con los caracteres de todos los idiomas. **UTF-8** es su codificación más usada: emplea **de 1 a 4 bytes** por carácter y es compatible con ASCII (los 128 primeros caracteres ocupan un solo byte y coinciden).

**Números**:
- Los **enteros con signo** se representan en **complemento a 2**: para obtener el negativo de un número se invierten todos sus bits y se suma 1. Así la resta se hace con el mismo circuito que la suma. Con n bits se representa del −2ⁿ⁻¹ al 2ⁿ⁻¹ − 1 (con 8 bits, de −128 a 127).
- Los **reales** (con decimales) se representan en **coma flotante IEEE 754**, una especie de notación científica en binario con signo, exponente y mantisa. La precisión **simple** usa **32 bits** y la **doble**, **64**.

**Unidades**: el **bit** es la unidad mínima (un 0 o un 1) y el **byte** son **8 bits**. Los múltiplos KB, MB, GB, TB… son, en sentido estricto, potencias de 10 (1 KB = 1000 bytes). Cuando se quiere expresar potencias de 2 se usan **KiB, MiB y GiB** (1 KiB = 1024 bytes). En la práctica mucha gente usa KB para 1024, de ahí que un disco de «1 TB» aparezca con menos espacio en el sistema operativo.`,
    quiz: [
      {
        q: 'En la arquitectura Von Neumann, programa y datos…',
        options: ['están en memorias separadas', 'comparten la misma memoria', 'están en la ALU', 'solo están en la caché'],
        answer: 1,
        why: 'Separarlos es la arquitectura Harvard.',
      },
      {
        q: 'Una GPU que aplica la misma instrucción a muchos datos es…',
        options: ['SISD', 'SIMD', 'MISD', 'MIMD'],
        answer: 1,
        why: 'Single Instruction, Multiple Data.',
      },
      {
        q: '¿Qué registro guarda la dirección de la siguiente instrucción?',
        options: ['IR', 'PC', 'MDR', 'Acumulador'],
        answer: 1,
        why: 'El contador de programa (Program Counter).',
      },
    ],
  },
  {
    id: 'B2T02',
    short: 'Periféricos, impresión, almacenamiento y videoconferencia',
    title:
      'Periféricos: conectividad y administración. Elementos de impresión. Elementos de almacenamiento. Elementos de visualización y digitalización. Elementos de videoconferencia.',
    lessons: ['f-ordenador', 'f-almacenamiento'],
    body: `## Periféricos y conectividad
Un **periférico** es cualquier dispositivo que se conecta al ordenador para introducir o sacar información. Se clasifican por el sentido de la información:
- De **entrada**: llevan información al ordenador (teclado, ratón, escáner).
- De **salida**: la sacan (monitor, impresora).
- De **entrada/salida**: hacen las dos cosas (un disco, una pantalla táctil).

Todo periférico tiene una parte **mecánica** y un **controlador**, que es su componente **electrónico**: el que se conecta al sistema, entiende sus órdenes y gobierna la parte mecánica. No hay que confundirlo con el *driver*, que es el software del sistema operativo que habla con ese controlador.

**Interfaces de conexión** (los «enchufes» y protocolos por los que se comunican):
- **USB** (*Universal Serial Bus*): el estándar universal. **USB 2.0** llega a **480 Mbps**; **USB 3.x**, de **5 a 20 Gbps**; **USB4** y **Thunderbolt**, hasta **40-80 Gbps**. El conector **USB-C** es reversible y sirve para datos, vídeo y carga. Ojo: USB-C es la forma del conector, no la velocidad.
- **SATA**: la interfaz clásica de los discos duros y SSD internos.
- **PCIe** (*PCI Express*): el bus interno de alta velocidad donde se conectan las tarjetas gráficas y los SSD NVMe.
- **FireWire**: antiguo, ya en desuso.
- **Bluetooth** (inalámbrico de corto alcance, para teclados, auriculares…) y **NFC** (inalámbrico de muy corto alcance, de unos centímetros).

**Vídeo**:
- **VGA**: conector **analógico**, antiguo.
- **DVI**: digital, el paso intermedio.
- **HDMI**: digital, lleva vídeo y audio por el mismo cable. **HDMI 2.0** llega a **18 Gbps** y **HDMI 2.1**, a **48 Gbps**.
- **DisplayPort**: digital, muy habitual en monitores de ordenador.

## Impresión
Las impresoras se dividen según si golpean o no el papel:
- **De impacto**: la **matricial** (de agujas), que golpea una cinta entintada contra el papel. Es ruidosa y de baja calidad, pero sigue usándose porque, al golpear, sirve para hacer **copias en papel autocopiativo** (varias hojas a la vez).
- **Sin impacto**:
  - **Inyección de tinta**: lanza gotas diminutas de tinta.
  - **Láser**: un láser «dibuja» la página en un **tambor** fotosensible, que atrae el **tóner** (un polvo); después el tóner se fija al papel con calor.
  - **Térmica**: calienta un papel especial (los tiques de caja).
  - **Sublimación**: la tinta pasa a gas y se impregna en el papel; se usa para fotografías.
- Los **plóteres** imprimen en **grandes formatos** (planos, carteles).

**Características** de una impresora: la **resolución** en **ppp** (puntos por pulgada), la **velocidad** en **ppm** (páginas por minuto) y el **lenguaje de descripción de página** que entiende, como **PCL** (de HP) o **PostScript** (de Adobe). Ese lenguaje describe la página completa (textos, fuentes, gráficos) para que la impresora la componga.

**IPP** (*Internet Printing Protocol*): conjunto de **estándares abiertos** que define la **impresión en red** de alto nivel. Funciona sobre **HTTP** y permite enviar trabajos, consultar el estado de la impresora o cancelar trabajos. Es el protocolo que usa, por ejemplo, el sistema de impresión CUPS de Linux y macOS.

## Almacenamiento
- **HDD** (disco duro): almacenamiento **magnético**, con **platos que giran** y **cabezales** que leen y escriben. Es barato por gigabyte, pero más lento y delicado frente a golpes.
- **SSD** (unidad de estado sólido): usa **memoria flash**, **sin partes móviles**, así que es mucho más rápido, silencioso y resistente. Se conecta por **SATA** (limitado a unos 600 MB/s) o por **NVMe** sobre **PCIe**, un protocolo pensado para la memoria flash que es varias veces más rápido. El formato **M.2** (una tarjeta pequeña que se inserta en la placa) es muy habitual; un M.2 puede ser SATA o NVMe.
- **Ópticos**: leídos con láser. **CD** (unos **700 MB**), **DVD** (**4,7 GB** por capa) y **Blu-ray** (**25 GB** por capa).
- **Cintas magnéticas** (**LTO**, *Linear Tape-Open*): tienen acceso secuencial (hay que avanzar la cinta para llegar a un dato) y son lentas, pero muy **baratas** y duraderas. Por eso se usan para **copias de seguridad** y **archivo a largo plazo**.

## Visualización y digitalización
**Tecnologías de pantalla**. Las LCD usan cristal líquido y una luz trasera, y se diferencian por el tipo de panel:
- **TN**: rápido y barato, pero con peores colores y ángulos de visión.
- **IPS**: **mejores colores** y **ángulos de visión** amplios; el habitual en diseño y oficina.
- **VA**: buen **contraste** (negros más profundos).
- **OLED** no es LCD: **cada píxel emite su propia luz**, sin luz trasera, por lo que consigue negros perfectos.

**Resoluciones** (píxeles en horizontal × vertical):
| Nombre | Resolución |
|---|---|
| HD | 1280×720 |
| Full HD | 1920×1080 |
| **WQHD/QHD** | **2560×1440** |
| 4K UHD | 3840×2160 |
| 8K | 7680×4320 |

**Digitalización**: el **escáner** convierte un papel en imagen; su calidad se mide por la **resolución óptica** en ppp (la real del sensor, no la interpolada por software). El **OCR** (*Optical Character Recognition*, reconocimiento óptico de caracteres) va un paso más allá: **convierte la imagen en texto** que se puede editar y buscar.

## Videoconferencia
**Elementos de un equipo de videoconferencia**:
- **Cámara**. En las salas se usan cámaras **PTZ** (*pan-tilt-zoom*): giran en horizontal, se inclinan en vertical y hacen zoom, a menudo controladas a distancia.
- **Micrófonos** y **altavoces** con **cancelación de eco**, que impide que el sonido de los altavoces vuelva a entrar por el micrófono y los demás se oigan a sí mismos.
- **Pantalla**.
- El **códec** (de *codificador-descodificador*): comprime el audio y el vídeo para enviarlos por la red y los descomprime al recibirlos. Sin compresión, el vídeo ocuparía un ancho de banda enorme.

**Códecs más comunes**:
- De **vídeo**: **H.264** (AVC), el más extendido; **H.265** (HEVC), que logra la misma calidad con aproximadamente la mitad de datos; **VP8/VP9** (de Google) y **AV1**, libre de patentes.
- De **audio**: **G.711** (el de la telefonía clásica), **G.722** (banda ancha, mejor calidad de voz) y **Opus** (abierto, el habitual en WebRTC).

**Protocolos de señalización**: la *señalización* es la parte que establece, controla y termina la llamada (quién llama a quién, qué códecs se usan). Los principales:
- **H.323**: de la **UIT-T** (el organismo de telecomunicaciones de la ONU), el veterano de la videoconferencia profesional. Su **gatekeeper** controla las llamadas: traduce direcciones y decide quién puede llamar y con qué ancho de banda.
- **SIP**: del **IETF** (el organismo que hace los estándares de internet), basado en texto, como HTTP. Es el más extendido en telefonía IP.
- **WebRTC**: permite videollamadas **desde el navegador sin instalar nada**.

Una vez establecida la llamada, el audio y el vídeo viajan por **RTP** (*Real-time Transport Protocol*), o por **SRTP** si van cifrados. **RTCP** acompaña a RTP y envía estadísticas de calidad (paquetes perdidos, retardo) para que los extremos se adapten.

**Multiconferencia** (más de dos participantes). Hay dos modelos de servidor:
- **MCU** (*Multipoint Control Unit*): recibe todos los flujos y normalmente los **mezcla** en uno solo (por ejemplo, un mosaico con todas las caras) que devuelve a cada participante; también puede conmutarlos, enviando solo el de quien habla. Exige **mucho procesamiento en el servidor**, pero **poco ancho de banda en el cliente**, que solo recibe un flujo.
- **SFU** (*Selective Forwarding Unit*): solo **reenvía** los flujos, sin mezclarlos, y cada participante recibe los de los demás por separado y los compone él. Gasta **menos servidor** y añade **menos retardo**, a cambio de más ancho de banda en el cliente. Es el modelo más común en **WebRTC**.

**Calidad de la videoconferencia**: depende de cuatro factores de la red:
- El **ancho de banda** disponible.
- La **latencia** (el retardo): según la Recomendación UIT-T **G.114**, si el retardo en un sentido se mantiene por debajo de **150 ms**, casi todas las aplicaciones (también la voz) tienen una interactividad prácticamente transparente; por encima, la gente empieza a pisarse al hablar. Y **400 ms** es el máximo que no se debe superar al planificar una red.
- El **jitter**: la **variación del retardo** entre paquetes, que produce cortes y saltos.
- La **pérdida de paquetes**.

Por eso en la red se **prioriza este tráfico con QoS** (*Quality of Service*): los routers y switches lo pasan por delante del resto.

**Plataformas**: Microsoft Teams, Zoom, Cisco Webex o **Jitsi**, que es **software libre** y se puede instalar en servidores propios.`,
    quiz: [
      {
        q: 'Resolución WQHD:',
        options: ['1920×1080', '2560×1440', '3840×2160', '1280×720'],
        answer: 1,
        why: 'WQHD/QHD es 2560×1440. 1920×1080 es Full HD.',
      },
      {
        q: '¿Qué tipo de panel LCD destaca por sus colores y ángulos de visión?',
        options: ['TN', 'IPS', 'CRT', 'Plasma'],
        answer: 1,
        why: 'IPS (In-Plane Switching).',
      },
      {
        q: 'Ancho de banda máximo de HDMI 2.1:',
        options: ['10 Gbps', '18 Gbps', '48 Gbps', '80 Gbps'],
        answer: 2,
        why: 'HDMI 2.1: 48 Gbps.',
      },
      {
        q: 'En una multiconferencia, el equipo que recibe los flujos de todos, los mezcla y devuelve uno a cada participante es…',
        options: ['Un gatekeeper', 'Una MCU', 'Una SFU', 'Un proxy SIP'],
        answer: 1,
        why: 'La MCU mezcla; la SFU solo reenvía los flujos.',
      },
    ],
  },
  {
    id: 'B2T03',
    short: 'Estructuras de datos, ficheros y algoritmos',
    title: 'Tipos abstractos y estructuras de datos. Organizaciones de ficheros. Algoritmos. Formatos de información y ficheros.',
    lessons: ['f-numeracion', 'f-programar'],
    body: `## Tipos abstractos de datos (TAD)
Un **tipo abstracto de datos** define **qué operaciones** ofrece un tipo de dato y qué hacen, con independencia de **cómo** se implementan por dentro. Por ejemplo, una pila se define por sus operaciones «apilar», «desapilar» y «consultar la cima», da igual si se guarda en un array o en una lista enlazada. Esta separación permite cambiar la implementación sin afectar a quien usa el tipo.

En Java, el TAD suele ser una *interface* (por ejemplo, \`List\`, que solo declara las operaciones) y la estructura de datos es la *class* que la implementa (\`ArrayList\` o \`LinkedList\`).

## Estructuras de datos
**Estáticas y dinámicas**:
- Las **estáticas** tienen un **tamaño fijo** que se decide al crearlas: los **arrays** (vectores de elementos del mismo tipo, a los que se accede por posición) y los **registros** (agrupan campos de tipos distintos, como el nombre y la edad de una persona).
- Las **dinámicas** **crecen y menguan** durante la ejecución, reservando memoria según hace falta. Son las listas enlazadas, las pilas, las colas, los árboles y los grafos.

**Listas enlazadas**: cada elemento (o **nodo**) guarda el dato y un **puntero** (una referencia) al siguiente. En las **simples** solo se puede avanzar; en las **dobles** cada nodo apunta también al anterior y se puede recorrer en los dos sentidos; en las **circulares** el último nodo apunta al primero.

**Pilas y colas**:
- **Pila**: funciona en **LIFO** (*Last In, First Out*): el último en entrar es el primero en salir, como una pila de platos. Sus operaciones son **push** (apilar) y **pop** (desapilar). Se usa, por ejemplo, para el botón «deshacer» o para las llamadas a funciones.
- **Cola**: funciona en **FIFO** (*First In, First Out*): el primero en entrar es el primero en salir, como la cola del supermercado. Se usa, por ejemplo, en la cola de impresión.
- **Bicola** (*deque*): permite insertar y sacar elementos **por los dos extremos**.

**Árboles**: estructuras jerárquicas con un nodo **raíz** del que cuelgan nodos **hijos**; los nodos sin hijos son las **hojas**.
- **Árbol binario de búsqueda**: cada nodo tiene como mucho dos hijos y se cumple que **izquierda < nodo < derecha**. Así, para buscar un valor basta con ir bajando a un lado o a otro, sin recorrerlo entero.
- **AVL**: un árbol binario de búsqueda **equilibrado por alturas**: las alturas de los dos subárboles de cada nodo difieren como mucho en uno. Si se desequilibra al insertar, se reorganiza con rotaciones. Así la búsqueda siempre es rápida.
- **Rojo-negro**: otro árbol de búsqueda equilibrado, en el que cada nodo es rojo o negro y se cumplen tres reglas: la **raíz es negra**, un **nodo rojo tiene hijos negros** y todo camino desde un nodo hasta las hojas tiene el **mismo número de nodos negros**.
- **2-3-4** y **B/B+**: árboles en los que un nodo puede tener **2, 3 o 4 hijos** (o más, en los B) y todas las **hojas están al mismo nivel**. Los **B+** guardan los datos solo en las hojas, que además están enlazadas entre sí, lo que permite recorrer rangos de valores rápidamente. Son la **base de los índices de las bases de datos**.

**Recorridos de un árbol**:
- **Preorden**: primero la raíz, luego el subárbol izquierdo y después el derecho.
- **Inorden**: izquierdo, raíz y derecho. En un árbol binario de búsqueda devuelve los valores **ordenados**.
- **Postorden**: izquierdo, derecho y, al final, la raíz.

Estos tres son recorridos **en profundidad** (DFS, *Depth-First Search*: se baja hasta el fondo de una rama antes de pasar a la siguiente). El recorrido **en anchura** (BFS, *Breadth-First Search*) visita los nodos **por niveles**, de arriba abajo.

**Grafos**: nodos (vértices) unidos por aristas, sin jerarquía; sirven para representar redes, mapas o relaciones.

## Algoritmos
**Complejidad**: mide cómo crece el tiempo (o la memoria) que necesita un algoritmo cuando crece el tamaño **n** de los datos. Se expresa en **notación O grande**, que indica el comportamiento en el peor caso, de mejor a peor:
- **O(1)**: constante, tarda lo mismo con 10 datos que con un millón (acceder a una posición de un array).
- **O(log n)**: logarítmico, crece muy despacio. Es el de la **búsqueda binaria**, que en cada paso descarta la mitad de los datos (en una lista ordenada).
- **O(n)**: lineal, proporcional al número de datos (recorrer una lista).
- **O(n log n)**: el de los buenos algoritmos de ordenación.
- **O(n²)**: cuadrático, crece muy rápido (dos bucles anidados).

**Algoritmos de ordenación**:
- **Burbuja**, **selección** e **inserción**: sencillos, pero **O(n²)**.
- **Mergesort** (ordenación por mezcla: divide la lista en mitades, las ordena y las mezcla) y **heapsort** (usa un montículo): **O(n log n)** siempre.
- **Quicksort**: elige un **pivote** y separa los menores y los mayores. Es **O(n log n) de media**, pero **O(n²) en el peor caso** (si el pivote elegido es siempre el menor o el mayor).
- **Radix sort** y **counting sort**: no comparan elementos entre sí, sino que se basan en los dígitos o en contar valores, y son **lineales**. Solo sirven para claves de cierto tipo (como enteros en un rango limitado).

**Técnicas de diseño de algoritmos**:
- **Divide y vencerás**: partir el problema en subproblemas más pequeños, resolverlos y **combinar las soluciones** (es lo que hacen mergesort y quicksort).
- **Voraz** o *greedy*: en cada paso, elegir la **opción que parece mejor en ese momento**, sin volver atrás. Es rápido, pero **no siempre lleva a la solución óptima**.
- **Programación dinámica**: resolver subproblemas que se repiten **guardando sus resultados** para no calcularlos varias veces.
- **Backtracking** (vuelta atrás): probar opciones una a una y, cuando un camino no lleva a la solución, **retroceder** y probar otro (por ejemplo, para resolver un sudoku).

## Organización de ficheros
Describe cómo se colocan los registros dentro de un fichero, lo que determina cómo se puede acceder a ellos:
- **Secuencial**: los registros van uno detrás de otro y, para llegar a uno, hay que leer todos los anteriores.
- **Directa** o aleatoria (*hash*): una función calcula, a partir de la clave, la posición exacta del registro, así que se llega a él directamente.
- **Indexada**: un **índice** aparte guarda cada clave con la posición de su registro, como el índice de un libro.
- **Secuencial indexada**: los registros están **ordenados** y además hay un índice, de modo que admite tanto el acceso secuencial como el directo.

## Formatos
**Imagen**. La primera distinción es entre compresión **con pérdida** (se descarta información que el ojo apenas nota, y el fichero ocupa mucho menos) y **sin pérdida** (se puede recuperar la imagen exacta):
- **JPEG**: con pérdida; ideal para fotografías.
- **PNG**: **sin pérdida** y con **transparencia**; ideal para logotipos y capturas.
- **GIF**: hasta 256 colores; admite animación.
- **SVG**: **vectorial**: no guarda píxeles, sino formas geométricas descritas en XML, así que se amplía sin perder calidad.
- **WebP**: formato moderno que admite compresión con y sin pérdida.

**Audio y vídeo**: **MP3** y **AAC** (con pérdida), **FLAC** (**sin pérdida**) y **WAV** (normalmente sin comprimir). En vídeo hay que distinguir el **contenedor** (el fichero que agrupa vídeo, audio y subtítulos: **MP4**, **WebM**, **MKV**) del **códec** con que se comprime el vídeo dentro (H.264, H.265…).

**Documentos**:
- **ODF** (*OpenDocument*, .odt, .ods…): formato **abierto** y **norma ISO**.
- **OOXML**: el formato de Microsoft Office (.docx, .xlsx…). También es norma internacional (**ISO/IEC 29500**), aunque nació en Microsoft; ODF es la **ISO/IEC 26300**.
- **PDF/A**: una versión de PDF pensada para el **archivo a largo plazo**: incrusta las fuentes y prohíbe todo lo que dependa de elementos externos, para que el documento se vea igual dentro de décadas.

**Datos**:
- **CSV** (valores separados por comas), definido en la **RFC 4180**: los registros se separan con **CRLF** (retorno de carro y salto de línea) y van **entre comillas dobles** los campos que contienen comas, comillas o saltos de línea. Su tipo MIME es **text/csv**.
- **JSON**, definido en la **RFC 8259**: sus tipos de valores son **object** (pares clave-valor entre llaves), **array** (lista entre corchetes), **number**, **string**, **true**, **false** y **null**.
- **XML** (etiquetas anidadas) y **YAML** (basado en la sangría, muy usado en ficheros de configuración).

**Compresión**: **ZIP**, **7z**, **RAR** y **gzip** comprimen. **tar** solo **agrupa** varios ficheros en uno, **sin comprimir**; por eso es habitual combinarlo con gzip (un fichero \`.tar.gz\`).`,
    quiz: [
      {
        q: '¿Qué estructura es LIFO?',
        options: ['Cola', 'Pila', 'Lista doble', 'Árbol'],
        answer: 1,
        why: 'Pila: el último en entrar es el primero en salir.',
      },
      {
        q: '¿Qué algoritmo ordena en tiempo lineal?',
        options: ['Quicksort', 'Mergesort', 'Radix sort', 'Burbuja'],
        answer: 2,
        why: 'Radix sort es O(n·k).',
      },
      {
        q: '¿Cuál NO es un valor JSON válido?',
        options: ['null', 'true', 'undefined', '[1,2]'],
        answer: 2,
        why: 'undefined no existe en JSON (RFC 8259).',
      },
    ],
  },
  {
    id: 'B2T04',
    short: 'Sistemas operativos: Windows, Linux y móviles',
    title:
      'Sistemas operativos. Características y elementos constitutivos. Sistemas Windows. Sistemas Unix y Linux. Sistemas operativos para dispositivos móviles.',
    lessons: ['f-so', 'lx-terminal', 'lx-navegar', 'lx-permisos', 'win-basico', 'win-ad'],
    body: `## Conceptos de sistemas operativos
El **sistema operativo** es el software que gestiona los recursos del ordenador y hace de intermediario entre los programas y el hardware. Su parte central es el **kernel** (núcleo), que gestiona los **procesos**, la **memoria**, los **dispositivos** y el **sistema de ficheros**.

Según cuánto hace el kernel por sí mismo, hay tres diseños:
- **Monolítico** (Linux): todos los servicios del sistema (drivers, sistema de ficheros, red…) se ejecutan dentro del kernel. Es rápido, pero un fallo en un driver puede tumbar todo el sistema.
- **Micronúcleo** (Minix, QNX): el kernel hace lo mínimo y el resto de servicios funcionan como programas aparte. Es más robusto, pero algo más lento por la comunicación entre partes.
- **Híbrido** (Windows NT, el XNU de macOS): una mezcla de los dos.

**Procesos e hilos**:
- Un **proceso** es un **programa en ejecución**, con su propia memoria y recursos. Pasa por varios **estados**: **nuevo** (se está creando), **listo** (esperando su turno de CPU), **en ejecución**, **bloqueado** (esperando algo, como una lectura de disco) y **terminado**.
- Un **hilo** (*thread*) es una unidad de ejecución **dentro de un proceso** que **comparte su memoria** con los demás hilos del mismo proceso. Por eso crear hilos es más ligero que crear procesos, pero hay que coordinarlos para que no se pisen los datos.

**Planificación de la CPU**: el planificador decide qué proceso listo usa la CPU en cada momento. Los algoritmos clásicos son:
- **FCFS** (*First Come, First Served*): por orden de llegada.
- **SJF** (*Shortest Job First*): primero el trabajo más corto, lo que reduce la espera media.
- **Round Robin**: **por turnos**; cada proceso usa la CPU durante un intervalo fijo (el *quantum*) y vuelve a la cola.
- **Por prioridades**: primero el de mayor prioridad. Puede provocar **inanición** (que un proceso de baja prioridad no llegue nunca a ejecutarse).

**Memoria virtual**: permite que los programas usen más memoria de la que hay físicamente, usando el disco como extensión de la RAM. Cada programa ve un espacio de direcciones propio y el sistema traduce esas direcciones a las reales. Técnicas:
- **Paginación**: la memoria se divide en **bloques de tamaño fijo** (páginas).
- **Segmentación**: se divide en **bloques de tamaño variable** (segmentos), según la estructura lógica del programa (código, datos, pila).
- **Intercambio** (*swap*): mover a disco las partes que no se están usando para liberar RAM.

**Interbloqueo** (*deadlock*): situación en la que varios procesos se quedan esperando indefinidamente, cada uno por un recurso que tiene otro. Para que ocurra se tienen que dar **cuatro condiciones a la vez** (basta con evitar una para prevenirlo):
1. **Exclusión mutua**: los recursos no se pueden compartir.
2. **Retención y espera**: un proceso mantiene lo que ya tiene mientras espera otro recurso.
3. **No expropiación**: no se le puede quitar a un proceso un recurso que tiene.
4. **Espera circular**: A espera a B, B espera a C… y el último espera a A.

## Windows
- Su núcleo es **NT**, de diseño **híbrido**.
- Su sistema de ficheros es **NTFS**, que admite permisos por fichero, cifrado y ficheros muy grandes. En servidores también existe **ReFS** (*Resilient File System*), pensado para grandes volúmenes y para resistir la corrupción de datos.
- El **Registro** es una base de datos jerárquica donde Windows y los programas guardan su **configuración**.
- Herramientas de diagnóstico y reparación que caen en el examen:
  - \`sfc /scannow\`: comprueba y **repara los archivos protegidos del sistema**.
  - \`chkdsk\`: revisa el **disco** y el sistema de ficheros en busca de errores.
  - \`DISM\`: repara la **imagen de Windows** (los componentes de los que sfc saca las copias buenas).
  - El **Administrador de tareas** (procesos, rendimiento, inicio) y **PowerShell**, la consola de administración y lenguaje de scripts.

## Unix y Linux
La **filosofía Unix** se resume en dos ideas: **todo es un fichero** (también los dispositivos y los procesos se manejan como ficheros) y es mejor tener **herramientas pequeñas** que hacen una sola cosa bien y que se **combinan con tuberías** (\`|\`), pasando la salida de una a la entrada de la siguiente.

**Linux es solo el kernel**, creado por **Linus Torvalds en 1991**. Lo que la gente llama «Linux» es una **distribución** (RHEL, Debian, Ubuntu…), que añade al kernel las herramientas del sistema, el gestor de paquetes, el entorno gráfico y las aplicaciones.

**Sistema de ficheros jerárquico**: todo cuelga de un único directorio raíz, \`/\` (no hay letras de unidad como C:). Los directorios más importantes:
- \`/etc\`: ficheros de **configuración**.
- \`/home\`: las carpetas personales de los usuarios.
- \`/var/log\`: los **registros** (logs) del sistema y los servicios.
- \`/bin\` y \`/usr\`: los programas.
- \`/tmp\`: ficheros temporales.
- \`/dev\`: los **dispositivos** (discos, terminales…), representados como ficheros.
- \`/proc\`: un sistema de ficheros virtual con información del kernel y de los procesos en ejecución.

Los sistemas de ficheros más habituales son **ext4**, **XFS** (el que usa por defecto RHEL) y **Btrfs**, que permite instantáneas (*snapshots*).

La **shell** (por ejemplo, **bash**) es el intérprete que lee las órdenes que se escriben en el terminal y las ejecuta. Los **permisos** son **rwx** (lectura, escritura y ejecución) para tres grupos: el **dueño** del fichero, su **grupo** y los **otros**. **root** es el usuario administrador, que puede hacerlo todo.

## Móviles
- **Android**: está basado en el **kernel de Linux**. Las apps se escriben en **Java o Kotlin**, y con el **NDK** (*Native Development Kit*) se pueden escribir partes en **C/C++** cuando se necesita más rendimiento.
- **iOS**: su núcleo es **XNU** (de origen Mach/BSD, el mismo que macOS). Las apps se escriben en **Swift** (con la interfaz en **SwiftUI**) usando el entorno de desarrollo **Xcode**.
- Los dos aíslan cada aplicación con **sandboxing**: cada app vive en su propio «cajón de arena» y **solo puede acceder a sus propios datos**, salvo los permisos que el usuario le conceda.
- El ***jailbreak*** (en iOS) y el ***root*** (en Android) rompen ese aislamiento para obtener control total del dispositivo, con el riesgo de seguridad que eso supone. El ***sideloading*** es instalar aplicaciones **desde fuera de la tienda oficial**.

## Ficheros entre sistemas
Para un disco externo que se vaya a usar en varios sistemas, el formato más práctico es **exFAT**: se usa de forma **nativa en Windows y en macOS** y **no tiene el límite de 4 GB por fichero** de FAT32 (en FAT32 no se puede copiar, por ejemplo, una película de 5 GB). **APFS** (*Apple File System*) es el formato propio de los Mac.`,
    quiz: [
      {
        q: '¿Qué tipo de núcleo tiene Linux?',
        options: ['Micronúcleo', 'Monolítico', 'Exonúcleo', 'Híbrido'],
        answer: 1,
        why: 'Linux es monolítico (con módulos cargables).',
      },
      {
        q: 'Round Robin es un algoritmo de…',
        options: ['ordenación', 'planificación de la CPU por turnos', 'cifrado', 'paginación'],
        answer: 1,
        why: 'Reparte la CPU en rodajas de tiempo (quantum).',
      },
      {
        q: '¿En qué kernel se basa Android?',
        options: ['XNU', 'Windows NT', 'Linux', 'Minix'],
        answer: 2,
        why: 'Android usa el kernel de Linux.',
      },
    ],
  },
  {
    id: 'B2T05',
    short: 'Sistemas gestores de bases de datos',
    title: 'Sistemas de gestión de bases de datos relacionales, orientados a objetos y NoSQL: características y componentes.',
    lessons: ['bd-modelo', 'sql-transacciones'],
    body: `## SGBD
Un **SGBD** (sistema gestor de bases de datos) es el software que permite crear, consultar y mantener bases de datos, y que se encarga de que los datos estén seguros, sean coherentes y puedan usarlos muchos usuarios a la vez. Oracle, SQL Server, MySQL o PostgreSQL son SGBD.

**Arquitectura ANSI/SPARC**: describe la base de datos en **tres niveles de abstracción**:
- **Externo**: las **vistas** de cada usuario o aplicación, que solo ven la parte de los datos que les interesa.
- **Conceptual**: el **esquema lógico** de toda la base de datos (qué tablas hay, qué columnas y cómo se relacionan), sin entrar en cómo se guardan.
- **Interno**: el **almacenamiento físico** (ficheros, índices, bloques en disco).

Esta separación da **independencia de los datos**: **lógica** (se puede cambiar el esquema conceptual sin afectar a las vistas externas) y **física** (se puede cambiar cómo se almacenan los datos sin tocar el esquema conceptual).

**Sublenguajes de SQL**. Se preguntan mucho, sobre todo a qué grupo pertenece cada sentencia:
- **DDL** (*Data Definition Language*, definición): crea y modifica las **estructuras**. **CREATE**, **ALTER**, **DROP** y **TRUNCATE** (que vacía una tabla entera; aunque borre filas, es DDL).
- **DML** (*Data Manipulation Language*, manipulación): trabaja con los **datos**. **SELECT**, **INSERT**, **UPDATE** y **DELETE**.
- **DCL** (*Data Control Language*, control): gestiona los **permisos**. **GRANT** (conceder), **REVOKE** (retirar) y **DENY** (denegar expresamente, en SQL Server).
- **TCL** (*Transaction Control Language*): controla las **transacciones**. **COMMIT** (confirmar), **ROLLBACK** (deshacer) y **SAVEPOINT** (punto intermedio al que se puede volver).

**Transacciones ACID**. Una **transacción** es un conjunto de operaciones que deben ejecutarse como una unidad (por ejemplo, una transferencia: restar de una cuenta y sumar en otra). Debe cumplir cuatro propiedades:
- **Atomicidad**: se hace **todo o nada**; si falla una parte, se deshace todo.
- **Consistencia**: la base de datos pasa de un estado válido a otro estado válido, respetando todas las reglas.
- **Aislamiento**: las transacciones simultáneas no interfieren entre sí.
- **Durabilidad**: una vez confirmada, el cambio **permanece** aunque se caiga el sistema.

## Niveles de aislamiento (de menos a más)
El aislamiento total es costoso, así que SQL permite elegir cuánto se protege una transacción de las demás. Cada nivel evita más **anomalías**:
- **Lectura sucia**: leer datos que otra transacción ha modificado pero **aún no ha confirmado** (y que podría deshacer).
- **Lectura no repetible**: leer la misma fila dos veces y obtener **valores distintos**, porque otra transacción la modificó y confirmó entremedias.
- **Fantasma**: repetir una consulta y que aparezcan **filas nuevas**, porque otra transacción las insertó entremedias.

| Nivel | Lectura sucia | No repetible | Fantasma |
|---|---|---|---|
| READ UNCOMMITTED | sí | sí | sí |
| READ COMMITTED | no | sí | sí |
| **REPEATABLE READ** | no | no | **sí** |
| SERIALIZABLE | no | no | no |

La pregunta típica es la fila destacada: REPEATABLE READ evita todo **salvo los fantasmas**.

## Modelo relacional
Lo propuso **Codd** en 1970 y organiza los datos en **tablas**. Su vocabulario formal tiene equivalencias que hay que conocer:
- **Relación** = tabla; **tupla** = fila; **atributo** = columna. El **dominio** es el conjunto de valores posibles de un atributo.
- **Grado** = número de **columnas**; **cardinalidad** = número de **filas**.

**Claves**:
- **Candidata**: cualquier conjunto mínimo de columnas que identifica cada fila de forma única.
- **Primaria**: la candidata que se elige como identificador principal.
- **Alternativa**: las candidatas que no se eligieron como primaria.
- **Foránea** (o ajena): una columna que **referencia la clave primaria de otra tabla**, y es la que relaciona las tablas entre sí.

**Restricciones**: **NOT NULL** (obligatorio), **UNIQUE** (sin repetidos), **CHECK** (cumplir una condición, como \`edad >= 0\`) e **integridad referencial** (una clave foránea solo puede tener valores que existan en la tabla referenciada).

Las **12 reglas de Codd** (en realidad 13, numeradas **de la 0 a la 12**) definen lo que debe cumplir un SGBD para ser **verdaderamente relacional**.

Ejemplos de SGBD relacionales: **Oracle**, **SQL Server**, **MySQL/MariaDB** y **PostgreSQL**.

## Orientados a objetos
Guardan directamente **objetos**, como los de los lenguajes orientados a objetos, en lugar de filas.
- Cada objeto tiene un **OID** (*Object Identifier*), un identificador único que **genera el sistema**, que es **inmutable** (no cambia nunca), **no depende de los atributos** del objeto (aunque cambien todos sus valores, sigue siendo el mismo objeto) y **no es visible para el usuario**. Es la diferencia con la clave primaria relacional, que sí se basa en valores.
- **Constructores de colección**: **set** (conjunto sin orden ni repetidos), **bag** (sin orden, pero con repetidos), **list** (ordenada, con repetidos) y **array** (ordenada y accesible por posición).
- Los lenguajes del estándar **ODMG** son **ODL** (definición) y **OQL** (consulta, parecido a SQL).
- Ejemplos: **Matisse**, **db4o**, **ObjectDB** y **Versant**.

## NoSQL
Las bases de datos **NoSQL** («no solo SQL») renuncian al modelo de tablas para ganar escalabilidad y flexibilidad, sobre todo con volúmenes enormes repartidos en muchos servidores. Hay cuatro familias:
- **Clave-valor**: cada dato se guarda bajo una clave, como un diccionario gigante. Muy rápidas (**Redis**, **DynamoDB**).
- **Documentales**: guardan **documentos** (normalmente JSON) con estructura flexible (**MongoDB**, **CouchDB**).
- **Columnares** (de familias de columnas): agrupan los datos por columnas, eficientes para grandes volúmenes (**Cassandra**, **HBase**).
- De **grafos**: guardan **nodos y relaciones**, ideales para redes sociales o recomendaciones (**Neo4j**, cuyo lenguaje de consulta es **Cypher**).

**Teorema CAP**: un sistema distribuido no puede garantizar a la vez **Consistencia** (todos ven los mismos datos al mismo tiempo), **Disponibilidad** (siempre responde) y **Tolerancia a particiones** (sigue funcionando aunque se corte la comunicación entre nodos): **solo puede garantizar dos de las tres**. En la práctica, como en una red las particiones acaban ocurriendo, la elección real es entre **consistencia y disponibilidad** mientras dura la partición.

Por eso muchas NoSQL ofrecen el modelo **BASE** (*Basically Available, Soft state, Eventual consistency*) en lugar de ACID: priorizan estar disponibles y aceptan una **consistencia eventual**, es decir, que los datos tarden un poco en ser iguales en todos los nodos.`,
    quiz: [
      {
        q: '¿Qué nivel de aislamiento evita las lecturas sucias y no repetibles pero permite las fantasma?',
        options: ['READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE', 'READ UNCOMMITTED'],
        answer: 1,
        why: 'Ver la tabla: REPEATABLE READ.',
      },
      {
        q: 'GRANT y REVOKE pertenecen al…',
        options: ['DDL', 'DML', 'DCL', 'TCL'],
        answer: 2,
        why: 'Data Control Language.',
      },
      {
        q: 'Cypher es el lenguaje de…',
        options: ['MongoDB', 'Cassandra', 'Neo4j', 'Redis'],
        answer: 2,
        why: 'Neo4j, una base de datos de grafos.',
      },
    ],
  },
  {
    id: 'B2T06',
    short: 'Inteligencia artificial, BI y OLAP',
    title:
      'Fundamentos de inteligencia artificial, tecnologías asociadas y áreas de aplicación. Uso responsable y riesgos. Inteligencia de negocio y cuadros de mando. OLTP y OLAP.',
    lessons: ['ia-que-es', 'ia-aprendizaje', 'ia-herramientas', 'ia-generativa', 'ia-bi', 'ia-olap'],
    body: `## Qué es la IA
La **inteligencia artificial** es la disciplina que construye sistemas capaces de hacer tareas que asociamos a la inteligencia humana: **reconocer** (caras, voces), **razonar**, **predecir**, **decidir** o **generar contenido**.

El **test de Turing** (1950), propuesto por Alan Turing, sugirió juzgar si una máquina es inteligente por si una persona, conversando con ella por escrito, es capaz de distinguirla de otra persona.

Según su alcance:
- **IA débil o estrecha**: resuelve una **tarea concreta** (traducir, jugar al ajedrez, reconocer imágenes). Es **toda la que existe hoy**, incluidos los asistentes conversacionales.
- **IA general** (AGI, *Artificial General Intelligence*): igualaría a la inteligencia humana en **cualquier tarea**. De momento es **teórica**.

Según cómo se construye:
- **Simbólica**: el conocimiento se escribe a mano en forma de **reglas y lógica** («si el paciente tiene fiebre y tos, entonces…»). Su ejemplo típico son los **sistemas expertos**, formados por una **base de conocimiento** (las reglas que aportan los expertos) y un **motor de inferencia** (el programa que aplica esas reglas para sacar conclusiones).
- **Conexionista**: el sistema **aprende de los datos**, normalmente con **redes neuronales**. Es el enfoque que domina hoy.

## Aprendizaje automático (machine learning)
En el **aprendizaje automático** el sistema **aprende de los datos** en lugar de seguir reglas programadas a mano: a partir de muchos ejemplos, construye un **modelo** capaz de responder ante casos nuevos. Hay tres grandes tipos:

**Supervisado**: se entrena con datos **etiquetados**, es decir, ejemplos de los que ya se conoce la respuesta correcta (miles de correos marcados como spam o no spam). Resuelve dos tipos de problemas:
- **Clasificación**: asignar una **categoría** (spam o no spam, aprobar o denegar).
- **Regresión**: predecir un **valor numérico** (el precio de una vivienda).

Algoritmos habituales: **regresión lineal** y **logística**, **árboles de decisión**, ***random forest*** (muchos árboles que votan), **SVM** (máquinas de vectores de soporte) y **k-NN** (clasifica un caso según sus k vecinos más parecidos).

**No supervisado**: los datos **no tienen etiquetas**, y el sistema busca por sí solo su **estructura**:
- **Clustering** (agrupamiento): formar grupos de elementos parecidos, por ejemplo segmentar clientes. El algoritmo típico es **k-means**.
- **Reducción de dimensionalidad**: resumir muchas variables en unas pocas que conservan lo esencial (**PCA**, análisis de componentes principales).
- **Reglas de asociación**: descubrir qué cosas aparecen juntas, como en el análisis de la **cesta de la compra** («quien compra pan suele comprar leche»).

**Por refuerzo**: un **agente** aprende **por prueba y error**, recibiendo **recompensas** cuando acierta y castigos cuando falla, hasta dar con la mejor estrategia. Se usa en **juegos** y **robótica**.

**Problemas típicos**:
- **Sobreajuste** (*overfitting*): el modelo **memoriza** los datos de entrenamiento, incluido su ruido, y luego **falla con datos nuevos**. Es como el alumno que se aprende las preguntas de memoria sin entender la materia.
- **Subajuste** (*underfitting*): el modelo es demasiado simple y no capta ni siquiera los patrones de los datos de entrenamiento.

Para detectarlos, los datos se separan en tres conjuntos: **entrenamiento** (con los que aprende), **validación** (para ajustar el modelo) y **prueba** (para medir el resultado final con datos que nunca ha visto).

## Aprendizaje profundo y tecnologías asociadas
**Redes neuronales artificiales**: están formadas por **capas de neuronas** artificiales conectadas entre sí. Cada conexión tiene un **peso**, un número que indica su importancia. Entrenar la red consiste en **ajustar esos pesos** para que la salida se parezca a la esperada; el método habitual es la **retropropagación** (*backpropagation*), que calcula el error de la salida y lo propaga hacia atrás para corregir cada peso.

El **aprendizaje profundo** (*deep learning*) usa redes con **muchas capas ocultas** (las intermedias entre la entrada y la salida), lo que les permite aprender patrones muy complejos.

Tipos de red según el problema:
- **CNN** (redes neuronales convolucionales): especializadas en **imágenes** y **visión artificial** (reconocer objetos, leer matrículas, analizar radiografías).
- **RNN** (recurrentes) y su variante **LSTM**: para **secuencias** en las que importa el orden, como texto o series temporales.
- **Transformers** (2017): basados en el mecanismo de **atención**, que permite al modelo fijarse en qué partes de la entrada son relevantes para cada palabra, sin procesarla en orden. Son la **base de los modelos de lenguaje actuales**.

**PLN** (procesamiento del lenguaje natural): la rama que trabaja con el lenguaje humano: **traducción**, **resumen**, **análisis de sentimiento** (saber si un texto es positivo o negativo) y **chatbots**.

**IA generativa**: crea **contenido nuevo** (texto, imagen, audio, código) en lugar de solo clasificar o predecir.
- Los **LLM** (*Large Language Models*, grandes modelos de lenguaje) se entrenan con enormes cantidades de texto para **predecir el siguiente token**. Un **token** es un fragmento de texto (una palabra o un trozo de palabra): generando token a token, el modelo produce frases completas.
- El **prompt** son las **instrucciones** o la pregunta que se le dan al modelo.
- La técnica **RAG** (*Retrieval-Augmented Generation*, generación aumentada por recuperación) busca primero en **documentos propios** de la organización los fragmentos relevantes y se los pasa al modelo junto con la pregunta, para que **responda con ellos** y no solo con lo que aprendió al entrenarse.

**Áreas de aplicación**: asistentes y chatbots de **atención ciudadana**, **clasificación de documentos**, **detección de fraude**, **diagnóstico médico por imagen**, **mantenimiento predictivo** (anticipar averías de máquinas a partir de sus datos), **vehículos autónomos** y **ciberseguridad**. En España, la **Estrategia de IA** y el proyecto **ALIA**, una familia de modelos de lenguaje públicos entrenados en castellano y en las lenguas cooficiales.

## Uso responsable y riesgos
- **Sesgos**: el sistema aprende lo que hay en los datos; si los datos de entrenamiento reflejan discriminaciones (por ejemplo, un histórico de contrataciones en el que casi no hay mujeres), el sistema **discrimina** igual.
- **Alucinaciones**: la IA generativa puede **inventar datos** (citas, leyes, cifras) y presentarlos con total seguridad. Hay que **verificar** siempre lo que produce.
- **Opacidad** (caja negra): en los modelos complejos cuesta **explicar por qué** han tomado una decisión. De ahí la **IA explicable** (XAI), que busca técnicas para justificar los resultados.
- **Privacidad** y protección de datos (**RGPD**), **propiedad intelectual** (con qué se entrena y de quién es lo que genera), **ultrasuplantaciones** (*deepfakes*) y **desinformación**.
- **Seguridad**: la **inyección de prompts** (instrucciones maliciosas escondidas en un texto que el modelo procesa, para que haga algo que no debe) y el **envenenamiento de datos** (meter datos manipulados en el entrenamiento).

Los principios de una **IA fiable**, según las directrices europeas, son: **supervisión humana**, **solidez técnica** y seguridad, **privacidad** y gobernanza de los datos, **transparencia**, **no discriminación** y equidad, **bienestar social** y ambiental, y **rendición de cuentas**.

En el **puesto de trabajo**: no introducir **datos personales ni información sensible** en herramientas de IA **no autorizadas** por la organización y **revisar siempre el resultado** antes de usarlo. El marco legal es el **Reglamento europeo de IA** (ver el tema 7 del bloque I).

## Inteligencia de negocio (BI)
La **inteligencia de negocio** (*Business Intelligence*) es el conjunto de técnicas y herramientas para convertir los datos de la organización en **información para decidir**: cuántas solicitudes se tramitan, dónde hay retrasos, cómo evoluciona el gasto…

**Data warehouse** (almacén de datos): una base de datos pensada para el análisis, que reúne datos de muchos sistemas distintos. Según la definición clásica de **Inmon**, es una colección de datos:
- **Orientada a temas**: se organiza por áreas de interés (clientes, ventas, solicitudes), no por aplicaciones.
- **Integrada**: unifica datos de orígenes distintos con formatos y códigos comunes.
- **No volátil**: los datos se cargan y se consultan, pero no se modifican ni se borran.
- **Variable en el tiempo**: guarda el **histórico**, de modo que se pueden comparar periodos.

Un **data mart** es un almacén más pequeño, dedicado a un **departamento** o un tema concreto. Hay dos enfoques para construir el almacén: **Inmon** propone hacerlo de arriba abajo (primero el almacén corporativo y de él salen los data marts) y **Kimball**, de **abajo arriba**, a partir de los data marts.

**ETL** (*Extract, Transform, Load*): el proceso que alimenta el almacén. **Extrae** los datos de los sistemas de origen, los **limpia y transforma** (corrige errores, unifica formatos, calcula agregados) y los **carga** en el almacén. En la variante **ELT**, primero se cargan y se transforman después, ya dentro del destino.

**Minería de datos** (*data mining*): aplicar técnicas estadísticas y de aprendizaje automático para **descubrir patrones ocultos** en grandes volúmenes de datos (clasificación, clustering, asociación).

**Big data**: datos tan grandes o tan rápidos que no se pueden tratar con las herramientas tradicionales. Se caracteriza por las «V»: **volumen**, **velocidad** y **variedad** (y a menudo se añaden **veracidad** y **valor**).

**Cuadro de mando** (*dashboard*): una pantalla que muestra de un vistazo los **KPI** (*Key Performance Indicators*, indicadores clave de rendimiento), como el tiempo medio de tramitación. El **cuadro de mando integral** (*Balanced Scorecard*, de **Kaplan y Norton**) mide la organización desde **cuatro perspectivas**: **financiera**, **clientes**, **procesos internos** y **aprendizaje y crecimiento**.

Herramientas de BI: **Power BI**, **Tableau**, **Qlik** y **Looker Studio**.

## OLTP frente a OLAP
Son dos formas de usar una base de datos con objetivos opuestos. **OLTP** (*OnLine Transaction Processing*) es la base de datos del día a día; **OLAP** (*OnLine Analytical Processing*) es la del análisis.

| | OLTP | OLAP |
|---|---|---|
| Para qué | La operación diaria (transacciones) | El **análisis** y la toma de decisiones |
| Operaciones | Muchas lecturas y escrituras cortas | Consultas complejas, casi solo de lectura |
| Datos | Actuales, **normalizados** | **Históricos**, agregados, desnormalizados |
| Usuarios | Muchos usuarios operativos | Pocos analistas y directivos |
| Ejemplo | Registro de solicitudes | Almacén de datos de solicitudes por año y provincia |

Que los datos OLTP estén **normalizados** significa que no hay información repetida (para que las escrituras sean rápidas y coherentes). En OLAP se **desnormalizan**, repitiendo información, para que las consultas de análisis no tengan que unir muchas tablas.

**Cubos**: OLAP organiza los datos en **cubos multidimensionales**. Las **dimensiones** son los ejes por los que se analiza (tiempo, territorio, producto) y los **hechos** o **medidas** son lo que se cuenta o se suma (importe, número de solicitudes). Por ejemplo, «número de solicitudes» (medida) por «año» y «provincia» (dimensiones).

**Modelos de diseño del almacén**:
- **Estrella**: una **tabla de hechos** central rodeada de **tablas de dimensiones** desnormalizadas, que dibujan una estrella. Es el más sencillo y rápido de consultar.
- **Copo de nieve**: las dimensiones se **normalizan** en varias tablas (por ejemplo, la dimensión territorio se parte en municipio, provincia y comunidad), y el dibujo se ramifica como un copo.
- **Constelación**: **varias tablas de hechos** que comparten dimensiones.

**Operaciones sobre un cubo**:
- **Drill-down**: **bajar al detalle** (de año a mes).
- **Roll-up**: **agregar**, subir de nivel (de mes a año).
- **Slice**: **fijar una dimensión** y quedarse con una «rebanada» del cubo (solo el año 2025).
- **Dice**: obtener un **subcubo** filtrando **varias dimensiones** a la vez (2024 y 2025, en tres provincias).
- **Pivot**: **rotar los ejes** para ver los datos desde otra perspectiva (poner las provincias en columnas y los años en filas).

**Formas de almacenamiento OLAP**:
- **MOLAP**: guarda los datos en **cubos multidimensionales propios**, precalculados. Es **muy rápido** consultando.
- **ROLAP**: trabaja **sobre tablas relacionales** normales. Es más lento, pero **escala mejor** con grandes volúmenes.
- **HOLAP**: **híbrido** de los dos (por ejemplo, los agregados en cubos y el detalle en tablas).`,
    quiz: [
      {
        q: 'Agrupar clientes por parecido sin tener etiquetas previas es aprendizaje…',
        options: ['Supervisado', 'No supervisado', 'Por refuerzo', 'Simbólico'],
        answer: 1,
        why: 'El clustering (k-means, por ejemplo) es no supervisado.',
      },
      {
        q: 'Según Inmon, un data warehouse es una colección de datos orientada a temas, integrada, variable en el tiempo y…',
        options: ['Volátil', 'No volátil', 'Normalizada', 'Transaccional'],
        answer: 1,
        why: 'No volátil: los datos se cargan y se consultan, pero no se modifican.',
      },
      {
        q: 'Pasar de ver las ventas por año a verlas por mes en un cubo OLAP es…',
        options: ['Roll-up', 'Drill-down', 'Slice', 'Pivot'],
        answer: 1,
        why: 'Drill-down baja al detalle; roll-up hace lo contrario.',
      },
      {
        q: '¿Qué perspectiva NO forma parte del cuadro de mando integral de Kaplan y Norton?',
        options: ['Financiera', 'Clientes', 'Competencia', 'Aprendizaje y crecimiento'],
        answer: 2,
        why: 'Las cuatro son financiera, clientes, procesos internos y aprendizaje y crecimiento.',
      },
      {
        q: 'Un sistema OLTP se caracteriza por…',
        options: ['Datos históricos agregados', 'Muchas transacciones cortas sobre datos actuales', 'Cubos multidimensionales', 'Consultas complejas de solo lectura'],
        answer: 1,
        why: 'Lo demás describe un sistema OLAP.',
      },
    ],
  },
];
