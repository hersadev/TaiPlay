// Ruta «Jakarta EE y .NET» (tema B3T05): las dos plataformas comparadas,
// sus piezas equivalentes, dos prácticas de terminal con Maven y con la CLI
// de .NET (engine/terminal/dev.js) y dos lecciones de leer código de
// Jakarta EE/Spring y de ASP.NET Core/EF Core.

import { ranCmd, exists, fileContains } from './_helpers.js';
import { RETOS } from './_retos.js';

const M = '/home/alumno/becas-api';
const N = '/home/alumno/Becas.Api';

// Alguna orden dejó ese texto en pantalla (en la salida normal o en la de
// errores: Maven y dotnet escriben sus fallos en la normal).
const printed = (re) => (sh) => sh.log.some((e) => re.test(e.out) || re.test(e.err));
const curled = (port, re) => (sh) =>
  sh.log.some((e) => e.cmds.some((a) => a[0] === 'curl' && a.some((x) => x.includes(`localhost:${port}/alumnos`) || x.includes(`127.0.0.1:${port}/alumnos`))) && re.test(e.out));
const appRunning = (kind) => (sh) => sh.procs.some((p) => p.devApp?.kind === kind);

const POM = `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
  <modelVersion>4.0.0</modelVersion>

  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>3.3.5</version>
  </parent>

  <groupId>es.taiplay</groupId>
  <artifactId>becas-api</artifactId>
  <version>1.0.0</version>
  <packaging>jar</packaging>
  <name>API de becas</name>

  <properties>
    <java.version>21</java.version>
  </properties>

  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-data-jpa</artifactId>
    </dependency>
    <dependency>
      <groupId>com.h2database</groupId>
      <artifactId>h2</artifactId>
      <scope>runtime</scope>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-test</artifactId>
      <scope>test</scope>
    </dependency>
  </dependencies>

  <build>
    <plugins>
      <plugin>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-maven-plugin</artifactId>
      </plugin>
    </plugins>
  </build>
</project>
`;

const JAVA_FILES = {
  [`${M}/pom.xml`]: POM,
  [`${M}/src/main/java/es/taiplay/becas/BecasApplication.java`]: `package es.taiplay.becas;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class BecasApplication {
    public static void main(String[] args) {
        SpringApplication.run(BecasApplication.class, args);
    }
}
`,
  [`${M}/src/main/java/es/taiplay/becas/Alumno.java`]: `package es.taiplay.becas;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;

@Entity
public class Alumno {

    // @Id
    @GeneratedValue
    private Long id;
    private String dni;
    private String nombre;
    private String email;

    public Long getId() { return id; }
    public String getDni() { return dni; }
    public String getNombre() { return nombre; }
    public String getEmail() { return email; }
}
`,
  [`${M}/src/main/java/es/taiplay/becas/AlumnoRepository.java`]: `package es.taiplay.becas;

import org.springframework.data.jpa.repository.JpaRepository;

public interface AlumnoRepository extends JpaRepository<Alumno, Long> {
}
`,
  [`${M}/src/main/java/es/taiplay/becas/AlumnoController.java`]: `package es.taiplay.becas;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class AlumnoController {

    private final AlumnoRepository repositorio;

    public AlumnoController(AlumnoRepository repositorio) {
        this.repositorio = repositorio;
    }

    @GetMapping("/alumnos")
    public List<Alumno> obtenerAlumnos() {
        return repositorio.findAll();
    }
}
`,
  [`${M}/src/main/resources/application.properties`]: `spring.application.name=becas-api
spring.datasource.url=jdbc:h2:mem:becas
spring.jpa.defer-datasource-initialization=true
`,
  [`${M}/src/main/resources/data.sql`]: `INSERT INTO alumno (id, dni, nombre, email) VALUES
  (1, '00000001R', 'Ana Torres', 'ana@educa.es'),
  (2, '00000002W', 'Luis Moreno', 'luis@educa.es'),
  (3, '00000003A', 'Marta Ruiz', NULL);
`,
  [`${M}/src/test/java/es/taiplay/becas/AlumnoRepositoryTest.java`]: `package es.taiplay.becas;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

@DataJpaTest
class AlumnoRepositoryTest {

    @Autowired
    private AlumnoRepository repositorio;

    @Test
    void cargaLosAlumnosDeEjemplo() {
        assertThat(repositorio.findAll()).hasSize(3);
    }

    @Test
    void buscaPorId() {
        assertThat(repositorio.findById(1L)).isPresent();
    }

    @Test
    void noEncuentraUnIdQueNoExiste() {
        assertThat(repositorio.findById(99L)).isEmpty();
    }
}
`,
};

const DOTNET_FILES = {
  [`${N}/Becas.Api.csproj`]: `<Project Sdk="Microsoft.NET.Sdk.Web">

  <PropertyGroup>
    <TargetFramework>net10.0</TargetFramework>
    <Nullable>enable</Nullable>
    <ImplicitUsings>enable</ImplicitUsings>
  </PropertyGroup>

</Project>
`,
  [`${N}/Program.cs`]: `using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// Entity Framework Core, con una base de datos en memoria para las pruebas
builder.Services.AddDbContext<BecasContext>(options =>
    options.UseInMemoryDatabase("becas"));

var app = builder.Build();

// Datos de ejemplo
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<BecasContext>();
    db.Alumnos.AddRange(
        new Alumno { Id = 1, Dni = "00000001R", Nombre = "Ana Torres", Email = "ana@educa.es" },
        new Alumno { Id = 2, Dni = "00000002W", Nombre = "Luis Moreno", Email = "luis@educa.es" },
        new Alumno { Id = 3, Dni = "00000003A", Nombre = "Marta Ruiz" });
    db.SaveChanges();
}

app.MapGet("/alumnos", async (BecasContext db) =>
    await db.Alumnos.ToListAsync());

app.MapGet("/alumnos/{id}", async (int id, BecasContext db) =>
    await db.Alumnos.FindAsync(id) is Alumno a ? Results.Ok(a) : Results.NotFound());

app.Logger.LogInformation("API de becas preparada");
app.Run();
`,
  [`${N}/Alumno.cs`]: `public class Alumno
{
    public int Id { get; set; }
    public string Dni { get; set; } = "";
    public string Nombre { get; set; } = "";
    public string? Email { get; set; }
}
`,
  [`${N}/BecasContext.cs`]: `using Microsoft.EntityFrameworkCore;

public class BecasContext(DbContextOptions<BecasContext> options) : DbContext(options)
{
    public DbSet<Alumno> Alumnos => Set<Alumno>();
}
`,
  [`${N}/appsettings.json`]: `{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    }
  },
  "AllowedHosts": "*"
}
`,
  [`${N}/Properties/launchSettings.json`]: `{
  "profiles": {
    "http": {
      "commandName": "Project",
      "applicationUrl": "http://localhost:5080",
      "environmentVariables": {
        "ASPNETCORE_ENVIRONMENT": "Development"
      }
    }
  }
}
`,
};

