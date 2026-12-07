// Lecciones de lectura del bloque III que explican las preguntas oficiales
// que no tenían práctica: el modelo E/R extendido y los DFD de Métrica v3
// (B3T01), lenguajes (B3T02 y B3T05), el SQL propio de cada fabricante
// (B3T03), el frontal web y su seguridad (B3T07), la accesibilidad (B3T08) y
// las pruebas, la calidad y las metodologías (B3T09). Cada dato sale de las
// fichas del temario, ya contrastadas, o de la explicación de la plantilla
// oficial.

export const bdDisenoEr = {
  id: 'bd-er-metrica',
  type: 'concept',
  title: 'El modelo E/R extendido y los diagramas de flujo de datos de Métrica v3',
  summary: 'Entidad, atributo, dominio, cardinalidad; generalización, especialización, agregación y asociación; los símbolos del diagrama; los DFD y la desnormalización.',
  body: `Antes de crear tablas se dibuja el **modelo conceptual**: qué cosas hay que guardar y cómo se relacionan. El examen lo pregunta con las **definiciones de Métrica v3**, la metodología de desarrollo de la Administración, que hay que conocer casi palabra por palabra, porque las opciones falsas cambian un detalle.

## Los conceptos básicos
- **Entidad**: un **objeto, real o abstracto, acerca del cual se desea almacenar información** en la base de datos (un alumno, una matrícula, un curso).
- **Atributo**: una **propiedad** asociada a un conjunto de entidades (el nombre, la fecha de nacimiento). Cada atributo se define sobre **un solo dominio**.
- **Dominio**: el **conjunto de valores** que puede tomar un atributo (los números del 1 al 10, las fechas…). Tiene **existencia propia**: existe aunque ninguna entidad lo use.
- **Relación**: una asociación entre entidades («un alumno *se matricula en* un curso»).
- **Cardinalidad**: según Métrica v3, representa **la participación en la relación de cada una de las entidades afectadas**, es decir, el número **mínimo y máximo** de ocurrencias de una entidad que pueden relacionarse con una de la otra: (0,1), (1,1), (0,N), (1,N).
- **Tipo de correspondencia**: el número **máximo** de ocurrencias de cada entidad que intervienen en la relación: **1:1, 1:N o N:M**.
- **Clave candidata**: cualquier conjunto mínimo de atributos que identifica cada ocurrencia sin ambigüedad. De entre ellas se elige la **clave primaria**; las demás son **alternativas**.

En las preguntas tipo test, distingue las definiciones: «objeto real o abstracto» es la **entidad**; «propiedad de un conjunto de entidades», el **atributo**; «conexión o asociación entre entidades», la **relación**.

## Cómo se dibuja
- **Rectángulo**: entidad (con **doble línea**, una entidad **débil**, que depende de otra para existir).
- **Rombo**: relación.
- **Elipse**: atributo. **Subrayado**, si es clave; con **doble línea**, **multivaluado** (puede tener varios valores, como varios teléfonos); con **línea discontinua**, **derivado** (se **calcula** a partir de otros, como la edad a partir de la fecha de nacimiento); y si de una elipse cuelgan otras, es **compuesto** (la dirección, con calle, número y ciudad).

## El modelo extendido
El modelo E/R **extendido** añade mecanismos para representar jerarquías y relaciones complejas:
- **Generalización**: a partir de varias entidades parecidas (**subtipos**: alumno, profesor) se **abstrae** una más general (**supertipo**: persona). Va de abajo arriba.
- **Especialización**: lo contrario, de un **supertipo** se derivan **subtipos**. Los subtipos **heredan** todos los atributos y relaciones del supertipo, y añaden los suyos. Las opciones falsas del examen invertían supertipo y subtipo.
- **Agregación**: se toma **una relación con sus entidades** y se trata como **un nuevo tipo de entidad** de nivel superior, para poder relacionarla con otras. Por ejemplo, «alumno se matricula en curso» se convierte en la entidad *matrícula*, que se relaciona con *pago*.
- **Asociación**: relaciona dos tipos de entidad que pertenecen **normalmente a dominios independientes**, pero que **coyunturalmente se asocian** (por ejemplo, un vehículo y un conductor durante un alquiler). PERT o regresión, que eran las otras opciones, no tienen nada que ver con el modelo E/R.

## Los diagramas de flujo de datos
El **DFD** describe **qué hace** el sistema con la información (no cómo la guarda). Sus elementos según Métrica v3:
- **Entidad externa**: alguien o algo de fuera que da o recibe datos (el ciudadano, otro organismo).
- **Proceso**: transforma los datos.
- **Almacén de datos**: información **en reposo**, guardada para usarla después (no «en movimiento»).
- **Flujo de datos**: el **movimiento** de los datos entre los demás elementos. Siempre pasa por un proceso: **no puede ir directamente entre dos almacenes**, ni entre dos entidades externas.
- En los sistemas de tiempo real se añaden el **proceso de control**, que **coordina y sincroniza las actividades de otros procesos**, y el **flujo de control**, una señal que activa o desactiva un proceso y que no transporta datos.

## Del modelo a la base de datos: desnormalizar
Al pasar al **modelo físico**, en un sistema gestor concreto, a veces se rompe la normalización a propósito. Según las «Técnicas y prácticas» de Métrica v3, para **reducir o simplificar el número de accesos** a la base de datos se pueden **introducir elementos redundantes** (repetir un dato para no tener que unir tablas en cada consulta), siempre de forma **controlada**. Normalizar más (FNBC) haría justo lo contrario: más tablas y más uniones.`,
  quiz: [
    {
      q: 'Un objeto real o abstracto acerca del cual se desea almacenar información es…',
      options: ['un atributo', 'una entidad', 'una relación', 'un dominio'],
      answer: 1,
      why: 'Definición de entidad de Métrica v3.',
    },
    {
      q: 'La elipse con línea discontinua representa un atributo…',
      options: ['clave', 'multivaluado', 'derivado', 'compuesto'],
      answer: 2,
      why: 'Se calcula a partir de otros.',
    },
    {
      q: 'Tratar una relación con sus entidades como una nueva entidad de nivel superior es…',
      options: ['generalización', 'especialización', 'agregación', 'asociación'],
      answer: 2,
      why: 'La agregación sube un nivel de abstracción.',
    },
    {
      q: 'En un DFD, un flujo de datos NO puede ir…',
      options: ['de una entidad externa a un proceso', 'de un proceso a un almacén', 'directamente entre dos almacenes', 'de un almacén a un proceso'],
      answer: 2,
      why: 'Siempre interviene un proceso.',
    },
    {
      q: 'Para reducir accesos en el diseño físico se puede…',
      options: ['normalizar hasta FNBC', 'introducir redundancia controlada', 'eliminar entidades', 'quitar las claves'],
      answer: 1,
      why: 'Es la desnormalización.',
    },
  ],
  exam: ['tai2025A-P39', 'tai2025X-P35', 'tai2025X-P36', 'tai2024A-P31', 'tai2024A-P33', 'tai2024A-S1-17', 'tai2022-P36', 'tai2019-P35'],
  temas: ['B3T01'],
};

