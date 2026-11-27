// Ruta «Servicios web, HTTP y TLS» (B3T06 y B4T08). Prácticas de terminal
// contra servicios simulados (engine/terminal/http.js y tls.js): una API
// REST de becas, un servicio SOAP, un servidor con el certificado caducado
// y una zona DNS. Los objetivos miran las peticiones que llegan de verdad
// al servidor (sh.http.requests), no lo que se escribe.

import { requestsOf } from '../engine/terminal/http.js';
import { pemOf } from '../engine/terminal/tls.js';
import { drillGoal } from './_iosHelpers.js';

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
    body: `En la arquitectura **cliente/servidor**, un **cliente** (el navegador, una app) pide y un **servidor** atiende. Se comunican por la red con un protocolo, casi siempre **HTTP**.

**Por capas** (*multicapa* o *n capas*): se separan las responsabilidades para poder cambiar o escalar cada una por su lado.
- **2 capas**: cliente y servidor de datos (el cliente lleva la lógica: «cliente pesado»).
- **3 capas**: **presentación** (la interfaz), **negocio** o aplicación (las reglas: el servidor de aplicaciones) y **datos** (la base de datos). Es la arquitectura típica de las aplicaciones web de la Administración.
- **n capas**: se añaden más (una capa de servicios, otra de integración…).

**Sistemas distribuidos**: varios ordenadores que cooperan y se ven como uno solo. Sus características: **escalabilidad** (añadir máquinas para atender más carga), **tolerancia a fallos**, **concurrencia** y **transparencia** (el usuario no ve que el sistema está repartido).

**Arquitectura orientada a servicios (SOA)**: la aplicación se construye con **servicios** reutilizables que se publican y se consumen. Sus elementos: el **servicio**, el **proveedor** que lo ofrece, el **consumidor** que lo usa y el **registro** donde se publica y se busca (en los servicios SOAP clásicos, **UDDI**). La **Plataforma de Intermediación de Datos** (PID) de la Administración sigue este modelo.

**Microservicios**: la evolución de SOA. En vez de una aplicación **monolítica**, muchos servicios pequeños e independientes, cada uno con sus datos, que se despliegan por separado (a menudo en contenedores) y se hablan por HTTP o con colas de mensajes.

Un **servicio web** es una función que se ofrece por la red con protocolos estándar para que otra aplicación la use. Dos estilos:
- **SOAP**: mensajes **XML** en un **sobre** (*envelope*), descritos con **WSDL** y con estándares para todo (WS-Security, WS-Addressing…). Riguroso y pesado.
- **REST**: un **estilo de arquitectura** (no un protocolo) que usa HTTP tal cual: cada cosa es un **recurso** con su URL, se manejan con los **métodos** de HTTP y las respuestas suelen ir en **JSON**. Ligero, y el más usado hoy.

Otros mecanismos: **GraphQL** (el cliente pide exactamente los campos que quiere), **gRPC** (llamadas binarias muy rápidas entre servicios), **WebSocket** (canal bidireccional permanente) y las notificaciones **push** de los móviles (el servidor avisa a la app aunque no esté abierta).`,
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
    body: `**HTTP** es un protocolo de **petición y respuesta**, sin estado. El cliente manda una **petición**:

\`\`\`
GET /v1/solicitudes/2 HTTP/1.1      ← método, ruta y versión
Host: api.becas.example             ← cabeceras
Accept: application/json
                                    ← línea en blanco (y, si hay, el cuerpo)
\`\`\`

y el servidor contesta con una **respuesta**: la línea de estado con el **código** (\`HTTP/1.1 200 OK\`), las cabeceras (\`Content-Type\`, \`Content-Length\`…), una línea en blanco y el **cuerpo**.

Los **códigos de estado** van por familias: **1xx** informativos, **2xx** éxito (200 OK, 201 Created, 204 No Content), **3xx** redirección (301 permanente, 302 temporal, 304 no modificado), **4xx** **errores del cliente** (400, 401, 403, 404, 405, 429…) y **5xx** **errores del servidor** (500, 502, **503 Service Unavailable**).

**curl** es la navaja suiza para hablar HTTP desde la terminal:
- \`curl URL\`: hace un GET y muestra el cuerpo.
- \`curl -i URL\`: también las cabeceras de la respuesta. \`curl -I URL\`: **solo** las cabeceras (método HEAD).
- \`curl -v URL\`: todo el detalle: la conexión, la petición que manda (líneas con \`>\`) y la respuesta (líneas con \`<\`).
- \`curl -L URL\`: sigue las redirecciones.

Las versiones de HTTP: **HTTP/1.1** (texto, una petición tras otra por conexión), **HTTP/2** (binario y con varias peticiones a la vez por la misma conexión) y **HTTP/3** (sobre **QUIC**, que va por UDP).

Practica con la API de becas, en \`${API}\`.`,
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
    body: `En **REST** todo es un **recurso** con su URL (\`/v1/solicitudes\` es la colección y \`/v1/solicitudes/2\` una solicitud), y se maneja con los **métodos** de HTTP:

| Método | Para qué | Respuesta típica |
|---|---|---|
| GET | Leer | 200 |
| POST | Crear en una colección | **201 Created** + cabecera **Location** |
| PUT | **Sustituir** el recurso entero | 200 |
| PATCH | Cambiar **algunos** campos | 200 |
| DELETE | Borrar | **204 No Content** |

Un método es **seguro** si no cambia nada (GET, HEAD, OPTIONS) e **idempotente** si repetirlo deja el mismo resultado: **PUT y DELETE son idempotentes pero no seguros**; POST no es ninguna de las dos cosas.

Principios de REST: **sin estado** (*stateless*: cada petición lleva todo lo necesario y el servidor no guarda la sesión del cliente), interfaz uniforme, cliente-servidor, cacheable y en capas. No usa WSDL ni UDDI: eso es de SOAP.

**El cuerpo en JSON**: con curl, \`-d '{"campo": "valor"}'\` y **\`-H "Content-Type: application/json"\`** (si no, curl lo manda como formulario y la API responde **415**). \`--json '…'\` pone las dos cosas de una vez. En Postman sería la opción **raw** con tipo JSON.

**Autenticación con token**: primero se obtiene un **JWT** (*JSON Web Token*: tres partes en Base64 separadas por puntos, cabecera.datos.firma) y después se manda en cada petición con **\`Authorization: Bearer <token>\`**.
- **401 Unauthorized**: no te has identificado (o el token no vale).
- **403 Forbidden**: te has identificado, pero **no tienes permiso**.

Usuarios de la API: **gestor** / **Becas2026** (puede crear, modificar y borrar) y **consulta** / **consulta** (solo leer). El token se pide con \`curl -u usuario:clave -X POST ${API}/v1/token\`; cópialo de la respuesta.`,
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
    body: `Los códigos que más caen, por familias:

- **2xx éxito**: **200** OK, **201** Created (se ha creado: va con Location), **204** No Content (bien, sin cuerpo).
- **3xx redirección**: **301** permanente, **302** temporal, **304** Not Modified (usa tu caché).
- **4xx error del cliente**: **400** petición mal hecha, **401** sin autenticar, **403** sin permiso, **404** no existe, **405** método no permitido, **409** conflicto, **415** tipo de contenido no admitido, **429** demasiadas peticiones (*rate limiting*).
- **5xx error del servidor**: **500** error interno, **502** pasarela incorrecta (el proxy recibe una respuesta mala), **503** servicio no disponible.

Y los métodos: **seguros** (no cambian nada) GET, HEAD y OPTIONS; **idempotentes** (repetirlos da lo mismo) los seguros más **PUT** y **DELETE**; ni lo uno ni lo otro, **POST** (y PATCH no se garantiza).`,
    objectives: [drillGoal('http-codigo', 5, 'Acierta 5 códigos a partir de la situación'), drillGoal('http-significado', 3, 'Elige la respuesta correcta en 3 situaciones'), drillGoal('http-metodo', 3, 'Clasifica 3 métodos')],
    hints: ['4xx: el cliente lo ha hecho mal. 5xx: ha fallado el servidor.', '401: ¿quién eres? 403: sé quién eres, pero no puedes.'],
  },
  {
    id: 'sw-cabeceras',
    type: 'terminal',
    title: 'Cabeceras: caché, cookies, CORS y límites',
    summary: 'ETag y 304, Set-Cookie con HttpOnly, Secure y SameSite, la petición previa de CORS, el 429 y la documentación OpenAPI.',
    exam: ['tai2022-S1R2', 'tai2025X-P76', 'tai2025X-S1-20', 'tai2025X-S1-19', 'tai2024A-S1R4'],
    body: `Las **cabeceras** llevan casi toda la «inteligencia» de HTTP.

**Caché condicional**: la respuesta trae un **ETag** (una huella de la versión). La siguiente vez el cliente manda \`If-None-Match: "<etag>"\` y, si no ha cambiado, el servidor contesta **304 Not Modified** sin cuerpo. \`Cache-Control\` dice cuánto se puede guardar (\`no-store\`, \`no-cache\`, \`max-age=600\`…).

**Cookies**: el servidor las crea con **Set-Cookie** y el navegador las devuelve en **Cookie**. Sus atributos de seguridad:
- **HttpOnly**: JavaScript no puede leerla (\`document.cookie\`), lo que mitiga el robo de sesiones por **XSS**.
- **Secure**: solo viaja por HTTPS.
- **SameSite** (\`Strict\`, \`Lax\` o \`None\`): el navegador solo la envía si la petición se origina en el **mismo sitio**, lo que protege del **CSRF**.

**CORS** (*Cross-Origin Resource Sharing*): un navegador no deja que el JavaScript de una web llame a la API de **otro origen** salvo que esa API lo permita. Para peticiones «no simples» manda antes una **petición previa** (*preflight*) con **OPTIONS** y la cabecera \`Origin\`, y el servidor responde con \`Access-Control-Allow-Origin\`, \`-Methods\` y \`-Headers\`. Se configura en el **backend**. (Solo afecta a los navegadores: curl no lo comprueba.)

**Límite de peticiones** (*rate limiting*): para frenar abusos y denegaciones de servicio, la API corta con **429 Too Many Requests** y \`Retry-After\`.

**OpenAPI** (antes Swagger) describe una API REST en un fichero **YAML o JSON**: rutas, métodos, parámetros, respuestas y seguridad. A partir de él se genera documentación interactiva, clientes y pruebas. Es al mundo REST lo que el WSDL a SOAP.

Y **HSTS** (\`Strict-Transport-Security\`) obliga al navegador a usar siempre HTTPS con ese dominio.`,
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
    body: `**SOAP** (la versión vigente es la **1.2**, de 2003, revisada en 2007) intercambia mensajes **XML**. Cada mensaje es un **sobre** (\`Envelope\`) con una **cabecera** opcional (\`Header\`: seguridad, direccionamiento…) y un **cuerpo** (\`Body\`) con la operación y sus datos. En SOAP 1.2 se envía con \`Content-Type: application/soap+xml\`; en 1.1 era \`text/xml\` más la cabecera \`SOAPAction\`.

Si algo va mal, el servidor responde con un **SOAP Fault**: un \`Body\` con \`Code\` (Sender si la culpa es del cliente, Receiver si es del servidor) y \`Reason\`.

El **WSDL** (*Web Services Description Language*) es el **contrato** del servicio, en XML: qué **operaciones** ofrece (\`portType\` en WSDL 1.1, \`interface\` en 2.0), qué mensajes recibe y devuelve (con sus tipos en XSD), cómo se transporta (\`binding\`) y **dónde** está (\`service\`, con la dirección). Suele publicarse añadiendo \`?wsdl\` a la URL del servicio. A partir de él se **generan** las clases del cliente: en Java con **\`wsimport\`** (\`wsimport -p paquete servicio.wsdl\`) o con **Apache CXF** (\`wsdl2java\`); en .NET con \`dotnet-svcutil\`.

La familia de estándares **WS**, casi toda de **OASIS**:
- **WS-Security**: firma y cifra los mensajes, y lleva credenciales (un \`UsernameToken\`, un certificado X.509, un token SAML) en la cabecera \`wsse:Security\`.
- **WS-SecureConversation**: establece un contexto de seguridad para varios mensajes. **WS-Trust**: emite y valida tokens. **WS-Policy**: describe requisitos.
- **WS-ReliableMessaging** (entrega garantizada) y **WS-Addressing** (a quién va el mensaje).
- **MTOM** y **XOP** (*XML-binary Optimized Packaging*): envían ficheros binarios fuera del XML, en un **paquete XOP**, en vez de inflarlos en Base64.
- Para publicar y descubrir servicios: **UDDI** (un registro central) y **WSIL** (un método alternativo, más ligero: cada sitio publica su propia lista).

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
    body: `**HTTPS** es HTTP dentro de un canal **TLS** (*Transport Layer Security*, el sucesor de **SSL**), por el puerto **443**. TLS da **confidencialidad** (cifrado), **integridad** y **autenticación del servidor** con su certificado.

**El handshake de TLS 1.3**:
1. El cliente manda **ClientHello**: versiones y cifrados que admite, y ya su parte del intercambio de claves.
2. El servidor responde **ServerHello** con lo elegido y, ya cifrado, su **certificado**, la prueba de que tiene la clave privada (**CertificateVerify**) y **Finished**.
3. El cliente comprueba el certificado y manda su **Finished**. A partir de ahí, los datos van cifrados con claves de sesión simétricas.

TLS 1.3 completa el handshake en **un solo viaje de ida y vuelta (1-RTT)**, frente a los dos de TLS 1.2, y puede reanudar sesiones con **0-RTT**. Además quitó los algoritmos inseguros. **TLS 1.3** (RFC 8446, 2018) es la última versión; **TLS 1.2** es el **mínimo aceptable**, y SSL 2.0/3.0, TLS 1.0 y 1.1 están **prohibidos** (el CCN y el RFC 8996 los dan por obsoletos).

**El certificado** (X.509) dice de quién es la **clave pública** (\`subject\` y los nombres de \`subjectAltName\`), quién lo firma (\`issuer\`, una **autoridad de certificación**) y cuándo vale (\`notBefore\` y \`notAfter\`). El navegador usa esa **clave pública** del servidor para comprobar que habla con quien dice y para acordar las claves de sesión. La firma se comprueba subiendo por la **cadena de confianza** hasta una autoridad raíz que el sistema ya conoce.

Si el certificado ha **caducado**, no es de ese nombre o no lo firma nadie de confianza, el cliente corta la conexión. \`curl -k\` se salta la comprobación: solo para hacer pruebas, nunca en producción.

Las herramientas:
- \`curl -v https://…\`: el handshake completo y el certificado.
- \`openssl s_client -connect host:443\`: la cadena de certificados, la versión y el cifrado. Con \`-tls1_1\`, \`-tls1_2\`… se fuerza una versión.
- \`openssl x509 -noout -subject -issuer -dates\`: lee un certificado (de un fichero con \`-in\` o por una tubería).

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
    body: `El **DNS** traduce nombres (\`api.becas.example\`) en direcciones IP, y guarda más datos de cada dominio en **registros**:

| Registro | Qué guarda |
|---|---|
| **A** | La dirección **IPv4** de un nombre |
| **AAAA** | La dirección **IPv6** |
| **CNAME** | Un **alias**: este nombre es otro nombre |
| **MX** | Los servidores de **correo** del dominio, con su prioridad (menor número, más preferencia) |
| **NS** | Los **servidores de nombres** que tienen la zona |
| **SOA** | El inicio de la autoridad de la zona: servidor primario, correo del responsable, **número de serie** y tiempos de refresco, reintento y caducidad |
| **TXT** | Texto libre: se usa para **SPF** (qué servidores pueden enviar correo del dominio), **DMARC**, verificaciones… |
| **PTR** | La resolución **inversa**: de IP a nombre |

DNS usa el puerto **53**, sobre **UDP** las consultas normales y **TCP** las transferencias de zona y las respuestas grandes. En el modelo TCP/IP es un protocolo de **soporte** (lo usan otras aplicaciones), a diferencia de los de **usuario** como FTP o HTTP. **DNSSEC** firma las respuestas para que no se puedan falsificar.

\`dig\` es la herramienta para consultarlo: \`dig nombre tipo\` (por ejemplo \`dig becas.example MX\`) muestra la pregunta, la respuesta y su **TTL** (cuánto tiempo se puede guardar en caché). Con \`+short\`, solo los valores. \`host -t MX becas.example\` da lo mismo en una línea.`,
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
    body: `**Origen**: Internet nace de **ARPANET** (1969), la red del Departamento de Defensa de EE. UU. En 1983 adopta **TCP/IP**; en 1989-1991 Tim Berners-Lee crea la **web** (HTTP, HTML y las URL) en el CERN.

**Quién la gobierna** (nadie la «posee», pero hay organismos):
- **IETF** (*Internet Engineering Task Force*): crea los **estándares** de los protocolos de Internet (TCP/IP, HTTP, TLS, DNS…), que se publican como **RFC** (*Request for Comments*). Es abierto: cualquiera puede participar.
- **W3C**: los estándares de la **web** (HTML, CSS, XML, WCAG…). El **WHATWG** mantiene el HTML vivo.
- **ICANN**: coordina los **nombres de dominio** y las direcciones; la **IANA**, que depende de ella, asigna los bloques de IP, los números de puerto y la zona raíz del DNS.
- **ISOC** (*Internet Society*): la asociación que da cobijo al IETF.

**Servicios principales**: la web (HTTP/HTTPS), el correo (**SMTP** para enviar, **IMAP** y **POP3** para leer), la transferencia de ficheros (**FTP**, **SFTP**), el DNS, la mensajería y la voz sobre IP.

**FTP** usa dos conexiones: **21** para las órdenes y **20** para los datos (modo **activo**: el servidor abre la conexión de datos hacia el cliente; en modo **pasivo** la abre el cliente, que es lo que funciona detrás de un cortafuegos). Tiene dos **tipos de transferencia**: **ASCII**, para texto plano (convierte los saltos de línea entre sistemas), y **binario** (*image*), que copia los bytes tal cual: imágenes, ejecutables, comprimidos. Va **sin cifrar**: se sustituye por **SFTP** (sobre SSH) o **FTPS** (sobre TLS).

**Proxy y caché**: un **proxy** hace las peticiones en nombre de los usuarios; si además guarda copias (**proxy-caché**) ahorra ancho de banda y acelera la navegación. El más conocido es **Squid** (HTTP, HTTPS, FTP). Un **proxy inverso** (nginx, HAProxy) está delante de los servidores web: reparte la carga, termina TLS y protege.

**La evolución de HTTP**: 0.9 (1991), **1.0** (1996), **1.1** (1997: conexiones persistentes, cabecera Host obligatoria), **HTTP/2** (2015: binario, multiplexado, compresión de cabeceras) y **HTTP/3** (2022: sobre **QUIC** y UDP).`,
    quiz: [
      { q: 'El IETF es…', options: ['El organismo que asigna los nombres de dominio', 'Un organismo creador de estándares de Internet, que se publican como RFC', 'El consorcio que define HTML y CSS', 'Una empresa proveedora de acceso a Internet'], answer: 1, why: 'El IETF crea los estándares de los protocolos de Internet (RFC). HTML y CSS son del W3C y los dominios, de ICANN/IANA.' },
      { q: 'En FTP, el tipo de transferencia ASCII es adecuado para…', options: ['Imágenes', 'Ficheros ejecutables', 'Ficheros de texto plano', 'Ficheros comprimidos'], answer: 2, why: 'ASCII convierte los finales de línea; para todo lo demás se usa el modo binario, que copia los bytes sin tocarlos.' },
      { q: '¿Qué software es un servidor proxy-caché para HTTP, HTTP/2 y HTTPS?', options: ['Squid', 'Bind', 'Postfix', 'Samba'], answer: 0, why: 'Squid. Bind es un servidor DNS, Postfix de correo y Samba comparte ficheros con Windows.' },
      { q: 'En el modelo TCP/IP, la diferencia entre FTP y DNS es que…', options: ['FTP es un protocolo de usuario y DNS uno de soporte', 'Los dos son de soporte', 'DNS es de usuario y FTP de soporte', 'FTP va sobre UDP y DNS sobre TCP siempre'], answer: 0, why: 'FTP lo usa directamente el usuario para transferir ficheros; DNS es un servicio de soporte que usan otras aplicaciones.' },
      { q: 'HTTP/3 funciona sobre…', options: ['TCP', 'QUIC, que va sobre UDP', 'SCTP', 'IPsec'], answer: 1, why: 'HTTP/3 usa QUIC, un transporte sobre UDP con TLS 1.3 integrado.' },
      { q: '¿Qué organismo asigna los números de puerto y los bloques de direcciones IP?', options: ['El W3C', 'La IANA', 'El IETF', 'El ETSI'], answer: 1, why: 'La IANA (bajo la ICANN) asigna puertos, bloques de IP y gestiona la zona raíz del DNS.' },
    ],
  },
];
