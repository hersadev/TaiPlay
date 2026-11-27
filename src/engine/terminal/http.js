// Servicios web simulados para la terminal: una API REST de becas
// (api.becas.example), su web (www.becas.example), un servicio SOAP de
// notificaciones (soap.notifica.example) y un servidor antiguo con el
// certificado caducado (antiguo.becas.example). Y el curl que habla con
// ellos: métodos, cabeceras, cuerpo, -u, --json, -i, -I, -v (con el
// handshake de TLS), -L, -o, -w y los límites de versión de TLS.
//
// Cada petición queda en sh.http.requests para los validadores:
//   { method, scheme, host, path, query, reqHeaders, status, respHeaders, body, flags }

import { parseMarkup, elements, textOf } from '../web/markup.js';
import { CERTS, tlsVersionOk, certExpired } from './tls.js';

export const HTTP_MANUAL = {
  curl: 'curl [opciones] URL — hace peticiones HTTP. -X método (GET, POST, PUT, PATCH, DELETE, OPTIONS), -H "Cabecera: valor", -d datos (o -d @fichero), --json datos (pone Content-Type y Accept JSON), -u usuario:clave (autenticación básica), -i muestra las cabeceras de la respuesta, -I solo las cabeceras (HEAD), -v todo el detalle (TLS, petición y respuesta), -L sigue las redirecciones, -k no comprueba el certificado, -o fichero guarda el cuerpo, -w "%{http_code}" escribe el código, --tls-max 1.1 limita la versión de TLS.',
};

// ── Utilidades ─────────────────────────────────────────────────────────

const REASONS = {
  200: 'OK', 201: 'Created', 204: 'No Content', 301: 'Moved Permanently', 302: 'Found', 304: 'Not Modified',
  400: 'Bad Request', 401: 'Unauthorized', 403: 'Forbidden', 404: 'Not Found', 405: 'Method Not Allowed', 406: 'Not Acceptable',
  409: 'Conflict', 415: 'Unsupported Media Type', 422: 'Unprocessable Content', 429: 'Too Many Requests',
  500: 'Internal Server Error', 502: 'Bad Gateway', 503: 'Service Unavailable',
};
export const reason = (code) => REASONS[code] ?? '';

export function b64encode(text) {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}
export function b64decode(b64) {
  const bin = atob(b64);
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}
const b64url = (text) => b64encode(text).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');

const json = (status, data, headers = []) => ({ status, headers: [['content-type', 'application/json'], ...headers], body: JSON.stringify(data, null, 2) + '\n' });
const err = (status, message, headers = []) => json(status, { error: reason(status), mensaje: message }, headers);

// Hash pequeño para los ETag (no hace falta criptografía aquí).
function etagOf(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0;
  return `"${h.toString(16)}"`;
}

// ── Estado de los servicios (uno por terminal) ─────────────────────────

const USERS = { gestor: { pass: 'Becas2026', rol: 'gestor' }, consulta: { pass: 'consulta', rol: 'lector' } };

export function httpState(sh) {
  sh.http ??= {
    requests: [],
    seq: 0,
    api: {
      nextId: 4,
      solicitudes: [
        { id: 1, dni: '12345678Z', nombre: 'Ana Ruiz', beca: 'general', estado: 'CONCEDIDA' },
        { id: 2, dni: '87654321X', nombre: 'Luis Gil', beca: 'movilidad', estado: 'PENDIENTE' },
        { id: 3, dni: '11223344B', nombre: 'Eva Sanz', beca: 'general', estado: 'DENEGADA' },
      ],
      tokens: {},
      hits: 0,
    },
  };
  return sh.http;
}

// ── La API REST ────────────────────────────────────────────────────────

const ORIGIN_OK = 'https://www.becas.example';
const CAMPOS = ['dni', 'nombre', 'beca'];
const BECAS = ['general', 'movilidad', 'excelencia'];
const ESTADOS = ['PENDIENTE', 'CONCEDIDA', 'DENEGADA'];

function makeToken(sh, user) {
  const st = httpState(sh);
  st.seq++;
  const head = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = b64url(JSON.stringify({ sub: user, rol: USERS[user].rol, iat: 1795766400 + st.seq * 60, exp: 1795770000 + st.seq * 60 }));
  const sig = b64url(`firma-${user}-${st.seq}`).slice(0, 22);
  const token = `${head}.${body}.${sig}`;
  st.api.tokens[token] = { user, rol: USERS[user].rol };
  return token;
}

