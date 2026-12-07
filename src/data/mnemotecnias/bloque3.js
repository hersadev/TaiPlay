// Reglas mnemotécnicas de las preguntas oficiales del bloque III que entran
// en el Road (ver bloque1.js).
export default {
  // B3T01 · Modelo de datos y normalización
  'tai2025A-P37':
    '**Outrigger** es el **flotador lateral** de una canoa: va colgado de **otra dimensión**, no directamente de la tabla de hechos.',
  'tai2025A-P38':
    '**Cardinalidad = cantidad** de filas (tuplas); **grado** = número de columnas (atributos). 4 columnas y 7 filas → grado 4, cardinalidad 7.',
  'tai2025A-P39':
    'Elipse **discontinua** = el dato **no está entero, se calcula**: atributo **derivado** (la edad sale de la fecha de nacimiento). La doble elipse es el multivaluado.',
  'tai2025X-P35':
    'Si la entidad es el **sustantivo** y la relación el **verbo**, el **atributo** es el **adjetivo**: una propiedad del conjunto de entidades.',
  'tai2025X-P36':
    '**Agregación** = **empaquetar** una relación con sus entidades y tratar el paquete como una entidad nueva, de más alto nivel.',
  'tai2025X-P37':
    'Clave **foránea** = clave **forastera**: sus valores vienen de la clave primaria de **otra tabla**.',
  'tai2024A-P31':
    '**Cardinalidad** = **cuántos** participan: el mínimo y el máximo de ocurrencias de cada entidad en la relación (1:N, N:M...).',
  'tai2024A-P32':
    '«**La clave, toda la clave y nada más que la clave**»: 1FN valores atómicos; **2FN, toda la clave** (dependencia **completa**, no de una parte); 3FN, nada más que la clave (sin transitivas).',
  'tai2024A-P33':
    '**Asociación** = socios **de circunstancias**: dos entidades de mundos independientes que se juntan coyunturalmente.',
  'tai2022-P36':
    '**Entidad** = la **cosa**, real o abstracta, de la que quieres **guardar información**: el sustantivo del modelo.',
  'tai2019-P35':
    'El **proceso de control** es el **director de orquesta** del DFD: no toca los datos, **coordina y sincroniza** a los demás procesos.',
  'tai2019-P36':
    '«**La clave, toda la clave y nada más que la clave**»: **3FN = nada más que la clave**, sin **dependencias transitivas** (A → B → C).',
  'tai2019-P37':
    'Es una **función** como las de matemáticas: a cada X, **un único** Y. Del DNI (X) sale un único nombre (Y).',

  // B3T02 · Programación estructurada
  'tai2025A-P40':
    'Ternario: `condición ? SÍ : NO`. (10 + 4) % 2 = 0 → la condición es **cierta** → la rama del **sí**, la primera: c + 4 = **8**.',
  'tai2024A-P34':
    'Con **AND**, **un solo false lo tumba todo**: sustituye los valores y busca la opción en la que **los dos lados** dan true (1 ≠ 3 y 3 > 2).',
  'tai2024A-P35':
    'Por **valor** te doy una **fotocopia** (solo entrada); por **referencia** te doy el **original**: lo cambias y el cambio me llega (entrada/salida).',
  'tai2024A-P36':
    '**Un paso adelante y otro atrás**: x + 1 y x − 1 en cada vuelta dejan x igual. Si la variable de control no avanza, el bucle es **infinito**.',
  'tai2022-P38':
    '**Trans**pilador = **trasl**ada código de un lenguaje a otro de nivel parecido (TypeScript → JavaScript). No es un intérprete y un compilador a la vez.',
  'tai2022-P39':
    'Un mismo nombre **cargando** con varias versiones → funciones **sobrecargadas**. (Sobrescribir es redefinir un método en una subclase).',
  'tai2022-PR4':
    'Backend = lo que corre **en el servidor**: **Go**, el lenguaje que Google creó para servidores. SASS y Angular son de frontend y XML es marcado.',
  'tai2019-P38':
    '**do…while**: primero **haz** (do) y luego **pregunta** (while). Por eso se ejecuta **al menos una vez**.',
  'tai2019-P51':
    'Python **no usa llaves**: el bloque lo marca la **sangría**, con los mismos espacios en cada línea.',

  // B3T03 · SQL
  'tai2025A-P42':
    'Familias SQL: **DDL** define (CREATE, ALTER, DROP), **DML** manipula (SELECT, INSERT, UPDATE, DELETE) y **DCL controla permisos**: dar, quitar y **denegar** (GRANT, REVOKE, **DENY**).',
  'tai2025A-P43':
    '**ROLL BACK** = rodar **hacia atrás**: deshace la transacción entera o hasta un SAVEPOINT. COMMIT la confirma.',
  'tai2025A-P44':
    'Validar **antes** = **BEFORE**; un cambio = **UPDATE**; y la tabla siempre con **ON**: `CREATE TRIGGER x BEFORE UPDATE ON tabla`.',
  'tai2025X-P38':
    'Triggers de SQL Server: cuando **tocas datos** (DML), cuando **tocas la estructura** (DDL) y cuando **entras** (LOGON).',
  'tai2025X-P39':
    'Cada nivel tapa un agujero más, en orden: **sucia → no repetible → fantasma**. READ COMMITTED tapa 1, **REPEATABLE READ tapa 2** (lo dice su nombre: lectura repetible) y solo SERIALIZABLE caza al **fantasma**.',
  'tai2025X-P40':
    'Escribe la cadena con números debajo y marca cada «or»: posiciones 2, 5 y 14. `INSTR(texto, buscado, desde, cuál)`: desde la 3, la 1.ª es la 5 y la **2.ª, la 14**. La posición se cuenta siempre desde el principio.',
  'tai2025X-PR4':
    '«**U**n **T**ipo **S**iempre **E**xtiende» = definidos por el **U**suario, **T**emporales, de **S**istema y **E**xtendidos.',
  'tai2024A-P37':
    '**DML = M de manipular**: SELECT, INSERT, UPDATE y DELETE, lo de todos los días. TRUNCATE y CREATE son DDL.',
  'tai2024A-P38':
    '**DROP** = **dejar caer** la tabla entera: estructura **y** datos, sin WHERE. «DELETE vacía el cajón, DROP tira el mueble».',
  'tai2024A-P39':
    'El trigger va **dentro de la misma transacción**: si falla, **se cae todo** solo. Decir que la cancelación hay que programarla es lo falso.',
  'tai2022-P22':
    '«**DELETE vacía el cajón, DROP tira el mueble**»: DELETE borra **filas**; los objetos (bases de datos, tablas, índices) se borran con **DROP**.',
  'tai2022-P42':
    'Las anomalías son tres: lecturas **sucias**, **no repetibles** y **fantasma**. Lo «hundido» son los barcos.',
  'tai2022-P43':
    '«**DELETE vacía el cajón, DROP tira el mueble**»: para borrar los datos y conservar la tabla, **DELETE**.',
  'tai2019-P42':
    'Léelo en inglés: «antes de actualizar **el** salario **en** empleados» → `BEFORE UPDATE OF Salario ON Empleados`. **OF** la columna, **ON** la tabla.',
  'tai2019-P43':
    '**SAVEPOINT** = el **punto de guardado** de un videojuego: si algo sale mal, `ROLLBACK TO SAVEPOINT` y vuelves ahí.',

  // B3T04 · Orientación a objetos, UML y patrones
  'tai2025A-P45':
    '**Observer** = **suscribirte a un canal**: cuando el sujeto publica algo, todos los suscriptores reciben el aviso, sin conocerse entre sí.',
  'tai2025A-P46':
    'Sobre**escribir** = escribir **encima**: la subclase **tapa** el método del padre con la **misma firma**. Sobre**cargar** = mismo nombre con **distintos** parámetros.',
  'tai2025X-P41':
    'Datos **globales compartidos** = la **nevera común** de un piso: todos la tocan y lo que hace uno afecta a todos → acoplamiento **común**.',
  'tai2025X-P42':
    'Visibilidad UML: **+ suma** = público (para todos), **− resta = privado** (se lo quitas a los demás), **#** protegido (la familia) y **~** paquete.',
  'tai2025X-P43':
    '«Depender de **abstracciones**» = la **D** de SOLID: **D**ependency **I**nversion. Se **invierte** la dependencia: el de alto nivel deja de depender del de bajo nivel.',
  'tai2025X-P44':
    '«**Method → un objeto; Abstract → una familia**». Factory Method crea un producto; Abstract Factory crea **familias** que combinan (botón, ventana y menú del mismo estilo).',
  'tai2025X-PR5':
    'Mensajes **ordenados en el tiempo** = **secuencia**: líneas de vida verticales y flechas de mensajes que bajan.',
  'tai2024A-P40':
    'Generalización = **herencia**: el hijo **hereda todo** del padre (propiedades, comportamiento y relaciones) y además puede **añadir lo suyo**.',
  'tai2024A-P41':
    'UML tiene **dos mitades**: la **estática** (clases, componentes) y la **dinámica** (secuencia, actividad, estados). Si una opción dice «**únicamente**», sospecha.',
  'tai2024A-P42':
    '**Composite** = **árbol** parte-todo (carpetas que contienen archivos y carpetas). Añadir responsabilidades **dinámicamente** es **Decorator**: «decorar» el objeto.',
  'tai2022-P44':
    '**GRASP** = **G**eneral **R**esponsibility **A**ssignment **S**oftware **P**atterns: la **responsabilidad** está dentro de la sigla. («Grasp» es agarrar: quién agarra cada responsabilidad).',
  'tai2022-P46':
    'Un escenario de caso de uso son **objetos que interactúan** → diagrama de **interacción** (de secuencia o de colaboración).',
  'tai2019-P44':
    '**Decorator** = **decorar**: le añades funcionalidad a un objeto **en tiempo de ejecución**, como bolas al árbol de Navidad.',
  'tai2019-P45':
    'Asociaciones UML: **agregación** (rombo vacío) y **composición** (rombo lleno). «Dispersión» suena a física, no a UML.',

  // B3T05 · Jakarta EE y .NET
  'tai2025A-P47':
    '**J**ust **I**n **T**ime = **justo a tiempo**: compila el bytecode a código máquina **mientras** el programa se ejecuta.',
  'tai2025A-P48':
    '**CLR** = **C**ommon **L**anguage **R**untime: la **R** de **Runtime** (ejecución). Es la «JVM» de .NET: gestiona memoria, excepciones y basura.',
  'tai2025A-P49':
    'Los ensamblados son **perezosos**: se cargan en memoria **solo cuando se usan**. (Extensión .dll o .exe; la caché compartida es la **GAC**).',
  'tai2025X-P45':
    'La **familia # de .NET**: **C#**, **F#** y **Visual Basic**. Java, R y PHP son de otras casas.',
  'tai2025X-P46':
    'Entity Framework guarda entidades en la base de datos = **persistencia** → **Jakarta Persistence** (JPA). Busca la misma palabra en las dos plataformas.',
  'tai2024A-P43':
    '**MAUI** = **M**ulti-platform **A**pp **UI**: una sola app con C# y XAML para **móvil y escritorio**. Sucesora de Xamarin.Forms.',
  'tai2024A-P44':
    '**Razor** es la **navaja** que corta el HTML para meter C# con **@**: la sintaxis de **plantillas** de las vistas dinámicas.',
  'tai2024A-P45':
    'El ORM en una frase: **clase = tabla**, **objeto = fila**, **atributo = columna**.',
  'tai2022-P41':
    'Drivers JDBC del 1 al 4, de más puentes a más puro: 1 puente ODBC, 2 API nativa, **3 red + middleware** («el tipo 3 mete a un **tercero** en medio») y 4 Java puro.',
  'tai2022-P47':
    'Apache da Log4j, HttpClient, Commons IO... «**Mockete**» suena a **mosquete**: es inventado (el de mocks famoso es Mockito, y no es de Apache).',
  'tai2022-P48':
    'El .NET moderno es **libre**: **código abierto**, licencia MIT y .NET Foundation. Es de Microsoft, no de Google.',
  'tai2022-P49':
    '**POCO** = **P**lain **O**ld **C**LR **O**bject: «**poco**» de verdad, **solo datos** (propiedades y campos). Con eventos y delegados ya no sería tan «poco».',
  'tai2019-P33':
    'Hibernate y NHibernate **hibernan**; Ruby **no hiberna**: su ORM es **ActiveRecord** («activo», lo contrario). «Ruby Hibernation» no existe.',
  'tai2019-P40':
    '**Abstracta** = **a medio hacer**: puede dejar métodos sin implementar, por eso **no se instancia**, solo se hereda.',
  'tai2019-P41':
    'Clases: **extends** (heredas **una**); interfaces: **implements** (implementas **varias**, separadas por comas).',
  'tai2019-P46':
    'En Java **`^` no es potencia, es XOR**: «**distintos dan 1**». 110 ^ 011 = **101** = 5.',
  'tai2019-P47':
    '**NuGet** = «**New Get**», conseguir paquetes: es el **administrador de paquetes** de .NET (su npm).',
  'tai2019-P48':
    '**StAX** = **St**reaming **A**PI for **X**ML: la **X** final es de **XML**. JNI y JNA son para llamar a código nativo.',
  'tai2019-PR3':
    '**Prepared** = **preparada** una vez (precompilada) y **reutilizada muchas veces** con distintos parámetros. De paso, frena la inyección SQL.',

  // B3T06 · Servicios web y sistemas distribuidos
  'tai2025A-P50':
    '**WSDL** = **W**eb **S**ervices **D**escription **L**anguage: la **D** es de **descripción**. Es la carta del restaurante: dice qué ofrece el servicio.',
  'tai2025A-P51':
    '**Seguro** = no cambia nada; **idempotente** = repetirlo da lo mismo. **PUT** cambia el recurso (no es seguro), pero poner dos veces lo mismo es como ponerlo una (idempotente).',
  'tai2025X-P47':
    'SOAP **nunca llegó al 2**: se quedó en la **1.2**. «Jabón de 1,20 €».',
  'tai2025X-P49':
    'REST es un **estilo** (unos principios), no un protocolo: ligero, ideal para **móviles** y servicios web sencillos, normalmente con JSON.',
  'tai2024A-P46':
    'Distribuido = **muchas máquinas**: la gracia es **escalar** añadiendo más.',
  'tai2024A-P47':
    'REST tiene **memoria de pez**: el servidor **no recuerda** nada del cliente entre peticiones (**stateless**); cada petición lleva todo lo necesario.',
  'tai2022-P51':
    'Contexto de seguridad **compartido entre varios mensajes** = una **conversación segura** → **WS-SecureConversation**.',
  'tai2022-P52':
    '**WSIL** = **WS-I**nspection **L**anguage: **inspeccionar** un sitio para **descubrir** sus servicios. Una alternativa sencilla a UDDI.',
  'tai2022-P54':
    'En **XOP** todo va en un **paquete**: el XML optimizado más las partes binarias = **XOP Package**.',
  'tai2019-P49':
    '**UDDI** es la **guía telefónica de SOAP** (junto con WSDL). REST no necesita guía: usa URLs y verbos HTTP.',

  // B3T07 · Desarrollo web
  'tai2025A-P52':
    'El **DOCTYPE** es el **DNI** del documento: se enseña **en la puerta**, en la primera línea, antes de `<html>`.',
  'tai2025A-P53':
    'XML = **un árbol, una raíz**: todo cuelga de **un único** elemento raíz.',
  'tai2025X-P48':
    '**jQuery** es una **biblioteca** («write less, do more»): se escribe **en** JavaScript, no es un lenguaje nuevo.',
  'tai2025X-P50':
    '«**Dos iguales perdonan, tres no**»: `==` convierte tipos y `123 == \'123\'` da **true**; `===` exige mismo valor **y** tipo.',
  'tai2025X-P52':
    '**Java es a JavaScript lo que coche a cochinilla**: solo comparten el nombre.',
  'tai2025X-P53':
    '«**Nunca te fíes de la entrada**»: la inyección SQL y el XSS entran por lo que escribe el usuario, así que se cortan **validando y saneando las entradas**.',
  'tai2024A-P48':
    '**X**HTML = HTML con la disciplina de **X**ML: todo cerrado, en minúsculas, con comillas y con la estructura completa, **`<head>` incluido**.',
  'tai2024A-P49':
    'El ratón pasa **por encima** (**over**) → `onmouseover`; cuando se va (**out**) → `onmouseout`.',
  'tai2024A-PR4':
    '**Q** = **Q**uarter millimetre, un cuarto de milímetro, y un milímetro mide lo mismo en cualquier pantalla → **absoluta**. vw, ex y ch dependen de la ventana o de la fuente.',
  'tai2024A-PR5':
    '**Swift** es el lenguaje de **Apple**, y **SwiftUI**, su forma de hacer interfaces para **todos sus dispositivos** (iPhone, iPad, Mac, reloj, tele).',
  'tai2022-P53':
    'Los animales de Mozilla: el navegador es un **zorro** (Firefox) y su motor, una **lagartija** (**Gecko**). WebKit es de Safari y Blink, de Chrome y Edge.',
  'tai2022-P55':
    'La **J** de **JDBC** es de **Java** (Java DataBase Connectivity), no de JavaScript: conecta Java con bases de datos.',
  'tai2019-P39':
    'Sass, Less y **Stylus** dan **estilo** con superpoderes (variables, anidación): son **preprocesadores de CSS**.',
  'tai2019-P50':
    'Ruby **on Rails** = Ruby **sobre raíles**: un framework web que te lleva por vías marcadas, el patrón **MVC** y convención sobre configuración.',
  'tai2019-P52':
    'El comentario de XML es el mismo que el de HTML: **`<!--` abre y `-->` cierra**, con dos guiones.',
  'tai2019-PR5':
    'En JavaScript las funciones viajan en **primera clase**: se guardan en variables, se pasan como argumento y se devuelven. «Segunda clase» es lo falso.',

  // B3T08 · Accesibilidad y usabilidad
  'tai2025A-P54':
    'El art. 3 lo mete **todo**: texto y no texto, documentos y formularios, multimedia **pregrabado**, interacción y los **trámites** (identificarse, autenticarse, **firmar y pagar**). Ante la duda, la opción **más completa**.',
  'tai2025X-P54':
    'Diseño **universal** = para **todos**, y «todos» incluye a quien necesita **productos de apoyo**: no los excluye.',
  'tai2024A-P50':
    'Solicitudes y quejas de accesibilidad: respuesta en **20 días hábiles**. «Veinte, como en las WCAG **2.0**».',
  'tai2024A-P52':
    '**ATAG** = **A**uthoring **T**ool: herramientas de **autor**. WCAG = **C**ontent (contenido); UAAG = **U**ser **A**gent (navegadores).',
  'tai2022-P20':
    '**WCAG** = **W**eb **C**ontent **A**ccessibility **G**uidelines: pautas de accesibilidad del **contenido web**, del W3C.',
  'tai2022-P57':
    'Los principios WCAG forman «**POUR**»: **P**erceptible, **O**perable, **U**nderstandable (comprensible) y **R**obusto. **Usar** la interfaz y navegar = **operable**.',
  'tai2019-P53':
    'Las **webs van primero y las apps después**: el plazo de dos años para la primera revisión era el de los **sitios web**. Atribuírselo a las apps es la trampa.',
  'tai2019-P54':
    '**Distinguible** = poder **distinguir** lo importante: **ver y oír** bien el contenido y separar el **primer plano del fondo** (contraste, volumen).',

  // B3T09 · Pruebas, control de versiones y metodologías
  'tai2025A-P56':
    'Cucumber, TestLink y Avocado prueban software. **OneTrust** = «**confianza**»: privacidad y cumplimiento normativo, no pruebas.',
  'tai2025A-P57':
    '**Pull request** = «**tira de** mis cambios, por favor»: una propuesta para **fusionar** una rama en otra, normalmente con revisión.',
  'tai2025A-P58':
    '**Regresión** = **volver atrás** a mirar: comprobar que lo que **ya funcionaba sigue funcionando** después de un cambio.',
  'tai2025X-P51':
    '**RACI** = **R**esponsible (lo hace), **A**ccountable (responde y aprueba), **C**onsulted (opina) e **I**nformed (se entera).',
  'tai2025X-P55':
    '**Stage** = **escenario**: lo que subes al escenario con `git add` es lo que saldrá en la **foto** del próximo commit.',
  'tai2025X-P56':
    '**commit** = sacar la **foto** (instantánea) en **local**; **push** = **empujarla** al remoto.',
  'tai2025X-P57':
    'Equipo Scrum = **tres** roles: **Product Owner**, **Scrum Master** y **Developers**. Los stakeholders miran desde fuera.',
  'tai2024A-P53':
    '**Git** está en el nombre de dos (Git**Lab**, Git**Hub**) y la tercera es **Subversion** (de «versión»). Selenium y Cucumber son para probar.',
  'tai2024A-P54':
    '**Interfaces entre componentes** = **integrar** → pruebas de **integración**. (Unitarias, una pieza sola; de sistema, todo junto; de aceptación, el usuario).',
  'tai2022-P56':
    'Los análisis de seguridad son siglas de **análisis**: **SAST** (estático), **DAST** (dinámico) y **SCA** (componentes de terceros). S-SDLC es el **ciclo de vida** seguro, y su «Liability Control» es inventado.',
  'tai2022-P58':
    '**Interfaces entre componentes** = **integrar** → pruebas de **integración**. (Unitarias, una pieza sola; de sistema, todo junto; de aceptación, el usuario).',
  'tai2022-P59':
    'Los manuales de usuario los **escribe quien construye** el sistema: el **Equipo de Proyecto**.',
  'tai2022-P60':
    '**JMeter** → **meter**, **medir**: pruebas de carga y rendimiento. Git, Mercurial y Subversion guardan versiones.',
  'tai2019-P55':
    '**Tiempos de respuesta** = **rendimiento**. (Sobrecarga = llevar el sistema **al límite**).',
  'tai2019-P56':
    'Un **commit** es sacar una **foto** (instantánea) del proyecto y pegarla en el **álbum** (el historial).',
  'tai2019-P57':
    '**JMeter** es un **medidor**: simula muchos usuarios a la vez y **mide** cuánto aguanta (carga y estrés). Mockito y Cactus son de pruebas unitarias.',
  'tai2019-P67':
    '**ITIL** = **IT I**nfrastructure **L**ibrary: una **biblioteca** de **buenas prácticas** para gestionar **servicios TI**.',
};