export const sqlFabricantes = {
  id: 'sql-fabricantes',
  type: 'concept',
  title: 'El SQL de cada fabricante: Oracle, SQL Server y MySQL',
  summary: 'Familias de órdenes (DDL, DML, DCL, TCL), DROP frente a DELETE, PL/SQL y T-SQL, procedimientos de SQL Server, INSTR de Oracle, DBCC CHECKIDENT y AUTO_INCREMENT.',
  body: `El SQL de las prácticas es el estándar, pero cada sistema gestor añade su propia sintaxis y sus funciones, y los supuestos las preguntan: **Oracle**, **SQL Server** (de Microsoft, con su dialecto **Transact-SQL** o T-SQL) y **MySQL**.

## Las familias de órdenes
Las sentencias SQL se agrupan según lo que hacen:
- **DDL** (*Data Definition Language*), que define la **estructura**: \`CREATE\`, \`ALTER\`, \`DROP\`, \`TRUNCATE\`.
- **DML** (*Data Manipulation Language*), que maneja los **datos**: \`INSERT\`, \`UPDATE\`, \`DELETE\` (y \`SELECT\`, que a veces se separa como **DQL**, de consulta).
- **DCL** (*Data Control Language*), que controla los **permisos**: \`GRANT\` (conceder), \`REVOKE\` (retirar) y, en SQL Server, **\`DENY\`** (**denegar** expresamente, que gana a cualquier GRANT).
- **TCL** (*Transaction Control Language*): \`COMMIT\`, \`ROLLBACK\`, \`SAVEPOINT\`.

## Borrar: DROP, DELETE y TRUNCATE
- **\`DROP TABLE\`** (DDL) elimina **la tabla entera**: su **estructura junto con todos sus datos**. No admite \`WHERE\`.
- **\`DELETE FROM … WHERE …\`** (DML) borra **filas**, las que cumplan la condición, y la tabla sigue existiendo.
- **\`TRUNCATE TABLE\`** (DDL) vacía todas las filas de golpe, pero conserva la estructura.

## Crear una tabla en MySQL con numeración automática
\`\`\`
CREATE TABLE ProfesoresIngles (
  id INT NOT NULL PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(30), apellido1 VARCHAR(30), apellido2 VARCHAR(30)
);
\`\`\`
Cada columna lleva **su tipo**, y la clave primaria **\`AUTO_INCREMENT\`** se numera sola. Las opciones falsas del examen escribían las columnas sin tipo, ponían «KEY» suelto o traducían la orden («CREAR TABLA»).

En **SQL Server**, lo mismo se declara con **\`IDENTITY(1,1)\`** (empieza en 1 y suma 1). Si el contador se **desajusta** (por ejemplo, tras borrar filas de pruebas), **\`DBCC CHECKIDENT('TablaPruebas')\`** comprueba el valor actual y lo **corrige** según el máximo que haya en la columna; con **\`NORESEED\`** solo **informa**, sin cambiar nada, y con \`RESEED, n\` lo fija en *n*. «RESETIDENT» no existe.

## Los lenguajes procedimentales
SQL no tiene variables ni bucles, así que cada fabricante lo amplía con un lenguaje **procedimental** para escribir procedimientos almacenados, funciones y disparadores:
- **PL/SQL** es el de **Oracle**: mezcla sentencias SQL con variables, condiciones, bucles y excepciones, y el código **se guarda compilado dentro de la base de datos**.
- **Transact-SQL** (T-SQL) es el de **SQL Server**. FORTRAN y COBOL son lenguajes de programación generales, que no viven dentro de la base de datos.

**Tipos de procedimientos almacenados en SQL Server**: **definidos por el usuario**, **temporales** (que a su vez pueden ser **locales**, con un \`#\` delante del nombre, o **globales**, con \`##\`), **del sistema** (los que empiezan por \`sp_\`) y **extendidos** (los antiguos \`xp_\`, escritos en C). Las opciones falsas ponían «locales» o «globales» como tipos principales, cuando son variantes de los temporales, o se inventaban los «almacenados».

## Funciones de texto de Oracle: INSTR
\`INSTR(cadena, subcadena, inicio, aparición)\` devuelve la **posición** en la que aparece la subcadena, empezando a buscar en *inicio* y contando hasta la aparición número *aparición*. Las posiciones se cuentan desde **1**:
\`\`\`
SELECT INSTR('Corporate Floor', 'or', 3, 2) FROM DUAL;
\`\`\`
«or» aparece en las posiciones **2** (C-**or**…), **5** (Corp-**or**…) y **14** (Flo-**or**). Buscando desde la 3, la primera aparición es la 5 y la **segunda**, la **14**. (\`DUAL\` es una tabla de Oracle de una sola fila, para hacer cálculos que no leen de ninguna tabla.)`,
  quiz: [
    {
      q: 'DENY pertenece a…',
      options: ['DDL', 'DML', 'DCL', 'TCL'],
      answer: 2,
      why: 'Controla permisos, como GRANT y REVOKE.',
    },
    {
      q: '¿Qué orden elimina la tabla con su estructura y sus datos?',
      options: ['DELETE', 'TRUNCATE', 'DROP', 'REVOKE'],
      answer: 2,
      why: 'TRUNCATE conserva la estructura; DELETE borra filas.',
    },
    {
      q: 'En SQL Server, un procedimiento cuyo nombre empieza por # es…',
      options: ['del sistema', 'temporal local', 'temporal global', 'extendido'],
      answer: 1,
      why: '## sería temporal global.',
    },
    {
      q: '¿Qué hace DBCC CHECKIDENT(\'Tabla\', NORESEED)?',
      options: ['Reinicia el contador a 1', 'Solo informa del valor de identidad', 'Borra la tabla', 'No existe'],
      answer: 1,
      why: 'Sin NORESEED, lo corrige si hace falta.',
    },
    {
      q: 'El lenguaje procedimental de Oracle es…',
      options: ['T-SQL', 'PL/SQL', 'PL/pgSQL', 'COBOL'],
      answer: 1,
      why: 'T-SQL es el de SQL Server y PL/pgSQL el de PostgreSQL.',
    },
  ],
  exam: ['tai2025A-P42', 'tai2025X-P40', 'tai2025X-PR4', 'tai2025X-S1-11', 'tai2024A-P38', 'tai2024A-S2R3', 'tai2022-S1-5'],
  temas: ['B3T03'],
};