const lecciones = [
  {
    id: 'jk-plataformas',
    type: 'concept',
    title: 'Dos plataformas: Java/Jakarta EE y .NET',
    summary: 'JVM y CLR, bytecode e IL, el JIT, los ensamblados y las especificaciones de Jakarta EE, contados en paralelo.',
    exam: ['tai2025A-P47', 'tai2025A-P48', 'tai2025A-P49', 'tai2022-P48', 'tai2025X-P45', 'tai2024A-P43', 'tai2024A-P44', 'tai2022-S1-9', 'tai2022-S1-12'],
    body: `Casi todas las aplicaciones de la Administración se construyen sobre una de estas dos plataformas: **Java** (con Jakarta EE o Spring) o **.NET** de Microsoft. Una **plataforma de desarrollo** es mucho más que un lenguaje: incluye el entorno que ejecuta los programas, una enorme biblioteca de piezas ya hechas y las herramientas para construirlos. Las dos se parecen mucho, y el examen pregunta justo por sus piezas.

## Cómo se ejecuta el código
Ninguna de las dos compila directamente a **código máquina** (las instrucciones binarias de un procesador concreto). Las dos pasan por un **código intermedio**, que funciona en cualquier sistema donde esté instalado su entorno de ejecución:
- En **Java**, el compilador \`javac\` genera **bytecode** (ficheros \`.class\`, que se empaquetan en un \`.jar\`). Lo ejecuta la **JVM** (*Java Virtual Machine*, máquina virtual de Java).
- En **.NET**, el compilador de C# (llamado Roslyn) genera **código intermedio** (**IL** o **MSIL**, *Microsoft Intermediate Language*), que va dentro de un **ensamblado** (\`.dll\` o \`.exe\`). Lo ejecuta el **CLR** (*Common Language Runtime*).

En las dos, un compilador **JIT** (*Just-In-Time*, «justo a tiempo») traduce ese código intermedio a **código máquina en tiempo de ejecución**, a medida que el programa lo va necesitando. Es la respuesta del examen de 2025 para Java/Jakarta EE. Y en las dos, un **recolector de basura** (*garbage collector*) libera automáticamente la memoria de los objetos que ya no se usan, para que el programador no tenga que hacerlo. En .NET, el CLR se encarga además del **manejo de excepciones** y de la seguridad de tipos.

## Los ensamblados de .NET
Un **ensamblado** es la unidad de **despliegue** y de **versionado** de .NET: un fichero \`.dll\` o \`.exe\` que contiene el IL y sus **metadatos** (la descripción de los tipos que contiene y de qué otros ensamblados depende). Su característica más preguntada: **solo se cargan en memoria cuando hacen falta**; si un programa nunca usa un ensamblado, no se carga. Los ensamblados que comparten muchas aplicaciones en un mismo equipo se guardaban en la **GAC** (*Global Assembly Cache*). En el examen aparecía una falsa «GAP» como distractor.

## Java SE, Jakarta EE y Spring
- **Java SE** (*Standard Edition*) es el lenguaje y su biblioteca básica: colecciones, ficheros, fechas, JDBC para bases de datos…
- **Jakarta EE** (antes Java EE; ahora la gestiona la **Fundación Eclipse**) es un **conjunto de especificaciones** para aplicaciones empresariales. Una **especificación** es un documento que define cómo debe funcionar una pieza, sin ser el programa en sí. Las principales: **Servlet** (atender peticiones HTTP), **Persistence** (JPA, el ORM que guarda objetos en tablas), **RESTful Web Services** (JAX-RS, servicios REST), **Faces** (JSF, interfaces web), **CDI** (inyección de dependencias) y **Bean Validation** (validar datos). Desde Jakarta EE 9 sus paquetes se llaman \`jakarta.*\` en lugar de \`javax.*\`.
- Cada especificación la **implementan** productos concretos: JPA la implementa **Hibernate**, por ejemplo. Y las aplicaciones se ejecutan en **servidores de aplicaciones** como **WildFly**, **GlassFish** o **Payara**, que implementan todas. **Tomcat** solo implementa la parte web (es un contenedor de servlets).
- **MicroProfile** es otra especificación de la comunidad Eclipse, **alineada con el Core Profile de Jakarta EE**, pensada para **microservicios** (aplicaciones pequeñas e independientes). Es la respuesta del supuesto de 2022.
- **Spring** (y **Spring Boot**) es la alternativa más usada: no es una especificación, sino un **framework** (un armazón de código sobre el que se construye la aplicación) que usa muchas de esas especificaciones (JPA, Servlet, Bean Validation) y trae el servidor incluido.

## .NET
- **.NET** es **de código abierto** (licencia MIT, gestionado por la .NET Foundation), de **Microsoft**, y **multiplataforma**: funciona en Windows, Linux y macOS. Sus aplicaciones se escriben en **C#**, **F#** o **Visual Basic**; todos compilan al mismo IL. Java, R o PHP no son lenguajes de .NET.
- **ASP.NET Core** es su framework **web**: API web (con controladores o con **API mínimas**, sin clases), **MVC**, **Razor Pages** y **Blazor**. **Razor** es la **sintaxis de plantillas** con la que se crean vistas dinámicas: HTML con trozos de C#, donde el símbolo \`@\` **pasa de HTML a C#** (no al revés). Su servidor web integrado es **Kestrel**.
- **Entity Framework Core** es su ORM.
- **.NET MAUI** (*Multi-platform App UI*, sucesor de Xamarin.Forms) es el marco para crear aplicaciones **nativas multiplataforma**, **móviles y de escritorio** (Android, iOS, macOS y Windows), con C# y **XAML** (el lenguaje de Microsoft para describir interfaces). Es la respuesta cuando preguntan por aplicaciones de escritorio nativas en .NET; **JavaFX** es la alternativa del mundo Java.
- **NuGet** es su **gestor de paquetes**, el equivalente de Maven Central.

## Herramientas de construcción
- En Java, **Maven** (con su fichero \`pom.xml\`) o **Gradle** construyen el proyecto: descargan las dependencias, compilan, pasan las pruebas y empaquetan.
- En .NET, la **CLI \`dotnet\`** hace todo eso a partir del fichero de proyecto \`.csproj\`.

En las dos prácticas siguientes usarás cada una.`,
    quiz: [
      {
        q: '¿Qué componente compila el código intermedio a código máquina mientras el programa se ejecuta?',
        options: ['El recolector de basura', 'El compilador JIT', 'El cargador de clases', 'El enlazador estático'],
        answer: 1,
        why: 'Just-In-Time: en la JVM y en el CLR.',
      },
      {
        q: 'En .NET, el componente que ejecuta el código, gestiona las excepciones y hace la recolección de basura es…',
        options: ['El CLR', 'NuGet', 'Roslyn', 'Kestrel'],
        answer: 0,
        why: 'Common Language Runtime. Roslyn es el compilador de C# y Kestrel, el servidor web.',
      },
      {
        q: '¿Qué es Jakarta EE?',
        options: ['Un servidor de aplicaciones', 'Un conjunto de especificaciones para aplicaciones empresariales Java', 'Un IDE de la Fundación Eclipse', 'Una biblioteca de Spring'],
        answer: 1,
        why: 'Especifica Servlet, Persistence, RESTful Web Services, CDI…; los servidores las implementan.',
      },
      {
        q: '¿En qué lenguajes se pueden escribir aplicaciones .NET?',
        options: ['Solo C#', 'C#, F# y Visual Basic', 'C# y Java', 'C++ y C#'],
        answer: 1,
        why: 'Todos compilan al mismo código intermedio (IL).',
      },
      {
        q: 'Los ensamblados de .NET…',
        options: ['Se cargan todos al arrancar', 'Solo se cargan en memoria cuando hacen falta', 'Contienen código máquina ya compilado', 'Son ficheros .jar'],
        answer: 1,
        why: 'Contienen IL y metadatos, y se cargan bajo demanda.',
      },
    ],
  },
  {
    id: 'jk-equivalencias',
    type: 'match',
    title: 'Cada pieza de Java y su homóloga en .NET',
    summary: 'JPA y Entity Framework Core, JVM y CLR, pom.xml y .csproj, Maven y NuGet, JUnit y xUnit… Empareja cada una.',
    exam: ['tai2025X-P46', 'tai2024A-S1-2', 'tai2019-P33', 'tai2024A-P45'],
    body: `Las dos plataformas resuelven los mismos problemas con piezas equivalentes, y el examen lo aprovecha: «¿qué especificación de Jakarta EE es la homóloga de Entity Framework Core?» (Jakarta Persistence). En esta lección tienes cada pieza y su pareja; después, en el ejercicio, tendrás que emparejarlas.

## Persistencia: el ORM
Las aplicaciones trabajan con **objetos** (un Alumno con su nombre y su lista de matrículas), pero las bases de datos relacionales guardan **tablas**. Un **ORM** (*Object-Relational Mapping*, mapeo objeto-relacional) traduce entre los dos mundos: tú guardas y recuperas objetos y él escribe el SQL.
- En Java, la especificación es **Jakarta Persistence** (**JPA**). Como es una especificación, necesita un **proveedor** que la implemente: el más conocido es **Hibernate**, y otro es EclipseLink.
- En JPA, una **entidad** es una clase marcada con \`@Entity\` que normalmente **representa una tabla**, y **cada instancia** de la entidad **corresponde a una fila**. La clave primaria se marca con \`@Id\`. JPA admite relaciones entre entidades (uno a muchos, muchos a uno…) y tiene su propio lenguaje de consultas, **JPQL**.
- En .NET, el ORM es **Entity Framework Core**: la clase \`DbContext\` representa la sesión con la base de datos y cada \`DbSet<T>\`, una tabla.

Así, en el supuesto de 2024, el ORM según la plataforma era **Entity Framework en .NET e Hibernate en Java**. Otros ORM: **NHibernate** (Hibernate para .NET) y, en Ruby, ActiveRecord. «**Ruby Hibernation**» **no existe**: era el intruso del examen de 2019.

Por debajo de los ORM está el acceso directo a la base de datos, escribiendo SQL: **JDBC** en Java y **ADO.NET** en .NET.

## Lo demás
- **Ejecución**: la **JVM** frente al **CLR**; el **bytecode** (\`.class\`) frente al **IL** (MSIL); los **.jar** frente a los **ensamblados**.
- **Construcción y dependencias**: **Maven** con su \`pom.xml\` y su repositorio **Maven Central**, frente a la CLI \`dotnet\` con el \`.csproj\` y **NuGet** (nuget.org).
- **Web**: un **servlet** o un controlador de **Jakarta REST** / **Spring MVC**, frente a un controlador o una API mínima de **ASP.NET Core**. Las vistas con **Jakarta Faces** (JSF) frente a **Razor Pages** o **Blazor**.
- **Servidor**: **Tomcat** (contenedor de servlets) frente a **Kestrel**.
- **Inyección de dependencias** (el mecanismo por el que el framework crea los objetos y se los entrega a quien los necesita): **CDI** (o el contenedor de Spring) frente a la **inyección de dependencias integrada** de ASP.NET Core.
- **Validación**: **Bean Validation** (anotaciones como \`@NotNull\`, \`@Size\`) frente a los atributos **DataAnnotations** (\`[Required]\`, \`[StringLength]\`).
- **Pruebas unitarias**: **JUnit** frente a **xUnit**, **NUnit** o **MSTest**.
- **Trazas** (*logs*): **SLF4J** con Logback frente a **ILogger**.`,
    leftTitle: 'En Java',
    rightTitle: 'Su homóloga en .NET',
    pairs: [
      { left: 'Jakarta Persistence (JPA)', right: 'Entity Framework Core' },
      { left: 'JVM', right: 'CLR (Common Language Runtime)' },
      { left: 'Bytecode (.class)', right: 'Código intermedio IL (MSIL)' },
      { left: 'pom.xml', right: 'Fichero de proyecto .csproj' },
      { left: 'Maven Central', right: 'NuGet (nuget.org)' },
      { left: 'JDBC', right: 'ADO.NET' },
      { left: 'Tomcat', right: 'Kestrel' },
      { left: 'Jakarta Faces (JSF)', right: 'Razor Pages y Blazor' },
      { left: 'Bean Validation (@NotNull)', right: 'DataAnnotations ([Required])' },
      { left: 'JUnit', right: 'xUnit, NUnit o MSTest' },
      { left: 'SLF4J y Logback', right: 'ILogger' },
    ],
  },
  {
    id: 'jk-maven',
    type: 'terminal',
    title: 'Maven y Spring Boot: probar, versionar, empaquetar y arrancar',
    summary: 'Una API de becas con Spring Boot y JPA: arregla la entidad que rompe las pruebas, sube la versión en el pom.xml, genera el .jar y pruébala con curl.',
    exam: ['tai2025X-S1R5', 'tai2024A-P45', 'tai2025A-S1-4'],
    body: `En la carpeta \`becas-api\` tienes una API REST de becas hecha con **Spring Boot** y **JPA**. Se construye con **Maven**, la herramienta de construcción más usada en Java: a partir de un fichero de configuración, descarga las bibliotecas que necesita el proyecto, compila, pasa las pruebas y empaqueta el resultado.

## El pom.xml
Maven lee todo del fichero **\`pom.xml\`** (*Project Object Model*), un XML en la raíz del proyecto:
- Las **coordenadas** del proyecto, que lo identifican: \`groupId\` (la organización, como \`es.taiplay\`), \`artifactId\` (el nombre del proyecto) y **\`version\`**. Para cambiar la versión de la aplicación se toca la etiqueta \`<version>\` **del \`pom.xml\`**: es la respuesta del supuesto de 2025 extraordinario. (\`package.json\` es el equivalente de npm, en JavaScript, y \`.csproj\` el de .NET.)
- Las **dependencias**: las bibliotecas que usa el proyecto (el arranque web de Spring, JPA, la base de datos H2…), cada una con sus coordenadas. Maven las **descarga solo** de Maven Central.

## El ciclo de vida de Maven
Maven trabaja por **fases**, y cada fase ejecuta antes **todas las anteriores**:

| Fase | Qué hace |
|---|---|
| \`compile\` | Compila \`src/main/java\` a \`target/classes\` |
| \`test\` | Compila y ejecuta las pruebas de \`src/test/java\` |
| \`package\` | Empaqueta: \`target/artifactId-version.jar\` |
| \`install\` | Copia el .jar al repositorio local (\`~/.m2\`) |

Así, \`mvn package\` compila, pasa las pruebas y, **solo si todas van bien**, genera el \`.jar\`. \`mvn clean\` borra la carpeta \`target/\`, donde va todo lo generado. Además están \`mvn -v\` (versiones de Maven y de Java) y \`mvn spring-boot:run\`, que arranca la aplicación sin empaquetarla. Un \`.jar\` de Spring Boot se arranca con \`java -jar fichero.jar\`.

## La entidad JPA
\`Alumno.java\` es una **entidad**: con \`@Entity\` le dices a JPA que esa clase representa una tabla y cada objeto, una fila. **Toda entidad necesita una clave primaria marcada con \`@Id\`**; si falta, Hibernate se niega a arrancar. Un compañero la ha comentado sin querer.

## El controlador REST
\`AlumnoController\` es la clase que atiende las peticiones web. Está marcada con \`@RestController\`, que convierte en **JSON** lo que devuelven sus métodos, y su método está marcado con \`@GetMapping("/alumnos")\`, que lo asocia a las peticiones **GET** a esa ruta. Es exactamente la implementación que pedía el supuesto de 2025:
\`\`\`
@RestController
public class AlumnoController {
    @GetMapping("/alumnos")
    public List<Alumno> obtenerAlumnos() { return repository.findAll(); }
}
\`\`\`

## Editar ficheros con sed
En esta terminal se corrige con \`sed\`, que sustituye texto: \`sed -i 's/viejo/nuevo/' fichero\`. \`-i\` modifica el fichero; sin él, solo enseña el resultado. Si el texto tiene barras, usa otro separador, como \`#\`: \`sed -i 's#// @Id#@Id#' fichero\`.

## Qué tienes que hacer
Entra con \`cd becas-api\` y mira el \`pom.xml\` y los ficheros de \`src/\` (con \`find src\` y \`cat\`). Lanza las pruebas, arregla lo que falla, sube la versión a **1.1.0**, empaqueta y arranca la API. Una vez arrancada, prueba \`curl localhost:8080/alumnos\`: el controlador te devolverá los alumnos en JSON.`,
    setup: { files: JAVA_FILES },
    objectives: [
      { label: 'Comprueba las versiones de Maven y de Java (mvn -v)', check: ranCmd('mvn', (a) => a.includes('-v') || a.includes('--version')) },
      { label: 'Lanza las pruebas con Maven y localiza por qué fallan', check: printed(/has no identifier/) },
      { label: 'Corrige la entidad Alumno y consigue que pasen las pruebas', check: (sh) => Boolean(sh.dev?.testsPassed) },
      { label: 'Sube la versión del proyecto a 1.1.0 en el pom.xml', check: fileContains(`${M}/pom.xml`, /<artifactId>becas-api<\/artifactId>\s*<version>1\.1\.0<\/version>/) },
      { label: 'Empaqueta la aplicación: target/becas-api-1.1.0.jar', check: exists(`${M}/target/becas-api-1.1.0.jar`) },
      { label: 'Arranca la API (mvn spring-boot:run o java -jar)', check: appRunning('spring') },
      { label: 'Pide la lista de alumnos con curl', check: curled(8080, /Ana Torres/) },
    ],
    hints: [
      'cd becas-api y luego mvn -v. Para ver el proyecto: cat pom.xml y find src.',
      'mvn test. El error dice qué entidad no tiene identificador: mira src/main/java/es/taiplay/becas/Alumno.java.',
      "sed -i 's#// @Id#@Id#' src/main/java/es/taiplay/becas/Alumno.java y vuelve a lanzar mvn test.",
      "La versión del proyecto es la que va justo después de <artifactId>becas-api</artifactId>: sed -i 's#<version>1.0.0</version>#<version>1.1.0</version>#' pom.xml (la del <parent> es otra, la 3.3.5).",
      'mvn package genera target/becas-api-1.1.0.jar. Arráncalo con java -jar target/becas-api-1.1.0.jar (o mvn spring-boot:run).',
      'curl localhost:8080/alumnos (con -i verás también las cabeceras).',
    ],
    curiosity: 'Maven nació en 2002 dentro del proyecto Jakarta de Apache (nada que ver con el Jakarta EE de hoy) para poner orden en cómo se construían sus proyectos. Su idea clave, «convención sobre configuración», es que si dejas el código en src/main/java y las pruebas en src/test/java, no hace falta decirle nada más.',
  },
  {
    id: 'jk-dotnet',
    type: 'terminal',
    title: '.NET con la CLI: paquetes NuGet, compilar, ejecutar y publicar',
    summary: 'Una API de ASP.NET Core con Entity Framework Core: añade los paquetes que faltan, compílala, arráncala, pruébala con curl y publícala.',
    exam: ['tai2025X-S1-5', 'tai2024A-S1-16', 'tai2019-P47', 'tai2025A-P49'],
    body: `En la carpeta \`Becas.Api\` tienes una API de becas hecha con **ASP.NET Core** (con API mínimas, en las que cada ruta se define con una línea en \`Program.cs\`) y **Entity Framework Core**. Todo se hace con la **CLI \`dotnet\`**, la herramienta de línea de órdenes de .NET, que lee el fichero de proyecto **\`Becas.Api.csproj\`**.

## El fichero de proyecto
El \`.csproj\` es un XML que dice para qué versión de .NET se compila (\`<TargetFramework>net10.0</TargetFramework>\`) y qué **paquetes NuGet** usa, cada uno en una línea \`<PackageReference Include="Nombre" Version="x.y.z" />\`. Un **paquete NuGet** es una biblioteca empaquetada y publicada en nuget.org, el repositorio de **NuGet**, el **administrador de paquetes** de .NET. El \`.csproj\` no se suele editar a mano: lo actualiza la CLI.

## Las órdenes de la CLI
| Orden | Qué hace |
|---|---|
| \`dotnet --version\` | Versión del SDK (el kit de desarrollo) |
| \`dotnet new webapi -n Nombre\` | Crea un proyecto a partir de una plantilla |
| \`dotnet add package Nombre\` | Añade un paquete NuGet al .csproj |
| \`dotnet package add Nombre\` | Lo mismo, con la sintaxis nueva de **.NET 10** |
| \`dotnet list package\` | Lista los paquetes del proyecto |
| \`dotnet build\` | Compila: genera el **ensamblado** \`bin/Debug/net10.0/Becas.Api.dll\` |
| \`dotnet run\` | Compila y arranca la aplicación |
| \`dotnet publish -c Release\` | Prepara la versión para desplegar en \`bin/Release/…/publish/\` |

Las dos formas de añadir paquetes son válidas. \`dotnet add package\` es la de siempre: el supuesto de 2024 pedía instalar la biblioteca iText para generar PDF con \`dotnet add package iText\`. \`dotnet package add\` (primero el sustantivo y después el verbo) es la que introdujo .NET 10, y la que daba como correcta el examen extraordinario de 2025 para instalar Entity Framework: \`dotnet package add Microsoft.EntityFrameworkCore\`.

\`dotnet build\` compila en modo **Debug** (con información para depurar); \`publish -c Release\` compila en modo **Release** (optimizado) y deja en una carpeta todo lo necesario para llevarlo al servidor.

## Entity Framework Core
EF Core es el ORM de .NET. El código usa \`DbContext\` y \`DbSet<Alumno>\`, que vienen en el paquete **\`Microsoft.EntityFrameworkCore\`**. Pero EF Core no habla con ninguna base de datos por sí solo: necesita además un **proveedor** (SQL Server, SQLite, PostgreSQL…), y cada proveedor es otro paquete. Aquí se usa una base de datos **en memoria**, cuyo proveedor es \`Microsoft.EntityFrameworkCore.InMemory\`.

## Qué tienes que hacer
Entra con \`cd Becas.Api\`, mira \`cat Becas.Api.csproj\` y \`cat Program.cs\`, e intenta compilar. Los errores de C# llevan un código (\`CS0234\`, \`CS1061\`…) y el fichero y la línea donde están: léelos, añade lo que falta y repite hasta que compile. Luego arranca la API, pide \`curl localhost:5080/alumnos\` y publícala en modo Release.`,
    setup: { files: DOTNET_FILES },
    objectives: [
      { label: 'Comprueba la versión del SDK de .NET', check: ranCmd('dotnet', (a) => ['--version', '--info', '--list-sdks'].includes(a[1])) },
      { label: 'Compila el proyecto y lee el error', check: printed(/error CS0234/) },
      { label: 'Añade Entity Framework Core con NuGet', check: fileContains(`${N}/Becas.Api.csproj`, 'Include="Microsoft.EntityFrameworkCore"') },
      { label: 'Añade el proveedor de base de datos en memoria que pide el siguiente error', check: fileContains(`${N}/Becas.Api.csproj`, 'Include="Microsoft.EntityFrameworkCore.InMemory"') },
      { label: 'Compila sin errores (sale el ensamblado Becas.Api.dll)', check: exists(`${N}/bin/Debug/net10.0/Becas.Api.dll`) },
      { label: 'Arranca la API y pide /alumnos con curl', check: curled(5080, /Ana Torres/) },
      { label: 'Publícala en modo Release', check: exists(`${N}/bin/Release/net10.0/publish/Becas.Api.dll`) },
    ],
    hints: [
      'dotnet --version. Después cd Becas.Api y dotnet build.',
      'CS0234: no existe Microsoft.EntityFrameworkCore porque falta el paquete. dotnet add package Microsoft.EntityFrameworkCore (o dotnet package add Microsoft.EntityFrameworkCore).',
      'Vuelve a compilar: ahora CS1061 dice que no existe UseInMemoryDatabase. Es el proveedor: dotnet package add Microsoft.EntityFrameworkCore.InMemory.',
      'dotnet build y, si compila, dotnet run (escucha en el puerto 5080, el de Properties/launchSettings.json).',
      'curl localhost:5080/alumnos y, al final, dotnet publish -c Release.',
    ],
    curiosity: '.NET Framework solo funcionaba en Windows. En 2016 Microsoft publicó .NET Core, de código abierto y multiplataforma, y desde .NET 5 (2020) es el único .NET: por eso hoy puedes compilar y ejecutar esta API en un Linux como este.',
  },
  {
    id: 'jk-java-codigo',
    type: 'code',
    title: 'Jakarta EE y Spring en código',
    summary: 'Controladores REST, entidades y relaciones de JPA, JPQL, streams, JDBC con PreparedStatement, JNDI y el ciclo de vida de una aplicación web.',
    exam: ['tai2025A-S1-4', 'tai2025X-S1-7', 'tai2019-PR3', 'tai2022-S1-11', 'tai2019-S1-11', 'tai2022-P41'],
    body: `En los supuestos te enseñan fragmentos de una aplicación Java empresarial y preguntan qué falta o qué hacen. Una aplicación así tiene capas: un **controlador** recibe las peticiones web, un **servicio** aplica las reglas del negocio y un **repositorio** habla con la base de datos. Estas son las piezas que más se repiten.

## Las anotaciones
En Java, una **anotación** es una marca que empieza por \`@\` y se pone delante de una clase, un método o un atributo para darle información extra al framework. No cambian el código: le dicen a Spring o a JPA qué hacer con él.

## Spring: controladores REST
- \`@RestController\` marca la clase como **controlador REST**: lo que devuelven sus métodos se convierte en **JSON** automáticamente. Equivale a \`@Controller\` (la clase atiende peticiones web) más \`@ResponseBody\` (lo que devuelve es el cuerpo de la respuesta, no el nombre de una vista).
- \`@GetMapping("/alumnos")\`, \`@PostMapping\`, \`@PutMapping\` y \`@DeleteMapping\` asocian cada método con una **ruta** y un **método HTTP**.
- \`@PathVariable\` toma un trozo de la ruta (el \`id\` de \`/alumnos/{id}\`) y \`@RequestBody\` convierte el JSON del cuerpo de la petición en un objeto Java.
- Las dependencias, como el repositorio, llegan por el **constructor** del controlador: el framework crea el repositorio y se lo pasa. Es la **inyección de dependencias**.

## JPA: entidades y consultas
- \`@Entity\` marca la clase como entidad; \`@Id\` señala la clave primaria (obligatoria) y \`@GeneratedValue\` hace que la base de datos le dé valor sola; \`@Column\` y \`@Table\` cambian el nombre de la columna o de la tabla (si no se ponen, se usan los de la clase).
- **Relaciones**: \`@ManyToOne\`, \`@OneToMany\`, \`@OneToOne\` y \`@ManyToMany\`. Se leen **desde la clase en la que estás**: en la entidad Matricula, el atributo \`alumno\` es \`@ManyToOne\`, porque **muchas** matrículas pertenecen a **un** alumno.
- **JPQL** (*Jakarta Persistence Query Language*) se parece a SQL, pero trabaja con **entidades y atributos**, no con tablas y columnas: en \`SELECT a FROM Alumno a WHERE a.nombre LIKE :texto\`, **Alumno** es el nombre de la **clase** y \`a.nombre\`, su atributo. \`:texto\` es un parámetro con nombre, que se rellena con \`setParameter\`.

## JDBC: acceso directo a la base de datos
**JDBC** (*Java Database Connectivity*) es la API de bajo nivel para ejecutar SQL desde Java.
- \`PreparedStatement\` es una sentencia SQL **precompilada** con huecos \`?\`, que se rellenan con \`setString\`, \`setInt\`… (los huecos se numeran **desde 1**). Se puede **ejecutar muchas veces** con valores distintos (examen de 2019) y **evita la inyección SQL**, porque el valor nunca se interpreta como parte del SQL.
- **Tipos de drivers JDBC** (el controlador que habla con cada SGBD), una pregunta de 2022: el **tipo 1** es un puente JDBC-ODBC; el **tipo 2** usa la API nativa del SGBD; el **tipo 3** usa un **protocolo de red y un middleware** (un servidor intermedio) para comunicarse con la base de datos; y el **tipo 4** está escrito en Java puro y habla directamente el protocolo del SGBD (el habitual hoy). Hay cuatro tipos.

## JNDI y DataSource
En un servidor de aplicaciones, la aplicación no escribe la dirección ni la contraseña de la base de datos: el administrador configura en el servidor un **DataSource** (un origen de conexiones, que además las reutiliza) y le da un nombre. La aplicación lo busca por ese nombre con **JNDI** (*Java Naming and Directory Interface*, el directorio de nombres del servidor):
\`\`\`
DataSource ds = (DataSource) new InitialContext().lookup("java:comp/env/jdbc/becas");
\`\`\`
Por eso los paquetes para conectarse así son **\`javax.naming\`** (JNDI) y **\`javax.sql\`** (DataSource).

\`try (Connection c = ds.getConnection()) { … }\` es un **try-with-resources** (desde Java 7): **cierra** automáticamente al terminar todo recurso declarado en el paréntesis, haya error o no. Es el equivalente del \`using\` de C#.

## El ciclo de vida de una aplicación web
Un \`ServletContextListener\` (marcado con \`@WebListener\`) recibe dos avisos del contenedor (Tomcat, por ejemplo): \`contextInitialized\`, cuando la aplicación **arranca**, y \`contextDestroyed\`, cuando se va a **detener**. El código de limpieza va en el segundo.

## Streams y genéricos
- \`lista.stream().filter(…).map(…).count()\` procesa colecciones de forma declarativa: \`filter\` se queda con los que cumplen la condición, \`map\` transforma cada elemento y \`count\` cuenta (devuelve un \`long\`). Para el supuesto de 2025 extraordinario: \`asientos.stream().filter(n -> n.getAñoPresentacion() == 2026).count()\`.
- Los **genéricos** (\`List<T>\`) solo admiten **clases**, no tipos primitivos: \`List<int>\` **no compila**; se escribe \`List<Integer>\`. Integer es la clase «envoltorio» de int, y Java convierte entre los dos automáticamente.
- Recuerda de la lección de Java: para concatenar muchas cadenas en un bucle, \`StringBuilder\`.`,
    exercises: [
      {
        lang: 'java',
        q: '¿Qué anotación falta en la línea 1 para que esta clase sea un controlador REST que devuelve JSON?',
        code: `/* ??? */
public class AlumnoController {

    @GetMapping("/alumnos")
    public List<Alumno> obtenerAlumnos() {
        return repositorio.findAll();
    }
}`,
        options: ['@RestController', '@Entity', '@Repository', '@Autowired'],
        answer: 0,
        why: '@RestController = @Controller + @ResponseBody: lo que devuelve cada método se escribe como JSON en la respuesta. @Entity es de JPA y @Repository marca la capa de datos.',
      },
      {
        lang: 'java',
        q: 'Hibernate se niega a arrancar con esta entidad. ¿Qué falta?',
        code: `@Entity
public class Convocatoria {
    private Long codigo;
    private String titulo;
    private int anio;
}`,
        options: ['La anotación @Id en el atributo que es clave primaria', 'La anotación @Table', 'Un constructor con todos los atributos', 'Que implemente Serializable'],
        answer: 0,
        why: 'Toda entidad necesita una clave primaria marcada con @Id (o @EmbeddedId). @Table es opcional: por defecto la tabla se llama como la clase. JPA necesita un constructor sin argumentos, que aquí existe implícitamente.',
      },
      {
        lang: 'java',
        q: 'Muchas matrículas pertenecen a un mismo alumno. ¿Qué anotación va en el atributo alumno de la entidad Matricula?',
        code: `@Entity
public class Matricula {
    @Id @GeneratedValue
    private Long id;

    /* ??? */
    private Alumno alumno;
}`,
        options: ['@ManyToOne', '@OneToMany', '@OneToOne', '@ManyToMany'],
        answer: 0,
        why: 'Se lee desde la clase en la que estás: muchas (Matricula) a una (Alumno). En la tabla, matricula tendrá la clave foránea alumno_id. Al otro lado, en Alumno, iría @OneToMany.',
      },
      {
        lang: 'java',
        q: 'En esta consulta JPQL, ¿qué es «Alumno»?',
        code: `TypedQuery<Alumno> q = em.createQuery(
    "SELECT a FROM Alumno a WHERE a.nombre LIKE :texto", Alumno.class);
q.setParameter("texto", "%Ruiz%");
List<Alumno> lista = q.getResultList();`,
        options: ['El nombre de la entidad (la clase Java)', 'El nombre de la tabla de la base de datos', 'Un alias de la tabla', 'Un procedimiento almacenado'],
        answer: 0,
        why: 'JPQL trabaja con entidades y atributos (a.nombre es el atributo de la clase), y JPA lo traduce al SQL de la base de datos. :texto es un parámetro con nombre.',
      },
      {
        lang: 'java',
        q: '¿Qué imprime?',
        code: `record Asiento(String numero, int anio) {}

List<Asiento> asientos = List.of(
    new Asiento("R-1", 2025), new Asiento("R-2", 2026),
    new Asiento("R-3", 2026), new Asiento("R-4", 2024),
    new Asiento("R-5", 2026));

long total = asientos.stream()
    .filter(a -> a.anio() == 2026)
    .count();
System.out.println(total);`,
        options: ['3', '5', '2', '2026'],
        answer: 0,
        why: 'filter se queda con los asientos de 2026 (R-2, R-3 y R-5) y count los cuenta. Es el patrón del supuesto de 2025: stream().filter(...).count().',
      },
      {
        lang: 'java',
        q: '¿Qué hace la línea 3?',
        code: `String sql = "SELECT nombre FROM alumno WHERE dni = ?";
PreparedStatement ps = conexion.prepareStatement(sql);
ps.setString(1, dni);
ResultSet rs = ps.executeQuery();`,
        options: [
          'Sustituye el primer ? por el valor de dni, tratado como dato y no como SQL',
          'Concatena dni al final de la sentencia',
          'Cambia la columna 1 de la tabla alumno',
          'Ejecuta la consulta con el primer parámetro',
        ],
        answer: 0,
        why: 'Los parámetros empiezan en 1. Como el valor nunca se interpreta como SQL, un dni malicioso no puede alterar la consulta: así se evita la inyección SQL. Además, la sentencia precompilada se puede ejecutar muchas veces.',
      },
      {
        lang: 'java',
        q: 'En una aplicación desplegada en un servidor de aplicaciones, ¿qué hace la línea 2?',
        code: `InitialContext ctx = new InitialContext();
DataSource ds = (DataSource) ctx.lookup("java:comp/env/jdbc/becas");
try (Connection c = ds.getConnection()) {
    // consultas…
}`,
        options: [
          'Busca por su nombre JNDI la fuente de datos (el pool de conexiones) que ha configurado el servidor',
          'Abre un fichero de configuración llamado becas',
          'Crea la base de datos becas',
          'Descarga el driver JDBC de internet',
        ],
        answer: 0,
        why: 'JNDI (javax.naming) es el directorio del servidor de aplicaciones: la aplicación pide el recurso por nombre y el servidor le da el DataSource (javax.sql) ya configurado, con su pool de conexiones. Así la aplicación no lleva la URL ni la contraseña de la base de datos.',
      },
      {
        lang: 'java',
        q: 'En el fragmento anterior, ¿qué garantiza el try (Connection c = …)?',
        code: `try (Connection c = ds.getConnection()) {
    ps = c.prepareStatement(sql);
    // …
}`,
        options: [
          'Que la conexión se cierre al salir del bloque, aunque salte una excepción',
          'Que las excepciones no se propaguen',
          'Que la conexión se reutilice siempre',
          'Que la consulta se ejecute dentro de una transacción',
        ],
        answer: 0,
        why: 'Es try-with-resources (desde Java 7): llama a close() sobre todo recurso AutoCloseable declarado en el paréntesis. Es el equivalente del using de C#.',
      },
      {
        lang: 'java',
        q: 'Para ejecutar código de limpieza cuando la aplicación web se va a detener en el contenedor (por ejemplo, Tomcat), ¿qué método implementarías?',
        code: `@WebListener
public class Arranque implements ServletContextListener {

    @Override
    public void contextInitialized(ServletContextEvent e) {
        // al arrancar la aplicación
    }

    /* ??? */
}`,
        options: ['contextDestroyed(ServletContextEvent e)', 'doGet(HttpServletRequest req, HttpServletResponse res)', 'init(ServletConfig config)', 'finalize()'],
        answer: 0,
        why: 'ServletContextListener avisa de los dos momentos del ciclo de vida de la aplicación web: contextInitialized al arrancar y contextDestroyed cuando se va a detener. doGet atiende peticiones y finalize está obsoleto.',
      },
      {
        lang: 'java',
        task: 'line',
        q: '¿Qué línea no compila?',
        code: `import java.util.ArrayList;
import java.util.List;

public class Notas {
    public double media() {
        List<int> notas = new ArrayList<>();
        notas.add(7);
        return notas.stream().mapToInt(n -> n).average().orElse(0);
    }
}`,
        answer: 6,
        error: 'compilación',
        why: 'Los genéricos de Java solo admiten tipos objeto: List<int> no compila. Hay que usar la clase envoltorio, List<Integer>; el autoboxing convierte el 7 en Integer solo.',
      },
    ],
  },
  {
    id: 'jk-dotnet-codigo',
    type: 'code',
    title: 'ASP.NET Core y Entity Framework Core en código',
    summary: 'Consultas LINQ con EF Core, inyección de dependencias, ILogger, using, records, anulables y Razor.',
    exam: ['tai2025X-S1-6', 'tai2025A-S1-8', 'tai2019-S1-13', 'tai2022-P49', 'tai2019-S1-14'],
    body: `Las preguntas de .NET de los supuestos enseñan un fragmento de una API hecha con ASP.NET Core y Entity Framework Core y piden completarlo o decir qué hace. Estas son las piezas que hay que reconocer.

## Entity Framework Core y LINQ
- El **\`DbContext\`** es la sesión de trabajo con la base de datos y cada **\`DbSet<T>\`** (\`context.Usuarios\`) representa una tabla.
- Las consultas se escriben con **LINQ** (*Language Integrated Query*), encadenando métodos: \`Where\` filtra, \`Select\` transforma, \`OrderBy\` ordena, \`Count\` cuenta (con una condición, solo los que la cumplen), y \`First\` o \`FirstOrDefault\` toman el primero. EF Core traduce la cadena entera a una sola sentencia SQL.
- **First frente a FirstOrDefault**: \`First\` exige que haya al menos un resultado y, si no lo hay, **lanza una excepción**. \`FirstOrDefault\` devuelve el valor por defecto (null, para una clase), y es lo habitual cuando el dato puede no existir.
- \`Contains(texto)\` sobre un texto se traduce a \`LIKE '%texto%'\`.
- Las versiones **asíncronas** (\`ToListAsync\`, \`FirstOrDefaultAsync\`, \`SaveChangesAsync\`) devuelven una tarea (\`Task\`) y se esperan con **\`await\`**: mientras la base de datos responde, el hilo queda libre para atender otras peticiones. El ejemplo del examen: \`await context.Usuarios.Where(u => u.Apellido1.Contains(texto)).ToListAsync();\` (\`string\` no tiene un método \`Like\`, y \`context.Usuarios\` no se llama como una función).

## ASP.NET Core
- **Inyección de dependencias**: los servicios se **registran** al arrancar, en \`builder.Services\` (\`AddDbContext\`, \`AddScoped\`…), y ASP.NET Core los **crea y los entrega** a quien los pide en su constructor o como parámetro. Por eso nadie escribe \`new BecasContext(...)\`: lo crea el framework.
- **Trazas** con \`ILogger\`: hay un método por **nivel de gravedad**, de menos a más: \`LogTrace\`, \`LogDebug\`, \`LogInformation\`, \`LogWarning\`, \`LogError\` y \`LogCritical\`. Para un mensaje informativo, \`logger.LogInformation("…")\`, como pedía el supuesto de 2025; para un aviso que no es un error, \`LogWarning\`. *LogWarn* o *Error* no existen, y \`Log()\` a secas necesita que le pases el nivel.
- **Razor**: en una vista, \`@\` pasa de HTML a C# (\`@Model.Nombre\` escribe el nombre). Lo que escribe se **codifica en HTML** (\`<\` pasa a \`&lt;\`), así que si el nombre trae etiquetas, se ven como texto y no se interpretan: es la protección de Razor frente a **XSS** (inyección de código en la página).

## C# que conviene recordar
- **\`using\`** libera recursos: la instrucción \`using (SqlConnection conn = new SqlConnection(connString)) { conn.Open(); }\` llama a **\`Dispose()\`** al salir de las llaves, aunque haya una excepción (supuesto de 2019). La declaración sin llaves, \`using var con = …;\` (desde C# 8), lo llama al terminar el método.
- Un **POCO** (*Plain Old CLR Object*) es una clase sencilla de datos, solo con propiedades y campos, sin heredar ni implementar nada de ningún framework. Así son las entidades de EF Core. Según la plantilla del examen de 2022, que contenga eventos y delegados no es propio de un POCO.
- Un **\`record\`** es un tipo pensado para datos que compara **por valor**: dos records con los mismos datos son iguales (\`a == b\` es True). Con una \`class\` normal, \`==\` compararía si son el mismo objeto y daría False.
- **\`int?\`** es un entero anulable. No se puede asignar directamente a un \`int\` (error CS0266), porque podría ser null: hay que decir qué hacer en ese caso (\`nota ?? 0\`) o hacer una conversión explícita.
- **Arrays**: \`int[] arrayEnteros = new[] {1, 2, 3};\`, con los corchetes tras el tipo.`,
    exercises: [
      {
        lang: 'csharp',
        q: '¿Qué imprime?',
        code: `var alumnos = new List<Alumno> {
    new() { Nombre = "Ana Torres" },
    new() { Nombre = "Luis Moreno" },
    new() { Nombre = "Marta Ruiz" },
};
var r = alumnos.Where(a => a.Nombre.Contains("ar"))
               .Select(a => a.Nombre)
               .ToList();
Console.WriteLine(string.Join(", ", r));`,
        options: ['Marta Ruiz', 'Ana Torres, Marta Ruiz', 'Ana Torres, Luis Moreno, Marta Ruiz', '(nada)'],
        answer: 0,
        why: 'Solo «Marta Ruiz» contiene la secuencia «ar»; en «Ana Torres» y «Luis Moreno» no aparece (y Contains distingue mayúsculas de minúsculas). Where filtra y Select se queda con el nombre.',
      },
      {
        lang: 'csharp',
        q: '¿Por qué hace falta await en la línea 2?',
        code: `public async Task<List<Usuario>> Buscar(string texto) =>
    await context.Usuarios
        .Where(u => u.Apellido1.Contains(texto))
        .ToListAsync();`,
        options: [
          'Porque ToListAsync devuelve un Task<List<Usuario>> y await espera el resultado sin bloquear el hilo',
          'Porque Where solo funciona con await',
          'Porque sin await la consulta se ejecuta dos veces',
          'Porque await abre la conexión con la base de datos',
        ],
        answer: 0,
        why: 'Las operaciones Async de EF Core devuelven una tarea; await la espera y saca la lista. Mientras la base de datos responde, el hilo queda libre para atender otras peticiones.',
      },
      {
        lang: 'csharp',
        q: 'Nadie llama a new BecasContext(...). ¿Quién crea el objeto que recibe este controlador?',
        code: `// Program.cs
builder.Services.AddDbContext<BecasContext>(o => o.UseSqlServer(cadena));

// AlumnosController.cs
public class AlumnosController(BecasContext db) : ControllerBase
{
    [HttpGet]
    public async Task<List<Alumno>> Get() => await db.Alumnos.ToListAsync();
}`,
        options: [
          'El contenedor de inyección de dependencias de ASP.NET Core, porque se registró con AddDbContext',
          'Entity Framework Core, al arrancar la base de datos',
          'El propio controlador, en su constructor',
          'Kestrel, al recibir la petición',
        ],
        answer: 0,
        why: 'AddDbContext registra el servicio; cuando ASP.NET Core crea el controlador, ve que su constructor pide un BecasContext y se lo entrega (por defecto, uno nuevo por cada petición).',
      },
      {
        lang: 'csharp',
        q: 'Se quiere dejar una traza de aviso, que no es un error, cuando un alumno no tiene email. ¿Qué línea es la adecuada?',
        code: `public class AvisosService(ILogger<AvisosService> logger)
{
    public void Revisar(Alumno a)
    {
        if (a.Email is null)
            /* ??? */
    }
}`,
        options: [
          'logger.LogWarning("El alumno {Id} no tiene email", a.Id);',
          'Console.WriteLine("Aviso: sin email");',
          'logger.LogCritical("El alumno no tiene email");',
          'throw new Exception("Sin email");',
        ],
        answer: 0,
        why: 'LogWarning es el nivel de aviso. {Id} es un marcador de registro estructurado: el valor se guarda aparte y se puede filtrar. LogCritical es para fallos graves y Console.WriteLine se salta la configuración de trazas.',
      },
      {
        lang: 'csharp',
        q: '¿Cuándo se llama a Dispose() sobre la conexión?',
        code: `public int Contar()
{
    using var con = new SqlConnection(cadena);
    con.Open();
    var cmd = new SqlCommand("SELECT COUNT(*) FROM Alumno", con);
    return (int)cmd.ExecuteScalar();
}`,
        options: ['Al salir del método, también si se produce una excepción', 'Nunca: hay que llamarlo a mano', 'Justo después de con.Open()', 'Cuando pase el recolector de basura'],
        answer: 0,
        why: 'La declaración using (sin llaves, desde C# 8) llama a Dispose al final del ámbito que la contiene, aquí el método. Es lo mismo que using (var con = …) { … } con llaves.',
      },
      {
        lang: 'csharp',
        q: '¿Qué imprime?',
        code: `public record Alumno(int Id, string Nombre);

var a = new Alumno(1, "Ana");
var b = new Alumno(1, "Ana");
Console.WriteLine(a == b);`,
        options: ['True', 'False', 'No compila', '1'],
        answer: 0,
        why: 'Un record compara por valor: mismos datos, iguales. Si Alumno fuera una class normal, == compararía referencias y daría False, porque son dos objetos distintos.',
      },
      {
        lang: 'csharp',
        task: 'line',
        q: '¿Qué línea no compila?',
        code: `int? nota = ObtenerNota();
int final = nota;
int conDefecto = nota ?? 0;
Console.WriteLine(final + conDefecto);`,
        answer: 2,
        error: 'compilación',
        why: 'No se puede convertir implícitamente int? en int (error CS0266): nota podría ser null. Hay que decidir qué hacer con el null, como en la línea 3 (?? 0) o con un cast explícito (int)nota.',
      },
      {
        lang: 'csharp',
        q: '¿Qué ocurre si no hay ningún alumno con ese DNI?',
        code: `var alumno = await db.Alumnos
    .FirstAsync(a => a.Dni == dni);`,
        options: [
          'Lanza una InvalidOperationException; con FirstOrDefaultAsync devolvería null',
          'Devuelve null',
          'Devuelve un alumno vacío',
          'Devuelve el primer alumno de la tabla',
        ],
        answer: 0,
        why: 'First exige que haya al menos uno; si no lo hay, lanza una excepción. FirstOrDefault devuelve el valor por defecto (null para clases) y es lo habitual cuando puede no existir.',
      },
      {
        lang: 'csharp',
        q: '¿Qué valor tiene total?',
        code: `var alumnos = new List<Alumno> {
    new() { Nombre = "Ana", Email = "ana@educa.es" },
    new() { Nombre = "Luis", Email = null },
    new() { Nombre = "Marta", Email = "marta@educa.es" },
};
var total = alumnos.Count(a => a.Email != null);`,
        options: ['2', '3', '1', '0'],
        answer: 0,
        why: 'Count con una condición cuenta solo los elementos que la cumplen: Ana y Marta tienen email.',
      },
      {
        lang: 'csharp',
        q: 'En una vista Razor, si Model.Nombre vale «<b>Ana</b>», ¿qué ve el usuario?',
        code: `@model Alumno
<h1>Ficha</h1>
<p>Hola, @Model.Nombre</p>`,
        options: [
          'El texto «<b>Ana</b>» tal cual, con las etiquetas visibles, porque Razor codifica la salida en HTML',
          '«Ana» en negrita',
          'Un error de compilación',
          'La palabra «@Model.Nombre»',
        ],
        answer: 0,
        why: '@ escribe el valor de C# en la página, pero codificado en HTML (< pasa a &lt;), así que las etiquetas no se interpretan. Es la protección de Razor frente a XSS; para escribir HTML sin codificar habría que usar Html.Raw, con cuidado.',
      },
    ],
  },
];

export const jakarta = lecciones.map((l) => (l.type === 'code' ? { ...l, challenges: RETOS[l.id] ?? [] } : l));
