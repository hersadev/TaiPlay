// Bloque III · Desarrollo de sistemas. Fichas de repaso propias (ver bloque1.js).

export const bloque3 = [
  {
    id: 'B3T01',
    short: 'Modelado de datos y normalización',
    title:
      'Modelado de datos, metodologías y reglas. Entidades, atributos y relaciones. Diseño de bases de datos. Diseño lógico y físico. El modelo lógico relacional. Normalización.',
    lessons: ['bd-modelo', 'bd-normalizacion', 'sql-crear'],
    body: `## Fases del diseño
Diseñar una base de datos es pasar de la realidad que se quiere representar a unas tablas concretas en un SGBD. Se hace en tres fases, de lo más abstracto a lo más concreto:
1. **Diseño conceptual**: se representa la realidad con el modelo **Entidad/Relación** (propuesto por **Chen** en 1976), un diagrama que muestra qué «cosas» hay y cómo se relacionan. Es **independiente del SGBD**: no dice nada de tablas ni de Oracle o MySQL.
2. **Diseño lógico**: se traduce ese diagrama al modelo **relacional** (tablas, columnas, claves primarias y foráneas) y se **normaliza** para eliminar redundancias.
3. **Diseño físico**: se decide cómo se almacenan las tablas en un **SGBD concreto**: **índices**, **particiones** (dividir una tabla grande en trozos), espacio en disco. En esta fase, para reducir los accesos a disco, a veces se **desnormaliza** a propósito, introduciendo una **redundancia controlada** (repetir un dato para no tener que unir tablas en cada consulta).

## Modelo E/R
**Elementos y su símbolo** en el diagrama:
- **Entidad** (rectángulo): un objeto o concepto del que se quiere guardar información (Alumno, Asignatura).
- **Relación** (rombo): una asociación entre entidades (un alumno *se matricula en* una asignatura).
- **Atributo** (elipse): una propiedad de una entidad o relación (el nombre del alumno).

**Tipos de atributo**:
- **Identificador** o clave (**subrayado**): distingue cada ocurrencia de la entidad (el DNI).
- **Compuesto**: se divide en otros (la dirección, en calle, número y código postal).
- **Multivaluado** (**doble elipse**): puede tener varios valores a la vez (los teléfonos de una persona).
- **Derivado** (elipse **discontinua**): se calcula a partir de otros (la edad, a partir de la fecha de nacimiento).

**Cardinalidad**: indica con cuántas ocurrencias de la otra entidad puede relacionarse cada una, como un par (mínimo, máximo). Por ejemplo, (0,1) significa «ninguna o una» y (1,N), «al menos una y cualquier número». El **tipo de correspondencia** se obtiene tomando el **máximo de cada lado**:
- **1:1**: un ciudadano tiene un DNI y un DNI es de un ciudadano.
- **1:N**: un departamento tiene muchos empleados, y cada empleado está en un departamento.
- **N:M**: un alumno cursa muchas asignaturas y una asignatura tiene muchos alumnos.

**Entidad débil**: es la que **depende de otra** (la entidad fuerte) **para existir** o **para identificarse**. Por ejemplo, las líneas de una factura no tienen sentido sin la factura, y se identifican por el número de factura más el número de línea.

**E/R extendido** (el que usa Métrica v3) añade otras construcciones:
- **Generalización/especialización** (relación *es-un*): una entidad general (Persona) se divide en subtipos (Alumno, Profesor) que heredan sus atributos. Se caracteriza por la **exclusividad** (si una ocurrencia puede pertenecer a un solo subtipo o a varios) y la **totalidad** (si toda ocurrencia del supertipo tiene que pertenecer a algún subtipo o puede no pertenecer a ninguno).
- **Agregación**: tratar una relación junto con sus entidades como si fuera una entidad de nivel superior, para poder relacionarla a su vez con otras.
- **Asociación**: dos entidades de dominios independientes que se relacionan de forma coyuntural.

## Del E/R a tablas
Al pasar al modelo relacional, cada entidad se convierte en una tabla, y las relaciones se resuelven según su tipo:
- **1:N**: la clave primaria del lado «1» pasa como **clave foránea** a la tabla del lado «N». Por ejemplo, la tabla Empleado lleva una columna \`id_departamento\`.
- **N:M**: se crea una **tabla intermedia** cuya clave está formada por las claves de las dos entidades (la tabla Matrícula, con \`id_alumno\` e \`id_asignatura\`). Los atributos de la relación, como la nota, van en esa tabla.
- **1:1**: la clave foránea puede ir a **cualquiera de los dos lados**; normalmente se pone en la tabla de la entidad cuya participación es **obligatoria** (la que siempre tiene pareja), para que esa columna nunca quede vacía. Si un departamento tiene siempre un director y no todo empleado dirige uno, la clave del director va en Departamento.

## Normalización
La **normalización** es el proceso de organizar las tablas para **eliminar la redundancia** (datos repetidos) y las **anomalías** que provoca: si el nombre de un departamento se repite en cada empleado, cambiarlo obliga a cambiarlo en muchas filas, y es fácil que queden incoherentes.

Se basa en las **dependencias funcionales**: B **depende funcionalmente** de A cuando cada valor de A determina un único valor de B (el DNI determina el nombre). Las formas normales son niveles sucesivos:
- **1FN**: todos los valores son **atómicos** (indivisibles) y no hay **grupos repetitivos**. Una columna «teléfonos» con «600111222, 911222333» incumple la 1FN.
- **2FN**: estar en 1FN y que todo atributo no clave tenga **dependencia funcional completa** de la clave, es decir, que dependa de **toda la clave y no de una parte**. Solo puede fallar cuando la clave es compuesta: en una tabla con clave (alumno, asignatura), una columna «nombre del alumno» depende solo de una parte de la clave, el alumno, e incumple la 2FN.
- **3FN**: estar en 2FN y que no haya **dependencias transitivas**, es decir, un atributo no clave que dependa de otro no clave. En una tabla Empleado con «departamento» y «nombre del departamento», el nombre depende del departamento, no del empleado: hay que llevarlo a otra tabla.
- **FNBC** (forma normal de Boyce-Codd): una versión más estricta de la 3FN: **todo determinante es clave candidata** (todo lo que determina a otro atributo debe poder ser clave).
- La **4FN** elimina las **dependencias multivaluadas** (dos hechos independientes mezclados en una tabla) y la **5FN**, las **dependencias de reunión** (información que solo se puede reconstruir uniendo tres o más tablas).

Cada forma normal **incluye las anteriores**: lo que está en 3FN también está en 2FN y en 1FN.

## Modelado dimensional (Kimball)
Es el diseño propio de los almacenes de datos para análisis (ver OLAP en el tema 6 del bloque II), propuesto por **Kimball**. No busca evitar la redundancia, sino que las consultas sean sencillas y rápidas:
- Una **tabla de hechos** central guarda las **medidas** (importes, cantidades) y está rodeada de **tablas de dimensiones** (tiempo, territorio, producto). El dibujo forma una **estrella**. Si las dimensiones se normalizan en varias tablas, se obtiene un **copo de nieve**.
- Una dimensión **outrigger** es la que cuelga de **otra dimensión**, no directamente de la tabla de hechos (por ejemplo, una dimensión «fecha de alta» enlazada desde la dimensión Cliente).`,
    quiz: [
      {
        q: 'En E/R, la elipse discontinua representa un atributo…',
        options: ['clave', 'multivaluado', 'derivado', 'compuesto'],
        answer: 2,
        why: 'Discontinua = derivado (como la edad, que sale de la fecha de nacimiento).',
      },
      {
        q: 'Una relación N:M se transforma en el modelo relacional…',
        options: ['con una clave foránea en cualquiera de las dos tablas', 'en una tabla intermedia', 'fusionando las tablas', 'no se puede representar'],
        answer: 1,
        why: 'La tabla intermedia lleva las claves de ambas entidades.',
      },
      {
        q: 'La 3FN elimina las dependencias…',
        options: ['parciales', 'transitivas', 'multivaluadas', 'de reunión'],
        answer: 1,
        why: 'La 2FN quita las parciales y la 3FN las transitivas.',
      },
    ],
  },
  {
    id: 'B3T02',
    short: 'Lenguajes de programación',
    title:
      'Lenguajes de programación. Representación de tipos de datos. Operadores. Instrucciones condicionales. Bucles y recursividad. Procedimientos, funciones y parámetros. Vectores y registros. Estructura de un programa.',
    lessons: ['f-programar', 'pg-js-tipos', 'pg-js-control', 'pg-js-funciones', 'pg-java', 'pg-csharp'],
    body: `## Clasificaciones de los lenguajes
**Según cómo se ejecutan**:
- **Compilados** (C, C++, Go): un **compilador** traduce todo el programa a código máquina **antes** de ejecutarlo. El resultado es rápido, pero hay que compilar para cada plataforma.
- **Interpretados** (Python, JavaScript): un **intérprete** lee el código y lo ejecuta sobre la marcha, instrucción a instrucción.
- **Java** y **C#** están a medio camino: compilan a un **código intermedio** (el **bytecode** de Java o el **IL** de .NET) que no es de ninguna máquina real. Lo ejecuta una **máquina virtual** (la JVM o el CLR), que usa un compilador **JIT** (*Just In Time*) para traducirlo a código máquina en el momento de ejecutarlo. Así el mismo programa funciona en cualquier sistema que tenga la máquina virtual.

**Paradigmas** (formas de plantear la programación):
- **Imperativo**: el programa es una secuencia de órdenes que van cambiando el estado (las variables). La programación **estructurada** lo ordena con solo tres estructuras: secuencia, selección (if) e iteración (bucles), sin saltos arbitrarios (\`goto\`).
- **Orientado a objetos**: el programa se organiza en objetos que combinan datos y comportamiento (Java, C#).
- **Funcional**: se basa en funciones matemáticas, sin efectos secundarios ni variables que cambien (Haskell, Lisp; JavaScript y Python también lo admiten).
- **Lógico**: se describen **hechos y reglas**, y el sistema deduce las respuestas (**Prolog**).
- **Declarativo**: se dice **qué** se quiere obtener, no **cómo** (**SQL**: pides las filas que cumplen algo y el SGBD decide cómo buscarlas).

**Tipado**:
- **Estático** (Java, C#): el tipo de cada variable **se conoce al compilar**, y el compilador detecta los errores de tipo antes de ejecutar.
- **Dinámico** (Python, JavaScript): el tipo se comprueba **durante la ejecución**, y una misma variable puede contener valores de tipos distintos.
- **Fuerte**: no se mezclan tipos incompatibles sin una conversión explícita (en Python, \`"1" + 1\` da error).
- **Débil**: el lenguaje convierte tipos automáticamente (en JavaScript, \`"1" + 1\` da \`"11"\`).

## Tipos y operadores
**Tipos de datos**:
- **Primitivos**: entero, real (con decimales), carácter y booleano (verdadero o falso).
- **Compuestos**: los **vectores** o arrays (varios elementos **del mismo tipo**, accesibles por posición) y los **registros** o structs (varios campos **de tipos distintos**, como el nombre y la edad de una persona).

**Detalles de Java y C# que se han preguntado**:
- En Java, \`int\` es un tipo **primitivo**: es un valor simple, no un objeto, y **no tiene métodos**. Por eso \`idAlumno.equals(id)\` **no compila** si \`idAlumno\` es \`int\` (hay que compararlo con \`==\`). Su **clase envoltorio** es \`Integer\`, que sí es un objeto.
- En C#, \`int?\` es un entero **anulable**: puede valer un número o \`null\`.
- Para guardar **fecha y hora a la vez**, Java tiene \`LocalDateTime\` (\`LocalDate\` es solo la fecha).

**Operadores**:
- **Aritméticos**: \`+\`, \`-\`, \`*\`, \`/\` y \`%\`, que es el **módulo**, el **resto** de la división entera (\`7 % 3\` vale 1).
- **Relacionales** (comparan: \`==\`, \`!=\`, \`<\`, \`>\`…) y **lógicos** (AND, OR, NOT).
- Hay que vigilar la **precedencia**, el orden en que se evalúan: la multiplicación va antes que la suma (\`2 + 3 * 4\` es 14) y AND antes que OR. Ante la duda, paréntesis.
- El **operador ternario** es un if en una sola expresión: \`cond ? a : b\` vale \`a\` si la condición es cierta y \`b\` si no.

## Control de flujo
- **Condicionales**: \`if/else\` (elige entre caminos según una condición) y \`switch\` (elige entre muchos casos según el valor de una variable).
- **Bucles**:
  - \`while\`: comprueba la condición **antes** de cada vuelta, así que puede no ejecutarse ninguna vez.
  - \`do-while\`: la comprueba **después**, así que se ejecuta **al menos una vez**.
  - \`for\`: el habitual cuando se sabe cuántas vueltas hay que dar.
- **Recursividad**: una función que **se llama a sí misma** para resolver un problema a partir de versiones más pequeñas del mismo (el factorial de 5 es 5 por el factorial de 4). Necesita un **caso base** que la detenga (el factorial de 0 es 1); si no lo tiene, se llama indefinidamente hasta **desbordar la pila** de llamadas (*stack overflow*).

## Subprogramas y parámetros
Un subprograma es un bloque de código con nombre que se puede llamar desde otras partes del programa.
- Un **procedimiento** realiza una tarea y **no devuelve valor**.
- Una **función** **devuelve un valor**, y por eso puede usarse **dentro de una expresión** (\`total = precio * iva(producto)\`).

**Paso de parámetros**:
- **Por valor**: el subprograma recibe una **copia** del dato; si lo modifica, el original no cambia.
- **Por referencia**: recibe el **original** (su dirección en memoria); los cambios afectan a la variable de quien llama, así que el parámetro sirve de **entrada y salida**.

## Asincronía e importaciones
Una operación **asíncrona** es la que tarda (leer un fichero, llamar a una API) y no bloquea el programa mientras tanto: el programa sigue con otras cosas y recoge el resultado cuando llega.
- **C#**: un método asíncrono se declara \`async\` y devuelve \`Task\` (si no devuelve nada) o \`Task<T>\` (si devuelve un valor de tipo T). Dentro, \`await\` espera el resultado sin bloquear el hilo.
- **JavaScript**: una **Promesa** representa un valor que llegará en el futuro. Se puede usar con \`.then()\` o con \`async/await\`. Ejemplo típico: \`fetch(url).then(r => r.json())\` pide una URL y, cuando llega la respuesta, la convierte de JSON.
- **Python**: \`import tensorflow as tf\` es la forma de **importar una librería con un alias**, para escribir \`tf.algo\` en lugar del nombre completo.`,
    quiz: [
      {
        q: '¿Qué bucle se ejecuta siempre al menos una vez?',
        options: ['while', 'for', 'do-while', 'foreach'],
        answer: 2,
        why: 'do-while comprueba la condición al final.',
      },
      {
        q: 'Con a = 7, ¿cuánto vale a % 3?',
        options: ['2', '1', '2,33', '0'],
        answer: 1,
        why: '7 = 3·2 + 1, así que el resto es 1.',
      },
      {
        q: 'En C#, ¿cómo se declara un entero que admita null?',
        options: ['int|null', 'int?', 'Nullable int', 'int??'],
        answer: 1,
        why: 'int? es Nullable<int>.',
      },
    ],
  },
  {
    id: 'B3T03',
    short: 'SQL, procedimientos y disparadores',
    title: 'Lenguajes de interrogación de bases de datos. Estándar ANSI SQL. Procedimientos almacenados. Eventos y disparadores.',
    lessons: ['sql-select', 'sql-filtros', 'sql-modificar', 'sql-crear', 'sql-join', 'sql-agrupar', 'sql-subconsultas', 'sql-transacciones'],
    body: `## Sentencias básicas
SQL es el lenguaje estándar de las bases de datos relacionales. Este ejemplo crea una tabla, inserta una fila, la modifica, la borra y hace una consulta:
\`\`\`
CREATE TABLE Alumno (id INT PRIMARY KEY, dni VARCHAR(9) UNIQUE, nombre VARCHAR(100));
INSERT INTO Alumno (id, dni, nombre) VALUES (1, '00000000T', 'Ana');
UPDATE Alumno SET nombre = 'Ana María' WHERE id = 1;
DELETE FROM Alumno WHERE id = 1;
SELECT nombre FROM Alumno WHERE dni LIKE '0%' ORDER BY nombre;
\`\`\`
- \`CREATE TABLE\` define la tabla con sus columnas y tipos: \`INT\` es un entero y \`VARCHAR(9)\`, un texto de hasta 9 caracteres.
- \`UPDATE\` y \`DELETE\` afectan a las filas que cumplen el \`WHERE\`. **Sin WHERE, afectan a todas las filas** de la tabla.
- \`SELECT\` consulta: elige las columnas, \`FROM\` la tabla, \`WHERE\` filtra las filas y \`ORDER BY\` las ordena.
- Los textos van entre **comillas simples** (\`'Ana'\`).
- \`LIKE\` busca por patrones con **comodines**: **%** sustituye a **cualquier cadena** (incluso vacía) y **_** a **un solo carácter**. \`NOT LIKE '%.pdf'\` encuentra los valores que no terminan en «.pdf».

**Tres formas de borrar** que se confunden mucho:
- \`DROP TABLE\`: borra la **tabla entera**, estructura y datos. Es DDL.
- \`TRUNCATE\`: **vacía todos los datos** pero deja la tabla. Es DDL y no admite WHERE.
- \`DELETE\`: borra **filas**, y admite WHERE para elegir cuáles. Es DML.

## Consultas
**JOIN** (unir tablas por una columna común):
- \`INNER JOIN\` devuelve **solo las filas que casan en ambas tablas**: los alumnos que tienen alguna matrícula.
- \`LEFT JOIN\` devuelve **todas las filas de la tabla de la izquierda**, casen o no; donde no hay pareja, las columnas de la otra tabla salen a \`NULL\`. Así salen también los alumnos sin matrícula.

**Funciones de agregado**: resumen muchas filas en un valor: **COUNT** (cuenta), **SUM** (suma), **AVG** (media), **MAX** y **MIN**. Con **GROUP BY** se calculan por grupos (el número de alumnos *por* provincia).

Para filtrar esos grupos se usa **HAVING**, no WHERE. La diferencia: **WHERE filtra filas antes de agrupar** y **HAVING filtra los grupos después**. Por ejemplo:
\`\`\`
SELECT provincia, COUNT(*) FROM Alumno
WHERE activo = 1
GROUP BY provincia
HAVING COUNT(*) > 10;
\`\`\`
devuelve las provincias con más de 10 alumnos activos.

**Subconsultas**: una consulta dentro de otra. Se usa \`WHERE id IN (SELECT …)\` cuando la subconsulta devuelve varios valores, y \`= (SELECT …)\` solo si devuelve **un único valor**.

**Orden lógico de ejecución**: aunque se escribe empezando por SELECT, el SGBD evalúa las cláusulas en este orden:

FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY

Esto explica, por ejemplo, por qué en el WHERE no se puede usar un alias definido en el SELECT: cuando se evalúa el WHERE, el SELECT aún no se ha ejecutado.

## Restricciones e índices
Las **restricciones** son reglas que el SGBD obliga a cumplir a los datos:
- **PRIMARY KEY**: identifica cada fila; no admite repetidos ni nulos.
- **FOREIGN KEY … REFERENCES**: la columna solo admite valores que existan en la clave de otra tabla.
- **UNIQUE**: no admite repetidos (y además crea un índice).
- **NOT NULL**: obligatorio. **CHECK**: debe cumplir una condición. **DEFAULT**: el valor que se pone si no se indica ninguno.

Un **índice** (\`CREATE INDEX\`) es una estructura auxiliar, como el índice de un libro, que **acelera las búsquedas** por esa columna (a cambio de ralentizar un poco las escrituras). Un índice normal **no impide duplicados**: para eso está UNIQUE.

## Transacciones y permisos
- \`COMMIT\` **confirma** los cambios de la transacción y los hace definitivos. \`ROLLBACK\` los **deshace**, hasta el inicio de la transacción o hasta un \`SAVEPOINT\` (un punto intermedio marcado antes).
- \`GRANT\` concede permisos, \`REVOKE\` los retira y \`DENY\` (propio de T-SQL, el SQL de SQL Server) los deniega expresamente. Son **DCL**.
- En **Oracle**, un usuario se crea con \`CREATE USER nombre IDENTIFIED BY clave;\`.
- En **MySQL**, los usuarios están en la tabla \`mysql.user\`, y se listan con \`SELECT user, host FROM mysql.user\`.

## Procedimientos almacenados y disparadores
- **Procedimiento almacenado**: un bloque de código **guardado dentro del SGBD**, con nombre y parámetros, que se invoca con \`CALL\` o \`EXEC\`. Sirve para centralizar lógica en la base de datos y reducir el tráfico con la aplicación.
- **Disparador (trigger)**: un código que **se ejecuta solo, automáticamente**, cuando ocurre un evento (**INSERT, UPDATE o DELETE**) sobre una tabla, **antes** (**BEFORE**) o **después** (**AFTER**) de la operación. Se usa, por ejemplo, para guardar un registro de auditoría de cada cambio. Sintaxis ANSI: \`CREATE TRIGGER nombre BEFORE UPDATE ON tabla …\`. Si el trigger falla, **se cancela la operación que lo disparó**.`,
    quiz: [
      {
        q: '¿Qué cláusula filtra después de agrupar?',
        options: ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'],
        answer: 1,
        why: 'HAVING filtra grupos; WHERE filtra filas.',
      },
      {
        q: '¿Qué patrón LIKE encuentra los ficheros que terminan en .pdf?',
        options: ["'pdf'", "'%.pdf'", "'*.pdf'", "'_.pdf'"],
        answer: 1,
        why: '% equivale a cualquier cadena; * no es un comodín de SQL.',
      },
      {
        q: 'TRUNCATE es un comando…',
        options: ['DML', 'DDL', 'DCL', 'TCL'],
        answer: 1,
        why: 'Es DDL: vacía la tabla sin registrar fila a fila.',
      },
    ],
  },
  {
    id: 'B3T04',
    short: 'Orientación a objetos, UML y patrones',
    title:
      'Diseño y programación orientada a objetos. Elementos y componentes software: objetos, clases, herencia, métodos, sobrecarga. Ventajas e inconvenientes. Patrones de diseño y lenguaje de modelado unificado (UML).',
    lessons: ['pg-java', 'pg-uml-diagramas', 'pg-uml-relaciones', 'pg-patrones', 'pg-principios'],
    body: `## Conceptos
En la **programación orientada a objetos** el programa se organiza en objetos que agrupan **datos** (atributos) y **comportamiento** (métodos).
- Una **clase** es la **plantilla** que define qué atributos y métodos tienen sus objetos (la clase Coche). Un **objeto** es una **instancia** concreta de esa clase (mi coche, con su matrícula y su color).

**Los cuatro principios**:
- **Encapsulación**: el objeto **oculta su estado interno** y solo deja acceder a él a través de sus métodos. Así nadie puede poner, por ejemplo, un saldo negativo saltándose las comprobaciones.
- **Abstracción**: representar solo las características **esenciales** de algo, ignorando los detalles que no interesan para el problema.
- **Herencia**: una clase (la **subclase**) **reutiliza** los atributos y métodos de otra (la **superclase**) y puede añadir o cambiar los suyos. Un Alumno *es una* Persona.
- **Polimorfismo**: un mismo mensaje produce **comportamientos distintos según el objeto** que lo recibe. Si Círculo y Cuadrado heredan de Figura, llamar a \`area()\` sobre una figura calcula el área correcta de cada una.

**Sobrecarga y sobrescritura**, que se confunden mucho:
- **Sobrecarga** (*overloading*): varios métodos con el **mismo nombre** pero **distintos parámetros** en la misma clase (\`sumar(int, int)\` y \`sumar(double, double)\`). Se decide cuál usar al compilar, según los argumentos.
- **Sobrescritura** (*overriding*): una subclase **redefine** un método heredado con la **misma firma** (mismo nombre y parámetros), para cambiar su comportamiento. Es la base del polimorfismo.

**Relaciones entre clases** y cómo se dibujan en UML:
- **Asociación** (línea continua): una clase conoce o usa a otra (un Profesor imparte Asignaturas).
- **Agregación** (rombo **vacío** en el lado del todo): relación todo-parte **débil**: las partes pueden existir sin el todo (un Equipo y sus Jugadores).
- **Composición** (rombo **relleno**): relación todo-parte **fuerte**: las partes **no existen sin el todo** y desaparecen con él (una Factura y sus Líneas).
- **Generalización** o herencia (flecha con **triángulo hueco** y **línea continua**, apuntando a la superclase).
- **Realización** (triángulo hueco con **línea discontinua**): una clase implementa una interfaz.

## UML
**UML** (*Unified Modeling Language*) es un **lenguaje gráfico** para **especificar, visualizar, construir y documentar** software. No es una metodología (dice cómo dibujar, no en qué orden trabajar) y es **independiente del lenguaje de programación**. Modela tanto la parte **estática** del sistema (qué elementos hay) como la **dinámica** (cómo se comportan).

**Diagramas estructurales** (la parte estática):
- **Clases**: las clases con sus atributos, métodos y relaciones. Es el más usado.
- **Objetos**: una «foto» de los objetos concretos en un momento dado.
- **Componentes**: los módulos de software y sus dependencias.
- **Despliegue**: los nodos físicos (servidores, dispositivos) y qué software se ejecuta en cada uno.
- **Paquetes**: cómo se agrupan los elementos en paquetes.

**Diagramas de comportamiento** (la parte dinámica):
- **Casos de uso**: los **actores** (usuarios u otros sistemas) y las funcionalidades que el sistema les ofrece.
- **Actividad**: un flujo de trabajo paso a paso, parecido a un diagrama de flujo.
- **Estados**: los estados por los que pasa un objeto y los eventos que lo hacen cambiar (una solicitud: presentada, en trámite, resuelta).
- De **interacción**: el de **secuencia**, que muestra los mensajes entre objetos **ordenados en el tiempo** (de arriba abajo), y el de **comunicación**, que muestra los mismos mensajes poniendo el foco en qué objetos están conectados.

## Patrones de diseño (GoF)
Un **patrón de diseño** es una solución probada a un problema de diseño que se repite. Los clásicos son los **23 patrones** del libro de 1994 de la «banda de los cuatro» (**GoF**, *Gang of Four*), agrupados en tres familias:

**Creacionales** (cómo se crean los objetos):
- **Singleton**: garantiza que una clase tenga **una sola instancia** y da un punto de acceso global a ella (por ejemplo, la configuración de la aplicación).
- **Factory Method**: deja que las **subclases decidan** qué clase concreta se instancia.
- **Abstract Factory**: crea **familias de objetos relacionados** sin indicar sus clases concretas.
- **Builder**: construye un objeto complejo **paso a paso**.
- **Prototype**: crea objetos **clonando** uno existente.

**Estructurales** (cómo se combinan clases y objetos):
- **Adapter**: **convierte la interfaz** de una clase en otra que el cliente espera, como un adaptador de enchufe.
- **Composite**: compone objetos **en árbol** y permite tratar igual a un elemento suelto que a un grupo (una carpeta y un fichero se manejan con las mismas operaciones).
- **Decorator**: **añade responsabilidades a un objeto de forma dinámica**, envolviéndolo, sin modificar su clase.
- **Facade** (fachada): ofrece una **interfaz simplificada** a un subsistema complejo.
- **Proxy**: un objeto que **sustituye a otro** y controla el acceso a él (por ejemplo, para cargarlo solo cuando hace falta).

**De comportamiento** (cómo se reparten las responsabilidades y se comunican los objetos):
- **Observer**: cuando un objeto cambia, **notifica** automáticamente a todos los que se han **suscrito**, con **bajo acoplamiento** (el objeto observado no necesita conocer a sus observadores en detalle).
- **Strategy**: define una familia de **algoritmos intercambiables** y permite elegir cuál usar en tiempo de ejecución.
- **Command**: encapsula una **petición como un objeto**, lo que permite encolarla, registrarla o deshacerla.
- **Iterator**: recorre los elementos de una colección **sin exponer su estructura interna**.
- **State**: el objeto **cambia su comportamiento** cuando cambia su estado interno.
- **Template Method**: define el **esqueleto de un algoritmo** en la superclase y deja que las subclases rellenen algunos pasos.

Un patrón **arquitectónico** (a mayor escala, de toda la aplicación) es **MVC** (modelo-vista-controlador): el **modelo** contiene los datos y la lógica, la **vista** los muestra y el **controlador** recibe las acciones del usuario y coordina a los otros dos.`,
    quiz: [
      {
        q: 'Redefinir en la subclase un método con la misma firma es…',
        options: ['sobrecarga', 'sobrescritura', 'encapsulación', 'agregación'],
        answer: 1,
        why: 'Overriding.',
      },
      {
        q: '¿Qué patrón añade responsabilidades a un objeto de forma dinámica?',
        options: ['Composite', 'Decorator', 'Singleton', 'Observer'],
        answer: 1,
        why: 'Decorator envuelve el objeto y le añade comportamiento.',
      },
      {
        q: '¿Qué diagrama UML muestra el orden de los mensajes entre objetos?',
        options: ['Clases', 'Paquetes', 'Secuencia', 'Despliegue'],
        answer: 2,
        why: 'Es un diagrama de interacción.',
      },
    ],
  },
  {
    id: 'B3T05',
    short: 'Jakarta EE y .NET',
    title:
      'Arquitectura Java EE/Jakarta EE y plataforma .NET: componentes, persistencia y seguridad. Características, elementos, lenguajes y funciones en ambos entornos. Desarrollo de interfaces.',
    lessons: ['jk-plataformas', 'jk-equivalencias', 'jk-maven', 'jk-dotnet', 'jk-java-codigo', 'jk-dotnet-codigo', 'pg-java', 'pg-csharp'],
    body: `## Java / Jakarta EE
**Cómo se ejecuta Java**:
- El código fuente se compila a **bytecode**, un código intermedio que ejecuta la **JVM** (*Java Virtual Machine*, máquina virtual de Java). Por eso un programa Java funciona en cualquier sistema que tenga JVM.
- El **JIT** (*Just In Time*) **compila ese bytecode a código máquina** mientras el programa se ejecuta, para que vaya más rápido.
- El **recolector de basura** (*garbage collector*) **libera automáticamente** la memoria de los objetos que ya no se usan, sin que el programador tenga que hacerlo.
- El **JDK** (*Java Development Kit*) es el kit **para desarrollar** (incluye el compilador \`javac\`); el **JRE** (*Java Runtime Environment*) es solo lo necesario **para ejecutar**.

**Jakarta EE** es el nuevo nombre de **Java EE**, la plataforma de Java para aplicaciones empresariales (servidores, web, servicios), desde que pasó a la Fundación Eclipse. Sus piezas principales:
- **Componentes web**: los **Servlets** (clases Java que reciben peticiones HTTP y generan la respuesta), las **JSP** (páginas HTML con código Java incrustado) y **JSF** (un framework de interfaces web basado en componentes).
- **Lógica de negocio**: los **EJB** (*Enterprise JavaBeans*, componentes cuyo contenedor gestiona por ellos las transacciones y la seguridad) y **CDI** (inyección de dependencias: el contenedor crea los objetos que una clase necesita y se los proporciona).
- **Servicios web**: **JAX-RS** para servicios **REST** y **JAX-WS** para servicios **SOAP**. **JAXB** **convierte XML en objetos Java** y al revés.
- **Persistencia: JPA** (*Jakarta Persistence*). Es un **ORM** (*Object-Relational Mapping*): permite trabajar con objetos Java y se encarga de guardarlos en tablas, sin escribir SQL a mano.
  - Una **entidad** es una clase que representa una **tabla**, y cada instancia es una **fila**.
  - JPA es solo una especificación: necesita un **proveedor** que la implemente, como **Hibernate** o EclipseLink.
  - Su lenguaje de consultas es **JPQL**, parecido a SQL pero que trabaja con entidades y atributos en lugar de tablas y columnas.
  - Las relaciones entre entidades se indican con anotaciones como **@OneToMany** o **@ManyToOne**.

**Servidores**:
- **Tomcat**: un **contenedor de servlets** (ejecuta servlets y JSP, pero no toda la plataforma Jakarta EE).
- **WildFly**, **GlassFish** y **Payara**: servidores de aplicaciones con Jakarta EE completo.
- **Spring Boot** no es parte de Jakarta EE, sino un framework muy popular que simplifica el desarrollo con Spring y trae el servidor incluido. Un controlador REST se marca con \`@RestController\` y cada ruta con \`@GetMapping("/ruta")\`; la aplicación se arranca con \`mvn spring-boot:run\`.

**Herramientas**: **Maven** y **Gradle** (construcción: compilan, gestionan las dependencias y empaquetan), **Apache CXF** (framework para crear servicios web y sus clientes) y **JUnit** (pruebas unitarias).

## .NET
**Cómo se ejecuta .NET**: el código se compila a un lenguaje intermedio (**IL** o **MSIL**) que ejecuta el **CLR** (*Common Language Runtime*), el equivalente de la JVM. El CLR tiene su propio **JIT**, y se encarga de la **memoria**, las **excepciones** (los errores en tiempo de ejecución) y la **recolección de basura**.

- **Lenguajes**: **C#** (el principal), **VB.NET** y **F#**. Todos compilan al mismo IL, así que pueden usarse juntos.
- **Ensamblados** (*assemblies*, ficheros **.dll** o **.exe**): son la **unidad de despliegue** de .NET, y solo se cargan en memoria **cuando hacen falta**. En .NET Framework, los ensamblados compartidos por varias aplicaciones se instalan en la **GAC** (*Global Assembly Cache*).
- **ASP.NET Core**: el framework web de .NET, multiplataforma. Su servidor web integrado es **Kestrel**, sigue el patrón **MVC** y usa vistas **Razor**: plantillas HTML en las que el símbolo **@** permite pasar de HTML a C#.
- **Entity Framework** es el **ORM** de .NET (el equivalente de JPA/Hibernate).
- **NuGet** es el **gestor de paquetes** (librerías de terceros): \`dotnet add package Nombre\`.
- **.NET MAUI** crea **apps nativas multiplataforma** (Android, iOS, macOS y Windows) con C# y XAML.
- **Registro de trazas** (*logging*) con la interfaz **ILogger**, con un método por nivel de gravedad: \`LogInformation\`, \`LogWarning\` y \`LogError\`.

## Seguridad
Hay que distinguir **autenticación** (comprobar **quién es** el usuario) de **autorización** (decidir **qué puede hacer**). Las dos plataformas ofrecen autorización **basada en roles** (el usuario tiene roles, como «administrador», y cada rol tiene permisos):
- En Java, **Jakarta Security** y **JAAS** (*Java Authentication and Authorization Service*).
- En .NET, **ASP.NET Identity**.
- En ambas, los estándares **OAuth 2** (delegar el acceso a una aplicación mediante *tokens*, sin darle la contraseña) y **OpenID Connect** (una capa sobre OAuth 2 para **identificar** al usuario; es lo que hay detrás de «Entrar con Google»).

## Desarrollo de interfaces
- **Java de escritorio**:
  - **AWT**: la primera biblioteca gráfica, que usa los controles del propio sistema operativo.
  - **Swing**: dibuja sus **propios componentes**, iguales en todos los sistemas (\`JFrame\` es una ventana y \`JButton\`, un botón).
  - **JavaFX**: la más moderna. Su interfaz se puede describir en **FXML** (un XML que separa el diseño del código) y diseñar visualmente con **Scene Builder**.
- **Java web**: **JSF** (*Jakarta Faces*), con vistas **Facelets** (XHTML) y bibliotecas de componentes ya hechos como **PrimeFaces**.
- **.NET de escritorio**:
  - **Windows Forms**: se arrastran controles a la ventana y se programan sus eventos. Sencillo y veterano.
  - **WPF**: la interfaz se describe en **XAML** (un XML) y se conecta a los datos con **enlace de datos** (*data binding*): cuando cambia un dato, la pantalla se actualiza sola.
  - **WinUI 3**, la más reciente. **.NET MAUI** también usa XAML, para Android, iOS, macOS y Windows.
- **.NET web**: **ASP.NET Core MVC** y **Razor Pages** (las páginas **se generan en el servidor**) y **Blazor**, que permite crear interfaces web interactivas en **C# en lugar de JavaScript**, ejecutándose en el servidor o en el propio navegador gracias a **WebAssembly** (un formato binario que los navegadores ejecutan a velocidad casi nativa).

**Patrones de interfaz**, que separan la presentación de la lógica:
- **MVC** (modelo, vista y controlador).
- **MVP** (modelo, vista y presentador): el presentador hace de intermediario y la vista es totalmente pasiva.
- **MVVM** (modelo, vista y **modelo de vista**): es el habitual con **XAML**, porque la vista **se enlaza** (*data binding*) a las propiedades del modelo de vista y se actualiza sola.

Una interfaz se programa **por eventos**: en lugar de seguir un orden fijo, el código **reacciona a lo que hace el usuario** (un clic, una tecla) mediante los ***listeners*** de Java o los **manejadores de eventos** de .NET.`,
    quiz: [
      {
        q: '¿Qué componente de .NET gestiona la memoria y las excepciones?',
        options: ['MSBuild', 'NuGet', 'CLR', 'Kestrel'],
        answer: 2,
        why: 'El Common Language Runtime.',
      },
      {
        q: 'El ORM más habitual en Java es…',
        options: ['Entity Framework', 'Hibernate', 'Razor', 'NuGet'],
        answer: 1,
        why: 'Hibernate, que implementa JPA.',
      },
      {
        q: '¿Qué traduce el bytecode a código máquina en tiempo de ejecución?',
        options: ['El compilador javac', 'El JIT', 'El garbage collector', 'Maven'],
        answer: 1,
        why: 'Just-In-Time compiler.',
      },
      {
        q: '¿Qué lenguaje describe la interfaz en WPF y .NET MAUI?',
        options: ['FXML', 'XAML', 'Razor', 'JSX'],
        answer: 1,
        why: 'XAML. FXML es el equivalente en JavaFX.',
      },
    ],
  },
  {
    id: 'B3T06',
    short: 'Cliente/servidor y servicios web',
    title:
      'Arquitectura de sistemas cliente/servidor y multicapas: componentes y operación. Arquitecturas de servicios web y protocolos asociados.',
    lessons: ['sw-arquitectura', 'sw-http', 'sw-rest', 'sw-codigos', 'sw-cabeceras', 'sw-soap', 'pg-js-async'],
    body: `## Cliente/servidor y capas
En la arquitectura **cliente/servidor**, un **cliente** (el navegador, una app) pide servicios y un **servidor** los presta (datos, páginas, cálculos). Según cómo se reparte el trabajo, se habla de capas:
- **Dos capas**: el cliente (que lleva la interfaz y gran parte de la lógica) y el **servidor de datos**. Es sencilla, pero cada cambio de lógica obliga a actualizar todos los clientes.
- **Tres capas**: **presentación** (la interfaz), **lógica de negocio** (las reglas: calcular, validar, decidir) y **datos** (la base de datos). Cada capa se puede cambiar o escalar por separado. Es la arquitectura web clásica.
- **N capas** o **microservicios**: la aplicación se divide en muchos servicios pequeños e independientes, cada uno con su función, que se comunican por la red y se despliegan por separado.

Los **sistemas distribuidos** (los que reparten el trabajo entre varios ordenadores) se caracterizan por:
- **Escalabilidad**: poder crecer añadiendo máquinas.
- **Transparencia**: el usuario lo ve como un único sistema, sin saber cuántas máquinas hay detrás.
- **Concurrencia**: muchos usuarios y procesos trabajan a la vez.
- **Tolerancia a fallos**: si falla una parte, el sistema sigue funcionando.

El **middleware** es el **software intermedio** que comunica los componentes de un sistema distribuido, ocultando los detalles de la red. Ejemplos: las **colas de mensajes** (un componente deja un mensaje y otro lo recoge cuando puede) y las **RPC** (llamadas a procedimientos remotos, como si fueran locales).

## SOA y servicios web
**SOA** (arquitectura orientada a servicios) organiza los sistemas como un conjunto de **servicios** independientes, cada uno con un contrato que dice qué ofrece, que se combinan para formar aplicaciones. Sus elementos son el **servicio**, el **proveedor** (quien lo ofrece), el **consumidor** (quien lo usa) y el **registro** de servicios (el directorio donde se publican y se buscan). El **ESB** (*Enterprise Service Bus*) es el **bus de integración**: recibe los mensajes, los transforma si hace falta y los encamina al servicio adecuado.

Un **servicio web** es un servicio que se ofrece a través de la red usando protocolos web. Hay dos grandes estilos:

**SOAP**: un **protocolo** con mensajes **XML** con una estructura fija: un sobre (*envelope*) que contiene una cabecera (*header*) opcional y un cuerpo (*body*).
- Los servicios SOAP se describen con **WSDL** (*Web Services Description Language*), un documento XML que hace de **contrato**: qué operaciones ofrece, qué parámetros reciben y dónde está el servicio.
- En su día se publicaban en **UDDI**, un registro de servicios que hoy apenas se usa.
- Su seguridad se apoya en **WS-Security**, que permite **firmar y cifrar** los propios mensajes (no solo el canal).

**REST**: no es un protocolo, sino un **estilo de arquitectura** **orientado a recursos**:
- Cada recurso (un alumno, una solicitud) se identifica por una **URI** (\`/alumnos/42\`).
- Se manipula con los **métodos de HTTP** (GET para leer, POST para crear, PUT para reemplazar, DELETE para borrar).
- Es **sin estado**: el servidor **no guarda el estado del cliente** entre peticiones, así que cada petición debe llevar toda la información necesaria (por ejemplo, el token de autenticación).
- Los datos suelen ir en **JSON**, aunque también puede usarse XML.

**Documentación de APIs**: **OpenAPI/Swagger** (el estándar actual para APIs REST), **RAML** y **WSDL** (para SOAP). Trampa habitual: **REST no es un lenguaje de documentación**.

## Métodos y códigos HTTP
Dos propiedades de los métodos HTTP que se preguntan:
- **Seguro**: **no modifica** nada en el servidor; solo lee.
- **Idempotente**: ejecutarlo **varias veces** tiene el **mismo efecto que una sola**. Borrar el recurso 42 dos veces deja el mismo resultado que borrarlo una; crear con POST dos veces crea dos recursos.

| Método | Seguro | Idempotente |
|---|---|---|
| GET | sí | sí |
| POST | no | no |
| **PUT** | no | **sí** |
| DELETE | no | sí |

La pregunta típica es PUT: modifica (no es seguro), pero **es idempotente**, porque reemplaza el recurso entero con lo que se envía, y repetirlo deja lo mismo.

**Códigos de estado**: el primer dígito indica el tipo de respuesta: **2xx** éxito, **3xx** redirección, **4xx** error **del cliente** y **5xx** error **del servidor**.
- **200** OK. **201 Created**: se ha **creado** un recurso (la respuesta típica de un POST). **204** No Content: correcto, pero sin contenido que devolver.
- **301** redirección **permanente** y **302** redirección **temporal**.
- **400** petición incorrecta (mal formada).
- **401** **sin autenticar**: no se sabe quién eres (falta o es inválido el login). **403** **prohibido**: se sabe quién eres, pero **no tienes permiso**.
- **404** no encontrado.
- **500** error interno del servidor y **503** servicio **no disponible** (por sobrecarga o mantenimiento).

**Otras tecnologías**:
- **GraphQL**: un lenguaje de consultas para APIs en el que el **cliente pide exactamente los campos que necesita**, en una sola petición.
- **gRPC**: llamadas remotas de alto rendimiento, con mensajes binarios, **sobre HTTP/2**.
- **WebSocket**: una conexión **bidireccional y permanente**, en la que el servidor también puede enviar datos sin que se los pidan; ideal para chats o datos **en tiempo real**.
- **JWT** (*JSON Web Token*): un formato de **token** firmado que contiene datos del usuario (quién es, qué permisos tiene, cuándo caduca) y que se envía en cada petición a una API.`,
    quiz: [
      {
        q: '¿Cuál de estos métodos HTTP es idempotente pero no seguro?',
        options: ['GET', 'POST', 'PUT', 'HEAD'],
        answer: 2,
        why: 'PUT modifica el recurso, pero repetirlo da el mismo resultado.',
      },
      {
        q: 'El estándar de seguridad de los mensajes SOAP es…',
        options: ['JWT', 'WS-Security', 'CORS', 'OAuth'],
        answer: 1,
        why: 'WS-Security firma y cifra los mensajes SOAP.',
      },
      {
        q: 'Código HTTP adecuado tras crear un recurso:',
        options: ['200', '201', '204', '202'],
        answer: 1,
        why: '201 Created.',
      },
    ],
  },
  {
    id: 'B3T07',
    short: 'Aplicaciones web: HTML, CSS, JS y XML',
    title:
      'Aplicaciones web. Desarrollo web front-end y en servidor, multiplataforma y multidispositivo. Lenguajes: HTML, XML y sus derivaciones. Navegadores y lenguajes de programación web. Lenguajes de script.',
    lessons: ['web-estructura', 'web-formularios', 'web-semantica', 'web-selectores', 'web-especificidad', 'web-css', 'web-xml', 'web-dtd', 'web-xsd', 'web-xpath'],
    body: `## HTML
**HTML** es el lenguaje que describe la **estructura** y el **contenido** de una página web mediante **etiquetas** (\`<p>\` para un párrafo, \`<a>\` para un enlace). La estructura básica de un documento es:
- \`<!DOCTYPE html>\`, que va en la **primera línea**, antes de \`<html>\`, e indica al navegador que el documento es HTML5.
- \`<head>\`: la información **sobre** la página, que no se ve en ella: el \`<title>\` (el texto de la pestaña), los **metadatos** (\`<meta>\`, como la codificación de caracteres) y los enlaces a hojas de estilo y scripts.
- \`<body>\`: el **contenido visible**.

**Semántica HTML5**: etiquetas que indican **qué es** cada parte de la página, no cómo se ve. Ayudan a los buscadores y a los lectores de pantalla:
- \`<header>\`: la cabecera. \`<nav>\`: la navegación (menús). \`<main>\`: el contenido principal (uno por página).
- \`<section>\`: una sección temática. \`<article>\`: un contenido independiente, que tendría sentido por sí solo (una noticia, una entrada de blog).
- \`<aside>\`: contenido complementario (una barra lateral). \`<footer>\`: el pie.

**Formularios**:
- \`maxlength\` **limita el número de caracteres** que se pueden escribir en un campo de texto; \`size\` solo cambia su **ancho visible**, sin limitar nada.
- \`required\` hace el campo obligatorio y \`type="email"\` comprueba que el valor tenga forma de correo. El navegador **valida** antes de enviar.

**Eventos**: atributos que ejecutan código JavaScript cuando el usuario hace algo: \`onclick\` (al hacer clic), **\`onmouseover\`** (al **pasar el puntero por encima**), \`onmouseout\` (al salir), \`onchange\` (al cambiar el valor de un campo), \`onsubmit\` (al enviar un formulario)…

**XHTML**: es HTML escrito con las **reglas estrictas de XML**: etiquetas en **minúscula**, **todo cerrado** (también \`<br />\`), atributos **entre comillas** y \`<head>\` **obligatorio**.

## XML
**XML** es un lenguaje de marcas para **estructurar datos** con etiquetas que define el propio usuario (\`<alumno>\`, \`<nota>\`). Hay dos niveles de corrección:
- **Bien formado**: cumple las reglas de sintaxis de XML: tiene un **único elemento raíz** que contiene a todos los demás, las etiquetas **se cierran en orden** (la última abierta es la primera en cerrarse) y los atributos van **entre comillas** (\`<alumno id="10">\`).
- **Válido**: además de bien formado, **cumple un esquema** que dice qué elementos y atributos se permiten: un **DTD** (el formato antiguo) o un **XSD** (XML Schema, más potente, con tipos de datos).

**Tecnologías de la familia XML**:
- **XSD**: define esquemas, como se acaba de ver.
- **XSLT**: **transforma** un XML en otro documento (otro XML, HTML, texto).
- **XPath**: un lenguaje para **seleccionar partes** de un XML (\`/alumnos/alumno[@id='10']/nombre\`).
- **DOM** y **SAX**: dos formas de leer XML desde un programa. **DOM** carga **todo el documento en memoria** como un árbol que se puede recorrer y modificar; **SAX** lo lee **secuencialmente**, generando eventos a medida que encuentra cada etiqueta, y gasta muy poca memoria.

## CSS
**CSS** define el **aspecto** de la página (colores, tamaños, posición), separado del contenido HTML.

**Especificidad**: cuando varias reglas se aplican al mismo elemento y se contradicen, gana la más **específica**. Se calcula como un trío **a-b-c**:
- **a**: el número de **IDs** del selector (\`#menu\`).
- **b**: el número de **clases** (\`.boton\`), **atributos** (\`[type="text"]\`) y **pseudoclases** (\`:hover\`, \`:required\`).
- **c**: el número de **elementos** (\`p\`, \`input\`) y **pseudoelementos** (\`::before\`).

Se comparan primero las a, luego las b y luego las c. Por ejemplo, \`input:required\` tiene un elemento y una pseudoclase: **0-1-1**. Si dos reglas empatan, gana la que aparece **después**.

**Unidades**:
- **Relativas** (dependen de otra cosa): **em** (relativa al tamaño de letra del elemento), **rem** (al tamaño de letra del elemento raíz), **%** (al elemento contenedor), **vw** y **vh** (1 % del ancho y del alto de la ventana), **ex** (la altura de la letra x) y **ch** (el ancho del carácter «0»).
- **Absolutas** (tamaño fijo): **px** (píxel), **cm**, **mm**, **Q** (cuarto de milímetro), **in** (pulgada) y **pt** (punto tipográfico, 1/72 de pulgada).

**Maquetación**: **Flexbox** coloca elementos en **una dimensión** (una fila o una columna) y **Grid**, en **dos** (filas y columnas a la vez). El **diseño adaptable** (*responsive*) hace que la página se ajuste a cualquier pantalla, usando ***media queries***: reglas que solo se aplican según el ancho de la pantalla u otras características.

## JavaScript y el navegador
**JavaScript** es el **único lenguaje que los navegadores ejecutan de forma nativa** (además de **WebAssembly**, un formato binario al que se compilan otros lenguajes). Con él la página se vuelve interactiva. Para llamar a APIs desde la página se usa \`fetch\`.

**Dónde se genera la página**:
- **SSR** (*Server Side Rendering*): el HTML **se genera en el servidor** y llega ya completo al navegador.
- Las **SPA** (*Single Page Applications*), en cambio, **renderizan en el cliente**: el navegador descarga una página casi vacía y JavaScript construye el contenido y lo va cambiando sin recargar.
- **AJAX** son las **peticiones asíncronas** que hace la página al servidor en segundo plano, para actualizar una parte sin recargarla entera.

**Seguridad en el navegador**:
- **CORS** (*Cross-Origin Resource Sharing*): por defecto, una página solo puede llamar a APIs de su mismo origen (mismo dominio, protocolo y puerto). Con CORS, el servidor de la API indica **qué otros orígenes pueden llamarla**.
- **CSP** (*Content Security Policy*): una cabecera con la que el servidor dice **de qué fuentes** puede cargar la página scripts, estilos o imágenes, lo que dificulta inyectar código.
- **HSTS**: obliga al navegador a conectarse siempre por **HTTPS** a ese sitio.
- **XSS** (*Cross-Site Scripting*): un ataque que **inyecta scripts** en una página para que se ejecuten en el navegador de otros usuarios. Se previene **validando las entradas** y **escapando las salidas** (convirtiendo \`<\` en \`&lt;\`, para que el texto no se interprete como código).

## Multiplataforma
Para que una aplicación funcione en muchos dispositivos hay varias estrategias:
- **Diseño responsive**: una sola web que se adapta a cualquier pantalla.
- **PWA** (*Progressive Web App*): una web que se puede **instalar** como una app y funcionar **sin conexión**.
- **Frameworks** de interfaces web: **React**, **Angular** y **Vue**.
- **Apps híbridas o nativas multiplataforma**, escritas una vez para varios sistemas: **.NET MAUI** (C#), **Flutter** (Dart) y **React Native** (JavaScript).

En el mundo **Apple** se desarrolla con **Xcode**, en **Swift**, y la interfaz con **SwiftUI**, que sirve para **todas sus plataformas** (iPhone, iPad, Mac, reloj, televisión).`,
    quiz: [
      {
        q: '¿Qué atributo limita los caracteres que se pueden escribir en un input?',
        options: ['size', 'max', 'maxlength', 'length'],
        answer: 2,
        why: 'maxlength. (max es para números y fechas.)',
      },
      {
        q: 'Especificidad de #menu .item a:',
        options: ['1-1-1', '0-2-1', '1-0-2', '1-2-0'],
        answer: 0,
        why: 'Un ID (1), una clase (1) y un elemento (1).',
      },
      {
        q: 'Un documento XML bien formado tiene…',
        options: ['al menos dos raíces', 'un único elemento raíz', 'obligatoriamente un DTD', 'etiquetas en mayúsculas'],
        answer: 1,
        why: 'Un solo elemento raíz que contiene todo lo demás.',
      },
    ],
  },
  {
    id: 'B3T08',
    short: 'Accesibilidad, usabilidad y seguridad en el desarrollo',
    title:
      'Accesibilidad, diseño universal y usabilidad. Acceso y usabilidad de las tecnologías, productos y servicios relacionados con la sociedad de la información. Confidencialidad y disponibilidad de la información en puestos de usuario final. Conceptos de seguridad en el desarrollo de los sistemas.',
    lessons: ['web-semantica', 'web-formularios', 'sg-bastionado'],
    body: `## Normas
La **accesibilidad** es que las webs y apps las puedan usar **todas las personas**, incluidas las que tienen alguna discapacidad (visual, auditiva, motora o cognitiva): que un ciego pueda navegar con un lector de pantalla o que alguien que no puede usar el ratón llegue a todo con el teclado.

- **RD 1112/2018**, sobre la accesibilidad de los sitios web y aplicaciones móviles del **sector público**. **Traspone la Directiva (UE) 2016/2102** (es decir, la incorpora al Derecho español). Se presume que un sitio cumple los requisitos si sigue la norma **EN 301 549** (en España, **UNE-EN 301 549**; art. 6), que en su versión vigente, en lo que toca a las webs, **equivale a WCAG 2.1 nivel AA**.
- **Obligaciones**:
  - Publicar una **declaración de accesibilidad**, que explica el grado de cumplimiento del sitio, qué contenidos no son accesibles y por qué.
  - Ofrecer un **mecanismo de comunicación** para que los usuarios hagan **solicitudes de información accesible** (pedir en formato accesible un contenido que no lo es) y **quejas**. Deben responderse en **20 días hábiles**.
- El **contenido accesible** incluye la información **textual y no textual** (imágenes, gráficos), los **documentos y formularios descargables**, el **multimedia pregrabado**, la **interacción bidireccional** y los procesos de **identificación, autenticación, firma y pago**.

## WCAG (W3C/WAI)
Las **WCAG** (*Web Content Accessibility Guidelines*) son las pautas internacionales de accesibilidad del contenido web. Las publica la **WAI** (*Web Accessibility Initiative*), la iniciativa de accesibilidad del **W3C** (el consorcio que hace los estándares web).

Se organizan en **cuatro principios**, que se recuerdan por las siglas **POUR**:
- **Perceptible**: la información debe poder **percibirse** por algún sentido. Por ejemplo, las imágenes llevan un texto alternativo y los vídeos, subtítulos.
- **Operable**: la interfaz debe poder **manejarse**; por ejemplo, todo funciona con el teclado y hay tiempo suficiente para leer.
- **Comprensible**: la información y el manejo deben **entenderse**: lenguaje claro, comportamiento predecible y ayuda para corregir errores.
- **Robusto**: el contenido debe funcionar con **distintas tecnologías**, incluidas las de apoyo, como los lectores de pantalla.

Tienen tres **niveles de conformidad**, de menos a más exigente: **A** (lo mínimo), **AA** (el que exige la normativa) y **AAA** (el máximo).

**Otras pautas de la WAI**:
- **ATAG** (*Authoring Tool Accessibility Guidelines*): para las **herramientas de autor** (editores de webs, gestores de contenidos): que sean accesibles en sí y que **generen contenido accesible**.
- **UAAG** (*User Agent Accessibility Guidelines*): para los **agentes de usuario**, como los **navegadores** y los reproductores.
- **WAI-ARIA**: un conjunto de atributos para hacer accesible el **contenido dinámico** (menús desplegables, pestañas, avisos que aparecen) que HTML no describe por sí solo.

**Atributos ARIA** que se preguntan:
- \`aria-label\`: da un **nombre accesible** a un elemento que no tiene texto visible (un botón con solo un icono).
- **\`aria-expanded\`**: indica si un desplegable está **abierto o cerrado**.
- **\`aria-live\`**: marca una **región que se actualiza** sola y cuyos cambios el lector de pantalla **debe anunciar** (un mensaje de error que aparece).
- \`role\`: indica **qué es** un elemento (\`role="button"\`, \`role="dialog"\`).

## Diseño universal: 7 principios
El **diseño universal** busca crear productos y entornos que pueda usar **todo el mundo** sin necesidad de adaptarlos. Sus siete principios son:
1. **Uso equitativo**: útil para personas con capacidades diversas.
2. **Uso flexible**: se adapta a distintas preferencias y habilidades.
3. **Uso simple e intuitivo**: fácil de entender sin experiencia previa.
4. **Información perceptible**: comunica bien la información, sean cuales sean las condiciones o las capacidades sensoriales del usuario.
5. **Tolerancia al error**: minimiza las consecuencias de las acciones accidentales.
6. **Poco esfuerzo físico**: se usa con comodidad y sin fatiga.
7. **Tamaño y espacio adecuados** para el acceso y el uso.

## Herramientas
- **Validadores automáticos**: analizan una página y detectan problemas de accesibilidad: **TAW**, **WAVE**, **Lighthouse**, **axe**, **QualWeb** y **AccessMonitor**.
- **Lectores de pantalla**: leen en voz alta el contenido para personas ciegas: **JAWS**, **NVDA** (gratuito, para Windows), **VoiceOver** (de Apple) y **TalkBack** (de Android).

**Ninguna herramienta automática sustituye a la revisión manual**: pueden detectar que falta un texto alternativo, pero no si el que hay describe bien la imagen.

## Usabilidad
La **usabilidad** es la facilidad con la que un usuario consigue lo que quiere en un sistema. Se mide con:
- Los **10 heurísticos de Nielsen**, principios generales para evaluar una interfaz: **visibilidad del estado del sistema** (el usuario siempre sabe qué está pasando), relación entre el sistema y el mundo real, control y libertad del usuario, consistencia y estándares, **prevención de errores**, reconocer mejor que recordar, flexibilidad y eficiencia de uso, diseño estético y minimalista, ayudar a reconocer, diagnosticar y recuperarse de los errores, y ayuda y documentación.
- La norma **ISO 9241-11**, que define la usabilidad por tres factores: **eficacia** (conseguir el objetivo), **eficiencia** (con pocos recursos y esfuerzo) y **satisfacción** (que la experiencia resulte agradable).
- Las **pruebas con usuarios** (observar a usuarios reales mientras usan el sistema) y el ***card sorting*** (los usuarios agrupan tarjetas con los contenidos, lo que ayuda a organizar los menús de forma natural para ellos).

## Confidencialidad y disponibilidad en el puesto de usuario
El ENS lo trata en las medidas de **protección de los equipos** (anexo II):
- **mp.eq.1**: puesto de trabajo **despejado** (no dejar papeles ni soportes de información a la vista).
- **mp.eq.2**: **bloqueo** del puesto tras un tiempo de inactividad.
- **mp.eq.3**: protección de los **dispositivos portátiles**.
- **mp.eq.4**: otros dispositivos conectados a la red.

**Para la confidencialidad** (que nadie no autorizado vea la información):
- **Bloquear la sesión** al levantarse del puesto (**Windows + L**).
- **Cifrar el disco** (**BitLocker** en Windows, **LUKS** en Linux, **FileVault** en Mac), para que, si roban el portátil, no puedan leer los datos.
- Trabajar con un usuario **sin privilegios de administrador**, para que un programa malicioso no pueda modificar el sistema.
- **Controlar los USB** y no usar **herramientas no autorizadas** (incluida la **IA en la nube** con datos del trabajo).
- **Borrar de forma segura** los soportes antes de reutilizarlos o tirarlos (borrar un fichero normal no elimina los datos del disco).

**Para la disponibilidad** (que la información siga accesible si algo falla):
- Guardar el trabajo en las **unidades de red** o en la **nube corporativa**, que tienen **copia de seguridad**, en lugar de en el disco local.
- Mantener el sistema **actualizado** y el antivirus o el **EDR** (*Endpoint Detection and Response*, una herramienta que vigila el equipo y responde ante comportamientos sospechosos) activo.
- Tener un **procedimiento para recuperar el puesto** si falla.

**Amenazas típicas**: el **phishing** (correos o webs falsas que suplantan a alguien de confianza para robar credenciales), el ***ransomware*** (malware que cifra los ficheros y pide un rescate), la **ingeniería social** (manipular a las personas para que revelen información o hagan algo indebido) y la **pérdida o el robo del portátil**.

## Seguridad en el desarrollo
**Seguridad desde el diseño y por defecto**: la seguridad se piensa **desde el principio** del ciclo de vida del software, no se añade al final. Un **ciclo de desarrollo seguro** (**S-SDLC**, como el **SDL de Microsoft**) mete actividades de seguridad en cada fase:
- **Requisitos** de seguridad.
- **Modelado de amenazas**: analizar qué podría atacar un adversario. El método **STRIDE** clasifica las amenazas en seis tipos: suplantación (*Spoofing*), manipulación (*Tampering*), repudio (*Repudiation*), revelación de información (*Information disclosure*), denegación de servicio (*Denial of service*) y elevación de privilegios (*Elevation of privilege*).
- **Codificación segura**, **pruebas** y **despliegue** seguro.

El **ENS** lo recoge en dos medidas:
- **mp.sw.1**: **desarrollo de aplicaciones**, con un entorno de desarrollo **separado** del de producción y **sin usar datos reales** en las pruebas.
- **mp.sw.2**: **aceptación y puesta en servicio**.

**OWASP** es una fundación abierta dedicada a la seguridad de las aplicaciones. Su **Top 10** (la edición vigente es la de **2025**) recoge los **riesgos más graves de las aplicaciones web**, con el **control de acceso roto** (*Broken Access Control*: que un usuario pueda hacer o ver cosas que no le corresponden) en **primer lugar**, igual que en la edición de 2021. Su guía **ASVS** (*Application Security Verification Standard*) sirve para **verificar los requisitos de seguridad** de una aplicación.

**Buenas prácticas de codificación**:
- **Validar todas las entradas** que vienen del usuario.
- Usar **consultas parametrizadas** contra la **inyección SQL** (el ataque que mete código SQL en un campo de un formulario para manipular la consulta). Con parámetros, el valor nunca se interpreta como código.
- **Escapar las salidas** contra el **XSS**.
- Guardar las contraseñas con un **hash con sal**: un *hash* es una huella irreversible de la contraseña, y la **sal** es un valor aleatorio distinto para cada usuario que se añade antes de calcularlo, para que dos contraseñas iguales no den la misma huella. Se usan algoritmos lentos a propósito, como **bcrypt** o **Argon2**, que dificultan probar millones de contraseñas.
- Aplicar el **mínimo privilegio** (cada componente con los permisos justos) y la **defensa en profundidad** (varias capas de protección, por si falla una).
- No dejar **secretos** (contraseñas, claves de API) en el código y mantener **al día las dependencias**.

**Pruebas de seguridad**:
- **SAST** (*Static Application Security Testing*): **análisis estático** del **código fuente**, **sin ejecutarlo**.
- **DAST** (*Dynamic*): **análisis dinámico** de la aplicación **en ejecución**, atacándola **desde fuera** como haría un atacante.
- **IAST** (*Interactive*): **combina los dos**, con un agente dentro de la aplicación mientras se prueba.
- **SCA** (*Software Composition Analysis*): analiza las **dependencias de terceros** (las librerías que usa el proyecto) en busca de **vulnerabilidades conocidas**.
- Las **pruebas de penetración** (*pentesting*): expertos que intentan atacar el sistema de forma controlada para encontrar fallos.`,
    quiz: [
      {
        q: '¿Qué pautas se dirigen a las herramientas de autor?',
        options: ['WCAG', 'UAAG', 'ATAG', 'ARIA'],
        answer: 2,
        why: 'Authoring Tool Accessibility Guidelines.',
      },
      {
        q: 'Plazo para responder una queja de accesibilidad (RD 1112/2018):',
        options: ['10 días naturales', '20 días hábiles', '1 mes', '3 meses'],
        answer: 1,
        why: 'Veinte días hábiles.',
      },
      {
        q: 'Los cuatro principios de WCAG son…',
        options: ['Perceptible, Operable, Comprensible, Robusto', 'Visible, Usable, Seguro, Rápido', 'A, AA, AAA, AAAA', 'Simple, Flexible, Equitativo, Tolerante'],
        answer: 0,
        why: 'POUR.',
      },
      {
        q: 'Analizar el código fuente de una aplicación en busca de vulnerabilidades, sin ejecutarla, es…',
        options: ['DAST', 'SAST', 'Pentesting', 'Fuzzing'],
        answer: 1,
        why: 'Static Application Security Testing. DAST prueba la aplicación en ejecución.',
      },
      {
        q: '¿Qué medida del ENS exige bloquear el puesto de trabajo tras un tiempo de inactividad?',
        options: ['mp.eq.1', 'mp.eq.2', 'mp.sw.1', 'op.exp.1'],
        answer: 1,
        why: 'mp.eq.1 es el puesto despejado y mp.sw.1 el desarrollo de aplicaciones.',
      },
    ],
  },
  {
    id: 'B3T09',
    short: 'Repositorios, metodologías, pruebas y Git',
    title:
      'Repositorios: estructura y actualización. Generación de código y documentación. Metodologías de desarrollo de aplicaciones: enfoques clásicos y ágiles. Modelos de integración continua: herramientas y aplicaciones. Pruebas. Programas para control de versiones. Plataformas de desarrollo colaborativo de software.',
    lessons: ['git-primeros-pasos', 'git-cambios', 'git-ramas', 'git-conflictos', 'git-rebase', 'git-deshacer', 'git-remoto', 'git-interior'],
    body: `## Control de versiones
Un **sistema de control de versiones** guarda el **historial de cambios** de los ficheros de un proyecto: quién cambió qué, cuándo y por qué. Permite volver a versiones anteriores, trabajar varias personas a la vez sin pisarse y desarrollar en paralelo con **ramas**.

- **Centralizados** (**CVS** y **Subversion, SVN**): hay un **único servidor** con el historial, y cada desarrollador solo tiene una copia de trabajo. Sin conexión al servidor no se puede hacer *commit*.
- **Distribuidos** (**Git** y **Mercurial**): **cada desarrollador tiene una copia completa** del repositorio con todo el historial, y puede trabajar sin conexión. Los cambios se sincronizan después con otros repositorios.

**Órdenes básicas de Git**:
- \`clone\`: copia un repositorio remoto al ordenador.
- \`add\`: prepara los cambios para el siguiente commit (los pasa al *index*).
- \`commit\`: guarda una **instantánea** de los cambios preparados en el historial local, con un mensaje.
- \`push\`: **sube** los commits locales al remoto.
- **\`fetch\`**: **descarga** los cambios del remoto y actualiza las **ramas de seguimiento** (\`origin/main\`…), **sin tocar tu rama** de trabajo.
- \`pull\`: equivale a **fetch + merge**: descarga y además integra los cambios en tu rama.
- \`branch\` (crear y listar ramas), \`merge\` (fusionar una rama en otra), \`rebase\` (reaplicar los commits de una rama encima de otra, dejando un historial lineal) y \`tag\` (poner una etiqueta a un commit, como una versión «v1.0»).

**Modelo de datos de Git**, que se ha preguntado:
- **Objects**: los **blob** (el contenido de un fichero), los **tree** (un directorio: qué ficheros y subdirectorios contiene), los **commit** (una instantánea, con autor, fecha, mensaje y el commit anterior) y los **tag**.
- **References**: nombres que **apuntan a commits**, como las ramas y las etiquetas.
- El **index** (o *staging area*): la zona intermedia donde se preparan los cambios antes del commit.
- Los **reflogs**: el registro de a qué commit ha apuntado cada referencia a lo largo del tiempo, útil para recuperar trabajo «perdido».

**Plataformas**: **GitHub**, **GitLab** y **Bitbucket** alojan repositorios en la nube y añaden herramientas de colaboración.
- Una **pull request** (en GitLab, *merge request*) es la **propuesta de fusionar** los cambios de una rama en otra, que otros miembros del equipo **revisan** y comentan antes de aceptarla.
- **GitHub Actions** guarda sus flujos de automatización en \`.github/workflows/*.yml\`.
- El fichero **README.md** explica qué es el proyecto y cómo usarlo.

## Metodologías
Una metodología de desarrollo dice **cómo se organiza el trabajo** para construir software: qué fases hay, en qué orden y qué se entrega en cada una.

**Clásicas**:
- **En cascada**: fases **secuenciales** (requisitos, análisis, diseño, codificación, pruebas, implantación). **No se empieza una fase hasta acabar la anterior**. Es sencilla, pero los errores de los requisitos se descubren muy tarde.
- **En V**: una variante de la cascada en la que **cada fase de desarrollo tiene enfrente su nivel de pruebas** (los requisitos se validan con las pruebas de aceptación, el diseño con las de integración…).
- **Incremental**: el sistema se entrega **por partes**, cada una añadiendo funcionalidad a la anterior.
- **Por prototipos**: se construye rápidamente una versión de prueba para que el usuario la vea y aclare lo que quiere.
- **En espiral** (de **Boehm**): **iterativa** y centrada en el **análisis de riesgos**: en cada vuelta de la espiral se planifica, se analizan los riesgos, se desarrolla y se evalúa.
- **RUP** (*Rational Unified Process*, Proceso Unificado): **iterativo**, **dirigido por casos de uso** y **centrado en la arquitectura**, con cuatro fases: **inicio**, **elaboración**, **construcción** y **transición**.

**Métrica v3** es la metodología de la **Administración española**. Organiza el trabajo en **procesos**:
- **PSI**: Planificación de Sistemas de Información.
- **EVS**: Estudio de Viabilidad del Sistema.
- **ASI**: Análisis del Sistema de Información.
- **DSI**: Diseño del Sistema de Información.
- **CSI**: Construcción del Sistema de Información.
- **IAS**: Implantación y Aceptación del Sistema.
- **MSI**: Mantenimiento de Sistemas de Información.

Además tiene **interfaces**, actividades que acompañan a todos los procesos: **Gestión de proyectos**, **Seguridad**, **Aseguramiento de la calidad** y **Gestión de la configuración**.

**Ágiles**: priorizan entregar software útil con frecuencia y adaptarse a los cambios. Parten del **Manifiesto Ágil** (2001), que valora más:
- a los **individuos y su interacción** que los procesos y las herramientas;
- el **software que funciona** que la documentación exhaustiva;
- la **colaboración con el cliente** que la negociación del contrato;
- la **respuesta al cambio** que seguir un plan.

**Scrum**, el marco ágil más usado, trabaja en ciclos cortos llamados **sprints** (de un mes como máximo), al final de cada uno de los cuales hay un incremento del producto que funciona.
- **Roles**: el **Product Owner** (decide qué se hace y en qué orden, para maximizar el valor del producto), el **Scrum Master** (facilita el proceso y elimina impedimentos) y los **Developers** (construyen el producto).
- **Eventos**: el **Sprint**; la **Sprint Planning** (se planifica qué se hará en el sprint); la **Daily** (reunión diaria de **15 minutos** para coordinarse); la **Sprint Review** (se **revisa el producto** con los interesados) y la **Sprint Retrospective** (el equipo **revisa cómo ha trabajado** para mejorar).
- **Artefactos**: el ***Product Backlog*** (la lista priorizada de todo lo que necesita el producto), el ***Sprint Backlog*** (lo que se ha elegido para este sprint) y el **incremento** (lo terminado).

**Otros enfoques ágiles**:
- **Kanban**: un **tablero con columnas** (pendiente, en curso, hecho) por las que avanzan las tareas, con un **límite de trabajo en curso** (**WIP**, *Work In Progress*) para no empezar más cosas de las que se pueden terminar.
- **XP** (programación extrema): **programación en parejas**, **TDD** (*Test-Driven Development*: escribir primero la prueba y luego el código que la supera), **integración continua** y **entregas pequeñas** y frecuentes.
- **Lean**: **eliminar el desperdicio**, todo lo que no aporta valor al cliente.

## Integración continua
- **Integración continua (CI)**: cada desarrollador **integra sus cambios en la rama principal con frecuencia** (varias veces al día), y cada integración lanza **automáticamente la compilación y las pruebas**. Así los fallos se detectan **cuanto antes**, cuando aún es fácil saber qué cambio los provocó.
- **Entrega continua**: además, el software queda siempre **listo para desplegar**, aunque el paso a producción se **aprueba a mano**.
- **Despliegue continuo**: va un paso más allá: si pasa todas las pruebas, **se despliega solo en producción**, sin intervención humana.

Un **pipeline** es la cadena automática de **etapas** por las que pasa cada cambio: **compilar**, **probar**, **analizar la calidad**, **empaquetar** y **desplegar**. Se define **como código** dentro del propio repositorio: el **Jenkinsfile** en Jenkins, \`.gitlab-ci.yml\` en GitLab CI y \`.github/workflows/*.yml\` en GitHub Actions.

**Herramientas**:
- Servidores de CI/CD: **Jenkins** (de código abierto y con muchísimos *plugins*), **GitLab CI/CD**, **GitHub Actions**, **Azure DevOps Pipelines**, **Bamboo** y **TeamCity**.
- Repositorios de **artefactos** (los paquetes resultantes de la compilación, listos para desplegar): **Nexus** y **Artifactory**.
- Calidad del código: **SonarQube**.
- **Infraestructura como código** (definir servidores y su configuración en ficheros, en lugar de configurarlos a mano): **Ansible** y **Terraform**.

Todo esto va de la mano de **DevOps**, una cultura que **une desarrollo y operaciones** (los que hacen el software y los que lo mantienen funcionando) para entregar **más rápido y con menos fallos**.

## Pruebas
**Niveles y tipos de prueba**:
- **Unitarias**: prueban **cada componente** (una función, una clase) por separado.
- **De integración**: prueban **las interfaces entre componentes**, que funcionen bien juntos.
- **De sistema**: prueban el sistema completo frente a los requisitos.
- **De aceptación**: las hace **el usuario** para dar su conformidad.
- **De regresión**: comprueban que **un cambio no ha roto lo que ya funcionaba**. Se repiten tras cada modificación, por eso conviene automatizarlas.
- **De rendimiento** (si responde lo bastante rápido) y **de carga** (cómo se comporta con muchos usuarios a la vez).

**Según si se mira el código**:
- **Caja blanca**: se diseñan **mirando el código por dentro**, para recorrer sus caminos y condiciones.
- **Caja negra**: solo se miran **las entradas y las salidas**, sin conocer el código, comprobando que cada entrada da el resultado esperado.

**Herramientas**:
- **JUnit**: pruebas unitarias en Java. Con \`assertThrows\` se verifica que un código **lanza la excepción** esperada.
- **Selenium**: automatiza pruebas en el **navegador**, simulando a un usuario que hace clic y escribe.
- **Cucumber**: pruebas **BDD** (*Behavior-Driven Development*), escritas en un lenguaje casi natural del tipo «Dado… Cuando… Entonces…».
- **TestLink**: **gestión** de los casos de prueba y sus resultados.
- **Avocado** y **JMeter**: pruebas automatizadas y de **carga**.
- Para la **calidad del código**: **SonarQube**, **PMD** y los ***linters*** (analizadores que señalan errores de estilo y fallos probables).

## Construcción y documentación
- **Herramientas de construcción**: compilan, gestionan las dependencias y empaquetan el proyecto. **Maven** y **Gradle** en Java (\`mvn spring-boot:run\`), **npm** en JavaScript y **dotnet** en .NET.
- **Generación de documentación** a partir de los comentarios del código: **Javadoc** (Java), **Doxygen** (C, C++ y otros) y **Swagger/OpenAPI** (para las APIs).`,
    quiz: [
      {
        q: '¿Qué hace git fetch?',
        options: [
          'Descarga y fusiona en tu rama actual',
          'Descarga del remoto y actualiza las ramas de seguimiento sin integrar nada',
          'Sube tus commits',
          'Borra el historial local',
        ],
        answer: 1,
        why: 'git pull = fetch + merge.',
      },
      {
        q: '¿En qué evento de Scrum se busca mejorar la forma de trabajar?',
        options: ['Daily', 'Sprint Review', 'Sprint Retrospective', 'Sprint Planning'],
        answer: 2,
        why: 'La retrospectiva revisa el proceso; la review revisa el producto.',
      },
      {
        q: 'Las pruebas que verifican que un cambio no rompe nada existente son…',
        options: ['unitarias', 'de regresión', 'de aceptación', 'de carga'],
        answer: 1,
        why: 'Regresión.',
      },
      {
        q: '¿Qué modelo clásico de ciclo de vida se centra en el análisis de riesgos en cada iteración?',
        options: ['Cascada', 'En V', 'En espiral', 'Incremental'],
        answer: 2,
        why: 'El modelo en espiral de Boehm.',
      },
      {
        q: 'Si cada cambio que pasa las pruebas se pone en producción automáticamente, sin aprobación manual, hablamos de…',
        options: ['Integración continua', 'Entrega continua', 'Despliegue continuo', 'Control de versiones'],
        answer: 2,
        why: 'En la entrega continua el paso a producción se aprueba a mano.',
      },
    ],
  },
];
