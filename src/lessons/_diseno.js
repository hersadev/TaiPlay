// Lecciones de diseño: normalización con ejercicios al azar (en la ruta de
// Bases de datos) y UML, patrones y principios de diseño para emparejar (en
// la de Programación).

import { drillGoal } from './_iosHelpers.js';

export const bdNormalizacion = {
  id: 'bd-normalizacion',
  type: 'drill',
  title: 'Practica: dependencias, claves y formas normales',
  summary: 'Cierres de atributos, claves candidatas y la forma normal de relaciones al azar, con la explicación.',
  exam: ['tai2019-P36', 'tai2019-P37', 'tai2024A-P32', 'tai2019-S1-15'],
  body: `La **normalización** reparte los datos en tablas para que no haya redundancia ni anomalías al insertar, borrar o modificar. Se apoya en las **dependencias funcionales**.

**Dependencia funcional** X → Y: a cada valor de X le corresponde **un único** valor de Y (DNI → Nombre: con el DNI se sabe el nombre). X es el **determinante**.

**Cierre** de un conjunto de atributos, X⁺: todo lo que X determina. Se empieza con X y se aplica cada dependencia cuyo lado izquierdo ya esté dentro, hasta que no se añada nada. Con F = { A → B, B → C }: {A}⁺ = {A, B, C}.

**Superclave**: un conjunto cuyo cierre es toda la relación. **Clave candidata**: una superclave **mínima** (si le quitas un atributo, deja de serlo). Puede haber varias; la que se elige es la **primaria**. Un atributo es **primo** si forma parte de alguna clave candidata. Truco: los atributos que nunca aparecen a la derecha de una dependencia están en **todas** las claves.

Las **formas normales**, cada una exige la anterior:
- **1FN**: valores **atómicos**, sin grupos repetitivos (un campo «Teléfonos» con dos números no vale).
- **2FN**: además, todo atributo no primo depende de la clave **completa**, no de una parte (**dependencia funcional completa**). Solo puede fallar si alguna clave es compuesta.
- **3FN**: además, **sin dependencias transitivas**: ningún atributo no primo depende de otro no clave (DNI → CodProvincia → Provincia rompe la 3FN).
- **FNBC** (Boyce-Codd): todo **determinante** es superclave. Es más estricta que la 3FN: la 3FN tolera X → A si A es primo; la FNBC, no.

Más allá, la 4FN quita las dependencias multivaluadas y la 5FN, las de reunión. En el diseño físico a veces se **desnormaliza** a propósito (redundancia controlada) para reducir accesos.

Los ejercicios usan letras (R(A, B, C…) y F, el conjunto de dependencias) o tablas con nombres como las de los supuestos.`,
  objectives: [drillGoal('cierre', 3, 'Calcula 3 cierres'), drillGoal('claves', 3, 'Encuentra las claves candidatas de 3 relaciones'), drillGoal('forma-normal', 5, 'Acierta la forma normal de 5 relaciones')],
  hints: [
    'Cierre: apunta X y repasa las dependencias una y otra vez; cada vez que el lado izquierdo esté dentro, añade el derecho.',
    'Claves: empieza por los atributos que nunca están a la derecha y calcula su cierre; si no llega a todo, añade de uno en uno.',
    'Forma normal: primero las claves; luego busca dependencias de una parte de la clave (2FN), entre no claves (3FN) y determinantes que no son clave (FNBC).',
  ],
};