export const pgLenguajes = {
  id: 'pg-lenguajes',
  type: 'concept',
  title: 'Lenguajes para cada capa: sobrecarga, Python, Go y librerías de Java',
  summary: 'Funciones sobrecargadas, qué lenguajes son de backend, cómo se escriben los bloques y las colecciones en Python, sus frameworks y las librerías de Apache para Java.',
  body: `Las preguntas de lenguajes de programación piden reconocer **para qué sirve cada uno** y unas pocas reglas de sintaxis. Esta lección reúne las que han caído y no se practican en las lecciones de código.

## Sobrecarga
**C++**, Java y C# permiten declarar **varias funciones con el mismo nombre en el mismo ámbito**, siempre que tengan **distintos parámetros** (en número o en tipo): son **funciones sobrecargadas**, y el compilador elige cuál llamar según los argumentos. Por ejemplo, \`area(int lado)\` y \`area(int base, int altura)\`. No hay que confundirla con la **sobrescritura** (*override*), que es redefinir en una subclase un método heredado.

## Frontend y backend
Una aplicación web tiene dos partes:
- El **frontend** es lo que se ejecuta **en el navegador**: HTML, CSS (y sus preprocesadores, como **Sass**) y JavaScript con sus frameworks (**Angular**, React).
- El **backend** se ejecuta **en el servidor**: recibe las peticiones, aplica la lógica y habla con la base de datos. Lenguajes de backend: Java, C#, Python, PHP, JavaScript con Node.js y **Go** (de Google, compilado y muy usado en servicios de red y en herramientas como Docker o Kubernetes).

XML no es un lenguaje de programación, sino de **marcado**, para estructurar datos.

## Python
**Los bloques se marcan con sangría**. En Python no hay llaves: las líneas que van dentro de un \`if\`, un bucle o una función se escriben **con la misma sangría** (normalmente cuatro espacios) después de una línea que acaba en **dos puntos**:
\`\`\`
if nota >= 5:
    print("Aprobado")
    aprobados += 1
print("Fin")          # ya fuera del if
\`\`\`
Mezclar sangrías distintas en el mismo bloque es un error.

**Listas y diccionarios**. Una **lista** va entre **corchetes** y sus posiciones empiezan en **0**; un **diccionario** guarda pares **clave: valor** entre **llaves**, y a cada valor se llega escribiendo su clave entre corchetes:
\`\`\`
opositor = {'nombre': 'Sandra Gomez', 'notas': [27, 36, 12]}
notaSegundoEjercicio = opositor['notas'][1]    # 36
\`\`\`
\`opositor['notas']\` devuelve la lista y \`[1]\` su **segundo** elemento. La sintaxis de punto (\`opositor.notas\`) es de los objetos, no de los diccionarios.

**Su ecosistema**: **Django** (y Flask) son *frameworks* de **desarrollo web**; **Keras**, TensorFlow y PyTorch, de **aprendizaje profundo**; **NumPy**, de **cálculo numérico**; y **pip** es el **gestor de paquetes** con el que se instala todo lo demás.

## Librerías de Java de la fundación Apache
La **Apache Software Foundation** mantiene muchas de las librerías más usadas en Java: **Log4j** (registro de mensajes, los *logs*), **HttpClient** (hacer peticiones HTTP), las **Commons** (\`commons-io\` para ficheros, \`commons-lang\` para textos…), **POI** (leer y escribir documentos de Office) o **Maven** (construcción de proyectos). «Mockete» no existe; la librería de objetos simulados para pruebas se llama **Mockito**, y no es de Apache.`,
  quiz: [
    {
      q: 'Dos funciones con el mismo nombre y distintos parámetros en el mismo ámbito son…',
      options: ['funciones sobrescritas', 'funciones sobrecargadas', 'funciones duplicadas', 'un error en C++'],
      answer: 1,
      why: 'La sobrescritura es redefinir un método heredado.',
    },
    {
      q: '¿Cómo se marca en Python el bloque de un if?',
      options: ['Con llaves', 'Con corchetes', 'Con la misma sangría en todas sus líneas', 'Con begin y end'],
      answer: 2,
      why: 'Tras los dos puntos, las líneas del bloque van sangradas igual.',
    },
    {
      q: "Si datos = {'notas': [4, 7, 9]}, ¿qué vale datos['notas'][2]?",
      options: ['4', '7', '9', 'Da error'],
      answer: 2,
      why: 'La posición 2 es la tercera, porque se cuenta desde 0.',
    },
    {
      q: '¿Cuál de estos es un framework web de Python?',
      options: ['NumPy', 'Django', 'pip', 'Keras'],
      answer: 1,
      why: 'Los otros son cálculo numérico, el gestor de paquetes y deep learning.',
    },
  ],
  exam: ['tai2022-P39', 'tai2022-PR4', 'tai2019-P51', 'tai2019-S1-9', 'tai2019-S1R3', 'tai2022-P47'],
  temas: ['B3T02', 'B3T05'],
};

