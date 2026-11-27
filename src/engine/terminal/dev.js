// Herramientas de desarrollo simuladas para la ruta de Jakarta EE y .NET:
// Maven (mvn), la JVM (java), la CLI de .NET (dotnet) y un sed sencillo para
// corregir ficheros. No compilan nada de verdad: leen los ficheros del
// proyecto (pom.xml, *.java, *.csproj, Program.cs) y reaccionan como las
// herramientas reales a lo que importa en el examen:
//   - Maven recorre las fases del ciclo de vida, falla en las pruebas si una
//     entidad JPA no tiene @Id y nombra el .jar con la versión del pom.xml.
//   - dotnet añade paquetes NuGet al .csproj (con «dotnet add package» y con
//     la sintaxis nueva de .NET 10, «dotnet package add»), y el build falla
//     si el código usa Entity Framework Core o su proveedor sin el paquete.
//   - Las aplicaciones que se arrancan quedan escuchando en un puerto y
//     responden a curl (devCurl) con JSON.

import { getNode, setNode, dir, file, parentOf } from './vfs.js';

export const DEV_MANUAL = {
  mvn: 'mvn [-v] [clean] [compile|test|package|verify|install] [spring-boot:run] [dependency:tree] [-DskipTests] [-q] — Maven: construye un proyecto Java a partir de su pom.xml. Cada fase ejecuta también las anteriores: package compila, pasa las pruebas y crea el .jar en target/.',
  java: 'java -version | java -jar fichero.jar — la máquina virtual de Java. -jar ejecuta una aplicación empaquetada.',
  dotnet: 'dotnet --version | --info | new plantilla -n Nombre | add package Paquete (o, desde .NET 10, package add Paquete) | list package | remove package | restore | build [-c Release] | run | publish -c Release — la CLI de .NET.',
  sed: "sed [-i] 's/buscar/sustituir/[g]' fichero — sustituye texto. Sin -i escribe el resultado en pantalla; con -i modifica el fichero. Si el texto lleva barras, usa otro separador: 's#a/b#c/d#'.",
};

const MAVEN_VERSION = 'Apache Maven 3.9.9 (8e8579a9e76f7d015ee5ec7bfcdc97d260186937)';
const JAVA = { version: '21.0.5', date: '2024-10-15' };
const DOTNET_SDK = '10.0.100';
const PHASES = ['validate', 'compile', 'test', 'package', 'verify', 'install'];

// Paquetes NuGet que «existen» en el simulador.
const NUGET = {
  'microsoft.entityframeworkcore': ['Microsoft.EntityFrameworkCore', '10.0.0'],
  'microsoft.entityframeworkcore.inmemory': ['Microsoft.EntityFrameworkCore.InMemory', '10.0.0'],
  'microsoft.entityframeworkcore.sqlserver': ['Microsoft.EntityFrameworkCore.SqlServer', '10.0.0'],
  'microsoft.entityframeworkcore.sqlite': ['Microsoft.EntityFrameworkCore.Sqlite', '10.0.0'],
  'microsoft.entityframeworkcore.design': ['Microsoft.EntityFrameworkCore.Design', '10.0.0'],
  itext: ['itext', '9.0.0'],
  'newtonsoft.json': ['Newtonsoft.Json', '13.0.3'],
  serilog: ['Serilog', '4.1.0'],
  xunit: ['xunit', '2.9.2'],
  'swashbuckle.aspnetcore': ['Swashbuckle.AspNetCore', '7.2.0'],
};

const ALUMNOS = [
  { id: 1, dni: '00000001R', nombre: 'Ana Torres', email: 'ana@educa.es' },
  { id: 2, dni: '00000002W', nombre: 'Luis Moreno', email: 'luis@educa.es' },
  { id: 3, dni: '00000003A', nombre: 'Marta Ruiz', email: null },
];

const join = (dirPath, name) => (dirPath === '/' ? `/${name}` : `${dirPath}/${name}`);
const seconds = (n) => n.toFixed(1).replace('.', ',');

function mkdirs(fs, path, owner) {
  let p = '';
  for (const seg of path.split('/').filter(Boolean)) {
    p += '/' + seg;
    if (!getNode(fs, p)) setNode(fs, p, dir({}, '755', owner));
  }
}
function put(fs, path, content, owner) {
  mkdirs(fs, parentOf(path).parent, owner);
  setNode(fs, path, file(content, '644', owner));
}
function walkFiles(fs, root) {
  const out = [];
  const n = getNode(fs, root);
  if (!n || n.type !== 'dir') return out;
  for (const [name, child] of Object.entries(n.children)) {
    const p = join(root, name);
    if (child.type === 'dir') out.push(...walkFiles(fs, p));
    else out.push({ path: p, node: child });
  }
  return out;
}
const rel = (root, p) => p.slice(root.length + 1);

// Estado de las herramientas (lo miran los validadores de las lecciones).
const devState = (sh) => (sh.dev ??= { testsPassed: false, builds: [], published: [], packages: [] });

// ── Aplicaciones en marcha ──────────────────────────────────────────────
// Se guardan como procesos (aparecen en ps y ss, y kill las para).
function startApp(sh, ctx, app) {
  const busy = sh.procs.find((p) => p.port === app.port);
  if (busy) return { error: busy.devApp ? `Port ${app.port} was already in use` : `Address already in use (puerto ${app.port})` };
  sh.procs.push({ pid: sh.nextPid++, user: ctx.user, cmd: app.cmd, cpu: 1.2, mem: 4.8, port: app.port, devApp: app });
  return {};
}

