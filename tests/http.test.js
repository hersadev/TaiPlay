import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createShell } from '../src/engine/terminal/shell.js';
import { requestsOf } from '../src/engine/terminal/http.js';
import { lookup } from '../src/engine/terminal/tls.js';
import { makeExercise } from '../src/engine/drills/index.js';
import { seeded } from '../src/engine/drills/random.js';

const API = 'https://api.becas.example';
const last = (sh) => requestsOf(sh).at(-1);

test('REST: ciclo completo con token, y los códigos de cada error', () => {
  const sh = createShell();
  const body = `'{"dni":"44556677C","nombre":"Marta Ruiz","beca":"general"}'`;
  sh.run(`curl -X POST ${API}/v1/solicitudes --json ${body}`);
  assert.equal(last(sh).status, 401);
  sh.run(`curl -s -u gestor:mal -X POST ${API}/v1/token`);
  assert.equal(last(sh).status, 401);
  const tok = JSON.parse(sh.run(`curl -s -u gestor:Becas2026 -X POST ${API}/v1/token`).out).access_token;
  assert.equal(tok.split('.').length, 3);
  const auth = `-H "Authorization: Bearer ${tok}"`;
  sh.run(`curl -X POST ${API}/v1/solicitudes ${auth} -d ${body}`);
  assert.equal(last(sh).status, 415, 'sin Content-Type JSON');
  sh.run(`curl -X POST ${API}/v1/solicitudes ${auth} --json '{"dni":"1"}'`);
  assert.equal(last(sh).status, 400);
  sh.run(`curl -X POST ${API}/v1/solicitudes ${auth} --json ${body}`);
  assert.equal(last(sh).status, 201);
  assert.equal(last(sh).respHeaders.find(([k]) => k === 'location')[1], '/v1/solicitudes/4');
  sh.run(`curl -X POST ${API}/v1/solicitudes ${auth} --json ${body}`);
  assert.equal(last(sh).status, 409);
  sh.run(`curl -X PUT ${API}/v1/solicitudes/4 ${auth} --json '{"estado":"CONCEDIDA"}'`);
  assert.equal(last(sh).status, 400, 'PUT exige el recurso entero');
  sh.run(`curl -X PATCH ${API}/v1/solicitudes/4 ${auth} --json '{"estado":"CONCEDIDA"}'`);
  assert.equal(JSON.parse(last(sh).respBody).estado, 'CONCEDIDA');
  sh.run(`curl -X DELETE ${API}/v1/solicitudes/4 ${auth}`);
  assert.equal(last(sh).status, 204);
  sh.run(`curl ${API}/v1/solicitudes/4`);
  assert.equal(last(sh).status, 404);
  sh.run(`curl -X DELETE ${API}/v1/solicitudes`);
  assert.equal(last(sh).status, 405);
  const lector = JSON.parse(sh.run(`curl -s -u consulta:consulta -X POST ${API}/v1/token`).out).access_token;
  sh.run(`curl -X DELETE ${API}/v1/solicitudes/1 -H "Authorization: Bearer ${lector}"`);
  assert.equal(last(sh).status, 403);
});

test('HTTP: cabeceras, -I, redirecciones, ETag, CORS, 429 y 503', () => {
  const sh = createShell();
  const i = sh.run(`curl -i ${API}/v1/solicitudes`).out;
  assert.match(i, /^HTTP\/2 200\n[\s\S]*^content-type: application\/json$/m);
  const etag = /^etag: (.*)$/m.exec(i)[1];
  sh.run(`curl ${API}/v1/solicitudes -H 'If-None-Match: ${etag}'`);
  assert.equal(last(sh).status, 304);
  assert.match(sh.run('curl -I http://api.becas.example/x').out, /^HTTP\/1\.1 301 Moved Permanently\n[\s\S]*Location: https:\/\/api\.becas\.example\/x/);
  sh.run('curl -L http://api.becas.example/');
  assert.equal(last(sh).status, 200);
  assert.match(sh.run(`curl -i -u consulta:consulta -X POST ${API}/v1/token`).out, /set-cookie: .*Secure; HttpOnly; SameSite=Strict/);
  assert.match(sh.run(`curl -i -X OPTIONS ${API}/v1/solicitudes -H "Origin: https://www.becas.example"`).out, /access-control-allow-origin: https:\/\/www\.becas\.example/);
  assert.doesNotMatch(sh.run(`curl -i -X OPTIONS ${API}/v1/solicitudes -H "Origin: https://malo.example"`).out, /access-control-allow-origin/);
  for (let k = 0; k < 4; k++) sh.run(`curl ${API}/v1/estadisticas`);
  assert.equal(last(sh).status, 429);
  assert.match(sh.run(`curl -i ${API}/v1/informes`).out, /^HTTP\/2 503\n[\s\S]*retry-after: 3600/m);
  assert.equal(sh.run(`curl -s -o resp.json -w "%{http_code}" ${API}/nada`).out, '404');
});