export const webFrontend = {
  id: 'web-frontend',
  type: 'concept',
  title: 'El frontal web: navegadores, frameworks, Angular y expresiones regulares',
  summary: 'Qué ejecuta el navegador y con qué motor, frameworks y preprocesadores, renderizado en el servidor, Angular (enlaces y pipes), PHP, vídeo en HTML5 y cómo leer una expresión regular.',
  body: `El supuesto de desarrollo pregunta mucho por el **frontal** (*frontend*), la parte de la aplicación que ve y usa la persona. Esta lección recoge lo que no se practica en las lecciones de HTML y CSS.

## Qué entiende el navegador
Los navegadores ejecutan de forma nativa **un solo lenguaje de programación: JavaScript**. Su especificación oficial se llama **ECMAScript**, y sale una versión cada año (ECMAScript 2022, 2023…), así que «JavaScript ECMAScript 2022» es simplemente una versión de JavaScript. Python, Java o SQL **no** se ejecutan en el navegador: viven en el servidor.

Cada navegador tiene un **motor de renderizado**, el que convierte el HTML y el CSS en la página que ves:
- **Gecko**: el de **Mozilla** (Firefox). «Firefox» es el navegador, no el motor.
- **WebKit**: el de Safari (Apple).
- **Blink**: el de Chrome y Edge (nació de WebKit).

**Node.js** no tiene nada que ver con Java: ejecuta JavaScript **en el servidor** usando **V8**, el motor de JavaScript de Chrome.

## Frameworks y herramientas
- **Angular** (Google) y **React** (Meta) son frameworks (o librerías) de **JavaScript** para construir interfaces. **JDBC** no lo es: es la interfaz de **Java** para conectarse a bases de datos.
- **Bootstrap** es un conjunto de **componentes de presentación y comportamiento** (CSS y JavaScript) para el frontal: rejilla adaptable, botones, menús desplegables, ventanas modales. No sirve para probar servicios REST.
- **Sass**, **Less** y **Stylus** son **preprocesadores de CSS**: permiten escribir estilos con variables, anidamiento y funciones, y los traducen a CSS normal.
- **Postman** sirve precisamente para **probar servicios REST** (y no el frontal).
- **Ruby on Rails** es un **framework de aplicaciones web** escrito en el lenguaje **Ruby** que sigue el patrón **MVC** (modelo, vista, controlador). Ni es un lenguaje ni sirve para control de versiones.
- En el mundo **Apple**, **Xcode** es el entorno de desarrollo para **todas** sus plataformas (no solo iOS), **Xcode Cloud** es su servicio de integración continua en la nube, y **SwiftUI** es el framework para crear **interfaces para cualquier dispositivo Apple** (iPhone, iPad, Mac, reloj, televisión). El **iOS SDK**, en cambio, es solo para iOS.

## Dónde se genera la página
- **Renderizado en el servidor** (**SSR**, *Server Side Rendering*): el servidor genera el **HTML completo** antes de enviarlo. La página aparece antes y es mejor para formularios extensos y para los buscadores.
- **Renderizado en el cliente** (CSR): el servidor envía una página casi vacía y JavaScript la construye en el navegador.
- No confundir con otras técnicas de comunicación: **Ajax** (pedir datos al servidor sin recargar la página), **WebSocket** (un canal bidireccional permanente) y **Server-Sent Events** (el servidor empuja avisos al navegador).

## Angular: enlaces y pipes
Las plantillas de Angular son HTML con una sintaxis propia para **enlazar datos** entre la vista y el componente:
- \`{{ nombre }}\` (**interpolación**, con **dobles** llaves): muestra un valor.
- \`[ngModel]="email"\`: del componente a la vista, en un solo sentido.
- \`(click)="guardar()"\`: de la vista al componente (un evento).
- **\`[(ngModel)]="email"\`**: **bidireccional**, la «banana en una caja»: lo que se escribe actualiza la propiedad y al revés.

Los **pipes** transforman un valor al mostrarlo: \`{{ fechaHora | date: 'dd/MM/yyyy HH:mm' }}\` da **12/04/2026 19:32**. En el formato, **dd** es el día, **MM** el **mes** (\`mm\` son los **minutos**), **yyyy** el año (\`YYYY\` es otra cosa: el año de la semana ISO) y **HH** la hora **de 0 a 23** (\`hh\` va de 1 a 12, y 19:32 no saldría). El formato va **entre comillas** y todo dentro de **dobles llaves**.

## PHP y las sesiones
**PHP** se ejecuta en el servidor y genera el HTML. Los datos de la **sesión** de un usuario (quién ha iniciado sesión, su carrito) se guardan en la variable superglobal **\`$_SESSION\`**, después de llamar a \`session_start()\`. Las superglobales empiezan por \`$_\` y van en mayúsculas: \`$_GET\`, \`$_POST\`, \`$_COOKIE\`.

## Vídeo en HTML5
\`\`\`
<video width="320" height="240" controls>
  <source src="movie.mp4" type="video/mp4">
  <source src="movie.ogg" type="video/ogg">
  No soportado
</video>
\`\`\`
Las varias \`<source>\` son **el mismo vídeo en distintos formatos**: el navegador usa **la primera que sabe reproducir** (si soporta MP4, \`movie.mp4\`) y no muestra las demás. El texto de dentro solo aparece en los navegadores que **no soportan** la etiqueta \`<video>\`.

## Leer una expresión regular
Las **expresiones regulares** describen patrones de texto, y se usan para validar campos como un teléfono. Lo básico:
- \`[...]\` es una **clase de caracteres**: **un solo carácter** de los que hay dentro. \`[0-9]\` es un dígito, y \`[\\+34|34]\` es **un carácter** que puede ser \`+\`, \`3\`, \`4\` o \`|\` (no la cadena «+34»; para eso se usa \`(\\+34|34)\`).
- \`*\` repite lo anterior **cero o más veces**, \`+\` una o más, \`?\` lo hace opcional y \`{8}\` exactamente ocho veces.
- \`(3)\` es un grupo con un 3.
- Si no está **anclada** con \`^\` (principio) y \`$\` (final), basta con que el patrón aparezca **en algún punto** del texto.

Con \`[\\+34|34]*[ -]*(3)[0-9]{8}\`, lo que de verdad se exige es **un 3 seguido de ocho dígitos** en algún sitio. En «+34641992011», el 3 va seguido de 46419920, así que cumple. En «641992011» y «641 992 011» no hay ningún 3, y en «+34 641992011» al único 3 le sigue un 4 y luego un espacio.`,
  quiz: [
    {
      q: '¿Qué lenguaje ejecutan los navegadores de forma nativa?',
      options: ['Java', 'Python', 'JavaScript', 'SQL'],
      answer: 2,
      why: 'Su especificación es ECMAScript.',
    },
    {
      q: 'El motor de renderizado de Firefox es…',
      options: ['WebKit', 'Blink', 'Gecko', 'V8'],
      answer: 2,
      why: 'V8 es el motor de JavaScript de Chrome.',
    },
    {
      q: 'Sass, Less y Stylus son…',
      options: ['frameworks de JavaScript', 'preprocesadores de CSS', 'motores de plantillas de PHP', 'herramientas de pruebas'],
      answer: 1,
      why: 'Se traducen a CSS normal.',
    },
    {
      q: 'En Angular, el enlace bidireccional de un campo se escribe…',
      options: ['[ngModel]="x"', '(ngModel)="x"', '[(ngModel)]="x"', '{{ngModel}}'],
      answer: 2,
      why: 'Corchetes y paréntesis a la vez.',
    },
    {
      q: 'En el formato de fecha de Angular, la hora de 0 a 23 es…',
      options: ['hh', 'HH', 'mm', 'H12'],
      answer: 1,
      why: 'hh va de 1 a 12, y mm son los minutos.',
    },
    {
      q: '¿Cuántos caracteres del texto representa [+34] en una expresión regular?',
      options: ['Uno', 'Tres', 'Cuatro', 'Ninguno'],
      answer: 0,
      why: 'Es una clase: un solo carácter de los que hay dentro.',
    },
  ],
  exam: ['tai2025A-S1-15', 'tai2025X-S1-1', 'tai2025X-S1-2', 'tai2025X-S1R2', 'tai2024A-PR5', 'tai2024A-S1-6', 'tai2022-P53', 'tai2022-P55', 'tai2022-S1R3', 'tai2022-S1R4', 'tai2019-P39', 'tai2019-P50', 'tai2019-S1R4'],
  temas: ['B3T07'],
};