function bearer(sh, req) {
  const h = req.headers.authorization ?? '';
  const m = /^Bearer\s+(\S+)$/i.exec(h);
  if (!m) return { error: err(401, 'Hace falta un token: añade la cabecera «Authorization: Bearer <token>» (consíguelo con POST /v1/token)', [['www-authenticate', 'Bearer realm="becas"']]) };
  const t = httpState(sh).api.tokens[m[1]];
  if (!t) return { error: err(401, 'El token no es válido o ha caducado', [['www-authenticate', 'Bearer realm="becas", error="invalid_token"']]) };
  return { user: t };
}

function needJson(req) {
  const ct = (req.headers['content-type'] ?? '').split(';')[0].trim().toLowerCase();
  if (ct !== 'application/json') return { error: err(415, `El cuerpo tiene que ir en JSON con la cabecera «Content-Type: application/json» (ha llegado ${ct ? `«${ct}»` : 'sin Content-Type'})`) };
  try {
    const data = JSON.parse(req.body || 'null');
    if (!data || typeof data !== 'object' || Array.isArray(data)) return { error: err(400, 'Se esperaba un objeto JSON: {"campo": "valor", …}') };
    return { data };
  } catch {
    return { error: err(400, 'El JSON está mal formado (revisa las comillas dobles y las comas)') };
  }
}

function validate(data, partial) {
  const missing = partial ? [] : CAMPOS.filter((k) => !data[k]);
  if (missing.length) return `Faltan campos obligatorios: ${missing.join(', ')}`;
  if (data.dni !== undefined && !/^\d{8}[A-Z]$/.test(data.dni)) return 'El dni debe tener 8 cifras y una letra mayúscula';
  if (data.beca !== undefined && !BECAS.includes(data.beca)) return `La beca debe ser una de: ${BECAS.join(', ')}`;
  if (data.estado !== undefined && !ESTADOS.includes(data.estado)) return `El estado debe ser uno de: ${ESTADOS.join(', ')}`;
  const extra = Object.keys(data).filter((k) => ![...CAMPOS, 'estado', 'id'].includes(k));
  if (extra.length) return `Campos desconocidos: ${extra.join(', ')}`;
  return null;
}

const OPENAPI_YAML = `openapi: 3.0.3
info:
  title: API de becas
  version: 1.0.0
servers:
  - url: https://api.becas.example/v1
paths:
  /token:
    post:
      summary: Obtiene un token (autenticación básica)
      responses:
        '200': { description: Token JWT }
        '401': { description: Credenciales incorrectas }
  /solicitudes:
    get:
      summary: Lista las solicitudes (filtro opcional ?estado=)
      responses:
        '200': { description: Lista de solicitudes }
    post:
      summary: Da de alta una solicitud
      security: [ { bearerAuth: [] } ]
      requestBody:
        content:
          application/json:
            schema: { $ref: '#/components/schemas/Solicitud' }
      responses:
        '201': { description: Creada (cabecera Location) }
        '400': { description: Datos no válidos }
        '401': { description: Sin token }
        '403': { description: Sin permiso }
        '415': { description: El cuerpo no es JSON }
  /solicitudes/{id}:
    get: { summary: Una solicitud, responses: { '200': { description: OK }, '404': { description: No existe } } }
    put: { summary: Sustituye la solicitud entera, responses: { '200': { description: OK } } }
    patch: { summary: Cambia algunos campos, responses: { '200': { description: OK } } }
    delete: { summary: Borra la solicitud, responses: { '204': { description: Borrada } } }
components:
  securitySchemes:
    bearerAuth: { type: http, scheme: bearer, bearerFormat: JWT }
  schemas:
    Solicitud:
      type: object
      required: [dni, nombre, beca]
      properties:
        dni: { type: string, pattern: '^[0-9]{8}[A-Z]$' }
        nombre: { type: string }
        beca: { type: string, enum: [general, movilidad, excelencia] }
        estado: { type: string, enum: [PENDIENTE, CONCEDIDA, DENEGADA] }
`;

function openapiJson() {
  // La misma especificación en JSON (resumida): OpenAPI admite los dos formatos.
  return { openapi: '3.0.3', info: { title: 'API de becas', version: '1.0.0' }, servers: [{ url: 'https://api.becas.example/v1' }], paths: { '/token': { post: {} }, '/solicitudes': { get: {}, post: {} }, '/solicitudes/{id}': { get: {}, put: {}, patch: {}, delete: {} } } };
}

