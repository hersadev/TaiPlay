// Lecciones de lectura del bloque II que explican las preguntas oficiales que
// no tenían práctica: arquitectura del procesador (B2T01), periféricos e
// interfaces (B2T02), estructuras de datos, algoritmos y formatos (B2T03),
// sistemas operativos de escritorio y móviles (B2T04) y bases de datos no
// relacionales y orientadas a objetos (B2T05). Cada dato sale de las fichas
// del temario, ya contrastadas, o de la explicación de la plantilla oficial.

export const fArquitectura = {
  id: 'f-arquitectura',
  type: 'concept',
  title: 'Cómo se diseña un procesador: Von Neumann, Harvard, CISC, RISC y Flynn',
  summary: 'Las arquitecturas que el examen pregunta por su nombre: dónde están los programas y los datos, cuántas instrucciones tiene el procesador y cómo se clasifican las máquinas paralelas.',
  body: `En la lección del ordenador viste las piezas (CPU, memoria, buses). Aquí vas a ver **cómo se organizan**, que es lo que preguntan cuatro términos que caen a menudo: Harvard, CISC, ARM y la taxonomía de Flynn.

## Dónde están el programa y los datos
- En la **arquitectura Von Neumann**, la de casi todos los ordenadores, hay **una sola memoria** para las instrucciones del programa y para los datos, y un solo camino (bus) para llegar a ella. Es sencilla y flexible, pero la CPU no puede leer una instrucción y un dato a la vez: es el famoso **cuello de botella de Von Neumann**.
- En la **arquitectura Harvard** hay **dos memorias separadas**, **una para las instrucciones y otra para los datos**, cada una con su bus, de modo que se puede leer una instrucción mientras se lee o escribe un dato. La usan muchos microcontroladores y procesadores de señal. No es «un tipo de Von Neumann», sino la alternativa, ni tiene tres memorias.

Los procesadores actuales mezclan las dos: memoria principal única (Von Neumann), pero **cachés separadas** de instrucciones y de datos dentro del chip (Harvard).

## Cuántas instrucciones: CISC y RISC
El **juego de instrucciones** es la lista de órdenes que entiende el procesador. Hay dos filosofías:
- **CISC** (*Complex Instruction Set Computer*): **muchas instrucciones, algunas muy complejas**, que hacen mucho trabajo de una vez (por ejemplo, leer de memoria, operar y guardar). Cada una tarda varios ciclos de reloj y, como serían muy difíciles de cablear directamente, se ejecutan mediante **microprogramación**: cada instrucción se traduce dentro del procesador en una secuencia de microinstrucciones más simples. Es su rasgo esencial. Ejemplo: la familia **x86** de Intel y AMD.
- **RISC** (*Reduced Instruction Set Computer*): **pocas instrucciones, sencillas y del mismo tamaño**, que se ejecutan **directamente en hardware**, casi todas en un ciclo, y que se encadenan muy bien en **segmentación** (*pipeline*). Solo leen y escriben memoria con instrucciones específicas (*load/store*). Consumen menos energía.

**ARM** (*Advanced RISC Machines*) es **una arquitectura RISC**, la que llevan casi todos los **móviles y tabletas** por su bajo consumo, y también los Mac recientes. Las opciones falsas del examen la hacían arquitectura de nube, de almacenamiento o cuántica.

## Máquinas paralelas: la taxonomía de Flynn
La **taxonomía de Flynn** (1966) **clasifica las computadoras según sus flujos de instrucciones y de datos**: si ejecutan una o varias instrucciones a la vez y sobre uno o varios datos.
- **SISD** (una instrucción, un dato): el ordenador clásico secuencial.
- **SIMD** (una instrucción, muchos datos): la misma operación sobre muchos datos a la vez; es lo que hacen las **GPU** y las instrucciones vectoriales.
- **MISD** (muchas instrucciones, un dato): casi teórica; se cita para sistemas redundantes.
- **MIMD** (muchas instrucciones, muchos datos): varios procesadores independientes, como los **multinúcleo** y los clústeres.

No tiene nada que ver con patrones de diseño, inteligencia artificial ni drivers JDBC, que eran las opciones falsas.`,
  quiz: [
    {
      q: '¿Qué arquitectura tiene una memoria para instrucciones y otra para datos?',
      options: ['Von Neumann', 'Harvard', 'CISC', 'SISD'],
      answer: 1,
      why: 'Harvard separa físicamente las dos memorias y sus buses.',
    },
    {
      q: '¿Cuál es una característica esencial de CISC?',
      options: ['Instrucciones ejecutadas directamente en hardware', 'La microprogramación', 'Un juego de instrucciones reducido', 'Su uso dominante en móviles'],
      answer: 1,
      why: 'Las demás opciones describen RISC.',
    },
    {
      q: 'Una GPU que aplica la misma operación a miles de píxeles a la vez es, en la taxonomía de Flynn…',
      options: ['SISD', 'SIMD', 'MISD', 'MIMD'],
      answer: 1,
      why: 'Una sola instrucción sobre muchos datos.',
    },
    {
      q: 'ARM es…',
      options: ['una arquitectura CISC', 'una arquitectura RISC', 'un tipo de memoria', 'un bus'],
      answer: 1,
      why: 'Advanced RISC Machines.',
    },
  ],
  exam: ['tai2024A-P19', 'tai2022-P25', 'tai2019-P25', 'tai2019-PR1'],
  temas: ['B2T01'],
};