export const webSeguridad = {
  id: 'web-seguridad',
  type: 'concept',
  title: 'Ataques a aplicaciones web y cómo se evitan',
  summary: 'Inyección SQL, XSS y CSRF; validar y escapar los datos; y las cabeceras de seguridad, como X-Content-Type-Options: nosniff.',
  body: `Una aplicación web recibe datos de cualquiera, y los ataques más comunes consisten en **colar código** en esos datos para que la aplicación lo ejecute. Los supuestos de desarrollo preguntan cómo se llama cada ataque y qué lo evita.

## Inyección SQL
Ocurre cuando el programa **construye una consulta pegando lo que escribe el usuario**. Si en el campo «Número de opositor» alguien escribe \`100 OR 1=1\` y el programa lo pega en \`WHERE numero = …\`, la condición queda \`WHERE numero = 100 OR 1=1\`, que es **siempre cierta**: la consulta devuelve **todos** los registros. Es **inyección SQL** (*SQL Injection*), no denegación de servicio, *phishing* ni *malware*. Con variantes como \`'; DROP TABLE …\`, podría incluso borrar datos.

Se evita con **consultas parametrizadas** (o sentencias preparadas): la consulta se escribe con huecos (\`WHERE numero = ?\`) y el dato se pasa aparte, de modo que la base de datos **nunca lo interpreta como código**.

## XSS
El **XSS** (*Cross-Site Scripting*) consiste en colar **JavaScript** en una página que verán otros usuarios: por ejemplo, un comentario que contiene \`<script>…</script>\`. Cuando otro usuario abre la página, su navegador ejecuta ese código, que puede robarle la sesión. Lo que recomienda **OWASP** (la fundación de referencia en seguridad web) es **validar los datos de entrada** y, sobre todo, **escaparlos** (codificarlos) **antes de mostrarlos**: convertir \`<\` en \`&lt;\`, de modo que el navegador los pinte como texto y no los ejecute.

## La regla general: no fiarse de la entrada
La práctica que **previene de forma directa las vulnerabilidades de inyección**, tanto SQL como XSS, es la **validación y el saneamiento de las entradas del usuario**: comprobar que cada dato tiene la forma esperada (un número, un correo) y neutralizar lo que pueda interpretarse como código, junto con las consultas parametrizadas y la codificación de la salida. Las contraseñas complejas, el antivirus o «tener pocas ventanas abiertas» no tienen nada que ver.

## CSRF
**CSRF** significa **Cross-Site Request Forgery**, falsificación de petición en sitios cruzados. Una web maliciosa consigue que el navegador de un usuario **que tiene la sesión abierta** en otra aplicación le envíe peticiones que él no quería (una transferencia, un cambio de contraseña), aprovechando que el navegador **adjunta solo las cookies de sesión**. Se evita con **tokens anti-CSRF** en los formularios (un valor secreto que la web maliciosa no conoce) y con el atributo **SameSite** de las cookies.

## Cabeceras de seguridad
El servidor puede añadir a sus respuestas cabeceras que **ordenan al navegador** protegerse:
- **\`X-Content-Type-Options: nosniff\`**: prohíbe al navegador **«adivinar» el tipo MIME** de un fichero (el *MIME sniffing*). Así no ejecutará como script algo que se sirvió como texto o como imagen, un truco usado en ataques **XSS**. Es la respuesta a «evitar XSS mediante rastreo MIME».
- **\`X-Frame-Options: DENY\`**: impide que la página se cargue **dentro de un marco** de otra web, lo que frena el **clickjacking** (engañar al usuario para que pulse en algo oculto).
- **\`Content-Security-Policy\`**: dice de qué orígenes se pueden cargar scripts, estilos e imágenes. Es la defensa moderna más completa contra el XSS.
- **\`X-XSS-Protection: 0\`**: **desactiva** un antiguo filtro XSS de los navegadores, hoy obsoleto. No protege de nada.`,
  quiz: [
    {
      q: 'Un usuario escribe «100 OR 1=1» en un campo y obtiene todos los registros. Es…',
      options: ['un ataque de denegación de servicio', 'phishing', 'inyección SQL', 'CSRF'],
      answer: 2,
      why: 'La condición queda siempre cierta.',
    },
    {
      q: 'La defensa principal contra la inyección SQL es…',
      options: ['un antivirus', 'las consultas parametrizadas', 'HTTPS', 'contraseñas largas'],
      answer: 1,
      why: 'El dato nunca se interpreta como código.',
    },
    {
      q: '¿Qué cabecera impide que el navegador adivine el tipo MIME?',
      options: ['X-Frame-Options: DENY', 'X-Content-Type-Options: nosniff', 'X-XSS-Protection: 0', 'Cache-Control: no-store'],
      answer: 1,
      why: 'Evita ejecutar como script lo que no lo es.',
    },
    {
      q: 'CSRF aprovecha que…',
      options: ['la base de datos no valida', 'el navegador adjunta solo las cookies de sesión', 'el servidor no usa HTTPS', 'el usuario tiene una contraseña débil'],
      answer: 1,
      why: 'Se evita con tokens anti-CSRF y SameSite.',
    },
  ],
  exam: ['tai2025X-P53', 'tai2025X-S1-12', 'tai2022-S1-19', 'tai2019-S1R5', 'tai2025A-S1-20'],
  temas: ['B3T07', 'B4T05'],
};