function apiHandler(sh, req) {
  const st = httpState(sh).api;
  const { method, path, query } = req;
  const allow = (methods) => [['allow', methods.join(', ')]];
  const notAllowed = (methods) => err(405, `El método ${method} no está permitido en ${path}. Se permiten: ${methods.join(', ')}`, allow(methods));
  if (path === '/' || path === '/v1' || path === '/v1/') return json(200, { servicio: 'API de becas', version: '1.0.0', documentacion: '/v1/openapi.yaml', recursos: ['/v1/token', '/v1/solicitudes', '/v1/estadisticas', '/v1/informes'] });
  if (path === '/v1/openapi.yaml') return { status: 200, headers: [['content-type', 'application/yaml']], body: OPENAPI_YAML };
  if (path === '/v1/openapi.json') return json(200, openapiJson());

  if (path === '/v1/token') {
    if (method !== 'POST') return notAllowed(['POST']);
    const m = /^Basic\s+(\S+)$/i.exec(req.headers.authorization ?? '');
    if (!m) return err(401, 'Identifícate con autenticación básica: curl -u usuario:clave', [['www-authenticate', 'Basic realm="becas"']]);
    let user = '';
    let pass = '';
    try {
      [user, pass] = b64decode(m[1]).split(':');
    } catch {
      return err(400, 'La cabecera Authorization no está bien codificada en Base64');
    }
    if (!USERS[user] || USERS[user].pass !== pass) return err(401, 'Usuario o contraseña incorrectos', [['www-authenticate', 'Basic realm="becas"']]);
    const token = makeToken(sh, user);
    return json(200, { access_token: token, token_type: 'Bearer', expires_in: 3600, rol: USERS[user].rol }, [['set-cookie', `sesion=${token.slice(-12)}; Path=/; Max-Age=3600; Secure; HttpOnly; SameSite=Strict`], ['cache-control', 'no-store']]);
  }

  if (path === '/v1/estadisticas') {
    if (method !== 'GET' && method !== 'HEAD') return notAllowed(['GET']);
    st.hits++;
    const limit = 3;
    const remaining = Math.max(0, limit - st.hits);
    const rl = [['x-ratelimit-limit', String(limit)], ['x-ratelimit-remaining', String(remaining)]];
    if (st.hits > limit) return err(429, `Has superado el límite de ${limit} peticiones por minuto. Vuelve a intentarlo dentro de 60 segundos`, [['retry-after', '60'], ...rl]);
    const by = Object.fromEntries(ESTADOS.map((e) => [e, st.solicitudes.filter((s) => s.estado === e).length]));
    return json(200, { total: st.solicitudes.length, porEstado: by }, rl);
  }

  if (path === '/v1/informes') return err(503, 'El servicio de informes está en mantenimiento', [['retry-after', '3600']]);

  if (path === '/v1/solicitudes') {
    if (method === 'OPTIONS') {
      const origin = req.headers.origin;
      const base = [['allow', 'GET, POST, OPTIONS']];
      if (!origin) return { status: 204, headers: base, body: '' };
      if (origin !== ORIGIN_OK) return { status: 204, headers: [...base, ['vary', 'Origin']], body: '' };
      return {
        status: 204,
        headers: [...base, ['access-control-allow-origin', ORIGIN_OK], ['access-control-allow-methods', 'GET, POST'], ['access-control-allow-headers', 'Authorization, Content-Type'], ['access-control-max-age', '600'], ['vary', 'Origin']],
        body: '',
      };
    }
    if (method === 'GET' || method === 'HEAD') {
      const list = query.estado ? st.solicitudes.filter((s) => s.estado === query.estado.toUpperCase()) : st.solicitudes;
      const r = json(200, list);
      const tag = etagOf(r.body);
      const cors = req.headers.origin === ORIGIN_OK ? [['access-control-allow-origin', ORIGIN_OK], ['vary', 'Origin']] : [];
      if (req.headers['if-none-match'] === tag) return { status: 304, headers: [['etag', tag], ['cache-control', 'no-cache']], body: '' };
      r.headers.push(['etag', tag], ['cache-control', 'no-cache'], ...cors);
      return r;
    }
    if (method === 'POST') {
      const auth = bearer(sh, req);
      if (auth.error) return auth.error;
      if (auth.user.rol !== 'gestor') return err(403, `El usuario «${auth.user.user}» tiene el rol «${auth.user.rol}»: puede consultar, pero no dar de alta`);
      const body = needJson(req);
      if (body.error) return body.error;
      const bad = validate(body.data, false);
      if (bad) return err(400, bad);
      if (st.solicitudes.some((s) => s.dni === body.data.dni && s.beca === body.data.beca)) return err(409, `Ya hay una solicitud de la beca ${body.data.beca} para el DNI ${body.data.dni}`);
      const nueva = { id: st.nextId++, dni: body.data.dni, nombre: body.data.nombre, beca: body.data.beca, estado: 'PENDIENTE', creadaPor: auth.user.user };
      st.solicitudes.push(nueva);
      return json(201, nueva, [['location', `/v1/solicitudes/${nueva.id}`]]);
    }
    return notAllowed(['GET', 'POST', 'OPTIONS']);
  }

  const one = /^\/v1\/solicitudes\/([^/]+)$/.exec(path);
  if (one) {
    const id = Number(one[1]);
    const idx = st.solicitudes.findIndex((s) => s.id === id);
    const methods = ['GET', 'PUT', 'PATCH', 'DELETE'];
    if (!methods.includes(method) && method !== 'HEAD') return notAllowed(methods);
    if (method === 'GET' || method === 'HEAD') return idx < 0 ? err(404, `No existe la solicitud ${one[1]}`) : json(200, st.solicitudes[idx]);
    const auth = bearer(sh, req);
    if (auth.error) return auth.error;
    if (auth.user.rol !== 'gestor') return err(403, `El usuario «${auth.user.user}» tiene el rol «${auth.user.rol}»: no puede modificar ni borrar`);
    if (idx < 0) return err(404, `No existe la solicitud ${one[1]}`);
    if (method === 'DELETE') {
      st.solicitudes.splice(idx, 1);
      return { status: 204, headers: [], body: '' };
    }
    const body = needJson(req);
    if (body.error) return body.error;
    const bad = validate(body.data, method === 'PATCH');
    if (bad) return err(400, method === 'PUT' ? `${bad}. Ojo: PUT sustituye el recurso entero; para cambiar solo algunos campos usa PATCH` : bad);
    const cur = st.solicitudes[idx];
    const upd = method === 'PUT' ? { id, dni: body.data.dni, nombre: body.data.nombre, beca: body.data.beca, estado: body.data.estado ?? 'PENDIENTE' } : { ...cur, ...body.data, id };
    st.solicitudes[idx] = upd;
    return json(200, upd);
  }
  return err(404, `No existe el recurso ${path}`);
}