export const fPerifericos = {
  id: 'f-perifericos',
  type: 'concept',
  title: 'Conectores, pantallas e impresión: las cifras que se preguntan',
  summary: 'USB, Thunderbolt, Lightning, HDMI y SATA; resoluciones y paneles de pantalla; el códec AV1 y el protocolo de impresión IPP.',
  body: `El tema de periféricos se pregunta con **nombres y cifras**: qué velocidad tiene tal versión, qué conector es de quién, qué resolución es cuál. No hay que razonar mucho, pero sí distinguir el **conector** (la forma física de la clavija) del **estándar** (cómo y a qué velocidad viajan los datos por él).

## USB: versiones y conectores
**USB** (*Universal Serial Bus*) es el bus **serie** universal para conectar periféricos. Sus versiones, con su velocidad máxima:
- **USB 2.0**: **480 Mbps**.
- **USB 3.x**: la 3.0 llegó a 5 Gbps. Después se renombró: **USB 3.1 Gen 1** son esos mismos 5 Gbps y **USB 3.1 Gen 2**, 10 Gbps (entre las dos generaciones **solo cambia la velocidad**); **USB 3.2** llega a **20 Gbps** (Gen 2x2).
- **USB4**: hasta **40 Gbps**, y su versión 2.0, hasta 80 Gbps.

**USB Type-C** (USB-C) **es un conector**, la clavija reversible, **no una versión** del estándar: por un conector USB-C pueden ir datos de USB 2.0, 3.x, USB4 o Thunderbolt. Por eso es falso que «Type-C sea lo mismo que USB 3.1».

## Otros conectores e interfaces
- **Thunderbolt**: una **interfaz hardware** de alta velocidad creada por **Intel con Apple**, que lleva datos, vídeo y alimentación por el mismo cable (desde Thunderbolt 3, con conector USB-C y 40 Gbps). No confundir con **Thunderbird**, el cliente de correo de Mozilla.
- **Lightning**: el conector **propio de Apple** para carga y datos, usado desde 2012 en iPhone y iPad. Desde el iPhone 15 (2023), Apple lo ha sustituido por USB-C. «iUSB» e «iFirewire» no existen.
- **HDMI**: lleva vídeo y audio digitales a pantallas y televisores. **HDMI 2.0** llega a **18 Gbps** y **HDMI 2.1**, a **48 Gbps** (lo que permite 4K a 120 Hz u 8K). Su alternativa en informática es **DisplayPort**.
- **SATA** (*Serial ATA*): la conexión de **discos por bus serie**. Sustituyó a **ATA** (o PATA, *Parallel ATA*), que era paralelo, igual que el **SCSI** clásico (su versión serie es SAS). **DLT** no es un bus: es una tecnología de **cintas** de copia de seguridad.

## Pantallas
Una pantalla se mide por su **resolución**, el número de píxeles en horizontal por vertical. Las que hay que reconocer:
- **HD**: 1280 × 720.
- **Full HD**: **1920 × 1080** (la opción que la llamaba solo «HD» era falsa).
- **WQHD** (o QHD): **2560 × 1440**.
- **4K UHD**: 3840 × 2160.
- **8K UHD**: **7680 × 4320** (no 7680 × 3840).

Las pantallas **LCD** (de cristal líquido) se distinguen por su tipo de **panel**: **TN** (*Twisted Nematic*: rápido y barato, con peores ángulos de visión), **IPS** (*In-Plane Switching*: mejores colores y ángulos) y **VA** (*Vertical Alignment*: buen contraste). «VN», «TA» o «PSI» son inventadas. Las **OLED** no son LCD: cada píxel emite su propia luz.

## Vídeo e impresión
- **AV1** es un **códec de vídeo** (el programa que comprime y descomprime el vídeo) **abierto y libre de regalías**, creado por la Alliance for Open Media (Google, Netflix, Amazon, Microsoft…). Compite con H.264 y H.265 (HEVC), que sí pagan patentes.
- **IPP** (*Internet Printing Protocol*) es **una colección de estándares abiertos que define un protocolo de impresión en red** de alto nivel, que funciona **sobre HTTP** (puerto 631): con él, un equipo envía trabajos a una impresora o a un servidor de impresión y consulta su estado. No es un formato de fichero, ni un método de compresión, ni un cable. Lo usan CUPS (el sistema de impresión de Linux y macOS) y la impresión sin drivers de los móviles.`,
  quiz: [
    {
      q: '¿Qué es USB Type-C?',
      options: ['La versión 3.1 de USB', 'Un conector', 'Un estándar de 40 Gbps', 'Un conector exclusivo de Apple'],
      answer: 1,
      why: 'Por un conector USB-C pueden ir distintas versiones del estándar.',
    },
    {
      q: '¿Qué velocidad máxima tiene USB 2.0?',
      options: ['12 Mbps', '480 Mbps', '5 Gbps', '10 Gbps'],
      answer: 1,
      why: 'USB 2.0, High Speed: 480 Mbps.',
    },
    {
      q: '¿Cuál de estas interfaces de disco es serie?',
      options: ['PATA', 'SCSI clásico', 'SATA', 'DLT'],
      answer: 2,
      why: 'Serial ATA. DLT ni siquiera es una interfaz de disco: es una cinta.',
    },
    {
      q: '2560 × 1440 píxeles es…',
      options: ['Full HD', 'WQHD', '4K UHD', 'HD'],
      answer: 1,
      why: 'También llamada QHD.',
    },
    {
      q: 'IPP sirve para…',
      options: ['comprimir vídeo', 'imprimir en red', 'conectar discos', 'cargar el móvil'],
      answer: 1,
      why: 'Internet Printing Protocol, sobre HTTP.',
    },
  ],
  exam: ['tai2025A-P26', 'tai2025A-P28', 'tai2024A-PR1', 'tai2024A-PR2', 'tai2022-P21', 'tai2022-P27', 'tai2022-P28', 'tai2019-P26', 'tai2019-P27', 'tai2019-P29'],
  temas: ['B2T02'],
};