export const webAccesibilidad = {
  id: 'web-accesibilidad',
  type: 'concept',
  title: 'Accesibilidad web: la norma, las pautas y los atributos ARIA',
  summary: 'El RD 1112/2018 y la Directiva 2016/2102; WCAG y sus cuatro principios; ATAG y UAAG; aria-expanded y aria-live; validadores y Material Design.',
  body: `La **accesibilidad** consiste en que una web o una app la puedan usar **todas las personas**, también las que tienen una discapacidad visual, auditiva, motora o cognitiva: que un ciego navegue con un **lector de pantalla** (un programa que lee la página en voz alta) o que quien no puede usar el ratón llegue a todo con el teclado. Para el sector público es una **obligación legal**.

## La norma: RD 1112/2018
El **Real Decreto 1112/2018, de 7 de septiembre**, regula la accesibilidad de los **sitios web y aplicaciones móviles del sector público**. Es un **real decreto** (no una ley ni una orden ministerial, como decían las opciones falsas) y **traspone la Directiva (UE) 2016/2102**. Lo que se pregunta:
- **Qué contenido debe ser accesible** (art. 3): la información **textual y no textual**, los **documentos y formularios descargables**, el **multimedia pregrabado**, la **interacción bidireccional** y los procesos de **identificación, autenticación, firma y pago**. No incluye el diseño de los aparatos (pantallas, teclados, ratones).
- **Solicitudes y quejas**: cada organismo ofrece un **mecanismo** para pedir en formato accesible un contenido que no lo es y para quejarse, y debe responder en **20 días hábiles**.
- **Calendario**: el plazo de **dos años** para la **primera revisión de accesibilidad** se fijó para los **sitios web**; las **aplicaciones móviles** tenían un calendario posterior.

La **Directiva 2016/2102** parte de la idea de **diseño universal**: que todos puedan usar los productos y servicios, en la mayor medida posible, **sin adaptaciones**. Pero el diseño universal **no excluye** los **productos de apoyo** (un lector de pantalla, una línea braille) para grupos concretos cuando hagan falta. Y deja **fuera** de su ámbito, entre otros, las webs de las **radiodifusoras públicas** y el contenido **multimedia en directo**.

## Las pautas del W3C
La **WAI** (*Web Accessibility Initiative*), la iniciativa de accesibilidad del **W3C**, publica tres familias de pautas, y el examen pregunta a quién se dirige cada una:
- **WCAG** (*Web Content Accessibility Guidelines*): las del **contenido web**. Son las que se aplican a las webs públicas (la norma europea EN 301 549 equivale, para las webs, a **WCAG 2.1 nivel AA**).
- **ATAG** (*Authoring Tool Accessibility Guidelines*): las de las **herramientas de autor**, los programas con los que se crean contenidos (un gestor de contenidos, un editor): que **sean accesibles** y que **generen contenido accesible**.
- **UAAG** (*User Agent Accessibility Guidelines*): las de los **agentes de usuario**, es decir, navegadores y reproductores.

**Los cuatro principios de WCAG** (se recuerdan como **POUR**):
- **Perceptible**: la información debe poder percibirse por algún sentido. Una de sus pautas es la **1.4 Distinguible**: **facilitar ver y oír el contenido**, incluida la **separación entre el primer plano y el fondo** (contraste, volumen). Las otras pautas de este principio son la 1.1 (alternativas textuales para lo que no es texto), la 1.2 (alternativas para audio y vídeo) y la 1.3 Adaptable (que el contenido se pueda presentar de otras formas sin perder estructura).
- **Operable**: los **componentes y la navegación** de la interfaz deben poder **usarlos todas las personas**, por ejemplo **solo con el teclado** y con tiempo suficiente.
- **Comprensible**: lenguaje claro y comportamiento predecible.
- **Robusto**: que funcione con distintas tecnologías, también con las de apoyo.

## WAI-ARIA: lo que el HTML no dice
Un menú desplegable hecho con \`<div>\` y JavaScript se ve bien, pero el lector de pantalla no sabe que es un menú ni si está abierto. Los atributos **ARIA** se lo cuentan:
- **\`aria-expanded="true"\`** o \`"false"\`: indica si un desplegable o un menú **está abierto**. Es el imprescindible para un menú desplegable personalizado.
- **\`aria-live\`**: marca una **región que se actualiza** sola (un aviso, un contador), para que el lector anuncie los cambios sin que el usuario tenga que ir a buscarlos (\`polite\` espera a que termine de leer; \`assertive\` interrumpe).
- Otros que salen en las opciones: \`aria-checked\` (si una casilla está marcada), \`aria-valuenow\` (el valor actual de un control deslizante) y \`aria-flowto\` (el orden de lectura alternativo). «role="dropdown-status"» no existe, y \`alt\` es para el texto alternativo de las imágenes.

## Herramientas
- Para **comprobar automáticamente** si una web cumple las pautas se usan validadores como **QualWeb**, TAW, WAVE o Lighthouse. Encuentran los fallos evidentes, pero **no sustituyen la revisión manual**: no saben si un texto alternativo tiene sentido.
- **Material Design** es el **sistema de diseño de Google**: un conjunto de **pautas, componentes y herramientas** para crear interfaces coherentes. No es una norma de accesibilidad, aunque incluye pautas de accesibilidad.`,
  quiz: [
    {
      q: '¿Qué norma regula la accesibilidad de las webs del sector público en España?',
      options: ['La Ley 1112/2018', 'El Real Decreto 1112/2018', 'La Orden 1112/2018', 'La Directiva 2019/882'],
      answer: 1,
      why: 'La Directiva 2019/882 es la del sector privado.',
    },
    {
      q: '¿En qué plazo hay que responder una queja de accesibilidad?',
      options: ['10 días hábiles', '20 días naturales', '20 días hábiles', 'Un mes'],
      answer: 2,
      why: 'RD 1112/2018.',
    },
    {
      q: 'Las pautas para que las herramientas de creación de contenidos sean accesibles son…',
      options: ['WCAG', 'ATAG', 'UAAG', 'ARIA'],
      answer: 1,
      why: 'Authoring Tool Accessibility Guidelines.',
    },
    {
      q: 'Que todo se pueda manejar con el teclado responde al principio…',
      options: ['perceptible', 'operable', 'comprensible', 'robusto'],
      answer: 1,
      why: 'La navegación y los componentes deben poder usarse.',
    },
    {
      q: '¿Qué atributo dice al lector de pantalla que un menú está abierto?',
      options: ['aria-live', 'aria-expanded', 'aria-checked', 'tabindex'],
      answer: 1,
      why: 'aria-live es para regiones que se actualizan.',
    },
  ],
  exam: ['tai2025A-P54', 'tai2025A-S1-18', 'tai2025X-P54', 'tai2024A-P50', 'tai2024A-P52', 'tai2024A-S1-5', 'tai2024A-S1R2', 'tai2022-P20', 'tai2022-P57', 'tai2022-S1-10', 'tai2022-S1-18', 'tai2019-P53', 'tai2019-P54'],
  temas: ['B3T08'],
};

