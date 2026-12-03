# TaiPlay

Una plataforma para preparar la oposición de **Técnico Auxiliar de Informática (TAI)**
de la Administración del Estado partiendo de cero. Aprendes cada tema con explicaciones
sencillas y ejercicios guiados, practicas con las preguntas reales de los últimos
exámenes y ensayas los supuestos prácticos en condiciones de examen.

Todo corre en tu navegador. Se entra con un código de acceso, y con ese mismo código el
progreso se guarda en Google Drive y te sigue al móvil o al ordenador.

## Qué tiene

- **Cómo es el examen**: lo que hay que saber de la oposición antes de estudiar, según las
  bases de la convocatoria de 2026: plazas y requisitos, las dos partes del ejercicio, cómo
  se puntúa (por qué el supuesto vale tanto como el cuestionario), las notas de corte de
  las convocatorias anteriores, una calculadora de nota y cuándo conviene dejar en blanco.
- **Ruta recomendada**: el orden de estudio para quien parte de cero, en ocho etapas
  (cimientos, núcleo técnico, bloque I en paralelo, elegir supuesto, el resto del programa
  y entrenar como en el examen). Cada paso se marca solo con el progreso, y la portada
  lleva siempre al siguiente. Hasta llevar algo de progreso, la portada solo muestra ese
  botón y la sesión del día.