test('el curl de siempre sigue funcionando con los demás hosts', () => {
  const sh = createShell({ services: { nginx: { description: 'nginx', active: true, enabled: true, port: 80 } } });
  assert.match(sh.run('curl localhost').out, /nginx en web01/);
});

test('SOAP: WSDL, respuesta correcta y Fault', () => {
  const env = (inner) => `<soap:Envelope xmlns:soap="http://www.w3.org/2003/05/soap-envelope"><soap:Header><wsse:Security/></soap:Header><soap:Body>${inner}</soap:Body></soap:Envelope>`;
  const sh = createShell({ files: { '/home/alumno/ok.xml': env('<consultarEstado><identificador>NOT-2026-0042</identificador></consultarEstado>'), '/home/alumno/no.xml': env('<consultarEstado><identificador>X</identificador></consultarEstado>') } });
  assert.match(sh.run('curl https://soap.notifica.example/ws?wsdl').out, /<operation name="consultarEstado">/);
  assert.match(sh.run('curl -H "Content-Type: application/soap+xml" -d @ok.xml https://soap.notifica.example/ws').out, /<not:estado>ENTREGADA</);
  assert.match(sh.run('curl -H "Content-Type: application/soap+xml" -d @no.xml https://soap.notifica.example/ws').out, /soap:Fault[\s\S]*No existe la notificación/);
  assert.match(sh.run('curl -d @ok.xml https://soap.notifica.example/ws').out, /application\/soap\+xml/);
});

test('TLS: versiones, certificado caducado y openssl', () => {
  const sh = createShell();
  assert.match(sh.run(`curl -v ${API}/`).out, /TLSv1\.3 \(OUT\), TLS handshake, Client hello[\s\S]*SSL certificate verify ok/);
  assert.equal(sh.run(`curl --tls-max 1.1 ${API}/`).code, 35);
  assert.equal(sh.run('curl https://antiguo.becas.example/').code, 60);
  assert.equal(sh.run('curl -k https://antiguo.becas.example/').code, 0);
  assert.match(sh.run('curl -v --tls-max 1.2 https://antiguo.becas.example/ -k').out, /TLSv1\.2 \(OUT\)/);
  assert.match(sh.run('openssl s_client -connect api.becas.example:443 | openssl x509 -noout -subject -dates').out, /^subject=CN = api\.becas\.example\nnotBefore=Sep {2}1[\s\S]*notAfter=Feb 28/);
  assert.match(sh.run('openssl s_client -connect antiguo.becas.example:443').out, /Verify return code: 10 \(certificate has expired\)/);
  assert.equal(sh.run('openssl s_client -connect api.becas.example:443 -tls1_1').code, 1);
});

test('DNS: registros y alias', () => {
  assert.deepEqual(lookup('becas.example', 'MX').answer.map((r) => r.value), ['10 correo.becas.example.', '20 correo2.becas.example.']);
  assert.deepEqual(lookup('portal.becas.example', 'A').answer.map((r) => r.type), ['CNAME', 'A']);
  assert.equal(lookup('no.existe.example', 'A').status, 'NXDOMAIN');
  const sh = createShell();
  assert.equal(sh.run('dig +short api.becas.example').out, '203.0.113.10\n');
  assert.match(sh.run('host -t MX becas.example').out, /mail is handled by 10 correo/);
});

test('ejercicios de HTTP: respuestas coherentes', () => {
  const rng = seeded(2);
  for (let k = 0; k < 40; k++) {
    for (const kind of ['http-codigo', 'http-significado', 'http-metodo']) {
      const ex = makeExercise(kind, rng);
      if (ex.choices) assert.ok(ex.choices.includes(ex.fields[0].answer), kind);
    }
  }
  const put = makeExercise('http-metodo', () => 0.5);
  assert.ok(put.fields[0].answer);
});