export const pgPruebas = {
  id: 'pg-pruebas',
  type: 'concept',
  title: 'Pruebas, calidad del código e integración continua',
  summary: 'Los tipos de pruebas de Métrica v3; herramientas de pruebas (NUnit, Jest, Selenium, JMeter…), de calidad (SonarQube, PMD, Prettier) y de seguridad (SAST, DAST, SCA); Jenkins, Spring Boot y el README.',
  body: `El tema 9 del bloque III es una lista de **herramientas** y de **tipos de pruebas**, y casi todas las preguntas consisten en saber **para qué sirve cada nombre**. Aquí están ordenados por su función.

## Tipos de pruebas
Métrica v3 distingue las pruebas por **qué comprueban**:
- **Unitarias**: cada componente (una clase, una función) **por separado**.
- **De integración**: que los componentes o subsistemas, una vez ensamblados, **interactúan correctamente a través de sus interfaces**, internas y externas, y cubren la funcionalidad establecida. Es la respuesta de dos preguntas casi iguales (2022 y 2024). Las «pruebas circunstanciales» que aparecen como distractor, con esa misma definición, no existen.
- **Del sistema**: el sistema completo, con sus requisitos funcionales y no funcionales.
- **De implantación**: ya en el entorno de producción.
- **De aceptación**: el **usuario** comprueba que el sistema hace lo que necesita y lo **acepta**. No son las unitarias.
- **De regresión**: que un **cambio no ha introducido errores** en lo que ya funcionaba, incluidos los componentes que no se tocaron.
- **De rendimiento**: que los **tiempos de respuesta** están dentro de lo especificado. Las **de sobrecarga** (o estrés) miden el comportamiento en el **límite** de su capacidad.

Y por **cómo** se hacen: las de **caja negra** solo miran las **entradas y salidas**, sin conocer el código; las de **caja blanca** se diseñan **conociendo la estructura interna** (sus caminos y condiciones). La opción que decía lo contrario era falsa.

En la tarea de **elaboración de los manuales de usuario** de Métrica v3 participa el **Equipo de Proyecto**.

## Herramientas de pruebas
- **JUnit** (Java), **NUnit** (.NET) y **Jest** (JavaScript): **pruebas unitarias**. En **NUnit**, la clase de pruebas se marca con el atributo **\`[TestFixture]\`** y cada método de prueba con **\`[Test]\`**; \`[TestCase(…)]\` es para pruebas **parametrizadas** (el mismo método con varios datos) y \`[TestCaseSource]\` toma esos datos de otra fuente. «[TestSample]» y «[TestGroup]» no existen.
- En **Angular**, las pruebas unitarias de un componente van en su fichero **\`*.spec.ts\`**, junto al \`.component.ts\`.
- **Mockito**: crea **objetos simulados** (*mocks*) para probar una clase sin sus dependencias reales. **Cactus** hacía pruebas unitarias de código de servidor en Java.
- **Selenium WebDriver**: **automatiza pruebas en el navegador**, simulando lo que haría un usuario (abrir la página, rellenar, pulsar).
- **JMeter** (Apache, software libre): **pruebas de carga y de estrés**, simulando muchos usuarios a la vez.
- **Cucumber** (pruebas escritas en lenguaje natural, BDD), **Avocado** (un framework de pruebas) y **TestLink** (gestión de casos de prueba) también son de pruebas. **OneTrust** no: es una plataforma de **privacidad** y cumplimiento normativo.

## Calidad del código
- **SonarQube**: analiza la **calidad y la seguridad** del código: errores, vulnerabilidades, código duplicado, deuda técnica. «SonarCode» o «SonarCuality» no existen.
- **PMD** y los **linters** (como ESLint): **análisis estático**, buscan malas prácticas sin ejecutar el código.
- **Prettier**: un **formateador**, solo **da formato** al código (sangrías, comillas, saltos de línea) para que todo el equipo lo escriba igual. No busca errores.
- **Quokka**: un entorno para probar JavaScript en vivo dentro del editor.
- **Mercurial** no es de calidad: es un **sistema de control de versiones**, como Git o Subversion.

## Seguridad durante el desarrollo
El **desarrollo seguro** (**S-SDLC**, *Secure Software Development Life Cycle*, el ciclo de vida de desarrollo seguro) incluye varios análisis:
- **SAST** (*Static Application Security Testing*): analiza el **código fuente** sin ejecutarlo.
- **DAST** (*Dynamic Application Security Testing*): ataca la aplicación **en ejecución**, desde fuera.
- **SCA** (*Software Composition Analysis*): revisa las **librerías de terceros** que usa, en busca de vulnerabilidades conocidas.

«Secure Software Development Liability Control» es una invención: S-SDLC no es un análisis, sino el ciclo entero.

## Construir, desplegar y documentar
- **Jenkins**: automatiza la **construcción, las pruebas y el despliegue** con *pipelines* (integración y entrega continuas). **RabbitMQ** y **Kafka** son de **mensajería** y **Subversion** es control de versiones.
- Una aplicación **Spring Boot** se arranca con Maven con **\`mvn spring-boot:run\`**: \`spring-boot\` es el plugin y \`run\` su objetivo, separados por dos puntos.
- El fichero **README.md** del repositorio explica el **propósito del proyecto** y **cómo arrancarlo** en local: es lo primero que lee quien llega. **CODEOWNERS** dice quién revisa cada parte, **LICENSE** es la licencia y **CITATION** cómo citar el proyecto.`,
  quiz: [
    {
      q: 'Comprobar que los componentes ensamblados se comunican bien por sus interfaces son pruebas…',
      options: ['unitarias', 'de integración', 'de aceptación', 'de regresión'],
      answer: 1,
      why: 'Métrica v3.',
    },
    {
      q: 'Las pruebas que comprueban que un cambio no ha roto lo que ya funcionaba son…',
      options: ['de rendimiento', 'de regresión', 'de caja negra', 'de implantación'],
      answer: 1,
      why: 'Se repiten tras cada cambio.',
    },
    {
      q: 'En NUnit, la clase de pruebas se marca con…',
      options: ['[Test]', '[TestFixture]', '[TestCase]', '[TestGroup]'],
      answer: 1,
      why: '[Test] va en cada método.',
    },
    {
      q: '¿Qué herramienta simula muchos usuarios para hacer pruebas de carga?',
      options: ['Selenium', 'Mockito', 'JMeter', 'Prettier'],
      answer: 2,
      why: 'Selenium automatiza el navegador y Mockito crea objetos simulados.',
    },
    {
      q: '¿Cuál NO es una herramienta de calidad de código?',
      options: ['SonarQube', 'PMD', 'Un linter', 'Mercurial'],
      answer: 3,
      why: 'Mercurial es control de versiones.',
    },
    {
      q: 'Analizar el código fuente sin ejecutarlo para buscar vulnerabilidades es…',
      options: ['DAST', 'SAST', 'SCA', 'S-SDLC'],
      answer: 1,
      why: 'Static Application Security Testing.',
    },
  ],
  exam: ['tai2025A-P56', 'tai2025A-P58', 'tai2025A-S1-7', 'tai2025X-S1-16', 'tai2025X-S1R1', 'tai2025X-S1R3', 'tai2024A-P54', 'tai2024A-S1-10', 'tai2024A-S1R5', 'tai2022-P56', 'tai2022-P58', 'tai2022-P59', 'tai2022-S1-13', 'tai2022-S1-14', 'tai2022-S1-20', 'tai2019-P55', 'tai2019-P57', 'tai2019-S1R2'],
  temas: ['B3T09'],
};