- **Aprende**: rutas ordenadas de menos a más.
  - *Empieza desde cero*: hardware, binario y hexadecimal, sistemas operativos, redes y
    subnetting, y lógica de programación. Lectura más un test corto, y dos prácticas con
    ejercicios generados al azar: cambios de base y operaciones con bits, y unidades
    (KB frente a KiB, Mbps frente a MB/s) con la capacidad y los fallos que aguanta cada RAID.
  - *Linux y la terminal*: una terminal simulada en el navegador con sistema de
    ficheros, permisos, `sudo`, tuberías, redirecciones, `systemctl`, `ss`, `ip route`,
    `tar`… y la administración del supuesto: procesos (`ps`, `top`, `kill`) y
    `journalctl`, diagnóstico de red (`ping`, `traceroute`, `curl`) con
    `firewall-cmd --add-port`, disco lleno (`df`, `du`, `truncate`) y `fsck -y`, LVM
    (`pvs`/`vgs`/`lvs`, `lvextend`, `xfs_growfs`), paquetes (`dnf`, y `apt` en los
    contenedores Debian/Ubuntu) y `crontab`, con una práctica al azar para leer y
    escribir líneas de crontab. Las lecciones validan lo que has hecho de
    verdad en la máquina, no lo que has escrito.
  - *Windows y PowerShell*: un PowerShell simulado con cmdlets y parámetros de verdad
    (abreviables, y con el error real si escribes `-Recursive`), alias y `Get-Help`:
    `Copy-Item -Recurse`, `netsh advfirewall` y `New-NetFirewallRule` con elevación,
    `Install-WindowsFeature` y la promoción a controlador de dominio, `repadmin` y
    `dcdiag` para arreglar la replicación, y `sfc /scannow` con `DISM`. En el puesto de
    usuario, la caché DNS (`ipconfig /displaydns` y `/flushdns`, `Clear-DnsClientCache`)
    y la política de contraseñas con `net accounts`. Más la teoría de Active Directory
    (OU, GPO, PSO, FSMO).
  - *Docker y contenedores*: un Docker simulado con el ciclo de vida completo (`pull`,
    `run -d -p --name`, `ps -a`, `logs`, `exec -it`, `stop`/`kill`, `rm`, `rmi`, IDs
    abreviados…), `docker build` con un Dockerfile de verdad (cada `RUN` se ejecuta
    dentro de la imagen), `docker history` y `docker compose` (`up -d`, `ps`, `logs`,
    `exec`, `down`) sobre un `compose.yaml`, más la teoría de imágenes, hipervisores y
    Kubernetes.
  - *Bases de datos y SQL*: SQL de verdad en el navegador (SQLite compilado a
    WebAssembly) sobre las tablas de los supuestos del examen: consultas, filtros,
    INSERT/UPDATE/DELETE, CREATE TABLE con claves, JOIN, GROUP BY/HAVING,
    subconsultas, transacciones y disparadores. Y normalización con ejercicios al
    azar: cierres de atributos, claves candidatas y la forma normal (de ninguna a
    FNBC) de relaciones generadas al momento o de tablas como las de los supuestos.
  - *Redes y comunicaciones*: ejercicios de subnetting generados al azar (máscaras,
    hosts, red y broadcast, misma red, dividir en subredes, máscara para N subredes o N
    hosts) con la solución explicada, y un switch Cisco IOS simulado: modos de la CLI,
    abreviaturas, `?` y Tab, VLAN, `switchport access vlan`, troncales 802.1Q, SVI con
    `ip helper-address`, port-security con MAC sticky y `copy running-config startup-config`.
    Además, una práctica al azar de puertos bien conocidos y de abreviar y expandir
    direcciones IPv6, y otra de PoE, generaciones de Wi-Fi, categorías de cable y
    transceptores. La monitorización en la terminal: `nmap` (con `-sV` y `-sn`), `nc -v`,
    `tcpdump` capturando a fichero y releyendo con filtros, SNMP con `snmpget`, `snmpwalk`
    y `snmpbulkwalk` en v2c y v3 (MIB, OID, GetBulk) y `nagios -v` para validar la
    configuración antes de reiniciar. Y para emparejar: topologías, métodos de acceso y
    dispositivos de una LAN; conmutación, multiplexación, VPLS, LPWAN, H.245 y SIP tras
    NAT; y monitorización, MDM (BYOD, enrolamiento, Jamf) e ITSM.
  - *Seguridad*: dimensiones del ENS y tipos de ataque; permisos (ejercicios de octal,
    rwx y umask, y bastionado con `find -perm`, `chmod` y `chown`); hashes con
    `sha256sum -c`; el cortafuegos de RHEL con `firewall-cmd`, `nc -vz` y `sysctl`; y un
    juego para emparejar las herramientas del CCN-CERT (LUCIA, EMMA, CLAUDIA…).
  - *Programación*: ejercicios de «¿qué imprime?» en JavaScript que, tras responder, se
    ejecutan de verdad en el navegador (en un Web Worker aislado, con el bucle infinito
    del examen cortado a tiempo) y se pueden modificar; y lectura de código Java y C#
    para señalar la línea del error y decir si es de compilación o de ejecución. Cada
    lección acaba con retos de programar: en JavaScript escribes una función y se
    corrige con pruebas automáticas; en Java y C#, completas el código que falta.
    Al final, el diseño orientado a objetos para emparejar: los diagramas de UML, sus
    relaciones y su notación, los patrones GoF y los principios SOLID, GRASP,
    acoplamiento y cohesión.
  - *Desarrollo web*: escribes HTML y CSS y la vista previa se actualiza al momento:
    la estructura de una página HTML5 y sus etiquetas semánticas, tablas y
    formularios (`required`, `maxlength`, `label`), Flexbox, el modelo de caja y
    media queries. Retos de selectores CSS que marcan en la página lo que pide cada
    uno y lo que marca el tuyo, y ejercicios al azar de especificidad y cascada. Y
    XML: arreglar un documento mal formado, escribir su DTD hasta que sea válido,
    XSD y consultas XPath con el resultado al instante.
  - *Servicios web, HTTP y TLS*: con `curl` contra servicios simulados. Una API REST
    de becas (GET, POST, PUT, PATCH y DELETE con JSON, token JWT, y sus 201, 204,
    401, 403, 404, 405, 415 y 429), cabeceras (ETag y 304, cookies HttpOnly y
    SameSite, CORS y OpenAPI), un servicio SOAP con su WSDL, WS-Security y SOAP
    Fault, HTTPS con el handshake de TLS 1.3, certificados con `openssl s_client` y
    `x509` (y uno caducado), y el DNS con `dig`. Más ejercicios al azar de códigos de
    estado y métodos, y la teoría de arquitecturas, SOA e Internet.
  - *Jakarta EE y .NET*: las dos plataformas comparadas (JVM y CLR, bytecode e IL, JIT,
    ensamblados, las especificaciones de Jakarta EE) y sus piezas homólogas para
    emparejar. Una API de Spring Boot con Maven simulado: pruebas que fallan por una
    entidad JPA sin `@Id`, la versión en el `pom.xml`, el `.jar` y `curl` contra la API.
    Una API de ASP.NET Core con la CLI `dotnet`: paquetes NuGet (`dotnet add package` y
    el `dotnet package add` de .NET 10), los errores de C# de Entity Framework Core sin
    su paquete ni su proveedor, `build`, `run` y `publish`. Y código de JPA, Spring,
    JDBC, LINQ y ASP.NET Core como el de los supuestos, con retos de completar.
  - *IA y análisis de datos*: qué es la IA y cómo aprende una máquina, los tipos de
    aprendizaje, las herramientas que caen (TensorFlow, Keras, Machine Learning Services
    de SQL Server), la IA generativa y su uso responsable, la inteligencia de negocio y
    OLAP con SQL de verdad sobre un almacén en estrella (roll-up, drill-down, slice,
    dice y pivot).
  - *Git y control de versiones*: un Git simulado en la terminal, con los mensajes de
    Git en castellano: `init`, `add`, `commit`, `status`, `diff`, `restore` y
    `.gitignore`; ramas con `switch` y `merge` (avance rápido y commit de fusión) y
    `log --graph`; conflictos con sus marcadores de verdad; `rebase` y `cherry-pick`;
    `stash`, `reset`, `revert` y `reflog`; un remoto con `clone`, `fetch`, `pull` y
    `push` (con el rechazo cuando otro ha publicado antes) y una mirada a `.git` con
    `git cat-file` para ver objetos, referencias, índice y reflog.
  - *Legislación*: una lección por tema para quien nunca ha estudiado Derecho, contrastadas
    con el texto consolidado del BOE: el mapa de la Constitución y la jerarquía normativa; el
    Rey, las Cortes, el Gobierno y el Tribunal Constitucional, con cómo se hace una ley; el
    empleo público y la transparencia; igualdad, discapacidad y dependencia (ya con la Ley
    4/2026); cómo funciona por dentro una firma electrónica, eIDAS y el DNI; protección de
    datos y el Reglamento de IA por niveles de riesgo; el procedimiento de la Ley 39/2015
    (interesados, fases, silencio, registros, plazos, notificaciones y recursos); y un trámite
    por internet de principio a fin (sede, Cl@ve, registro, PID, DEHú). Después, repaso espaciado (cajas de Leitner) de 96 tarjetas con los plazos,
    mayorías, normas y artículos del Bloque I, y tests por bloque de temas que mezclan
    preguntas reales, las de las fichas y otras generadas a partir de las tarjetas.