export const fEstructuras = {
  id: 'f-estructuras',
  type: 'concept',
  title: 'Estructuras de datos, algoritmos y formatos de fichero',
  summary: 'Arrays, pilas y colas; árboles (recorridos, 2-3-4, rojo-negro); ordenación, voraces y Dijkstra; y las reglas de JSON, CSV y PDF.',
  body: `Este tema mezcla tres cosas: cómo se **organizan los datos** en memoria, cómo se **resuelven** los problemas clásicos (ordenar, buscar caminos) y cómo se **escriben** los formatos de intercambio más comunes. Cada apartado responde preguntas que han caído.

## Tipos abstractos de datos
Un **tipo abstracto de datos** (**TAD**) es la **especificación** de unos datos y de las **operaciones** que se pueden hacer con ellos, **independiente de cómo se programe** por dentro. Se puede describir en lenguaje natural, en pseudocódigo o en un lenguaje de programación. Sirve para encapsular la lógica y que el resto del programa use el tipo sin conocer sus tripas.

En **Java**, el TAD se describe con una **interface** (las operaciones) y la **clase** que la implementa (la estructura de datos concreta) tiene que implementar **todas** sus operaciones. Una pregunta de 2024 lo ponía al revés para que fuera la incorrecta.

Los TAD básicos:
- **Array** o vector: guarda un conjunto de datos **del mismo tipo** (homogéneos) en **posiciones consecutivas de memoria**, a las que se llega por su índice. En C++, \`int v[] = {1, 2, 3};\` es una declaración válida: el tamaño lo deduce el compilador.
- **Pila**: **LIFO** (*last in, first out*): el último que entra es el primero que sale, como una pila de platos.
- **Cola**: **FIFO** (*first in, first out*): el primero que entra es el primero que sale, como la cola del supermercado. Se puede implementar con una estructura **estática** (un array, normalmente circular) o **dinámica** (una lista enlazada que crece según se necesita). La que permite insertar y sacar por los **dos extremos** es la **bicola** (*deque*), y la que tiene en cada nodo un enlace al siguiente y otro al anterior es la **lista doblemente enlazada**.

De paso, dos datos que salen en las mismas preguntas: el **bytecode** de Java **no** es código máquina, sino un código **intermedio** que ejecuta la máquina virtual; y **C++** es un lenguaje de **tercera generación** (alto nivel), como C o Java. La segunda generación es el ensamblador.

## Árboles
Un **árbol** organiza los datos en **nodos** unidos jerárquicamente: el de arriba es la **raíz**, cada nodo tiene **hijos** y los que no tienen hijos son las **hojas**. En un **árbol binario**, cada nodo tiene como mucho **dos hijos** (izquierdo y derecho).

**Recorridos**. Hay tres formas de visitar todos los nodos, y se distinguen por **cuándo se visita la raíz**:
- **Preorden**: **raíz**, subárbol izquierdo, subárbol derecho.
- **Inorden**: izquierdo, **raíz**, derecho (en un árbol binario de búsqueda, da los datos ordenados).
- **Postorden**: izquierdo, derecho, **raíz**.

**Cuántos nodos caben**. Si la raíz es el nivel 1, el nivel *n* tiene como mucho 2^(n-1) nodos (1, 2, 4, 8…), así que un árbol binario de **h niveles** tiene como máximo **2^h - 1 nodos**: con 4 niveles, 1 + 2 + 4 + 8 = **15**.

**Árboles equilibrados**. Un árbol de búsqueda es rápido si está equilibrado (todas las ramas de altura parecida). Dos formas de conseguirlo:
- **Árbol 2-3-4**: cada nodo guarda de 1 a 3 valores y tiene **2, 3 o 4 hijos** (2-nodo, 3-nodo o 4-nodo), y **todas las hojas están al mismo nivel**. Es un árbol de búsqueda, pero **no binario**. Al insertar se puede ir dividiendo de **arriba abajo** los 4-nodos que se encuentran al bajar.
- **Árbol rojo-negro**: un árbol binario de búsqueda en el que cada nodo es rojo o negro y se cumplen unas reglas: **la raíz es negra**, **un nodo rojo tiene hijos negros** (nunca dos rojos seguidos) y todo camino desde un nodo hasta sus hojas tiene **el mismo número de nodos negros** (no de rojos). Ningún nodo tiene más de dos hijos, porque es binario.

## Algoritmos
**Ordenación**. Los métodos generales que comparan elementos (**quicksort**, **mergesort**, **heapsort**) tardan del orden de **n log n**. **Radix sort** no compara: reparte los números por sus cifras, una a una, y tarda un tiempo **lineal**, O(n·k), siendo k el número de cifras.

**Estrategias para resolver problemas**:
- **Voraz** (*greedy*): en cada paso **toma la decisión que parece mejor en ese momento**, sin volver atrás. Es rápido, pero **no siempre llega a la mejor solución**, y sirve para muchos problemas, no solo para seleccionar actividades.
- **Divide y vencerás**: **divide** el problema en subproblemas más pequeños, los resuelve y **combina** sus soluciones (como mergesort).
- **Programación dinámica**: resuelve subproblemas que se repiten y **guarda sus resultados** para no recalcularlos.
- **Vuelta atrás** (*backtracking*): prueba caminos y retrocede cuando uno no lleva a una solución.

**Grafos**. Un **grafo** son nodos (vértices) unidos por aristas, que pueden tener un **peso** (la distancia, el coste). Los algoritmos que se preguntan:
- **Dijkstra**: el **camino más corto desde un vértice origen a todos los demás**, con pesos no negativos. Es el de los navegadores GPS.
- **Floyd-Warshall**: los caminos más cortos **entre todos los pares** de vértices.
- **Prim** y **Kruskal**: el **árbol de expansión mínima**, la forma más barata de conectar todos los vértices.

## Formatos de intercambio
**JSON** (RFC 8259). Las reglas que caen:
- Las **claves** y las **cadenas** van **entre comillas dobles**: \`{"nombre": "Juana", "apellido": "Ruiz"}\`. Con comillas simples, sin comillas o separando con punto y coma, **no es JSON válido**.
- Un **objeto** es una **colección no ordenada** de pares nombre/valor (no garantiza el orden), y un **array**, una lista ordenada.
- Solo hay seis tipos: **cadena**, **número**, **booleano**, **null**, **objeto** y **array**. No admite **comentarios** ni tipos propios.

**CSV** (RFC 4180): cada **registro** va en **una línea**, terminada en **CRLF** (retorno de carro y salto de línea); los campos se separan con **comas**, y si un campo contiene **comas, comillas o saltos de línea**, se encierra entre **comillas dobles** (y una comilla dentro se escribe doble: \`""\`). Su tipo MIME es **text/csv**, no «application/csv».

**PDF**. Hay variantes normalizadas (ISO) para usos concretos:
- **PDF/A**: **conservación a largo plazo** (archivo).
- **PDF/X**: **impresión** profesional y preimpresión.
- **PDF/E**: documentos de **ingeniería**.
- **PDF/UA**: **accesibilidad** (*Universal Accessibility*).

**PDF/I no existe**: lo de imprimir es PDF/X.`,
  quiz: [
    {
      q: 'Una cola es una estructura…',
      options: ['LIFO', 'FIFO', 'que solo se implementa con arrays', 'con dos enlaces por nodo'],
      answer: 1,
      why: 'El primero que entra es el primero que sale.',
    },
    {
      q: 'Raíz, subárbol izquierdo y subárbol derecho es el recorrido…',
      options: ['en preorden', 'en inorden', 'en postorden', 'por niveles'],
      answer: 0,
      why: 'La raíz va primero.',
    },
    {
      q: '¿Cuántos nodos caben como mucho en un árbol binario de 3 niveles?',
      options: ['6', '7', '8', '9'],
      answer: 1,
      why: '2^3 - 1 = 7.',
    },
    {
      q: 'En un árbol rojo-negro…',
      options: ['un nodo rojo tiene hijos rojos', 'la raíz es negra', 'cada camino tiene los mismos nodos rojos', 'un nodo puede tener tres hijos'],
      answer: 1,
      why: 'Lo que se iguala en cada camino es el número de nodos negros.',
    },
    {
      q: '¿Qué algoritmo calcula el camino más corto desde un origen a todos los vértices?',
      options: ['Kruskal', 'Prim', 'Dijkstra', 'Radix'],
      answer: 2,
      why: 'Kruskal y Prim buscan el árbol de expansión mínima.',
    },
    {
      q: '¿Cuál es JSON válido?',
      options: ["{'a': 1}", '{a: 1}', '{"a": 1}', '{"a": 1; "b": 2}'],
      answer: 2,
      why: 'Claves entre comillas dobles y pares separados por comas.',
    },
  ],
  exam: ['tai2025A-P29', 'tai2025A-P41', 'tai2025A-PR4', 'tai2025A-S1R4', 'tai2025X-P22', 'tai2025X-P26', 'tai2025X-P28', 'tai2024A-P23', 'tai2024A-P24', 'tai2024A-P25', 'tai2022-P29', 'tai2022-P30', 'tai2022-P40', 'tai2019-P30', 'tai2019-S1-7'],
  temas: ['B2T03'],
};

