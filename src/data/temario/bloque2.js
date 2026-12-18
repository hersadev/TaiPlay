// Bloque II · Tecnología básica. Fichas de repaso propias (ver bloque1.js).

export const bloque2 = [
  {
    id: 'B2T01',
    short: 'Informática básica y arquitectura',
    title:
      'Informática básica. Representación y comunicación de la información: elementos constitutivos de un sistema de información. Características y funciones. Arquitectura de ordenadores. Componentes internos de los equipos microinformáticos.',
    lessons: ['f-ordenador', 'f-numeracion', 'f-bases', 'f-almacenamiento', 'f-arquitectura'],
    body: `## Datos, información y sistemas de información
Un **dato** es un hecho sin interpretar: el número «38,5», por ejemplo. La **información** es el dato procesado y puesto en contexto, de forma que tiene significado para alguien: «el paciente tiene 38,5 ºC de fiebre». La informática es, precisamente, el tratamiento **automático** de la información.

Un **sistema de información** es el conjunto de elementos que **recoge, almacena, procesa y distribuye** información para una organización. Sus elementos son las **personas**, los **procedimientos** (las normas sobre cómo se trabaja), los **datos** y los **recursos técnicos** (hardware y software). El **sistema informático** es solo la parte técnica: un sistema de información puede existir incluso en papel, pero el sistema informático es el que lo automatiza.

## Arquitectura de Von Neumann
Es el modelo en el que se basan casi todos los ordenadores actuales. Su idea central es que **el programa y los datos comparten la misma memoria**: las instrucciones se guardan como si fueran datos, y por eso basta con cargar otro programa para que el ordenador haga otra cosa. Como instrucciones y datos viajan además **por el mismo bus**, la CPU no puede traer las dos cosas a la vez y a menudo espera a la memoria: es el llamado **cuello de botella de Von Neumann**.

Sus componentes son:
- La **CPU** (unidad central de proceso), que ejecuta las instrucciones. A su vez tiene tres partes:
  - La **unidad de control**, que lee cada instrucción, la interpreta y coordina al resto de componentes.
  - La **ALU** (unidad aritmético-lógica), que hace las operaciones: sumas, restas, comparaciones, operaciones lógicas (AND, OR…).
  - Los **registros**, pequeñas memorias dentro de la CPU, muy rápidas, que guardan los datos con los que se está trabajando en ese instante.
- La **memoria**, donde están el programa y los datos.
- Las unidades de **entrada/salida**, que comunican con los periféricos.
- Los **buses**, los caminos por los que viaja la información entre componentes. Hay tres: el **bus de datos** (transporta los datos), el **bus de direcciones** (indica en qué posición de memoria se lee o escribe) y el **bus de control** (lleva las órdenes, como «leer» o «escribir»).

  El **ancho del bus de direcciones** marca cuánta memoria se puede direccionar: con **n** bits hay **2ⁿ** direcciones. Con **32 bits** son 2³² bytes = **4 GiB**; por eso un sistema de 32 bits no aprovecha más de 4 GiB de RAM.

!figura von-neumann

Otras dos piezas que se preguntan:
- La **MMU** (*Memory Management Unit*, unidad de gestión de memoria) traduce las **direcciones virtuales** que usan los programas a **direcciones físicas** de la RAM.
- El **DMA** (*Direct Memory Access*, acceso directo a memoria) permite que un periférico (un disco, una tarjeta de red) **mueva bloques de datos directamente a la memoria** sin que la CPU intervenga en cada palabra: la CPU solo inicia la transferencia y recibe una **interrupción** cuando termina.

La arquitectura **Harvard**, en cambio, **separa la memoria de instrucciones de la de datos**, con buses distintos, de modo que puede leer una instrucción y un dato a la vez. Se usa en microcontroladores y procesadores de señal, y los procesadores actuales la aplican dentro de la caché L1.

**Ciclo de instrucción**: la CPU repite sin parar dos fases:
1. **Búsqueda** (o captación, *fetch*): el **contador de programa** indica la dirección de la siguiente instrucción, que se trae de memoria al **registro de instrucción**.
2. **Ejecución**: la unidad de control descodifica la instrucción y la ejecuta (normalmente con la ALU). Después, el contador de programa avanza a la siguiente.

**Registros que se preguntan**:
- **PC** (*Program Counter*, contador de programa): guarda la **dirección de la siguiente instrucción** que se va a ejecutar.
- **IR** (*Instruction Register*, registro de instrucción): guarda la **instrucción** que se está ejecutando.
- **MAR** (*Memory Address Register*): la **dirección** de memoria a la que se va a acceder. **MDR** (*Memory Data Register*): el **dato** que se lee de memoria o se va a escribir en ella.
- El **acumulador**: guarda los resultados intermedios de la ALU.
- El **registro de estado** (*flags*): guarda los **indicadores** del resultado de la última operación, como si dio cero, si hubo acarreo o si fue negativo.

**Modos de direccionamiento**: las formas en que una instrucción indica **dónde está el dato** con el que debe operar:
- **Inmediato**: el dato **va dentro de la propia instrucción** (sumar 5). Es el más rápido, porque no hay que ir a memoria.
- **Directo**: la instrucción lleva la **dirección de memoria** donde está el dato.
- **Indirecto**: la instrucción lleva la dirección de una posición que contiene, a su vez, **la dirección del dato** (hacen falta dos accesos a memoria).
- **De registro**: el dato está en un **registro** de la CPU (y en el **indirecto por registro**, el registro guarda su dirección).
- **Relativo**: la dirección se obtiene sumando un desplazamiento al **contador de programa**; lo usan los saltos.
- **Indexado**: la dirección es una **base más el contenido de un registro índice**, que va aumentando; es lo que permite **recorrer un vector**.

## CISC y RISC
Son dos filosofías para diseñar el **juego de instrucciones** de un procesador (la lista de operaciones que sabe hacer):
- **CISC** (*Complex Instruction Set Computer*): muchas instrucciones, algunas muy **complejas** y de longitud variable, que hacen mucho trabajo de una vez. Para ejecutarlas, el procesador las descompone en pasos más simples guardados en su interior (las **microinstrucciones**), así que la **microprogramación** es una característica esencial de CISC. Es la familia **x86** de los PC.
- **RISC** (*Reduced Instruction Set Computer*): un juego **reducido** de instrucciones **sencillas**, de longitud fija, que se ejecutan **directamente en el hardware**, casi siempre en un ciclo. Al ser más simple, el procesador gasta menos energía.

**ARM** (*Advanced RISC Machines*) es una **arquitectura RISC** de microprocesadores. Por su **bajo consumo** domina en los **móviles** y las tabletas, y hoy también se usa en portátiles y servidores.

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

!figura jerarquia-memoria

**Tipos de memoria**:
- **RAM** (*Random Access Memory*): se puede leer y escribir, y es **volátil**: pierde su contenido al apagar. Hay dos tecnologías:
  - **DRAM** (dinámica): necesita «refrescarse» continuamente, es más barata y densa, y se usa para la **memoria principal**.
  - **SRAM** (estática): no necesita refresco, es más rápida y cara, y se usa para la **caché**.
- **ROM** (*Read Only Memory*): **no volátil**, conserva los datos sin corriente. Sus variantes son la **PROM** (se programa una sola vez), la **EPROM** (se borra con luz ultravioleta) y la **EEPROM** (se borra eléctricamente). La memoria **flash**, la de los pendrives y los SSD, es un tipo de EEPROM que se borra por bloques.

**Cómo se conectan los SSD**: los SSD **SATA** usan el protocolo **AHCI**, pensado para discos mecánicos, y se quedan en unos **600 MB/s**. Los **NVMe** usan un protocolo diseñado para memoria flash que va sobre el bus **PCI Express** (PCIe), con muchas colas en paralelo, y son varias veces más rápidos.

**Principio de localidad**: los programas no acceden a la memoria al azar. Hay localidad **temporal** (un dato usado hace poco probablemente se volverá a usar pronto) y **espacial** (si se usa un dato, probablemente se usarán los que están a su lado). Es lo que hace útil la caché: si guarda lo usado recientemente y lo que está cerca, acierta la mayoría de las veces.

## Componentes internos del equipo
Al abrir un ordenador de sobremesa se ven siempre las mismas piezas:
- **Placa base** (*motherboard*): el circuito principal, al que se conecta todo lo demás. Tiene el **zócalo** (*socket*) del procesador, las **ranuras de memoria** (DIMM; en los portátiles, SO-DIMM, más pequeñas), las **ranuras de expansión PCI Express** (de distintos anchos: x1, x4, x16; la tarjeta gráfica va en una x16), los conectores **SATA** y **M.2** para los discos y los conectores del panel trasero (USB, red, sonido, vídeo).
- **Chipset**: los chips de la placa que **comunican el procesador con el resto de componentes**. Antes eran dos: el **puente norte** (*northbridge*), para la memoria y los gráficos, lo más rápido, y el **puente sur** (*southbridge*), para la entrada y salida, más lenta. Hoy el controlador de memoria y las líneas PCIe principales van **dentro del procesador**, y el chipset es un solo chip para los periféricos.
- **Firmware: BIOS o UEFI**. Es el programa grabado en una memoria flash de la placa que se ejecuta **al encender**: comprueba el hardware (el **POST**, *Power-On Self-Test*), lo inicializa y busca el **gestor de arranque** del sistema operativo. **UEFI** sustituye a la antigua **BIOS**: arranca desde discos **GPT** de más de 2 TB, permite el **arranque seguro** (*Secure Boot*, que solo carga cargadores de arranque firmados) y tiene interfaz gráfica. Su configuración se guarda en una memoria que mantiene una **pila** de botón (la «CMOS»).
- **Procesador** (CPU), con su **disipador** y ventilador o refrigeración líquida, porque se calienta mucho. Hoy tiene varios **núcleos**, cada uno capaz de ejecutar uno o dos **hilos** a la vez, y muchos integran también la **GPU**.
- **Memoria RAM**, en módulos **DDR4** o **DDR5**.
- **Tarjetas de expansión**: la **gráfica** dedicada (con su propia GPU y memoria), la de **red** (NIC) o la de **sonido**, aunque las dos últimas suelen venir integradas en la placa.
- **Fuente de alimentación**: convierte la corriente **alterna** del enchufe en **continua** a las tensiones que usan los componentes (**12, 5 y 3,3 V**). Se elige por su **potencia** en vatios, y la certificación **80 PLUS** indica su eficiencia.
- **Unidades de almacenamiento**: discos duros y SSD, que se ven en la memoria secundaria.

## Representación de la información
El ordenador trabaja internamente en **binario** (solo ceros y unos), porque sus circuitos tienen dos estados.

**Sistemas de numeración**: el **binario** (base 2), el **octal** (base 8) y el **hexadecimal** (base 16, con los dígitos 0-9 y las letras A-F para los valores del 10 al 15). El hexadecimal se usa mucho porque cada dígito equivale exactamente a 4 bits, así que es una forma corta de escribir binario: \`FF\` = \`11111111\` = 255.

**Códigos de caracteres**: asignan un número a cada letra o símbolo.
- **ASCII**: usa **7 bits**, así que tiene 128 caracteres (letras inglesas, cifras, signos y caracteres de control). No incluye la ñ ni los acentos.
- **ASCII extendido**: usa **8 bits** (256 caracteres) y añade esos caracteres, pero cada fabricante lo hizo a su manera.
- **Unicode**: un catálogo único con los caracteres de todos los idiomas. **UTF-8** es su codificación más usada: emplea **de 1 a 4 bytes** por carácter y es compatible con ASCII (los 128 primeros caracteres ocupan un solo byte y coinciden). La «ñ» o la «é» ocupan **2 bytes**.

**Números**:
- Los **enteros con signo** se representan en **complemento a 2**: para obtener el negativo de un número se invierten todos sus bits y se suma 1. Así la resta se hace con el mismo circuito que la suma. Con n bits se representa del −2ⁿ⁻¹ al 2ⁿ⁻¹ − 1 (con 8 bits, de **−128 a 127**). Hay un único cero, y por eso cabe un negativo más que positivos. Los sistemas antiguos de **signo y magnitud** y **complemento a uno** tienen dos ceros (+0 y −0) y con 8 bits solo llegan de **−127 a 127**: es la trampa de las opciones.
- Los **reales** (con decimales) se representan en **coma flotante IEEE 754**, una especie de notación científica en binario con signo, exponente y mantisa. La precisión **simple** usa **32 bits** y la **doble**, **64**.
- **BCD** (*Binary Coded Decimal*, decimal codificado en binario): cada **cifra decimal** se guarda por separado en **4 bits** (del 0000 al 1001). Así, 59 es 0101 1001. Desperdicia combinaciones, pero evita errores de redondeo al pasar de decimal a binario, por eso lo usan calculadoras y algunos sistemas financieros.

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
    lessons: ['f-ordenador', 'f-almacenamiento', 'f-perifericos'],
    body: `## Periféricos y conectividad
Un **periférico** es cualquier dispositivo que se conecta al ordenador para introducir o sacar información. Se clasifican por el sentido de la información:
- De **entrada**: llevan información al ordenador (teclado, ratón, escáner).
- De **salida**: la sacan (monitor, impresora).
- De **entrada/salida**: hacen las dos cosas (un disco, una pantalla táctil).

Todo periférico tiene una parte **mecánica** y un **controlador**, que es su componente **electrónico**: el que se conecta al sistema, entiende sus órdenes y gobierna la parte mecánica. No hay que confundirlo con el *driver*, que es el software del sistema operativo que habla con ese controlador.

**Interfaces de conexión** (los «enchufes» y protocolos por los que se comunican):
- **USB** (*Universal Serial Bus*): el estándar universal. **USB 2.0** llega a **480 Mbps**; **USB 3.x**, de **5 a 20 Gbps**; **USB4** y **Thunderbolt**, hasta **40-80 Gbps**. El conector **USB-C** es reversible y sirve para datos, vídeo y carga. Ojo: USB-C es la forma del conector, no la velocidad.
- **SATA** (*Serial ATA*): la interfaz clásica de los discos duros y SSD internos. Es un **bus serie** (los bits viajan uno detrás de otro por un solo par de hilos), a diferencia de sus antecesores **ATA/PATA** y del **SCSI** clásico, que eran **paralelos** (muchos hilos a la vez, cables anchos). No confundir con **DLT**, que es una tecnología de cinta.
- **Lightning**: el conector propio de **Apple** para carga y datos, usado en iPhone y iPad desde 2012 hasta que el iPhone 15 pasó a USB-C.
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
  - **Inyección de tinta**: lanza gotas diminutas de tinta desde un **cabezal**, que puede ser térmico o **piezoeléctrico** (un cristal que se deforma con la corriente y empuja la gota).
  - **Láser**: el **tambor** fotosensible se carga eléctricamente y el láser lo descarga allí donde va la imagen; esas zonas **atraen el tóner** (un polvo), que pasa al papel. Después el **fusor** lo fija con **calor y presión**.
  - **Térmica**: calienta un papel especial (los tiques de caja).
  - **Sublimación**: la tinta pasa a gas y se impregna en el papel; se usa para fotografías.
- Los **plóteres** imprimen en **grandes formatos** (planos, carteles).

**Características** de una impresora: la **resolución** en **ppp** (puntos por pulgada), la **velocidad** en **ppm** (páginas por minuto) y el **lenguaje de descripción de página** que entiende, como **PCL** (de HP) o **PostScript** (de Adobe). Ese lenguaje describe la página completa (textos, fuentes, gráficos) para que la impresora la componga.

**IPP** (*Internet Printing Protocol*): conjunto de **estándares abiertos** que define la **impresión en red** de alto nivel. Funciona sobre **HTTP** y permite enviar trabajos, consultar el estado de la impresora o cancelar trabajos. Es el protocolo que usa, por ejemplo, el sistema de impresión CUPS de Linux y macOS.

El **plotter** (o trazador gráfico) es un periférico de salida para **dibujos de gran formato** (planos de arquitectura e ingeniería, carteles): históricamente dibujaba líneas con plumillas que se movían sobre el papel, y hoy suele ser una impresora de inyección de tinta de gran tamaño.

## Almacenamiento
- **HDD** (disco duro): almacenamiento **magnético**, con **platos que giran** y **cabezales** que leen y escriben. Es barato por gigabyte, pero más lento y delicado frente a golpes. Su tiempo de acceso tiene dos partes: el **tiempo de búsqueda** (*seek*), lo que tarda el cabezal en moverse hasta la pista o cilindro correcto, y la **latencia rotacional**, el tiempo medio que tarda el **sector** buscado en pasar bajo el cabezal girando el disco (de media, media vuelta).
- **SSD** (unidad de estado sólido): usa **memoria flash**, **sin partes móviles**, así que es mucho más rápido, silencioso y resistente. Se conecta por **SATA** (limitado a unos 600 MB/s) o por **NVMe** sobre **PCIe**, un protocolo pensado para la memoria flash que es varias veces más rápido. El formato **M.2** (una tarjeta pequeña que se inserta en la placa) es muy habitual; un M.2 puede ser SATA o NVMe.
- **Ópticos**: leídos con láser. **CD** (unos **700 MB**), **DVD** (**4,7 GB** con una capa y **8,5 GB** con doble capa) y **Blu-ray** (**25 GB** con una capa y **50 GB** con doble capa).
- **Cintas magnéticas** (**LTO**, *Linear Tape-Open*): tienen acceso secuencial (hay que avanzar la cinta para llegar a un dato) y son lentas, pero muy **baratas** y duraderas. Por eso se usan para **copias de seguridad** y **archivo a largo plazo**.

**RAID** (*Redundant Array of Independent Disks*): combina varios discos para que el sistema los vea como uno solo, ganando velocidad, tolerancia a fallos o ambas. La **paridad** es un dato calculado (con XOR) a partir de los demás que permite **reconstruir** el contenido de un disco que falla. Los niveles que se preguntan:
- **RAID 0** (*striping*): reparte los datos entre los discos, sin redundancia. Es rápido, pero si falla un disco se pierde todo.
- **RAID 1** (espejo): cada dato se escribe igual en dos discos.
- **RAID 3**: reparte a nivel de byte, con **acceso síncrono** (todos los discos a la vez) y **un disco de paridad dedicado**.
- **RAID 4**: reparte a nivel de **bloque**, con **acceso independiente** y **un único disco de paridad dedicado** (no dos).
- **RAID 5**: reparte por bloques con **acceso independiente** y **paridad distribuida** entre todos los discos. Necesita **mínimo 3 discos** y aguanta el fallo de **uno**.
- **RAID 6**: como RAID 5, pero con **doble paridad distribuida**. Necesita **mínimo 4 discos** y aguanta el fallo simultáneo de **dos**.
- **RAID 1+0** (o 10): espejos que luego se reparten en *striping*. Necesita **mínimo 4 discos**.

## Visualización y digitalización
**Tecnologías de pantalla**. Las LCD usan cristal líquido y una luz trasera, y se diferencian por el tipo de panel:
- **TN**: rápido y barato, pero con peores colores y ángulos de visión.
- **IPS**: **mejores colores** y **ángulos de visión** amplios; el habitual en diseño y oficina.
- **VA**: buen **contraste** (negros más profundos).
- **OLED** no es LCD: cada píxel es un diodo orgánico que **emite su propia luz**, sin luz trasera, por lo que consigue negros perfectos.
- Para no confundirlas: los antiguos **CRT** (tubo de rayos catódicos) pintaban la imagen con un **haz de electrones**, y la **tinta electrónica** de los lectores de libros no emite luz, sino que **refleja** la del ambiente.

**Resoluciones** (píxeles en horizontal × vertical):
| Nombre | Resolución |
|---|---|
| HD | 1280×720 |
| Full HD | 1920×1080 |
| **WQHD/QHD** | **2560×1440** |
| 4K UHD | 3840×2160 |
| 8K | 7680×4320 |

**Digitalización**: el **escáner** convierte un papel en imagen; su calidad se mide por la **resolución óptica** en ppp: los puntos que **capta realmente su sensor**. La resolución **interpolada** la inventa el software rellenando puntos intermedios y no añade detalle. Otras medidas son la **velocidad** (páginas por minuto) y la **profundidad de color** (bits por píxel). El **OCR** (*Optical Character Recognition*, reconocimiento óptico de caracteres) va un paso más allá: **convierte la imagen en texto** que se puede editar y buscar.

**Otros periféricos de entrada**: el **lector de códigos de barras** lee con un haz de luz las barras impresas, que representan un número (el código **EAN-13** de los productos); los **códigos QR** son bidimensionales, guardan mucha más información (una URL, un texto) y se leen con una cámara. La **tableta digitalizadora** y el **lápiz óptico** permiten dibujar o señalar a mano, y el **lector de caracteres magnéticos** (MICR) lee la tinta magnética de los cheques bancarios.

## Videoconferencia
**Elementos de un equipo de videoconferencia**:
- **Cámara**. En las salas se usan cámaras **PTZ** (*pan-tilt-zoom*): giran en horizontal, se inclinan en vertical y hacen zoom, a menudo controladas a distancia.
- **Micrófonos** y **altavoces** con **cancelación de eco**, que impide que el sonido de los altavoces vuelva a entrar por el micrófono y los demás se oigan a sí mismos.
- **Pantalla**.
- El **códec** (de *codificador-descodificador*): comprime el audio y el vídeo para enviarlos por la red y los descomprime al recibirlos. Sin compresión, el vídeo ocuparía un ancho de banda enorme.

**Códecs más comunes**:
- De **vídeo**: **H.264** (AVC), el más extendido; **H.265** (HEVC), que logra la misma calidad con aproximadamente la mitad de datos; **VP8/VP9** (de Google) y **AV1**, libre de patentes.
- De **audio**: **G.711** (el de la telefonía clásica), **G.722** (banda ancha, mejor calidad de voz) y **Opus**, definido por el IETF en la **RFC 6716**: es **abierto y libre de regalías** y se adapta desde la voz con poco ancho de banda hasta la música en alta calidad. Opus y G.711 son los códecs de audio **obligatorios en WebRTC**.

**Protocolos de señalización**: la *señalización* es la parte que establece, controla y termina la llamada (quién llama a quién, qué códecs se usan). Los principales:
- **H.323**: de la **UIT-T** (el organismo de telecomunicaciones de la ONU), el veterano de la videoconferencia profesional. Sus elementos son el **terminal** (el equipo del usuario), la **pasarela** o *gateway* (conecta con otras redes, como la telefónica), la **MCU** (gestiona las conferencias de más de dos) y el **gatekeeper**, que controla las llamadas: hace la **traducción de direcciones** y el **control de admisión y de ancho de banda** (decide quién puede llamar y con cuánto).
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
    lessons: ['f-numeracion', 'f-programar', 'f-estructuras'],
    body: `## Tipos abstractos de datos (TAD)
Un **tipo abstracto de datos** define **qué operaciones** ofrece un tipo de dato y qué hacen, con independencia de **cómo** se implementan por dentro. Por ejemplo, una pila se define por sus operaciones «apilar», «desapilar» y «consultar la cima», da igual si se guarda en un array o en una lista enlazada. Esta separación permite cambiar la implementación sin afectar a quien usa el tipo.

En Java, el TAD suele ser una *interface* (por ejemplo, \`List\`, que solo declara las operaciones) y la estructura de datos es la *class* que la implementa (\`ArrayList\` o \`LinkedList\`).

## Estructuras de datos
**Estáticas y dinámicas**:
- Las **estáticas** tienen un **tamaño fijo** que se decide al crearlas: los **arrays** (vectores de elementos **homogéneos**, todos del mismo tipo, guardados en **posiciones consecutivas de memoria**, a los que se accede por posición) y los **registros** (agrupan campos de tipos distintos, como el nombre y la edad de una persona).
- Las **dinámicas** **crecen y menguan** durante la ejecución, reservando memoria según hace falta. Son las listas enlazadas, las pilas, las colas, los árboles y los grafos.

**Listas enlazadas**: cada elemento (o **nodo**) guarda el dato y un **puntero** (una referencia) al siguiente. En las **simples** solo se puede avanzar; en las **dobles** cada nodo apunta también al anterior y se puede recorrer en los dos sentidos; en las **circulares** el último nodo apunta al primero.

!figura listas-enlazadas

**Pilas y colas**:
- **Pila**: funciona en **LIFO** (*Last In, First Out*): el último en entrar es el primero en salir, como una pila de platos. Sus operaciones son **push** (apilar) y **pop** (desapilar). Se usa, por ejemplo, para el botón «deshacer» o para las llamadas a funciones.
- **Cola**: funciona en **FIFO** (*First In, First Out*): el primero en entrar es el primero en salir, como la cola del supermercado. Se usa, por ejemplo, en la cola de impresión. Como todo TAD, se puede implementar tanto con una estructura **estática** (un array circular) como con una **dinámica** (una lista enlazada).
- **Bicola** (*deque*): permite insertar y sacar elementos **por los dos extremos**.

!figura pila-cola

**Árboles**: estructuras jerárquicas con un nodo **raíz** del que cuelgan nodos **hijos**; los nodos sin hijos son las **hojas**.

Un árbol binario **lleno** con **h niveles** (contando la raíz como nivel 1) tiene **2^h − 1 nodos**, porque cada nivel duplica al anterior: con 4 niveles, 1 + 2 + 4 + 8 = **15**. Es el máximo de nodos que caben en esos niveles.
- **Árbol binario de búsqueda**: cada nodo tiene como mucho dos hijos y se cumple que **izquierda < nodo < derecha**. Así, para buscar un valor basta con ir bajando a un lado o a otro, sin recorrerlo entero.
- **AVL**: un árbol binario de búsqueda **equilibrado por alturas**: las alturas de los dos subárboles de cada nodo difieren como mucho en uno (su **factor de equilibrio** es −1, 0 o 1). Si se desequilibra al insertar, se reorganiza con **rotaciones**. El nombre viene de sus autores, Adelson-Velski y Landis (1962). Así la búsqueda siempre es rápida.
- **Rojo-negro**: otro árbol de búsqueda equilibrado, en el que cada nodo es rojo o negro y se cumplen tres reglas: la **raíz es negra**, un **nodo rojo tiene hijos negros** y todo camino desde un nodo hasta las hojas tiene el **mismo número de nodos negros**.
- **2-3-4** y **B/B+**: árboles en los que un nodo puede tener **2, 3 o 4 hijos** (o más, en los B) y todas las **hojas están al mismo nivel**. Los **B+** guardan los datos solo en las hojas, que además están enlazadas entre sí, lo que permite recorrer rangos de valores rápidamente. Son la **base de los índices de las bases de datos**.

**Recorridos de un árbol**:
- **Preorden**: primero la raíz, luego el subárbol izquierdo y después el derecho.
- **Inorden**: izquierdo, raíz y derecho. En un árbol binario de búsqueda devuelve los valores **ordenados**.
- **Postorden**: izquierdo, derecho y, al final, la raíz.

Estos tres son recorridos **en profundidad** (DFS, *Depth-First Search*: se baja hasta el fondo de una rama antes de pasar a la siguiente). El recorrido **en anchura** (BFS, *Breadth-First Search*) visita los nodos **por niveles**, de arriba abajo. Las dos técnicas valen igual para grafos, y cada una se apoya en una estructura: la **anchura** guarda los nodos pendientes en una **cola** (FIFO), para visitar primero los más cercanos, y la **profundidad** usa una **pila** (o la recursión, que es una pila de llamadas).

!figura arbol-recorridos

**Grafos**: nodos (vértices) unidos por aristas, sin jerarquía; sirven para representar redes, mapas o relaciones. Si cada arista tiene un **peso** (una distancia, un coste), el grafo es ponderado, y hay algoritmos clásicos que conviene distinguir:
- **Dijkstra**: calcula el **camino más corto desde un vértice origen a todos los demás**, con pesos no negativos. Es el que usan los navegadores GPS o el protocolo de encaminamiento OSPF.
- **Floyd-Warshall**: el camino más corto **entre todos los pares** de vértices.
- **Kruskal** y **Prim**: obtienen el **árbol de expansión mínima**, el conjunto de aristas que une todos los vértices con el menor peso total (por ejemplo, para cablear varios edificios con el mínimo de cable).

## Algoritmos
**Complejidad**: mide cómo crece el tiempo (o la memoria) que necesita un algoritmo cuando crece el tamaño **n** de los datos. Se expresa en **notación O grande**, que indica el comportamiento en el peor caso, de mejor a peor:
- **O(1)**: constante, tarda lo mismo con 10 datos que con un millón (acceder a una posición de un array).
- **O(log n)**: logarítmico, crece muy despacio. Es el de la **búsqueda binaria**, que compara con el elemento central y en cada paso descarta la mitad de los datos. Por eso **exige que la lista esté ordenada** y hace como mucho unas log n comparaciones (logaritmo en base 2): con un millón de elementos, unas 20.
- **O(n)**: lineal, proporcional al número de datos (recorrer una lista).
- **O(n log n)**: el de los buenos algoritmos de ordenación.
- **O(n²)**: cuadrático, crece muy rápido (dos bucles anidados).

!figura complejidad

**Algoritmos de ordenación**:
- **Burbuja**, **selección** e **inserción**: sencillos, pero **O(n²)**.
- **Mergesort** (ordenación por mezcla: divide la lista en mitades, las ordena y las mezcla) y **heapsort** (usa un montículo): **O(n log n)** siempre, también en el peor caso. Mergesort es **estable** (no cambia el orden de los elementos iguales), pero en su versión habitual necesita **memoria adicional** proporcional a n.
- **Quicksort**: elige un **pivote** y separa los menores y los mayores. Es **O(n log n) de media**, pero **O(n²) en el peor caso** (si el pivote cae siempre en un extremo; por ejemplo, con el vector ya ordenado y el primer elemento como pivote).
- **Radix sort** y **counting sort**: no comparan elementos entre sí, sino que se basan en los dígitos o en contar valores, y son **lineales**. Solo sirven para claves de cierto tipo (como enteros en un rango limitado).

**Técnicas de diseño de algoritmos**:
- **Divide y vencerás**: partir el problema en subproblemas más pequeños, resolverlos y **combinar las soluciones** (es lo que hacen mergesort y quicksort).
- **Voraz** o *greedy*: en cada paso, elegir la **opción que parece mejor en ese momento**, sin volver atrás. Es rápido, pero **no siempre lleva a la solución óptima**.
- **Programación dinámica**: resolver subproblemas que se repiten **guardando sus resultados** para no calcularlos varias veces.
- **Backtracking** (vuelta atrás): probar opciones una a una y, cuando un camino no lleva a la solución, **retroceder** y probar otro (por ejemplo, para resolver un sudoku).

## Organización de ficheros
Describe cómo se colocan los registros dentro de un fichero, lo que determina cómo se puede acceder a ellos:
- **Secuencial**: los registros van uno detrás de otro y, para llegar a uno, hay que leer todos los anteriores.
- **Directa** o aleatoria (*hash*): una función calcula, a partir de la clave, la posición exacta del registro, así que se llega a él directamente. Es la misma idea de las **tablas hash** en memoria, que buscan en **O(1) de media**. Hay una **colisión** cuando **dos claves distintas dan la misma posición**; se resuelve por **encadenamiento** (cada posición guarda una lista) o por **direccionamiento abierto** (se busca otra posición libre).
- **Indexada**: un **índice** aparte guarda cada clave con la posición de su registro, como el índice de un libro.
- **Secuencial indexada**: los registros están **ordenados por la clave** y además hay un índice que lleva al bloque de cada clave, de modo que admite tanto el acceso **secuencial** como el **directo**. Los registros nuevos que no caben en su sitio van a una **zona de desbordamiento**. El ejemplo clásico es el método **ISAM** de IBM.

!figura hash-colision

## Formatos
**Imagen**. La primera distinción es entre compresión **con pérdida** (se descarta información que el ojo apenas nota, y el fichero ocupa mucho menos) y **sin pérdida** (se puede recuperar la imagen exacta):
- **JPEG**: con pérdida; ideal para fotografías.
- **PNG**: **sin pérdida** y con **transparencia**; ideal para logotipos y capturas.
- **GIF**: hasta 256 colores; admite animación.
- **SVG**: **vectorial**: no guarda píxeles, sino formas geométricas descritas en XML, así que se amplía sin perder calidad.
- **WebP**: formato moderno que admite compresión con y sin pérdida.

**Texto**: un fichero de texto en **UTF-8** usa **de 1 a 4 bytes** por carácter: los ASCII (U+0000 a U+007F) ocupan **1 byte**, y de U+0080 a U+07FF, donde están la **ñ** y las vocales con tilde, **2 bytes** (la ñ, U+00F1, se guarda como C3 B1). Por eso un texto en castellano ocupa algo más en UTF-8 que en Latin-1, que usa siempre un byte.

**Audio y vídeo**: **MP3** y **AAC** (con pérdida), **FLAC** (**sin pérdida**) y **WAV** (normalmente sin comprimir). En vídeo hay que distinguir el **contenedor** (el fichero que agrupa vídeo, audio y subtítulos: **MP4**, **WebM**, **MKV**) del **códec** con que se comprime el vídeo dentro (H.264, H.265…).

**Documentos**:
- **ODF** (*OpenDocument*, .odt, .ods…): formato **abierto** y **norma ISO**.
- **OOXML**: el formato de Microsoft Office (.docx, .xlsx…). También es norma internacional (**ISO/IEC 29500**), aunque nació en Microsoft; ODF es la **ISO/IEC 26300**.
- **PDF/A**: una versión de PDF pensada para el **archivo a largo plazo**: incrusta las fuentes y prohíbe todo lo que dependa de elementos externos, para que el documento se vea igual dentro de décadas. Hay otros PDF normalizados por ISO para usos concretos: **PDF/X**, para **impresión y preimpresión** (páginas listas para la imprenta); **PDF/UA**, para la **accesibilidad** (*Universal Accessibility*); y **PDF/E**, para documentos de **ingeniería**. **PDF/I no existe**.

**Datos**:
- **CSV** (valores separados por comas), definido en la **RFC 4180**: los registros se separan con **CRLF** (retorno de carro y salto de línea) y van **entre comillas dobles** los campos que contienen comas, comillas o saltos de línea. Su tipo MIME es **text/csv**.
- **JSON**, definido en la **RFC 8259**: sus tipos de valores son **object** (pares clave-valor entre llaves), **array** (lista entre corchetes), **number**, **string**, **true**, **false** y **null**. No hay tipos para fechas, \`undefined\` ni funciones, ni se admiten comentarios. Un **objeto** es una **colección no ordenada** de pares nombre/valor, mientras que un **array** es una secuencia **ordenada** de valores.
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
    lessons: ['f-so', 'lx-terminal', 'lx-navegar', 'lx-permisos', 'win-basico', 'win-ad', 'f-moviles'],
    body: `## Conceptos de sistemas operativos
El **sistema operativo** es el software que gestiona los recursos del ordenador y hace de intermediario entre los programas y el hardware. Su parte central es el **kernel** (núcleo), que gestiona los **procesos**, la **memoria**, los **dispositivos** y el **sistema de ficheros**, reparte la CPU entre los programas (multitarea) y atiende sus **llamadas al sistema**. Ojo con la trampa: es el núcleo **del sistema operativo**, no «el núcleo del procesador». La interfaz gráfica o los servicios de red son programas que se ejecutan **encima** del kernel.

Según cuánto hace el kernel por sí mismo, hay tres diseños:
- **Monolítico** (Linux): todos los servicios del sistema (drivers, sistema de ficheros, red…) se ejecutan dentro del kernel. Es rápido, pero un fallo en un driver puede tumbar todo el sistema.
- **Micronúcleo** (Minix, QNX): el kernel hace lo mínimo y el resto de servicios funcionan como programas aparte. Es más robusto, pero algo más lento por la comunicación entre partes.
- **Híbrido** (Windows NT, el XNU de macOS): una mezcla de los dos.

**Procesos e hilos**:
- Un **proceso** es un **programa en ejecución**, con su propia memoria y recursos. Pasa por varios **estados**: **nuevo** (se está creando), **listo** (esperando su turno de CPU), **en ejecución**, **bloqueado** (esperando algo, como una lectura de disco) y **terminado**. Toda la información de cada proceso la guarda el sistema en una estructura de datos llamada **bloque de control de proceso** (**PCB**, *Process Control Block*): su identificador, su estado, el contador de programa y los registros, la memoria asignada y los ficheros abiertos. Gracias al PCB se puede parar un proceso y reanudarlo después justo donde iba.

  Las transiciones que se preguntan: un proceso que espera una **operación de entrada/salida** está **bloqueado** (no podría avanzar aunque le dieran la CPU); cuando la E/S termina pasa a **listo**, a la cola de los que esperan turno, y de ahí el planificador lo lleva a **ejecución**.
!figura estados-proceso

- Un **hilo** (*thread*) es una unidad de ejecución **dentro de un proceso** que **comparte su memoria** con los demás hilos del mismo proceso. Por eso crear hilos es más ligero que crear procesos, pero hay que coordinarlos para que no se pisen los datos.

**Planificación de la CPU**: el planificador decide qué proceso listo usa la CPU en cada momento. Los algoritmos clásicos son:
- **FCFS** (*First Come, First Served*): por orden de llegada.
- **SJF** (*Shortest Job First*): primero el trabajo más corto, lo que da el **menor tiempo medio de espera**. Su problema es la **inanición**: si no dejan de llegar trabajos cortos, uno largo puede no ejecutarse nunca.
- **Round Robin**: **por turnos**; cada proceso usa la CPU durante un intervalo fijo (el *quantum*) y vuelve a la cola.
- **Por prioridades**: primero el de mayor prioridad. Puede provocar **inanición** (que un proceso de baja prioridad no llegue nunca a ejecutarse). Se evita con el **envejecimiento** (*aging*): subir poco a poco la prioridad de los procesos cuanto más tiempo llevan esperando, hasta que acaban ejecutándose.

**Memoria virtual**: permite que los programas usen más memoria de la que hay físicamente, usando el disco como extensión de la RAM. Cada programa ve un espacio de direcciones propio y el sistema traduce esas direcciones a las reales. Técnicas:
- **Paginación**: la memoria se divide en **bloques de tamaño fijo** (páginas).
- **Segmentación**: se divide en **bloques de tamaño variable** (segmentos), según la estructura lógica del programa (código, datos, pila).
- **Intercambio** (*swap*): mover a disco las partes que no se están usando para liberar RAM.

Conceptos de la paginación que caen:
- **Fragmentación**. Como en la paginación todos los marcos de memoria tienen el mismo tamaño, no quedan huecos sueltos entre bloques: **no hay fragmentación externa**. Pero la última página de un proceso casi nunca se llena entera, y ese espacio desaprovechado **dentro** de la página es la **fragmentación interna**. Con la segmentación pasa lo contrario: no hay interna, pero sí externa.
- **Fallo de página** (*page fault*): ocurre cuando un proceso accede a una página de su memoria virtual que **no está cargada en la RAM**. El sistema la trae del disco, actualiza la **tabla de páginas** (donde se apunta en qué marco está cada página) y repite la instrucción. Es parte normal del funcionamiento, no un error.
- **TLB** (*Translation Lookaside Buffer*): una pequeña **caché** del procesador con las **traducciones recientes** de página virtual a marco físico. Si la traducción está en la TLB no hace falta consultar la tabla de páginas en memoria, lo que acelera mucho cada acceso.
- **Hiperpaginación** (*thrashing*): cuando hay tan poca memoria que el sistema pasa **más tiempo trayendo y llevando páginas del disco que trabajando**.

**Interbloqueo** (*deadlock*): situación en la que varios procesos se quedan esperando indefinidamente, cada uno por un recurso que tiene otro. Para que ocurra se tienen que dar **cuatro condiciones a la vez**, llamadas **condiciones de Coffman** (basta con evitar una para prevenirlo):
1. **Exclusión mutua**: los recursos no se pueden compartir.
2. **Retención y espera**: un proceso mantiene lo que ya tiene mientras espera otro recurso.
3. **No expropiación**: no se le puede quitar a un proceso un recurso que tiene.
4. **Espera circular**: A espera a B, B espera a C… y el último espera a A.

## Windows
**Versiones y ciclo de vida**. Es el sistema más usado en los puestos de usuario de la Administración, y el examen pregunta por sus versiones actuales:
- **Windows 10** dejó de tener soporte el **14 de octubre de 2025**: desde ese día Microsoft ya no da asistencia técnica, actualizaciones de software ni **actualizaciones de seguridad**. Quien necesite seguir usándolo puede suscribirse al programa de pago **ESU** (*Extended Security Updates*, actualizaciones de seguridad extendidas): las **organizaciones** pueden contratarlo por años, **hasta tres años** más, y los particulares tienen un programa propio más corto. Las ESU solo dan parches de seguridad, no funciones nuevas.
- **Windows 11** recibe una **actualización de características al año** (en la segunda mitad del año; se nombran por año y semestre, como 24H2 o 25H2) y **parches de seguridad mensuales**, el **segundo martes de cada mes** (el llamado *Patch Tuesday*). Cada versión anual tiene soporte durante **24 meses** en las ediciones Home y Pro y **36 meses** en Enterprise y Education.
- Hay dos **canales de servicio**: el **canal de disponibilidad general** (*General Availability Channel*), el normal, con la versión anual, y el **LTSC** (*Long-Term Servicing Channel*, canal de mantenimiento a largo plazo), pensado para equipos que no deben cambiar (un cajero, una máquina de un laboratorio, un puesto de control): no recibe funciones nuevas, solo seguridad, durante años. La versión actual es **Windows 11 Enterprise LTSC 2024**, con soporte hasta octubre de **2029**.

**Requisitos mínimos de Windows 11**, una pregunta clásica porque son más exigentes que los de Windows 10:
- Procesador de **64 bits** a **1 GHz o más** con **2 núcleos o más**.
- **4 GB de RAM** y **64 GB** de almacenamiento.
- Firmware **UEFI** compatible con **arranque seguro** (*Secure Boot*: el firmware solo arranca cargadores firmados, para impedir que un malware se cuele antes que el sistema).
- **TPM 2.0** (*Trusted Platform Module*): un chip criptográfico que guarda claves de forma segura. Lo usan BitLocker y Windows Hello.
- Gráfica compatible con **DirectX 12** (controlador WDDM 2.0) y pantalla de **720p** de más de 9 pulgadas.
- La edición Home exige **conexión a Internet y cuenta de Microsoft** al instalarla.

**Ediciones**. Las principales son **Home** (doméstica), **Pro** (pequeñas empresas y profesionales), **Enterprise** y **Education** (grandes organizaciones y centros educativos, por licencia por volumen), **Pro for Workstations** e **IoT Enterprise** (dispositivos dedicados). Lo que diferencia a Home de Pro y superiores: **BitLocker** (cifrado de disco), **Hyper-V** (máquinas virtuales), la **unión a un dominio de Active Directory** y el **editor de directivas de grupo** solo están en Pro o superior. El **modo S**, que solo deja instalar aplicaciones de la Microsoft Store, es de Home.

**Seguridad y herramientas propias**:
- **UAC** (*User Account Control*, control de cuentas de usuario): pide **confirmación o credenciales de administrador** antes de aplicar un cambio que lo requiera (instalar un programa, tocar la configuración del sistema). Así, aunque el usuario sea administrador, los programas se ejecutan con permisos normales hasta que alguien autoriza la elevación.
- **WSL** (*Windows Subsystem for Linux*, subsistema de Windows para Linux): permite ejecutar distribuciones de Linux y sus comandos dentro de Windows sin una máquina virtual aparte. **WSL 2**, la versión predeterminada, usa un **núcleo Linux real** en una máquina virtual ligera gestionada por Windows (por eso admite Docker y systemd); **WSL 1** traducía las llamadas al sistema de Linux a las de Windows, sin núcleo propio.

**Windows Server**. La versión más reciente es **Windows Server 2025** (disponible desde **noviembre de 2024**, con soporte estándar hasta 2029 y ampliado hasta 2034), en ediciones **Standard**, **Datacenter** (virtualización ilimitada), **Datacenter: Azure Edition** y **Essentials** (pequeñas empresas). Entre sus novedades: el **hotpatching** (aplicar parches de seguridad **sin reiniciar**, en servidores conectados a Azure Arc), **Credential Guard** activado por defecto, un nivel funcional nuevo de **Active Directory** y **SMB sobre QUIC** (compartir ficheros de forma segura por Internet sin VPN). **Windows Server 2019** terminó su soporte estándar en enero de 2024 (el ampliado llega a 2029), y **Windows Server 2016** termina el ampliado en **enero de 2027**.

**Arquitectura y herramientas**:
- Su núcleo es **NT**, de diseño **híbrido**.
- Su sistema de ficheros es **NTFS**, que admite permisos por fichero, cifrado y ficheros muy grandes. En servidores también existe **ReFS** (*Resilient File System*), pensado para grandes volúmenes y para resistir la corrupción de datos.
- El **Registro** es una base de datos jerárquica donde Windows y los programas guardan su **configuración**. Se organiza en **claves raíz**: **HKEY_LOCAL_MACHINE** (HKLM) guarda la configuración **de todo el equipo**; **HKEY_CURRENT_USER** (HKCU), la del **usuario que ha iniciado sesión**; **HKEY_USERS**, los perfiles de todos los usuarios cargados, y **HKEY_CLASSES_ROOT**, las asociaciones de tipos de fichero (qué programa abre cada extensión).
- Herramientas de diagnóstico y reparación que caen en el examen:
  - \`sfc /scannow\`: comprueba y **repara los archivos protegidos del sistema**.
  - \`chkdsk\`: revisa el **disco** y el sistema de ficheros en busca de errores.
  - \`DISM\`: repara la **imagen de Windows** (los componentes de los que sfc saca las copias buenas).
  - El **Administrador de tareas** (procesos, rendimiento, inicio) y **PowerShell**, la consola de administración y lenguaje de scripts.
- **Active Directory Domain Services** (**AD DS**) es el **servicio de directorio** de Windows Server: una base de datos que **almacena información sobre los objetos de la red** (usuarios, equipos, grupos, impresoras…) y facilita a administradores y usuarios **encontrarlos y usarlos**. Es lo que permite iniciar sesión con la misma cuenta en cualquier equipo del dominio.
- **32 y 64 bits**: en un Windows de 64 bits, un proceso **no puede cargar una DLL** (biblioteca) de la otra arquitectura, pero los procesos de 32 y 64 bits sí pueden comunicarse mediante **RPC** (llamadas a procedimientos remotos), **tanto en el mismo equipo como entre equipos distintos**.

## Unix y Linux
La **filosofía Unix** se resume en dos ideas: **todo es un fichero** (también los dispositivos y los procesos se manejan como ficheros) y es mejor tener **herramientas pequeñas** que hacen una sola cosa bien y que se **combinan con tuberías** (\`|\`), pasando la salida de una a la entrada de la siguiente.

**Linux es solo el kernel**, creado por **Linus Torvalds en 1991**. Lo que la gente llama «Linux» es una **distribución** (RHEL, Debian, Ubuntu…), que añade al kernel las herramientas del sistema, el gestor de paquetes, el entorno gráfico y las aplicaciones.

**Sistema de ficheros jerárquico**: todo cuelga de un único directorio raíz, \`/\` (no hay letras de unidad como C:). Los directorios más importantes:
- \`/etc\`: ficheros de **configuración**, tanto del propio sistema como de los programas que se instalan después.
- \`/home\`: las carpetas personales de los usuarios. La del administrador no está aquí, sino en \`/root\`.
- \`/var/log\`: los **registros** (logs) del sistema y los servicios.
- \`/bin\` y \`/usr\`: los programas.
- \`/tmp\`: ficheros temporales.
- \`/dev\`: los **dispositivos** (discos, terminales…), representados como ficheros.
- \`/proc\`: un **sistema de ficheros virtual**: no está en el disco, sino que el kernel lo genera al vuelo con información de los procesos y del sistema. Hay una carpeta por proceso (\`/proc/1234\`) y ficheros como \`/proc/cpuinfo\` o \`/proc/meminfo\`.

Los sistemas de ficheros más habituales son **ext4**, **XFS** (el que usa por defecto RHEL) y **Btrfs**, que permite instantáneas (*snapshots*).

La **shell** (por ejemplo, **bash**) es el intérprete que lee las órdenes que se escriben en el terminal y las ejecuta. Los **permisos** son **rwx** (lectura, escritura y ejecución) para tres grupos: el **dueño** del fichero, su **grupo** y los **otros**. **root** es el usuario administrador, que puede hacerlo todo.

Hay además tres **permisos especiales**:
- **SUID**: el ejecutable se ejecuta con la identidad del **propietario del fichero**, no con la del usuario que lo lanza. Así funciona \`passwd\`: pertenece a root y tiene SUID para poder modificar \`/etc/shadow\`, donde están las contraseñas.
- **SGID**: lo mismo, pero con el **grupo** del fichero.
- **Sticky bit**: en un directorio, impide que un usuario **borre los ficheros de otros**, aunque todos puedan escribir en él. Es el caso de \`/tmp\`.

Con \`chmod\` los permisos se suelen dar en **octal**: cada grupo es una cifra que suma **r = 4**, **w = 2** y **x = 1**. Así, \`chmod 640\` da **6 = rw-** al propietario (lectura y escritura), **4 = r--** al grupo (solo lectura) y **0 = ---** al resto (nada). Otra orden básica que cae: \`mv origen destino\` **mueve o renombra** un fichero (\`mv PAGOS RECIBOS\` le cambia el nombre), mientras que \`cp\` copia y \`rm\` borra.

## Móviles
- **Android**: está basado en el **kernel de Linux**. Las apps se escriben en **Java o Kotlin**, y con el **NDK** (*Native Development Kit*) se pueden escribir partes en **C/C++** cuando se necesita más rendimiento o se quiere **reutilizar código y bibliotecas** ya escritas en esos lenguajes, también de otros desarrolladores. El código de las apps se compila a ficheros **.dex** (*Dalvik Executable*), los que ejecuta la máquina virtual de Android (Dalvik, hoy **ART**), y todo se empaqueta en un **.apk**.
  - Los fabricantes ponen encima de Android sus **capas de personalización**: **One UI** (Samsung), **MIUI**/HyperOS (Xiaomi) u **OriginOS** (Vivo). **PenPoint OS** no es una de ellas: fue un sistema para tabletas con lápiz de los años 90.
  - Desde **Android 14**, la pila de Wi-Fi habla con el hardware a través de **tres HAL** (*Hardware Abstraction Layer*, la capa que separa el sistema del driver de cada fabricante): la **Vendor HAL** (la del fabricante), la de **Supplicant** (para conectarse como cliente) y la de **Hostapd** (para hacer de punto de acceso).
- **iOS**: su núcleo es **XNU** (de origen Mach/BSD, el mismo que macOS). Las apps se escriben en **Swift** (con la interfaz en **SwiftUI**) usando el entorno de desarrollo **Xcode**.
- Los dos aíslan cada aplicación con **sandboxing**: cada app vive en su propio «cajón de arena» y **solo puede acceder a sus propios datos**, salvo los permisos que el usuario le conceda.
- El ***jailbreak*** (en iOS) y el ***root*** (en Android) rompen ese aislamiento para obtener control total del dispositivo, con el riesgo de seguridad que eso supone. El ***sideloading*** es instalar aplicaciones **desde fuera de la tienda oficial**.

## Ficheros entre sistemas
Para un disco externo que se vaya a usar en varios sistemas, el formato más práctico es **exFAT**: se usa de forma **nativa en Windows y en macOS** y **no tiene el límite de 4 GB por fichero** de FAT32 (en FAT32 no se puede copiar, por ejemplo, una película de 5 GB). **APFS** (*Apple File System*) es el formato propio de los Mac.

Las versiones de **macOS** llevan nombre de lugares de California; para ordenar las que se han preguntado: Sierra (2016), High Sierra (2017), Mojave (2018), Catalina (2019), Big Sur (2020), Monterey (2021), **Ventura (2022)**, Sonoma (2023), Sequoia (2024) y **Tahoe** (2025, macOS 26).`,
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
      {
        q: '¿Cuál de estos es un requisito mínimo de Windows 11 que no exigía Windows 10?',
        options: ['2 GB de RAM', 'TPM 2.0 y firmware UEFI con arranque seguro', 'Un procesador de 32 bits', 'Un disco SSD de 512 GB'],
        answer: 1,
        why: 'Windows 11 pide TPM 2.0, UEFI con Secure Boot, CPU de 64 bits con 2 núcleos, 4 GB de RAM y 64 GB de almacenamiento.',
      },
    ],
  },
  {
    id: 'B2T05',
    short: 'Sistemas gestores de bases de datos',
    title: 'Sistemas de gestión de bases de datos relacionales, orientados a objetos y NoSQL: características y componentes.',
    lessons: ['bd-modelo', 'sql-transacciones', 'bd-no-relacionales'],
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

Dos mecanismos que hacen posibles estas propiedades:
- **WAL** (*Write-Ahead Logging*, registro de escritura anticipada): cada cambio se escribe **primero en el registro** (*log*) y después en los ficheros de datos. Si el sistema cae, al arrancar se **rehacen** los cambios confirmados y se **deshacen** los que no lo estaban. Así se garantizan la **durabilidad** y la **atomicidad**.
- **2PC** (*two-phase commit*, confirmación en dos fases): sirve para las **transacciones distribuidas**, las que tocan varios servidores. Un **coordinador** pregunta primero a todos si pueden confirmar (**fase de preparación**); si todos dicen que sí, ordena el **commit**, y si alguno falla, todos hacen **rollback** (**fase de confirmación**). Así la transacción se confirma **en todos los nodos o en ninguno**.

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

**Restricciones**: **NOT NULL** (obligatorio), **UNIQUE** (sin repetidos), **CHECK** (cumplir una condición, como \`edad >= 0\`) e **integridad referencial** (una clave foránea solo puede tener valores que existan en la tabla referenciada). No hay que confundirla con la **integridad de entidad**: **ningún atributo de la clave primaria puede ser nulo**, porque cada fila tiene que poder identificarse.

**Normalización**: es el proceso de repartir los datos en tablas para **evitar redundancias** y las anomalías que provocan al insertar, modificar o borrar. Se hace por pasos, las **formas normales**, y cada una exige la anterior:
- **1FN**: todos los valores son **atómicos** (una sola cosa por celda) y no hay **grupos repetitivos** (columnas como telefono1, telefono2…).
- **2FN**: está en 1FN y no hay **dependencias parciales**: todo atributo que no es clave depende de **la clave primaria completa**, no solo de una parte de ella. Solo puede fallar con claves compuestas.
- **3FN**: está en 2FN y no hay **dependencias transitivas**: un atributo no clave no depende de otro atributo no clave (si la tabla Empleado guarda el código de departamento y también su nombre, el nombre depende del código, no del empleado).
- **FNBC** (forma normal de Boyce-Codd): una 3FN más estricta: **todo determinante** (todo atributo del que dependen otros) **es clave candidata**.

**Vistas**: una **vista** normal es una consulta guardada con nombre, que se ejecuta cada vez que se usa; no guarda datos. Una **vista materializada** **guarda físicamente el resultado**: se lee mucho más rápido, pero hay que **refrescarla** cuando cambian los datos de origen (en PostgreSQL, \`REFRESH MATERIALIZED VIEW\`).

**Metadatos**: los datos sobre la propia base de datos (qué tablas, columnas y restricciones tiene) se guardan en el **diccionario de datos** o catálogo. El estándar SQL define una forma común de consultarlo, el esquema **INFORMATION_SCHEMA**, que implementan PostgreSQL, MySQL o SQL Server; cada SGBD tiene además su catálogo propio (como \`pg_catalog\` en PostgreSQL).

Las **12 reglas de Codd** (en realidad 13, numeradas **de la 0 a la 12**) definen lo que debe cumplir un SGBD para ser **verdaderamente relacional**. Casi todas exigen alguna **independencia**: física, lógica, de integridad y **de la distribución** (que la base de datos esté repartida en varios servidores **no debe afectar** a los usuarios ni a la programación de las aplicaciones). Una opción que hable de «dependencia de la distribución» es falsa.

Ejemplos de SGBD relacionales: **Oracle**, **SQL Server**, **MySQL/MariaDB** y **PostgreSQL**.

## Orientados a objetos
Guardan directamente **objetos**, como los de los lenguajes orientados a objetos, en lugar de filas.
- Cada objeto tiene un **OID** (*Object Identifier*), un identificador único que **genera el sistema**, que es **inmutable** (no cambia nunca), **no depende de los atributos** del objeto (aunque cambien todos sus valores, sigue siendo el mismo objeto) y **no es visible para el usuario**. Es la diferencia con la clave primaria relacional, que sí se basa en valores.
- **Constructores de colección**: **set** (conjunto sin orden ni repetidos), **bag** (sin orden, pero con repetidos), **list** (ordenada, con repetidos) y **array** (ordenada y accesible por posición).
- Los lenguajes del estándar **ODMG** son **ODL** (definición) y **OQL** (consulta, parecido a SQL).
- Ejemplos: **Matisse**, **db4o**, **ObjectDB** y **Versant**.
- El **Manifiesto de las bases de datos orientadas a objetos** (1989) fija las características **obligatorias** de un SGBDOO: objetos complejos, identidad de objeto, encapsulación, tipos o clases, herencia, sobrecarga con ligadura tardía, completitud computacional, un **sistema de tipos extensible** (el usuario puede definir tipos nuevos, así que un conjunto de tipos **fijo no** es una de ellas), persistencia, gestión de almacenamiento secundario, concurrencia, recuperación y consultas *ad hoc*.

## NoSQL
Las bases de datos **NoSQL** («no solo SQL») renuncian al modelo de tablas para ganar escalabilidad y flexibilidad, sobre todo con volúmenes enormes repartidos en muchos servidores. Hay cuatro familias:
- **Clave-valor**: cada dato se guarda bajo una clave, como un diccionario gigante. Muy rápidas (**Redis**, **DynamoDB**).
- **Documentales**: guardan **documentos** (normalmente JSON) con estructura flexible (**MongoDB**, **CouchDB**). MongoDB los agrupa en **colecciones** y los guarda internamente en **BSON** (*Binary JSON*), una versión binaria de JSON que añade tipos como fechas o enteros de 64 bits.
- **Columnares** (de familias de columnas): agrupan los datos por columnas, eficientes para grandes volúmenes (**Cassandra**, **HBase**).
- De **grafos**: guardan **nodos y relaciones**, ideales para redes sociales o recomendaciones (**Neo4j**, cuyo lenguaje de consulta es **Cypher**, y **JanusGraph**).

El almacenamiento **clave-valor** es propio de NoSQL: una base de datos **relacional** no guarda los datos así, sino en tablas de filas y columnas relacionadas por claves.

**Teorema CAP** (lo enunció Brewer en 2000 y lo demostraron Gilbert y Lynch en 2002): un sistema distribuido no puede garantizar a la vez **Consistencia** (todos ven los mismos datos al mismo tiempo), **Disponibilidad** (siempre responde) y **Tolerancia a particiones** (sigue funcionando aunque se corte la comunicación entre nodos): **solo puede garantizar dos de las tres**. En la práctica, como en una red las particiones acaban ocurriendo, la elección real es entre **consistencia y disponibilidad** mientras dura la partición.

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

El **test de Turing** viene del artículo de Alan Turing «*Computing Machinery and Intelligence*» (1950). Turing cambió la pregunta «¿pueden pensar las máquinas?» por un **juego de imitación**: un interrogador conversa por escrito con una persona y con una máquina y tiene que adivinar cuál es cuál; si no las distingue, la máquina pasa la prueba. No hay que confundirlo con otros hitos: las **leyes de la robótica** son de **Asimov** (un escritor de ciencia ficción) y el **perceptrón**, la primera neurona artificial que aprendía, de **Rosenblatt** (1958).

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
- **Clustering** (agrupamiento): formar grupos de elementos parecidos, por ejemplo segmentar clientes. El algoritmo típico es **k-means**: reparte los datos en **k grupos**, asignando cada uno al **centroide** (el punto medio del grupo) más cercano y recalculando los centroides hasta que dejan de cambiar. Ojo con el nombre: **k-NN**, que se le parece, es **supervisado**.
- **Reducción de dimensionalidad**: resumir muchas variables en unas pocas que conservan lo esencial (**PCA**, análisis de componentes principales).
- **Reglas de asociación**: descubrir qué cosas aparecen juntas, como en el análisis de la **cesta de la compra** («quien compra pan suele comprar leche»).

**Por refuerzo**: un **agente** aprende **por prueba y error**, recibiendo **recompensas** cuando acierta y castigos cuando falla, hasta dar con la mejor estrategia (una **política** que **maximice la recompensa acumulada**). Se usa en **juegos** y **robótica**.

**Problemas típicos**:
- **Sobreajuste** (*overfitting*): el modelo **memoriza** los datos de entrenamiento, incluido su ruido, y luego **falla con datos nuevos**. Es como el alumno que se aprende las preguntas de memoria sin entender la materia.
- **Subajuste** (*underfitting*): el modelo es demasiado simple y no capta ni siquiera los patrones de los datos de entrenamiento.

**Cómo se mide un clasificador**. Con un detector de fraudes, por ejemplo, hay verdaderos positivos (VP, fraudes detectados), falsos positivos (FP, operaciones normales marcadas como fraude) y falsos negativos (FN, fraudes que se escapan):
- **Exhaustividad** (*recall* o sensibilidad) = VP / (VP + FN): **de todos los fraudes reales, qué parte detecta**.
- **Precisión** = VP / (VP + FP): **de lo que marca como fraude, cuánto lo es de verdad**.
- **Exactitud** (*accuracy*): el porcentaje total de aciertos. **Engaña cuando los positivos son muy pocos**: si solo el 1 % de las operaciones son fraude, un modelo que nunca marca nada acierta el 99 %.

Para detectarlos, los datos se separan en tres conjuntos: **entrenamiento** (con los que aprende), **validación** (para ajustar el modelo) y **prueba** (para medir el resultado final con datos que nunca ha visto).

Los propios gestores de bases de datos incorporan ya el aprendizaje automático. En Microsoft, **SQL Server Machine Learning Services** es la característica que permite **ejecutar scripts de Python y R dentro de SQL Server**, junto a los datos relacionales, sin sacarlos de la base de datos. Trae paquetes propios: **RevoScaleR**, el paquete de **R** para transformar y manipular datos, hacer resúmenes estadísticos, visualizaciones y muchas formas de modelado a gran escala, y **revoscalepy**, su equivalente en **Python**. No hay que confundirlo con la replicación ni con Data Quality Services (limpieza de datos), que son otras características de SQL Server.

## Aprendizaje profundo y tecnologías asociadas
**Redes neuronales artificiales**: están formadas por **capas de neuronas** artificiales conectadas entre sí. Cada conexión tiene un **peso**, un número que indica su importancia. Entrenar la red consiste en **ajustar esos pesos** para que la salida se parezca a la esperada; el método habitual es la **retropropagación** (*backpropagation*), que calcula el error de la salida y lo propaga hacia atrás para corregir cada peso.

El **aprendizaje profundo** (*deep learning*) usa redes con **muchas capas ocultas** (las intermedias entre la entrada y la salida), lo que les permite aprender patrones muy complejos.

Tipos de red según el problema:
- **CNN** (redes neuronales convolucionales): especializadas en **imágenes** y **visión artificial** (reconocer objetos, leer matrículas, analizar radiografías). Aplican **filtros** que recorren la imagen y detectan bordes, texturas y formas cada vez más complejas. Los árboles de decisión y las SVM son algoritmos de aprendizaje, pero **no redes neuronales**, y las **redes de Petri** no tienen que ver con la IA: modelan sistemas concurrentes.
- **RNN** (recurrentes) y su variante **LSTM**: para **secuencias** en las que importa el orden, como texto o series temporales.
- **Transformers**: los presentó en 2017 el artículo «*Attention Is All You Need*». Se basan **únicamente** en el mecanismo de **atención**, sin recurrencia ni convoluciones, que permite al modelo fijarse en qué partes de la entrada son relevantes para cada palabra, sin procesarla en orden. Son la **base de los modelos de lenguaje actuales**.

**Herramientas para programar IA** (la mayoría, en **Python**): **TensorFlow** (de Google) y **PyTorch** (creada por Meta y gestionada desde 2022 por la PyTorch Foundation, de la Linux Foundation) son las grandes librerías de *deep learning*; **Keras** es una interfaz de alto nivel para definir redes neuronales de forma sencilla (funciona sobre TensorFlow, entre otros); y **scikit-learn** reúne los algoritmos clásicos de *machine learning* (regresión, árboles de decisión, k-means). Se apoyan en **NumPy** y **pandas** para manejar los datos. Las que salen como opciones falsas son de otra cosa: **Yum** es un gestor de paquetes de Linux, **Mahotas** una librería de visión artificial y **openpyxl** sirve para leer y escribir ficheros de Excel.

**PLN** (procesamiento del lenguaje natural): la rama que trabaja con el lenguaje humano: **traducción**, **resumen**, **análisis de sentimiento** (saber si un texto es positivo o negativo) y **chatbots**.

**IA generativa**: crea **contenido nuevo** (texto, imagen, audio, código) en lugar de solo clasificar o predecir.
- Los **LLM** (*Large Language Models*, grandes modelos de lenguaje) se entrenan con enormes cantidades de texto para **predecir el siguiente token**. Un **token** es un fragmento de texto (una palabra o un trozo de palabra): generando token a token, el modelo produce frases completas.
- El **prompt** son las **instrucciones** o la pregunta que se le dan al modelo.
- La técnica **RAG** (*Retrieval-Augmented Generation*, generación aumentada por recuperación) busca primero en **documentos propios** de la organización los fragmentos relevantes y se los pasa al modelo junto con la pregunta, para que **responda con ellos** y no solo con lo que aprendió al entrenarse. El buscador (el *recuperador*) suele usar un **índice vectorial**, y así se aprovecha información nueva **sin reentrenar** el modelo.

**Áreas de aplicación**: asistentes y chatbots de **atención ciudadana**, **clasificación de documentos**, **detección de fraude**, **diagnóstico médico por imagen**, **mantenimiento predictivo** (anticipar averías de máquinas a partir de sus datos), **vehículos autónomos** y **ciberseguridad**. En España, la **Estrategia de IA** y el proyecto **ALIA**, una familia de modelos de lenguaje públicos entrenados en castellano y en las lenguas cooficiales.

## Uso responsable y riesgos
- **Sesgos**: el sistema aprende lo que hay en los datos; si los datos de entrenamiento reflejan discriminaciones (por ejemplo, un histórico de contrataciones en el que casi no hay mujeres), el sistema **discrimina** igual.
- **Alucinaciones**: la IA generativa puede **inventar datos** (citas, leyes, cifras) y presentarlos con total seguridad. Hay que **verificar** siempre lo que produce.
- **Opacidad** (caja negra): en los modelos complejos cuesta **explicar por qué** han tomado una decisión. De ahí la **IA explicable** (XAI), que busca técnicas para justificar los resultados.
- **Privacidad** y protección de datos (**RGPD**), **propiedad intelectual** (con qué se entrena y de quién es lo que genera), **ultrasuplantaciones** (*deepfakes*) y **desinformación**.
- **Seguridad**: la **inyección de prompts** consiste en meter instrucciones que alteran el comportamiento previsto del modelo, ya sea **directamente** (lo que escribe el usuario) o **escondidas** en un contenido externo que el modelo lee, como una web o un documento (inyección **indirecta**). Es el riesgo **LLM01**, el primero del **OWASP Top 10 para aplicaciones con LLM**. Otro riesgo distinto es el **envenenamiento de datos** (*data poisoning*): meter datos manipulados en el entrenamiento.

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

**ETL** (*Extract, Transform, Load*): el proceso que alimenta el almacén. **Extrae** los datos de los sistemas de origen, los **limpia y transforma** (corrige errores, unifica formatos, calcula agregados) y los **carga** en el almacén. En la variante **ELT**, los datos se **cargan en bruto** en el destino (un *data lake* o un almacén en la nube) y se **transforman después, ya dentro de él**, aprovechando su capacidad de proceso.

**Minería de datos** (*data mining*): aplicar técnicas estadísticas y de aprendizaje automático para **descubrir patrones ocultos** en grandes volúmenes de datos (clasificación, clustering, asociación).

**Big data**: datos tan grandes o tan rápidos que no se pueden tratar con las herramientas tradicionales. Se caracteriza por las «V»: **volumen**, **velocidad** y **variedad** (y a menudo se añaden **veracidad** y **valor**).

**Cuadro de mando** (*dashboard*): una pantalla que muestra de un vistazo los **KPI** (*Key Performance Indicators*, indicadores clave de rendimiento), como el tiempo medio de tramitación. El **cuadro de mando integral** (*Balanced Scorecard*, que **Kaplan y Norton** presentaron en 1992 en la *Harvard Business Review* para medir el rendimiento con indicadores no solo financieros) mide la organización desde **cuatro perspectivas**: **financiera**, **clientes**, **procesos internos** y **aprendizaje y crecimiento**.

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