export const pgUmlDiagramas = {
  id: 'pg-uml-diagramas',
  type: 'match',
  title: 'UML: los diagramas',
  summary: 'Los catorce diagramas de UML 2.5 en dos familias: estructura y comportamiento. Empareja cada uno con lo que cuenta.',
  exam: ['tai2022-S1-7', 'tai2022-S1-8', 'tai2024A-P41', 'tai2024A-S1-7', 'tai2025X-PR5', 'tai2022-P46'],
  body: `**UML** (*Unified Modeling Language*) es el lenguaje estándar para dibujar sistemas de software, del OMG. La versión vigente es la **2.5** (2.5.1, de 2017). No es una metodología, sino una notación, y modela tanto lo **estático** como lo **dinámico**.

Sus 14 diagramas se agrupan en dos familias:
- **De estructura** (cómo está hecho): clases, objetos, componentes, despliegue, paquetes, estructura compuesta y perfiles.
- **De comportamiento** (qué hace): casos de uso, actividad, máquina de estados y los cuatro **de interacción**: secuencia, comunicación, tiempos y visión global de la interacción.

Los que más caen: el **de secuencia** muestra los mensajes entre objetos **ordenados en el tiempo** (líneas de vida verticales), y es el que describe en detalle un escenario de un caso de uso. El **de componentes** muestra cómo se divide el sistema en piezas y sus interfaces, y el **de despliegue**, en qué máquinas (nodos) se ejecuta cada pieza.`,
  leftTitle: 'Diagrama',
  rightTitle: 'Qué muestra',
  pairs: [
    { left: 'Clases', right: 'Las clases con sus atributos y métodos, y las relaciones entre ellas' },
    { left: 'Objetos', right: 'Instancias concretas y sus enlaces en un momento dado' },
    { left: 'Componentes', right: 'Cómo se divide el software en piezas y qué interfaces ofrecen y usan' },
    { left: 'Despliegue', right: 'En qué nodos de hardware (servidores, dispositivos) se ejecuta cada artefacto' },
    { left: 'Paquetes', right: 'Cómo se agrupan los elementos del modelo y las dependencias entre grupos' },
    { left: 'Casos de uso', right: 'Qué hace el sistema para cada actor, visto desde fuera' },
    { left: 'Secuencia', right: 'Los mensajes entre objetos ordenados en el tiempo, con líneas de vida' },
    { left: 'Comunicación', right: 'Los mensajes entre objetos numerados, destacando quién se enlaza con quién' },
    { left: 'Actividad', right: 'Un flujo de trabajo con acciones, decisiones y tareas en paralelo' },
    { left: 'Máquina de estados', right: 'Los estados por los que pasa un objeto y los eventos que lo hacen cambiar' },
  ],
};

export const pgUmlRelaciones = {
  id: 'pg-uml-relaciones',
  type: 'match',
  title: 'UML: relaciones, visibilidad y multiplicidad',
  summary: 'Asociación, agregación, composición, generalización, realización y dependencia; y los símbolos + - # ~.',
  exam: ['tai2019-P45', 'tai2024A-P40', 'tai2025X-P42', 'tai2022-S1-1', 'tai2025A-P46'],
  body: `En un **diagrama de clases**, cada clase es una caja con tres partes: nombre, atributos y métodos. Delante de cada miembro, su **visibilidad**: \`+\` pública, \`-\` **privada**, \`#\` protegida y \`~\` de paquete.

**Relaciones** entre clases:
- **Asociación**: una línea continua. Dos clases se conocen (un Opositor se inscribe en una Convocatoria). En cada extremo, la **multiplicidad**: \`1\`, \`0..1\`, \`*\` o \`0..*\` (cero o más), \`1..*\` (al menos uno).
- **Agregación**: rombo **blanco** en el lado del todo. Relación todo-parte **débil**: las partes pueden existir solas (un Departamento y sus Empleados).
- **Composición**: rombo **negro**. Todo-parte **fuerte**: la parte no existe sin el todo y muere con él (una Solicitud y sus Líneas).
- **Generalización**: flecha con triángulo **hueco** hacia la superclase. Es la **herencia**: la subclase hereda propiedades, comportamiento y relaciones, y puede añadir o redefinir.
- **Realización**: como la anterior pero con línea **discontinua**: una clase **implementa** una interfaz.
- **Dependencia**: flecha **discontinua** con punta abierta: una clase **usa** a otra de forma temporal (como parámetro, por ejemplo).

Y dos conceptos de la orientación a objetos que se confunden: **sobrecarga** (*overloading*), varios métodos con el mismo nombre y **distintos parámetros** en la misma clase, y **sobrescritura** (*overriding*), una subclase **redefine** un método heredado con la **misma** firma.`,
  leftTitle: 'Concepto',
  rightTitle: 'Qué es',
  pairs: [
    { left: 'Asociación', right: 'Línea continua: dos clases se conocen y se relacionan' },
    { left: 'Agregación', right: 'Rombo blanco: todo-parte en el que las partes pueden existir solas' },
    { left: 'Composición', right: 'Rombo negro: la parte no existe sin el todo' },
    { left: 'Generalización', right: 'Triángulo hueco y línea continua: herencia de la superclase' },
    { left: 'Realización', right: 'Triángulo hueco y línea discontinua: implementa una interfaz' },
    { left: 'Dependencia', right: 'Flecha discontinua abierta: usa a otra clase de forma temporal' },
    { left: '- (menos)', right: 'Visibilidad privada' },
    { left: '# (almohadilla)', right: 'Visibilidad protegida: la clase y sus subclases' },
    { left: '0..*', right: 'Multiplicidad de cero o más' },
    { left: 'Sobrescritura', right: 'La subclase redefine un método heredado con la misma firma' },
    { left: 'Sobrecarga', right: 'Métodos con el mismo nombre y distintos parámetros' },
  ],
};