export const fMoviles = {
  id: 'f-moviles',
  type: 'concept',
  title: 'Sistemas operativos de escritorio y móviles: Windows, macOS, Android e iOS',
  summary: 'Procesos de 32 y 64 bits en Windows, las versiones de macOS, y cómo funcionan por dentro Android (dex, NDK, HAL, capas) e iOS (sandboxing).',
  body: `Las preguntas de sistemas operativos que no son de Linux tratan de detalles de **Windows**, **macOS**, **Android** e **iOS**. Esta lección reúne los que han caído.

## Windows de 64 bits
Un Windows de 64 bits ejecuta también programas de 32 bits, gracias a una capa de compatibilidad llamada **WOW64**. Pero dentro de un mismo proceso no se pueden mezclar arquitecturas:
- Un proceso de **64 bits no puede cargar una DLL** (biblioteca de vínculos dinámicos) **de 32 bits**, y uno de **32 bits no puede cargar una DLL de 64 bits**.
- Lo que sí pueden es **comunicarse entre procesos**: las **llamadas a procedimientos remotos** (**RPC**) entre un proceso de 64 bits y otro de 32 funcionan **tanto en el mismo equipo como entre equipos distintos**. Decir que solo en el mismo equipo es falso.

## macOS
macOS da a cada versión el nombre de un lugar de California. Las que salen en las opciones, de más antigua a más moderna: **Sierra** (2016), **Big Sur** (2020), **Monterey** (2021) y **Ventura** (2022). Después llegaron Sonoma (2023), Sequoia (2024) y Tahoe (2025), que ya se numera con el año: macOS 26.

## Android por dentro
**Android** (de Google) se basa en el **núcleo Linux**. Sus aplicaciones se escriben en Java o Kotlin, pero no se ejecutan como en un ordenador:
- El código se compila a un formato propio, el **.dex** (*Dalvik Executable*), que ejecuta la máquina virtual de Android: antes **Dalvik** y hoy **ART** (*Android Runtime*), que sigue usando ficheros .dex. Los .dex van empaquetados dentro del **.apk**, el paquete que se instala. «.dvk» o «.dxk» no existen.
- El **Android NDK** (*Native Development Kit*) es el conjunto de herramientas para escribir partes de la aplicación en **C y C++**. Genera bibliotecas binarias para cada arquitectura de procesador, que se llaman desde Java mediante **JNI** (*Java Native Interface*). Se recomienda para tareas de cálculo intensivo (juegos, simulaciones físicas, procesado de audio) y **para reutilizar bibliotecas de C o C++ ya existentes**, propias o de otros: decir que no permite reutilizar código es falso.
- Los **HAL** (*Hardware Abstraction Layer*, capas de abstracción del hardware) son las interfaces estándar entre Android y los controladores de cada fabricante. El de **Wi-Fi** tiene **tres**: el **Vendor HAL** (funciones propias del chip), el **Supplicant HAL** (conectarse a redes, la parte de \`wpa_supplicant\`) y el **Hostapd HAL** (hacer de **punto de acceso**, para compartir la conexión).
- Cada fabricante pone encima su **capa de personalización**: **One UI** (Samsung), **MIUI** (Xiaomi, hoy HyperOS), **OriginOS** (Vivo), ColorOS (Oppo)… **PenPoint OS** no es una de ellas: fue un sistema operativo para tabletas con lápiz de principios de los años 90.

## iOS y el aislamiento de las apps
En **iOS** (de Apple), cada aplicación se ejecuta en su propia **caja de arena**: es el **sandboxing**, la técnica que hace que **cada app solo acceda a sus propios datos y recursos**, y que para tocar los de otra (los contactos, las fotos, la cámara) tenga que pedir permiso al sistema. Así, una app maliciosa no puede leer lo de las demás. Los otros términos son prácticas que lo esquivan:
- **Jailbreaking**: quitar las restricciones de iOS para instalar lo que Apple no permite.
- **Sideloading**: instalar aplicaciones desde fuera de la tienda oficial.`,
  quiz: [
    {
      q: 'En un Windows de 64 bits, un proceso de 32 bits…',
      options: ['puede cargar cualquier DLL', 'no puede cargar una DLL de 64 bits', 'no puede ejecutarse', 'no puede usar RPC'],
      answer: 1,
      why: 'No se mezclan arquitecturas dentro de un proceso, pero sí se comunican por RPC.',
    },
    {
      q: '¿Qué extensión tiene el código que ejecuta la máquina virtual de Android?',
      options: ['.apk', '.dex', '.jar', '.class'],
      answer: 1,
      why: 'Dalvik Executable, empaquetado dentro del .apk.',
    },
    {
      q: 'El Android NDK sirve para…',
      options: ['publicar en Google Play', 'escribir partes de la app en C y C++', 'diseñar interfaces', 'probar la app en el navegador'],
      answer: 1,
      why: 'Se llaman desde Java mediante JNI.',
    },
    {
      q: 'La técnica de iOS que limita cada app a sus propios datos es el…',
      options: ['jailbreaking', 'sideloading', 'sandboxing', 'rooting'],
      answer: 2,
      why: 'Cada app vive en su caja de arena.',
    },
  ],
  exam: ['tai2025A-P32', 'tai2025X-P31', 'tai2025X-PR1', 'tai2024A-P27', 'tai2022-P31', 'tai2022-P32', 'tai2022-PR2'],
  temas: ['B2T04'],
};

