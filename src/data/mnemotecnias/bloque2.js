// Reglas mnemotécnicas de las preguntas oficiales del bloque II que entran
// en el Road (ver bloque1.js).
export default {
  // B2T01 · Arquitectura de ordenadores
  'tai2025A-P23':
    '**L1 = nivel 1 = la más cercana** al núcleo: va dentro, es la más rápida y la más pequeña. Cuanto más sube el número, más lejos, más grande y más lenta.',
  'tai2025A-P24':
    'El bus es la **autopista** de la placa, con **tres carriles**: **datos** (qué), **direcciones** (dónde) y **control** (cuándo y cómo).',
  'tai2025X-P21':
    '**IR** = la **I**nstrucción que se está ejecutando **ahora**. El **PC** (contador de programa) apunta a la **siguiente**.',
  'tai2024A-P19':
    'Flynn = **SISD, SIMD, MISD y MIMD**: Single o Multiple **Instruction**, Single o Multiple **Data**. Si lees «flujos de instrucciones y de datos», es Flynn.',
  'tai2024A-P20':
    'Hexadecimal: solo **0-9 y A-F**. Palabras «hex» típicas: **ACCEDA**, CAFE, BEBE, FACE. Una O, una S o una G la descartan al momento.',
  'tai2022-P24':
    'CPU = **unidad de control + ALU + registros**: la ALU es la **calculadora** que la CPU lleva dentro.',
  'tai2022-P25':
    '**C**ISC = **C**omplejo → sus instrucciones se trocean en microinstrucciones: **microprogramación**. **R**ISC = **R**educido y ejecutado directamente en hardware (como ARM en los móviles).',
  'tai2019-P25':
    'Lo lleva en el nombre: **ARM** = **A**dvanced **R**ISC **M**achines. Arquitectura **RISC** de bajo consumo.',
  'tai2019-PR1':
    '**Harvard** = **dos** memorias separadas (instrucciones y datos), como una universidad con dos campus. **Von Neumann** = una sola para todo.',

  // B2T02 · Periféricos, almacenamiento e interfaces
  'tai2025A-P25':
    '**S**SD = estado **s**ólido: nada se mueve. Guarda en memoria flash **no volátil**, que no se borra al apagar.',
  'tai2025A-P26':
    'HDMI 2.0 → **18** Gbps; HDMI **2.1 → 48** Gbps. El 8 final se queda y el 1 sube a 4.',
  'tai2025A-P28':
    '**IPP** = **I**nternet **P**rinting **P**rotocol: imprimir **por la red** con un estándar **abierto** que va sobre HTTP.',
  'tai2025X-P23':
    '**Rotacional** = lo que tarda el disco en **girar** hasta poner el sector bajo la cabeza (de media, media vuelta). Mover la cabeza hasta la pista es el **tiempo de búsqueda**.',
  'tai2025X-P24':
    'RAID: **paridades = discos que pueden fallar**, y **mínimo = paridades + 2**. RAID 5: 1 paridad, aguanta 1, mínimo 3. **RAID 6: 2 paridades, aguanta 2, mínimo 4**.',
  'tai2024A-P21':
    '**M.2** es esa «tableta de chicle» que se pincha directamente en la placa: el formato típico de los SSD modernos.',
  'tai2024A-PR1':
    '**QHD = Quad HD**: cuatro veces la HD de 1280×720 (el doble de ancho y el doble de alto) = **2560×1440**. Full HD es 1920×1080.',
  'tai2024A-PR2':
    'Paneles LCD: «**T**engo **V**isión **I**mpecable» = **TN, VA, IPS**.',
  'tai2022-P21':
    'Apple bautiza sus conectores con la tormenta: **Lightning** (el rayo) y **Thunderbolt** (el trueno). El de carga y datos del iPhone es Lightning.',
  'tai2022-P26':
    'RAID **4** = **un** disco de paridad **dedicado**; RAID 5 = paridad **repartida**; RAID 6 = **dos** paridades repartidas. Ningún RAID 4 tiene dos discos de paridad.',
  'tai2022-P27':
    '**S**ATA = **S**erial ATA: la S es de **serie**. El ATA de antes (PATA) era **p**aralelo.',
  'tai2022-P28':
    '**Type-C es la forma del enchufe**, no la velocidad: por el mismo conector puede ir USB 2.0, 3.x o 4. «Una cosa es el cable y otra lo que corre por él».',
  'tai2019-P26':
    '**USB4 → 40 Gbps**: al 4 se le pone un cero detrás. (USB4 versión 2.0 llega a 80).',
  'tai2019-P27':
    '**Thunder**bolt es el **cable** (el rayo); **Thunder**bird es el **pájaro** de Mozilla que te trae el correo.',
  'tai2019-P28':
    '**S**olid **S**tate **D**rive: estado sólido, sin piezas que giren, y memoria **no volátil**.',
  'tai2019-P29':
    '**AV1** = **A**OMedia **V**ideo **1**: la V es de **vídeo**. Códec abierto y libre de regalías.',
  'tai2019-P61':
    '**RAID 5**: la paridad se **reparte** entre todos, como los **5 dedos** de una mano se reparten el peso. RAID 3 y 4 la guardan en un disco **dedicado**.',

  // B2T03 · Estructuras de datos y formatos
  'tai2025A-P29':
    'CSV: **una línea por registro (CRLF)**, y lo que podría confundirse con un separador (**coma, comillas o salto de línea**) se protege con **comillas dobles**.',
  'tai2025A-P30':
    'JSON es «**4 + 3**»: cuatro tipos (**object, array, number, string**) y tres literales (**true, false, null**). Nada de date, undefined ni NaN.',
  'tai2025A-P41':
    'Rojo-negro: «la **cabeza** va de **negro**». La raíz es negra, los rojos nunca van seguidos y todos los caminos tienen los mismos negros.',
  'tai2025A-PR4':
    '**Radix** ordena **dígito a dígito**, sin comparar elementos: por eso es **lineal**. Los que comparan (heap, merge, quick) no bajan de n log n.',
  'tai2025X-P22':
    'El prefijo dice **cuándo se visita la raíz**: **pre** = **antes** (raíz, izq., der.); **in** = **en medio**; **post** = **al final**. La izquierda siempre va antes que la derecha.',
  'tai2025X-P26':
    'Cada nivel **dobla** al anterior: 1 + 2 + 4 + 8 = **15**, o sea **2^niveles − 1** (2⁴ − 1).',
  'tai2025X-P28':
    '**Objeto = llaves {} = sin orden** (pares nombre/valor); **array = corchetes [] = con orden**. «Las llaves no se ordenan, los corchetes sí».',
  'tai2024A-P23':
    'El nombre lo dice todo: **2-3-4** = cada nodo tiene **2, 3 o 4 hijos**.',
  'tai2024A-P24':
    'La cola (**FIFO**, como la del súper) se monta con un **array** (estática) o con una **lista enlazada** (dinámica): las dos valen.',
  'tai2024A-P25':
    '«La **interface promete**, la **clase cumple**»: en Java el TAD se describe con una interface y la clase implementa sus operaciones. La opción lo dice al revés.',
  'tai2022-P29':
    '«**D**ijkstra, **d**esde aquí a todos»: camino más corto desde **un origen**. Kruskal y Prim dan el árbol de expansión mínima; Floyd-Warshall, todos los pares.',
  'tai2022-P30':
    'PDF por letras: **A** de **A**rchivo, **X** de intercambio para imprenta (e**X**change), **UA** de **U**niversal **A**ccessibility, **E** de **E**ngineering. «PDF/I» no existe.',
  'tai2022-P40':
    'Un **array** es una fila de **taquillas iguales y pegadas**: datos **homogéneos** en posiciones **consecutivas** de memoria.',
  'tai2019-P30':
    '**Pre** = la raíz va **primero**: raíz, subárbol izquierdo, subárbol derecho.',

  // B2T04 · Sistemas operativos
  'tai2025A-P31':
    'El **androide** lleva dentro un **pingüino**: Android se basa en el **kernel de Linux**. iOS y macOS usan XNU (de Mach).',
  'tai2025A-P32':
    '**Sandbox** = el **cajón de arena** del parque: cada app juega en el suyo y no toca la arena de las demás.',
  'tai2025A-P59':
    '**exFAT** = FAT «**ex**tendido»: el formato **comodín** que Windows y macOS leen y escriben sin instalar nada, y sin el tope de 4 GB por fichero de FAT32.',
  'tai2025X-P25':
    '**Round Robin** = **por turnos en la mesa redonda**: cada proceso habla durante un **quantum** y pasa el turno al siguiente.',
  'tai2025X-P27':
    'AD **DS** = **D**irectorio de **S**ervicios: la **guía telefónica** de la red, donde están usuarios, equipos y grupos para buscarlos y usarlos.',
  'tai2025X-P29':
    '**/etc** = «**E**ditable **T**ext **C**onfiguration»: ahí van los **ficheros de configuración**. (/home usuarios, /bin binarios, /dev dispositivos).',
  'tai2025X-P30':
    'En Linux, renombrar es **mover** al mismo sitio con otro nombre: **`mv` viejo nuevo** → `mv PAGOS RECIBOS`.',
  'tai2025X-P31':
    'Wi-Fi en Android 14: tres HAL, «**V**amos, **S**úbete, **H**ostea»: **V**endor, **S**upplicant (cliente) y **H**ostapd (punto de acceso).',
  'tai2025X-P32':
    'Cada proceso tiene su **ficha**: el **PCB**, **bloque de control de proceso** (PID, registros, contador de programa, memoria, ficheros abiertos).',
  'tai2025X-PR1':
    '**D**alvik **EX**ecutable → **.dex**. Van metidos dentro del .apk.',
  'tai2024A-P26':
    'El kernel es el **gerente** que reparte los recursos: **procesos, memoria y dispositivos**. La interfaz gráfica y los servicios son programas que corren encima.',
  'tai2024A-P27':
    '**NDK** = **N**ative **D**evelopment **K**it: existe precisamente para **reutilizar** código y bibliotecas nativas de C/C++. Decir que no permite reutilizar es lo falso.',
  'tai2024A-P55':
    'Un proceso es una **cuerda** hecha de **hilos**: los **threads** son las tareas que avanzan a la vez dentro de él, compartiendo memoria.',
  'tai2022-P31':
    'macOS por orden: «**S**iempre **B**usco **M**ás **V**ida» → **S**ierra (2016), **B**ig Sur (2020), **M**onterey (2021), **V**entura (2022).',
  'tai2022-P32':
    'RPC = llamada a procedimiento **remoto**: está hecha para cruzar fronteras, también **entre equipos**. Decir que entre 32 y 64 bits solo vale «en el mismo equipo» es lo falso.',
  'tai2022-P61':
    'El kernel es el núcleo **del sistema operativo**. El «núcleo del procesador» (core) es otra cosa: hardware.',
  'tai2022-PR2':
    'Capas de Android: **MIUI** (Xiaomi), **One UI** (Samsung), **OriginOS** (Vivo). **PenPoint** suena a **lápiz** («pen»): un sistema de los 90 para tabletas con lápiz.',
  'tai2019-P31':
    '**/etc** = «**E**ditable **T**ext **C**onfiguration»: la configuración del sistema y de las aplicaciones. /root es la casa del superusuario, /bin binarios y /dev dispositivos.',
  'tai2019-P32':
    'Permisos: **r = 4, w = 2, x = 1**, y se suman. **6** = 4+2 = rw-, **4** = r--, **0** = ---. Orden: propietario, grupo, otros.',

  // B2T05 · Bases de datos
  'tai2025A-P33':
    '**Cypher** dibuja grafos con flechas, `(a)-[:SIGUE]->(b)`, y la base de datos de grafos más famosa es **Neo4j**. «Neo, el de Matrix, descifra el código (Cypher)».',
  'tai2025A-P34':
    'Las colecciones de las BDOO: «**S**i **L**a **B**olsa **A**guanta» = **set, list, bag, array**. «Columna» es de las tablas relacionales.',
  'tai2025A-P35':
    'El **OID** es como el número de bastidor de un coche: lo pone **el sistema**, es único, **no cambia** aunque cambies la pintura (los atributos) y el usuario no lo elige.',
  'tai2025A-P36':
    'NoSQL tiene cuatro familias: «**C**ada **D**ía **C**ome **G**alletas» = **c**lave-valor, **d**ocumentales, **c**olumnares y **g**rafos.',
  'tai2025X-P33':
    'Relacional = **tablas** con filas y columnas. **Clave-valor** es el cajón de NoSQL (Redis, DynamoDB): si lo atribuyen a las relacionales, es falso.',
  'tai2025X-P34':
    'Si lleva «**Graph**» en el nombre, es de grafos: **JanusGraph**. DynamoDB clave-valor, **Couch**DB documental (te sientas a leer documentos) y HBase de columnas.',
  'tai2024A-P28':
    'Clave **foránea** = clave **forastera**: viene **de fuera**, es la clave primaria de **otra tabla** y sirve de puente entre las dos.',
  'tai2024A-P29':
    'Pista: **Matisse** es el único nombre de pintor que es además un SGBD **orientado a objetos**. Los pintores no pintan objetos... salvo éste.',
  'tai2024A-P30':
    'Toda sigla «**?QL**» es un **Q**uery **L**anguage: **OQL** = **O**bject **Q**uery **L**anguage, para consultar BD orientadas a objetos.',
  'tai2022-P33':
    '**ACID** se lee tal cual: **A**tomicidad, **C**onsistencia, a**I**slamiento (Isolation) y **D**urabilidad.',
  'tai2022-P34':
    'Las BDOO presumen de que **creas tus propios tipos** (clases): el sistema de tipos es **extensible**. Un conjunto de tipos **fijo** va contra su esencia.',
  'tai2019-P34':
    'Las reglas de Codd prometen **independencia** (física, lógica, de integridad, de **distribución**): «que nada de lo de abajo moleste al usuario». Si una regla habla de **dependencia**, es falsa.',

  // B2T06 · Inteligencia artificial y análisis de datos
  'tai2022-P35':
    '**Machine Learning** se programa en **Python y R**: Machine Learning Services ejecuta esos scripts **dentro** de SQL Server, junto a los datos.',
  'tai2022-PR3':
    '**Revo** + **Scale** + **R**: el paquete de **R** que escala (RevoScaleR). Su gemelo en Python es Revoscale**py**.',
};
