// Lecciones de diseño: normalización con ejercicios al azar (en la ruta de
// Bases de datos) y UML, patrones y principios de diseño para emparejar (en
// la de Programación).

import { drillGoal } from './_drillHelpers.js';

export const bdNormalizacion = {
  id: 'bd-normalizacion',
  type: 'drill',
  title: 'Practica: dependencias, claves y formas normales',
  summary: 'Cierres de atributos, claves candidatas y la forma normal de relaciones al azar, con la explicación.',
  exam: ['tai2019-P36', 'tai2019-P37', 'tai2024A-P32', 'tai2019-S1-15'],
  body: `Una tabla mal diseñada repite datos: si en cada matrícula se copia el nombre y la dirección del alumno, cambiar la dirección obliga a tocar muchas filas, y si se olvida una, la base de datos se contradice. La **normalización** es el procedimiento para repartir los datos en tablas de forma que **no haya redundancia** ni **anomalías** al insertar, borrar o modificar. La metodología oficial de la Administración, **Métrica v3**, la define con los conceptos de esta lección, y el examen copia sus definiciones.

## Dependencia funcional
Todo se apoya en las **dependencias funcionales**. Se dice que Y **depende funcionalmente** de X (se escribe X → Y) si, y solo si, **a cada valor de X le corresponde un único valor de Y**. Por ejemplo, DNI → Nombre: conocido el DNI, el nombre queda determinado. X se llama **determinante**.

Dos tipos que se preguntan:
- **Dependencia funcional completa**: Y depende de X **entero**, y no de una parte de X. Solo tiene sentido cuando X es compuesto: si la clave es (DNI, Asignatura), la Nota depende de las dos, pero el Nombre depende solo del DNI (dependencia **parcial**).
- **Dependencia transitiva**: X → Y e Y → Z, de modo que Z depende de X **a través de** Y. Por ejemplo, DNI → CodProvincia → NombreProvincia.

## Cierre, superclaves y claves candidatas
El **cierre** de un conjunto de atributos, X⁺, es todo lo que X determina. Se calcula empezando con X y aplicando cada dependencia cuyo lado izquierdo ya esté dentro, hasta que no se añada nada nuevo. Con F = { A → B, B → C }: empiezas con {A}, añades B por A → B, añades C por B → C. **{A}⁺ = {A, B, C}**.
- Una **superclave** es un conjunto de atributos cuyo cierre es **toda la relación**: determina todo lo demás.
- Una **clave candidata** es una superclave **mínima**: si le quitas cualquier atributo, deja de serlo. Puede haber varias; la que se elige para identificar las filas es la **clave primaria**.
- Un atributo es **primo** (o principal) si forma parte de **alguna** clave candidata; si no, es **no primo**.

Truco para encontrar las claves: los atributos que **nunca aparecen a la derecha** de una dependencia no los determina nadie, así que están en **todas** las claves candidatas. Empieza por ellos y calcula su cierre.

## Las formas normales
Cada forma normal exige cumplir la anterior y añade una condición:
- **1FN** (primera forma normal): todos los valores son **atómicos** (indivisibles) y no hay grupos repetitivos. En el supuesto de 2019, una tabla tenía un campo \`Telefonos\` con el valor \`916666666;917777777\`: dos números en una celda. Por eso **no estaba en ninguna forma normal**, ni siquiera en la 1FN.
- **2FN**: está en 1FN y **todo atributo no primo depende de forma completa** de cada clave candidata, no de una parte de ella. Solo puede fallar si alguna clave es **compuesta**.
- **3FN**: está en 2FN y **no hay dependencias transitivas** de atributos no primos respecto de las claves; es decir, ningún atributo no clave depende de otro atributo no clave. DNI → CodProvincia → Provincia rompe la 3FN: la solución es sacar las provincias a su propia tabla.
- **FNBC** (forma normal de Boyce-Codd): **todo determinante es superclave**. Es más estricta que la 3FN: la 3FN tolera una dependencia X → A cuando A es primo; la FNBC, no.

Más allá, la **4FN** elimina las dependencias **multivaluadas** (un atributo que determina un conjunto de valores independiente de otro) y la **5FN**, las dependencias de **reunión** (que la tabla solo pueda reconstruirse uniendo tres o más trozos). En el examen de 2019, una de las opciones falsas de la 3FN describía en realidad la 5FN.

## Desnormalizar
En el diseño físico, a veces se **desnormaliza** a propósito: se admite cierta redundancia controlada para que las consultas más frecuentes necesiten menos uniones de tablas y vayan más rápido. Se hace sabiendo lo que se pierde.

## Los ejercicios
Usan letras (R(A, B, C…) es la relación y F, el conjunto de dependencias) o tablas con nombres como las de los supuestos. Practicarás tres cosas: calcular cierres, encontrar las claves candidatas y decir en qué forma normal está una relación.`,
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
  body: `**UML** (*Unified Modeling Language*, lenguaje unificado de modelado) es el lenguaje gráfico estándar para describir sistemas de software con diagramas: igual que un arquitecto dibuja planos antes de construir, un analista dibuja diagramas UML antes de programar. Lo mantiene el **OMG** (*Object Management Group*), y su versión vigente es la **2.5** (la 2.5.1, de 2017). UML 3.0 no existe.

Dos ideas que el examen pregunta:
- UML **no es una metodología** (no dice qué pasos seguir para hacer un proyecto), sino una **notación**: una forma de dibujar.
- Modela tanto la parte **estática** del sistema (cómo está hecho) como la **dinámica** (cómo se comporta). En el examen de 2024, la afirmación incorrecta era que UML muestra «únicamente el modelado estático».

## Las dos familias de diagramas
UML tiene 14 diagramas, agrupados en dos familias:
- **De estructura** (la parte estática): **clases** (las clases con sus atributos, métodos y relaciones), **objetos** (instancias concretas en un momento dado), **componentes**, **despliegue**, **paquetes** (cómo se agrupan los elementos), estructura compuesta y perfiles.
- **De comportamiento** (la parte dinámica): **casos de uso** (qué hace el sistema para cada usuario, visto desde fuera), **actividad** (un flujo de trabajo con decisiones y tareas en paralelo, parecido a un diagrama de flujo), **máquina de estados** (los estados por los que pasa un objeto y los eventos que lo hacen cambiar) y los cuatro **de interacción**: secuencia, comunicación, tiempos y visión global de la interacción.

## Los que más caen
- **Secuencia**: muestra los **mensajes que se intercambian** los objetos o participantes, **ordenados en el tiempo**. Cada participante tiene una **línea de vida** vertical, y los mensajes son flechas horizontales de arriba abajo. Es el diagrama para representar un flujo como el del supuesto de 2024: autenticarse, firmar, guardar en la base de datos, generar el asiento registral y el justificante.
- **Comunicación** (antes llamado de colaboración): los mismos mensajes, pero **numerados** y dibujados sobre los enlaces entre objetos, destacando quién se relaciona con quién en vez del orden temporal.
- **Componentes**: cómo se **divide el sistema en componentes** (piezas de software reemplazables) y las **dependencias** entre ellos, con las interfaces que cada uno ofrece y usa.
- **Despliegue**: en qué **nodos** de hardware (servidores, dispositivos) se ejecuta cada pieza.

**Métrica v3**, la metodología de la Administración, llama **diagrama de interacción** (que incluye el de secuencia y el de colaboración) al que **describe en detalle un escenario de un caso de uso**. Un caso de uso dice qué se hace; su diagrama de interacción, cómo colaboran los objetos para hacerlo.`,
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
  body: `El **diagrama de clases** es el diagrama UML más usado: describe las clases de un sistema y cómo se relacionan. Cada clase se dibuja como una caja dividida en tres partes: el **nombre**, los **atributos** (los datos que guarda) y los **métodos** (lo que sabe hacer).

## Visibilidad
Delante de cada atributo o método va un símbolo que indica su **visibilidad**, es decir, quién puede usarlo:
- \`+\` **pública**: cualquier clase.
- \`-\` **privada**: solo la propia clase. Es la respuesta de la pregunta de 2025 extraordinario.
- \`#\` **protegida**: la clase y sus subclases.
- \`~\` **de paquete**: las clases del mismo paquete.

## Relaciones entre clases
- **Asociación**: una línea continua. Dos clases se conocen y se relacionan (un Opositor se inscribe en una Convocatoria).
- **Agregación**: una asociación con un rombo **blanco** (hueco) en el lado del «todo». Es una relación todo-parte **débil**: las partes pueden existir por su cuenta (un Departamento y sus Empleados: si desaparece el departamento, los empleados siguen existiendo).
- **Composición**: rombo **negro** (relleno). Todo-parte **fuerte**: la parte no existe sin el todo y desaparece con él (una Solicitud y sus Líneas).
- **Generalización**: línea continua con un triángulo **hueco** que apunta a la superclase. Es la **herencia**: la subclase **hereda las propiedades, el comportamiento y las relaciones** de la superclase, y además **puede añadir** los suyos propios o redefinirlos.
- **Realización**: como la anterior, pero con línea **discontinua**: una clase **implementa** una interfaz.
- **Dependencia**: flecha **discontinua** con la punta abierta: una clase **usa** a otra de forma temporal (por ejemplo, la recibe como parámetro de un método).

Agregación y composición son tipos de asociación. **Trampa del examen de 2019**: la «dispersión» **no** es un tipo de asociación de UML.

## Multiplicidad
En cada extremo de una asociación se indica la **multiplicidad**: cuántos objetos de esa clase pueden relacionarse con **uno** de la otra.
- \`1\`: exactamente uno.
- \`0..1\`: ninguno o uno.
- \`*\`, \`0..*\` o \`0..N\`: cero o más.
- \`1..*\`: al menos uno.

**Dónde se escribe**: la multiplicidad va **junto a la clase que se cuenta**. En el supuesto de 2022, cada solicitud de representación es para **un** trámite y cada trámite puede tener **cualquier número** de solicitudes: junto a Solicitud Representación va **0..N** (un trámite tiene de 0 a N solicitudes) y junto a Trámite va **1** (una solicitud tiene un trámite).

## Sobrecarga y sobrescritura
Dos conceptos de la orientación a objetos que se confunden:
- **Sobrecarga** (*overloading*): varios métodos con el **mismo nombre** y **distintos parámetros** en la misma clase. \`sumar(int, int)\` y \`sumar(double, double)\`.
- **Sobrescritura** (*overriding*): una subclase **redefine** un método heredado de su superclase con la **misma firma** (mismo nombre y mismos parámetros) para especializar su comportamiento. Es la respuesta del examen de 2025.`,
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
  body: `Un **patrón de diseño** es una solución probada a un problema que se repite una y otra vez al diseñar software, con un nombre que todo el mundo reconoce. En vez de explicar «hice una clase intermedia que traduce la interfaz de la librería vieja a la que usa mi programa», basta con decir «usé un Adapter».

Los 23 patrones clásicos los recogieron en 1994 Gamma, Helm, Johnson y Vlissides, la **«banda de los cuatro»** (*Gang of Four*, **GoF**), y se agrupan en tres familias según el problema que resuelven.

## De creación: cómo se crean los objetos
- **Singleton**: garantiza que una clase tenga **una única instancia**, con un punto de acceso global (por ejemplo, la configuración de la aplicación).
- **Factory Method** (método fábrica): define un método para crear un objeto de **un** tipo, pero deja que las **subclases** decidan qué clase concreta se crea.
- **Abstract Factory** (fábrica abstracta): crea **familias** de objetos relacionados (botones, menús y ventanas de un mismo estilo) sin nombrar sus clases concretas. La diferencia con el anterior es la pregunta de 2025 extraordinario: Factory Method crea objetos de un tipo; Abstract Factory, objetos de una misma **familia**.
- **Builder** (constructor): construye un objeto complejo **paso a paso**. En el supuesto de 2025 extraordinario, un método \`crearExpediente()\` que llama a \`crearCarpetas()\`, \`crearDocumentos()\` y \`crearIndice()\` es un Builder.
- **Prototype**: crea objetos copiando uno existente.

## Estructurales: cómo se combinan clases y objetos
- **Adapter** (adaptador): convierte la interfaz de una clase **que ya existe** en la que espera el cliente, para poder reutilizarla sin modificarla. Es la respuesta del supuesto de 2022: reutilizar una **librería compilada heredada** de Cl@ve PIN.
- **Decorator** (decorador): mantiene la misma interfaz y **añade responsabilidades** a un objeto **dinámicamente**, en tiempo de ejecución, sin tocar su clase ni afectar a otros objetos. Como envolver un regalo en varias capas.
- **Composite** (compuesto): permite tratar igual a un objeto suelto y a una **estructura en árbol** de objetos (una carpeta y un fichero se manejan igual, aunque la carpeta contenga otros). **Trampa del examen de 2024**: «añadir responsabilidades de forma dinámica» es Decorator, no Composite.
- **Facade** (fachada): ofrece una interfaz **única y simplificada** a un subsistema complejo.
- **Proxy** (apoderado): pone un **sustituto** que controla el acceso al objeto real (para comprobar permisos o cargarlo solo cuando haga falta).
- Bridge y Flyweight completan la familia.

## De comportamiento: cómo se reparten las tareas y se comunican
- **Observer** (observador): cuando cambia el estado de un objeto (el sujeto), **avisa automáticamente** a todos los que se han suscrito, sin que el sujeto necesite conocerlos (**acoplamiento débil**). Respuesta del examen de 2025.
- **Strategy** (estrategia): encapsula varios algoritmos intercambiables y permite elegir uno en tiempo de ejecución.
- **Template Method** (método plantilla): fija el esqueleto de un algoritmo y deja que las subclases rellenen algunos pasos.
- **Command** (orden): convierte una petición en un objeto, para poder encolarla, registrarla o deshacerla.
- **Iterator** (iterador): recorre una colección sin exponer cómo está hecha por dentro.
- Chain of Responsibility, Interpreter, Mediator, Memento, State y Visitor completan la familia.

En el examen de 2019 había que reconocer la definición de **Decorator** («agregar una nueva funcionalidad a un objeto dinámicamente») entre las de Facade, Proxy e Iterator. Con las definiciones de arriba, cada una se distingue por su verbo: añadir (Decorator), simplificar (Facade), controlar el acceso (Proxy), recorrer (Iterator).`,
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
  body: `Un programa grande se divide en **módulos** (clases, componentes) y lo que distingue un buen diseño de uno malo es cómo se reparten las tareas entre ellos. Dos medidas lo resumen:
- **Acoplamiento**: cuánto depende un módulo de otros. Se busca **bajo** acoplamiento, para que cambiar uno no obligue a cambiar los demás.
- **Cohesión**: cuánto tienen que ver entre sí las tareas de un mismo módulo. Se busca **alta** cohesión: cada módulo hace una sola cosa, y la hace entera.

## SOLID
Son cinco principios de diseño orientado a objetos popularizados por Robert C. Martin. Cada letra es uno:
- **S**, responsabilidad única (*Single Responsibility*): una clase debe tener **un solo motivo para cambiar**. Si una clase calcula nóminas y además las imprime, tiene dos.
- **O**, abierto/cerrado (*Open/Closed*): una clase debe estar **abierta a la extensión** (poder añadirle comportamiento) y **cerrada a la modificación** (sin tocar su código ya probado), por ejemplo mediante herencia o interfaces.
- **L**, sustitución de Liskov: una subclase tiene que poder usarse **en cualquier sitio donde se espera su superclase** sin que nada falle.
- **I**, segregación de interfaces: mejor **varias interfaces pequeñas** y específicas que una enorme que obligue a implementar métodos que no se usan.
- **D**, inversión de dependencias (*Dependency Inversion Principle*, DIP): los módulos de **alto nivel** (la lógica del negocio) no deben depender de los de **bajo nivel** (el acceso a la base de datos); **los dos deben depender de abstracciones** (interfaces). Es la respuesta del examen de 2025 extraordinario.

## GRASP
**GRASP** (*General Responsibility Assignment Software Patterns*, de Craig Larman) son patrones generales para **asignar responsabilidades** a las clases en el diseño orientado a objetos: a quién le toca hacer cada cosa. Los nueve son: **Experto en información** (lo hace quien tiene los datos), **Creador** (crea un objeto quien lo contiene o lo usa de cerca), **Controlador** (una clase recibe los eventos del sistema y los reparte), **Bajo acoplamiento**, **Alta cohesión**, Polimorfismo, Fabricación pura, Indirección y Variaciones protegidas. Fue la respuesta del examen de 2022.

## Tipos de acoplamiento
Ordenados de **mejor** (más débil) a **peor** (más fuerte):
1. **De datos**: los módulos solo se pasan, como parámetros, los datos simples que necesitan. Es el más deseable.
2. **De marca** (o estampado): se pasa una estructura de datos entera, aunque solo se use una parte.
3. **De control**: un módulo le pasa a otro un indicador (*flag*) que decide qué hace el otro por dentro.
4. **Externo**: los módulos dependen de un formato o dispositivo externo común.
5. **Común**: varios módulos comparten una **estructura global de datos**. Si uno la cambia, afecta a todos. Respuesta del examen de 2025 extraordinario.
6. **De contenido**: un módulo modifica o usa directamente el interior de otro. Es el peor.

## Tipos de cohesión
Ordenados de **mejor** a **peor**:
1. **Funcional**: todo el módulo contribuye a **una única tarea** bien definida. Es la mejor.
2. **Secuencial**: la salida de una parte es la entrada de la siguiente.
3. **Comunicacional**: las partes trabajan sobre los mismos datos.
4. **Procedimental**: las partes siguen un orden de ejecución, pero hacen cosas distintas.
5. **Temporal**: las partes se agrupan porque se ejecutan en el mismo momento (todo lo que se hace al arrancar).
6. **Lógica**: se agrupan cosas parecidas, y un parámetro elige cuál hacer.
7. **Casual** o coincidental: las partes no tienen nada que ver entre sí. Es la peor.`,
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