export const pgPatrones = {
  id: 'pg-patrones',
  type: 'match',
  title: 'Patrones de diseño GoF',
  summary: 'Los patrones de creación, estructura y comportamiento del «Gang of Four» que caen en el examen.',
  exam: ['tai2019-P44', 'tai2022-S1-6', 'tai2024A-P42', 'tai2025A-P45', 'tai2025X-P44', 'tai2025X-S1-15'],
  body: `Un **patrón de diseño** es una solución probada a un problema que se repite al diseñar software. Los 23 clásicos los recogieron en 1994 Gamma, Helm, Johnson y Vlissides, la **«banda de los cuatro»** (*Gang of Four*, GoF), en tres familias:

- **De creación** (cómo se crean los objetos): Singleton, Factory Method, Abstract Factory, Builder y Prototype.
- **Estructurales** (cómo se combinan clases y objetos): Adapter, Bridge, Composite, Decorator, Facade, Flyweight y Proxy.
- **De comportamiento** (cómo se reparten las responsabilidades y se comunican): Chain of Responsibility, Command, Interpreter, Iterator, Mediator, Memento, Observer, State, Strategy, Template Method y Visitor.

Parejas que se confunden:
- **Factory Method** crea objetos de **un** tipo dejando que las subclases decidan la clase concreta; **Abstract Factory** crea **familias** de objetos relacionados.
- **Adapter** cambia la interfaz de algo que ya existe para que encaje (una librería heredada); **Decorator** mantiene la interfaz y **añade** responsabilidades en tiempo de ejecución; **Facade** ofrece una interfaz **simplificada** a un subsistema; **Proxy** pone un intermediario que controla el acceso.
- **Composite** trata igual a un objeto y a un **árbol** de objetos (una carpeta y un fichero).
- **Builder** construye un objeto complejo **paso a paso** (crearCarpetas(), crearDocumentos(), …).`,
  leftTitle: 'Patrón',
  rightTitle: 'Qué resuelve',
  pairs: [
    { left: 'Singleton', right: 'Garantiza una única instancia de una clase con un punto de acceso global' },
    { left: 'Factory Method', right: 'Define cómo crear un objeto, pero deja a las subclases elegir la clase concreta' },
    { left: 'Abstract Factory', right: 'Crea familias de objetos relacionados sin nombrar sus clases concretas' },
    { left: 'Builder', right: 'Construye un objeto complejo paso a paso' },
    { left: 'Adapter', right: 'Convierte la interfaz de una clase existente en la que espera el cliente' },
    { left: 'Decorator', right: 'Añade responsabilidades a un objeto en tiempo de ejecución sin cambiar su clase' },
    { left: 'Composite', right: 'Trata igual un objeto suelto y una estructura en árbol de objetos' },
    { left: 'Facade', right: 'Ofrece una interfaz única y simplificada a un subsistema complejo' },
    { left: 'Proxy', right: 'Pone un sustituto que controla el acceso al objeto real' },
    { left: 'Observer', right: 'Avisa automáticamente a varios objetos cuando cambia el estado de otro' },
    { left: 'Strategy', right: 'Encapsula algoritmos intercambiables y permite elegir uno en tiempo de ejecución' },
    { left: 'Template Method', right: 'Fija el esqueleto de un algoritmo y deja que las subclases rellenen pasos' },
    { left: 'Command', right: 'Convierte una petición en un objeto (para encolarla, registrarla o deshacerla)' },
    { left: 'Iterator', right: 'Recorre una colección sin exponer cómo está hecha por dentro' },
  ],
};