// ── El servicio SOAP de notificaciones ─────────────────────────────────

const SOAP12 = 'http://www.w3.org/2003/05/soap-envelope';
const NS = 'http://notifica.example/ws';

export const WSDL = `<?xml version="1.0" encoding="UTF-8"?>
<definitions name="NotificaService"
    targetNamespace="${NS}"
    xmlns="http://schemas.xmlsoap.org/wsdl/"
    xmlns:soap12="http://schemas.xmlsoap.org/wsdl/soap12/"
    xmlns:tns="${NS}"
    xmlns:xsd="http://www.w3.org/2001/XMLSchema">
  <types>
    <xsd:schema targetNamespace="${NS}">
      <xsd:element name="consultarEstado">
        <xsd:complexType><xsd:sequence>
          <xsd:element name="identificador" type="xsd:string"/>
        </xsd:sequence></xsd:complexType>
      </xsd:element>
      <xsd:element name="consultarEstadoResponse">
        <xsd:complexType><xsd:sequence>
          <xsd:element name="estado" type="xsd:string"/>
          <xsd:element name="fecha" type="xsd:dateTime"/>
        </xsd:sequence></xsd:complexType>
      </xsd:element>
    </xsd:schema>
  </types>
  <message name="consultarEstadoRequest"><part name="parameters" element="tns:consultarEstado"/></message>
  <message name="consultarEstadoResponse"><part name="parameters" element="tns:consultarEstadoResponse"/></message>
  <portType name="NotificaPortType">
    <operation name="consultarEstado">
      <input message="tns:consultarEstadoRequest"/>
      <output message="tns:consultarEstadoResponse"/>
    </operation>
  </portType>
  <binding name="NotificaBinding" type="tns:NotificaPortType">
    <soap12:binding style="document" transport="http://schemas.xmlsoap.org/soap/http"/>
    <operation name="consultarEstado">
      <soap12:operation soapAction="${NS}/consultarEstado"/>
      <input><soap12:body use="literal"/></input>
      <output><soap12:body use="literal"/></output>
    </operation>
  </binding>
  <service name="NotificaService">
    <port name="NotificaPort" binding="tns:NotificaBinding">
      <soap12:address location="https://soap.notifica.example/ws"/>
    </port>
  </service>
</definitions>
`;