- **Temario**: los 34 temas del programa oficial (4 bloques), cada uno con una ficha de
  repaso propia (lo esencial y lo que más cae), un test corto, las lecciones relacionadas
  y sus preguntas reales. Se ve cuánto ha pesado cada tema en los exámenes. Las del
  bloque I enlazan además las normas que citan en el BOE, con la parte que hay que leer.
- **Banco de preguntas**: las 675 preguntas de los exámenes de 2019, 2022, 2024 y 2025
  (modelo A) y del llamamiento extraordinario de 2025,
  con la respuesta de la **plantilla oficial definitiva** del INAP (incluidas las
  anuladas), clasificadas por tema del programa y por materia, con una explicación. Puedes filtrar
  por tema, materia, examen, parte o «falladas», y cada pregunta enlaza con la lección que la explica.
  Las que fallas entran en un **repaso espaciado**: vuelven el mismo día, a los 3 y a los
  7 días, y salen al acertarlas esas tres veces seguidas.
  Además hay **360 preguntas propias, marcadas como no oficiales**: diez de cada uno de los
  34 temas del programa (veinte en B1T07, protección de datos y Reglamento de IA, y en B2T06,
  nuevo en 2026). Se centran en lo que aún no ha caído en los exámenes oficiales. Cada una
  cita su fuente (artículo del BOE, estándar, especificación o RFC) y se revisó contra ella. La lista de cada tema está en
  [src/data/propias/preguntas.js](src/data/propias/preguntas.js). Entran en el
  banco y en los tests por tema, pero nunca en los simulacros, en el Road ni en los
  logros de preguntas.