export const pgPrincipios = {
  id: 'pg-principios',
  type: 'match',
  title: 'Principios de diseño: SOLID, GRASP, acoplamiento y cohesión',
  summary: 'Los cinco principios SOLID, GRASP y los tipos de acoplamiento y cohesión del diseño modular.',
  exam: ['tai2025X-P43', 'tai2022-P44', 'tai2025X-P41'],
  body: `Un buen diseño tiene **bajo acoplamiento** (los módulos dependen poco unos de otros) y **alta cohesión** (cada módulo hace una sola cosa bien).

**SOLID**, los cinco principios de Robert C. Martin:
- **S**: responsabilidad única (*Single Responsibility*). Una clase, un motivo para cambiar.
- **O**: abierto/cerrado (*Open/Closed*). Abierto a la extensión, cerrado a la modificación.
- **L**: sustitución de Liskov. Una subclase tiene que poder usarse donde se espera la superclase.
- **I**: segregación de interfaces. Mejor varias interfaces pequeñas que una enorme.
- **D**: inversión de dependencias. Los módulos de alto nivel no dependen de los de bajo nivel: los dos dependen de **abstracciones**.

**GRASP** (Craig Larman): patrones generales para **asignar responsabilidades** en el diseño orientado a objetos: Experto en información, Creador, Controlador, Bajo acoplamiento, Alta cohesión, Polimorfismo, Fabricación pura, Indirección y Variaciones protegidas.

**Acoplamiento**, de mejor a peor: de **datos** (se pasan solo los datos necesarios), de **marca** o estampado (se pasa una estructura entera), de **control** (se pasa un indicador que dirige la lógica del otro), **externo**, **común** (varios módulos comparten datos **globales**) y de **contenido** (un módulo toca las tripas de otro).

**Cohesión**, de mejor a peor: **funcional** (todo contribuye a una única función), secuencial, comunicacional, procedimental, temporal, lógica y **casual** o coincidental (cosas que no tienen nada que ver).`,
  leftTitle: 'Principio',
  rightTitle: 'Qué dice',
  pairs: [
    { left: 'Responsabilidad única (S)', right: 'Una clase debe tener un solo motivo para cambiar' },
    { left: 'Abierto/cerrado (O)', right: 'Abierto a la extensión y cerrado a la modificación' },
    { left: 'Sustitución de Liskov (L)', right: 'Una subclase debe poder usarse donde se espera su superclase' },
    { left: 'Segregación de interfaces (I)', right: 'Mejor muchas interfaces pequeñas que una general' },
    { left: 'Inversión de dependencias (D)', right: 'Alto y bajo nivel dependen de abstracciones, no uno del otro' },
    { left: 'GRASP', right: 'Patrones para asignar responsabilidades a las clases (Experto, Creador, Controlador…)' },
    { left: 'Acoplamiento de datos', right: 'Los módulos solo se pasan los datos que necesitan: el más deseable' },
    { left: 'Acoplamiento común', right: 'Varios módulos comparten una estructura global de datos' },
    { left: 'Acoplamiento de contenido', right: 'Un módulo modifica o usa el interior de otro: el peor' },
    { left: 'Cohesión funcional', right: 'Todo el módulo contribuye a una única tarea: la mejor' },
  ],
};