const NOTIFICACIONES = { 'NOT-2026-0042': { estado: 'ENTREGADA', fecha: '2026-11-20T10:15:00+01:00' }, 'NOT-2026-0043': { estado: 'PENDIENTE', fecha: '2026-11-26T09:00:00+01:00' } };

const soapFault = (code, text) => ({
  status: code === 'soap:Sender' ? 400 : 500,
  headers: [['content-type', 'application/soap+xml; charset=utf-8']],
  body: `<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="${SOAP12}">
  <soap:Body>
    <soap:Fault>
      <soap:Code><soap:Value>${code}</soap:Value></soap:Code>
      <soap:Reason><soap:Text xml:lang="es">${text}</soap:Text></soap:Reason>
    </soap:Fault>
  </soap:Body>
</soap:Envelope>
`,
});

function soapHandler(sh, req) {
  if (req.path !== '/ws') return { status: 404, headers: [['content-type', 'text/plain']], body: 'No encontrado\n' };
  if (req.method === 'GET') {
    if ('wsdl' in req.query) return { status: 200, headers: [['content-type', 'text/xml; charset=utf-8']], body: WSDL };
    return { status: 200, headers: [['content-type', 'text/plain; charset=utf-8']], body: 'NotificaService. La descripción del servicio está en ?wsdl\n' };
  }
  if (req.method !== 'POST') return { status: 405, headers: [['allow', 'GET, POST']], body: '' };
  const ct = (req.headers['content-type'] ?? '').toLowerCase();
  if (!ct.startsWith('application/soap+xml') && !ct.startsWith('text/xml'))
    return soapFault('soap:Sender', `SOAP 1.2 se envía con «Content-Type: application/soap+xml» (ha llegado ${ct ? `«${ct}»` : 'sin Content-Type'})`);
  const { doc, errors } = parseMarkup(req.body ?? '', { xml: true });
  if (errors.length) return soapFault('soap:Sender', `El XML no está bien formado: ${errors[0].msg}`);
  const els = elements(doc);
  const env = els[0];
  if (!env || env.tag.split(':').pop() !== 'Envelope') return soapFault('soap:Sender', 'Falta el sobre: el elemento raíz tiene que ser soap:Envelope');
  const sec = els.find((e) => e.tag.split(':').pop() === 'Security');
  if (!sec) return soapFault('soap:Sender', 'Falta la cabecera WS-Security (wsse:Security) con las credenciales');
  const op = els.find((e) => e.tag.split(':').pop() === 'consultarEstado');
  if (!op) return soapFault('soap:Sender', 'La operación no existe: mira las operaciones del WSDL (consultarEstado)');
  const idEl = els.find((e) => e.tag.split(':').pop() === 'identificador');
  const id = idEl ? textOf(idEl).trim() : '';
  const n = NOTIFICACIONES[id];
  if (!n) return soapFault('soap:Sender', `No existe la notificación «${id}»`);
  return {
    status: 200,
    headers: [['content-type', 'application/soap+xml; charset=utf-8']],
    body: `<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="${SOAP12}" xmlns:not="${NS}">
  <soap:Body>
    <not:consultarEstadoResponse>
      <not:estado>${n.estado}</not:estado>
      <not:fecha>${n.fecha}</not:fecha>
    </not:consultarEstadoResponse>
  </soap:Body>
</soap:Envelope>
`,
  };
}

// ── Sitios ─────────────────────────────────────────────────────────────

const page = (title, text) => ({ status: 200, headers: [['content-type', 'text/html; charset=utf-8']], body: `<!DOCTYPE html>\n<html lang="es"><head><title>${title}</title></head><body><h1>${title}</h1><p>${text}</p></body></html>\n` });

export const SITES = {
  'api.becas.example': { ip: '203.0.113.10', handler: apiHandler, server: 'nginx/1.26.2' },
  'www.becas.example': { ip: '203.0.113.11', handler: () => page('Becas de estudio', 'La web llama a la API de becas desde el navegador.'), server: 'nginx/1.26.2' },
  'soap.notifica.example': { ip: '198.51.100.20', handler: soapHandler, server: 'Apache-Coyote/1.1' },
  'antiguo.becas.example': { ip: '203.0.113.30', handler: () => page('Portal antiguo de becas', 'Este portal ya no se mantiene.'), server: 'Apache/2.2.15' },
};

