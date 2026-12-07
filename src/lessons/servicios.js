// Ruta «Servicios web, HTTP y TLS» (B3T06 y B4T08). Prácticas de terminal
// contra servicios simulados (engine/terminal/http.js y tls.js): una API
// REST de becas, un servicio SOAP, un servidor con el certificado caducado
// y una zona DNS. Los objetivos miran las peticiones que llegan de verdad
// al servidor (sh.http.requests), no lo que se escribe.

import { requestsOf } from '../engine/terminal/http.js';
import { pemOf } from '../engine/terminal/tls.js';
import { drillGoal } from './_drillHelpers.js';
import { svCpd, svCorreo } from './_bloque4.js';

const H = '/home/alumno';
const API = 'https://api.becas.example';

const hit = (pred) => (sh) => requestsOf(sh).some((r) => {
  try {
    return pred(r);
  } catch {
    return false;
  }
});
const header = (r, name) => r.respHeaders?.find(([k]) => k === name)?.[1] ?? null;
const ranCmdOut = (name, re) => (sh) => sh.log.some((e) => e.cmds.some((a) => a[0] === name) && re.test(e.out + e.err));

const PETICION = `<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope"
               xmlns:not="http://notifica.example/ws"
               xmlns:wsse="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-wssecurity-secext-1.0.xsd">
  <soap:Header>
    <wsse:Security>
      <wsse:UsernameToken>
        <wsse:Username>becas</wsse:Username>
        <wsse:Password>Notifica2026</wsse:Password>
      </wsse:UsernameToken>
    </wsse:Security>
  </soap:Header>
  <soap:Body>
    <not:consultarEstado>
      <not:identificador>NOT-2026-0042</not:identificador>
    </not:consultarEstado>
  </soap:Body>
</soap:Envelope>
`;
const SIN_SEGURIDAD = PETICION.replace(/ {2}<soap:Header>[\s\S]*?<\/soap:Header>\n/, '');