export const pgGestion = {
  id: 'pg-gestion',
  type: 'concept',
  title: 'Organizar el trabajo: Scrum, la matriz RACI e ITIL',
  summary: 'Los roles y los eventos de Scrum (con la retrospectiva), qué significa cada letra de RACI y qué es ITIL.',
  body: `Además de programar, el examen pregunta cómo se **organiza** un equipo de desarrollo y de servicios TI. Tres marcos lo resuelven casi todo.

## Scrum
**Scrum** es un marco de trabajo **ágil**: en lugar de planificarlo todo al principio, el producto se construye en ciclos cortos, de una a cuatro semanas, llamados **sprints**, y en cada uno se entrega algo que funciona. Sus reglas están en la **Guía de Scrum**.

**El Equipo Scrum** tiene **tres responsabilidades**, y nada más:
- **Product Owner**: decide **qué** se hace y en qué orden, para que el producto aporte el máximo valor. Gestiona la pila del producto (*Product Backlog*).
- **Scrum Master**: ayuda a que el equipo trabaje bien con Scrum y elimina los obstáculos.
- **Developers** (desarrolladores): construyen el incremento de cada sprint.

Los **interesados** (*stakeholders*: usuarios, responsables) participan, pero **no forman parte** del Equipo Scrum. «Sprint Owner» o «Scrum Planner» no existen.

**Los eventos**, dentro de cada sprint:
- **Sprint Planning**: al principio, se decide qué se va a hacer en el sprint.
- **Daily Scrum**: una reunión diaria de 15 minutos para ver cómo va el trabajo y ajustar el plan del día.
- **Sprint Review**: al final, se enseña **el producto** a los interesados y se recogen sus comentarios.
- **Sprint Retrospective**: al final, el equipo revisa **cómo ha trabajado** (personas, procesos, herramientas) para **mejorar** en los siguientes sprints. Es donde se comenta una **mala práctica** que está retrasando el proyecto.

La diferencia que se pregunta: la **review** mira el **producto**, y la **retrospectiva**, la **forma de trabajar**.

## La matriz RACI
Una **matriz RACI** reparte las responsabilidades de cada tarea entre las personas. Sus siglas:
- **R**, ***Responsible***: quien **ejecuta** la tarea.
- **A**, ***Accountable***: quien **rinde cuentas** y la **aprueba**. Solo hay uno por tarea.
- **C**, ***Consulted***: a quien se **consulta** antes o durante.
- **I**, ***Informed***: a quien se **informa** del resultado.

## ITIL
**ITIL** es **una colección de mejores prácticas para la gestión de servicios de tecnologías de la información**: cómo atender incidencias y peticiones, gestionar cambios y problemas, o medir y mejorar los servicios TI. Nació en el Reino Unido, en el ámbito de la administración pública, a finales de los años 80. No es una metodología de riesgos (eso es MAGERIT), ni una librería de Java, ni viene de Kaizen.`,
  quiz: [
    {
      q: '¿Cuál de estos es un rol del Equipo Scrum?',
      options: ['Stakeholder', 'Scrum Master', 'Sprint Owner', 'Jefe de proyecto'],
      answer: 1,
      why: 'Product Owner, Scrum Master y Developers.',
    },
    {
      q: '¿En qué evento se revisa cómo ha trabajado el equipo para mejorar?',
      options: ['Daily Scrum', 'Sprint Planning', 'Sprint Review', 'Sprint Retrospective'],
      answer: 3,
      why: 'La review mira el producto.',
    },
    {
      q: 'En RACI, la A es quien…',
      options: ['ejecuta la tarea', 'rinde cuentas y aprueba', 'es consultado', 'es informado'],
      answer: 1,
      why: 'Accountable.',
    },
    {
      q: 'ITIL es…',
      options: ['una metodología de análisis de riesgos', 'un conjunto de buenas prácticas de gestión de servicios TI', 'un lenguaje de modelado', 'un marco ágil de desarrollo'],
      answer: 1,
      why: 'IT Infrastructure Library.',
    },
  ],
  exam: ['tai2025X-P51', 'tai2025X-P57', 'tai2024A-S1-18', 'tai2019-P67'],
  temas: ['B3T09'],
};