// ── curl ───────────────────────────────────────────────────────────────

const WITH_VALUE = new Set(['-X', '--request', '-H', '--header', '-d', '--data', '--data-raw', '--data-binary', '--data-urlencode', '--json', '-u', '--user', '-o', '--output', '-w', '--write-out', '-A', '--user-agent', '-b', '--cookie', '--tls-max', '-e', '--referer']);
const SHORT_VALUE = new Set(['X', 'H', 'd', 'u', 'o', 'w', 'A', 'b', 'e']);

function parseCurl(argv) {
  const o = { headers: [], data: [], flags: new Set(), url: null };
  const take = (name, v) => {
    if (name === '-X' || name === '--request') o.method = v.toUpperCase();
    else if (name === '-H' || name === '--header') o.headers.push(v);
    else if (['-d', '--data', '--data-raw', '--data-binary', '--data-urlencode'].includes(name)) o.data.push({ v, raw: name === '--data-raw' });
    else if (name === '--json') {
      o.data.push({ v, raw: false });
      o.json = true;
    } else if (name === '-u' || name === '--user') o.user = v;
    else if (name === '-o' || name === '--output') o.output = v;
    else if (name === '-w' || name === '--write-out') o.writeOut = v;
    else if (name === '-A' || name === '--user-agent') o.agent = v;
    else if (name === '-b' || name === '--cookie') o.cookie = v;
    else if (name === '--tls-max') o.tlsMax = v;
    else if (name === '-e' || name === '--referer') o.referer = v;
  };
  for (let i = 1; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const eq = a.indexOf('=');
      const name = eq > 0 ? a.slice(0, eq) : a;
      if (WITH_VALUE.has(name)) take(name, eq > 0 ? a.slice(eq + 1) : argv[++i] ?? '');
      else o.flags.add(name);
    } else if (a.startsWith('-') && a.length > 1) {
      for (let j = 1; j < a.length; j++) {
        const c = a[j];
        if (SHORT_VALUE.has(c)) {
          take(`-${c}`, a.slice(j + 1) || argv[++i] || '');
          break;
        }
        o.flags.add(`-${c}`);
      }
    } else o.url ??= a;
  }
  const f = o.flags;
  o.include = f.has('-i') || f.has('--include');
  o.head = f.has('-I') || f.has('--head');
  o.verbose = f.has('-v') || f.has('--verbose');
  o.insecure = f.has('-k') || f.has('--insecure');
  o.location = f.has('-L') || f.has('--location');
  o.http11 = f.has('--http1.1');
  o.tlsMin = f.has('--tlsv1.3') ? '1.3' : f.has('--tlsv1.2') ? '1.2' : f.has('--tlsv1.1') ? '1.1' : f.has('--tlsv1.0') || f.has('--tlsv1') ? '1.0' : null;
  return o;
}