- **Supuestos prácticos**: los diez supuestos reales, con su enunciado y su modelo de
  datos, en modo estudio (corrección al momento) o en modo examen (cronometrado).
- **Road**: un camino de 20 tramos por todo el temario, bloque a bloque, con un «jefe»
  al final de cada bloque y una recta final con preguntas de todo el programa. Cada tramo
  son 10 preguntas seguidas: si fallas una, pierdes la tirada y vuelves al principio del
  tramo (la siguiente tirada trae otras preguntas). Los tramos superados se pueden repetir.
  Hay dos caminos con su propio avance: el **seguro**, en el que cada tramo pregunta por
  sus temas, y el **alocado**, con los mismos tramos pero con las 10 preguntas de cada
  tirada sacadas de todo el temario.
- **Logros**: 67 logros en siete categorías (incluidos los del Road), niveles por puntos,
  racha de días de estudio y de aciertos seguidos, con aviso al desbloquear cada uno.
- **Editor**: un editor libre de JavaScript con consola, ejemplos y una API de alumnos
  simulada, para practicar lo que quieras. El código se guarda en el navegador.
- **Simulacro**: la primera parte y un supuesto contra el reloj, corregidos con
  penalización por error (configurable) y con la regla de las preguntas de reserva que
  sustituyen a las anuladas. Puede ser un examen pasado o uno **mezclado**: 80 preguntas
  al azar de todos los años con el reparto por bloques de los exámenes reales, más un
  supuesto real completo. Puede priorizar las preguntas que nunca has respondido, y al
  corregir dice cuántas ya habías visto: si son muchas, la nota mide en parte memoria.
  Si recargas o te vas a otra sección a medias, se retoma donde lo dejaste; el reloj
  sigue corriendo, como en el examen. El **dirigido** saca la mitad de la primera parte
  de tus tres temas más flojos, según el desglose por tema de tus últimos simulacros y
  supuestos (o de tus respuestas, si aún no tienes). Al corregir dice si **aprobarías**
  con las puntuaciones mínimas oficiales de cada convocatoria desde 2019, con la
  calificación que saldría con la fórmula de transformación del INAP, y si **tendrías
  plaza**: si llegas a la nota del último que entró según las relaciones oficiales de
  aprobados (52,38 en 2025, provisional; en 2023 y 2024 entraron todos los aprobados).
- **Buscador**: la lupa de la cabecera (o la tecla `/`) busca a la vez en las
  preguntas, las fichas del temario y las lecciones, sin tildes ni mayúsculas. Las
  preguntas se pueden responder ahí mismo.
- **Sesión del día y plan**: en la portada, una sesión que junta las falladas que tocan,
  tarjetas de legislación y preguntas nuevas de tu tema más flojo. Con la fecha del
  examen, cuenta atrás en la cabecera y el ritmo diario para llegar con todo visto.
- **Atajos de teclado**: `1–4` o `A–D` para responder, `←`/`→` para moverse y `M` para
  marcar en los simulacros.
- **Progreso**: la evolución de la nota en los simulacros, los temas con peor
  porcentaje de acierto y cuánto has visto de cada bloque del programa. Desde aquí se
  exporta e importa una copia de seguridad del progreso en JSON.
- **Sin conexión**: es una PWA. Se puede instalar en el móvil o el ordenador y, una vez
  cargada, funciona sin red (service worker en [pwa/sw.js](pwa/sw.js)).
