// Catálogo de figuras de las fichas y lecciones. En el texto se insertan con
// una línea «!figura id» sola (ver utils/richtext.js); el dibujo está en
// components/figuras. Aquí van los textos: `alt` describe el dibujo para
// quien no lo ve (lectores de pantalla) y `pie` es el pie visible, que dice
// qué hay que fijarse en él.

export const FIGURAS = {
  'von-neumann': {
    alt: 'La CPU, con la unidad de control, la ALU y los registros, la memoria, que guarda a la vez el programa y los datos, y la entrada/salida, conectadas las tres por los buses de datos, direcciones y control.',
    pie: 'Programa y datos comparten memoria y bus: la CPU no puede traer una instrucción y un dato a la vez, y ese paso único es el cuello de botella de Von Neumann.',
  },
  'jerarquia-memoria': {
    alt: 'Pirámide de memorias: arriba los registros, después las cachés L1, L2 y L3, la RAM y, en la base, el disco. Hacia arriba son más rápidas y caras; hacia abajo, más grandes y baratas.',
    pie: 'Cuanto más cerca de la CPU, más rápida, pequeña y cara. La caché es SRAM; la memoria principal, DRAM.',
  },
  'listas-enlazadas': {
    alt: 'Tres listas de nodos A, B y C. En la simple, cada nodo apunta al siguiente; en la doble, también al anterior; en la circular, el último apunta de nuevo al primero.',
    pie: 'Cada nodo guarda el dato y el puntero al siguiente. La casilla tachada es un puntero nulo (null): ahí termina la lista.',
  },
  'pila-cola': {
    alt: 'A la izquierda, una pila con los elementos 1, 2 y 3; el 3 está en la cima y por ahí se apila (push) y se desapila (pop). A la derecha, una cola con 1, 2 y 3: entran por el final y sale primero el 1, por el frente.',
    pie: 'En la pila se entra y se sale por el mismo extremo (LIFO); en la cola, por extremos opuestos (FIFO).',
  },
  'arbol-recorridos': {
    alt: 'Árbol binario de búsqueda con raíz 50, hijos 30 y 70 y hojas 20, 40, 60 y 80. Debajo, sus recorridos: preorden 50 30 20 40 70 60 80; inorden 20 30 40 50 60 70 80; postorden 20 40 30 60 80 70 50; en anchura 50 30 70 20 40 60 80.',
    pie: 'El nombre del recorrido dice cuándo se visita la raíz: antes (pre), en medio (in) o al final (post). El inorden de un árbol de búsqueda sale ordenado.',
  },
  complejidad: {
    alt: 'Gráfica del número de operaciones según el tamaño de los datos para O(1), O(log n), O(n), O(n log n) y O(n²): las dos primeras casi planas, O(n) una recta y las dos últimas se disparan hacia arriba.',
    pie: 'Ejemplos: O(1), acceder a una posición de un array; O(log n), la búsqueda binaria; O(n), recorrer una lista; O(n log n), mergesort; O(n²), burbuja.',
  },
  'hash-colision': {
    alt: 'Las claves Ana, Luis y Eva pasan por la función hash. Ana y Eva dan la posición 1 y Luis la 3. Como Ana y Eva coinciden, Eva queda enlazada detrás de Ana en la misma posición.',
    pie: 'Una colisión es que dos claves distintas den la misma posición. Aquí se resuelve por encadenamiento: cada posición guarda una lista.',
  },
  'estados-proceso': {
    alt: 'Diagrama de estados: nuevo pasa a listo; listo pasa a ejecución cuando lo elige el planificador y vuelve a listo si se le acaba el quantum; de ejecución pasa a bloqueado al esperar una E/S, y de bloqueado vuelve a listo cuando la E/S termina; de ejecución pasa a terminado.',
    pie: 'Un proceso bloqueado nunca pasa directamente a ejecución: cuando termina la E/S vuelve a la cola de listos.',
  },
  estrella: {
    alt: 'Tabla de hechos Ventas en el centro, con las medidas importe y cantidad, unida a las dimensiones Tiempo, Producto, Territorio y Cliente. De Cliente cuelga la dimensión Fecha de alta.',
    pie: 'Los hechos guardan las medidas y las dimensiones, el contexto para analizarlas. Fecha de alta es una outrigger: cuelga de otra dimensión, no de los hechos.',
  },
  joins: {
    alt: 'Tres esquemas. INNER JOIN: dos círculos, Alumno y Matrícula, con solo su intersección marcada. LEFT JOIN: todo el círculo de la izquierda marcado. CROSS JOIN: tres filas de una tabla unidas con las dos de otra, seis uniones en total.',
    pie: 'INNER: solo las filas con pareja. LEFT: todas las de la izquierda, con NULL donde no hay pareja. CROSS: todas con todas (3 × 2 = 6 filas).',
  },
  raid: {
    alt: 'RAID 0 reparte los bloques 1 a 6 entre dos discos, alternando. RAID 1 guarda los mismos bloques 1, 2 y 3 en los dos discos. RAID 5 reparte en tres discos los bloques de datos y uno de paridad por fila, que cambia de disco en cada fila.',
    pie: 'La paridad (p) permite reconstruir el bloque de un disco perdido. En RAID 5 rota entre los discos y ocupa en total la capacidad de uno.',
  },
  'firma-digital': {
    alt: 'Al firmar, el documento pasa por la función hash y el resumen se cifra con la clave privada del firmante: eso es la firma. Documento y firma viajan juntos. Al verificar, se vuelve a calcular el hash del documento y se descifra la firma con la clave pública; si los dos resúmenes coinciden, la firma es válida.',
    pie: 'Lo que se cifra es solo el resumen, no el documento: la firma aporta autenticidad e integridad, pero no confidencialidad.',
  },
  'osi-tcpip': {
    alt: 'Las siete capas de OSI, de la física a la de aplicación, junto a las cuatro de TCP/IP: acceso a red equivale a física y enlace; internet, a red; transporte, a transporte; y aplicación, a sesión, presentación y aplicación. Al lado, ejemplos de protocolos de cada capa.',
    pie: 'A la derecha de cada capa OSI, el nombre de lo que maneja: bits, tramas, paquetes o segmentos.',
  },
};