// curl contra las aplicaciones arrancadas con mvn, java o dotnet. Devuelve
// null si no va dirigido a ninguna, para que siga el curl de siempre.
export function devCurl(sh, ctx, argv) {
  const args = argv.slice(1);
  const url = args.find((a) => /^(https?:\/\/)?(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(a));
  if (!url) return null;
  const m = /^(?:(https?):\/\/)?[^/:]+(?::(\d+))?(\/[^?#]*)?/.exec(url);
  const port = Number(m[2] ?? (m[1] === 'https' ? 443 : 80));
  const proc = sh.procs.find((p) => p.devApp && p.port === port);
  if (!proc) return null;
  const path = (m[3] ?? '/').replace(/\/+$/, '') || '/';
  const showHeaders = args.some((a) => a === '-i' || a === '--include');
  const headOnly = args.some((a) => a === '-I' || a === '--head');
  const app = proc.devApp;
  let status = 200;
  let body;
  const one = /^\/alumnos\/(\d+)$/.exec(path);
  if (path === '/alumnos') body = JSON.stringify(ALUMNOS);
  else if (one && ALUMNOS.some((a) => a.id === Number(one[1]))) body = JSON.stringify(ALUMNOS.find((a) => a.id === Number(one[1])));
  else {
    status = 404;
    body = app.kind === 'spring' ? JSON.stringify({ timestamp: '2026-11-27T10:15:30.123+00:00', status: 404, error: 'Not Found', path }) : '';
  }
  const reason = app.kind === 'spring' ? '' : status === 200 ? 'OK' : 'Not Found';
  // Spring (Tomcat) no pone frase de estado; ASP.NET Core (Kestrel) sí, y un
  // Results.NotFound() va sin cuerpo ni Content-Type.
  const headers = [
    app.kind === 'spring' ? `HTTP/1.1 ${status} ` : `HTTP/1.1 ${status} ${reason}`,
    ...(body ? [`Content-Type: application/json${app.kind === 'dotnet' ? '; charset=utf-8' : ''}`] : ['Content-Length: 0']),
    'Date: Fri, 27 Nov 2026 10:15:30 GMT',
    ...(app.kind === 'dotnet' ? ['Server: Kestrel'] : body ? ['Transfer-Encoding: chunked'] : []),
    '',
  ];
  const out = headOnly ? headers.join('\n') + '\n' : (showHeaders ? headers.join('\n') + '\n' : '') + (body ? body + '\n' : '');
  return { out, err: '', code: 0 };
}

// ── Maven ───────────────────────────────────────────────────────────────
function parsePom(content) {
  const own = content
    .replace(/<parent>[\s\S]*?<\/parent>/, '')
    .replace(/<dependencies>[\s\S]*?<\/dependencies>/, '')
    .replace(/<build>[\s\S]*?<\/build>/, '');
  const tag = (t) => new RegExp(`<${t}>\\s*([^<]*?)\\s*</${t}>`).exec(own)?.[1];
  const deps = [...(/<dependencies>([\s\S]*?)<\/dependencies>/.exec(content)?.[1] ?? '').matchAll(/<dependency>([\s\S]*?)<\/dependency>/g)].map((x) => ({
    groupId: /<groupId>([^<]+)</.exec(x[1])?.[1],
    artifactId: /<artifactId>([^<]+)</.exec(x[1])?.[1],
    scope: /<scope>([^<]+)</.exec(x[1])?.[1] ?? 'compile',
  }));
  return { groupId: tag('groupId'), artifactId: tag('artifactId'), version: tag('version'), packaging: tag('packaging') ?? 'jar', deps, parentVersion: /<parent>[\s\S]*?<version>([^<]+)<\/version>/.exec(content)?.[1] };
}

// Entidades JPA sin @Id: Hibernate se niega a arrancar.
function entityErrors(sources) {
  const errs = [];
  for (const { path, node } of sources) {
    if (!/^\s*@Entity\b/m.test(node.content)) continue;
    if (!/^\s*@(Id|EmbeddedId)\b/m.test(node.content)) {
      const pkg = /^\s*package\s+([\w.]+)\s*;/m.exec(node.content)?.[1];
      const cls = /class\s+(\w+)/.exec(node.content)?.[1] ?? path.split('/').pop().replace('.java', '');
      errs.push(`${pkg ? pkg + '.' : ''}${cls}`);
    }
  }
  return errs;
}
const hibernateError = (entity) =>
  `org.hibernate.AnnotationException: Entity '${entity}' has no identifier (every '@Entity' class must declare or inherit at least one '@Id' or '@EmbeddedId' property)`;

function mvn(sh, ctx, argv, { ok, fail }) {
  const args = argv.slice(1);
  if (args.includes('-v') || args.includes('--version')) {
    return ok(`${MAVEN_VERSION}\nMaven home: /usr/share/maven\nJava version: ${JAVA.version}, vendor: Eclipse Adoptium, runtime: /usr/lib/jvm/temurin-21-jdk\nDefault locale: es_ES, platform encoding: UTF-8\nOS name: "linux", version: "${sh.system.kernel.split('-')[0]}", arch: "amd64", family: "unix"\n`);
  }
  if (args.includes('-h') || args.includes('--help')) return ok(DEV_MANUAL.mvn + '\n');
  const root = ctx.cwd;
  const pomNode = getNode(ctx.fs, join(root, 'pom.xml'));
  const goals = args.filter((a) => !a.startsWith('-'));
  const skipTests = args.some((a) => /^-D(skipTests|maven\.test\.skip)(=true)?$/.test(a));
  const quiet = args.includes('-q');
  if (!goals.length) return fail('[ERROR] No goals have been specified for this build. You must specify a valid lifecycle phase or a goal, for example: compile, test, package, install, spring-boot:run.\n', 1);
  if (!pomNode) return fail(`[ERROR] The goal you specified requires a project to execute but there is no POM in this directory (${root}). Please verify you invoked Maven from the correct directory.\n`, 1);
  const pom = parsePom(pomNode.content);
  if (!pom.artifactId || !pom.version) return fail('[ERROR] Some problems were encountered while processing the POMs:\n[FATAL] Non-parseable POM pom.xml: falta artifactId o version del proyecto.\n', 1);

  const st = devState(sh);
  const out = [];
  const info = (s = '') => !quiet && out.push(`[INFO] ${s}`.trimEnd());
  info('Scanning for projects...');
  info();
  info(`${'-'.repeat(20)}< ${pom.groupId}:${pom.artifactId} >${'-'.repeat(20)}`);
  info(`Building ${pom.artifactId} ${pom.version}`);
  info('  from pom.xml');
  info(`${'-'.repeat(30)}[ ${pom.packaging} ]${'-'.repeat(30)}`);
  const failure = (lines) => {
    if (!quiet) out.push('[INFO] ' + '-'.repeat(72), '[INFO] BUILD FAILURE', '[INFO] ' + '-'.repeat(72));
    out.push(...lines.map((l) => `[ERROR] ${l}`));
    return fail('', 1, out.join('\n') + '\n');
  };

  const main = walkFiles(ctx.fs, join(root, 'src/main/java')).filter((f) => f.path.endsWith('.java'));
  const tests = walkFiles(ctx.fs, join(root, 'src/test/java')).filter((f) => f.path.endsWith('.java'));
  const target = join(root, 'target');
  const jarName = `${pom.artifactId}-${pom.version}.jar`;
  const owner = ctx.user;

  for (const goal of goals) {
    if (goal === 'clean') {
      info();
      info(`--- clean:3.4.0:clean (default-clean) @ ${pom.artifactId} ---`);
      if (getNode(ctx.fs, target)) {
        info(`Deleting ${target}`);
        delete getNode(ctx.fs, root).children.target;
      }
      continue;
    }
    if (goal === 'dependency:tree') {
      info();
      info(`--- dependency:3.7.0:tree (default-cli) @ ${pom.artifactId} ---`);
      info(`${pom.groupId}:${pom.artifactId}:${pom.packaging}:${pom.version}`);
      const ver = (d) => (d.groupId === 'com.h2database' ? '2.2.224' : pom.parentVersion ?? '3.3.5');
      pom.deps.forEach((d, i) => info(`${i === pom.deps.length - 1 ? '\\-' : '+-'} ${d.groupId}:${d.artifactId}:jar:${ver(d)}:${d.scope}`));
      continue;
    }
    const isRun = goal === 'spring-boot:run';
    const phase = isRun ? 'compile' : goal;
    const upto = PHASES.indexOf(phase);
    if (upto < 0) return failure([`Unknown lifecycle phase "${goal}". You must specify a valid lifecycle phase or a goal in the format <plugin-prefix>:<goal> or <plugin-group-id>:<plugin-artifact-id>[:<plugin-version>]:<goal>. Available lifecycle phases are: ${PHASES.join(', ')}, deploy.`]);
    if (upto >= 1) {
      info();
      info(`--- resources:3.3.1:resources (default-resources) @ ${pom.artifactId} ---`);
      info('Copying 1 resource from src/main/resources to target/classes');
      info();
      info(`--- compiler:3.13.0:compile (default-compile) @ ${pom.artifactId} ---`);
      info(`Compiling ${main.length} source files with javac [debug parameters release 21] to target/classes`);
      for (const f of main) put(ctx.fs, join(target, 'classes/' + rel(join(root, 'src/main/java'), f.path).replace(/\.java$/, '.class')), 'bytecode (simulado)', owner);
    }
    const bad = entityErrors(main);
    if (upto >= 2) {
      info();
      info(`--- surefire:3.2.5:test (default-test) @ ${pom.artifactId} ---`);
      if (skipTests) info('Tests are skipped.');
      else {
        info(`Compiling ${tests.length} source files with javac [debug parameters release 21] to target/test-classes`);
        info('-------------------------------------------------------');
        info(' T E S T S');
        info('-------------------------------------------------------');
        const total = 3;
        for (const t of tests) {
          const cls = rel(join(root, 'src/test/java'), t.path).replace(/\.java$/, '').replaceAll('/', '.');
          info(`Running ${cls}`);
          if (bad.length) out.push(`[ERROR] Tests run: ${total}, Failures: 0, Errors: ${total}, Skipped: 0, Time elapsed: 2.31 s <<< FAILURE! -- in ${cls}`);
          else info(`Tests run: ${total}, Failures: 0, Errors: 0, Skipped: 0, Time elapsed: 1.84 s -- in ${cls}`);
        }
        if (bad.length) {
          return failure([
            `Errors: `,
            `  AlumnoRepositoryTest » IllegalState Failed to load ApplicationContext`,
            `Caused by: jakarta.persistence.PersistenceException: [PersistenceUnit: default] Unable to build Hibernate SessionFactory`,
            `Caused by: ${hibernateError(bad[0])}`,
            `Tests run: ${total}, Failures: 0, Errors: ${total}, Skipped: 0`,
            `Failed to execute goal org.apache.maven.plugins:maven-surefire-plugin:3.2.5:test (default-test) on project ${pom.artifactId}: There are test failures.`,
          ]);
        }
        info();
        info('Results:');
        info();
        info(`Tests run: ${total}, Failures: 0, Errors: 0, Skipped: 0`);
        st.testsPassed = true;
      }
    }
    if (upto >= 3) {
      info();
      info(`--- jar:3.4.2:jar (default-jar) @ ${pom.artifactId} ---`);
      info(`Building jar: ${join(target, jarName)}`);
      info(`--- spring-boot:${pom.parentVersion ?? '3.3.5'}:repackage (repackage) @ ${pom.artifactId} ---`);
      info('Replacing main artifact with repackaged archive, adding nested dependencies in BOOT-INF/.');
      put(ctx.fs, join(target, jarName), `TaiPlay-jar:spring:${pom.artifactId}:${pom.version}:${bad.length ? 'sin-id:' + bad[0] : 'ok'}`, owner);
      st.builds.push({ tool: 'maven', artifact: jarName });
    }
    if (upto >= 5) {
      const repo = `${ctx.home}/.m2/repository/${pom.groupId.replaceAll('.', '/')}/${pom.artifactId}/${pom.version}`;
      info();
      info(`--- install:3.1.2:install (default-install) @ ${pom.artifactId} ---`);
      info(`Installing ${join(target, jarName)} to ${repo}/${jarName}`);
      put(ctx.fs, `${repo}/${jarName}`, getNode(ctx.fs, join(target, jarName)).content, owner);
    }
    if (isRun) {
      info();
      info(`--- spring-boot:${pom.parentVersion ?? '3.3.5'}:run (default-cli) @ ${pom.artifactId} ---`);
      const started = springStart(sh, ctx, `${pom.artifactId} ${pom.version}`, bad, `mvn spring-boot:run (${pom.artifactId})`);
      out.push(started.text);
      if (started.error) return failure([`Failed to execute goal org.springframework.boot:spring-boot-maven-plugin:${pom.parentVersion ?? '3.3.5'}:run (default-cli) on project ${pom.artifactId}: Process terminated with exit code: 1`]);
      return ok(out.join('\n') + '\n');
    }
  }
  if (!quiet) out.push('[INFO] ' + '-'.repeat(72), '[INFO] BUILD SUCCESS', '[INFO] ' + '-'.repeat(72), '[INFO] Total time:  4.218 s');
  return ok(out.join('\n') + (out.length ? '\n' : ''));
}

function springStart(sh, ctx, what, bad, cmd) {
  const lines = [
    '',
    '  .   ____          _            __ _ _',
    ' /\\\\ / ___\'_ __ _ _(_)_ __  __ _ \\ \\ \\ \\',
    "( ( )\\___ | '_ | '_| | '_ \\/ _` | \\ \\ \\ \\",
    " \\\\/  ___)| |_)| | | | | || (_| |  ) ) ) )",
    "  '  |____| .__|_| |_|_| |_\\__, | / / / /",
    ' =========|_|==============|___/=/_/_/_/',
    '',
    ' :: Spring Boot ::                (v3.3.5)',
    '',
    `INFO  es.taiplay.becas.BecasApplication  : Starting BecasApplication (${what}) using Java ${JAVA.version}`,
    'INFO  o.s.b.w.embedded.tomcat.TomcatWebServer  : Tomcat initialized with port 8080 (http)',
    'INFO  o.hibernate.jpa.internal.util.LogHelper  : HHH000204: Processing PersistenceUnitInfo [name: default]',
  ];
  if (bad.length) {
    lines.push(`ERROR o.s.boot.SpringApplication  : Application run failed`, hibernateError(bad[0]));
    return { error: true, text: lines.join('\n') };
  }
  const r = startApp(sh, ctx, { kind: 'spring', port: 8080, cmd: `java ${cmd.startsWith('java') ? cmd.slice(5) : '-cp target/classes es.taiplay.becas.BecasApplication'}` });
  if (r.error) {
    lines.push('ERROR o.s.b.d.LoggingFailureAnalysisReporter  :', '', '***************************', 'APPLICATION FAILED TO START', '***************************', '', `Description:`, '', `Web server failed to start. ${r.error}.`);
    return { error: true, text: lines.join('\n') };
  }
  lines.push(
    "INFO  o.s.b.w.embedded.tomcat.TomcatWebServer  : Tomcat started on port 8080 (http) with context path '/'",
    'INFO  es.taiplay.becas.BecasApplication  : Started BecasApplication in 2.874 seconds (process running for 3.2)',
    '',
    '(La aplicación queda en marcha en segundo plano, escuchando en el puerto 8080. Para pararla: ps aux y kill PID).',
  );
  return { text: lines.join('\n') };
}

function java(sh, ctx, argv, { ok, fail, readFile }) {
  const args = argv.slice(1);
  if (args[0] === '-version' || args[0] === '--version') {
    return ok(`openjdk version "${JAVA.version}" ${JAVA.date} LTS\nOpenJDK Runtime Environment Temurin-${JAVA.version}+11 (build ${JAVA.version}+11-LTS)\nOpenJDK 64-Bit Server VM Temurin-${JAVA.version}+11 (build ${JAVA.version}+11-LTS, mixed mode, sharing)\n`);
  }
  if (args[0] !== '-jar' || !args[1]) return fail('Uso: java -jar fichero.jar   (o java -version)\n', 1);
  const r = readFile(ctx, args[1], 'java');
  if (r.error) return fail(`Error: Unable to access jarfile ${args[1]}\n`, 1);
  const m = /^TaiPlay-jar:spring:([^:]+):([^:]+):(.*)$/.exec(r.content);
  if (!m) return fail(`Error: Invalid or corrupt jarfile ${args[1]}\n`, 1);
  const bad = m[3].startsWith('sin-id:') ? [m[3].slice(7)] : [];
  const started = springStart(sh, ctx, `${m[1]}-${m[2]}.jar`, bad, `java -jar ${args[1]}`);
  return started.error ? fail('', 1, started.text + '\n') : ok(started.text + '\n');
}

// ── .NET ────────────────────────────────────────────────────────────────
function findCsproj(ctx) {
  const d = getNode(ctx.fs, ctx.cwd);
  const name = d?.type === 'dir' ? Object.keys(d.children).find((n) => n.endsWith('.csproj')) : null;
  return name ? { name, path: join(ctx.cwd, name), node: d.children[name], project: name.replace(/\.csproj$/, '') } : null;
}
const packagesOf = (csproj) => [...csproj.matchAll(/<PackageReference\s+Include="([^"]+)"\s+Version="([^"]+)"\s*\/>/g)].map((m) => ({ id: m[1], version: m[2] }));
const hasPkg = (csproj, id) => packagesOf(csproj).some((p) => p.id.toLowerCase() === id.toLowerCase());

function addPackage(sh, ctx, id, version, { ok, fail }) {
  const proj = findCsproj(ctx);
  if (!proj) return fail(`error: No se encuentra ningún fichero de proyecto (.csproj) en ${ctx.cwd}. Entra en la carpeta del proyecto.\n`, 1);
  const known = NUGET[id.toLowerCase()];
  if (!known) return fail(`error: NU1101: Unable to find package ${id}. No packages exist with this id in source(s): nuget.org\nerror: Package '${id}' is incompatible with 'all' frameworks in project '${proj.path}'.\n`, 1);
  const [canon, latest] = known;
  const v = version ?? latest;
  let xml = proj.node.content;
  if (hasPkg(xml, canon)) xml = xml.replace(new RegExp(`<PackageReference\\s+Include="${canon.replace(/\./g, '\\.')}"\\s+Version="[^"]+"\\s*/>`, 'i'), `<PackageReference Include="${canon}" Version="${v}" />`);
  else if (/<PackageReference/.test(xml)) xml = xml.replace(/(<PackageReference[^>]*\/>)(?![\s\S]*<PackageReference)/, `$1\n    <PackageReference Include="${canon}" Version="${v}" />`);
  else xml = xml.replace('</Project>', `  <ItemGroup>\n    <PackageReference Include="${canon}" Version="${v}" />\n  </ItemGroup>\n\n</Project>`);
  proj.node.content = xml;
  devState(sh).packages.push(canon);
  return ok(
    [
      '  Determining projects to restore...',
      `info : Adding PackageReference for package '${canon}' into project '${proj.path}'.`,
      `info :   GET https://api.nuget.org/v3/registration5-gz-semver2/${canon.toLowerCase()}/index.json`,
      `info :   OK https://api.nuget.org/v3/registration5-gz-semver2/${canon.toLowerCase()}/index.json 211ms`,
      `info : Restoring packages for ${proj.path}...`,
      `info : Package '${canon}' is compatible with all the specified frameworks in project '${proj.path}'.`,
      `info : PackageReference for package '${canon}' version '${v}' added to file '${proj.path}'.`,
      `info : Writing assets file to disk. Path: ${join(ctx.cwd, 'obj/project.assets.json')}`,
      `log  : Restored ${proj.path} (in 1,24 sec).`,
    ].join('\n') + '\n',
  );
}

// Errores de compilación según lo que usa Program.cs y los paquetes que hay.
function compileErrors(ctx, proj) {
  const errs = [];
  const csproj = proj.node.content;
  for (const { path, node } of walkFiles(ctx.fs, ctx.cwd).filter((f) => f.path.endsWith('.cs') && !/\/(bin|obj)\//.test(f.path))) {
    node.content.split('\n').forEach((line, i) => {
      const col = (s) => line.indexOf(s) + 1;
      if (/^\s*using\s+Microsoft\.EntityFrameworkCore\s*;/.test(line) && !packagesOf(csproj).some((p) => p.id.toLowerCase().startsWith('microsoft.entityframeworkcore')))
        errs.push(`${path}(${i + 1},${col('EntityFrameworkCore')}): error CS0234: The type or namespace name 'EntityFrameworkCore' does not exist in the namespace 'Microsoft' (are you missing an assembly reference?)`);
      if (/\.UseInMemoryDatabase\(/.test(line) && !hasPkg(csproj, 'Microsoft.EntityFrameworkCore.InMemory') && packagesOf(csproj).some((p) => p.id.toLowerCase().startsWith('microsoft.entityframeworkcore')))
        errs.push(`${path}(${i + 1},${col('UseInMemoryDatabase')}): error CS1061: 'DbContextOptionsBuilder' does not contain a definition for 'UseInMemoryDatabase' and no accessible extension method 'UseInMemoryDatabase' accepting a first argument of type 'DbContextOptionsBuilder' could be found (are you missing a using directive or an assembly reference?)`);
    });
  }
  return errs;
}

function build(sh, ctx, proj, config, out) {
  const tfm = /<TargetFramework>([^<]+)<\/TargetFramework>/.exec(proj.node.content)?.[1] ?? 'net10.0';
  const errs = compileErrors(ctx, proj);
  out.push('Restore complete (0,4s)');
  if (errs.length) {
    out.push(`  ${proj.project} ${tfm} failed with ${errs.length} error(s) (1,6s)`, ...errs.map((e) => `    ${e}`), '', `Build failed with ${errs.length} error(s) in 2,3s`);
    return { ok: false, tfm };
  }
  const outDir = `bin/${config}/${tfm}`;
  put(ctx.fs, join(ctx.cwd, `${outDir}/${proj.project}.dll`), 'ensamblado .NET (IL simulado)', ctx.user);
  put(ctx.fs, join(ctx.cwd, 'obj/project.assets.json'), '{ "version": 3 }', ctx.user);
  out.push(`  ${proj.project} ${tfm} succeeded (1,8s) → ${outDir}/${proj.project}.dll`, '', `Build succeeded in ${seconds(2.6)}s`);
  devState(sh).builds.push({ tool: 'dotnet', config, artifact: `${outDir}/${proj.project}.dll` });
  return { ok: true, tfm };
}

function dotnetNew(sh, ctx, args, { ok, fail }) {
  const tpl = args[0];
  const ni = args.findIndex((a) => a === '-n' || a === '--name' || a === '-o' || a === '--output');
  const name = ni >= 0 ? args[ni + 1] : ctx.cwd.split('/').pop();
  if (!tpl || tpl === 'list') return ok('Template Name   Short Name   Language   Tags\n--------------  -----------  ---------  ---------------\nASP.NET Core Web API  webapi  [C#],F#  Web/WebAPI\nConsole App     console      [C#],F#,VB  Common/Console\nClass Library   classlib     [C#],F#,VB  Common/Library\nxUnit Test Project  xunit    [C#],F#,VB  Test/xUnit\nBlazor Web App  blazor       [C#]       Web/Blazor\n.NET MAUI App   maui         [C#]       MAUI/Android/iOS/macOS/Windows\n');
  if (!['webapi', 'console', 'classlib', 'xunit'].includes(tpl)) return fail(`No templates or subcommands found matching: '${tpl}'.\nPara ver las plantillas: dotnet new list\n`, 103);
  const root = ni >= 0 ? join(ctx.cwd, name) : ctx.cwd;
  if (getNode(ctx.fs, join(root, `${name}.csproj`))) return fail(`Creating this template will make changes to existing files: ${name}.csproj\nRerun the command and pass --force to accept and create.\n`, 73);
  const sdk = tpl === 'webapi' ? 'Microsoft.NET.Sdk.Web' : 'Microsoft.NET.Sdk';
  const exe = tpl === 'classlib' ? '' : '    <OutputType>Exe</OutputType>\n';
  put(ctx.fs, join(root, `${name}.csproj`), `<Project Sdk="${sdk}">\n\n  <PropertyGroup>\n${tpl === 'webapi' ? '' : exe}    <TargetFramework>net10.0</TargetFramework>\n    <ImplicitUsings>enable</ImplicitUsings>\n    <Nullable>enable</Nullable>\n  </PropertyGroup>\n\n</Project>\n`, ctx.user);
  const program = {
    webapi: 'var builder = WebApplication.CreateBuilder(args);\nbuilder.Services.AddOpenApi();\n\nvar app = builder.Build();\napp.MapOpenApi();\n\napp.MapGet("/hola", () => "¡Hola desde ASP.NET Core!");\n\napp.Run();\n',
    console: '// See https://aka.ms/new-console-template for more information\nConsole.WriteLine("Hello, World!");\n',
    classlib: `namespace ${name};\n\npublic class Class1\n{\n}\n`,
    xunit: `namespace ${name};\n\npublic class UnitTest1\n{\n    [Fact]\n    public void Test1()\n    {\n    }\n}\n`,
  }[tpl];
  put(ctx.fs, join(root, tpl === 'classlib' ? 'Class1.cs' : tpl === 'xunit' ? 'UnitTest1.cs' : 'Program.cs'), program, ctx.user);
  if (tpl === 'webapi') put(ctx.fs, join(root, 'Properties/launchSettings.json'), '{\n  "profiles": {\n    "http": {\n      "commandName": "Project",\n      "applicationUrl": "http://localhost:5180"\n    }\n  }\n}\n', ctx.user);
  return ok(`The template "${{ webapi: 'ASP.NET Core Web API', console: 'Console App', classlib: 'Class Library', xunit: 'xUnit Test Project' }[tpl]}" was created successfully.\n\nProcessing post-creation actions...\nRestoring ${join(root, `${name}.csproj`)}:\nRestore succeeded.\n`);
}

function dotnet(sh, ctx, argv, h) {
  const { ok, fail } = h;
  const args = argv.slice(1);
  const [a0, a1, a2] = args;
  if (a0 === '--version') return ok(`${DOTNET_SDK}\n`);
  if (a0 === '--list-sdks') return ok(`8.0.404 [/usr/lib/dotnet/sdk]\n${DOTNET_SDK} [/usr/lib/dotnet/sdk]\n`);
  if (a0 === '--info') return ok(`.NET SDK:\n Version:           ${DOTNET_SDK}\n Commit:            b2a7ec5d2e\n\nEntorno de ejecución:\n OS Name:     rhel\n OS Version:  8.8\n RID:         linux-x64\n Base Path:   /usr/lib/dotnet/sdk/${DOTNET_SDK}/\n\nHost:\n  Version:      10.0.0\n  Architecture: x64\n\n.NET SDKs installed:\n  8.0.404 [/usr/lib/dotnet/sdk]\n  ${DOTNET_SDK} [/usr/lib/dotnet/sdk]\n\n.NET runtimes installed:\n  Microsoft.AspNetCore.App 10.0.0 [/usr/lib/dotnet/shared/Microsoft.AspNetCore.App]\n  Microsoft.NETCore.App 10.0.0 [/usr/lib/dotnet/shared/Microsoft.NETCore.App]\n`);
  if (!a0 || a0 === '-h' || a0 === '--help') return ok(DEV_MANUAL.dotnet + '\n');
  if (a0 === 'new') return dotnetNew(sh, ctx, args.slice(1), h);

  const versionOf = (rest) => {
    const i = rest.findIndex((x) => x === '--version' || x === '-v');
    return i >= 0 ? rest[i + 1] : undefined;
  };
  // «dotnet add package X» (clásica) y «dotnet package add X» (.NET 10).
  if ((a0 === 'add' && a1 === 'package') || (a0 === 'package' && a1 === 'add')) {
    if (!a2) return fail('Required argument missing for command: \'add\'. Indica el paquete: dotnet add package Nombre\n', 1);
    return addPackage(sh, ctx, a2, versionOf(args.slice(3)), h);
  }
  if ((a0 === 'remove' && a1 === 'package') || (a0 === 'package' && a1 === 'remove')) {
    const proj = findCsproj(ctx);
    if (!proj) return fail('error: No se encuentra ningún fichero de proyecto (.csproj).\n', 1);
    const before = proj.node.content;
    proj.node.content = before.replace(new RegExp(`\\s*<PackageReference\\s+Include="${(a2 ?? '').replace(/\./g, '\\.')}"[^>]*/>`, 'i'), '');
    if (before === proj.node.content) return fail(`error: There are no package references in project '${proj.path}' for package '${a2}'.\n`, 1);
    return ok(`info : Removing PackageReference for package '${a2}' from project '${proj.path}'.\n`);
  }
  if ((a0 === 'list' && a1 === 'package') || (a0 === 'package' && a1 === 'list')) {
    const proj = findCsproj(ctx);
    if (!proj) return fail('error: No se encuentra ningún fichero de proyecto (.csproj).\n', 1);
    const pk = packagesOf(proj.node.content).sort((x, y) => x.id.localeCompare(y.id));
    const tfm = /<TargetFramework>([^<]+)<\/TargetFramework>/.exec(proj.node.content)?.[1] ?? 'net10.0';
    if (!pk.length) return ok(`Project '${proj.project}' has no package references.\n`);
    const w = Math.max(...pk.map((p) => p.id.length)) + 3;
    return ok([`Project '${proj.project}' has the following package references`, `   [${tfm}]: `, `   Top-level Package${' '.repeat(Math.max(1, w - 17))}Requested   Resolved`, ...pk.map((p) => `   > ${p.id.padEnd(w - 2)}${p.version.padEnd(12)}${p.version}`), ''].join('\n') + '\n');
  }

  const proj = findCsproj(ctx);
  if (['restore', 'build', 'run', 'publish', 'test'].includes(a0) && !proj)
    return fail(`MSBUILD : error MSB1003: Specify a project or solution file. The current working directory does not contain a project or solution file.\n`, 1);
  const cfgIdx = args.findIndex((x) => x === '-c' || x === '--configuration');
  const config = cfgIdx >= 0 ? args[cfgIdx + 1] : a0 === 'publish' ? 'Release' : 'Debug';
  if (a0 === 'restore') return ok(`Restore complete (0,5s)\n\nBuild succeeded in ${seconds(0.9)}s\n`);
  if (a0 === 'test') return fail(`El proyecto ${proj.project} no es un proyecto de pruebas. Las pruebas irían en otro proyecto (dotnet new xunit) que referencie a este.\n`, 1);
  if (a0 === 'build') {
    const out = [];
    const r = build(sh, ctx, proj, config, out);
    return r.ok ? ok(out.join('\n') + '\n') : fail('', 1, out.join('\n') + '\n');
  }
  if (a0 === 'publish') {
    const out = [];
    const r = build(sh, ctx, proj, config, out);
    if (!r.ok) return fail('', 1, out.join('\n') + '\n');
    const pub = `bin/${config}/${r.tfm}/publish`;
    put(ctx.fs, join(ctx.cwd, `${pub}/${proj.project}.dll`), 'ensamblado .NET (IL simulado)', ctx.user);
    put(ctx.fs, join(ctx.cwd, `${pub}/appsettings.json`), getNode(ctx.fs, join(ctx.cwd, 'appsettings.json'))?.content ?? '{}\n', ctx.user);
    out.splice(out.length - 2, 2, `  ${proj.project} ${r.tfm} succeeded (2,1s) → ${pub}/`, '', `Build succeeded in ${seconds(3.1)}s`);
    devState(sh).published.push(pub);
    return ok(out.join('\n') + '\n');
  }
  if (a0 === 'run') {
    const out = ['Using launch settings from Properties/launchSettings.json...', 'Building...'];
    const r = build(sh, ctx, proj, config, []);
    if (!r.ok) {
      const errs = compileErrors(ctx, proj);
      return fail('', 1, [...out, ...errs, '', 'The build failed. Fix the build errors and run again.'].join('\n') + '\n');
    }
    const settings = getNode(ctx.fs, join(ctx.cwd, 'Properties/launchSettings.json'))?.content ?? '';
    const port = Number(/"applicationUrl":\s*"http:\/\/localhost:(\d+)/.exec(settings)?.[1] ?? 5000);
    const s = startApp(sh, ctx, { kind: 'dotnet', port, cmd: `dotnet ${proj.project}.dll` });
    if (s.error) return fail([...out, `fail: Microsoft.Extensions.Hosting.Internal.Host[11]`, `      Hosting failed to start`, `      System.IO.IOException: Failed to bind to address http://127.0.0.1:${port}: address already in use.`].join('\n') + '\n', 1);
    return ok(
      [
        ...out,
        'info: Microsoft.Hosting.Lifetime[14]',
        `      Now listening on: http://localhost:${port}`,
        'info: Microsoft.Hosting.Lifetime[0]',
        '      Application started. Press Ctrl+C to shut down.',
        'info: Microsoft.Hosting.Lifetime[0]',
        '      Hosting environment: Development',
        'info: Microsoft.Hosting.Lifetime[0]',
        `      Content root path: ${ctx.cwd}`,
        '',
        `(La API queda en marcha en segundo plano, escuchando en el puerto ${port}. Para pararla: ps aux y kill PID).`,
      ].join('\n') + '\n',
    );
  }
  return fail(`No se reconoce la orden «dotnet ${args.join(' ')}». Escribe «man dotnet» para ver lo que admite el simulador.\n`, 1);
}

// ── sed (solo sustituciones) ────────────────────────────────────────────
function sed(_sh, ctx, argv, stdin, { ok, fail, readFile, writeFile }) {
  const args = argv.slice(1);
  const inPlace = args.some((a) => a === '-i' || a.startsWith('-i'));
  const rest = args.filter((a) => !/^-[ie]/.test(a) && a !== '-E' && a !== '-r');
  const script = rest.shift();
  const m = script && /^s(.)((?:\\.|(?!\1).)*)\1((?:\\.|(?!\1).)*)\1([gI]*)$/.exec(script);
  if (!m) return fail(`sed: -e expresión #1, carácter ${script?.length ?? 0}: este simulador solo admite sustituciones: 's/buscar/sustituir/' (con g al final para todas las apariciones)\n`, 1);
  const [, d, pat, rep, fl] = m;
  let re;
  try {
    re = new RegExp(pat.replaceAll(`\\${d}`, d).replace(/\\([(){}+?|])/g, '$1'), fl.includes('g') ? 'g' : '');
  } catch {
    return fail(`sed: -e expresión #1: expresión regular no válida: ${pat}\n`, 1);
  }
  // Sustitución de sed → la de JavaScript: & es todo lo encontrado, \1 el
  // primer grupo, \n un salto de línea, \x el carácter x tal cual; y los $
  // literales se duplican para que JavaScript no los interprete.
  let replacement = '';
  for (let i = 0; i < rep.length; i++) {
    const c = rep[i];
    if (c === '\\' && i + 1 < rep.length) {
      const n = rep[++i];
      replacement += /\d/.test(n) ? `$${n}` : n === 'n' ? '\n' : n === '$' ? '$$' : n;
    } else replacement += c === '&' ? '$&' : c === '$' ? '$$' : c;
  }
  const apply = (text) => text.split('\n').map((l) => l.replace(re, replacement)).join('\n');
  if (!rest.length) return ok(apply(stdin ?? ''));
  let out = '';
  for (const f of rest) {
    const r = readFile(ctx, f, 'sed');
    if (r.error) return fail(r.error.replace(/^sed: /, 'sed: no se puede leer ') + '\n', 2);
    const res = apply(r.content);
    if (inPlace) {
      const err = writeFile(ctx, f, res);
      if (err) return fail(`sed: ${err}\n`, 4);
    } else out += res;
  }
  return ok(out);
}

export function makeDevCommands(h) {
  return {
    mvn: (sh, ctx, argv) => mvn(sh, ctx, argv, h),
    java: (sh, ctx, argv) => java(sh, ctx, argv, h),
    dotnet: (sh, ctx, argv) => dotnet(sh, ctx, argv, h),
    sed: (sh, ctx, argv, stdin) => sed(sh, ctx, argv, stdin, h),
  };
}