- **Acceso y progreso en varios dispositivos**: cada persona tiene un código
  `TAI-XXXX-XXXX`. Con él entra y su progreso se sincroniza solo: al cambiar algo, al
  volver a la app y al recuperar la conexión. Sin red se sigue estudiando con lo que hay
  en el navegador, y al volver se fusiona lo hecho en cada dispositivo sin perder nada.

## Cómo ejecutarlo

Con Node 22 (la versión del CI y de la imagen de Docker):

```bash
npm install
npm run dev
```

y abre http://localhost:5173.

Con Docker:

```bash
docker compose up --build
```

y abre http://localhost:8080.

## Si quieres tocar el código

Es React 18 con Vite, Tailwind y Zustand, igual que JSPlay. El único servidor es un
Google Apps Script, gratuito:

- [servidor/taiplay.gs](servidor/taiplay.gs): vive en una hoja de cálculo privada de
  Drive, que es la lista de códigos (una fila por persona, con una casilla «Activo» para
  quitar el acceso), y guarda el progreso de cada código en un JSON de una carpeta de Drive.
  Arriba del fichero está cómo ponerlo en marcha; el menú TaiPlay → «Nuevo código…» de la
  hoja da de alta a alguien. Su URL va en [src/data/servidor.js](src/data/servidor.js);
  vacía, la app no pide código y el progreso se queda en el navegador.
- [src/utils/sincronizacion.js](src/utils/sincronizacion.js): cómo se fusiona el progreso
  de dos dispositivos (lecciones y preguntas de los dos, la respuesta más reciente de cada
  pregunta, y «Reiniciar progreso» borra en todos), y
  [src/store/motorSincronizacion.js](src/store/motorSincronizacion.js), cuándo se sincroniza.

- [src/engine/terminal/](src/engine/terminal/): el simulador. `vfs.js` (sistema de
  ficheros en memoria), `parse.js` (comillas, `|`, `>`, `>>`, `&&`), `commands.js`
  (las órdenes de Linux), `security.js` (hashes, chown, firewalld, nc, sysctl),
  `sysadmin.js` (discos y LVM, red, procesos, journalctl, crontab y paquetes),
  `http.js` (los servicios web simulados y su `curl`), `tls.js` (certificados,
  `openssl`, y `dig` y `host` con una zona DNS de ejemplo),
  `docker.js` (incluido `docker build`), `compose.js` con su `yaml.js`, `git.js` (Git, con
  `gitcore.js`: diferencias, fusión de tres vías, revisiones e historia) y `shell.js`,
  que lo une todo. No depende del navegador.
- [src/engine/powershell/](src/engine/powershell/): PowerShell simulado (Windows 11 y
  Windows Server 2019) con cmdlets, alias, `netsh`, `repadmin`, `dcdiag`, `sfc` y
  `DISM`. Misma interfaz que la shell.
- [src/engine/ios/](src/engine/ios/): el switch Cisco IOS simulado (modos, abreviaturas,
  VLAN, SVI, troncales, port-security). Misma interfaz que la shell, sin navegador.
- [src/engine/drills/](src/engine/drills/): los generadores de ejercicios al azar
  (subnetting, permisos, cambios de base y bits, unidades y RAID, IPv6, puertos,
  crontab, especificidad y cascada de CSS, XML bien formado y normalización) con su
  corrección y explicación.
- [src/engine/js/](src/engine/js/): ejecución de JavaScript en un Web Worker, con
  consola capturada, fetch simulado y límites de tiempo y de salida.
- [src/engine/repaso/](src/engine/repaso/): la repetición espaciada (de las tarjetas y
  de las preguntas falladas) y el generador de los tests de legislación. Las tarjetas están en
  [src/data/legislacion/](src/data/legislacion/).
- [src/engine/web/](src/engine/web/): el motor de las prácticas web, sin navegador:
  `markup.js` (HTML tolerante y XML estricto, con los errores de buena formación),
  `css.js` (selectores, especificidad y cascada), `xpath.js` (XPath 1.0) y `dtd.js`
  (validación con un DTD). La vista previa es un iframe aislado, sin scripts.