const parseUrl = (url) => {
  const m = /^(?:(https?):\/\/)?([^/:?#]+)(?::(\d+))?([^?#]*)(?:\?([^#]*))?/.exec(url);
  if (!m) return null;
  const [, scheme = 'http', host, port, path, qs = ''] = m;
  const query = {};
  for (const part of qs.split('&').filter(Boolean)) {
    const [k, v = ''] = part.split('=');
    query[decodeURIComponent(k)] = decodeURIComponent(v);
  }
  return { scheme, host: host.toLowerCase(), port: Number(port ?? (scheme === 'https' ? 443 : 80)), path: path || '/', qs, query };
};

const titleCase = (k) => k.replace(/(^|-)([a-z])/g, (_, d, c) => d + c.toUpperCase());

function fmtHeaders(res, h2) {
  const lines = [h2 ? `HTTP/2 ${res.status}` : `HTTP/1.1 ${res.status} ${reason(res.status)}`];
  for (const [k, v] of res.headers) lines.push(`${h2 ? k : titleCase(k)}: ${v}`);
  return lines;
}

function tlsLines(site, host, tls) {
  const c = CERTS[host];
  const v = tls.version;
  const out = [];
  out.push(`* ALPN: curl offers ${tls.h2 ? 'h2,' : ''}http/1.1`);
  out.push(`* TLSv${v} (OUT), TLS handshake, Client hello (1):`);
  out.push(`* TLSv${v} (IN), TLS handshake, Server hello (2):`);
  if (v === '1.3') {
    out.push('* TLSv1.3 (IN), TLS handshake, Encrypted Extensions (8):', '* TLSv1.3 (IN), TLS handshake, Certificate (11):', '* TLSv1.3 (IN), TLS handshake, CERT verify (15):', '* TLSv1.3 (IN), TLS handshake, Finished (20):', '* TLSv1.3 (OUT), TLS handshake, Finished (20):');
    out.push('* SSL connection using TLSv1.3 / TLS_AES_256_GCM_SHA384 / X25519 / RSASSA-PSS');
  } else {
    out.push(`* TLSv${v} (IN), TLS handshake, Certificate (11):`, `* TLSv${v} (IN), TLS handshake, Server key exchange (12):`, `* TLSv${v} (IN), TLS handshake, Server finished (14):`, `* TLSv${v} (OUT), TLS handshake, Client key exchange (16):`, `* TLSv${v} (OUT), TLS change cipher, Change cipher spec (1):`, `* TLSv${v} (OUT), TLS handshake, Finished (20):`, `* TLSv${v} (IN), TLS handshake, Finished (20):`);
    out.push(`* SSL connection using TLSv${v} / ECDHE-RSA-AES256-GCM-SHA384`);
  }
  out.push(`* ALPN: server accepted ${tls.h2 ? 'h2' : 'http/1.1'}`, '* Server certificate:', `*  subject: ${c.subject}`, `*  start date: ${c.notBefore}`, `*  expire date: ${c.notAfter}`, `*  subjectAltName: host "${host}" matched cert's "${c.san[0]}"`, `*  issuer: ${c.issuer}`);
  out.push(tls.expired ? '*  SSL certificate verify result: certificate has expired (10), continuing anyway.' : '*  SSL certificate verify ok.');
  return out;
}

// Devuelve null si el host no es uno de los simulados (lo atiende el curl
// de siempre, el de los contenedores y servicios locales).
export function httpCurl(sh, ctx, argv, readFile, writeFile) {
  const o = parseCurl(argv);
  if (!o.url) return null;
  let url = parseUrl(o.url);
  if (!url || !SITES[url.host]) return null;
  const st = httpState(sh);
  const out = [];
  let hops = 0;
  // Cuerpo: -d @fichero lee el fichero; varios -d se juntan con &.
  let body = null;
  if (o.data.length) {
    const parts = [];
    for (const d of o.data) {
      if (d.v.startsWith('@') && !d.raw) {
        const r = readFile(ctx, d.v.slice(1), 'curl');
        if (r.error) return { out: '', err: `Warning: Couldn't read data from file "${d.v.slice(1)}", this makes an empty POST.`, code: 26 };
        parts.push(r.content);
      } else parts.push(d.v);
    }
    body = parts.join('&');
  }
  let method = o.method ?? (o.head ? 'HEAD' : body !== null ? 'POST' : 'GET');
  for (;;) {
    const site = SITES[url.host];
    const https = url.scheme === 'https';
    const h2 = https && !o.http11;
    const verbose = [];
    if (o.verbose) verbose.push(`*   Trying ${site.ip}:${url.port}...`, `* Connected to ${url.host} (${site.ip}) port ${url.port}`);
    // Cualquier puerto que no sea 80 u 443 está cerrado.
    if (url.port !== 80 && url.port !== 443) return { out: verbose.join('\n'), err: `curl: (7) Failed to connect to ${url.host} port ${url.port} after 12 ms: Conexión rehusada`, code: 7 };
    let tls = null;
    if (https) {
      const v = tlsVersionOk(url.host, o.tlsMin, o.tlsMax);
      if (v.error) {
        st.requests.push({ method, scheme: url.scheme, host: url.host, path: url.path, query: url.query, reqHeaders: {}, status: null, tlsError: v.error, flags: o });
        return { out: verbose.join('\n'), err: v.error, code: 35 };
      }
      const expired = certExpired(url.host);
      if (expired && !o.insecure) {
        st.requests.push({ method, scheme: url.scheme, host: url.host, path: url.path, query: url.query, reqHeaders: {}, status: null, certError: true, flags: o });
        return {
          out: o.verbose ? [...verbose, `* TLSv${v.version} (OUT), TLS handshake, Client hello (1):`, `* TLSv${v.version} (IN), TLS handshake, Certificate (11):`, '* SSL certificate problem: certificate has expired'].join('\n') + '\n' : '',
          err: 'curl: (60) SSL certificate problem: certificate has expired\nMore details here: https://curl.se/docs/sslcerts.html\n\ncurl failed to verify the legitimacy of the server and therefore could not\nestablish a secure connection to it. To learn more about this situation and\nhow to fix it, please visit the web page mentioned above.',
          code: 60,
        };
      }
      tls = { version: v.version, h2, expired };
      if (o.verbose) verbose.push(...tlsLines(site, url.host, tls));
    }
    // La petición.
    const headers = { host: url.host, 'user-agent': o.agent ?? 'curl/8.5.0', accept: o.json ? 'application/json' : '*/*' };
    if (o.user) headers.authorization = `Basic ${b64encode(o.user.includes(':') ? o.user : `${o.user}:`)}`;
    if (o.cookie) headers.cookie = o.cookie;
    if (o.referer) headers.referer = o.referer;
    if (body !== null) {
      headers['content-type'] = o.json ? 'application/json' : 'application/x-www-form-urlencoded';
      headers['content-length'] = String(new TextEncoder().encode(body).length);
    }
    for (const h of o.headers) {
      const k = h.indexOf(':');
      if (k < 1) continue;
      const name = h.slice(0, k).trim().toLowerCase();
      const value = h.slice(k + 1).trim();
      if (value) headers[name] = value;
      else delete headers[name];
    }
    const req = { method, scheme: url.scheme, host: url.host, path: url.path, query: url.query, headers, body: body ?? '' };
    let res;
    if (!https && url.host !== 'www.becas.example') {
      res = { status: 301, headers: [['location', `https://${url.host}${url.path}${url.qs ? `?${url.qs}` : ''}`], ['content-type', 'text/html']], body: '<html><head><title>301 Moved Permanently</title></head><body><h1>301 Moved Permanently</h1></body></html>\n' };
    } else res = site.handler(sh, req);
    res.headers = [...res.headers];
    if (res.status !== 204 && res.status !== 304) res.headers.push(['content-length', String(new TextEncoder().encode(res.body).length)]);
    res.headers.unshift(['server', site.server], ['date', 'Fri, 27 Nov 2026 09:00:00 GMT']);
    if (https && url.host === 'api.becas.example') res.headers.push(['strict-transport-security', 'max-age=31536000; includeSubDomains']);
    st.requests.push({ method, scheme: url.scheme, host: url.host, path: url.path, query: url.query, reqHeaders: headers, body: req.body, status: res.status, respHeaders: res.headers, respBody: res.body, tls, flags: o });

    if (o.verbose) {
      if (h2) verbose.push('* using HTTP/2');
      verbose.push(`> ${method} ${url.path}${url.qs ? `?${url.qs}` : ''} ${h2 ? 'HTTP/2' : 'HTTP/1.1'}`);
      for (const [k, v] of Object.entries(headers)) verbose.push(`> ${h2 ? k : titleCase(k)}: ${v}`);
      verbose.push('>');
      if (body !== null) verbose.push(`} [${headers['content-length']} bytes data]`);
      for (const l of fmtHeaders(res, h2)) verbose.push(`< ${l}`);
      verbose.push('<');
    }
    out.push(...verbose);
    const showHeaders = (o.include || o.head) && !o.verbose;
    if (showHeaders) out.push(...fmtHeaders(res, h2), '');
    const redirect = res.status >= 300 && res.status < 400 && res.status !== 304 && res.headers.find(([k]) => k === 'location');
    if (redirect && o.location && hops < 5) {
      if (o.verbose) out.push(`* Issue another request to this URL: '${redirect[1]}'`);
      url = parseUrl(redirect[1]);
      hops++;
      if (res.status === 301 || res.status === 302) method = method === 'POST' ? 'GET' : method;
      continue;
    }
    let text = out.join('\n');
    if (text) text += '\n';
    if (method !== 'HEAD' && !o.head) {
      if (o.output) {
        const e = writeFile(ctx, o.output, res.body);
        if (e) return { out: text, err: `curl: (23) Failed writing body: ${e}`, code: 23 };
      } else text += res.body;
    }
    if (o.verbose) text += `* Connection #0 to host ${url.host} left intact\n`;
    if (o.writeOut) text += o.writeOut.replace(/%\{http_code\}/g, String(res.status)).replace(/%\{content_type\}/g, res.headers.find(([k]) => k === 'content-type')?.[1] ?? '').replace(/\\n/g, '\n');
    return { out: text, err: '', code: 0 };
  }
}

// Para los validadores.
export const requestsOf = (sh) => sh.http?.requests ?? [];
