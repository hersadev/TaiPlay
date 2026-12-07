// Ruta «Bases de datos y SQL». Las prácticas ejecutan SQL de verdad (SQLite
// en el navegador, ver engine/sql) sobre el modelo de datos de los
// supuestos reales: «educa» (EDUCA-DATA, 2025) y «becas» (becas, 2024).
// Los objetivos se validan mirando el resultado de las consultas y el estado
// de la base de datos (ver _sqlHelpers.js).

import { ranSql, returnsSame, dbHas, count, tableHas, hasForeignKey, allSql } from './_sqlHelpers.js';
import { bdNormalizacion } from './_diseno.js';
import { bdNoRelacionales } from './_bloque2.js';
import { bdDisenoEr, sqlFabricantes } from './_bloque3.js';

const SQLITE_NOTE =
  'El motor es SQLite: el SQL estándar que pide el examen funciona igual. Las diferencias (por ejemplo, Oracle usa VARCHAR2 o ALTER TABLE … ADD CONSTRAINT) se indican en cada lección.';

export const bbdd = [
  {
    id: 'bd-modelo',
    type: 'concept',
    title: '¿Qué es una base de datos relacional?',
    summary: 'Tablas, filas y columnas, claves primarias y foráneas, y del modelo E/R a tablas.',
    body: `Una **base de datos** es un conjunto de información guardada de forma organizada para poder consultarla y modificarla con rapidez y seguridad, aunque la usen muchas personas a la vez. El programa que la gestiona (que guarda los datos, atiende las consultas, controla quién accede y evita que dos cambios simultáneos se pisen) es el **SGBD**, sistema gestor de bases de datos: Oracle, SQL Server, MySQL, PostgreSQL…

## El modelo relacional
La mayoría de las bases de datos de la Administración son **relacionales**: guardan los datos en **tablas**, que en la teoría se llaman **relaciones**. Una tabla se parece a una hoja de cálculo con reglas estrictas:
- Cada **fila** (en la teoría, **tupla**) es un elemento concreto: un alumno.
- Cada **columna** (**atributo**) es una característica de esos elementos: dni, nombre, email. Todos los valores de una columna son del mismo tipo.

Dos palabras que el examen usa para medir una tabla:
- **Grado** = número de **columnas**.
- **Cardinalidad** = número de **filas**.

Una tabla con 4 columnas y 7 filas tiene **grado 4 y cardinalidad 7**. Para no confundirlas: la cardinalidad «cuenta» los elementos, que son las filas.

**Trampa**: las bases de datos relacionales **no** guardan los datos con un método clave-valor. El almacenamiento **clave-valor** (cada dato se guarda bajo una clave y se recupera solo por ella) es propio de las bases de datos **NoSQL**, como Redis o DynamoDB, que renuncian a las tablas a cambio de velocidad y escalabilidad.

## Claves
- La **clave primaria** (PK, *primary key*) es la columna (o grupo de columnas) que **identifica cada fila de forma única**. No puede repetirse ni quedar vacía (no admite nulos). Ejemplo: \`id_alumno\`.
- La **clave foránea** (FK, *foreign key*, también llamada clave **ajena**) es una columna, o grupo de columnas, cuyos valores **deben coincidir con la clave primaria de otra tabla**. Es lo que relaciona las tablas entre sí: \`MATRICULA.id_alumno\` apunta a \`ALUMNO.id_alumno\`, y así cada matrícula sabe de qué alumno es.
- La **integridad referencial** es la regla que el SGBD hace cumplir gracias a las claves foráneas: no se puede matricular a un alumno que no existe, ni borrar un alumno que tiene matrículas (se quedarían apuntando a nadie).

## Del diagrama E/R a las tablas
Antes de crear las tablas, la base de datos se diseña con un **diagrama entidad-relación** (E/R): las **entidades** son las cosas sobre las que se guardan datos (alumno, programa) y las **relaciones**, cómo se vinculan. Lo que más importa de una relación es su **cardinalidad**, cuántos elementos de un lado se asocian con cuántos del otro:
- **1:N** (uno a muchos): en el supuesto de 2025, un alumno puede tener **muchas** matrículas y cada matrícula es de **un solo** alumno. En el de 2024, una solicitud de beca puede tener **N** ficheros adjuntos (de 0 a muchos) y cada fichero pertenece a una sola solicitud. Se implementa poniendo la clave primaria del lado «1» como **clave foránea en el lado «N»**: \`id_alumno\` va en MATRICULA, no al revés.
- **N:M** (muchos a muchos): un alumno puede estar en muchos programas y un programa tiene muchos alumnos. No se puede resolver con una sola clave foránea: hace falta una **tabla intermedia** con las claves de las dos. Fíjate en que MATRICULA es justo eso entre ALUMNO y PROGRAMA_FORMATIVO.
- **1:1** (uno a uno): poco frecuente; la clave foránea puede ir en cualquiera de los dos lados.

## SQL, el lenguaje
**SQL** (*Structured Query Language*) es el lenguaje estándar para trabajar con bases de datos relacionales. Sus sentencias se clasifican en cuatro grupos, y el examen pregunta a cuál pertenece cada una:
- **DDL** (*Data Definition Language*, definición de datos) crea y cambia la **estructura**: \`CREATE\`, \`ALTER\`, \`DROP\` y \`TRUNCATE\` (que vacía una tabla de golpe).
- **DML** (*Data Manipulation Language*, manipulación de datos) trabaja con los **datos**: \`SELECT\`, \`INSERT\`, \`UPDATE\` y \`DELETE\`. Algunos autores separan SELECT en un grupo propio, DQL (de consulta), pero en el examen **SELECT es DML**.
- **DCL** (*Data Control Language*, control) gestiona los **permisos**: \`GRANT\` (conceder) y \`REVOKE\` (retirar).
- **TCL** (*Transaction Control Language*) gestiona las **transacciones**: \`COMMIT\` y \`ROLLBACK\`.

En las siguientes lecciones escribirás SQL de verdad sobre las tablas de los supuestos del examen.`,
    quiz: [
      {
        q: 'Una tabla con 5 columnas y 20 filas tiene…',
        options: ['grado 20 y cardinalidad 5', 'grado 5 y cardinalidad 20', 'dominio 5', 'grado 25'],
        answer: 1,
        why: 'Grado = columnas; cardinalidad = filas.',
      },
      {
        q: 'Una clave foránea es…',
        options: ['un atributo sin relación con otras tablas', 'un atributo que referencia la clave primaria de otra tabla', 'cualquier columna con valores repetidos', 'la clave primaria de la propia tabla'],
        answer: 1,
        why: 'Es lo que une las tablas entre sí. Salió en el examen de 2024.',
      },
      {
        q: 'Un alumno tiene muchas matrículas y cada matrícula es de un alumno. ¿Dónde va la FK?',
        options: ['En ALUMNO', 'En MATRICULA', 'En una tabla nueva', 'En las dos'],
        answer: 1,
        why: 'En una 1:N, la clave del lado 1 viaja al lado N.',
      },
      {
        q: '¿Qué tipo de sentencia es SELECT?',
        options: ['DDL', 'DML', 'DCL', 'TCL'],
        answer: 1,
        why: 'Manipulación de datos (algunos autores la llaman DQL).',
      },
    ],
    exam: ['tai2025A-P38', 'tai2024A-P28', 'tai2024A-S1-4', 'tai2024A-P37', 'tai2025X-P33', 'tai2025X-P37'],
  },
  bdDisenoEr,
  bdNormalizacion,
  bdNoRelacionales,
  {
    id: 'sql-select',
    type: 'sql',
    seed: ['educa'],
    title: 'Tu primera consulta: SELECT',
    summary: 'Leer datos de una tabla, elegir columnas y buscar valores vacíos (NULL).',
    body: `Estás en la base de datos del proyecto **EDUCA-DATA 2030**, la del supuesto I de 2025. A la izquierda tienes el **esquema**: las tablas que hay y las columnas de cada una. Vas a escribir tus primeras consultas.

## SELECT
Una **consulta** es una pregunta que se le hace a la base de datos, y se escribe con \`SELECT\`. Su forma mínima tiene dos partes: **qué columnas** quieres ver (tras SELECT) y **de qué tabla** (tras FROM):

\`\`\`
SELECT * FROM ALUMNO;
\`\`\`

El asterisco \`*\` significa «todas las columnas». Para elegir solo algunas, se escriben sus nombres separados por comas, en el orden en que quieras verlas:

\`\`\`
SELECT nombre, email FROM ALUMNO;
\`\`\`

El resultado de una consulta es siempre otra tabla, con las columnas que has pedido. Por eso hay que pedir **todas** las que respondan a la pregunta, y solo esas: en el supuesto de 2024 querían saber qué usuarios entran en MySQL **y desde qué host** (el equipo o la IP desde la que se conectan). Los usuarios de MySQL están en la tabla \`user\` de la base de datos \`mysql\` (se escribe \`mysql.user\`, base y tabla separadas por un punto), así que la consulta correcta es \`SELECT user, host FROM mysql.user\`: con \`SELECT user\` a secas faltaría el host.

## SELECT es DML
Las sentencias de SQL se agrupan por lo que hacen, y el examen pregunta a qué grupo pertenece cada una:
- **DML** (*Data Manipulation Language*, lenguaje de manipulación de datos) trabaja con **los datos** que hay dentro de las tablas: \`SELECT\` (consultarlos), \`INSERT\`, \`UPDATE\` y \`DELETE\`.
- **DDL** (*Data Definition Language*, lenguaje de definición de datos) trabaja con **la estructura**: \`CREATE\`, \`ALTER\`, \`DROP\` y también \`TRUNCATE\` (vacía una tabla de golpe: aunque parezca un DELETE, cuenta como DDL).

La trampa típica: DML significa *Manipulation*, no *Manager*, y crear bases de datos o tablas no es DML sino DDL.

## NULL, el valor que falta
Cuando una celda no tiene dato (un alumno que no ha dado su email), su valor es **NULL**. NULL no es cero ni un texto vacío: significa «desconocido». Por eso **no se compara con \`=\`**: \`email = NULL\` nunca es verdadero, ni siquiera cuando el email falta. Se usa \`IS NULL\` (o \`IS NOT NULL\`):

\`\`\`
SELECT nombre FROM ALUMNO WHERE email IS NULL;
\`\`\`

\`WHERE\` añade una condición: solo salen las filas que la cumplen. Lo verás a fondo en la siguiente lección.

## Cómo se ejecuta
Escribe la consulta en el editor y pulsa **Ejecutar** (o Ctrl+Intro). El punto y coma final separa una sentencia de la siguiente. SQL no distingue mayúsculas en las palabras clave: \`select\` y \`SELECT\` son lo mismo, aunque la costumbre es escribirlas en mayúsculas para distinguirlas de los nombres de tablas y columnas.`,
    objectives: [
      { label: 'Muestra todos los datos de la tabla ALUMNO', check: returnsSame('SELECT * FROM ALUMNO') },
      { label: 'Muestra solo el nombre y el email de cada alumno', check: (db) => db.log.some((e) => e.ok && e.columns?.length === 2) && returnsSame('SELECT nombre, email FROM ALUMNO')(db) },
      { label: 'Lista los alumnos que no tienen email', check: returnsSame('SELECT nombre FROM ALUMNO WHERE email IS NULL') },
    ],
    hints: ['SELECT * FROM ALUMNO;', 'SELECT nombre, email FROM ALUMNO;', 'SELECT nombre FROM ALUMNO WHERE email IS NULL;'],
    exam: ['tai2024A-S2-19', 'tai2024A-P37'],
    curiosity: 'SQL nació en IBM en los años 70 con el nombre SEQUEL (Structured English Query Language). Por eso hay quien lo pronuncia «sícuel».',
  },
  {
    id: 'sql-filtros',
    type: 'sql',
    seed: ['educa'],
    title: 'Filtrar y ordenar: WHERE, LIKE, IN y ORDER BY',
    summary: 'Condiciones, comodines y orden de los resultados.',
    body: `Casi nunca se quieren todas las filas de una tabla: se quieren las que cumplen algo. Para eso está \`WHERE\`, y para ordenar el resultado, \`ORDER BY\`.

## WHERE y sus condiciones
\`WHERE\` va detrás del FROM y filtra las filas que cumplen una condición:
- **Comparaciones**: \`=\` (igual), \`<>\` (distinto; en muchos SGBD también \`!=\`), \`>\`, \`<\`, \`>=\` y \`<=\`. Los textos y las fechas van entre **comillas simples**: \`estado = 'ACTIVA'\`. Los números, sin comillas.
- **Combinar condiciones**: \`AND\` (se cumplen las dos), \`OR\` (basta con una) y \`NOT\` (la contraria). Los paréntesis deciden qué va con qué.
- \`IN ('Madrid', 'Valencia')\` comprueba si el valor está en una lista. Equivale a \`ciudad = 'Madrid' OR ciudad = 'Valencia'\`.
- \`BETWEEN 10 AND 20\` comprueba un rango, **con los extremos incluidos**.

## LIKE y los comodines
\`LIKE\` compara un texto con un **patrón**, en el que hay dos **comodines**:
- \`%\` sustituye a **cualquier cadena** de caracteres, incluso vacía;
- \`_\` sustituye a **un solo** carácter.

Así, \`LIKE '2008%'\` significa «empieza por 2008», \`LIKE '%.pdf'\` «termina en .pdf» y \`LIKE '%beca%'\` «contiene beca». En el supuesto de 2019 se pedían los opositores cuyo DNI empieza por 3: \`WHERE DNI LIKE '3%'\`. Y \`NOT LIKE '%.pdf'\` es «no termina en .pdf». **Trampa**: sin el \`%\`, \`LIKE 'pdf'\` solo encuentra el texto exactamente igual a «pdf».

## ORDER BY
\`ORDER BY columna\` ordena el resultado: \`ASC\` de menor a mayor (es el orden por defecto, no hace falta escribirlo) o \`DESC\` de mayor a menor. Se puede ordenar por varias columnas: \`ORDER BY apellido, nombre\`.

Un truco con fechas: guardadas como 'AAAA-MM-DD', ordenarlas de mayor a menor (\`DESC\`) pone primero las más **recientes**; si son fechas de nacimiento, primero los alumnos **más jóvenes**.

## Quedarse con las N primeras filas
Cada SGBD lo escribe a su manera, y el examen pregunta por el de **SQL Server**:
- **SQL Server**: \`SELECT TOP(10) …\` justo tras el SELECT.
- **MySQL, PostgreSQL y SQLite**: \`LIMIT 10\` al final.
- **Oracle** y el estándar: \`FETCH FIRST 10 ROWS ONLY\` al final.

Para los **últimos 10 usuarios dados de alta** hay que ordenar por fecha de creación de **más reciente a más antigua** y quedarse con los diez primeros: \`SELECT TOP(10) Nombre, Apellido1, Apellido2 FROM Usuarios ORDER BY FechaCreacion DESC;\`. Con \`ASC\` saldrían los diez más antiguos.

## Valores calculados: CASE
A veces se quiere mostrar algo distinto de lo guardado: en el supuesto de 2019, el campo \`IdFormaAcceso\` vale 'L' o 'P' y se pedía mostrar «Ingreso Libre» o «Promoción Interna». Las condiciones dentro de un SELECT se escriben en SQL estándar con **CASE**:
\`\`\`
SELECT IdProceso,
  CASE IdFormaAcceso WHEN 'L' THEN 'Ingreso Libre'
                     WHEN 'P' THEN 'Promocion Interna' END AS FormaAcceso
FROM Proceso;
\`\`\`
\`AS\` pone un **alias**, un nombre a la columna calculada. \`IIF(…)\` existe solo en SQL Server, y \`IF … ENDIF\` no es SQL estándar.`,
    objectives: [
      { label: 'Muestra las matrículas en estado ACTIVA', check: returnsSame("SELECT id_matricula FROM MATRICULA WHERE estado = 'ACTIVA'") },
      { label: 'Muestra los alumnos nacidos en 2008 (pista: LIKE)', check: returnsSame("SELECT nombre FROM ALUMNO WHERE fecha_nacimiento LIKE '2008%'") },
      { label: 'Muestra los centros de Madrid o de Valencia', check: returnsSame("SELECT codigo_centro FROM CENTRO_EDUCATIVO WHERE provincia IN ('Madrid', 'Valencia')") },
      { label: 'Lista los alumnos del más joven al más mayor', check: returnsSame('SELECT nombre FROM ALUMNO ORDER BY fecha_nacimiento DESC', { ordered: true }) },
    ],
    hints: [
      "SELECT * FROM MATRICULA WHERE estado = 'ACTIVA';",
      "SELECT nombre FROM ALUMNO WHERE fecha_nacimiento LIKE '2008%';",
      "SELECT * FROM CENTRO_EDUCATIVO WHERE provincia IN ('Madrid', 'Valencia');",
      'SELECT nombre, fecha_nacimiento FROM ALUMNO ORDER BY fecha_nacimiento DESC;',
    ],
    exam: ['tai2024A-S1R3', 'tai2025X-S1-10', 'tai2019-S1-16', 'tai2019-S1-19'],
  },
  {
    id: 'sql-modificar',
    type: 'sql',
    seed: ['becas'],
    title: 'Modificar datos: INSERT, UPDATE y DELETE',
    summary: 'Añadir, cambiar y borrar filas, y por qué no hay que olvidar el WHERE.',
    body: `Cambias de base de datos: ahora estás en la del **sistema de becas**, la del supuesto I de 2024. Hasta ahora solo has leído datos; aquí vas a añadirlos, cambiarlos y borrarlos. Son las tres sentencias DML que faltan.

## INSERT: añadir filas
\`\`\`
INSERT INTO CuerpoBecado (Codigo, Denominacion) VALUES ('TAI', 'Técnico Auxiliar de Informática');
\`\`\`
Se escribe **INSERT INTO** tabla, las columnas que vas a rellenar entre paréntesis, y **VALUES** con los valores en el mismo orden. Los textos van entre comillas simples, y cada comilla que se abre se cierra: en el examen, la opción incorrecta tenía una comilla sin cerrar. Es exactamente la pregunta 3 del supuesto I de 2024. Como \`IdCuerpoBecado\` es la clave primaria **autonumérica** (la base de datos le da valor sola), no hace falta indicarla.

## UPDATE: cambiar filas
\`\`\`
UPDATE tabla SET columna = valor WHERE condición;
\`\`\`
\`SET\` dice qué columna cambia y a qué valor; \`WHERE\`, en qué filas. El valor nuevo puede calcularse a partir del antiguo: para **subir un 10 %** la duración de todos los ejercicios (supuesto de 2019), \`UPDATE Ejercicio SET Duracion = Duracion * 1.1\`. Multiplicar por 1,1 es sumar el 10 %.

## DELETE: borrar filas
\`\`\`
DELETE FROM tabla WHERE condición;
\`\`\`
**Cuidado**: un \`UPDATE\` o un \`DELETE\` **sin WHERE** afecta a **todas** las filas de la tabla. Es el error más famoso del SQL.

## DELETE, TRUNCATE y DROP
Las tres «borran», pero cosas distintas:
- \`DELETE\` borra **filas** (todas, si no hay WHERE), y **la tabla sigue existiendo** con su definición. Es la respuesta cuando preguntan cómo eliminar los datos sin eliminar la tabla.
- \`TRUNCATE TABLE\` vacía la tabla entera de golpe, más rápido que un DELETE; también conserva la definición. Es DDL.
- \`DROP\` elimina el **objeto** entero: \`DROP TABLE\` borra la tabla con sus datos y su definición, y también existen \`DROP DATABASE\` o \`DROP INDEX\`.

**Trampa del examen de 2022**: es falso que DELETE sirva para borrar objetos como bases de datos, tablas o índices; eso es DROP.

## La integridad referencial en acción
Las **claves foráneas** protegen la coherencia de los datos: no puedes borrar un interesado que tiene solicitudes, porque esas solicitudes se quedarían apuntando a alguien que no existe. Compruébalo en el último objetivo y lee el mensaje de error.`,
    objectives: [
      { label: "Da de alta el cuerpo con código 'TAI' (Técnico Auxiliar de Informática)", check: count("SELECT COUNT(*) FROM CuerpoBecado WHERE Codigo = 'TAI'", 1) },
      { label: 'Cambia la solicitud 3 al estado Concedida (IdEstado = 3)', check: count('SELECT IdEstado FROM SolicitudBeca WHERE IdSolicitudBeca = 3', 3) },
      {
        label: "Borra el fichero 'foto.png' (y solo ese)",
        check: allSql(count("SELECT COUNT(*) FROM FicheroAdjunto WHERE Denominacion = 'foto.png'", 0), count('SELECT COUNT(*) FROM FicheroAdjunto', 7)),
      },
      { label: 'Intenta borrar a la interesada con DNI 00000000T y lee por qué falla', check: ranSql(/^delete from interesado/i, { ok: false }) },
    ],
    hints: [
      "INSERT INTO CuerpoBecado (Codigo, Denominacion) VALUES ('TAI', 'Técnico Auxiliar de Informática');",
      'UPDATE SolicitudBeca SET IdEstado = 3 WHERE IdSolicitudBeca = 3;',
      "DELETE FROM FicheroAdjunto WHERE Denominacion = 'foto.png';",
      "DELETE FROM Interesado WHERE DocumentoIdentidad = '00000000T';",
    ],
    exam: ['tai2024A-S1-3', 'tai2022-P22', 'tai2022-P43', 'tai2019-S1-18'],
  },
  {
    id: 'sql-crear',
    type: 'sql',
    seed: ['becas'],
    title: 'Crear tablas y restricciones',
    summary: 'CREATE TABLE, claves primarias y foráneas, y UNIQUE (supuestos 2024 y 2025).',
    body: `Hasta ahora has trabajado con tablas que ya existían. Crearlas es tarea del **DDL**, y la sentencia principal es \`CREATE TABLE\`.

## CREATE TABLE
Define una tabla nueva: su nombre y, para cada columna, su nombre, su **tipo** de dato y sus **restricciones** (reglas que los datos deben cumplir).

\`\`\`
CREATE TABLE Subsanacion (
  IdSubsanacion BIGINT PRIMARY KEY,
  IdSolicitudBeca BIGINT NOT NULL REFERENCES SolicitudBeca(IdSolicitudBeca),
  TextoFundamento VARCHAR(2000)
);
\`\`\`

Los **tipos** más comunes: \`INT\` o \`BIGINT\` (enteros; BIGINT admite números más grandes), \`VARCHAR(n)\` (texto de hasta n caracteres; en Oracle, \`VARCHAR2\`), \`CHAR(n)\` (texto de longitud fija), \`DATE\` (fecha) y \`DECIMAL(p, s)\` (números con decimales exactos).

Las **restricciones**:
- \`PRIMARY KEY\`: la clave primaria (única y no nula).
- \`REFERENCES Tabla(columna)\`: la **clave foránea**. También se puede escribir al final como \`FOREIGN KEY (col) REFERENCES Tabla(col)\`.
- \`NOT NULL\`: el campo es obligatorio.
- \`UNIQUE\`: no puede haber valores repetidos.
- \`CHECK (condición)\`: el valor debe cumplir una condición, por ejemplo \`CHECK (nota BETWEEN 0 AND 10)\`.
- \`DEFAULT valor\`: el valor que se pone si no se indica ninguno.

En los supuestos de 2022 y 2024 preguntaron cuál era la sentencia correcta para crear una tabla: \`CREATE TABLE nombre (columna tipo, …);\`, a secas. No existe «CREATE NEW TABLE», y \`ALTER\` modifica una tabla que ya existe, \`INSERT\` añade filas y \`DROP\` la borra.

## Modificar una tabla: ALTER TABLE
\`ALTER TABLE\` cambia la estructura de una tabla existente: añadir una columna (\`ADD\`), quitarla (\`DROP COLUMN\`) o añadir una restricción (\`ADD CONSTRAINT nombre …\`).

## UNIQUE e índices
Un **índice** es una estructura auxiliar, como el índice de un libro, que permite encontrar filas sin recorrer toda la tabla: acelera mucho las búsquedas por esa columna.

En el supuesto de 2025 preguntaron cómo impedir DNI duplicados en ALUMNO **con el máximo rendimiento** en las búsquedas. La respuesta en Oracle es:
\`\`\`
ALTER TABLE ALUMNO ADD CONSTRAINT dni_unique UNIQUE (dni);
\`\`\`
La restricción UNIQUE **impide duplicados** y, además, el SGBD crea por debajo un **índice único**, que acelera las búsquedas: cumple las dos condiciones. Un \`CREATE INDEX\` normal acelera las búsquedas, pero **no** impide duplicados. Y hacer el DNI clave primaria no era correcto, porque la tabla ya tiene la suya, \`id_alumno\`.

SQLite, el motor de esta práctica, no admite añadir restricciones con ALTER TABLE, así que aquí el equivalente es crear directamente el índice único:
\`\`\`
CREATE UNIQUE INDEX idx_email ON Interesado (Email);
\`\`\`

## Usuarios de la base de datos
La aplicación no debería conectarse con el usuario administrador, sino con uno propio. En Oracle se crea con:
\`\`\`
CREATE USER EDUCA_USER IDENTIFIED BY password123;
\`\`\`
\`IDENTIFIED BY\` indica la contraseña. Después se le dan permisos con \`GRANT\` (por ejemplo, \`GRANT CREATE SESSION TO EDUCA_USER\` para que pueda conectarse).

*${SQLITE_NOTE}*`,
    objectives: [
      { label: 'Crea la tabla Subsanacion con IdSubsanacion, IdSolicitudBeca y TextoFundamento', check: tableHas('Subsanacion', ['IdSubsanacion', 'IdSolicitudBeca', 'TextoFundamento']) },
      { label: 'Haz que IdSolicitudBeca sea clave foránea hacia SolicitudBeca', check: hasForeignKey('Subsanacion', 'SolicitudBeca') },
      { label: 'Inserta una subsanación para la solicitud 3', check: count('SELECT COUNT(*) FROM Subsanacion WHERE IdSolicitudBeca = 3', 1) },
      {
        label: 'Impide que dos interesados tengan el mismo Email',
        check: dbHas(
          "SELECT COUNT(*) FROM sqlite_master WHERE type = 'index' AND tbl_name = 'Interesado' AND sql LIKE '%UNIQUE%' AND sql LIKE '%Email%'",
          (r) => r[0][0] > 0,
        ),
      },
    ],
    hints: [
      'CREATE TABLE Subsanacion (IdSubsanacion BIGINT PRIMARY KEY, IdSolicitudBeca BIGINT, TextoFundamento VARCHAR(2000));',
      'Si ya la creaste sin clave foránea: DROP TABLE Subsanacion; y créala con … IdSolicitudBeca BIGINT REFERENCES SolicitudBeca(IdSolicitudBeca) …',
      "INSERT INTO Subsanacion VALUES (1, 3, 'Falta el certificado de empadronamiento');",
      'CREATE UNIQUE INDEX idx_email ON Interesado (Email);',
    ],
    exam: ['tai2024A-S1-13', 'tai2025A-S1-1', 'tai2025A-S1R5', 'tai2022-S1-4'],
  },
  {
    id: 'sql-join',
    type: 'sql',
    seed: ['educa'],
    title: 'Combinar tablas: JOIN',
    summary: 'INNER JOIN y LEFT JOIN, la consulta que cayó en el supuesto de 2025.',
    body: `En una base de datos relacional los datos están repartidos en varias tablas, precisamente para no repetirlos: el nombre del alumno está en ALUMNO y el estado de su matrícula, en MATRICULA. Para ver los dos juntos hay que **combinar** las tablas, y eso se hace con **JOIN**, indicando por qué columnas casan las filas de una con las de otra.

\`\`\`
SELECT ALUMNO.nombre, MATRICULA.estado
FROM ALUMNO
INNER JOIN MATRICULA ON ALUMNO.id_alumno = MATRICULA.id_alumno;
\`\`\`

Tras \`ON\` va la **condición de unión**: normalmente, que la clave foránea de una tabla coincida con la clave primaria de la otra.

## Los tipos de JOIN
- **INNER JOIN** (o simplemente JOIN): devuelve solo las filas que tienen pareja en **las dos** tablas. Un alumno sin matrículas no aparece. Es la respuesta de la pregunta 2 del supuesto I de 2025: «solamente los alumnos que tienen matrículas asociadas».
- **LEFT JOIN** (o LEFT OUTER JOIN): devuelve **todas** las filas de la tabla de la izquierda (la que va en el FROM), tengan pareja o no; cuando no la tienen, las columnas de la otra tabla salen a NULL. Sirve para encontrar a «los que no tienen…»: \`LEFT JOIN MATRICULA … WHERE MATRICULA.id_alumno IS NULL\` da los alumnos sin matrícula.
- **RIGHT JOIN** es lo mismo pero conservando todas las de la derecha, y **FULL OUTER JOIN** conserva todas las de las dos.

Se pueden encadenar varios JOIN para llegar a una tercera tabla (de ALUMNO a MATRICULA y de MATRICULA a PROGRAMA_FORMATIVO).

## Alias y columnas ambiguas
Un **alias** es un nombre corto para una tabla, que ahorra escribir: \`FROM ALUMNO a JOIN MATRICULA m ON a.id_alumno = m.id_alumno\`.

Si una columna existe en las dos tablas (como \`id_alumno\`), hay que poner delante el nombre de la tabla o su alias; si no, el SGBD no sabe a cuál te refieres y da el error de «columna ambigua».

## La trampa: el producto cartesiano
\`SELECT * FROM ALUMNO, MATRICULA\` sin ninguna condición hace el **producto cartesiano**: combina **cada** alumno con **todas** las matrículas, sean suyas o no. Con 10 alumnos y 20 matrículas salen 200 filas sin sentido. Es la forma antigua de escribir un JOIN, y solo funciona si se añade la condición en el WHERE.`,
    objectives: [
      { label: 'Muestra los alumnos que tienen matrícula, con INNER JOIN', check: allSql(ranSql(/join/i), returnsSame('SELECT a.nombre FROM ALUMNO a INNER JOIN MATRICULA m ON a.id_alumno = m.id_alumno')) },
      {
        label: 'Muestra el nombre de cada alumno junto al nombre del programa en el que está matriculado',
        check: returnsSame('SELECT a.nombre, p.nombre FROM ALUMNO a JOIN MATRICULA m ON a.id_alumno = m.id_alumno JOIN PROGRAMA_FORMATIVO p ON p.id_programa = m.id_programa'),
      },
      {
        label: 'Encuentra a los alumnos sin ninguna matrícula (con LEFT JOIN … IS NULL)',
        check: allSql(ranSql(/left (outer )?join/i), returnsSame('SELECT nombre FROM ALUMNO WHERE id_alumno NOT IN (SELECT id_alumno FROM MATRICULA)')),
      },
    ],
    hints: [
      'SELECT ALUMNO.nombre FROM ALUMNO INNER JOIN MATRICULA ON ALUMNO.id_alumno = MATRICULA.id_alumno;',
      'SELECT a.nombre, p.nombre FROM ALUMNO a JOIN MATRICULA m ON a.id_alumno = m.id_alumno JOIN PROGRAMA_FORMATIVO p ON p.id_programa = m.id_programa;',
      'SELECT a.nombre FROM ALUMNO a LEFT JOIN MATRICULA m ON a.id_alumno = m.id_alumno WHERE m.id_matricula IS NULL;',
    ],
    exam: ['tai2025A-S1-2'],
  },
  {
    id: 'sql-agrupar',
    type: 'sql',
    seed: ['educa'],
    title: 'Contar y agrupar: COUNT, GROUP BY y HAVING',
    summary: 'Funciones de agregado y grupos (supuesto 2025).',
    body: `Muchas preguntas no piden filas, sino **resúmenes**: cuántos alumnos hay, cuál es la nota media, cuántas matrículas tiene cada programa. Para eso están las funciones de agregado y GROUP BY.

## Funciones de agregado
Una **función de agregado** resume muchas filas en un solo valor:
- \`COUNT(*)\` cuenta las filas; \`COUNT(columna)\` cuenta las que tienen valor (no NULL) en esa columna.
- \`SUM(columna)\` suma, \`AVG(columna)\` calcula la **media**, y \`MAX\` y \`MIN\` dan el mayor y el menor.

\`\`\`
SELECT COUNT(*) FROM ALUMNO;
\`\`\`

## GROUP BY: un resultado por grupo
Con **GROUP BY** las filas se reparten en **grupos** según el valor de una columna, y la función de agregado se calcula **en cada grupo**. «Número de matrículas por programa formativo», la pregunta 3 del supuesto I de 2025, se escribe así:

\`\`\`
SELECT id_programa, COUNT(*) FROM MATRICULA GROUP BY id_programa;
\`\`\`

La regla de oro: **toda columna del SELECT que no esté dentro de una función de agregado tiene que aparecer en el GROUP BY**. Si pides \`id_programa\` y \`COUNT(*)\` sin agrupar, el SGBD no sabe qué id_programa mostrar junto al total.

Las trampas de las otras opciones del examen: \`GROUP id_programa\` (falta el BY), \`SUM(*)\` (no existe: SUM necesita una columna, y sumar identificadores no cuenta nada) o pedir \`id_programa\` sin agrupar.

## WHERE frente a HAVING
- **WHERE** filtra **filas**, **antes** de agrupar. No admite funciones de agregado.
- **HAVING** filtra **grupos**, **después** de agrupar, y sí admite funciones de agregado.

En el supuesto de 2019 se pedían los opositores con **más de una** solicitud. Hay que contar por opositor y quedarse con los grupos cuyo recuento supere 1:
\`\`\`
SELECT IdOpositor, COUNT(IdSolicitud) FROM Solicitud
GROUP BY IdOpositor HAVING COUNT(IdSolicitud) > 1;
\`\`\`

Y se pueden combinar: para los programas con más de una matrícula **activa**, primero \`WHERE estado = 'ACTIVA'\` (filtra filas), después \`GROUP BY id_programa\` y al final \`HAVING COUNT(*) > 1\` (filtra grupos).

## Vistas
Una **vista** es una consulta guardada con nombre, que después se usa como si fuera una tabla. Se crea con \`CREATE VIEW nombre AS\` seguido del SELECT. El supuesto de 2025 extraordinario pedía una vista con los expedientes tramitados por cada usuario:
\`\`\`
CREATE VIEW ExpTramitados AS
SELECT IdUsuarioTramitador, COUNT(IdExpediente) FROM Expedientes GROUP BY IdUsuarioTramitador;
\`\`\`
De las cuatro opciones, era la única que contaba y agrupaba bien. (En un SQL Server real, la columna calculada necesitaría además un alias, como \`AS Total\`.)`,
    objectives: [
      { label: 'Cuenta cuántos alumnos hay', check: returnsSame('SELECT COUNT(*) FROM ALUMNO') },
      { label: 'Muestra el número de matrículas por programa formativo', check: allSql(ranSql(/group by/i), returnsSame('SELECT id_programa, COUNT(*) FROM MATRICULA GROUP BY id_programa')) },
      {
        label: 'Muestra los programas con más de una matrícula ACTIVA (usa HAVING)',
        check: allSql(ranSql(/having/i), returnsSame("SELECT id_programa FROM MATRICULA WHERE estado = 'ACTIVA' GROUP BY id_programa HAVING COUNT(*) > 1")),
      },
      { label: 'Calcula la media del valor de los indicadores', check: returnsSame('SELECT AVG(valor) FROM INDICADOR') },
    ],
    hints: [
      'SELECT COUNT(*) FROM ALUMNO;',
      'SELECT id_programa, COUNT(*) FROM MATRICULA GROUP BY id_programa;',
      "SELECT id_programa, COUNT(*) FROM MATRICULA WHERE estado = 'ACTIVA' GROUP BY id_programa HAVING COUNT(*) > 1;",
      'SELECT AVG(valor) FROM INDICADOR;',
    ],
    exam: ['tai2025A-S1-3', 'tai2025X-S1-9', 'tai2019-S1-17'],
  },
  {
    id: 'sql-subconsultas',
    type: 'sql',
    seed: ['becas'],
    title: 'Subconsultas',
    summary: 'Consultas dentro de consultas: la pregunta de reserva de 2024, resuelta paso a paso.',
    body: `Una **subconsulta** es un SELECT metido dentro de otra sentencia, entre paréntesis. Sirve cuando para responder una pregunta necesitas antes la respuesta de otra: «los ficheros de la solicitud del interesado con tal DNI» exige saber primero cuál es ese interesado. Se resuelve **de dentro hacia fuera**: primero la subconsulta y después la consulta que la contiene.

## Con = o con IN
- Con \`=\`, la subconsulta debe devolver **un solo valor** (una fila y una columna): \`WHERE IdInteresado = (SELECT IdInteresado FROM Interesado WHERE DocumentoIdentidad = '00000000T')\`. Si devolviera varios, daría error.
- Con \`IN\`, puede devolver **varios** valores: \`WHERE IdInteresado IN (SELECT IdInteresado FROM SolicitudBeca WHERE IdEstado = 3)\` da los interesados con alguna solicitud concedida.
- \`NOT IN\` y \`NOT EXISTS\` sirven para buscar los que **no** tienen algo: los interesados cuyo id no está entre los que han presentado solicitud.

## La reserva 3 del supuesto I de 2024
Pedía los ficheros adjuntos que **no son PDF** de la solicitud de 2024 del interesado con DNI 00000000T. Se construye por capas, de dentro hacia fuera:
1. El interesado: \`SELECT IdInteresado FROM Interesado WHERE DocumentoIdentidad = '00000000T'\`.
2. Su solicitud de 2024: \`SELECT IdSolicitudBeca FROM SolicitudBeca WHERE AñoConvocatoria = 2024 AND IdInteresado = (…paso 1…)\`.
3. Sus ficheros que no son PDF: \`SELECT * FROM FicheroAdjunto WHERE Denominacion NOT LIKE '%.pdf' AND IdSolicitudBeca = (…paso 2…)\`.

Las opciones incorrectas fallaban por detalles, y así es casi siempre en las preguntas de SQL del examen: a una le faltaba un \`FROM\` dentro de la subconsulta, otra usaba \`LIKE\` donde debía ir \`NOT LIKE\`, y otra escribía \`'pdf'\` sin el comodín \`%\`. Lee cada opción entera, pieza por pieza, antes de elegir.`,
    objectives: [
      {
        label: 'Resuelve la reserva 3 de 2024: los ficheros no PDF de la solicitud de 2024 del DNI 00000000T',
        check: returnsSame(
          "SELECT IdFicheroAdjunto FROM FicheroAdjunto WHERE Denominacion NOT LIKE '%.pdf' AND IdSolicitudBeca = (SELECT IdSolicitudBeca FROM SolicitudBeca WHERE AñoConvocatoria = 2024 AND IdInteresado = (SELECT IdInteresado FROM Interesado WHERE DocumentoIdentidad = '00000000T'))",
        ),
      },
      {
        label: 'Muestra los interesados con alguna solicitud concedida (IdEstado = 3), usando una subconsulta con IN',
        check: allSql(ranSql(/in \(\s*select/i), returnsSame('SELECT Nombre FROM Interesado WHERE IdInteresado IN (SELECT IdInteresado FROM SolicitudBeca WHERE IdEstado = 3)')),
      },
      {
        label: 'Encuentra a los interesados que no han presentado ninguna solicitud',
        check: returnsSame('SELECT Nombre FROM Interesado WHERE IdInteresado NOT IN (SELECT IdInteresado FROM SolicitudBeca)'),
      },
    ],
    hints: [
      "SELECT * FROM FicheroAdjunto WHERE Denominacion NOT LIKE '%.pdf' AND IdSolicitudBeca = (SELECT IdSolicitudBeca FROM SolicitudBeca WHERE AñoConvocatoria = 2024 AND IdInteresado = (SELECT IdInteresado FROM Interesado WHERE DocumentoIdentidad = '00000000T'));",
      'SELECT Nombre FROM Interesado WHERE IdInteresado IN (SELECT IdInteresado FROM SolicitudBeca WHERE IdEstado = 3);',
      'SELECT Nombre FROM Interesado WHERE IdInteresado NOT IN (SELECT IdInteresado FROM SolicitudBeca);',
    ],
    exam: ['tai2024A-S1R3'],
  },
  {
    id: 'sql-transacciones',
    type: 'sql',
    seed: ['becas'],
    title: 'Transacciones y disparadores',
    summary: 'BEGIN, ROLLBACK y COMMIT para deshacer errores, y triggers que se ejecutan solos.',
    body: `Imagina una transferencia bancaria: restar 100 € de una cuenta y sumarlos a otra. Si el sistema se cae entre las dos operaciones, el dinero desaparece. Las **transacciones** existen para que eso no pueda pasar.

## Qué es una transacción
Una **transacción** es un grupo de operaciones que se ejecutan como una unidad: **o se hacen todas, o no se hace ninguna**. Las garantías que da un SGBD relacional se resumen en las siglas **ACID**:
- **Atomicidad**: todo o nada. Si algo falla a mitad, se deshace lo hecho.
- **Consistencia**: la base de datos pasa de un estado válido a otro estado válido, cumpliendo todas las reglas (claves, restricciones).
- **Aislamiento** (*Isolation*): las transacciones que se ejecutan a la vez no se ven a medias unas a otras.
- **Durabilidad**: una vez confirmada, la transacción permanece aunque se vaya la luz un segundo después.

## Las órdenes
- \`BEGIN;\` (o \`START TRANSACTION\`) abre una transacción.
- \`COMMIT;\` **confirma** los cambios y los hace definitivos.
- \`ROLLBACK;\` **deshace** todo lo hecho desde el BEGIN. Es la respuesta del examen de 2025: la sentencia para «restituir todas las modificaciones desde el inicio de una transacción, o desde un punto de retorno».
- \`SAVEPOINT nombre\` marca un **punto de salvaguarda** dentro de la transacción, y \`ROLLBACK TO SAVEPOINT nombre\` deshace solo lo hecho desde ese punto, sin perder lo anterior. Lo preguntaron para Oracle en 2019.

En la práctica vas a provocar un desastre controlado: abre una transacción, borra **todos** los ficheros adjuntos (sí, sin WHERE) y deshazlo con ROLLBACK.

## Concurrencia: anomalías y niveles de aislamiento
Cuando varias transacciones trabajan a la vez sobre los mismos datos, pueden aparecer tres **anomalías** de lectura:
- **Lectura sucia**: lees un dato que otra transacción ha cambiado pero aún no ha confirmado (y que quizá deshaga).
- **Lectura no repetible**: lees una fila dos veces y la segunda tiene otro valor, porque otra transacción la modificó y confirmó entre medias.
- **Lectura fantasma**: repites una consulta y aparecen filas nuevas que otra transacción ha insertado.

Las «lecturas hundidas» que aparecían en una opción del examen de 2022 **no existen**.

El estándar ANSI define cuatro **niveles de aislamiento**, de menos a más protección:

| Nivel | Lectura sucia | No repetible | Fantasma |
|---|---|---|---|
| READ UNCOMMITTED | puede ocurrir | puede ocurrir | puede ocurrir |
| READ COMMITTED | evitada | puede ocurrir | puede ocurrir |
| REPEATABLE READ | evitada | evitada | puede ocurrir |
| SERIALIZABLE | evitada | evitada | evitada |

La pregunta de 2025 extraordinario: la **lectura repetible** protege contra la lectura sucia y la no repetible, **pero no contra la fantasma**.

## Disparadores (triggers)
Un **disparador** o **trigger** es un bloque de código que el SGBD ejecuta **automáticamente** cuando ocurre un evento sobre una tabla: un \`INSERT\`, un \`UPDATE\` o un \`DELETE\`. Puede ejecutarse **antes** del cambio (\`BEFORE\`, útil para validarlo) o **después** (\`AFTER\`, útil para registrar lo ocurrido). Si el trigger falla, la operación que lo disparó **se cancela automáticamente**, sin tener que programarlo: esa afirmación, presentada al revés, era la incorrecta del examen de 2024.

\`\`\`
CREATE TRIGGER validar_cambio BEFORE UPDATE ON SolicitudBeca
FOR EACH ROW WHEN NEW.AñoConvocatoria < 2020
BEGIN
  SELECT RAISE(ABORT, 'Año de convocatoria no válido');
END;
\`\`\`

- La cabecera \`CREATE TRIGGER nombre BEFORE UPDATE ON tabla\` es la sintaxis **ANSI** que preguntaron en 2025 (con la tabla Departamento). La tabla va tras **ON**, no tras «OF TABLE» ni «IN».
- Para vigilar **una columna concreta** se añade \`OF columna\`: \`CREATE TRIGGER Validar_salario BEFORE UPDATE OF Salario ON Empleados\` (examen de 2019).
- \`FOR EACH ROW\` hace que se ejecute una vez por cada fila afectada, y \`NEW\` es la fila con los valores nuevos (\`OLD\`, con los antiguos).
- El cuerpo con \`RAISE\` es propio de SQLite; en Oracle se usa \`RAISE_APPLICATION_ERROR\`.

**SQL Server** distingue tres tipos de desencadenadores: **DML** (saltan con INSERT, UPDATE o DELETE), **DDL** (con CREATE, ALTER, DROP…) y de **LOGON** (al iniciar sesión).`,
    objectives: [
      {
        label: 'Abre una transacción, borra todos los ficheros adjuntos y deshazlo con ROLLBACK',
        check: allSql(ranSql(/^delete from ficheroadjunto;?$/i), ranSql(/^rollback/i), count('SELECT COUNT(*) FROM FicheroAdjunto', 8)),
      },
      {
        label: 'Crea un trigger BEFORE UPDATE sobre SolicitudBeca',
        check: dbHas("SELECT sql FROM sqlite_master WHERE type = 'trigger' AND tbl_name = 'SolicitudBeca'", (r) => r.some(([s]) => /before\s+update/i.test(s))),
      },
      { label: 'Comprueba que el trigger impide una actualización no válida', check: ranSql(/^update solicitudbeca/i, { ok: false }) },
    ],
    hints: [
      'BEGIN; luego DELETE FROM FicheroAdjunto; (mira con SELECT COUNT(*) FROM FicheroAdjunto; que no queda ninguno) y ROLLBACK;',
      "CREATE TRIGGER validar_cambio BEFORE UPDATE ON SolicitudBeca FOR EACH ROW WHEN NEW.AñoConvocatoria < 2020 BEGIN SELECT RAISE(ABORT, 'Año de convocatoria no válido'); END;",
      'UPDATE SolicitudBeca SET AñoConvocatoria = 2010 WHERE IdSolicitudBeca = 1;',
    ],
    exam: ['tai2025A-P43', 'tai2025A-P44', 'tai2024A-P39', 'tai2025X-P38', 'tai2025X-P39', 'tai2022-P33', 'tai2022-P42', 'tai2019-P42', 'tai2019-P43', 'tai2024A-S1-14'],
  },
  sqlFabricantes,
];