- [src/engine/sql/](src/engine/sql/): la base de datos de práctica sobre sql.js, con
  las tablas de los supuestos (`seeds.js`) y los errores de SQLite traducidos.
- [src/lessons/](src/lessons/): una ruta por fichero, registrada en
  [src/lessons/index.js](src/lessons/index.js). Los validadores reutilizables
  están en [src/lessons/_helpers.js](src/lessons/_helpers.js).
- [src/components/leccion/](src/components/leccion/): cada tipo de práctica (terminal,
  switch, PowerShell, SQL, web, ejercicios, código), que se descarga al abrir una
  lección de ese tipo.
- [src/data/temario/](src/data/temario/): las fichas de los 34 temas, un fichero por bloque.
- [src/data/exams/](src/data/exams/): un JSON por examen con el enunciado, las
  opciones, la respuesta oficial, el tema y la explicación. Es la fuente de verdad: si
  encuentras una errata, corrígela ahí.
- [src/data/logros.js](src/data/logros.js): los logros y los niveles, calculados a
  partir del progreso guardado.
- [src/utils/scoring.js](src/utils/scoring.js): la corrección (penalización y
  reservas). El simulacro mezclado y el dirigido se montan en
  [src/engine/simulacro.js](src/engine/simulacro.js), las notas de corte están en
  [src/engine/corte.js](src/engine/corte.js) (con el enlace a la nota oficial de cada
  año), el buscador en [src/engine/buscar.js](src/engine/buscar.js) y el Road (tramos, tiradas y
  avance) en [src/engine/road.js](src/engine/road.js).

Pruebas (`npm test`): el motor de la terminal, la corrección, los logros y, sobre todo,
que **cada lección práctica (terminal, PowerShell, IOS, SQL o web) se puede completar** con su
solución de referencia y que ningún objetivo se cumple sin hacer nada. Si añades una lección,
añade su solución a [tests/soluciones.js](tests/soluciones.js). También hay lint (`npm run lint`).

Prueba en Chrome (`npm run e2e`, unos tres minutos): compila, sirve `dist/` y abre un Chrome de
verdad, sin dependencias, desde [scripts/e2e.mjs](scripts/e2e.mjs). En modo noche y día, y en
escritorio y móvil, recorre todas las páginas (fichas, supuestos y lecciones) y completa desde la
interfaz cada lección y el test de cada ficha: las prácticas tecleando esas mismas soluciones, los
tests, emparejar, el código y los retos con lo que trae la lección, y los ejercicios al azar
reproduciéndolos en Node con los números que ha sacado la página. Avisa de errores en la consola,
de lo que se sale a lo ancho y del texto con poco contraste. Para acotar:
`node scripts/e2e.mjs --rutas web,ia --modos dia --pantallas movil` (`--ayuda` explica el resto).

La portada no importa las lecciones ni los exámenes (se descargan al entrar en
cada apartado): pinta los títulos y recuentos de
[src/data/resumen.json](src/data/resumen.json). Las lecciones completas de cada ruta
tampoco viajan con las páginas que solo las enlazan (preguntas, temario, progreso…):
esas usan el catálogo de [src/lessons/catalogo.js](src/lessons/catalogo.js) (id,
título, resumen y tipo), y el contenido se descarga ruta a ruta al abrir una lección.
Los dos ficheros los genera `npm run resumen`, que se ejecuta solo antes de
`npm run dev` y `npm run build`; un test avisa si se quedan desfasados.

## Fuentes

Los enunciados proceden de los cuestionarios oficiales publicados por el INAP, y las
respuestas, de las plantillas definitivas del tribunal. El modelo B de cada año tiene
las mismas preguntas en otro orden, por eso solo se incluye el A. Las explicaciones y las
fichas del temario son de elaboración propia: si algo no te cuadra, la plantilla oficial
y la norma mandan.
