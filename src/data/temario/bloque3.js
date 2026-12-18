// Bloque III · Desarrollo de sistemas. Fichas de repaso propias (ver bloque1.js).

export const bloque3 = [
  {
    id: 'B3T01',
    short: 'Modelado de datos y normalización',
    title:
      'Modelado de datos, metodologías y reglas. Entidades, atributos y relaciones. Diseño de bases de datos. Diseño lógico y físico. El modelo lógico relacional. Normalización.',
    lessons: ['bd-modelo', 'bd-normalizacion', 'sql-crear', 'bd-er-metrica'],
    body: `## Fases del diseño
Diseñar una base de datos es pasar de la realidad que se quiere representar a unas tablas concretas en un SGBD. Se hace en tres fases, de lo más abstracto a lo más concreto:
1. **Diseño conceptual**: se representa la realidad con el modelo **Entidad/Relación** (propuesto por **Chen** en 1976), un diagrama que muestra qué «cosas» hay y cómo se relacionan. Es **independiente del SGBD**: no dice nada de tablas ni de Oracle o MySQL.
2. **Diseño lógico**: se traduce ese diagrama al modelo **relacional** (tablas, columnas, claves primarias y foráneas) y se **normaliza** para eliminar redundancias.
3. **Diseño físico**: se decide cómo se almacenan las tablas en un **SGBD concreto**: **índices**, **particiones** (dividir una tabla grande en trozos), espacio en disco. En esta fase, para reducir los accesos a disco, a veces se **desnormaliza** a propósito, introduciendo una **redundancia controlada** (repetir un dato para no tener que unir tablas en cada consulta).

## Modelo E/R
**Elementos y su símbolo** en el diagrama:
- **Entidad** (rectángulo): un objeto o concepto del que se quiere guardar información (Alumno, Asignatura).
- **Relación** (rombo): una asociación entre entidades (un alumno *se matricula en* una asignatura).
- **Atributo** (elipse): una propiedad de una entidad o relación (el nombre del alumno). Cada atributo toma sus valores de **un dominio**, el conjunto de valores posibles, que tiene existencia propia aunque ningún atributo lo use todavía.

Métrica v3 define la **entidad** como un **objeto, real o abstracto, acerca del cual se desea almacenar información** en la base de datos, y el atributo como una propiedad asociada a un conjunto de entidades.

**Tipos de atributo**:
- **Identificador** o clave (**subrayado**): distingue cada ocurrencia de la entidad (el DNI).
- **Compuesto**: se divide en otros (la dirección, en calle, número y código postal).
- **Multivaluado** (**doble elipse**): puede tener varios valores a la vez (los teléfonos de una persona).
- **Derivado** (elipse **discontinua**): se calcula a partir de otros (la edad, a partir de la fecha de nacimiento).

**Cardinalidad**: indica con cuántas ocurrencias de la otra entidad puede relacionarse cada una, como un par (mínimo, máximo). Por ejemplo, (0,1) significa «ninguna o una» y (1,N), «al menos una y cualquier número». El **tipo de correspondencia** se obtiene tomando el **máximo de cada lado**:
- **1:1**: un ciudadano tiene un DNI y un DNI es de un ciudadano.
- **1:N**: un departamento tiene muchos empleados, y cada empleado está en un departamento.
- **N:M**: un alumno cursa muchas asignaturas y una asignatura tiene muchos alumnos.

**Entidad débil**: es la que **depende de otra** (la entidad fuerte). Se dibuja con un **rectángulo doble** y hay dos clases:
- **Por identificación**: no puede identificarse con sus propios atributos y **necesita la clave de la entidad fuerte**. Las líneas de una factura se identifican por el número de factura más el número de línea.
- **Por existencia**: solo depende de la otra **para existir**, pero tiene **clave propia** (los familiares de un empleado, si se identifican por su DNI).

**Relación reflexiva** (o recursiva): la que une una entidad **consigo misma**: un EMPLEADO **dirige** a otros EMPLEADOS. Al pasarla a tablas, si es 1:N, se resuelve con una clave foránea que apunta **a la misma tabla** (una columna \`id_jefe\` en Empleado).

**E/R extendido** (el que usa Métrica v3) añade otras construcciones:
- **Generalización/especialización** (relación *es-un*): una entidad general (Persona) se divide en subtipos (Alumno, Profesor) que heredan sus atributos. Las dos palabras indican el sentido en que se construye: la **generalización** obtiene el **supertipo** a partir de lo que tienen en común varios subtipos, y la **especialización** parte del supertipo para crear **subtipos**, que **heredan** de él. Nunca es el supertipo el que hereda de los subtipos. Se caracteriza por dos cosas:
  - **Total o parcial**: es **total** si **toda ocurrencia del supertipo pertenece al menos a un subtipo** (toda Persona es Alumno o Profesor); **parcial** si puede haber personas que no son ninguna de las dos.
  - **Exclusiva o solapada**: es **exclusiva** si una ocurrencia solo puede estar en **un** subtipo, y **solapada** si puede estar en **varios** a la vez (un profesor que también es alumno).
- **Agregación**: tratar una relación junto con sus entidades como si fuera una entidad de nivel superior, para poder relacionarla a su vez con otras.
- **Asociación**: dos entidades de dominios independientes que se relacionan de forma coyuntural.

## Del E/R a tablas
Al pasar al modelo relacional, cada entidad se convierte en una tabla. Recuerda el vocabulario: el **grado** de una tabla es su número de **columnas** y la **cardinalidad**, su número de **filas** (una tabla de 4 columnas y 7 filas tiene grado 4 y cardinalidad 7). Las relaciones se resuelven con **claves foráneas**: una columna o grupo de columnas cuyos valores deben coincidir con la **clave primaria de otra tabla**. Según el tipo de relación:
- **1:N**: la clave primaria del lado «1» pasa como **clave foránea** a la tabla del lado «N». Por ejemplo, la tabla Empleado lleva una columna \`id_departamento\`.
- **N:M**: se crea una **tabla intermedia** cuya clave está formada por las claves de las dos entidades (la tabla Matrícula, con \`id_alumno\` e \`id_asignatura\`). Esas dos claves foráneas, **juntas, forman la clave primaria** de la tabla intermedia, y los atributos de la relación, como la nota, van en ella. Poner una clave foránea en uno de los lados solo sirve para las 1:N.
- **1:1**: la clave foránea puede ir a **cualquiera de los dos lados**; normalmente se pone en la tabla de la entidad cuya participación es **obligatoria** (la que siempre tiene pareja), para que esa columna nunca quede vacía. Si un departamento tiene siempre un director y no todo empleado dirige uno, la clave del director va en Departamento.

## Diagramas de flujo de datos (DFD)
Además de los datos guardados, Métrica v3 modela **cómo se mueven** con los **DFD**, que tienen cuatro elementos:
- **Entidad externa**: alguien o algo de fuera del sistema que envía o recibe datos (un ciudadano, otro organismo).
- **Proceso**: transforma los datos que le llegan. Un **proceso de control** es especial: no transforma datos, sino que **coordina y sincroniza las actividades de otros procesos** del diagrama.
- **Almacén**: datos **en reposo**, guardados para usarlos después (una tabla, un fichero).
- **Flujo de datos**: datos **en movimiento** entre los demás elementos. Un flujo **no puede ir directamente de un almacén a otro**, ni entre dos entidades externas: siempre tiene que pasar por un proceso.

## Normalización
La **normalización** es el proceso de organizar las tablas para **eliminar la redundancia** (datos repetidos) y las **anomalías** que provoca: si el nombre de un departamento se repite en cada empleado, cambiarlo obliga a cambiarlo en muchas filas, y es fácil que queden incoherentes.

Se basa en las **dependencias funcionales**: B **depende funcionalmente** de A cuando cada valor de A determina un único valor de B (el DNI determina el nombre). Las formas normales son niveles sucesivos:
- **1FN**: todos los valores son **atómicos** (indivisibles) y no hay **grupos repetitivos**. Una columna «teléfonos» con «600111222, 911222333» incumple la 1FN. Se arregla con una tabla Teléfono aparte, que lleva la clave de la persona como clave foránea.
- **2FN**: estar en 1FN y que todo atributo no clave tenga **dependencia funcional completa** de la clave, es decir, que dependa de **toda la clave y no de una parte**. Solo puede fallar cuando la clave es compuesta: en una tabla con clave (alumno, asignatura), una columna «nombre del alumno» depende solo de una parte de la clave, el alumno, e incumple la 2FN.
- **3FN**: estar en 2FN y que no haya **dependencias transitivas**, es decir, un atributo no clave que dependa de otro no clave. En una tabla Empleado con «departamento» y «nombre del departamento», el nombre depende del departamento, no del empleado: hay que llevarlo a otra tabla.
- **FNBC** (forma normal de Boyce-Codd): una versión más estricta de la 3FN: **todo determinante es clave candidata** (todo lo que determina a otro atributo debe poder ser clave). Dicho formalmente: para toda dependencia funcional no trivial X → Y, X es superclave. Una tabla en FNBC está también en 3FN, pero no siempre al revés.
- La **4FN** elimina las **dependencias multivaluadas** no triviales: dos hechos independientes mezclados en una tabla, como las asignaturas que da un profesor y los idiomas que habla, que obligan a repetir todas las combinaciones, y la **5FN**, las **dependencias de reunión** (información que solo se puede reconstruir uniendo tres o más tablas).

Cada forma normal **incluye las anteriores**: lo que está en 3FN también está en 2FN y en 1FN.

**Reglas de integridad del modelo relacional**:
- **Integridad de entidad**: **ningún atributo de la clave primaria puede ser nulo**, porque entonces no identificaría la fila.
- **Integridad referencial**: una clave foránea solo puede tener valores que **existan en la tabla referenciada** (o nulo, si se permite).

## Modelado dimensional (Kimball)
Es el diseño propio de los almacenes de datos para análisis (ver OLAP en el tema 6 del bloque II), propuesto por **Kimball**. No busca evitar la redundancia, sino que las consultas sean sencillas y rápidas:
- Una **tabla de hechos** central guarda las **medidas** (importes, cantidades) y está rodeada de **tablas de dimensiones** (tiempo, territorio, producto). El dibujo forma una **estrella**. Si las dimensiones se normalizan en varias tablas, se obtiene un **copo de nieve**.
- Una dimensión **outrigger** es la que cuelga de **otra dimensión**, no directamente de la tabla de hechos (por ejemplo, una dimensión «fecha de alta» enlazada desde la dimensión Cliente).

!figura estrella`,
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
    lessons: ['f-programar', 'pg-js-tipos', 'pg-js-control', 'pg-js-funciones', 'pg-java', 'pg-csharp', 'pg-lenguajes'],
    body: `## Clasificaciones de los lenguajes
**Según cómo se ejecutan**:
- **Compilados** (C, C++, Go): un **compilador** traduce todo el programa a código máquina **antes** de ejecutarlo. El resultado es rápido, pero hay que compilar para cada plataforma.
- **Interpretados** (Python, JavaScript): un **intérprete** lee el código y lo ejecuta sobre la marcha, instrucción a instrucción.
- **Java** y **C#** están a medio camino: compilan a un **código intermedio** (el **bytecode** de Java o el **IL** de .NET) que no es de ninguna máquina real. Lo ejecuta una **máquina virtual** (la JVM o el CLR), que usa un compilador **JIT** (*Just In Time*) para traducirlo a código máquina en el momento de ejecutarlo. Así el mismo programa funciona en cualquier sistema que tenga la máquina virtual. En Java, el compilador \`javac\` genera ficheros **.class** con el bytecode, y la **JVM** los ejecuta.
- Un **transpilador** traduce código fuente a **otro lenguaje de nivel parecido**, no a código máquina: por ejemplo, de **TypeScript a JavaScript**. No es «un intérprete y un compilador a la vez», que es la definición falsa que puso el examen.

**Según dónde se usan**: en el **backend** (la parte del servidor) son habituales **Go**, Java, C#, Python o PHP; en el **frontend** (lo que se ejecuta en el navegador) están JavaScript y sus frameworks, como **Angular**. **SASS** es un preprocesador de CSS y **XML** un lenguaje de marcado: ninguno de los dos es un lenguaje de programación de backend.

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
- **Compuestos**: los **vectores** o arrays (varios elementos **del mismo tipo**, accesibles por su **índice**) y los **registros** o structs (varios campos que pueden ser **de tipos distintos**, como el nombre y la edad de una persona, accesibles por su **nombre**: \`alumno.dni\`).

Los índices de un array empiezan en **0**: en Java, \`int[] v = new int[5]\` tiene las posiciones de la 0 a la 4. Acceder a \`v[5]\` **compila**, pero al ejecutarse lanza la excepción **ArrayIndexOutOfBoundsException** (índice fuera de rango).

**Detalles de Java y C# que se han preguntado**:
- En Java, \`int\` es un tipo **primitivo**: es un valor simple, no un objeto, y **no tiene métodos**. Por eso \`idAlumno.equals(id)\` **no compila** si \`idAlumno\` es \`int\` (hay que compararlo con \`==\`). Su **clase envoltorio** es \`Integer\`, que sí es un objeto.
- En C#, \`int?\` es un entero **anulable**: puede valer un número o \`null\`.
- Para guardar **fecha y hora a la vez**, Java tiene \`LocalDateTime\` (\`LocalDate\` es solo la fecha).

**Operadores**:
- **Aritméticos**: \`+\`, \`-\`, \`*\`, \`/\` y \`%\`, que es el **módulo**, el **resto** de la división entera (\`7 % 3\` vale 1).
- **Relacionales** (comparan: \`==\`, \`!=\`, \`<\`, \`>\`…) y **lógicos** (AND, OR, NOT; en Java, C o JavaScript, \`&&\`, \`||\` y \`!\`).
- **Evaluación en cortocircuito**: \`&&\` y \`||\` dejan de evaluar en cuanto saben el resultado. En \`a && b\`, si \`a\` es falso el resultado ya es falso y **\`b\` no se evalúa**; en \`a || b\`, si \`a\` es cierto, tampoco. Por eso se puede escribir \`obj != null && obj.campo > 0\` sin miedo a un error cuando \`obj\` es nulo.
- Hay que vigilar la **precedencia**, el orden en que se evalúan: la multiplicación va antes que la suma (\`2 + 3 * 4\` es 14) y AND antes que OR. Ante la duda, paréntesis.
- El **operador ternario** es un if en una sola expresión: \`cond ? a : b\` vale \`a\` si la condición es cierta y \`b\` si no.

## Control de flujo
- **Condicionales**: \`if/else\` (elige entre caminos según una condición) y \`switch\` (elige entre muchos casos según el valor de una variable). En C, Java o C++ el bloque que depende del \`if\` va entre llaves; en **Python** no hay llaves: el bloque se marca con la **sangría**, y todas sus líneas deben ir precedidas del **mismo número de espacios**.
- **Bucles**:
  - \`while\`: comprueba la condición **antes** de cada vuelta, así que puede no ejecutarse ninguna vez.
  - \`do-while\`: la comprueba **después**, así que se ejecuta **al menos una vez**.
  - \`for\`: el habitual cuando se sabe cuántas vueltas hay que dar.
  - Un bucle es **infinito** cuando su condición nunca llega a ser falsa. Hay que seguir el valor de la variable vuelta a vuelta: en \`while x<100 do (x=x+1; print x; x=x-1)\`, x sube a 1 y vuelve a 0 en cada vuelta, así que nunca llega a 100 y el programa imprime 1 sin parar.
- **Recursividad**: una función que **se llama a sí misma** para resolver un problema a partir de versiones más pequeñas del mismo (el factorial de 5 es 5 por el factorial de 4). Necesita un **caso base** que la detenga (el factorial de 0 es 1); si no lo tiene, se llama indefinidamente hasta **desbordar la pila** de llamadas (*stack overflow*).

## Subprogramas y parámetros
Un subprograma es un bloque de código con nombre que se puede llamar desde otras partes del programa.
- Un **procedimiento** realiza una tarea y **no devuelve valor**.
- Una **función** **devuelve un valor**, y por eso puede usarse **dentro de una expresión** (\`total = precio * iva(producto)\`).
- Lenguajes como C++, Java o C# permiten declarar en el mismo ámbito **varias funciones con el mismo nombre** y distintos parámetros (en número o en tipo): son **funciones sobrecargadas**, y el compilador elige cuál llamar según los argumentos.

**Paso de parámetros**:
- **Por valor**: el subprograma recibe una **copia** del dato; si lo modifica, el original no cambia.
- **Por referencia**: recibe el **original** (su dirección en memoria); los cambios afectan a la variable de quien llama, así que el parámetro sirve de **entrada y salida**.

## Estructura de un programa
Casi todos los programas, sea cual sea el lenguaje, se ordenan en las mismas partes:
1. **Cabecera e importaciones**: el nombre del programa o del paquete y las **bibliotecas** que usa (\`import\` en Java y Python, \`using\` en C#, \`#include\` en C).
2. **Declaraciones**: las **constantes**, los **tipos** propios (registros, clases) y, si las hay, las **variables globales**, visibles desde todo el programa. Las **locales** se declaran dentro de cada subprograma y solo existen mientras se ejecuta.
3. **Subprogramas**: las funciones y procedimientos.
4. **Programa principal**, el **punto de entrada**, donde empieza la ejecución y desde donde se llama a lo demás. En C es la función \`main\`; en Java, el método \`public static void main(String[] args)\` de una clase; en C#, \`static void Main\`. En los lenguajes de *script*, como Python o JavaScript, no hace falta: el fichero se ejecuta de arriba abajo (en Python se suele proteger el arranque con \`if __name__ == "__main__":\`, que solo se cumple cuando el fichero se ejecuta directamente y no cuando se importa).

Los **comentarios** (\`//\` y \`/* */\` en C, Java y JavaScript; \`#\` en Python) no se ejecutan: explican el código a quien lo lee.

## Asincronía e importaciones
Una operación **asíncrona** es la que tarda (leer un fichero, llamar a una API) y no bloquea el programa mientras tanto: el programa sigue con otras cosas y recoge el resultado cuando llega.
- **C#**: un método asíncrono se declara \`async\` y devuelve \`Task\` (si no devuelve nada) o \`Task<T>\` (si devuelve un valor de tipo T). Dentro, \`await\` espera el resultado sin bloquear el hilo.
- **JavaScript**: una **Promesa** representa un valor que llegará en el futuro. Se puede usar con \`.then()\` o con \`async/await\`. Ejemplo típico: \`fetch(url).then(r => r.json())\` pide una URL y, cuando llega la respuesta, la convierte de JSON.
- **Python**: \`import tensorflow as tf\` es la forma de **importar una librería con un alias**, para escribir \`tf.algo\` en lugar del nombre completo.

**Colecciones en Python**: una **lista** va entre corchetes (\`[27, 36, 12]\`) y sus posiciones empiezan a contar en **0**; un **diccionario** guarda pares **clave: valor** entre llaves (\`{'nombre': 'Sandra', 'notas': [27, 36, 12]}\`), y a cada valor se llega escribiendo su clave entre corchetes. Por eso \`opositor['notas'][1]\` vale **36**: \`['notas']\` devuelve la lista y \`[1]\` su **segundo** elemento. La notación con punto (\`opositor.notas\`) es la de los atributos de un objeto, no la de un diccionario.

**El ecosistema de Python**, que se mezcla en las opciones: **Django** y **Flask** son *frameworks* de desarrollo **web**; **NumPy** (cálculo numérico con matrices) y **pandas** (tablas de datos) son de análisis; **TensorFlow**, **Keras**, **PyTorch** y **scikit-learn** son de *machine learning* (se explican en el tema 6 del bloque II); y **pip** es el **gestor de paquetes** con el que se instala todo lo anterior.`,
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
    lessons: ['sql-select', 'sql-filtros', 'sql-modificar', 'sql-crear', 'sql-join', 'sql-agrupar', 'sql-subconsultas', 'sql-transacciones', 'sql-fabricantes'],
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

**Los sublenguajes de SQL** (explicados en la ficha de SGBD, tema 5 del bloque II): el **DDL** (*Data Definition Language*) define las estructuras (\`CREATE\`, \`ALTER\`, \`DROP\`, \`TRUNCATE\`); el **DML** (*Data Manipulation Language*: de **manipulación**, no «Manager») trabaja con los datos (\`SELECT\`, \`INSERT\`, \`UPDATE\`, \`DELETE\`); el **DCL** da y quita permisos (\`GRANT\`, \`REVOKE\` y, en SQL Server, \`DENY\`), y el **TCL** controla las transacciones (\`COMMIT\`, \`ROLLBACK\`, \`SAVEPOINT\`). Algunos autores separan \`SELECT\` en un **DQL** (*Data Query Language*), pero en la clasificación clásica que sigue el examen **\`SELECT\` es DML**.

**Tres formas de borrar** que se confunden mucho:
- \`DROP TABLE\`: borra la **tabla entera**, estructura y datos. Es DDL.
- \`TRUNCATE\`: **vacía todos los datos** pero deja la tabla. Es DDL y no admite WHERE.
- \`DELETE\`: borra **filas**, y admite WHERE para elegir cuáles. Es DML.

**Modificar una tabla ya creada**: \`ALTER TABLE\` cambia su estructura. Sirve para añadir una columna (\`ALTER TABLE Alumno ADD email VARCHAR(100)\`) o una restricción con nombre: \`ALTER TABLE ALUMNO ADD CONSTRAINT dni_unique UNIQUE (dni);\` impide que se repita el DNI. Darle nombre a la restricción permite quitarla después con \`DROP CONSTRAINT dni_unique\`. Cuidado con las opciones parecidas: \`CREATE INDEX\` acelera las búsquedas pero **no impide duplicados**, y convertir el DNI en **clave primaria** no tiene sentido si la tabla ya tiene la suya (\`id_alumno\`).

**Tipos de datos** que aparecen en los enunciados: \`INT\` y **\`BIGINT\`** (enteros; BIGINT admite valores mucho mayores, por eso se usa en identificadores), \`VARCHAR(n)\` (texto de **longitud variable**, hasta n caracteres), \`CHAR(n)\` (texto de **longitud fija**: un DNI ocupa siempre 9), \`DECIMAL(p,s)\` (números exactos, como importes) y \`DATE\` o \`TIMESTAMP\` (fechas). La sintaxis de creación es siempre \`CREATE TABLE nombre (columna tipo, …);\`: ni «CREATE NEW TABLE», ni \`AS\` antes del paréntesis (\`CREATE TABLE … AS SELECT\` existe, pero sirve para crear una tabla **a partir de una consulta**).

**Actualizar con una expresión**: el valor nuevo puede calcularse a partir del antiguo. \`UPDATE Ejercicio SET Duracion = Duracion * 1.1\` sube un **10 %** la duración de **todas** las filas, porque no hay WHERE. La forma es siempre \`UPDATE tabla SET columna = valor [WHERE …]\`: no lleva \`TABLE\`, ni \`FROM\` detrás del SET, ni operadores como \`*=\`.

**Identificadores que se numeran solos**: para no inventar a mano el número de cada fila, la base de datos puede generarlo. En **MySQL** se declara con **\`AUTO_INCREMENT\`** (\`id INT NOT NULL PRIMARY KEY AUTO_INCREMENT\`), en **SQL Server** con **\`IDENTITY(1,1)\`** (empieza en 1 y suma 1) y en Oracle o el estándar con \`GENERATED … AS IDENTITY\` o con una **secuencia**. Si el contador se desajusta (por ejemplo, tras pruebas en preproducción), SQL Server lo revisa con **\`DBCC CHECKIDENT('Tabla')\`**: compara el valor actual con el máximo de la columna y, si hace falta, lo corrige. Con la opción \`NORESEED\` **solo informa**, sin cambiar nada, y con \`RESEED, n\` lo fija en n. «DBCC RESETIDENT» no existe.

## Consultas
**JOIN** (unir tablas por una columna común):
- \`INNER JOIN\` devuelve **solo las filas que casan en ambas tablas**: los alumnos que tienen alguna matrícula.
- \`LEFT JOIN\` devuelve **todas las filas de la tabla de la izquierda**, casen o no; donde no hay pareja, las columnas de la otra tabla salen a \`NULL\`. Así salen también los alumnos sin matrícula.
- \`CROSS JOIN\` hace el **producto cartesiano**: cada fila de una tabla con cada fila de la otra.

!figura joins

**Combinar resultados**: \`UNION\` junta las filas de dos consultas y **quita los duplicados**; \`UNION ALL\` los **conserva** y por eso es más rápido. En los dos casos las consultas deben devolver el **mismo número de columnas**, con tipos compatibles. Dentro de una sola consulta, \`SELECT DISTINCT provincia\` **quita las filas repetidas** del resultado (cada provincia sale una vez).

**Los nulos**. \`NULL\` significa «valor desconocido», y comparar con él usando \`=\` da **desconocido**, nunca verdadero: \`WHERE email = NULL\` **no devuelve ninguna fila**. Para buscar nulos se escribe \`WHERE email IS NULL\` (o \`IS NOT NULL\`).

**Funciones de agregado**: resumen muchas filas en un valor: **COUNT** (cuenta), **SUM** (suma), **AVG** (media), **MAX** y **MIN**. Con **GROUP BY** se calculan por grupos (el número de alumnos *por* provincia). Ojo con los nulos: \`COUNT(*)\` cuenta **todas las filas**, pero \`COUNT(email)\` cuenta solo las que tienen el email **no nulo**; SUM, AVG, MAX y MIN también **ignoran los nulos**. \`COUNT(DISTINCT provincia)\` cuenta los valores distintos.

Para filtrar esos grupos se usa **HAVING**, no WHERE. La diferencia: **WHERE filtra filas antes de agrupar** y **HAVING filtra los grupos después**. Por ejemplo:
\`\`\`
SELECT provincia, COUNT(*) FROM Alumno
WHERE activo = 1
GROUP BY provincia
HAVING COUNT(*) > 10;
\`\`\`
devuelve las provincias con más de 10 alumnos activos.

**Subconsultas**: una consulta dentro de otra. Se usa \`WHERE id IN (SELECT …)\` cuando la subconsulta devuelve varios valores, y \`= (SELECT …)\` solo si devuelve **un único valor**. \`EXISTS (SELECT …)\` es verdadero si la subconsulta devuelve **al menos una fila**; no mira qué columnas trae, por eso se suele escribir \`SELECT 1\`. Por ejemplo, \`WHERE EXISTS (SELECT 1 FROM Matricula m WHERE m.id_alumno = a.id)\` lista los alumnos con alguna matrícula. \`NOT EXISTS\` es lo contrario.

**Orden lógico de ejecución**: aunque se escribe empezando por SELECT, el SGBD evalúa las cláusulas en este orden:

FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY

Esto explica, por ejemplo, por qué en el WHERE no se puede usar un alias definido en el SELECT: cuando se evalúa el WHERE, el SELECT aún no se ha ejecutado. En cambio, **ORDER BY** va después del SELECT y **sí** puede usar el alias.

**Las primeras N filas**: cada SGBD lo escribe a su manera: \`SELECT TOP(10) …\` en **SQL Server**, \`LIMIT 10\` al final en **MySQL** y PostgreSQL, y \`FETCH FIRST 10 ROWS ONLY\` en el estándar y en Oracle. Siempre van con un **ORDER BY** que diga cuáles son «las primeras». Los **10 últimos usuarios dados de alta** son los de fecha **más reciente**, así que se ordena de forma **descendente**: \`SELECT TOP(10) Nombre FROM Usuarios ORDER BY FechaCreacion DESC\`. Con \`ASC\` (el orden por defecto) saldrían los diez más antiguos, y un WHERE con una fecha concreta no garantiza que sean los últimos.

**Condiciones dentro del SELECT: CASE**. Para mostrar un texto u otro según el valor de una columna se usa \`CASE\`, que es SQL estándar (ANSI):
\`\`\`
SELECT IdProceso,
  CASE IdFormaAcceso WHEN 'L' THEN 'Ingreso Libre'
                     WHEN 'P' THEN 'Promoción Interna' END AS FormaAcceso
FROM Proceso;
\`\`\`
Se cierra siempre con \`END\` y admite un \`ELSE\` para el resto de valores. Las alternativas que salen como opciones falsas son propias de un fabricante o inventadas: \`IIF(…)\` es de SQL Server, \`DECODE\` de Oracle, y \`IF … ENDIF\` o \`SWITCH\` no son SQL estándar. El \`AS\` da un **alias**, un nombre para la columna calculada (también se usa con las tablas: \`FROM Alumno a\`).

**Vistas**: una **vista** es una **consulta guardada con nombre** que se usa como si fuera una tabla, aunque **no guarda datos propios**: cada vez que se consulta, se ejecuta su SELECT. Sirven para simplificar consultas complejas y para la **seguridad** (se da permiso sobre una vista que enseña solo algunas columnas, no sobre la tabla). Se crean con \`CREATE VIEW nombre AS SELECT …\` y se borran con \`DROP VIEW\`. Por ejemplo, cuántos expedientes ha tramitado cada usuario:
\`\`\`
CREATE VIEW ExpTramitados AS
SELECT IdUsuarioTramitador, COUNT(IdExpediente) AS Total
FROM Expedientes GROUP BY IdUsuarioTramitador;
\`\`\`
Es la regla de oro del GROUP BY: **toda columna del SELECT que no esté dentro de una función de agregado tiene que aparecer en el GROUP BY**. Por eso \`SELECT IdUsuarioTramitador, IdExpediente … GROUP BY IdUsuarioTramitador\` es incorrecto, un \`COUNT\` sin GROUP BY da un único total de toda la tabla y \`SUM(IdExpediente)\` sumaría identificadores en vez de contarlos. (En SQL Server, las columnas calculadas de una vista necesitan además un alias, como \`AS Total\`.)

## Restricciones e índices
Las **restricciones** son reglas que el SGBD obliga a cumplir a los datos:
- **PRIMARY KEY**: identifica cada fila; no admite repetidos ni nulos.
- **FOREIGN KEY … REFERENCES**: la columna solo admite valores que existan en la clave de otra tabla. Se puede indicar qué pasa si se borra la fila referenciada:
  - \`ON DELETE CASCADE\`: se **borran también** las filas que la referencian (al borrar un alumno, sus matrículas).
  - \`ON DELETE SET NULL\`: la clave foránea de esas filas se **pone a nulo**.
  - \`RESTRICT\`: **impide** el borrado de inmediato.
  - \`NO ACTION\` (la opción por defecto): también acaba en error si quedan filas que la referencian, pero lo comprueba después (y, si la restricción es diferible, al final de la transacción).
- **UNIQUE**: no admite repetidos (y además crea un índice).
- **NOT NULL**: obligatorio. **CHECK**: debe cumplir una condición. **DEFAULT**: el valor que se pone si no se indica ninguno.

Un **índice** (\`CREATE INDEX\`) es una estructura auxiliar, como el índice de un libro, que **acelera las búsquedas** por esa columna (a cambio de ralentizar un poco las escrituras). Un índice normal **no impide duplicados**: para eso está UNIQUE.

## Transacciones y permisos
- \`COMMIT\` **confirma** los cambios de la transacción y los hace definitivos. \`ROLLBACK\` los **deshace**, hasta el inicio de la transacción o hasta un \`SAVEPOINT\` (un punto intermedio marcado antes). En Oracle, por ejemplo, \`SAVEPOINT antes_borrado\` define ese **punto de salvaguarda** dentro de la transacción y \`ROLLBACK TO SAVEPOINT antes_borrado\` deshace solo lo hecho después de él: **la transacción sigue abierta** y lo anterior al punto se mantiene. Un \`ROLLBACK\` sin más deshace toda la transacción, y \`RELEASE SAVEPOINT\` elimina el punto sin deshacer nada.
- El **nivel de aislamiento** de cada transacción decide qué anomalías de concurrencia evita (están explicadas en la ficha de SGBD, tema 5 del bloque II): las lecturas **sucias**, las **no repetibles** y las **fantasma**. **REPEATABLE READ** protege contra la sucia y la no repetible, **pero no contra la fantasma**; solo **SERIALIZABLE** evita las tres. Las «lecturas hundidas» no existen.
- \`GRANT\` concede permisos, \`REVOKE\` los retira y \`DENY\` (propio de T-SQL, el SQL de SQL Server) los deniega expresamente. Son **DCL**. Con \`GRANT SELECT ON Alumno TO ana WITH GRANT OPTION\`, ana recibe el permiso y además **puede concedérselo a otros**; si después se le retira con \`REVOKE … CASCADE\`, se retira también a quienes lo recibieron de ella.
- En **Oracle**, un usuario se crea con \`CREATE USER nombre IDENTIFIED BY clave;\`.
- En **MySQL**, los usuarios están en la tabla \`mysql.user\`, y se listan con \`SELECT user, host FROM mysql.user\`.

## Procedimientos almacenados y disparadores
- **Procedimiento almacenado**: un bloque de código **guardado dentro del SGBD**, con nombre y parámetros, que se invoca con \`CALL\` o \`EXEC\`. Sirve para centralizar lógica en la base de datos y reducir el tráfico con la aplicación. **SQL Server** distingue cuatro tipos: **definidos por el usuario**, **temporales** (locales, con el nombre empezado por #, y globales, por ##), **del sistema** (los que trae el propio SGBD, con prefijo sp_) y **extendidos** (rutinas externas en DLL, hoy en desuso).
- **Disparador (trigger)**: un código que **se ejecuta solo, automáticamente**, cuando ocurre un evento (**INSERT, UPDATE o DELETE**) sobre una tabla, **antes** (**BEFORE**) o **después** (**AFTER**) de la operación. Se usa, por ejemplo, para guardar un registro de auditoría de cada cambio. Sintaxis ANSI: \`CREATE TRIGGER nombre BEFORE UPDATE ON tabla …\`, o \`BEFORE UPDATE OF columna ON tabla\` si solo interesa el cambio de una columna concreta (por ejemplo, \`CREATE TRIGGER Validar_salario BEFORE UPDATE OF Salario ON Empleados\`). La tabla va siempre tras **ON**, no tras «OF TABLE» ni «IN». Si el trigger falla, **se cancela automáticamente la operación que lo disparó**, sin necesidad de programarlo.
- **SQL Server** tiene tres tipos de desencadenadores: **DML** (saltan con INSERT, UPDATE o DELETE), **DDL** (con CREATE, ALTER o DROP) y de **LOGON** (al iniciar sesión un usuario).

**El lenguaje procedimental de cada SGBD**: SQL por sí solo no tiene variables, condiciones ni bucles, así que cada fabricante lo amplía con un lenguaje **procedimental** en el que se escriben los procedimientos almacenados y los disparadores. El de **Oracle** es **PL/SQL**: mezcla sentencias SQL con variables, \`IF\`, bucles y tratamiento de excepciones, y su código se **guarda compilado dentro de la base de datos**. El de **SQL Server** es **Transact-SQL** (T-SQL) y el de PostgreSQL, **PL/pgSQL**. FORTRAN y COBOL son lenguajes de programación generales, no de un SGBD.

Dentro de un procedimiento se usan **variables** (\`DECLARE\`), **parámetros** de entrada y de salida (IN y OUT), instrucciones de control de flujo y **cursores**: un **cursor** recorre **fila a fila** el resultado de una consulta (se abre, se lee cada fila con \`FETCH\` y se cierra), para tratar cada una por separado.

**Ventajas e inconvenientes de los procedimientos**: mejoran el rendimiento (ya están compilados y viajan menos datos por la red), centralizan las reglas de negocio en un solo sitio y refuerzan la seguridad (se da permiso para **ejecutar** el procedimiento, no sobre las tablas). A cambio, atan la aplicación a un SGBD concreto, porque cada uno usa su propio lenguaje.

## Funciones de cadena
Cada SGBD trae funciones para trabajar con textos. En **Oracle**, \`INSTR(cadena, subcadena, inicio, aparición)\` devuelve la **posición** en que aparece la subcadena, empezando a buscar en la posición *inicio* y contando la aparición número *aparición*. Por ejemplo, en \`INSTR('Corporate Floor', 'or', 3, 2)\`, «or» está en las posiciones 2, 5 y 14; buscando desde la 3, la primera aparición es la 5 y la **segunda, la 14**. Las posiciones empiezan a contar en 1. Las consultas que no leen ninguna tabla se hacen en Oracle sobre la tabla ficticia **DUAL**.

## SQL desde los programas
Una aplicación no habla directamente con la base de datos, sino a través de una **interfaz estándar de conectividad**. Así puede cambiar de SGBD cambiando solo el **driver**, el componente que traduce sus llamadas al protocolo de cada fabricante:
- **ODBC** (*Open Database Connectivity*): la interfaz estándar creada por Microsoft, válida para cualquier lenguaje y cualquier SGBD que tenga un driver ODBC.
- **JDBC** (*Java Database Connectivity*): su equivalente para **Java** (sus cuatro tipos de driver están en el tema 5).
- **SQL embebido**: sentencias SQL escritas **dentro del código** de un lenguaje anfitrión (C, COBOL), que un **precompilador** convierte en llamadas a la base de datos antes de compilar.

Cuando la sentencia se construye mientras el programa se ejecuta (por ejemplo, juntando textos que escribe el usuario), se habla de **SQL dinámico**. Es justo lo que abre la puerta a la **inyección SQL**: si el usuario escribe \`100 OR 1=1\` en un campo y el programa lo pega tal cual en \`WHERE numero = …\`, la condición pasa a ser **siempre cierta** y la consulta devuelve todos los registros. Se evita con **consultas parametrizadas** (el \`PreparedStatement\` de Java), que tratan lo que escribe el usuario siempre como un dato y nunca como código SQL.`,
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

La agregación y la composición son los dos tipos especiales de asociación de UML; la «dispersión», que apareció como opción falsa, no lo es. En la **generalización**, la subclase hereda las **propiedades, el comportamiento y las relaciones** de la superclase, y puede añadir los suyos.

**Visibilidad**: en un diagrama de clases, el símbolo delante de cada atributo o método indica quién puede usarlo: **+** público (*public*), **−** **privado** (*private*, solo la propia clase), **#** protegido (*protected*, la clase y sus subclases) y **~** de paquete (*package*).
**Constructores**: un **constructor** es un método especial que se ejecuta **al crear el objeto** (con \`new\`) para darle sus valores iniciales. Se llama **igual que la clase**, no devuelve nada y puede estar sobrecargado (varios constructores con parámetros distintos).

**Herencia simple y múltiple**: en la **herencia múltiple** una clase hereda de **varias** superclases a la vez. **C++** y **Python** la permiten; **Java** y **C#** no (una clase solo puede extender **una**), para evitar ambigüedades cuando dos padres tienen un método con el mismo nombre, pero a cambio permiten implementar **varias interfaces**.

**Ventajas de la orientación a objetos**:
- **Reutilización**: una clase bien hecha se usa en muchos programas, y la herencia y la composición permiten construir clases nuevas a partir de las que ya existen.
- **Mantenimiento más sencillo**: la **encapsulación** oculta los detalles internos de cada clase, así que un cambio dentro de ella no obliga a tocar el resto del programa.
- **Modularidad**: el programa se divide en piezas independientes que se pueden programar y probar por separado, y repartir en un equipo.
- **Extensibilidad**: gracias al **polimorfismo**, se añaden comportamientos nuevos (una subclase más) sin cambiar el código que ya usa la clase base.
- **Cercanía al problema**: las clases representan cosas del mundo real (Alumno, Matrícula), y eso hace el diseño más fácil de entender.

**Inconvenientes**:
- **Más difícil de aprender y de diseñar bien**: hay que decidir las clases y sus relaciones antes de programar.
- **Más consumo de recursos**: los objetos ocupan más memoria y las llamadas a métodos que se resuelven al ejecutar son algo más lentas que en la programación estructurada.
- **Jerarquías de herencia rígidas**: una subclase depende de todos los detalles de su superclase, así que una herencia muy profunda acopla mucho el código. Por eso se aconseja **preferir la composición a la herencia**.
- **Sobrediseño**: para un programa pequeño, montar clases e interfaces puede ser más complicado que el propio problema.

## Diseño modular: acoplamiento y principios
Un buen diseño busca **alta cohesión** (cada módulo hace una sola cosa bien definida) y **bajo acoplamiento** (los módulos dependen poco unos de otros). Los tipos de **acoplamiento**, del mejor (más débil) al peor (más fuerte):
- **De datos**: los módulos se pasan solo **parámetros simples**.
- **De control**: uno pasa al otro un **indicador** (un *flag*) que decide qué debe hacer.
- **Común**: varios módulos **comparten una estructura global de datos**; un cambio en ella afecta a todos.
- **De contenido**: un módulo accede directamente **al interior** de otro.

Los principios **SOLID** resumen cómo lograrlo en orientación a objetos: **S**, responsabilidad única (cada clase, una sola razón para cambiar); **O**, abierto/cerrado (abierto a la extensión, cerrado a la modificación: se añade comportamiento nuevo con subclases, interfaces o composición **sin tocar el código que ya funciona**; lo formuló Bertrand Meyer en 1988); **L**, sustitución de Liskov (los objetos de una subclase deben poder usarse donde se espera su superclase **sin alterar el correcto funcionamiento** del programa); **I**, segregación de interfaces (mejor varias interfaces pequeñas que una enorme, para que ninguna clase dependa de métodos que no usa); y **D**, **inversión de dependencias** (*Dependency Inversion Principle*, **DIP**): las clases de alto nivel **no deben depender de las de bajo nivel, sino ambas de abstracciones** (interfaces).

Los patrones **GRASP** (*General Responsibility Assignment Software Patterns*) son pautas generales para **asignar responsabilidades** a las clases: el **experto** en información (la responsabilidad va a la clase que tiene los datos), el **creador**, el **controlador**, el **bajo acoplamiento** y la **alta cohesión**, entre otros.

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
- **Estados** (o **máquina de estados**): los estados por los que pasa un objeto a lo largo de su vida y las **transiciones** que provocan los eventos (una solicitud: presentada, en trámite, resuelta).
- De **interacción**: el de **secuencia**, que muestra la interacción entre objetos o participantes mediante los **mensajes** que se intercambian, **ordenados en el tiempo** (de arriba abajo), y el de **comunicación** (o colaboración), que muestra los mismos mensajes poniendo el foco en qué objetos están conectados. En **Métrica v3**, el **diagrama de interacción** es el que **describe en detalle un escenario concreto de un caso de uso**.

**Versión**: UML lo mantiene el **OMG** (*Object Management Group*) y su última versión es la **2.5** (la revisión 2.5.1, de 2017). «UML 3.0» no existe.

**Multiplicidad**: en un diagrama de clases, los números de cada extremo de una asociación dicen **cuántos objetos de esa clase** se relacionan con **uno** de la otra: \`1\` (exactamente uno), \`0..1\` (ninguno o uno), \`0..*\` o \`0..N\` (cualquier número, incluso ninguno) y \`1..*\` (al menos uno). Se escribe **junto a la clase que se cuenta**. Por ejemplo, si cada solicitud de representación es para **un** trámite y un trámite puede tener **cualquier número** de solicitudes, junto a Trámite va **1** y junto a Solicitud va **0..N**.

Tres diagramas estructurales que salen juntos en las opciones: el de **componentes** muestra cómo se divide el software en **componentes y las dependencias** entre ellos; el de **despliegue**, el **hardware** (los nodos) y qué componentes se ejecutan en cada uno; y el de **objetos**, una vista de la estructura **en un momento concreto**. Para representar un **flujo de acciones** entre participantes (autenticarse, firmar, guardar, registrar y emitir un justificante, en ese orden) se usa el de **secuencia**; el de entidad/relación no es de UML.

## Patrones de diseño (GoF)
Un **patrón de diseño** es una solución probada a un problema de diseño que se repite. Los clásicos son los **23 patrones** del libro de 1994 de la «banda de los cuatro» (**GoF**, *Gang of Four*), agrupados en tres familias:

**Creacionales** (cómo se crean los objetos):
- **Singleton**: garantiza que una clase tenga **una sola instancia** y da un punto de acceso global a ella (por ejemplo, la configuración de la aplicación). Se consigue con un **constructor privado** y un **método estático** que devuelve siempre la misma instancia.
- **Factory Method**: deja que las **subclases decidan** qué clase concreta se instancia. Sirve para crear objetos de **un mismo tipo**, mientras que Abstract Factory crea objetos de **una misma familia**.
- **Abstract Factory**: crea **familias de objetos relacionados** sin indicar sus clases concretas.
- **Builder**: construye un objeto complejo **paso a paso**.
- **Prototype**: crea objetos **clonando** uno existente.

**Estructurales** (cómo se combinan clases y objetos):
- **Adapter**: **convierte la interfaz** de una clase en otra que el cliente espera, como un adaptador de enchufe.
- **Composite**: compone objetos **en árbol** y permite tratar igual a un elemento suelto que a un grupo (una carpeta y un fichero se manejan con las mismas operaciones).
- **Decorator**: **añade responsabilidades a un objeto de forma dinámica**, envolviéndolo, sin modificar su clase.
- **Facade** (fachada): ofrece una **interfaz simplificada** a un subsistema complejo.
- **Proxy**: un objeto que **sustituye a otro**, con **su misma interfaz**, y controla el acceso a él (por ejemplo, para cargarlo solo cuando hace falta).
- **Bridge** (puente): **separa una abstracción de su implementación** para que las dos puedan cambiar por separado.

Para no confundir los que envuelven a otro objeto: **Adapter** **cambia** la interfaz para que encajen dos clases incompatibles; **Decorator** **mantiene** la interfaz y añade responsabilidades; **Proxy** mantiene la interfaz y **controla el acceso**, y **Facade** pone una puerta sencilla delante de **muchas** clases.

**De comportamiento** (cómo se reparten las responsabilidades y se comunican los objetos):
- **Observer**: cuando un objeto cambia, **notifica** automáticamente a todos los que se han **suscrito**, con **bajo acoplamiento** (el objeto observado no necesita conocer a sus observadores en detalle).
- **Strategy**: define una familia de **algoritmos**, encapsula cada uno y los hace **intercambiables**, de modo que se puede elegir cuál usar en tiempo de ejecución sin tocar a los clientes (por ejemplo, distintos cálculos de un baremo).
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
    lessons: ['jk-plataformas', 'jk-equivalencias', 'jk-maven', 'jk-dotnet', 'jk-java-codigo', 'jk-dotnet-codigo', 'pg-java', 'pg-csharp', 'pg-lenguajes'],
    body: `## Java / Jakarta EE
**Cómo se ejecuta Java**:
- El código fuente se compila a **bytecode**, un código intermedio que ejecuta la **JVM** (*Java Virtual Machine*, máquina virtual de Java). Por eso un programa Java funciona en cualquier sistema que tenga JVM.
- El **JIT** (*Just In Time*) **compila ese bytecode a código máquina** mientras el programa se ejecuta, para que vaya más rápido.
- El **recolector de basura** (*garbage collector*) **libera automáticamente** la memoria de los objetos que ya no se usan, sin que el programador tenga que hacerlo.
- El **JDK** (*Java Development Kit*) es el kit **para desarrollar** (incluye el compilador \`javac\`); el **JRE** (*Java Runtime Environment*) es solo lo necesario **para ejecutar**.

**Detalles del lenguaje Java que han caído**:
- Una clase declarada **\`abstract\`** puede **no estar implementada o estarlo de forma incompleta** (con métodos abstractos, sin cuerpo). **No se puede instanciar**, pero sí extender: sus subclases completan lo que falta.
- Una clase indica las interfaces que implementa con la cláusula **\`implements\`**, y puede implementar **varias** separadas por comas (\`class Gato extends Animal implements Comparable, Serializable\`). Con \`extends\` se hereda de una sola clase.
- Una clase **\`final\`** **no puede tener subclases** (String es un ejemplo); un método \`final\` no puede sobrescribirse y una variable \`final\` no puede reasignarse. No confundir con \`abstract\`: la que **no se puede instanciar** es la abstracta.
- Desde **Java 8**, una **interfaz** puede incluir **métodos \`default\`** (con cuerpo, que las clases heredan si no los redefinen) y **métodos \`static\`**. Sus atributos siguen siendo **constantes** (\`public static final\`) y no puede tener constructores.
- **Excepciones**: las **comprobadas** (*checked*, como \`IOException\`: subclases de \`Exception\` que no lo son de \`RuntimeException\`) **obligan a capturarlas con \`try/catch\` o a declararlas con \`throws\`**; si no, el código no compila. Las **no comprobadas** (\`RuntimeException\`, como \`NullPointerException\`) no lo exigen, y los **\`Error\`** son fallos graves de la JVM.
- El operador **\`^\`** no es la potencia, sino el **XOR bit a bit**: con \`x = 6\` (110 en binario) e \`y = 3\` (011), \`x ^ y\` da 101, es decir, **5**. La potencia se calcula con \`Math.pow\`.
- **Modificadores de acceso**, de más abierto a más cerrado: **\`public\`** (accesible desde **cualquier** clase), **\`protected\`** (desde el mismo paquete y desde las subclases), **sin modificador** (solo desde el mismo **paquete**) y **\`private\`** (solo desde la propia clase). Para que cualquier otro objeto lea un atributo **directamente**, sin getters ni setters, tendría que ser \`public\`; lo recomendable, por la encapsulación, es \`private\` con métodos de acceso.
- **Colecciones** (paquete \`java.util\`): **\`List\`** guarda los elementos **en orden y admite repetidos** (ArrayList); **\`Set\`** **no admite duplicados** (HashSet, o TreeSet si se quieren ordenados); **\`Map\`** guarda pares **clave-valor** (HashMap); y **\`Stack\`** es una pila. **\`Collection\`** es la interfaz raíz de List y Set y, por sí sola, no impide duplicados.
- **Streams** (desde Java 8): procesan una colección **encadenando operaciones**. \`asientos.stream().filter(a -> a.getAñoPresentacion() == 2026).count()\` cuenta los asientos de 2026: \`stream()\` crea el flujo, \`filter\` se queda con los elementos que cumplen la condición (escrita como una **lambda**, \`parámetro -> expresión\`) y \`count()\` los cuenta. Otras operaciones: \`map\` (transformar cada elemento), \`sorted\` y \`collect\` (reunir el resultado en una lista). Las colecciones no tienen métodos \`collection()\`, \`list()\` ni \`set()\`, y contar no es \`sum()\`.
- **\`StringBuilder\`**: en Java los \`String\` son **inmutables**, de modo que cada concatenación con \`+\` crea un objeto nuevo. En un bucle que junta miles de cadenas eso es muy lento; **\`StringBuilder\`** (de \`java.lang\`) va añadiendo sobre **un mismo búfer modificable** (\`sb.append(texto)\`) y al final \`sb.toString()\` da el resultado.

**Jakarta EE** es el nuevo nombre de **Java EE**, la plataforma de Java para aplicaciones empresariales (servidores, web, servicios), desde que pasó a la Fundación Eclipse. Con **Jakarta EE 9** el espacio de nombres de sus API cambió de **\`javax.*\`** a **\`jakarta.*\`** (por ejemplo, \`jakarta.servlet\` o \`jakarta.persistence\`), así que migrar una aplicación antigua obliga a cambiar los \`import\`. Sus piezas principales:
- **Componentes web**: los **Servlets** (clases Java que reciben peticiones HTTP en métodos como \`doGet\` o \`doPost\` y generan la respuesta; los ejecuta un **contenedor web**, como Tomcat, que gestiona su ciclo de vida, y sobre ellos se construyen JSP, JSF o JAX-RS), las **JSP** (páginas HTML con código Java incrustado) y **JSF** (un framework de interfaces web basado en componentes).
- **Lógica de negocio**: los **EJB** (*Enterprise JavaBeans*, componentes cuyo contenedor gestiona por ellos las transacciones y la seguridad) y **CDI** (inyección de dependencias: el contenedor crea los objetos que una clase necesita y se los proporciona).
- **Servicios web**: **JAX-RS** para servicios **REST** y **JAX-WS** para servicios **SOAP**. **JAXB** **convierte XML en objetos Java** y al revés.
- **Persistencia: JPA** (*Jakarta Persistence*). Es un **ORM** (*Object-Relational Mapping*): permite trabajar con objetos Java y se encarga de guardarlos en tablas, sin escribir SQL a mano.
  - Una **entidad** es una clase que representa una **tabla**, y cada instancia es una **fila**.
  - JPA es solo una especificación: necesita un **proveedor** que la implemente, como **Hibernate** o EclipseLink.
  - Su lenguaje de consultas es **JPQL**, parecido a SQL pero que trabaja con entidades y atributos en lugar de tablas y columnas.
  - Se configura con **anotaciones**: **@Entity** marca la clase como entidad, **@Table** fija el nombre de la tabla, **@Column** el de una columna, **@Id** el atributo que es **clave primaria** (y **@GeneratedValue**, si la genera la base de datos).
  - Las relaciones entre entidades se indican con anotaciones como **@OneToMany** o **@ManyToOne**.
  - Es el **homólogo de Entity Framework Core** en .NET. No confundir con otras especificaciones: **Jakarta Transactions** gestiona las transacciones y **Jakarta Validation** valida los datos de los objetos.
- **JDBC** (*Java Database Connectivity*) es el acceso a bases de datos **de bajo nivel**, el que usa JPA por debajo: se escribe el SQL a mano. Hay **cuatro tipos de driver**: el **tipo 1**, puente JDBC-ODBC; el **tipo 2**, que usa la API nativa del SGBD; el **tipo 3**, que usa un **protocolo de red y un middleware** que se comunica con el servidor; y el **tipo 4**, Java puro que habla directamente el protocolo del SGBD (el habitual hoy).
  - La interfaz **\`PreparedStatement\`** representa una sentencia SQL **precompilada** con parámetros (\`?\`), que se puede **ejecutar muchas veces** con valores distintos y que además **evita la inyección SQL**.
- **XML en Java**: la API general es **JAXP**, y dentro de ella están **DOM** (carga todo el documento en memoria como un árbol), **SAX** (lo lee por eventos) y **StAX** (*Streaming API for XML*, lectura en flujo controlada por el programa). **JNI** y **JNA**, en cambio, sirven para llamar a código nativo (C/C++), no para XML.

**Servidores**:
- **Tomcat**: un **contenedor de servlets** (ejecuta servlets y JSP, pero no toda la plataforma Jakarta EE).
- **WildFly**, **GlassFish** y **Payara**: servidores de aplicaciones con Jakarta EE completo.
- **Spring Boot** no es parte de Jakarta EE, sino un framework muy popular que simplifica el desarrollo con Spring y trae el servidor incluido. Un controlador REST se marca con \`@RestController\` y cada ruta con \`@GetMapping("/ruta")\`; la aplicación se arranca con \`mvn spring-boot:run\`.

**Herramientas**: **Maven** y **Gradle** (construcción: compilan, gestionan las dependencias y empaquetan), **Apache CXF** (framework para crear servicios web y sus clientes) y **JUnit** (pruebas unitarias). La **Apache Software Foundation** publica además librerías Java muy usadas, como **Log4j** (registro de trazas), **HttpClient** (cliente HTTP) y **Commons IO** (utilidades de ficheros); «Mockete» no existe.

**Maven** describe cada proyecto en el fichero **\`pom.xml\`** (*Project Object Model*): su identificador (\`groupId\` y \`artifactId\`), su **versión** (la etiqueta \`<version>\`, que es lo que se cambia al publicar una versión nueva de la API) y sus **dependencias**, que descarga solo de un repositorio. Sus equivalentes en otros entornos son el **package.json** de npm (JavaScript, con su package-lock.json) y el **.csproj** de .NET.

**La conexión a la base de datos en un servidor de aplicaciones**: en vez de poner el usuario y la contraseña en el código, el servidor define un **DataSource** (un conjunto de conexiones ya configurado y reutilizable, el *pool*) y le da un nombre. La aplicación lo **busca por ese nombre** con **JNDI** (*Java Naming and Directory Interface*, paquete **\`javax.naming\`**) y lo usa a través de la interfaz \`DataSource\` del paquete **\`javax.sql\`**. Los dos son de Java SE, así que conservan el nombre \`javax\` también con Jakarta EE. «java.database» no existe.

**MicroProfile** es una especificación de la comunidad (bajo la Fundación Eclipse) para crear **microservicios** con Java empresarial, **alineada con el Jakarta EE Core Profile**, el subconjunto mínimo de Jakarta EE pensado precisamente para microservicios. Añade lo que estos necesitan: configuración externa, comprobaciones de salud (*health*), métricas, tolerancia a fallos o autenticación con JWT. Lo implementan, por ejemplo, Quarkus, Open Liberty y Helidon. Jakarta Batch (procesos por lotes), Jakarta Connectors (conexión con sistemas heredados) y Jakarta Authentication no son para eso.

**ORM** en otros lenguajes, por si aparecen como opciones: **Hibernate** (Java), **NHibernate** (su versión para .NET), **Entity Framework** (.NET) y **ActiveRecord** (Ruby). «Ruby Hibernation» es inventado.

## .NET
**.NET** es la plataforma de desarrollo de **Microsoft**, y desde 2014 es un proyecto de **código abierto** (licencia MIT, bajo la .NET Foundation) y **multiplataforma**. Sirve para web, escritorio, nube, móvil o juegos.

**Cómo se ejecuta .NET**: el código se compila a un lenguaje intermedio (**IL** o **MSIL**) que ejecuta el **CLR** (*Common Language Runtime*), el equivalente de la JVM. El CLR tiene su propio **JIT**, y se encarga de la **memoria**, las **excepciones** (los errores en tiempo de ejecución) y la **recolección de basura**.

- **Lenguajes**: **C#** (el principal), **Visual Basic** (VB.NET) y **F#**. Todos compilan al mismo IL, así que pueden usarse juntos. Java, R o PHP no son lenguajes de .NET.
- Un **POCO** (*Plain Old CLR Object*) es una clase **sencilla de datos**, que no hereda de ninguna clase de un framework ni implementa sus interfaces: solo tiene **propiedades y campos**. Es lo que se usa, por ejemplo, para las entidades de Entity Framework. Según la plantilla del examen, no incluye miembros como eventos y delegados.
- **Ensamblados** (*assemblies*, ficheros **.dll** o **.exe**): son la **unidad de despliegue** de .NET, y solo se cargan en memoria **cuando hacen falta**. En .NET Framework, los ensamblados compartidos por varias aplicaciones se instalan en la **GAC** (*Global Assembly Cache*), no en una «GAP».
- **ASP.NET Core**: el framework web de .NET, multiplataforma. Su servidor web integrado es **Kestrel**, sigue el patrón **MVC** y usa vistas **Razor**: plantillas HTML en las que el símbolo **@** permite pasar de HTML a C#.
- **Entity Framework** es el **ORM** de .NET (el equivalente de JPA/Hibernate).
- **LINQ** (*Language Integrated Query*): consultas **integradas en el propio lenguaje**, con la misma sintaxis para colecciones en memoria, bases de datos (a través de Entity Framework) o XML: \`from a in alumnos where a.Nota >= 5 select a.Nombre\`.
- **C#: \`struct\` y \`class\`**. Un \`struct\` es un **tipo por valor**: al asignarlo se **copia entero**. Una \`class\` es un **tipo por referencia**: al asignarla se copia la referencia y las dos variables apuntan al **mismo objeto**. Los dos pueden tener métodos, propiedades y constructores.
- **C#: la instrucción \`using\`**. \`using (var con = new SqlConnection(cadena)) { … }\` garantiza que se llame a **\`Dispose()\`** al salir del bloque, **aunque haya una excepción**, y así se liberan recursos como conexiones o ficheros. No confundirla con la **directiva** \`using\`, que importa espacios de nombres.
- **NuGet** es el **gestor de paquetes** (librerías de terceros): \`dotnet add package Nombre\`.
- **La CLI \`dotnet\`**: \`dotnet new\` crea un proyecto, \`dotnet build\` lo compila, \`dotnet run\` lo ejecuta y \`dotnet test\` pasa sus pruebas. Para añadir un paquete NuGet, la forma clásica es **\`dotnet add package Nombre\`** (por ejemplo, \`dotnet add package iText\`). Desde **.NET 10**, la CLI ordena sus órdenes como **sustantivo-verbo** y la forma preferida pasa a ser **\`dotnet package add Microsoft.EntityFrameworkCore\`** (la antigua sigue funcionando). «dotnet install» no existe.
- **LINQ con métodos y Entity Framework Core**: además de la sintaxis de consulta, LINQ se escribe **encadenando métodos** con lambdas (\`parámetro => expresión\`). \`await context.Usuarios.Where(u => u.Apellido1.Contains(texto)).ToListAsync();\` trae los usuarios cuyo primer apellido **contiene** el texto: \`context\` es el **DbContext** (la sesión con la base de datos), \`Usuarios\` es un **DbSet** (una tabla), \`Where\` filtra (EF Core lo traduce a \`LIKE '%texto%'\`) y la consulta no se ejecuta hasta **\`ToListAsync()\`**, que lo hace de forma asíncrona, por eso va precedida de \`await\`. Las cadenas no tienen un método «Like» y \`context.Usuarios\` no se llama como una función.
- **Arrays en C#**: los corchetes van **detrás del tipo**: \`int[] numeros = new int[] {1, 2, 3};\`, o más corto \`new[] {1, 2, 3}\` (el compilador deduce el tipo), o directamente \`int[] numeros = {1, 2, 3};\`. Escribir \`int numeros[]\` es la sintaxis de C, no la de C#.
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

**SOAP**: un **protocolo** con mensajes **XML** con una estructura fija: un sobre (*envelope*) que contiene una cabecera (*header*) opcional y un cuerpo (*body*). Su **última versión es la 1.2**, recomendación del W3C; no existen SOAP 2.0 ni 2.1. El **Envelope** es **obligatorio**, el **Header** **opcional** (seguridad, direccionamiento, transacciones) y el **Body** **obligatorio**, con la petición o la respuesta. Los **errores** se comunican con un elemento **Fault** dentro del Body, con su código (en SOAP 1.2, por ejemplo, Sender o Receiver) y una explicación.
- Los servicios SOAP se describen con **WSDL** (*Web Services Description Language*), un documento XML que hace de **contrato**: qué operaciones ofrece, qué parámetros reciben y dónde está el servicio. WSDL 2.0 describe el servicio partiendo de un **modelo abstracto** de lo que ofrece (interfaces y operaciones) y lo concreta después con los protocolos y direcciones reales. Respecto a WSDL 1.1 cambiaron los nombres: **portType** pasó a llamarse **interface** (las operaciones abstractas) y **port** pasó a ser **endpoint** (la dirección concreta); **binding** sigue indicando el protocolo y el formato, y el elemento **message** desapareció (los mensajes se describen con tipos de XML Schema).
- En su día se publicaban en **UDDI**, un registro de servicios que hoy apenas se usa. UDDI es cosa de SOAP, **no de REST**. Como alternativa más sencilla y descentralizada a UDDI para **descubrir** servicios surgió **WSIL** (*Web Services Inspection Language*): cada sitio publica un fichero con la lista de sus servicios.
- Su seguridad se apoya en **WS-Security**, que permite **firmar y cifrar** los propios mensajes (no solo el canal).
- **Generar el código a partir del WSDL**: no hace falta programar a mano el cliente de un servicio SOAP. En Java, **\`wsimport -p paquete fichero.wsdl\`** genera las clases cliente de **JAX-WS** a partir del WSDL (\`-p\` indica el paquete Java; la herramienta venía en el JDK hasta que **Java 11** retiró los módulos de Java EE; hoy se obtiene con la implementación de Jakarta XML Web Services). Sus «primas», que salen como opciones falsas: **\`wsgen\`** hace lo contrario (genera los artefactos a partir de una **clase Java**), **\`xjc\`** genera clases JAXB a partir de un **XSD** y **\`schemagen\`** genera un XSD a partir de clases. Frameworks como **Apache CXF** (crear y consumir servicios SOAP y REST en Java) hacen lo mismo con sus propias herramientas. Apache Flink (procesamiento de flujos de datos), Xalan (XSLT) y Xerces (analizador XML) no generan clientes.
- Alrededor de SOAP hay toda una familia de especificaciones cuyo nombre empieza por **WS-**, muchas de **OASIS** (un consorcio de estándares): **WS-SecureConversation** establece y comparte **contextos de seguridad** entre las partes y obtiene de ellos las **claves** para proteger muchos mensajes seguidos; **WS-Addressing** indica a quién va dirigido cada mensaje y adónde responder; **WS-Policy** expresa las políticas (requisitos) de un servicio.
- Para enviar datos **binarios** (una imagen, un PDF) sin convertirlos a texto, existe **XOP** (*XML-binary Optimized Packaging*): el documento XML y sus partes binarias viajan juntos en un **XOP Package**, y en el XML queda solo una referencia a cada parte. **MTOM** es su aplicación a SOAP.

**REST**: no es un protocolo, sino un **estilo de arquitectura** **orientado a recursos**:
- Cada recurso (un alumno, una solicitud) se identifica por una **URI** (\`/alumnos/42\`).
- Se manipula con los **métodos de HTTP** (GET para leer, POST para crear, PUT para reemplazar, DELETE para borrar).
- Es **sin estado**: el servidor **no guarda el estado del cliente** entre peticiones, así que cada petición debe llevar toda la información necesaria (por ejemplo, el token de autenticación).
- Los datos suelen ir en **JSON**, aunque también puede usarse XML.
- Por ser ligero, se ajusta muy bien a las **aplicaciones móviles** y a los **servicios web ligeros**.

REST lo definió **Roy Fielding** (en su tesis de 2000) como un conjunto de **restricciones**: **cliente-servidor**, **sin estado**, **caché** (las respuestas dicen si se pueden guardar), **interfaz uniforme**, **sistema en capas** y **código bajo demanda** (que el servidor envíe código, como un script, para que lo ejecute el cliente). Esta última es la **única opcional**.

Dentro de la interfaz uniforme está **HATEOAS** (*Hypermedia As The Engine Of Application State*): las respuestas incluyen **enlaces** a las acciones y recursos relacionados, y el cliente navega por la API siguiéndolos, sin conocer de antemano todas las URL.

**Documentación de APIs**: **OpenAPI/Swagger** (el estándar actual para APIs REST), **RAML** y **WSDL** (para SOAP). Trampa habitual: **REST no es un lenguaje de documentación**.
Una especificación **OpenAPI** se escribe en **YAML o en JSON** (no en HTML ni en XML), y a partir de ella herramientas como Swagger UI generan una página web para leer y probar la API.

**Probar una API con Postman**: en la pestaña *Body* de la petición se elige cómo va el cuerpo. Un **JSON** se envía como **raw**, eligiendo «JSON» en el desplegable, lo que añade la cabecera \`Content-Type: application/json\`. *form-data* y *x-www-form-urlencoded* son para datos de formulario, *GraphQL* para consultas GraphQL y *none*, sin cuerpo.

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
| PATCH | no | no |

La pregunta típica es PUT: modifica (no es seguro), pero **es idempotente**, porque reemplaza el recurso entero con lo que se envía, y repetirlo deja lo mismo.

Otros métodos: **PATCH** (RFC 5789) aplica una **modificación parcial**: envía **solo los cambios** (\`{"estado": "CONCEDIDA"}\`), mientras que PUT sustituye el recurso **entero**. **HEAD** devuelve **solo las cabeceras**, sin el cuerpo, y **OPTIONS** informa de los **métodos admitidos**.

**Códigos de estado**: el primer dígito indica el tipo de respuesta: **2xx** éxito, **3xx** redirección, **4xx** error **del cliente** y **5xx** error **del servidor**.
- **200** OK. **201 Created**: se ha **creado** un recurso (la respuesta típica de un POST); la cabecera **Location** da la URI del nuevo recurso (por ejemplo, \`/v1/solicitudes/4\`). **204** No Content: correcto, pero sin contenido que devolver.
- **301** redirección **permanente** y **302** redirección **temporal**.
- **400** petición incorrecta (mal formada).
- **401** **sin autenticar**: no se sabe quién eres (falta o es inválido el login). **403** **prohibido**: se sabe quién eres, pero **no tienes permiso**.
- **404** no encontrado.
- **405 Method Not Allowed**: el recurso existe, pero **no admite ese método** (por ejemplo, un DELETE sobre toda la colección). La respuesta debe llevar la cabecera **Allow** con los métodos que sí admite.
- **500** error interno del servidor y **503** servicio **no disponible** (por sobrecarga o mantenimiento).

**Otras tecnologías**:
- **GraphQL**: un lenguaje de consultas para APIs en el que el **cliente pide exactamente los campos que necesita**, en una sola petición.
- **gRPC**: llamadas remotas de alto rendimiento, con mensajes binarios, **sobre HTTP/2**.
- **WebSocket**: una conexión **bidireccional y permanente**, en la que el servidor también puede enviar datos sin que se los pidan; ideal para chats o datos **en tiempo real**.
- **JWT** (*JSON Web Token*): un formato de **token** firmado que contiene datos del usuario (quién es, qué permisos tiene, cuándo caduca) y que se envía en cada petición a una API. Tiene **tres partes**, codificadas en **Base64url** y separadas por **puntos**: la **cabecera** (el algoritmo de firma), la **carga útil** con las afirmaciones o *claims* (el usuario, los permisos, la caducidad) y la **firma**. Va firmado pero **no cifrado**: cualquiera puede leer la carga útil, así que no debe llevar secretos.
- Se envía en la cabecera **\`Authorization: Bearer <token>\`**. Si el token tiene **tres trozos en Base64url separados por puntos** y empieza por «eyJ» (que es \`{"\` codificado en Base64), es un **JWT**. Las otras formas de autenticarse con una API se reconocen también por la cabecera: la **básica** envía \`Authorization: Basic\` con usuario y contraseña en Base64; una **API Key** suele ir en una cabecera propia, como \`X-API-Key\`; y una sesión con **cookie** va en la cabecera \`Cookie\`.
- **Notificaciones push**: para que una app **nativa** del móvil reciba avisos aunque esté cerrada, el servidor no se conecta al teléfono, sino que envía el aviso al servicio de push del fabricante: **APNs** (*Apple Push Notification service*) en iOS y **FCM** (*Firebase Cloud Messaging*) en Android, que lo hacen llegar al dispositivo. Es la tecnología **mobile push**; WebView (mostrar una web dentro de una app), CDMA o Wi-Fi no tienen nada que ver.`,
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
    lessons: ['web-estructura', 'web-formularios', 'web-semantica', 'web-selectores', 'web-especificidad', 'web-css', 'web-xml', 'web-dtd', 'web-xsd', 'web-xpath', 'web-frontend', 'web-seguridad'],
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
- \`<label for="dni">\` se asocia al campo cuyo **\`id\`** es \`dni\` (no con su \`name\`, que es el nombre con el que se envía el valor). Así, al pulsar la etiqueta el campo recibe el foco, y los lectores de pantalla saben qué etiqueta corresponde a cada campo.

**Tablas**: \`<table>\` contiene **filas** (\`<tr>\`, *table row*), y cada fila sus **celdas**: \`<td>\` para las de datos y **\`<th>\`** para las de **encabezado**, que el navegador muestra en **negrita y centradas** y que los lectores de pantalla usan para saber a qué columna pertenece cada dato. Etiquetas como «tableheader» o «tableh» no existen (\`<thead>\` sí existe, pero agrupa las filas de cabecera; no es una celda).

**Listas**: \`<ul>\` es una lista **sin numerar** (con viñetas) y \`<ol>\` una **numerada**; cada elemento va en un \`<li>\`. Una lista **anidada** se escribe **dentro del \`<li>\`** del elemento del que cuelga, antes de cerrarlo:
\`\`\`
<ul><li>Opositor
  <ul><li>Nota 1</li><li>Nota 2</li></ul>
</li></ul>
\`\`\`

**Vídeo y audio**: \`<video controls>\` muestra un vídeo con sus controles. Puede llevar **varias \`<source>\`** con el mismo vídeo en distintos formatos: el navegador usa **la primera que sabe reproducir** (si soporta MP4, \`movie.mp4\`; si no, prueba la siguiente). El texto que se escribe dentro de \`<video>\` solo aparece en los navegadores que **no soportan** la etiqueta.

**Imágenes**: el atributo **\`alt\`** de \`<img>\` es el **texto alternativo**: lo leen los lectores de pantalla y se muestra si la imagen no carga. Si la imagen es puramente decorativa se pone \`alt=""\` para que se ignore. El texto que aparece al pasar el ratón es otro atributo, **\`title\`**.

**Eventos**: atributos que ejecutan código JavaScript cuando el usuario hace algo: \`onclick\` (al hacer clic), **\`onmouseover\`** (al **pasar el puntero por encima**), \`onmouseout\` (al salir), \`onchange\` (al cambiar el valor de un campo), \`onsubmit\` (al enviar un formulario)…

**XHTML**: es HTML escrito con las **reglas estrictas de XML**: etiquetas en **minúscula**, **todo cerrado** (también \`<br />\`), atributos **entre comillas** y \`<head>\` **obligatorio**.

## XML
**XML** es un lenguaje de marcas para **estructurar datos** con etiquetas que define el propio usuario (\`<alumno>\`, \`<nota>\`). Hay dos niveles de corrección:
- **Bien formado**: cumple las reglas de sintaxis de XML: tiene un **único elemento raíz** que contiene a todos los demás, las etiquetas **se cierran en orden** (la última abierta es la primera en cerrarse) y los atributos van **entre comillas** (\`<alumno id="10">\`). Los **comentarios** se escriben igual que en HTML: \`<!-- Aquí va el comentario -->\`.
- **Válido**: además de bien formado, **cumple un esquema** que dice qué elementos y atributos se permiten: un **DTD** (el formato antiguo) o un **XSD** (XML Schema, más potente, con tipos de datos).
Dos reglas de «bien formado» que caen mucho: XML **distingue mayúsculas de minúsculas** (\`<Nota1>\` no se cierra con \`</nota1>\`), y un **elemento vacío** se puede escribir con una sola etiqueta que se cierra a sí misma, \`<Nota1/>\`. Tampoco vale cerrar con \`</>\` ni cruzar las etiquetas (\`<a><b></a></b>\`). Los atributos van **dentro de la etiqueta de apertura**, con la forma \`nombre="valor"\` y **siempre entre comillas**: \`<alumno id_alumno="10">\`; \`id_alumno:"10"\` o \`id_alumno=10\` no son válidos.

**Tecnologías de la familia XML**:
- **XSD**: define esquemas, como se acaba de ver.
- **XSLT**: **transforma** un XML en otro documento (otro XML, HTML, texto).
- **XPath**: un lenguaje para **seleccionar partes** de un XML (\`/alumnos/alumno[@id='10']/nombre\`).
- **UBL** (*Universal Business Language*): un vocabulario XML estándar para documentos comerciales, como facturas y pedidos.
- **DOM** y **SAX**: dos formas de leer XML desde un programa. **DOM** carga **todo el documento en memoria** como un árbol que se puede recorrer y modificar; **SAX** lo lee **secuencialmente**, generando eventos a medida que encuentra cada etiqueta, y gasta muy poca memoria.

## CSS
**CSS** define el **aspecto** de la página (colores, tamaños, posición), separado del contenido HTML.

**Especificidad**: cuando varias reglas se aplican al mismo elemento y se contradicen, gana la más **específica**. Se calcula como un trío **a-b-c**:
- **a**: el número de **IDs** del selector (\`#menu\`).
- **b**: el número de **clases** (\`.boton\`), **atributos** (\`[type="text"]\`) y **pseudoclases** (\`:hover\`, \`:required\`).
- **c**: el número de **elementos** (\`p\`, \`input\`) y **pseudoelementos** (\`::before\`).

Se comparan primero las a, luego las b y luego las c. Por ejemplo, \`input:required\` tiene un elemento y una pseudoclase: **0-1-1**. Si dos reglas empatan, gana la que aparece **después**.

**Selectores**: eligen a qué elementos se aplica una regla. \`li\` selecciona todos los \`<li>\`; \`.aviso\`, los que tienen la **clase** «aviso»; \`#principal\`, el que tiene ese **id**; y se pueden combinar sin espacio (\`div#principal\` es el div con ese id; \`li.a\` sería el li con la clase «a»). Los **combinadores** relacionan dos elementos: **\`li > a\`** selecciona los \`<a>\` que son **hijos directos** de un \`<li>\`, mientras que \`li a\` (con un espacio) selecciona los que están **dentro a cualquier profundidad**. Una regla completa se escribe \`li > a { color: green; }\`.

**Propiedades que se preguntan**: \`text-align: center\` centra el **texto**, \`font-weight: bold\` lo pone en **negrita**, \`background-color\` colorea el **fondo de la caja**, **\`border-radius\`** **redondea las esquinas** (la caja sigue siendo un rectángulo, solo que con las esquinas curvas) y **\`box-shadow\`** da sombra **a la caja**; la sombra **del texto** es otra propiedad, **\`text-shadow\`**.

**Unidades**:
- **Relativas** (dependen de otra cosa): **em** (relativa al tamaño de letra del elemento), **rem** (al tamaño de letra del elemento raíz), **%** (al elemento contenedor), **vw** y **vh** (1 % del ancho y del alto de la ventana), **ex** (la altura de la letra x) y **ch** (el ancho del carácter «0»).
- **Absolutas** (tamaño fijo): **px** (píxel), **cm**, **mm**, **Q** (cuarto de milímetro), **in** (pulgada) y **pt** (punto tipográfico, 1/72 de pulgada).

**El modelo de caja**: cada elemento es una caja con **contenido**, **relleno** (*padding*), **borde** y **margen**. Con el valor por defecto, \`box-sizing: content-box\`, el \`width\` es **solo el contenido**, y el relleno y el borde se suman aparte. Con **\`box-sizing: border-box\`**, el \`width\` incluye **contenido, relleno y borde**; el **margen** queda siempre fuera.

**Posicionamiento** (\`position\`):
- \`static\`: el valor por defecto, en el flujo normal.
- \`relative\`: se desplaza **respecto a su posición normal**.
- \`absolute\`: sale del flujo y se coloca **respecto a su antecesor posicionado más cercano** (el primero con \`position\` distinta de \`static\`) o, si no hay ninguno, respecto al bloque contenedor inicial.
- \`fixed\`: fijo **en la ventana**, aunque se haga scroll.

**Maquetación**: **Flexbox** coloca elementos en **una dimensión** (una fila o una columna) y **Grid**, en **dos** (filas y columnas a la vez). El **diseño adaptable** (*responsive*) hace que la página se ajuste a cualquier pantalla, usando ***media queries***: reglas que solo se aplican según el ancho de la pantalla u otras características. \`@media (max-width: 600px) { … }\` se aplica cuando el ancho es **de 600 píxeles o menos** (los móviles); \`min-width\` es lo contrario, a partir de ese ancho, y \`@media print\`, al imprimir.
Flexbox se activa poniendo **\`display: flex\`** en el **contenedor** (\`div#principal { display: flex; }\`), y a partir de ahí sus hijos se colocan en fila. Valores como «flexbox», «flexible» o «flex-container» no existen. Grid se activa igual, con \`display: grid\`.

## Front-end y back-end
Una aplicación web se reparte entre dos lados:
- El **front-end** (o frontal) es la parte que se ejecuta **en el navegador** y que ve y usa la persona: **HTML** para el contenido, **CSS** para la presentación y **JavaScript** para el comportamiento, a menudo con un framework como **Angular** o **React**.
- El **back-end** (o desarrollo **en servidor**) se ejecuta **en el servidor**: recibe las peticiones, aplica la lógica de negocio, consulta la base de datos y devuelve HTML ya construido o datos en **JSON** para que el front-end los pinte. Lenguajes de servidor: **Java** (con Spring o Jakarta EE), **C#** (ASP.NET), **PHP**, **Python** (Django, Flask), **JavaScript con Node.js** o **Go**.
- Un desarrollador ***full stack*** trabaja en los dos lados. Entre ambos, la comunicación va por **HTTP**, normalmente mediante una **API REST**.

## JavaScript y el navegador
**JavaScript** es el **único lenguaje que los navegadores ejecutan de forma nativa** (además de **WebAssembly**, un formato binario al que se compilan otros lenguajes). Con él la página se vuelve interactiva. Para llamar a APIs desde la página se usa \`fetch\`.
Su especificación oficial se llama **ECMAScript** (la publica Ecma International, una versión al año: ECMAScript 2022, 2023…), así que «JavaScript ECMAScript 2022» es simplemente una versión de JavaScript. Python, Java o SQL no se ejecutan en el navegador. La llamada típica a una API REST desde la página es \`fetch("http://localhost:8080/alumnos").then(response => response.json()).then(data => console.log(data))\`: \`fetch\` hace la petición y devuelve una promesa, el primer \`then\` convierte la respuesta de JSON y el segundo recibe los datos ya convertidos. Funciones como «get()» o «http.get()» no existen de forma nativa.

Pese al nombre, JavaScript **no tiene nada que ver con la plataforma Java**. Sus características: es **imperativo**, **dinámico** y **débilmente tipado**, está **basado en prototipos** (los objetos heredan directamente de otros objetos, sin clases en su origen) y sus funciones son **de primera clase**: se pueden guardar en variables, pasar como argumento y devolver desde otras funciones (que sean «de segunda clase» es la opción falsa típica). Dos detalles que caen:
- \`==\` **convierte los tipos** antes de comparar, así que \`123 == '123'\` es **true**; \`===\` compara **sin convertir**, y \`123 === '123'\` es false.
- \`isNaN("hola")\` es **true**, porque «hola» convertido a número da NaN (*Not a Number*).
- **Declarar variables**: \`let\` y \`const\` tienen **ámbito de bloque** (solo existen dentro de las llaves donde se declaran); \`var\` tiene **ámbito de función** y se «eleva» al principio de ella. La que **no se puede reasignar** es \`const\`.
- **JSON**: \`JSON.stringify()\` convierte un objeto en **texto JSON** (para enviarlo o guardarlo) y \`JSON.parse()\` hace lo contrario.
- **Guardar datos en el navegador**: \`sessionStorage\` dura lo que **la pestaña** (sobrevive a recargarla, pero no a cerrarla) y \`localStorage\` **persiste** hasta que se borra. Los dos guardan cadenas de texto y **ninguno se envía al servidor**; lo que viaja en cada petición son las **cookies**.
- **El operador de propagación** (*spread*), tres puntos: \`[...menuAdministrador, ...menuGestor]\` crea un **array nuevo** con los elementos del primero seguidos de los del segundo, **sin modificar** los originales y **sin quitar repetidos**. También sirve para copiar objetos: \`{...usuario, activo: true}\`.
- **Leer la página desde JavaScript (el DOM)**: el navegador representa la página como un árbol de **nodos**. \`document.getElementById("titulo")\` devuelve el elemento con ese id; su texto es a su vez un nodo hijo, así que \`.firstChild.nodeValue\` devuelve la cadena «Primer ejercicio TAI». Lo mismo se consigue con \`.textContent\` o \`.innerText\` (en minúscula la primera letra: «InnerHTML» con mayúscula no existe).
- **Expresiones regulares**: patrones para validar textos, como un teléfono. Lo que hay entre **corchetes** es una **clase de caracteres**: \`[0-9]\` es un dígito y \`[+34]\` es **un solo carácter** que puede ser \`+\`, \`3\` o \`4\` (no la cadena «+34»; para alternativas se usan paréntesis y barra: \`(\\+34|34)\`). \`{8}\` repite lo anterior ocho veces, \`*\` cero o más veces y \`?\` lo hace opcional. Si no se ancla con \`^\` al principio y \`$\` al final, basta con que el patrón aparezca **en algún punto** del texto.
- **Seguir un bucle a mano**: en \`var i = 1, j = 0; while (i < 7) { j += i; i += 2; }\`, \`i\` vale 1, 3 y 5 (con 7 ya no entra), así que \`j\` acaba valiendo 1 + 3 + 5 = **9**. \`j += i\` es una abreviatura de \`j = j + i\`.

Alrededor de JavaScript hay muchas herramientas que el examen mezcla en las opciones:
- **jQuery** es una **biblioteca** de JavaScript (simplifica manipular la página), **no un lenguaje**. **React** también es una biblioteca de interfaces, y **Angular** y **Vue**, frameworks. **Bootstrap** es un framework de interfaz (CSS y JS). **JDBC**, en cambio, es la API de **Java** para bases de datos, nada que ver.
- **Sass**, **Less** y **Stylus** son **preprocesadores de CSS**: añaden variables, anidamiento o funciones y generan CSS normal.
- **Node.js** ejecuta JavaScript **en el servidor** usando el motor **V8** de Chrome. **Postman** sirve para **probar APIs REST**.
- En otros lenguajes, **Ruby on Rails** es un framework de aplicaciones web escrito en Ruby que sigue el patrón **MVC**.

**Angular** (de Google) escribe sus plantillas en HTML con una sintaxis propia para **enlazar datos** (*data binding*) entre la vista y el componente, que es la clase TypeScript con los datos:
- **Interpolación**, con **dobles llaves**: \`{{ nombre }}\` muestra el valor de una propiedad.
- **Enlace de propiedad**, con corchetes: \`[ngModel]="email"\` lleva el dato **del componente a la vista**, en un solo sentido.
- **Enlace de evento**, con paréntesis: \`(click)="guardar()"\` va **de la vista al componente**.
- **Enlace bidireccional**, con los dos a la vez: **\`[(ngModel)]="email"\`** (la «banana en una caja»): lo que se escribe en el campo actualiza la propiedad y viceversa.
- Los **pipes** transforman un valor al mostrarlo: \`{{ fechaHora | date: 'dd/MM/yyyy HH:mm' }}\` lo enseña como 12/04/2026 19:32. En el formato, \`dd\` es el día, **\`MM\`** el **mes** (en minúscula, \`mm\` son los **minutos**), \`yyyy\` el año y **\`HH\`** la hora **de 0 a 23** (\`hh\` va de 1 a 12). El formato va **entre comillas**.
- Las pruebas unitarias de cada componente van en su fichero **\`*.spec.ts\`** (se ve en el tema 9).

**PHP** es un lenguaje que se ejecuta **en el servidor** y genera el HTML. Los datos de la **sesión** de un usuario (quién ha iniciado sesión) se guardan en la variable superglobal **\`$_SESSION\`**, después de llamar a \`session_start()\`. Otras superglobales: \`$_GET\` y \`$_POST\` (los datos recibidos en la petición) y \`$_COOKIE\`.

**Motores de los navegadores** (la parte que dibuja la página): **Gecko** es el de **Mozilla** (Firefox), **WebKit** el de Safari y **Blink** el de Chrome y Edge.

**Dónde se genera la página**:
- **SSR** (*Server Side Rendering*): el HTML **se genera en el servidor** y llega ya completo al navegador.
- Las **SPA** (*Single Page Applications*), en cambio, **renderizan en el cliente**: el navegador descarga una página casi vacía y JavaScript construye el contenido y lo va cambiando sin recargar.
- **AJAX** son las **peticiones asíncronas** que hace la página al servidor en segundo plano, para actualizar una parte sin recargarla entera.

**Seguridad en el navegador**:
- **CORS** (*Cross-Origin Resource Sharing*): por defecto, una página solo puede llamar a APIs de su mismo origen (es la **política del mismo origen**). El **origen** es la combinación de **esquema** (http o https), **host** y **puerto**: \`https://becas.example\` y \`http://becas.example\` son orígenes distintos. Con CORS, el servidor de la API indica **qué otros orígenes pueden llamarla**.
- **CSP** (*Content Security Policy*): una cabecera con la que el servidor dice **de qué fuentes** puede cargar la página scripts, estilos o imágenes, lo que dificulta inyectar código.
- **HSTS**: obliga al navegador a conectarse siempre por **HTTPS** a ese sitio.
- **Cabeceras de seguridad** que el servidor añade a sus respuestas: **\`X-Content-Type-Options: nosniff\`** prohíbe al navegador **«adivinar» el tipo MIME** de un fichero (el *MIME sniffing*), con lo que evita que ejecute como script algo que se sirvió como texto o imagen, un truco usado en ataques XSS; **\`X-Frame-Options: DENY\`** impide que la página se cargue dentro de un marco de otra web (protege del ***clickjacking***); y \`X-XSS-Protection: 0\` desactiva el antiguo filtro XSS de los navegadores, hoy desaconsejado.
- **CSRF** (*Cross-Site Request Forgery*, falsificación de petición en sitios cruzados): una web maliciosa hace que el navegador de un usuario **que tiene la sesión abierta** en otra aplicación envíe a esta peticiones que él no quería (una transferencia, un cambio de contraseña), aprovechando que el navegador añade solo las cookies de sesión. Se evita con **tokens anti-CSRF** en los formularios y con el atributo **SameSite** de las cookies (tema 8 del bloque IV).
- **XSS** (*Cross-Site Scripting*): un ataque que **inyecta scripts** en una página para que se ejecuten en el navegador de otros usuarios. Se previene **validando las entradas** y **escapando las salidas** (convirtiendo \`<\` en \`&lt;\`, para que el texto no se interprete como código).
- La práctica que previene **de forma directa** las inyecciones, tanto el XSS como la **inyección SQL** (SQLi, colar órdenes SQL en un campo de un formulario), es la **validación y el saneamiento de las entradas** del usuario, junto con las consultas parametrizadas.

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
    lessons: ['web-semantica', 'web-formularios', 'sg-bastionado', 'web-accesibilidad'],
    body: `## Normas
La **accesibilidad** es que las webs y apps las puedan usar **todas las personas**, incluidas las que tienen alguna discapacidad (visual, auditiva, motora o cognitiva): que un ciego pueda navegar con un lector de pantalla o que alguien que no puede usar el ratón llegue a todo con el teclado.

- **RD 1112/2018**, sobre la accesibilidad de los sitios web y aplicaciones móviles del **sector público**. **Traspone la Directiva (UE) 2016/2102** (es decir, la incorpora al Derecho español). No confundirla con la **Directiva (UE) 2019/882**, que es la de accesibilidad de productos y servicios del **sector privado**. Se presume que un sitio cumple los requisitos si sigue la norma **EN 301 549** (en España, **UNE-EN 301 549**; art. 6), que en su versión vigente, en lo que toca a las webs, **equivale a WCAG 2.1 nivel AA**.
- **Obligaciones**:
  - Publicar una **declaración de accesibilidad**, que explica el grado de cumplimiento del sitio, qué contenidos no son accesibles y por qué. Se actualiza **como mínimo una vez al año** o cada vez que se hace una revisión de accesibilidad, y se enlaza desde **todas las páginas** con un enlace llamado **«Accesibilidad»** (art. 15.1).
  - Ofrecer un **mecanismo de comunicación** para que los usuarios hagan **solicitudes de información accesible** (pedir en formato accesible un contenido que no lo es) y **quejas**. Deben responderse en **20 días hábiles**. Si pasa ese plazo sin respuesta, el interesado puede presentar una **reclamación** ante la **Unidad responsable de accesibilidad** de ese ámbito (art. 13.1).
- El **contenido accesible** incluye la información **textual y no textual** (imágenes, gráficos), los **documentos y formularios descargables**, el **multimedia pregrabado**, la **interacción bidireccional** y los procesos de **identificación, autenticación, firma y pago**.
- **Calendario**: el real decreto escalonó sus obligaciones, y las **aplicaciones móviles** fueron las últimas. El plazo de **dos años** desde su entrada en vigor para hacer la **primera revisión de accesibilidad** se fijó para los **sitios web**, no para las aplicaciones móviles, que tenían un calendario posterior (es la trampa del examen de 2019).

La **Directiva (UE) 2016/2102** que traspone parte de la idea de **diseño universal**: que todas las personas puedan usar los productos y servicios, en la mayor medida posible, **sin adaptaciones ni diseño especializado**. Pero el diseño universal **no excluye** los **productos de apoyo** para grupos concretos de personas con discapacidad cuando hagan falta. La Directiva deja **fuera** de su ámbito, entre otros, los sitios y aplicaciones de las **radiodifusoras públicas** y el contenido **multimedia en directo**.

## WCAG (W3C/WAI)
Las **WCAG** (*Web Content Accessibility Guidelines*) son las pautas internacionales de accesibilidad del contenido web. Las publica la **WAI** (*Web Accessibility Initiative*), la iniciativa de accesibilidad del **W3C** (el consorcio que hace los estándares web).

Se organizan en **cuatro principios**, que se recuerdan por las siglas **POUR**:
- **Perceptible**: la información debe poder **percibirse** por algún sentido. Por ejemplo, las imágenes llevan un texto alternativo y los vídeos, subtítulos.
- **Operable**: la interfaz debe poder **manejarse**; por ejemplo, todo funciona con el teclado y hay tiempo suficiente para leer.
- **Comprensible**: la información y el manejo deben **entenderse**: lenguaje claro, comportamiento predecible y ayuda para corregir errores.
- **Robusto**: el contenido debe funcionar con **distintas tecnologías**, incluidas las de apoyo, como los lectores de pantalla.

Cada principio se desarrolla en **pautas**. Las del principio *perceptible*, que se preguntan por su objetivo, son:
- **1.1 Alternativas textuales**: dar un texto alternativo a todo contenido no textual. Su criterio **1.1.1 Contenido no textual** es de nivel **A**: quien no ve una imagen que transmite información debe poder percibir su contenido, por ejemplo con un lector de pantalla.
- **1.2 Medios tempodependientes**: alternativas para el audio y el vídeo (subtítulos, transcripciones, audiodescripción).
- **1.3 Adaptable**: crear contenido que se pueda presentar de formas distintas sin perder información ni estructura.
- **1.4 Distinguible**: facilitar a los usuarios **ver y oír** el contenido, incluida la **separación entre el primer plano y el fondo** (contraste suficiente, poder ampliar el texto, sin sonidos que tapen la voz). El **contraste mínimo** de nivel **AA** (criterio 1.4.3) es **4,5:1** para el texto normal y **3:1** para el texto grande; el nivel **AAA** (1.4.6) pide 7:1 y 4,5:1.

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

**Estructura accesible en HTML**: los lectores de pantalla navegan por la estructura de la página, así que WCAG (pauta **1.3.1, Información y relaciones**) pide que esa estructura esté en el propio código:
- Usar las **etiquetas semánticas de HTML5**, \`<header>\`, \`<nav>\`, \`<main>\`, \`<section>\`, \`<article>\` y \`<footer>\`, en lugar de construirlo todo con \`<div>\` y clases, o con tablas de maquetación, o de marcar la estructura solo con estilos CSS.
- Respetar la **jerarquía de los encabezados**: tras un \`<h1>\` viene un \`<h2>\`, y no se salta directamente a un \`<h3>\`, porque el lector de pantalla los usa como índice de la página. Usar \`<strong>\` en vez de \`<b>\` es correcto: aporta **énfasis semántico**, no solo negrita.

## Diseño universal: 7 principios
El **diseño universal** busca crear productos y entornos que pueda usar **todo el mundo** sin necesidad de adaptarlos. El **RDL 1/2013** (art. 2.l) lo define como concebir **desde el origen** entornos, productos y servicios para que los puedan usar todas las personas en la mayor medida posible, **sin necesidad de adaptación ni diseño especializado**. Las adaptaciones que se hacen después, en un caso concreto, son otra cosa: los **ajustes razonables**. Sus siete principios son:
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

**Sistemas de diseño**: **Material Design** es el sistema de diseño de **Google**, un conjunto de pautas, componentes y herramientas para crear interfaces coherentes (el de Apple son sus *Human Interface Guidelines*). No es una norma de accesibilidad como WCAG o WAI-ARIA, aunque incluye pautas de accesibilidad.

## Usabilidad
La **usabilidad** es la facilidad con la que un usuario consigue lo que quiere en un sistema. Se mide con:
- Los **10 heurísticos de Nielsen**, principios generales para evaluar una interfaz: **visibilidad del estado del sistema** (el usuario siempre sabe qué está pasando), relación entre el sistema y el mundo real, control y libertad del usuario, consistencia y estándares, **prevención de errores**, reconocer mejor que recordar, flexibilidad y eficiencia de uso, diseño estético y minimalista, ayudar a reconocer, diagnosticar y recuperarse de los errores, y ayuda y documentación.
- La norma **ISO 9241-11**, que define la usabilidad como el grado en que un producto puede ser usado por usuarios concretos para conseguir objetivos concretos **en un contexto de uso** determinado, medido por tres factores: **eficacia** (conseguir el objetivo), **eficiencia** (con pocos recursos y esfuerzo) y **satisfacción** (que la experiencia resulte agradable).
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
    lessons: ['git-primeros-pasos', 'git-cambios', 'git-ramas', 'git-conflictos', 'git-rebase', 'git-deshacer', 'git-remoto', 'git-interior', 'pg-pruebas', 'pg-gestion'],
    body: `## Control de versiones
Un **sistema de control de versiones** guarda el **historial de cambios** de los ficheros de un proyecto: quién cambió qué, cuándo y por qué. Permite volver a versiones anteriores, trabajar varias personas a la vez sin pisarse y desarrollar en paralelo con **ramas**.

- **Centralizados** (**CVS** y **Subversion, SVN**): hay un **único servidor** con el historial, y cada desarrollador solo tiene una copia de trabajo. Sin conexión al servidor no se puede hacer *commit*.
- **Distribuidos** (**Git** y **Mercurial**): **cada desarrollador tiene una copia completa** del repositorio con todo el historial, y puede trabajar sin conexión. Los cambios se sincronizan después con otros repositorios.

**Los tres estados de un fichero en Git**: **modificado** (*modified*: has cambiado el fichero, pero aún no lo has preparado), **preparado** (*staged*: lo has marcado con \`git add\` para que **entre en el próximo commit**) y **confirmado** (*committed*: ya está guardado en el repositorio local).

**Órdenes básicas de Git**:
- \`clone\`: copia un repositorio remoto al ordenador.
- \`add\`: prepara los cambios para el siguiente commit (los pasa al *index*).
- \`commit\`: guarda una **instantánea** de los cambios preparados en el historial local, con un mensaje.
- \`push\`: **sube** los commits locales al remoto.
- **\`fetch\`**: **descarga** los cambios del remoto y actualiza las **ramas de seguimiento** (\`origin/main\`…), **sin tocar tu rama** de trabajo.
- \`pull\`: equivale a **fetch + merge**: descarga y además integra los cambios en tu rama.
- \`branch\` (crear y listar ramas), \`merge\` (fusionar una rama en otra), \`rebase\` (reaplicar los commits de una rama encima de otra, dejando un historial lineal) y \`tag\` (poner una etiqueta a un commit, como una versión «v1.0»).
- **\`log\`**: muestra el **historial de commits** (quién, cuándo y con qué mensaje); \`git status\`, en cambio, enseña el estado actual de los ficheros.
- **\`cherry-pick <commit>\`**: aplica **un commit concreto** de otra rama sobre la rama actual, sin traerse el resto. Sirve para llevar una corrección suelta o, como en el examen, para aislar en una rama aparte un commit sospechoso e investigarlo.
- **\`init\`** crea un repositorio **vacío** en la carpeta actual, mientras que **\`clone\`** **copia uno que ya existe** en un remoto (es lo que se hace al estrenar ordenador). «git create» no existe.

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
- **En espiral** (de **Barry Boehm**, 1986): **iterativa** y centrada en el **análisis de riesgos**: en cada vuelta de la espiral se planifica, se analizan los riesgos, se desarrolla y se evalúa.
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

Cada tarea de Métrica v3 indica qué **participantes** intervienen. Por ejemplo, la **elaboración de los manuales de usuario** (en el proceso de Construcción, CSI) la hace el **Equipo de Proyecto**.

Para repartir responsabilidades en un proyecto se usa la **matriz RACI**, que para cada tarea indica quién es **R**esponsable (*Responsible*: quien la ejecuta), quién **A**prueba y rinde cuentas (*Accountable*), a quién se **C**onsulta (*Consulted*) y a quién se **I**nforma (*Informed*).

**Ágiles**: priorizan entregar software útil con frecuencia y adaptarse a los cambios. Parten del **Manifiesto Ágil** (2001), que valora más:
- a los **individuos y su interacción** que los procesos y las herramientas;
- el **software que funciona** que la documentación exhaustiva;
- la **colaboración con el cliente** que la negociación del contrato;
- la **respuesta al cambio** que seguir un plan.

**Scrum**, el marco ágil más usado, trabaja en ciclos cortos llamados **sprints** (de un mes como máximo), al final de cada uno de los cuales hay un incremento del producto que funciona.
- **Roles**: según la Guía de Scrum, el **Equipo Scrum** lo forman solo tres: el **Product Owner** (decide qué se hace y en qué orden, para maximizar el valor del producto), el **Scrum Master** (facilita el proceso y elimina impedimentos) y los **Developers** (construyen el producto). Los **stakeholders** (interesados) participan, por ejemplo en la Sprint Review, pero **no forman parte** del equipo.
- **Eventos**: el **Sprint**; la **Sprint Planning** (se planifica qué se hará en el sprint); la **Daily Scrum** (reunión diaria de **15 minutos** para los **Developers**, que se coordinan); la **Sprint Review** (se **revisa el producto** con los interesados) y la **Sprint Retrospective** (el equipo **revisa cómo ha trabajado** para mejorar).
- **Artefactos**: el ***Product Backlog*** (la lista priorizada de todo lo que necesita el producto), el ***Sprint Backlog*** (lo que se ha elegido para este sprint) y el **incremento** (lo terminado). Cada artefacto tiene un **compromiso**: el Product Backlog, el **objetivo del producto**; el Sprint Backlog, el **objetivo del Sprint**, y el incremento, la **definición de terminado**. Scrum lo crearon **Ken Schwaber** y Jeff Sutherland.

**Otros enfoques ágiles**:
- **Kanban**: sus dos prácticas principales son **visualizar el trabajo** y **limitar el trabajo en curso**. Usa un **tablero con columnas** (pendiente, en curso, hecho) por las que avanzan las tareas, con un **límite de trabajo en curso** (**WIP**, *Work In Progress*) para no empezar más cosas de las que se pueden terminar.
- **XP** (programación extrema, creada por **Kent Beck**): **programación en parejas**, **TDD** (*Test-Driven Development*: escribir primero la prueba y luego el código que la supera), **integración continua** y **entregas pequeñas** y frecuentes.
- **Lean**: **eliminar el desperdicio**, todo lo que no aporta valor al cliente.

## Integración continua
- **Integración continua (CI)**: cada desarrollador **integra sus cambios en la rama principal con frecuencia** (según la definición de **Martin Fowler**, **al menos a diario**), y cada integración lanza **automáticamente la compilación y las pruebas**. Así los fallos se detectan **cuanto antes**, cuando aún es fácil saber qué cambio los provocó.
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
- **De rendimiento**: según Métrica v3, determinan que los **tiempos de respuesta** están dentro de los intervalos fijados en las especificaciones. **De carga** o **de sobrecarga**: cómo se comporta el sistema con muchos usuarios a la vez o **en el límite de su capacidad**.

Métrica v3 define con precisión las de **integración**: verifican el **correcto ensamblaje** entre los componentes o subsistemas, que **interactúan correctamente a través de sus interfaces**, tanto internas como externas, cubren la funcionalidad establecida y se ajustan a los requisitos especificados.

**Según si se mira el código**:
- **Caja blanca**: se diseñan **mirando el código por dentro**, para recorrer sus caminos y condiciones.
- **Caja negra**: solo se miran **las entradas y las salidas**, sin conocer el código, comprobando que cada entrada da el resultado esperado.

**Herramientas**:
- **JUnit**: pruebas unitarias en Java. Con \`assertThrows\` se verifica que un código **lanza la excepción** esperada.
- **NUnit** (y **xUnit** y MSTest) son su equivalente en **.NET**. En NUnit, la clase de pruebas se marca con el atributo **\`[TestFixture]\`** y cada método de prueba con **\`[Test]\`**; \`[TestCase(…)]\` sirve para pruebas **parametrizadas** (el mismo método con varios datos) y \`[TestCaseSource]\`, para sacar esos datos de otra fuente.
- **Jest** es un framework de **pruebas para JavaScript**; en **Angular**, las pruebas unitarias de un componente van en su fichero **\`*.spec.ts\`** (por ejemplo, \`usuarios.component.spec.ts\`, junto al \`usuarios.component.ts\`).
- **Selenium**: automatiza pruebas en el **navegador**, simulando a un usuario que hace clic y escribe.
- **Cucumber**: pruebas **BDD** (*Behavior-Driven Development*), escritas en un lenguaje casi natural del tipo «Dado… Cuando… Entonces…».
- **TestLink**: **gestión** de los casos de prueba y sus resultados.
- **Avocado**: un marco de pruebas automatizadas.
- **JMeter** (de Apache, software libre): pruebas de **carga y estrés**, simulando muchos **usuarios concurrentes**. No es una herramienta de control de versiones, que es la trampa de otra pregunta.
- **Mockito** (objetos simulados, *mocks*) y **Cactus**: ayudas para las pruebas **unitarias** en Java.
- Ojo con los intrusos: **OneTrust** no es de pruebas, sino una plataforma de **privacidad y cumplimiento normativo**. **GitLab**, **GitHub** y **Subversion** son de control de versiones, no de pruebas.
- Para la **calidad del código**: **SonarQube**, **PMD** y los ***linters*** (analizadores que señalan errores de estilo y fallos probables).
- Un **formateador** como **Prettier** solo **da formato** al código (sangrías, comillas, saltos de línea) para que todo el equipo lo escriba igual; no busca errores. SonarQube, PMD y los linters, en cambio, hacen **análisis estático** de calidad. **Quokka** es un entorno para probar JavaScript en vivo dentro del editor.
- Para la **seguridad**, durante todo el ciclo de vida se hacen análisis **SAST** (estático), **DAST** (dinámico) y **SCA** (de componentes de terceros), explicados en el tema 8. **S-SDLC** no es un análisis, sino el **ciclo de vida de desarrollo seguro** (*Secure SDLC*); «Secure Software Development Liability Control» es inventado.

Ya en la fase de explotación, la gestión de los servicios TI se apoya en **ITIL**, una **colección de buenas prácticas** para gestionar servicios de tecnologías de la información (se ve en el tema 5 del bloque IV).

## Construcción y documentación
- **Herramientas de construcción**: compilan, gestionan las dependencias y empaquetan el proyecto. **Maven** y **Gradle** en Java (\`mvn spring-boot:run\`), **npm** en JavaScript y **dotnet** en .NET.
- **Generación de documentación** a partir de los comentarios del código: **Javadoc** (Java), **Doxygen** (C, C++ y otros) y **Swagger/OpenAPI** (para las APIs).
- **Repositorios de artefactos**: además del repositorio del código, los proyectos usan repositorios de **paquetes ya construidos** (las bibliotecas y los ejecutables). **Maven Central** y el registro de **npm** son públicos; **Nexus** y **Artifactory** se instalan en la organización para guardar sus propios paquetes y una copia de los externos. Se actualizan **publicando una versión nueva**, nunca cambiando una que ya existe.

**Generación de código**: herramientas que **escriben código automáticamente** a partir de un modelo, una plantilla o una especificación, para no repetir a mano lo que es siempre igual:
- Las **herramientas CASE** de modelado generan el esqueleto de las clases a partir de los diagramas UML (**ingeniería directa**) y, al revés, dibujan los diagramas a partir del código existente (**ingeniería inversa**).
- **MDA** (*Model Driven Architecture*, del OMG) lleva la idea al extremo: se parte de un modelo independiente de la plataforma (**PIM**), se transforma en uno para una tecnología concreta (**PSM**) y de ahí se genera el código.
- Los **generadores de proyectos** (*scaffolding*) crean la estructura inicial: **Spring Initializr**, \`ng generate component\` en Angular o \`dotnet new\` en .NET.
- A partir de una **especificación** se generan los clientes y servidores de una API (**OpenAPI Generator** a partir de un fichero OpenAPI, o \`wsimport\` a partir de un WSDL), y los ORM generan las clases de las tablas.
- Las plataformas **low-code** permiten construir aplicaciones casi sin programar, y los **asistentes de IA** (como GitHub Copilot) proponen código mientras se escribe.

El código generado **no se debe editar a mano** si se va a volver a generar, porque los cambios se perderían: se cambia el modelo o la plantilla y se regenera.`,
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