export const bdNoRelacionales = {
  id: 'bd-no-relacionales',
  type: 'concept',
  title: 'Más allá del modelo relacional: NoSQL, grafos y bases de datos de objetos',
  summary: 'Las doce reglas de Codd, los cuatro tipos de NoSQL (con Neo4j y Cypher) y las bases de datos orientadas a objetos: OID, colecciones, OQL y su manifiesto.',
  body: `Las bases de datos **relacionales** (tablas, SQL) son las que practicas en esta ruta, pero el tema 5 del bloque II pregunta también por **lo que no es relacional** y por las reglas que definen qué sí lo es.

## Las reglas de Codd
**Edgar F. Codd**, el creador del modelo relacional, publicó en 1985 **doce reglas** (numeradas del 0 al 12, así que en realidad son trece) que debe cumplir un sistema para considerarse **plenamente relacional**. Las que se preguntan:
- **Catálogo dinámico en línea**: la descripción de la propia base de datos (sus tablas, columnas, permisos) se guarda **también en tablas**, que los usuarios autorizados consultan con el mismo lenguaje.
- **Tratamiento sistemático de valores nulos**: tiene que existir un valor **nulo** (NULL), distinto de cero o de la cadena vacía, para representar lo desconocido o lo que no aplica.
- **Independencia de la distribución**: que la base de datos esté **repartida en varios servidores no debe afectar** a los usuarios ni a las aplicaciones. Una pregunta de 2019 la convertía en «**dependencia** de la distribución», diciendo que sí afecta: esa era la falsa.
- **No subversión**: si el sistema tiene una vía de acceso de bajo nivel, **no puede servir para saltarse** las reglas de integridad o de seguridad.

## NoSQL: cuatro familias
**NoSQL** (*Not only SQL*) agrupa las bases de datos que **no usan tablas relacionales**. Suelen sacrificar parte de las garantías de las relacionales a cambio de **escalar** a muchos servidores y de un esquema **flexible**. Hay **cuatro tipos**, y en el examen hay que reconocerlos entre otros inventados («sistemáticos», «metodológicas»):
- **Clave-valor**: cada dato se guarda con una clave y se recupera por ella, como un diccionario gigante. **Redis**, **DynamoDB** (que también es documental).
- **Documentales**: guardan **documentos**, normalmente en JSON, con su propia estructura cada uno. **MongoDB**, **CouchDB**.
- **De columnas** (o familias de columnas): organizan los datos por columnas para analizar volúmenes enormes. **Cassandra**, **HBase**.
- **De grafos**: guardan **nodos** y las **relaciones** entre ellos, ideales para redes sociales, rutas o detección de fraude. **Neo4j**, cuyo lenguaje de consulta es **Cypher**, y **JanusGraph**.

## Bases de datos orientadas a objetos
Una **base de datos orientada a objetos** (BDOO) guarda directamente los **objetos** del programa, con sus atributos y sus relaciones, en lugar de traducirlos a tablas. Sus conceptos:
- **OID** (*Object Identifier*): el identificador único de cada objeto. Lo **genera el sistema**, **no cambia** nunca, **no depende de los valores de los atributos** (dos objetos con los mismos datos son objetos distintos) y **no es visible** para el usuario.
- **Constructores de tipos**: además del de **tupla** (un objeto con sus atributos), los **constructores de colección** son **set** (conjunto, sin repetidos), **list** (lista ordenada), **bag** (bolsa: como un conjunto, pero admite repetidos) y **array**. «Columna» no es uno de ellos: es un concepto relacional.
- **Lenguajes**: el estándar ODMG define **ODL** para **definir** los objetos y **OQL** (*Object Query Language*), el **lenguaje de consulta**, parecido a SQL.
- Productos (SGBDOO): **Matisse**, ObjectStore, db4o, Versant, ObjectDB. En el examen de 2024, las otras opciones eran nombres de pintores.

**El manifiesto de las BDOO** (1989) fija las características obligatorias de estos sistemas: permitir **objetos complejos**, dar a cada objeto una **identidad** independiente de sus valores, encapsulación, **clases** o tipos (el esquema de la base de datos es el conjunto de sus clases), herencia, y un sistema de tipos **extensible**: el usuario puede **definir tipos nuevos**. Por eso es falso que «el conjunto de tipos deba ser fijo para buscar más rápido».`,
  quiz: [
    {
      q: 'Según Codd, que la base de datos esté repartida en varios servidores…',
      options: ['debe notarse en las aplicaciones', 'no debe afectar a usuarios ni aplicaciones', 'está prohibido', 'exige SQL distribuido'],
      answer: 1,
      why: 'Es la regla de independencia de la distribución.',
    },
    {
      q: 'Neo4j es una base de datos…',
      options: ['clave-valor', 'documental', 'de columnas', 'de grafos'],
      answer: 3,
      why: 'Y se consulta con Cypher.',
    },
    {
      q: 'El OID de un objeto…',
      options: ['lo elige el usuario', 'depende de sus atributos', 'lo genera el sistema y no cambia', 'es su clave primaria'],
      answer: 2,
      why: 'Es único, inmutable e invisible para el usuario.',
    },
    {
      q: '¿Cuál NO es un constructor de colección de una BDOO?',
      options: ['bag', 'list', 'columna', 'set'],
      answer: 2,
      why: 'Columna es un concepto relacional.',
    },
    {
      q: 'OQL es un lenguaje de…',
      options: ['definición', 'consulta', 'control de acceso', 'programación de procedimientos'],
      answer: 1,
      why: 'Object Query Language. Para definir está ODL.',
    },
  ],
  exam: ['tai2025A-P33', 'tai2025A-P34', 'tai2025A-P35', 'tai2025A-P36', 'tai2025X-P34', 'tai2024A-P29', 'tai2024A-P30', 'tai2022-P34', 'tai2019-P34'],
  temas: ['B2T05'],
};