export const servicios = [
  {
    id: 'sw-arquitectura',
    type: 'concept',
    title: 'Cliente/servidor, capas y servicios',
    summary: 'De la arquitectura cliente/servidor a las capas, SOA y los microservicios, y qué es un servicio web.',
    exam: ['tai2024A-P46', 'tai2024A-S1-19', 'tai2024A-S1-12', 'tai2022-S1-16'],
    body: `Antes de ver protocolos concretos conviene tener el mapa: cómo se reparten el trabajo las piezas de una aplicación en red. El examen pregunta por los modelos clásicos (cliente/servidor, capas, SOA) y por cómo se comunican los servicios.

## Cliente/servidor
En la arquitectura **cliente/servidor**, un **cliente** (el navegador, una app del móvil) **pide** algo y un **servidor** lo **atiende**. Se comunican por la red siguiendo un protocolo, casi siempre **HTTP**. El servidor no toma la iniciativa: espera peticiones.

## Arquitectura por capas
En una arquitectura **por capas** (*multicapa* o *de n capas*) se separan las responsabilidades de la aplicación, para poder cambiar o escalar cada una por su lado:
- **2 capas**: el cliente y el servidor de datos. El cliente lleva la lógica de la aplicación (se le llama «cliente pesado»).
- **3 capas**: **presentación** (la interfaz que ve el usuario), **negocio** o aplicación (las **reglas**: qué se puede hacer y cómo se calcula, en el servidor de aplicaciones) y **datos** (la base de datos). Es la arquitectura típica de las aplicaciones web de la Administración.
- **n capas**: se añaden más, como una capa de servicios o una de integración con otros sistemas.

## Sistemas distribuidos
Un **sistema distribuido** es un conjunto de ordenadores independientes que cooperan y se presentan al usuario como uno solo. Sus características:
- **Escalabilidad**: la capacidad de proceso **crece añadiendo máquinas** (es la respuesta del examen de 2024).
- **Tolerancia a fallos**: si cae una máquina, las demás siguen.
- **Concurrencia**: muchos usuarios y procesos trabajan a la vez.
- **Transparencia**: el usuario no percibe que el sistema está repartido.

## Arquitectura orientada a servicios (SOA)
En **SOA** (*Service-Oriented Architecture*) la aplicación se construye con **servicios** reutilizables: funciones bien definidas que se publican para que otras aplicaciones las usen. Sus cuatro componentes, que preguntó el supuesto de 2024:
- el **servicio**, la función que se ofrece;
- el **proveedor**, quien lo ofrece y lo publica;
- el **consumidor**, quien lo busca y lo usa;
- el **registro** de servicios, donde se publican y se descubren (en los servicios SOAP clásicos, **UDDI**).

La **Plataforma de Intermediación de Datos** (PID) de la Administración, que permite a un organismo consultar datos de otro (para no pedírselos al ciudadano), sigue este modelo.

## Microservicios
Los **microservicios** son la evolución de SOA. En vez de una aplicación **monolítica** (un único programa grande que se despliega entero), muchos servicios **pequeños e independientes**, cada uno con su responsabilidad y sus propios datos, que se **despliegan por separado** (a menudo en contenedores) y se comunican por HTTP o con colas de mensajes.

## Servicios web: SOAP y REST
Un **servicio web** es una función que se ofrece por la red con protocolos estándar, para que otra aplicación la use sin importar en qué lenguaje esté hecha. Hay dos estilos:
- **SOAP**: mensajes **XML** metidos en un **sobre** (*envelope*), descritos con un contrato **WSDL** y con estándares para todo (WS-Security, WS-Addressing…). Riguroso y pesado.
- **REST**: no es un protocolo, sino un **estilo de arquitectura**, un conjunto de principios (definidos por Roy Fielding en 2000), que aprovecha HTTP tal cual: cada cosa es un **recurso** con su URL, se maneja con los **métodos** de HTTP y las respuestas suelen ir en **JSON**. Es ligero y encaja bien con aplicaciones móviles: el más usado hoy.

## Cómo se documenta una API
Para que otros puedan usar un servicio hace falta describirlo: qué operaciones ofrece, qué recibe y qué devuelve. Los lenguajes para **documentar** servicios son **WSDL** (para SOAP), **OpenAPI** (antes llamado **Swagger**) y **RAML** (para REST). **Trampa del supuesto de 2024**: **REST no** es una opción válida para documentar servicios, porque es un estilo de arquitectura, no un lenguaje de descripción.

## Otros mecanismos de comunicación
- **GraphQL**: el cliente pide exactamente los campos que quiere, en una sola consulta.
- **gRPC**: llamadas binarias muy rápidas entre servicios.
- **WebSocket**: un canal bidireccional permanente entre navegador y servidor (para chats o datos en tiempo real).
- Las **notificaciones push** móviles (*mobile push*): el servidor avisa a la app del teléfono **aunque esté cerrada**, a través del sistema operativo del móvil (APNs en Apple, FCM en Android). Es la respuesta del supuesto de 2022 para recibir notificaciones nativas en el teléfono.`,
    quiz: [
      { q: 'En una arquitectura de tres capas, las reglas de negocio están en…', options: ['La capa de presentación', 'La capa de negocio o aplicación', 'La capa de datos', 'El navegador'], answer: 1, why: 'Presentación (interfaz), negocio (reglas, en el servidor de aplicaciones) y datos (la base de datos).' },
      { q: '¿Qué característica tiene un sistema distribuido?', options: ['Todo se ejecuta en una sola máquina', 'Escalabilidad: se puede crecer añadiendo máquinas', 'No puede tolerar fallos', 'Solo funciona sin red'], answer: 1, why: 'Escalabilidad, tolerancia a fallos, concurrencia y transparencia.' },
      { q: 'Los elementos de una arquitectura SOA son…', options: ['Cliente, servidor, proxy y caché', 'Servicio, proveedor, consumidor y registro de servicios', 'Modelo, vista, controlador y servicio', 'Capa, nivel, nodo y clúster'], answer: 1, why: 'El proveedor publica el servicio en el registro y el consumidor lo busca allí y lo usa.' },
      { q: 'REST es…', options: ['Un protocolo de transporte como TCP', 'Un estilo de arquitectura que aprovecha HTTP, sus URL y sus métodos', 'Un formato de mensaje XML con sobre', 'Un registro de servicios'], answer: 1, why: 'REST es un conjunto de principios arquitectónicos (Roy Fielding, 2000), no un protocolo.' },
      { q: '¿Qué tecnología permite que el servidor avise a una app del móvil aunque esté cerrada?', options: ['Las notificaciones push', 'Una consulta SQL', 'Un fichero WSDL', 'Una cookie'], answer: 0, why: 'Las notificaciones push (APNs en Apple, FCM en Android) llegan a través del sistema operativo del móvil.' },
      { q: 'Una aplicación monolítica que se parte en muchos servicios pequeños y desplegables por separado sigue la arquitectura de…', options: ['Cliente pesado', 'Microservicios', 'Dos capas', 'Mainframe'], answer: 1, why: 'Microservicios: cada servicio tiene su responsabilidad y sus datos, y se despliega de forma independiente.' },
    ],
  },
  {
    id: 'sw-http',
    type: 'terminal',
    title: 'HTTP con curl: peticiones y respuestas',
    summary: 'Cómo es una petición y una respuesta HTTP, los códigos de estado, las cabeceras y las redirecciones.',
    exam: ['tai2019-P74', 'tai2025A-P76'],
    body: `**HTTP** (*HyperText Transfer Protocol*) es el protocolo de la web y de casi todas las API. Es un protocolo de **petición y respuesta**: el cliente pide, el servidor contesta y ahí acaba el intercambio. Y es **sin estado**: cada petición es independiente, el servidor no recuerda las anteriores (para «recordar» al usuario se usan cookies o tokens, que verás más adelante).

## La petición
El cliente manda un texto con esta forma:

\`\`\`
GET /v1/solicitudes/2 HTTP/1.1      ← método, ruta y versión
Host: api.becas.example             ← cabeceras
Accept: application/json
                                    ← línea en blanco (y, si hay, el cuerpo)
\`\`\`

- El **método** dice qué se quiere hacer: \`GET\` (leer), \`POST\` (crear), \`PUT\`, \`PATCH\`, \`DELETE\`… Los verás a fondo en la lección de REST.
- La **ruta** dice sobre qué recurso.
- Las **cabeceras** dan información extra: a qué servidor va (\`Host\`), qué formato se acepta en la respuesta (\`Accept\`), las credenciales…
- El **cuerpo**, opcional, lleva los datos que se envían (por ejemplo, un JSON al crear algo).

## La respuesta
El servidor contesta con la **línea de estado**, que lleva el **código** (\`HTTP/1.1 200 OK\`), sus cabeceras (\`Content-Type\`, que dice el formato del cuerpo; \`Content-Length\`, su tamaño…), una línea en blanco y el **cuerpo**.

## Los códigos de estado
Son números de tres cifras, y la primera cifra indica la **familia**:
- **1xx**: informativos.
- **2xx**: **éxito**. 200 OK, 201 Created (se ha creado), 204 No Content (bien, sin cuerpo).
- **3xx**: **redirección**, el recurso está en otra parte. 301 (movido permanentemente), 302 (temporalmente), 304 (no ha cambiado, usa tu copia).
- **4xx**: **errores del cliente**: la petición está mal o no está permitida. 400, 401, 403, 404, 405, 429… Es la respuesta del examen de 2025.
- **5xx**: **errores del servidor**: la petición era correcta, pero el servidor ha fallado. **500** (error interno), **501** (no implementado: el servidor no sabe hacer eso), **502** (pasarela incorrecta: un intermediario recibió una respuesta mala) y **503 Service Unavailable** (el **servicio no está disponible**, por sobrecarga o mantenimiento; es la respuesta del examen de 2019).

## curl
**curl** es la navaja suiza para hablar HTTP desde la terminal:
- \`curl URL\` hace un GET y muestra el cuerpo de la respuesta.
- \`curl -i URL\` muestra también las cabeceras de la respuesta. \`curl -I URL\` muestra **solo** las cabeceras (usando el método HEAD).
- \`curl -v URL\` (*verbose*) muestra todo el detalle: la conexión, la petición que manda (líneas que empiezan por \`>\`) y la respuesta (líneas con \`<\`).
- \`curl -L URL\` sigue las redirecciones automáticamente.

## Las versiones de HTTP
**HTTP/1.1** es texto y atiende una petición tras otra por cada conexión. **HTTP/2** es binario y lleva varias peticiones a la vez por la misma conexión (*multiplexación*). **HTTP/3** funciona sobre **QUIC**, un transporte nuevo que va por UDP.

Practica con la API de becas, en \`https://api.becas.example\`.`,
    setup: {},
    objectives: [
      { label: 'Pide la solicitud 2 con curl (/v1/solicitudes/2)', check: hit((r) => r.method === 'GET' && r.path === '/v1/solicitudes/2' && r.status === 200) },
      { label: 'Repítelo viendo también las cabeceras de la respuesta (-i)', check: hit((r) => r.status === 200 && r.flags.include && r.path.startsWith('/v1/solicitudes')) },
      { label: 'Pide una solicitud que no exista y mira el código', check: hit((r) => r.status === 404 && /^\/v1\/solicitudes\/\d+$/.test(r.path)) },
      { label: 'Pide la API por http:// y mira la redirección (301)', check: hit((r) => r.scheme === 'http' && r.status === 301) },
      { label: 'Sigue la redirección con -L hasta https', check: hit((r) => r.scheme === 'https' && r.flags.location && r.status === 200) },
      { label: 'Consulta /v1/informes: ¿qué código da y qué indica Retry-After?', check: hit((r) => r.path === '/v1/informes' && r.status === 503 && (r.flags.include || r.flags.verbose || r.flags.head)) },
      { label: 'Mira con -v la petición entera que manda curl', check: hit((r) => r.flags.verbose && r.status !== null) },
    ],
    hints: [
      `curl ${API}/v1/solicitudes/2`,
      `curl -i ${API}/v1/solicitudes/2`,
      `curl -i ${API}/v1/solicitudes/99`,
      'curl -I http://api.becas.example/v1/solicitudes',
      'curl -L http://api.becas.example/v1/solicitudes',
      `curl -i ${API}/v1/informes`,
      `curl -v ${API}/v1/solicitudes/1`,
    ],
    curiosity: 'El código 418 «I\'m a teapot» viene de una broma del 1 de abril de 1998 (RFC 2324, el protocolo para controlar cafeteras). Nunca ha sido un código serio, pero muchos servidores lo implementan.',
  },
  {
    id: 'sw-rest',
    type: 'terminal',
    title: 'Una API REST: métodos, JSON, tokens y permisos',
    summary: 'Crear, leer, modificar y borrar con POST, GET, PUT, PATCH y DELETE; JSON, Bearer, 401, 403, 201, 204 y 405.',
    exam: ['tai2025A-S1-16', 'tai2025A-P51', 'tai2025X-S1-13', 'tai2025X-S1-17', 'tai2024A-P47', 'tai2024A-P75', 'tai2019-P49', 'tai2025X-P49'],
    body: `**REST** (*Representational State Transfer*) es un **estilo de arquitectura**, un conjunto de principios para diseñar servicios web aprovechando HTTP tal cual. No es un protocolo ni un estándar con especificación, y encaja muy bien con aplicaciones móviles y servicios ligeros.

## Recursos y métodos
En REST todo es un **recurso** identificado por su URL: \`/v1/solicitudes\` es la **colección** de solicitudes y \`/v1/solicitudes/2\`, una solicitud concreta. Sobre los recursos se actúa con los **métodos** de HTTP, cada uno con su significado:

| Método | Para qué | Respuesta típica |
|---|---|---|
| GET | Leer | 200 OK |
| POST | Crear un recurso nuevo en una colección | **201 Created** + cabecera **Location** |
| PUT | **Sustituir** el recurso entero | 200 OK |
| PATCH | Cambiar **algunos** campos | 200 OK |
| DELETE | Borrar | **204 No Content** |

**201 Created** es el código que existe específicamente para responder «el recurso se ha creado correctamente» (supuesto de 2025), y va con la cabecera \`Location\`, que dice la URL del recurso nuevo.

## Seguro e idempotente
Dos propiedades de los métodos que el examen pregunta:
- Un método es **seguro** si **no cambia nada** en el servidor: GET, HEAD y OPTIONS.
- Es **idempotente** si **repetirlo** varias veces deja el **mismo resultado** que hacerlo una: los seguros, más **PUT** (sustituir por lo mismo dos veces da lo mismo) y **DELETE** (borrar algo ya borrado no cambia nada).

Por eso **PUT y DELETE son idempotentes pero no seguros** (respuesta del examen de 2025), y **POST no es ninguna de las dos cosas**: cada POST puede crear un recurso nuevo.

## Los principios de REST
- **Sin estado** (*stateless*): cada petición lleva todo lo necesario para atenderla, y el servidor **no guarda información sobre el estado del cliente** entre peticiones (examen de 2024).
- **Interfaz uniforme**: los mismos métodos para todos los recursos.
- **Cliente-servidor**, **cacheable** (las respuestas dicen si se pueden guardar) y **en capas** (puede haber intermediarios).

REST admite XML y JSON, y **no usa WSDL ni UDDI**: eso es de SOAP. En el examen de 2019, la característica que no era de REST era «usa UDDI para publicar y encontrar servicios».

## El cuerpo en JSON
Para enviar datos con curl: \`-d '{"campo": "valor"}'\` y **\`-H "Content-Type: application/json"\`**, que avisa de que el cuerpo es JSON. Si no la pones, curl lo manda como formulario y la API responde **415** (tipo de contenido no admitido). \`--json '…'\` pone las dos cosas de una vez.

En **Postman** (la herramienta gráfica para probar API), un cuerpo JSON se envía con la opción **raw** y eligiendo «JSON» en el desplegable (supuesto de 2025 extraordinario).

## Autenticación con token
Como REST no guarda sesión, el cliente tiene que identificarse en **cada** petición. Lo habitual es un **token**:
1. Se obtiene una vez, presentando usuario y contraseña.
2. Se envía en cada petición con la cabecera **\`Authorization: Bearer <token>\`** (*bearer*, «portador»: quien lo lleva, entra).

El formato de token más usado es el **JWT** (*JSON Web Token*): tres partes en Base64 separadas por puntos, **cabecera.datos.firma**. Se reconoce porque empieza por \`eyJ\`, que es \`{"\` codificado en Base64. Por eso, en el supuesto de 2025 extraordinario, \`Authorization: Bearer eyJhbG.eyJzdW.KMUFsI\` era autenticación **JWT**.

Dos códigos que se confunden:
- **401 Unauthorized**: **no te has identificado** (o el token no vale). A pesar de su nombre, va de autenticación.
- **403 Forbidden**: te has identificado, pero **no tienes permiso** para eso. Es la respuesta cuando el usuario «no tiene autorización para obtener la información» (examen de 2024).

## La práctica
Usuarios de la API: **gestor** / **Becas2026** (puede crear, modificar y borrar) y **consulta** / **consulta** (solo leer). El token se pide con \`curl -u usuario:clave -X POST https://api.becas.example/v1/token\`; cópialo de la respuesta. \`-X\` indica el método y \`-u\`, las credenciales.`,
    setup: {},
    objectives: [
      { label: 'Intenta dar de alta una solicitud sin token y lee el 401', check: hit((r) => r.method === 'POST' && r.path === '/v1/solicitudes' && r.status === 401) },
      { label: 'Consigue un token del usuario gestor (POST /v1/token con -u)', check: hit((r) => r.path === '/v1/token' && r.status === 200 && /^Basic /.test(r.reqHeaders.authorization ?? '')) },
      { label: 'Da de alta una solicitud en JSON con el token (201 Created)', check: hit((r) => r.method === 'POST' && r.path === '/v1/solicitudes' && r.status === 201 && Boolean(header(r, 'location'))) },
      { label: 'Cambia solo el estado de tu solicitud a CONCEDIDA con PATCH', check: hit((r) => r.method === 'PATCH' && r.status === 200 && JSON.parse(r.respBody).estado === 'CONCEDIDA' && JSON.parse(r.respBody).id >= 4) },
      { label: 'Borra tu solicitud (204 No Content)', check: hit((r) => r.method === 'DELETE' && r.status === 204 && Number(r.path.split('/').pop()) >= 4) },
      { label: 'Prueba un método que la colección no admite (405)', check: hit((r) => r.status === 405 && r.path === '/v1/solicitudes') },
      { label: 'Con un token del usuario consulta, intenta borrar la solicitud 1 (403)', check: hit((r) => r.method === 'DELETE' && r.status === 403) },
    ],
    hints: [
      `curl -X POST ${API}/v1/solicitudes --json '{"dni":"44556677C","nombre":"Marta Ruiz","beca":"general"}'`,
      `curl -u gestor:Becas2026 -X POST ${API}/v1/token`,
      `curl -X POST ${API}/v1/solicitudes -H "Authorization: Bearer <token>" -H "Content-Type: application/json" -d '{"dni":"44556677C","nombre":"Marta Ruiz","beca":"general"}'`,
      `curl -X PATCH ${API}/v1/solicitudes/4 -H "Authorization: Bearer <token>" --json '{"estado":"CONCEDIDA"}'`,
      `curl -i -X DELETE ${API}/v1/solicitudes/4 -H "Authorization: Bearer <token>"`,
      `curl -i -X DELETE ${API}/v1/solicitudes`,
      `curl -u consulta:consulta -X POST ${API}/v1/token, y luego DELETE de /v1/solicitudes/1 con ese token`,
    ],
    curiosity: 'Un JWT no está cifrado, solo firmado: cualquiera puede decodificar el Base64 y leer lo que lleva dentro. La firma garantiza que nadie lo ha cambiado, pero nunca hay que meter secretos en él.',
  },
  {
    id: 'sw-codigos',
    type: 'drill',
    title: 'Practica: códigos de estado y métodos',
    summary: 'Situaciones al azar: qué código devuelve el servidor y qué métodos son seguros e idempotentes.',
    exam: ['tai2025X-S1-20', 'tai2024A-P75'],
    body: `Los códigos de estado y los métodos se preguntan casi todos los años, a veces como pregunta suelta y a veces dentro de un supuesto («¿qué debe devolver el servicio cuando…?»). Aquí tienes todos los que caen, con la situación en la que se usa cada uno.

## Los códigos, por familias
**2xx, éxito**:
- **200** OK: todo ha ido bien.
- **201** Created: se ha **creado** un recurso; va con la cabecera Location.
- **204** No Content: ha ido bien, pero la respuesta va **sin cuerpo** (típico de un DELETE).

**3xx, redirección**:
- **301**: el recurso se ha movido **permanentemente** a otra URL.
- **302**: se ha movido **temporalmente**.
- **304** Not Modified: no ha cambiado desde la última vez; usa tu copia en caché.

**4xx, error del cliente**:
- **400** Bad Request: la petición está mal hecha (un JSON roto, un campo inválido).
- **401** Unauthorized: **no te has autenticado**.
- **403** Forbidden: te has autenticado, pero **no tienes permiso**.
- **404** Not Found: el recurso **no existe**.
- **405** Method Not Allowed: ese recurso no admite ese método.
- **409** Conflict: la petición choca con el estado actual (crear algo que ya existe).
- **415** Unsupported Media Type: el **tipo de contenido** del cuerpo no se admite (falta el \`Content-Type: application/json\`).
- **429** Too Many Requests: **demasiadas peticiones**; se ha superado el límite (*rate limiting*). Es la respuesta del supuesto de 2025 extraordinario para frenar denegaciones de servicio. No confundir con el 425 (Too Early).

**5xx, error del servidor**:
- **500** Internal Server Error: error interno del servidor.
- **502** Bad Gateway: un intermediario (un proxy) ha recibido una respuesta incorrecta del servidor de detrás.
- **503** Service Unavailable: el servicio **no está disponible** ahora mismo.

## Los métodos
- **Seguros** (no cambian nada): GET, HEAD (como GET pero solo con las cabeceras) y OPTIONS (pregunta qué métodos admite un recurso; es la petición previa de CORS).
- **Idempotentes** (repetirlos da lo mismo que hacerlo una vez): los seguros, más **PUT** y **DELETE**.
- **Ni lo uno ni lo otro**: **POST**. Y **PATCH** no se garantiza que sea idempotente (depende de lo que cambie: «suma 1 al contador» no lo es).

Todo método seguro es también idempotente, pero no al revés.`,
    objectives: [drillGoal('http-codigo', 5, 'Acierta 5 códigos a partir de la situación'), drillGoal('http-significado', 3, 'Elige la respuesta correcta en 3 situaciones'), drillGoal('http-metodo', 3, 'Clasifica 3 métodos')],
    hints: ['4xx: el cliente lo ha hecho mal. 5xx: ha fallado el servidor.', '401: ¿quién eres? 403: sé quién eres, pero no puedes.'],
  },
  {
    id: 'sw-cabeceras',
    type: 'terminal',
    title: 'Cabeceras: caché, cookies, CORS y límites',
    summary: 'ETag y 304, Set-Cookie con HttpOnly, Secure y SameSite, la petición previa de CORS, el 429 y la documentación OpenAPI.',
    exam: ['tai2022-S1R2', 'tai2025X-P76', 'tai2025X-S1-20', 'tai2025X-S1-19', 'tai2024A-S1R4'],
    body: `Las **cabeceras** son las líneas \`Nombre: valor\` que acompañan a cada petición y a cada respuesta HTTP, y llevan casi toda la «inteligencia» del protocolo: la caché, las sesiones, la seguridad, los permisos entre webs. Esta práctica recorre las que se preguntan.

## Caché condicional: ETag y 304
Para no descargar otra vez algo que no ha cambiado, la respuesta trae un **ETag**, una huella que identifica esa versión del recurso. La siguiente vez, el cliente manda \`If-None-Match: "<etag>"\` («dámelo solo si ya no es este») y, si no ha cambiado, el servidor contesta **304 Not Modified** sin cuerpo: se ahorra la descarga.

\`Cache-Control\` dice si se puede guardar y cuánto tiempo: \`no-store\` (no guardar nunca), \`no-cache\` (guardar, pero preguntar antes de usar), \`max-age=600\` (vale 600 segundos).

## Cookies
Una **cookie** es un pequeño dato que el servidor pide al navegador que guarde y le devuelva en cada petición; así se mantiene, por ejemplo, la sesión iniciada. El servidor la crea con la cabecera **Set-Cookie** y el navegador la devuelve en la cabecera **Cookie**. Sus atributos de seguridad se preguntan uno a uno:
- **HttpOnly**: **impide que los scripts** del lado del cliente (JavaScript, \`document.cookie\`) **lean la cookie**. Así, si un atacante consigue inyectar código en la página (**XSS**, *cross-site scripting*), no puede robar la sesión. Respuesta del examen de 2025 extraordinario.
- **Secure**: la cookie **solo viaja por HTTPS**, nunca por una conexión sin cifrar.
- **SameSite** (\`Strict\`, \`Lax\` o \`None\`): el navegador **solo envía la cookie si la petición se origina en el mismo sitio**. Protege del **CSRF** (*cross-site request forgery*: una web maliciosa que hace que tu navegador mande peticiones a otra web donde tienes la sesión abierta). Respuesta del supuesto de 2022.
- **Domain** dice a qué dominios se envía, y **Expires** o **Max-Age**, cuándo caduca. Una cookie sin fecha de caducidad es una **cookie de sesión**: se borra al cerrar el navegador.

## CORS
Por seguridad, un navegador **no deja** que el JavaScript de una web llame a la API de **otro origen** (otro dominio, protocolo o puerto) salvo que esa API lo permita expresamente. **CORS** (*Cross-Origin Resource Sharing*) es el mecanismo para permitirlo.

Para peticiones «no simples» (con métodos como PUT o DELETE, o con cabeceras propias), el navegador manda antes una **petición previa** (*preflight*) con el método **OPTIONS** y la cabecera \`Origin\`, que dice desde qué web viene. El servidor responde con \`Access-Control-Allow-Origin\` (qué orígenes admite), \`-Methods\` y \`-Headers\`. Si el origen no está permitido, el navegador bloquea la petición.

Se configura en el **backend**: es la respuesta del supuesto de 2024 para aceptar solo las peticiones de origen cruzado que procedan del frontend. Solo afecta a los navegadores: curl no lo comprueba.

## Límite de peticiones
Para frenar abusos y ataques de denegación de servicio, una API puede limitar cuántas peticiones acepta de cada cliente en un periodo de tiempo (*rate limiting*). Al superar el límite responde **429 Too Many Requests**, con la cabecera \`Retry-After\` indicando cuántos segundos esperar.

## OpenAPI
**OpenAPI** (antes llamado **Swagger**) es el estándar para describir una API REST en un fichero, escrito en **YAML o JSON** (supuesto de 2025 extraordinario): sus rutas, métodos, parámetros, respuestas y seguridad. A partir de ese fichero se genera documentación interactiva, código de clientes y pruebas. Es al mundo REST lo que el WSDL a SOAP.

## HSTS
**HSTS** (cabecera \`Strict-Transport-Security\`) obliga al navegador a usar **siempre HTTPS** con ese dominio durante el tiempo indicado, aunque el usuario escriba \`http://\`.`,
    setup: {},
    objectives: [
      { label: 'Pide /v1/solicitudes viendo las cabeceras y apunta su ETag', check: hit((r) => r.path === '/v1/solicitudes' && r.method === 'GET' && r.status === 200 && (r.flags.include || r.flags.verbose)) },
      { label: 'Repite la petición con If-None-Match y consigue un 304', check: hit((r) => r.status === 304) },
      { label: 'Consigue un token y mira los atributos de su cookie (Set-Cookie)', check: hit((r) => r.path === '/v1/token' && r.status === 200 && (r.flags.include || r.flags.verbose)) },
      { label: 'Haz la petición previa de CORS (OPTIONS) desde https://www.becas.example', check: hit((r) => r.method === 'OPTIONS' && Boolean(header(r, 'access-control-allow-origin'))) },
      { label: 'Haz la misma petición previa desde otro origen y compara', check: hit((r) => r.method === 'OPTIONS' && r.reqHeaders.origin && r.reqHeaders.origin !== 'https://www.becas.example' && !header(r, 'access-control-allow-origin')) },
      { label: 'Llama a /v1/estadisticas hasta que te frene el límite (429)', check: hit((r) => r.status === 429) },
      { label: 'Descarga la documentación OpenAPI a un fichero (-o)', check: hit((r) => r.path.startsWith('/v1/openapi.') && r.status === 200 && Boolean(r.flags.output)) },
    ],
    hints: [
      `curl -i ${API}/v1/solicitudes`,
      `curl -i ${API}/v1/solicitudes -H 'If-None-Match: "<el ETag, con sus comillas>"'`,
      `curl -i -u consulta:consulta -X POST ${API}/v1/token`,
      `curl -i -X OPTIONS ${API}/v1/solicitudes -H "Origin: https://www.becas.example" -H "Access-Control-Request-Method: POST"`,
      `curl -i -X OPTIONS ${API}/v1/solicitudes -H "Origin: https://malo.example"`,
      `curl -i ${API}/v1/estadisticas (cuatro veces)`,
      `curl -o openapi.yaml ${API}/v1/openapi.yaml y luego cat openapi.yaml`,
    ],
    curiosity: 'Swagger lo creó en 2011 la empresa Wordnik para documentar su API. En 2015 la especificación se donó a la Linux Foundation y pasó a llamarse OpenAPI; «Swagger» quedó como el nombre de las herramientas.',
  },
  {
    id: 'sw-soap',
    type: 'terminal',
    title: 'SOAP y WSDL',
    summary: 'El contrato WSDL, el sobre SOAP 1.2, WS-Security y qué es un SOAP Fault; y cómo se generan los clientes.',
    exam: ['tai2025A-P50', 'tai2025X-P47', 'tai2024A-S1-15', 'tai2025X-S1-8', 'tai2024A-S1-8', 'tai2022-P51', 'tai2022-P52', 'tai2022-P54'],
    body: `**SOAP** es el estilo clásico de servicios web, más antiguo y riguroso que REST, y todavía muy presente en la Administración: muchos servicios comunes (Notifica, GEISER, la PID) son SOAP.

## El mensaje SOAP
SOAP intercambia mensajes **XML**. Su versión vigente es la **1.2** (recomendación del W3C de 2003, revisada en 2007); no existen SOAP 2.0 ni 2.1. Cada mensaje es un **sobre** (\`Envelope\`) con dos partes:
- una **cabecera** opcional (\`Header\`), con la información de control: la seguridad, el direccionamiento…;
- un **cuerpo** (\`Body\`), con la operación que se pide y sus datos.

En SOAP 1.2 se envía por HTTP POST con \`Content-Type: application/soap+xml\`; en la 1.1 era \`text/xml\` más una cabecera \`SOAPAction\`.

Si algo va mal, el servidor responde con un **SOAP Fault**: un \`Body\` con un \`Code\` (\`Sender\` si la culpa es del cliente, \`Receiver\` si es del servidor) y un \`Reason\` que lo explica.

## El WSDL, el contrato
El **WSDL** (*Web Services Description Language*) es un **lenguaje XML para describir servicios web**, partiendo de un **modelo abstracto** de lo que ofrece el servicio (definición de WSDL 2.0 según el W3C, pregunta de 2025). Es el **contrato** del servicio, y contiene:
- qué **operaciones** ofrece (\`portType\` en WSDL 1.1, \`interface\` en 2.0);
- qué **mensajes** recibe y devuelve cada una, con sus tipos definidos en XSD;
- cómo se transporta (\`binding\`, por ejemplo SOAP sobre HTTP);
- y **dónde** está (\`service\`, con la dirección).

Suele publicarse añadiendo \`?wsdl\` a la URL del servicio.

## Generar el cliente a partir del WSDL
Nadie escribe a mano el XML de cada petición: a partir del WSDL se **generan** automáticamente las clases del cliente.
- En Java, con **\`wsimport\`** (incluido en el JDK 8): \`wsimport -p notificaciones notifica.wsdl\` genera las clases cliente JAX-WS en el paquete \`notificaciones\` (supuesto de 2025 extraordinario). No confundir con sus primos: \`wsgen\` genera a partir de una clase Java, \`xjc\` genera clases a partir de un XSD (JAXB) y \`schemagen\` hace lo contrario, un XSD a partir de clases.
- También en Java, con **Apache CXF** (\`wsdl2java\`), un framework para crear y consumir servicios SOAP y REST (supuesto de 2024).
- En .NET, con \`dotnet-svcutil\`.

## La familia WS-*
Alrededor de SOAP hay una familia de estándares, casi todos de **OASIS** (un consorcio de estándares):
- **WS-Security**: **firma y cifra** los mensajes SOAP, y lleva las credenciales (un \`UsernameToken\`, un certificado X.509, un token SAML) en la cabecera \`wsse:Security\`. Es con lo que se firman las peticiones a GEISER (supuesto de 2024).
- **WS-SecureConversation**: establece y comparte un **contexto de seguridad** para varios mensajes y deriva claves de él, para no repetir la autenticación completa en cada mensaje (examen de 2022). **WS-Trust** emite y valida tokens, y **WS-Policy** describe los requisitos de un servicio.
- **WS-ReliableMessaging** garantiza la entrega, y **WS-Addressing**, a quién va dirigido el mensaje.
- **MTOM** y **XOP** (*XML-binary Optimized Packaging*): envían los ficheros binarios (un PDF, una imagen) **fuera** del XML, en un **paquete XOP** (*XOP Package*), en vez de inflarlos codificados en Base64.
- Para publicar y descubrir servicios: **UDDI** (un **registro central**) y **WSIL** (*WS-Inspection Language*), un **método alternativo** de descubrimiento, más sencillo y descentralizado: cada sitio publica su propia lista de servicios (examen de 2022).

## La práctica
En tu carpeta tienes **peticion.xml** (una petición correcta, con WS-Security) y **sin-seguridad.xml** (la misma sin la cabecera de seguridad). El servicio está en \`https://soap.notifica.example/ws\`.`,
    setup: {
      files: { [`${H}/peticion.xml`]: PETICION, [`${H}/sin-seguridad.xml`]: SIN_SEGURIDAD },
    },
    objectives: [
      { label: 'Descarga el WSDL del servicio (añade ?wsdl a la URL)', check: hit((r) => r.host === 'soap.notifica.example' && r.method === 'GET' && 'wsdl' in r.query && r.status === 200) },
      { label: 'Busca en el WSDL qué operaciones ofrece (grep operation)', check: (sh) => sh.log.some((e) => e.cmds.some((a) => a[0] === 'grep') && /operation name="consultarEstado"/.test(e.out)) },
      { label: 'Mira por dentro la petición SOAP (cat peticion.xml)', check: (sh) => sh.log.some((e) => e.cmds.some((a) => a[0] === 'cat' && a.includes('peticion.xml'))) },
      { label: 'Envíala por POST como SOAP 1.2 y consulta el estado de la notificación', check: hit((r) => r.host === 'soap.notifica.example' && r.method === 'POST' && r.status === 200) },
      { label: 'Envía la petición sin seguridad y lee el SOAP Fault', check: hit((r) => r.host === 'soap.notifica.example' && r.method === 'POST' && /Fault/.test(r.respBody) && /WS-Security/.test(r.respBody)) },
    ],
    hints: [
      'curl https://soap.notifica.example/ws?wsdl',
      'curl -s https://soap.notifica.example/ws?wsdl | grep operation',
      'cat peticion.xml',
      'curl -H "Content-Type: application/soap+xml" -d @peticion.xml https://soap.notifica.example/ws',
      'curl -H "Content-Type: application/soap+xml" -d @sin-seguridad.xml https://soap.notifica.example/ws',
    ],
    curiosity: 'SOAP significaba al principio «Simple Object Access Protocol», pero en la versión 1.2 el W3C dejó de tratarlo como siglas: el nombre se quedó, y lo de «simple» ya no se lo creía nadie.',
  },
  {
    id: 'sw-tls',
    type: 'terminal',
    title: 'HTTPS y TLS: handshake, certificados y versiones',
    summary: 'Qué pasa al conectar por HTTPS, cómo leer un certificado con openssl, qué hace un certificado caducado y por qué TLS 1.2 como mínimo.',
    exam: ['tai2019-P68', 'tai2022-P76', 'tai2024A-S2R5', 'tai2025A-P75', 'tai2025X-S2-9'],
    body: `**HTTPS** es HTTP metido dentro de un canal cifrado **TLS** (*Transport Layer Security*, el sucesor de **SSL**), y usa el puerto **443**. TLS aporta tres garantías:
- **confidencialidad**: nadie que intercepte la conexión puede leerla, porque va cifrada;
- **integridad**: nadie puede modificar los datos por el camino sin que se note;
- **autenticación del servidor**: gracias a su **certificado**, sabes que hablas con el servidor auténtico y no con un impostor.

## Cifrado simétrico y asimétrico
TLS combina dos tipos de criptografía. En la **asimétrica**, cada parte tiene un par de claves: una **pública**, que se reparte libremente, y una **privada**, que nunca sale del servidor. Lo que se cifra con una solo se descifra con la otra, y con la privada se pueden **firmar** cosas que cualquiera comprueba con la pública. Es lenta, así que solo se usa al principio, para autenticar y acordar claves. Después, los datos se cifran con criptografía **simétrica** (una sola clave compartida, la **clave de sesión**), que es mucho más rápida.

## El handshake de TLS 1.3
El **handshake** («apretón de manos») es la negociación inicial:
1. El cliente manda **ClientHello**: las versiones y algoritmos de cifrado que admite, y ya su parte del intercambio de claves.
2. Si el servidor acepta los parámetros, responde con **ServerHello** con lo elegido (es la respuesta del supuesto de 2025 extraordinario) y, ya cifrado, su **certificado**, la prueba de que tiene la clave privada (**CertificateVerify**) y **Finished**.
3. El cliente comprueba el certificado y manda su **Finished**. A partir de ahí, los datos van cifrados con claves de sesión simétricas.

**La ventaja de TLS 1.3** (pregunta de 2025): completa el handshake en **un solo viaje de ida y vuelta (1-RTT)**, frente a los dos de TLS 1.2, lo que reduce la latencia; y al reanudar una sesión puede incluso enviar datos desde el primer mensaje (**0-RTT**). Además eliminó los algoritmos inseguros.

## Las versiones
- **TLS 1.3** (RFC 8446, 2018) es la **última versión** (TLS 1.4 no existe).
- **TLS 1.2** es el **mínimo aceptable**. Según el Centro Criptológico Nacional, la versión **mínima es la 1.2 y la recomendada, la 1.3** (supuesto de 2024).
- SSL 2.0 y 3.0, TLS 1.0 y 1.1 están **prohibidos**: el CCN y el RFC 8996 los dan por obsoletos.

## El certificado
Un **certificado** digital (en formato **X.509**) es un documento firmado que dice **de quién es una clave pública**:
- \`subject\` y \`subjectAltName\`: el titular y los nombres de dominio para los que vale;
- \`issuer\`: quién lo firma, una **autoridad de certificación** (CA);
- \`notBefore\` y \`notAfter\`: desde cuándo y hasta cuándo es válido.

El navegador usa la **clave pública** del certificado del servidor para comprobar que habla con quien dice y para acordar las claves de sesión: es lo que necesita del certificado para establecer la conexión (examen de 2022). La firma del certificado se comprueba subiendo por la **cadena de confianza**: el certificado del servidor lo firma una CA intermedia, y a esta, una **autoridad raíz** que el sistema ya conoce y en la que confía.

Si el certificado ha **caducado**, no es de ese nombre o no lo firma nadie de confianza, el cliente corta la conexión. \`curl -k\` se salta la comprobación: solo para hacer pruebas, nunca en producción.

## Las herramientas
- \`curl -v https://…\` muestra el handshake completo y el certificado.
- \`openssl s_client -connect host:443\` abre la conexión y muestra la cadena de certificados, la versión y el cifrado negociados. Con \`-tls1_1\`, \`-tls1_2\`… se fuerza una versión.
- \`openssl x509 -noout -subject -issuer -dates\` lee un certificado, de un fichero con \`-in\` o por una tubería.

En tu carpeta tienes **antiguo.pem**, el certificado del portal antiguo.`,
    setup: { files: { [`${H}/antiguo.pem`]: pemOf('antiguo.becas.example') } },
    objectives: [
      { label: 'Mira con curl -v el handshake TLS 1.3 con la API', check: hit((r) => r.host === 'api.becas.example' && r.flags.verbose && r.tls?.version === '1.3') },
      { label: 'Abre la conexión con openssl s_client y mira la cadena de certificados', check: ranCmdOut('openssl', /Certificate chain/) },
      { label: 'Saca el emisor y las fechas del certificado de la API (s_client | x509)', check: (sh) => sh.log.some((e) => e.cmds.some((a) => a[0] === 'openssl' && a[1] === 'x509') && /notAfter=Feb 28/.test(e.out)) },
      { label: 'Intenta entrar en https://antiguo.becas.example y lee el error', check: hit((r) => r.host === 'antiguo.becas.example' && r.certError) },
      { label: 'Comprueba en antiguo.pem cuándo caducó (openssl x509 -in)', check: (sh) => sh.log.some((e) => e.cmds.some((a) => a[0] === 'openssl' && a.includes('-in')) && /notAfter=Oct {2}1 23:59:59 2025/.test(e.out)) },
      { label: 'Intenta conectar a la API limitando el cliente a TLS 1.1 (--tls-max 1.1)', check: hit((r) => r.host === 'api.becas.example' && r.tlsError) },
    ],
    hints: [
      `curl -v ${API}/`,
      'openssl s_client -connect api.becas.example:443',
      'openssl s_client -connect api.becas.example:443 | openssl x509 -noout -issuer -dates',
      'curl https://antiguo.becas.example/',
      'openssl x509 -in antiguo.pem -noout -dates',
      `curl --tls-max 1.1 ${API}/`,
    ],
    curiosity: 'SSL lo inventó Netscape en 1994; la versión 1.0 nunca se publicó porque tenía fallos graves. Cuando el IETF lo estandarizó en 1999 lo rebautizó como TLS, en parte para no ponerle el nombre de una empresa.',
  },
  {
    id: 'sw-dns',
    type: 'terminal',
    title: 'DNS: registros y consultas con dig',
    summary: 'A, AAAA, CNAME, MX, NS, SOA y TXT (SPF y DMARC), consultados con dig y host.',
    exam: ['tai2019-P75', 'tai2025X-S2R5'],
    body: `El **DNS** (*Domain Name System*, sistema de nombres de dominio) es la agenda de Internet: traduce los nombres que entendemos (\`api.becas.example\`) en las direcciones IP que necesitan las máquinas. Pero guarda mucho más que IP: cada dominio tiene una **zona** con varios **registros**, cada uno de un tipo.

## Los registros
| Registro | Qué guarda |
|---|---|
| **A** | La dirección **IPv4** de un nombre |
| **AAAA** | La dirección **IPv6** |
| **CNAME** | Un **alias**: este nombre es, en realidad, otro nombre |
| **MX** | Los servidores que **reciben el correo** del dominio, con su prioridad (menor número, más preferencia) |
| **NS** | Los **servidores de nombres** que tienen la zona |
| **SOA** | El **inicio de autoridad** de la zona: servidor primario, correo del responsable, **número de serie** y tiempos de refresco, reintento y caducidad |
| **TXT** | Texto libre: se usa para **SPF**, **DKIM**, **DMARC** y verificaciones |
| **PTR** | La resolución **inversa**: de IP a nombre |

Dos de examen:
- El registro que da las **características básicas del dominio y de la zona** es el **SOA** (*Start of Authority*), pregunta de 2019.
- El que **dirige el correo entrante** al servidor del dominio es el **MX** (*Mail eXchanger*), supuesto de 2025 extraordinario.

Los registros TXT protegen el correo contra la suplantación: **SPF** dice qué servidores pueden **enviar** correo en nombre del dominio, **DKIM** publica la clave con la que se firman los correos y **DMARC** dice qué hacer con los que no superan esas comprobaciones.

## Cómo funciona
DNS usa el puerto **53**: sobre **UDP** las consultas normales (rápidas y pequeñas) y sobre **TCP** las **transferencias de zona** (copiar la zona entera a un servidor secundario) y las respuestas grandes. En el modelo TCP/IP es un protocolo de **soporte** (lo usan otras aplicaciones por debajo), a diferencia de los de **usuario**, como FTP o HTTP.

Cada respuesta lleva un **TTL** (*Time To Live*): cuántos segundos se puede guardar en caché antes de volver a preguntar. **DNSSEC** añade firmas digitales a las respuestas para que no se puedan falsificar.

## Consultar con dig
\`dig\` es la herramienta para consultar el DNS: \`dig nombre tipo\` (por ejemplo \`dig becas.example MX\`) muestra la pregunta, la respuesta y su TTL. Con \`+short\`, solo los valores. \`host -t MX becas.example\` da lo mismo en una línea.`,
    setup: {},
    objectives: [
      { label: 'Averigua la IPv4 de api.becas.example (registro A)', check: ranCmdOut('dig', /api\.becas\.example\.\s+\d+\s+IN\tA\t203\.0\.113\.10/) },
      { label: 'Y su IPv6 (registro AAAA)', check: ranCmdOut('dig', /IN\tAAAA\t2001:db8/) },
      { label: 'Qué servidores reciben el correo de becas.example (MX)', check: (sh) => ranCmdOut('dig', /IN\tMX\t10 correo/)(sh) || ranCmdOut('host', /mail is handled by 10/)(sh) },
      { label: 'Los datos de la zona: el registro SOA', check: (sh) => ranCmdOut('dig', /hostmaster\.becas\.example\. 2026112701/)(sh) || ranCmdOut('host', /has SOA record/)(sh) },
      { label: 'Los servidores de nombres de la zona (NS)', check: (sh) => ranCmdOut('dig', /IN\tNS\tns1/)(sh) || ranCmdOut('host', /name server ns1/)(sh) },
      { label: 'Su política SPF (registro TXT)', check: (sh) => ranCmdOut('dig', /v=spf1/)(sh) || ranCmdOut('host', /v=spf1/)(sh) },
      { label: 'A qué apunta el alias portal.becas.example (CNAME)', check: (sh) => ranCmdOut('dig', /portal\.becas\.example\.\s+\d+\s+IN\tCNAME/)(sh) || ranCmdOut('host', /is an alias for/)(sh) },
    ],
    hints: ['dig api.becas.example', 'dig api.becas.example AAAA', 'dig becas.example MX', 'dig becas.example SOA', 'dig becas.example NS', 'dig becas.example TXT', 'dig portal.becas.example'],
    curiosity: 'Los 13 nombres de los servidores raíz del DNS (de a.root-servers.net a m.root-servers.net) son en realidad más de 1.900 máquinas repartidas por el mundo que comparten dirección gracias a anycast.',
  },
  {
    id: 'sw-internet',
    type: 'concept',
    title: 'Internet: organismos, servicios y protocolos',
    summary: 'IETF, W3C, ICANN e IANA; los RFC; FTP y sus modos; proxies y cachés; y la evolución de HTTP.',
    exam: ['tai2024A-P76', 'tai2024A-P77', 'tai2022-S2-8', 'tai2024A-S2-6'],
    body: `Para cerrar la ruta, el contexto: de dónde viene Internet, quién define sus reglas y cómo funcionan algunos servicios clásicos que siguen cayendo en el examen.

## Origen
Internet nace de **ARPANET** (1969), la red del Departamento de Defensa de Estados Unidos que conectaba universidades y centros de investigación. En **1983** adopta **TCP/IP**, los protocolos que todavía usa. Entre 1989 y 1991, Tim Berners-Lee crea en el CERN la **web**: HTTP, HTML y las URL. Internet (la red) y la web (uno de sus servicios) no son lo mismo.

## Quién la gobierna
Nadie es dueño de Internet, pero hay organismos que coordinan sus piezas:
- **IETF** (*Internet Engineering Task Force*): es un organismo **creador de estándares** de Internet: los protocolos TCP/IP, HTTP, TLS, DNS… Sus estándares se publican como **RFC** (*Request for Comments*). Es abierto: cualquiera puede participar. Es la respuesta del examen de 2024.
- **W3C** (*World Wide Web Consortium*): los estándares de la **web**: HTML, CSS, XML, las pautas de accesibilidad WCAG… El **WHATWG** mantiene el HTML vivo.
- **ICANN**: coordina los **nombres de dominio** y las direcciones. La **IANA**, que depende de ella, asigna los bloques de direcciones IP, los **números de puerto** y gestiona la zona raíz del DNS.
- **ISOC** (*Internet Society*): la asociación que da cobijo al IETF.
- El **IGF** (*Internet Governance Forum*, Foro de Gobernanza de Internet) es el foro de la ONU donde se debate la política de Internet; no crea estándares.

## Servicios principales
La web (HTTP y HTTPS), el correo (**SMTP** para enviar, **IMAP** y **POP3** para leer), la transferencia de ficheros (**FTP**, **SFTP**), el DNS, la mensajería y la voz sobre IP.

## FTP
**FTP** (*File Transfer Protocol*) es el protocolo clásico para transferir ficheros. Usa **dos conexiones**: la **21** para las órdenes (control) y la **20** para los datos. Tiene dos modos de conexión:
- en modo **activo**, el servidor abre la conexión de datos hacia el cliente;
- en modo **pasivo**, la abre el cliente, que es lo que funciona cuando el cliente está detrás de un cortafuegos.

Y dos **tipos de transferencia**: **ASCII**, adecuado para ficheros de **texto plano** (convierte los saltos de línea entre sistemas, que Windows y Linux escriben distinto), y **binario** (*image*), que copia los bytes tal cual, para imágenes, ejecutables o comprimidos. FTP va **sin cifrar** (ni siquiera la contraseña), así que se sustituye por **SFTP** (sobre SSH) o **FTPS** (sobre TLS).

## Proxy y caché
Un **proxy** es un intermediario que hace las peticiones a Internet en nombre de los usuarios de una red. Si además guarda copias de lo que descarga (**proxy-caché**), la siguiente vez que alguien pida lo mismo lo sirve él: ahorra ancho de banda y acelera la navegación. El más conocido es **Squid**, que soporta HTTP, HTTP/2, HTTPS y FTP: la respuesta del supuesto de 2022. Los distractores eran otros programas sin relación: InfluxDB es una base de datos, Bind un servidor DNS, Postfix un servidor de correo y Samba sirve para compartir ficheros con Windows.

Un **proxy inverso** (nginx, HAProxy) está al revés: delante de los servidores web, recibe las peticiones de Internet, reparte la carga entre varios servidores, termina el cifrado TLS y los protege.

## La evolución de HTTP
- **0.9** (1991) y **1.0** (1996).
- **1.1** (1997): conexiones persistentes (varias peticiones por la misma conexión) y cabecera \`Host\` obligatoria, que permite alojar muchas webs en una misma IP.
- **HTTP/2** (2015): binario, **multiplexado** (varias peticiones a la vez por una conexión) y con compresión de cabeceras.
- **HTTP/3** (2022): sobre **QUIC**, un transporte que va sobre **UDP** y lleva TLS 1.3 integrado.`,
    quiz: [
      { q: 'El IETF es…', options: ['El organismo que asigna los nombres de dominio', 'Un organismo creador de estándares de Internet, que se publican como RFC', 'El consorcio que define HTML y CSS', 'Una empresa proveedora de acceso a Internet'], answer: 1, why: 'El IETF crea los estándares de los protocolos de Internet (RFC). HTML y CSS son del W3C y los dominios, de ICANN/IANA.' },
      { q: 'En FTP, el tipo de transferencia ASCII es adecuado para…', options: ['Imágenes', 'Ficheros ejecutables', 'Ficheros de texto plano', 'Ficheros comprimidos'], answer: 2, why: 'ASCII convierte los finales de línea; para todo lo demás se usa el modo binario, que copia los bytes sin tocarlos.' },
      { q: '¿Qué software es un servidor proxy-caché para HTTP, HTTP/2 y HTTPS?', options: ['Squid', 'Bind', 'Postfix', 'Samba'], answer: 0, why: 'Squid. Bind es un servidor DNS, Postfix de correo y Samba comparte ficheros con Windows.' },
      { q: 'En el modelo TCP/IP, la diferencia entre FTP y DNS es que…', options: ['FTP es un protocolo de usuario y DNS uno de soporte', 'Los dos son de soporte', 'DNS es de usuario y FTP de soporte', 'FTP va sobre UDP y DNS sobre TCP siempre'], answer: 0, why: 'FTP lo usa directamente el usuario para transferir ficheros; DNS es un servicio de soporte que usan otras aplicaciones.' },
      { q: 'HTTP/3 funciona sobre…', options: ['TCP', 'QUIC, que va sobre UDP', 'SCTP', 'IPsec'], answer: 1, why: 'HTTP/3 usa QUIC, un transporte sobre UDP con TLS 1.3 integrado.' },
      { q: '¿Qué organismo asigna los números de puerto y los bloques de direcciones IP?', options: ['El W3C', 'La IANA', 'El IETF', 'El ETSI'], answer: 1, why: 'La IANA (bajo la ICANN) asigna puertos, bloques de IP y gestiona la zona raíz del DNS.' },
    ],
  },
  svCorreo,
  svCpd,
];
