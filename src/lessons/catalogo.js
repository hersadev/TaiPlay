// Generado por scripts/resumen.js (npm run resumen): no lo edites a mano.
// Id, título, resumen y tipo de las lecciones de cada ruta (ver lessons/index.js).
export const CATALOGO = {
  "fundamentos": [
    {
      "id": "f-ordenador",
      "title": "¿Qué hay dentro de un ordenador?",
      "summary": "Hardware y software, CPU, memoria, disco y cómo se comunican.",
      "type": "concept"
    },
    {
      "id": "f-numeracion",
      "title": "Bits, bytes y sistemas de numeración",
      "summary": "Binario, hexadecimal y unidades: la base de todo lo demás.",
      "type": "concept"
    },
    {
      "id": "f-arquitectura",
      "title": "Cómo se diseña un procesador: Von Neumann, Harvard, CISC, RISC y Flynn",
      "summary": "Las arquitecturas que el examen pregunta por su nombre: dónde están los programas y los datos, cuántas instrucciones tiene el procesador y cómo se clasifican las máquinas paralelas.",
      "type": "concept"
    },
    {
      "id": "f-perifericos",
      "title": "Conectores, pantallas e impresión: las cifras que se preguntan",
      "summary": "USB, Thunderbolt, Lightning, HDMI y SATA; resoluciones y paneles de pantalla; el códec AV1 y el protocolo de impresión IPP.",
      "type": "concept"
    },
    {
      "id": "f-bases",
      "title": "Practica: binario, octal, hexadecimal y bits",
      "summary": "Cambios de base y operaciones AND, OR, XOR y desplazamientos, generados al azar.",
      "type": "drill"
    },
    {
      "id": "f-almacenamiento",
      "title": "Practica: KB y KiB, velocidades y RAID",
      "summary": "Unidades de almacenamiento, Mbps frente a MB/s y la capacidad de cada RAID.",
      "type": "drill"
    },
    {
      "id": "f-so",
      "title": "El sistema operativo, archivos y carpetas",
      "summary": "Qué hace un sistema operativo, el kernel, procesos, hilos y rutas.",
      "type": "concept"
    },
    {
      "id": "f-moviles",
      "title": "Sistemas operativos de escritorio y móviles: Windows, macOS, Android e iOS",
      "summary": "Procesos de 32 y 64 bits en Windows, las versiones de macOS, y cómo funcionan por dentro Android (dex, NDK, HAL, capas) e iOS (sandboxing).",
      "type": "concept"
    },
    {
      "id": "f-redes",
      "title": "Redes: IP, máscaras y el modelo OSI",
      "summary": "Cómo se comunican los equipos y cómo calcular subredes (cae siempre).",
      "type": "concept"
    },
    {
      "id": "f-programar",
      "title": "¿Qué es programar?",
      "summary": "Variables, condiciones, bucles y lógica booleana, sin instalar nada.",
      "type": "concept"
    },
    {
      "id": "f-estructuras",
      "title": "Estructuras de datos, algoritmos y formatos de fichero",
      "summary": "Arrays, pilas y colas; árboles (recorridos, 2-3-4, rojo-negro); ordenación, voraces y Dijkstra; y las reglas de JSON, CSV y PDF.",
      "type": "concept"
    }
  ],
  "linux": [
    {
      "id": "lx-terminal",
      "title": "Tu primera terminal",
      "summary": "Qué es la terminal y tus tres primeras órdenes: whoami, pwd y ls.",
      "type": "terminal"
    },
    {
      "id": "lx-navegar",
      "title": "Moverse por las carpetas",
      "summary": "cd, rutas absolutas y relativas, .. y los ficheros ocultos.",
      "type": "terminal"
    },
    {
      "id": "lx-crear",
      "title": "Crear y borrar",
      "summary": "mkdir, touch, rm y rmdir. Y por qué en Linux no hay papelera.",
      "type": "terminal"
    },
    {
      "id": "lx-leer",
      "title": "Leer ficheros y vigilar logs",
      "summary": "cat, head, tail y tail -f (pregunta del examen 2025).",
      "type": "terminal"
    },
    {
      "id": "lx-copiar",
      "title": "Copiar, mover y escribir en ficheros",
      "summary": "cp, mv y las redirecciones > y >>.",
      "type": "terminal"
    },
    {
      "id": "lx-buscar",
      "title": "Buscar: grep, find y tuberías",
      "summary": "Encontrar texto dentro de ficheros y ficheros dentro de carpetas.",
      "type": "terminal"
    },
    {
      "id": "lx-permisos",
      "title": "Permisos, chmod y sudo",
      "summary": "Leer rwxr-xr-x, cambiar permisos y actuar como administrador.",
      "type": "terminal"
    },
    {
      "id": "lx-sistema",
      "title": "Administrar el servidor web01",
      "summary": "Exactamente lo que preguntan los supuestos: uname, hostname, systemctl, ss, ip route y tar, más init, UID y VirtualHost.",
      "type": "terminal"
    },
    {
      "id": "lx-procesos",
      "title": "Procesos, journalctl y kill",
      "summary": "Por qué no arranca un servicio: el diario de systemd, quién ocupa el puerto y cómo terminar un proceso.",
      "type": "terminal"
    },
    {
      "id": "lx-red",
      "title": "Diagnosticar la red y abrir el cortafuegos",
      "summary": "ping, traceroute, ss y firewall-cmd --add-port: de «no llega» a la causa.",
      "type": "terminal"
    },
    {
      "id": "lx-disco",
      "title": "Disco lleno y fsck",
      "summary": "df -h, du -sh, vaciar un log y reparar una partición con fsck -y (examen 2024).",
      "type": "terminal"
    },
    {
      "id": "lx-lvm",
      "title": "Ampliar un volumen LVM en caliente",
      "summary": "pvs, vgs, lvs, lvextend y xfs_growfs: el supuesto de db01 (examen 2025).",
      "type": "terminal"
    },
    {
      "id": "lx-cron",
      "title": "Tareas programadas con cron",
      "summary": "Leer una línea de crontab sin equivocarse (pregunta del examen 2025).",
      "type": "concept"
    },
    {
      "id": "lx-cron-calc",
      "title": "Practica: leer y escribir crontab",
      "summary": "Líneas de crontab generadas al azar, para leerlas y escribirlas sin dudar.",
      "type": "drill"
    },
    {
      "id": "lx-paquetes",
      "title": "Instalar software y programar tareas",
      "summary": "dnf (y su equivalente apt) y crontab: instala rsync y programa la copia nocturna.",
      "type": "terminal"
    }
  ],
  "windows": [
    {
      "id": "win-basico",
      "title": "PowerShell desde cero",
      "summary": "Cmdlets Verbo-Sustantivo, Get-Help, Get-Command, alias y tus primeras carpetas.",
      "type": "powershell"
    },
    {
      "id": "win-copiar",
      "title": "Copiar carpetas con Copy-Item",
      "summary": "-Path, -Destination y -Recurse (no -Recursive): copiar el contenido o la carpeta (examen 2025).",
      "type": "powershell"
    },
    {
      "id": "win-firewall",
      "title": "El Firewall de Windows: netsh y New-NetFirewallRule",
      "summary": "Consola de administrador, netsh advfirewall firewall add rule y su equivalente en PowerShell (examen 2025).",
      "type": "powershell"
    },
    {
      "id": "win-red",
      "title": "El puesto de usuario: caché DNS y política de contraseñas",
      "summary": "ipconfig /displaydns y /flushdns (o Clear-DnsClientCache) y net accounts para ver y cambiar la política de cuentas local.",
      "type": "powershell"
    },
    {
      "id": "win-ad",
      "title": "Active Directory en lo esencial",
      "summary": "Dominio, controlador de dominio, OU, GPO, PSO, FSMO y las consolas que hay que reconocer.",
      "type": "concept"
    },
    {
      "id": "win-dc",
      "title": "Instalar un controlador de dominio",
      "summary": "Install-WindowsFeature AD-Domain-Services -IncludeManagementTools y la promoción con Install-ADDSDomainController (examen 2025).",
      "type": "powershell"
    },
    {
      "id": "win-replicacion",
      "title": "Errores de replicación: repadmin y dcdiag",
      "summary": "repadmin /replsummary, dcdiag y repadmin /syncall para encontrar y arreglar un DC que no replica (examen 2025).",
      "type": "powershell"
    },
    {
      "id": "win-sfc",
      "title": "Reparar Windows: sfc y DISM",
      "summary": "sfc /scannow, por qué a veces no puede reparar y DISM /RestoreHealth (examen 2024).",
      "type": "powershell"
    },
    {
      "id": "win-iis",
      "title": "El servidor web IIS y la red desde la consola",
      "summary": "net start, iisreset y las copias de configuración con appcmd; route print, rutas persistentes con route -p y la caché ARP.",
      "type": "powershell"
    }
  ],
  "docker": [
    {
      "id": "dk-conceptos",
      "title": "¿Qué es un contenedor?",
      "summary": "Imágenes, contenedores, máquinas virtuales e hipervisores.",
      "type": "concept"
    },
    {
      "id": "dk-imagenes",
      "title": "Descargar imágenes",
      "summary": "docker pull y docker images.",
      "type": "terminal"
    },
    {
      "id": "dk-primer",
      "title": "Tu primer contenedor",
      "summary": "docker run, docker ps -a y entrar en un contenedor con -it.",
      "type": "terminal"
    },
    {
      "id": "dk-servicios",
      "title": "Un servidor web en segundo plano",
      "summary": "docker run -d --name -p, docker ps y docker logs.",
      "type": "terminal"
    },
    {
      "id": "dk-parar",
      "title": "Parar, matar y borrar",
      "summary": "stop frente a kill, rm frente a rmi, e IDs abreviados (examen 2025).",
      "type": "terminal"
    },
    {
      "id": "dk-exec",
      "title": "Trabajar dentro de un contenedor",
      "summary": "docker exec para ejecutar órdenes en un contenedor que ya está en marcha.",
      "type": "terminal"
    },
    {
      "id": "dk-build",
      "title": "Tu propia imagen: Dockerfile y docker build",
      "summary": "FROM, RUN, COPY, EXPOSE y CMD; capas, etiquetas y por qué falla un apt-get install.",
      "type": "terminal"
    },
    {
      "id": "dk-compose",
      "title": "Varios servicios con Docker Compose",
      "summary": "compose.yaml, docker compose up -d, ps, logs y down: web más base de datos de una vez.",
      "type": "terminal"
    },
    {
      "id": "dk-k8s",
      "title": "Kubernetes: orquestar contenedores",
      "summary": "Pods, nodos y el plano de control (kube-scheduler, etcd, apiserver).",
      "type": "concept"
    }
  ],
  "redes": [
    {
      "id": "rd-subnet-basico",
      "title": "Subnetting I: máscaras, hosts, red y broadcast",
      "summary": "Ejercicios generados al azar hasta que el cálculo salga solo.",
      "type": "drill"
    },
    {
      "id": "rd-subnet-dividir",
      "title": "Subnetting II: dividir una red",
      "summary": "Partir en N subredes, la máscara mínima para N subredes o N hosts.",
      "type": "drill"
    },
    {
      "id": "rd-protocolos",
      "title": "Capas, protocolos y puertos",
      "summary": "OSI frente a TCP/IP, TCP frente a UDP y los puertos que hay que saberse.",
      "type": "concept"
    },
    {
      "id": "rd-puertos-ipv6",
      "title": "Practica: puertos e IPv6",
      "summary": "Los puertos que caen en el examen y cómo abreviar y expandir direcciones IPv6.",
      "type": "drill"
    },
    {
      "id": "rd-vlan",
      "title": "Switches y VLAN",
      "summary": "Qué es una VLAN, puertos de acceso y troncales, 802.1Q, STP y port-security.",
      "type": "concept"
    },
    {
      "id": "rd-ios-vlan",
      "title": "Cisco IOS I: crear VLAN y asignar puertos",
      "summary": "Modos de la CLI de Cisco, vlan, name, interface y switchport access vlan.",
      "type": "ios"
    },
    {
      "id": "rd-ios-svi",
      "title": "Cisco IOS II: SVI, DHCP relay, troncal y port-security",
      "summary": "El switch de distribución del supuesto de 2025: ip helper-address, 802.1Q, sticky y guardar.",
      "type": "ios"
    },
    {
      "id": "rd-lan-practica",
      "title": "Practica: PoE, Wi-Fi y cableado",
      "summary": "Qué estándar PoE alimenta cada aparato, las generaciones de Wi-Fi y qué cable o transceptor pide cada velocidad.",
      "type": "drill"
    },
    {
      "id": "rd-lan",
      "title": "Redes locales: topologías, acceso al medio y dispositivos",
      "summary": "Estrella, bus y sus terminadores, CSMA/CD y CSMA/CA, hub, switch, router y pasarela, piconet y scatternet. Empareja cada uno con lo que es.",
      "type": "match"
    },
    {
      "id": "rd-comunicaciones",
      "title": "Comunicaciones: conmutación, multiplexación y tecnologías",
      "summary": "Circuitos y paquetes, CDMA y OFDM, MPLS y VPLS, LPWAN, H.323 y H.245, SIP tras NAT, la UIT, el plenum y la fibra plástica.",
      "type": "match"
    },
    {
      "id": "rd-monitor",
      "title": "Ver qué pasa en la red: nmap, nc y tcpdump",
      "summary": "Escanear los puertos de un servidor, comprobar si un puerto concreto está abierto y capturar el tráfico de una interfaz en un fichero.",
      "type": "terminal"
    },
    {
      "id": "rd-snmp",
      "title": "Gestionar la red: SNMP y Nagios",
      "summary": "Preguntar a un switch por SNMP (MIB, OID, GetBulk, v2c y v3) y comprobar la configuración de Nagios antes de reiniciarlo.",
      "type": "terminal"
    },
    {
      "id": "rd-gestion",
      "title": "Gestión de red y de dispositivos: monitorización, MDM e ITSM",
      "summary": "Nagios, Check_MK y Datadog; BYOD, COPE, enrolamiento y Jamf Now; Remedy como ITSM. Empareja cada uno con lo que es.",
      "type": "match"
    },
    {
      "id": "rd-acceso-seguro",
      "title": "Acceso seguro a la red: VPN, wifi, perímetro y enrutamiento",
      "summary": "VPN de nivel de enlace y sus RFC, MACsec, WPA3-Enterprise y WPS, portal cautivo, doble factor, WAF e IPS de tipo NBA; y además CG-NAT y los protocolos de vector de distancia.",
      "type": "concept"
    }
  ],
  "bbdd": [
    {
      "id": "bd-modelo",
      "title": "¿Qué es una base de datos relacional?",
      "summary": "Tablas, filas y columnas, claves primarias y foráneas, y del modelo E/R a tablas.",
      "type": "concept"
    },
    {
      "id": "bd-er-metrica",
      "title": "El modelo E/R extendido y los diagramas de flujo de datos de Métrica v3",
      "summary": "Entidad, atributo, dominio, cardinalidad; generalización, especialización, agregación y asociación; los símbolos del diagrama; los DFD y la desnormalización.",
      "type": "concept"
    },
    {
      "id": "bd-normalizacion",
      "title": "Practica: dependencias, claves y formas normales",
      "summary": "Cierres de atributos, claves candidatas y la forma normal de relaciones al azar, con la explicación.",
      "type": "drill"
    },
    {
      "id": "bd-no-relacionales",
      "title": "Más allá del modelo relacional: NoSQL, grafos y bases de datos de objetos",
      "summary": "Las doce reglas de Codd, los cuatro tipos de NoSQL (con Neo4j y Cypher) y las bases de datos orientadas a objetos: OID, colecciones, OQL y su manifiesto.",
      "type": "concept"
    },
    {
      "id": "sql-select",
      "title": "Tu primera consulta: SELECT",
      "summary": "Leer datos de una tabla, elegir columnas y buscar valores vacíos (NULL).",
      "type": "sql"
    },
    {
      "id": "sql-filtros",
      "title": "Filtrar y ordenar: WHERE, LIKE, IN y ORDER BY",
      "summary": "Condiciones, comodines y orden de los resultados.",
      "type": "sql"
    },
    {
      "id": "sql-modificar",
      "title": "Modificar datos: INSERT, UPDATE y DELETE",
      "summary": "Añadir, cambiar y borrar filas, y por qué no hay que olvidar el WHERE.",
      "type": "sql"
    },
    {
      "id": "sql-crear",
      "title": "Crear tablas y restricciones",
      "summary": "CREATE TABLE, claves primarias y foráneas, y UNIQUE (supuestos 2024 y 2025).",
      "type": "sql"
    },
    {
      "id": "sql-join",
      "title": "Combinar tablas: JOIN",
      "summary": "INNER JOIN y LEFT JOIN, la consulta que cayó en el supuesto de 2025.",
      "type": "sql"
    },
    {
      "id": "sql-agrupar",
      "title": "Contar y agrupar: COUNT, GROUP BY y HAVING",
      "summary": "Funciones de agregado y grupos (supuesto 2025).",
      "type": "sql"
    },
    {
      "id": "sql-subconsultas",
      "title": "Subconsultas",
      "summary": "Consultas dentro de consultas: la pregunta de reserva de 2024, resuelta paso a paso.",
      "type": "sql"
    },
    {
      "id": "sql-transacciones",
      "title": "Transacciones y disparadores",
      "summary": "BEGIN, ROLLBACK y COMMIT para deshacer errores, y triggers que se ejecutan solos.",
      "type": "sql"
    },
    {
      "id": "sql-fabricantes",
      "title": "El SQL de cada fabricante: Oracle, SQL Server y MySQL",
      "summary": "Familias de órdenes (DDL, DML, DCL, TCL), DROP frente a DELETE, PL/SQL y T-SQL, procedimientos de SQL Server, INSTR de Oracle, DBCC CHECKIDENT y AUTO_INCREMENT.",
      "type": "concept"
    }
  ],
  "programacion": [
    {
      "id": "pg-js-tipos",
      "title": "JavaScript I: tipos y operadores",
      "summary": "typeof, == frente a ===, el + con textos, % y el operador ternario.",
      "type": "code"
    },
    {
      "id": "pg-js-control",
      "title": "JavaScript II: condiciones y bucles",
      "summary": "Lógica booleana, for, while, switch, i++ frente a ++i y bucles infinitos.",
      "type": "code"
    },
    {
      "id": "pg-js-funciones",
      "title": "JavaScript III: funciones, arrays y objetos",
      "summary": "Ámbito, closures, map/filter/reduce, referencias y desestructuración.",
      "type": "code"
    },
    {
      "id": "pg-js-async",
      "title": "JavaScript IV: asincronía, fetch y errores",
      "summary": "El orden real de ejecución, fetch con then, async/await y try/catch.",
      "type": "code"
    },
    {
      "id": "pg-java",
      "title": "Java: leer código y encontrar el error",
      "summary": "Primitivos frente a objetos, equals, excepciones, división entera y herencia.",
      "type": "code"
    },
    {
      "id": "pg-csharp",
      "title": "C# y .NET: leer código y encontrar el error",
      "summary": "Tipos anulables, async Task, cadenas, LINQ y excepciones.",
      "type": "code"
    },
    {
      "id": "pg-uml-diagramas",
      "title": "UML: los diagramas",
      "summary": "Los catorce diagramas de UML 2.5 en dos familias: estructura y comportamiento. Empareja cada uno con lo que cuenta.",
      "type": "match"
    },
    {
      "id": "pg-uml-relaciones",
      "title": "UML: relaciones, visibilidad y multiplicidad",
      "summary": "Asociación, agregación, composición, generalización, realización y dependencia; y los símbolos + - # ~.",
      "type": "match"
    },
    {
      "id": "pg-patrones",
      "title": "Patrones de diseño GoF",
      "summary": "Los patrones de creación, estructura y comportamiento del «Gang of Four» que caen en el examen.",
      "type": "match"
    },
    {
      "id": "pg-principios",
      "title": "Principios de diseño: SOLID, GRASP, acoplamiento y cohesión",
      "summary": "Los cinco principios SOLID, GRASP y los tipos de acoplamiento y cohesión del diseño modular.",
      "type": "match"
    },
    {
      "id": "pg-lenguajes",
      "title": "Lenguajes para cada capa: sobrecarga, Python, Go y librerías de Java",
      "summary": "Funciones sobrecargadas, qué lenguajes son de backend, cómo se escriben los bloques y las colecciones en Python, sus frameworks y las librerías de Apache para Java.",
      "type": "concept"
    },
    {
      "id": "pg-pruebas",
      "title": "Pruebas, calidad del código e integración continua",
      "summary": "Los tipos de pruebas de Métrica v3; herramientas de pruebas (NUnit, Jest, Selenium, JMeter…), de calidad (SonarQube, PMD, Prettier) y de seguridad (SAST, DAST, SCA); Jenkins, Spring Boot y el README.",
      "type": "concept"
    },
    {
      "id": "pg-gestion",
      "title": "Organizar el trabajo: Scrum, la matriz RACI e ITIL",
      "summary": "Los roles y los eventos de Scrum (con la retrospectiva), qué significa cada letra de RACI y qué es ITIL.",
      "type": "concept"
    }
  ],
  "jakarta": [
    {
      "id": "jk-plataformas",
      "title": "Dos plataformas: Java/Jakarta EE y .NET",
      "summary": "JVM y CLR, bytecode e IL, el JIT, los ensamblados y las especificaciones de Jakarta EE, contados en paralelo.",
      "type": "concept"
    },
    {
      "id": "jk-equivalencias",
      "title": "Cada pieza de Java y su homóloga en .NET",
      "summary": "JPA y Entity Framework Core, JVM y CLR, pom.xml y .csproj, Maven y NuGet, JUnit y xUnit… Empareja cada una.",
      "type": "match"
    },
    {
      "id": "jk-maven",
      "title": "Maven y Spring Boot: probar, versionar, empaquetar y arrancar",
      "summary": "Una API de becas con Spring Boot y JPA: arregla la entidad que rompe las pruebas, sube la versión en el pom.xml, genera el .jar y pruébala con curl.",
      "type": "terminal"
    },
    {
      "id": "jk-dotnet",
      "title": ".NET con la CLI: paquetes NuGet, compilar, ejecutar y publicar",
      "summary": "Una API de ASP.NET Core con Entity Framework Core: añade los paquetes que faltan, compílala, arráncala, pruébala con curl y publícala.",
      "type": "terminal"
    },
    {
      "id": "jk-java-codigo",
      "title": "Jakarta EE y Spring en código",
      "summary": "Controladores REST, entidades y relaciones de JPA, JPQL, streams, JDBC con PreparedStatement, JNDI y el ciclo de vida de una aplicación web.",
      "type": "code"
    },
    {
      "id": "jk-dotnet-codigo",
      "title": "ASP.NET Core y Entity Framework Core en código",
      "summary": "Consultas LINQ con EF Core, inyección de dependencias, ILogger, using, records, anulables y Razor.",
      "type": "code"
    }
  ],
  "web": [
    {
      "id": "web-estructura",
      "title": "La estructura de una página HTML5",
      "summary": "DOCTYPE, <head> y <body>, y las etiquetas semánticas: header, nav, main y footer.",
      "type": "web"
    },
    {
      "id": "web-formularios",
      "title": "Tablas y formularios",
      "summary": "Tablas con cabecera, y formularios con label, campos obligatorios, maxlength, select y botón.",
      "type": "web"
    },
    {
      "id": "web-semantica",
      "title": "Las etiquetas semánticas de HTML5",
      "summary": "Empareja cada etiqueta con lo que significa.",
      "type": "match"
    },
    {
      "id": "web-selectores",
      "title": "Selectores CSS",
      "summary": "Tipo, clase, id, atributo, combinadores (espacio, >, +, ~) y pseudoclases: marca justo lo que se pide.",
      "type": "web"
    },
    {
      "id": "web-especificidad",
      "title": "Practica: especificidad y cascada",
      "summary": "Calcula la especificidad a-b-c de selectores al azar y decide qué regla gana.",
      "type": "drill"
    },
    {
      "id": "web-css",
      "title": "CSS: caja, Flexbox y diseño adaptable",
      "summary": "Colores, el modelo de caja, display: flex, :required y una media query.",
      "type": "web"
    },
    {
      "id": "web-xml",
      "title": "XML bien formado",
      "summary": "Un solo elemento raíz, etiquetas bien cerradas, mayúsculas, comillas y entidades: arregla un XML roto.",
      "type": "web"
    },
    {
      "id": "web-xml-errores",
      "title": "Practica: ¿está bien formado?",
      "summary": "Documentos XML al azar con un error (o ninguno): encuentra qué regla incumplen.",
      "type": "drill"
    },
    {
      "id": "web-dtd",
      "title": "XML válido: el DTD",
      "summary": "Declara elementos y atributos (#PCDATA, ?, *, +, ID, #REQUIRED, enumeraciones) para validar un documento.",
      "type": "web"
    },
    {
      "id": "web-xsd",
      "title": "XML Schema (XSD), XSLT y la familia de XML",
      "summary": "Cómo valida un XSD, en qué se diferencia del DTD y para qué sirven XPath, XSLT, DOM y SAX.",
      "type": "concept"
    },
    {
      "id": "web-xpath",
      "title": "Consultas XPath",
      "summary": "Rutas, //, @atributos, predicados [ ], funciones (count, sum, last, not, contains) y ejes.",
      "type": "web"
    },
    {
      "id": "web-frontend",
      "title": "El frontal web: navegadores, frameworks, Angular y expresiones regulares",
      "summary": "Qué ejecuta el navegador y con qué motor, frameworks y preprocesadores, renderizado en el servidor, Angular (enlaces y pipes), PHP, vídeo en HTML5 y cómo leer una expresión regular.",
      "type": "concept"
    },
    {
      "id": "web-seguridad",
      "title": "Ataques a aplicaciones web y cómo se evitan",
      "summary": "Inyección SQL, XSS y CSRF; validar y escapar los datos; y las cabeceras de seguridad, como X-Content-Type-Options: nosniff.",
      "type": "concept"
    },
    {
      "id": "web-accesibilidad",
      "title": "Accesibilidad web: la norma, las pautas y los atributos ARIA",
      "summary": "El RD 1112/2018 y la Directiva 2016/2102; WCAG y sus cuatro principios; ATAG y UAAG; aria-expanded y aria-live; validadores y Material Design.",
      "type": "concept"
    }
  ],
  "servicios": [
    {
      "id": "sw-arquitectura",
      "title": "Cliente/servidor, capas y servicios",
      "summary": "De la arquitectura cliente/servidor a las capas, SOA y los microservicios, y qué es un servicio web.",
      "type": "concept"
    },
    {
      "id": "sw-http",
      "title": "HTTP con curl: peticiones y respuestas",
      "summary": "Cómo es una petición y una respuesta HTTP, los códigos de estado, las cabeceras y las redirecciones.",
      "type": "terminal"
    },
    {
      "id": "sw-rest",
      "title": "Una API REST: métodos, JSON, tokens y permisos",
      "summary": "Crear, leer, modificar y borrar con POST, GET, PUT, PATCH y DELETE; JSON, Bearer, 401, 403, 201, 204 y 405.",
      "type": "terminal"
    },
    {
      "id": "sw-codigos",
      "title": "Practica: códigos de estado y métodos",
      "summary": "Situaciones al azar: qué código devuelve el servidor y qué métodos son seguros e idempotentes.",
      "type": "drill"
    },
    {
      "id": "sw-cabeceras",
      "title": "Cabeceras: caché, cookies, CORS y límites",
      "summary": "ETag y 304, Set-Cookie con HttpOnly, Secure y SameSite, la petición previa de CORS, el 429 y la documentación OpenAPI.",
      "type": "terminal"
    },
    {
      "id": "sw-soap",
      "title": "SOAP y WSDL",
      "summary": "El contrato WSDL, el sobre SOAP 1.2, WS-Security y qué es un SOAP Fault; y cómo se generan los clientes.",
      "type": "terminal"
    },
    {
      "id": "sw-tls",
      "title": "HTTPS y TLS: handshake, certificados y versiones",
      "summary": "Qué pasa al conectar por HTTPS, cómo leer un certificado con openssl, qué hace un certificado caducado y por qué TLS 1.2 como mínimo.",
      "type": "terminal"
    },
    {
      "id": "sw-dns",
      "title": "DNS: registros y consultas con dig",
      "summary": "A, AAAA, CNAME, MX, NS, SOA y TXT (SPF y DMARC), consultados con dig y host.",
      "type": "terminal"
    },
    {
      "id": "sw-internet",
      "title": "Internet: organismos, servicios y protocolos",
      "summary": "IETF, W3C, ICANN e IANA; los RFC; FTP y sus modos; proxies y cachés; y la evolución de HTTP.",
      "type": "concept"
    },
    {
      "id": "sv-correo",
      "title": "El correo electrónico y la composición de microservicios",
      "summary": "Qué protocolo actúa en cada tramo de un correo (SMTP, POP3, IMAP), el saludo HELO de Postfix y la coreografía y la orquestación de microservicios.",
      "type": "concept"
    },
    {
      "id": "sv-cpd-almacenamiento",
      "title": "El CPD, el almacenamiento y las copias de seguridad",
      "summary": "Niveles Tier y zonas de TIA-942; DAS, NAS y SAN; thin provisioning; VDI; copias completas, incrementales y diferenciales, la regla 3-2-1, snapshots y VTL; RMAN y V$VERSION en Oracle.",
      "type": "concept"
    }
  ],
  "ia": [
    {
      "id": "ia-que-es",
      "title": "Qué es la IA y cómo aprende una máquina",
      "summary": "IA débil y general, simbólica y conexionista, aprendizaje automático y redes neuronales, contado desde cero.",
      "type": "concept"
    },
    {
      "id": "ia-aprendizaje",
      "title": "Tipos de aprendizaje: ¿qué problema es este?",
      "summary": "Supervisado (clasificación y regresión), no supervisado (clustering, asociación, PCA), por refuerzo… Empareja cada caso con su técnica.",
      "type": "match"
    },
    {
      "id": "ia-herramientas",
      "title": "Herramientas de IA: Python y SQL Server",
      "summary": "TensorFlow, Keras, PyTorch, scikit-learn, pandas… y Machine Learning Services de SQL Server. Empareja cada una con para qué sirve.",
      "type": "match"
    },
    {
      "id": "ia-generativa",
      "title": "IA generativa y uso responsable",
      "summary": "LLM, tokens, prompts y RAG; alucinaciones, sesgos y deepfakes; y qué hacer (y qué no) con la IA en el puesto de trabajo.",
      "type": "concept"
    },
    {
      "id": "ia-bi",
      "title": "Inteligencia de negocio: almacenes, ETL y cuadros de mando",
      "summary": "Data warehouse y data mart, ETL, KPI y Balanced Scorecard, OLTP y OLAP, estrella y copo de nieve, MOLAP y ROLAP.",
      "type": "match"
    },
    {
      "id": "ia-olap",
      "title": "OLAP con SQL: roll-up, drill-down, slice, dice y pivot",
      "summary": "Un almacén de datos en estrella de las becas: explóralo con las cinco operaciones OLAP escritas en SQL.",
      "type": "sql"
    }
  ],
  "git": [
    {
      "id": "git-primeros-pasos",
      "title": "Tu primer repositorio: init, add y commit",
      "summary": "Qué es el control de versiones, las tres zonas de Git y tu primer commit.",
      "type": "terminal"
    },
    {
      "id": "git-cambios",
      "title": "Ver y deshacer cambios: diff, restore y .gitignore",
      "summary": "Qué ha cambiado línea a línea, cómo descartar un cambio y cómo hacer que Git ignore ficheros.",
      "type": "terminal"
    },
    {
      "id": "git-ramas",
      "title": "Ramas: branch, switch y merge",
      "summary": "Trabajar en paralelo sin romper main, y juntar el trabajo con merge (avance rápido y commit de fusión).",
      "type": "terminal"
    },
    {
      "id": "git-conflictos",
      "title": "Resolver un conflicto de fusión",
      "summary": "Qué pasa cuando dos ramas cambian la misma línea, cómo leer los marcadores y cómo terminar la fusión.",
      "type": "terminal"
    },
    {
      "id": "git-rebase",
      "title": "Rebase y cherry-pick",
      "summary": "Reescribir una rama encima de otra para tener una historia lineal, y traer un único commit de otra rama.",
      "type": "terminal"
    },
    {
      "id": "git-deshacer",
      "title": "Deshacer: stash, reset, revert y reflog",
      "summary": "Guardar trabajo a medias, deshacer commits locales, revertir los ya publicados y recuperar lo que creías perdido.",
      "type": "terminal"
    },
    {
      "id": "git-remoto",
      "title": "Trabajo en equipo: clone, fetch, pull y push",
      "summary": "Repositorios remotos, ramas de seguimiento, por qué te rechazan un push y qué es una pull request.",
      "type": "terminal"
    },
    {
      "id": "git-interior",
      "title": "Por dentro de .git: objetos, referencias, índice y reflog",
      "summary": "El modelo de datos de Git (pregunta del examen de 2025) y su lugar entre las herramientas de control de versiones.",
      "type": "terminal"
    }
  ],
  "seguridad": [
    {
      "id": "sg-conceptos",
      "title": "Dimensiones de la seguridad y tipos de ataque",
      "summary": "Las cinco dimensiones del ENS, los ataques con nombre propio y las defensas que caen.",
      "type": "concept"
    },
    {
      "id": "sg-permisos-calc",
      "title": "Permisos de Linux: octal, rwx y umask",
      "summary": "Ejercicios al azar para traducir permisos de memoria.",
      "type": "drill"
    },
    {
      "id": "sg-bastionado",
      "title": "Bastionar ficheros: find -perm, chmod y chown",
      "summary": "Encuentra lo que cualquiera puede modificar, protege secretos y ajusta propietarios.",
      "type": "terminal"
    },
    {
      "id": "sg-hashes",
      "title": "Comprobar descargas con hashes",
      "summary": "sha256sum, sha256sum -c y por qué un hash garantiza la integridad.",
      "type": "terminal"
    },
    {
      "id": "sg-firewall",
      "title": "El cortafuegos de RHEL: firewall-cmd",
      "summary": "Zonas y servicios, --permanent y --reload, nc -vz y rp_filter contra el spoofing.",
      "type": "terminal"
    },
    {
      "id": "sg-ccn",
      "title": "Las herramientas del CCN-CERT",
      "summary": "LUCIA, EMMA, CLAUDIA, PILAR, INES… Empareja cada nombre con su función.",
      "type": "match"
    },
    {
      "id": "sg-selinux",
      "title": "SELinux, reglas enriquecidas y auditoría en RHEL",
      "summary": "Un nginx que no arranca por SELinux (getenforce, sealert, restorecon), firewall-cmd con --zone y --add-rich-rule, y auditd para vigilar ficheros.",
      "type": "terminal"
    },
    {
      "id": "sg-cripto",
      "title": "Criptografía y firma: algoritmos, formatos y fortaleza mínima",
      "summary": "Cifrado simétrico y asimétrico (RSA, ECDSA, ElGamal, GOST), cómo se calcula una firma digital, los formatos XAdES, CAdES y PAdES, la fortaleza de 112 bits del CCN, BitLocker y las metodologías de riesgos.",
      "type": "concept"
    }
  ],
  "legislacion": [
    {
      "id": "lg-constitucion",
      "title": "La Constitución desde cero: el mapa, las normas y los derechos",
      "summary": "Cómo está organizada, cómo leer «art. 53.2», qué norma manda más y cómo se protegen los derechos.",
      "type": "concept"
    },
    {
      "id": "lg-instituciones",
      "title": "Quién es quién: el Rey, las Cortes, el Gobierno y el Tribunal Constitucional",
      "summary": "Los poderes del Estado, cómo se hace una ley y cómo se controla al Gobierno.",
      "type": "concept"
    },
    {
      "id": "lg-empleo",
      "title": "Trabajar para la Administración: el Estatuto del Empleado Público y la transparencia",
      "summary": "Clases de personal, cuerpos y grupos, cómo se entra, la carrera, la disciplina y el derecho a saber.",
      "type": "concept"
    },
    {
      "id": "lg-igualdad",
      "title": "Igualdad, discapacidad y dependencia: de la ley a la vida real",
      "summary": "Discriminación directa e indirecta, violencia de género, igualdad de trato, discapacidad y grados de dependencia.",
      "type": "concept"
    },
    {
      "id": "lg-firma",
      "title": "Identidad y firma electrónica desde cero: certificados, eIDAS y el DNI",
      "summary": "Cómo funciona una firma electrónica por dentro, sus niveles, los formatos y qué lleva el DNI.",
      "type": "concept"
    },
    {
      "id": "lg-datos",
      "title": "Protección de datos y el Reglamento de IA desde cero",
      "summary": "Qué es un dato personal, quién responde, los principios y derechos, los derechos digitales y la IA por niveles de riesgo.",
      "type": "concept"
    },
    {
      "id": "lg-procedimiento",
      "title": "El procedimiento administrativo y la Ley 39/2015",
      "summary": "Qué es un procedimiento, quién es interesado, plazos, silencio, registros, notificaciones y recursos.",
      "type": "concept"
    },
    {
      "id": "lg-esquemas",
      "title": "Los dos esquemas: seguridad (ENS) e interoperabilidad (ENI)",
      "summary": "Categorías y dimensiones del ENS, sus roles y sus tres marcos de medidas; las normas técnicas del ENI y el intercambio de datos con SCSP.",
      "type": "concept"
    },
    {
      "id": "lg-sedes",
      "title": "Un trámite por internet de principio a fin: sedes, Cl@ve y servicios comunes",
      "summary": "Qué pasa por detrás desde que entras en una sede electrónica hasta que recibes la notificación.",
      "type": "concept"
    },
    {
      "id": "lg-repaso",
      "title": "Repaso espaciado: plazos, mayorías y artículos",
      "summary": "Tarjetas que vuelven justo cuando estás a punto de olvidarlas.",
      "type": "flashcards"
    },
    {
      "id": "lg-test-constitucion",
      "title": "Test: Constitución, Cortes y Gobierno",
      "summary": "Temas 1 a 3: derechos, Corona, Cortes, Tribunal Constitucional y Gobierno.",
      "type": "test"
    },
    {
      "id": "lg-test-empleo",
      "title": "Test: empleo público, transparencia e igualdad",
      "summary": "Temas 4 y 5: TREBEP, Ley 19/2013, Agenda 2030, igualdad, LGTBI y discapacidad.",
      "type": "test"
    },
    {
      "id": "lg-test-digital",
      "title": "Test: firma electrónica y protección de datos",
      "summary": "Temas 6 y 7: eIDAS, certificados, DNIe, RGPD, LOPDGDD y Reglamento de IA.",
      "type": "test"
    },
    {
      "id": "lg-test-electronica",
      "title": "Test: procedimiento y administración electrónica",
      "summary": "Temas 8 y 9: Ley 39/2015, ENS, ENI, sedes, Cl@ve y servicios comunes.",
      "type": "test"
    }
  ]
};
