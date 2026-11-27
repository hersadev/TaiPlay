// TLS y DNS de los servicios simulados (ver http.js): los certificados de
// cada sitio, qué versiones de TLS acepta cada servidor, y las órdenes
// openssl (s_client, x509, version) y dig/host con una zona DNS de ejemplo.

export const TLS_MANUAL = {
  openssl: 'openssl s_client -connect host:443 [-tls1_2|-tls1_3] — abre una conexión TLS y enseña la cadena de certificados, la versión y el cifrado. openssl x509 [-in fichero] -noout -subject -issuer -dates (o -text) — lee un certificado PEM (también desde una tubería).',
  dig: 'dig nombre [tipo] [+short] — consulta el DNS. Tipos: A, AAAA, MX (correo), NS (servidores de nombres), SOA (datos de la zona), TXT (SPF, DMARC…) y CNAME (alias).',
  host: 'host [-t tipo] nombre — consulta el DNS en formato breve.',
};

const ISSUER = 'C=ES, O=Autoridad de Certificacion de Pruebas, CN=AC Pruebas TLS R3';
const ROOT = 'C=ES, O=Autoridad de Certificacion de Pruebas, CN=AC Raiz de Pruebas';

// tls: [mínima, máxima] versión que acepta el servidor.
export const CERTS = {
  'api.becas.example': { subject: 'CN=api.becas.example', san: ['*.becas.example', 'becas.example'], issuer: ISSUER, notBefore: 'Sep  1 00:00:00 2026 GMT', notAfter: 'Feb 28 23:59:59 2027 GMT', serial: '04:A7:3C:91:5E:22:B0:18', tls: ['1.2', '1.3'], expired: false },
  'www.becas.example': { subject: 'CN=www.becas.example', san: ['*.becas.example', 'becas.example'], issuer: ISSUER, notBefore: 'Sep  1 00:00:00 2026 GMT', notAfter: 'Feb 28 23:59:59 2027 GMT', serial: '04:A7:3C:91:5E:22:B0:19', tls: ['1.2', '1.3'], expired: false },
  'soap.notifica.example': { subject: 'CN=soap.notifica.example', san: ['soap.notifica.example'], issuer: ISSUER, notBefore: 'Jul 15 00:00:00 2026 GMT', notAfter: 'Jul 15 23:59:59 2027 GMT', serial: '03:11:9F:0C:47:D2:65:A0', tls: ['1.2', '1.3'], expired: false },
  'antiguo.becas.example': { subject: 'CN=antiguo.becas.example', san: ['antiguo.becas.example'], issuer: ISSUER, notBefore: 'Oct  1 00:00:00 2024 GMT', notAfter: 'Oct  1 23:59:59 2025 GMT', serial: '02:5B:E4:7A:10:C3:9D:44', tls: ['1.0', '1.2'], expired: true },
};

const V = ['1.0', '1.1', '1.2', '1.3'];
const idx = (v) => V.indexOf(v);

// Versión negociada entre lo que permite el cliente y lo que acepta el
// servidor. curl, por defecto, no baja de TLS 1.2.
export function tlsVersionOk(host, clientMin, clientMax) {
  const [smin, smax] = CERTS[host].tls;
  const cmin = clientMin ?? '1.2';
  const cmax = clientMax ?? '1.3';
  const top = Math.min(idx(smax), idx(cmax));
  const bottom = Math.max(idx(smin), idx(cmin));
  if (top < bottom) {
    if (idx(cmax) < idx(smin)) return { error: 'curl: (35) OpenSSL/3.0.13: error:0A00042E:SSL routines::tlsv1 alert protocol version\n(El servidor exige como mínimo TLS ' + smin + ' y has limitado el cliente a TLS ' + cmax + '.)' };
    return { error: `curl: (35) OpenSSL/3.0.13: error:0A000102:SSL routines::unsupported protocol\n(El servidor solo llega a TLS ${smax} y has pedido como mínimo TLS ${cmin}.)` };
  }
  return { version: V[top] };
}

export const certExpired = (host) => CERTS[host]?.expired ?? false;

// Un PEM «de mentira»: el Base64 lleva dentro qué certificado es, para que
// openssl x509 pueda leerlo después (también desde una tubería).
export function pemOf(host) {
  const payload = btoa(`TaiPlay-certificado:${host}:`.padEnd(180, '.'));
  const lines = payload.match(/.{1,64}/g).join('\n');
  return `-----BEGIN CERTIFICATE-----\n${lines}\n-----END CERTIFICATE-----\n`;
}

function certFromPem(text) {
  const m = /-----BEGIN CERTIFICATE-----([\s\S]*?)-----END CERTIFICATE-----/.exec(text ?? '');
  if (!m) return null;
  try {
    const host = /^TaiPlay-certificado:([^:]+):/.exec(atob(m[1].replace(/\s+/g, '')))?.[1];
    return host && CERTS[host] ? { host, ...CERTS[host] } : null;
  } catch {
    return null;
  }
}

const dn = (s) => s.split(', ').join(', ').replace(/=/g, ' = ');

function x509Text(c) {
  return `Certificate:
    Data:
        Version: 3 (0x2)
        Serial Number:
            ${c.serial.toLowerCase()}
        Signature Algorithm: sha256WithRSAEncryption
        Issuer: ${dn(c.issuer)}
        Validity
            Not Before: ${c.notBefore}
            Not After : ${c.notAfter}
        Subject: ${dn(c.subject)}
        Subject Public Key Info:
            Public Key Algorithm: rsaEncryption
                Public-Key: (2048 bit)
                Modulus: (…)
                Exponent: 65537 (0x10001)
        X509v3 extensions:
            X509v3 Key Usage: critical
                Digital Signature, Key Encipherment
            X509v3 Extended Key Usage:
                TLS Web Server Authentication
            X509v3 Basic Constraints: critical
                CA:FALSE
            X509v3 Subject Alternative Name:
                ${c.san.map((s) => `DNS:${s}`).join(', ')}
    Signature Algorithm: sha256WithRSAEncryption
    Signature Value: (…)
`;
}

// ── Zona DNS de ejemplo ────────────────────────────────────────────────

const R = (name, type, value, ttl = 3600) => ({ name, type, value, ttl });
export const ZONE = [
  R('becas.example.', 'SOA', 'ns1.becas.example. hostmaster.becas.example. 2026112701 7200 3600 1209600 3600'),
  R('becas.example.', 'NS', 'ns1.becas.example.'),
  R('becas.example.', 'NS', 'ns2.becas.example.'),
  R('becas.example.', 'A', '203.0.113.10'),
  R('becas.example.', 'MX', '10 correo.becas.example.'),
  R('becas.example.', 'MX', '20 correo2.becas.example.'),
  R('becas.example.', 'TXT', '"v=spf1 mx -all"'),
  R('_dmarc.becas.example.', 'TXT', '"v=DMARC1; p=reject; rua=mailto:dmarc@becas.example"'),
  R('api.becas.example.', 'A', '203.0.113.10', 300),
  R('api.becas.example.', 'AAAA', '2001:db8:10::10', 300),
  R('www.becas.example.', 'A', '203.0.113.11', 300),
  R('portal.becas.example.', 'CNAME', 'www.becas.example.'),
  R('antiguo.becas.example.', 'A', '203.0.113.30'),
  R('correo.becas.example.', 'A', '203.0.113.25'),
  R('correo2.becas.example.', 'A', '203.0.113.26'),
  R('ns1.becas.example.', 'A', '203.0.113.2'),
  R('ns2.becas.example.', 'A', '198.51.100.2'),
  R('notifica.example.', 'SOA', 'ns.notifica.example. admin.notifica.example. 2026110301 7200 3600 1209600 3600'),
  R('notifica.example.', 'NS', 'ns.notifica.example.'),
  R('soap.notifica.example.', 'A', '198.51.100.20', 300),
];
const TYPES = ['A', 'AAAA', 'MX', 'NS', 'SOA', 'TXT', 'CNAME', 'ANY', 'PTR'];

const fqdn = (n) => (n.endsWith('.') ? n : `${n}.`).toLowerCase();
const zoneOf = (name) => (name.endsWith('notifica.example.') ? 'notifica.example.' : name.endsWith('becas.example.') ? 'becas.example.' : null);

// Respuesta a una consulta: sigue los CNAME, como un resolvedor.
export function lookup(name, type) {
  const n = fqdn(name);
  if (!zoneOf(n)) return { status: 'NXDOMAIN', answer: [] };
  const answer = [];
  let cur = n;
  for (let k = 0; k < 5; k++) {
    const recs = ZONE.filter((r) => r.name === cur);
    if (!recs.length) break;
    const direct = recs.filter((r) => type === 'ANY' || r.type === type);
    if (direct.length) {
      answer.push(...direct);
      break;
    }
    const cname = recs.find((r) => r.type === 'CNAME');
    if (!cname) break;
    answer.push(cname);
    cur = cname.value;
  }
  const exists = ZONE.some((r) => r.name === n);
  return { status: exists ? 'NOERROR' : 'NXDOMAIN', answer };
}

const rrLine = (r) => `${r.name.padEnd(24)}${String(r.ttl).padEnd(8)}IN\t${r.type}\t${r.value}`;

export function makeTlsCommands({ ok, fail, readFile }) {
  const openssl = (sh, ctx, argv, stdin) => {
    const [, sub, ...args] = argv;
    if (!sub || sub === 'help') return ok('Órdenes: version, s_client, x509. Prueba «man openssl».\n');
    if (sub === 'version') return ok('OpenSSL 3.0.13 30 Jan 2024 (Library: OpenSSL 3.0.13 30 Jan 2024)\n');
    if (sub === 's_client') {
      const ci = args.indexOf('-connect');
      const target = ci >= 0 ? args[ci + 1] : args.find((a) => !a.startsWith('-'));
      if (!target) return fail('s_client: falta -connect host:puerto', 1);
      const [host, port = '443'] = target.split(':');
      if (!CERTS[host]) return fail(`${host}:${port}: Name or service not known\nconnect:errno=2`, 1);
      if (port !== '443') return fail(`connect: Connection refused\nconnect:errno=111`, 1);
      const want = args.includes('-tls1_3') ? '1.3' : args.includes('-tls1_2') ? '1.2' : args.includes('-tls1_1') ? '1.1' : args.includes('-tls1') ? '1.0' : null;
      const c = CERTS[host];
      const [smin, smax] = c.tls;
      let version = smax;
      if (want) {
        if (idx(want) < idx(smin) || idx(want) > idx(smax))
          return fail(`CONNECTED(00000003)\n40F7E1B4F17F0000:error:0A00042E:SSL routines:ssl3_read_bytes:tlsv1 alert protocol version\n---\nno peer certificate available\n---\nNo client certificate CA names sent\n---\nSSL handshake has read 7 bytes and written ${want === '1.3' ? 250 : 210} bytes\n---\n(El servidor acepta de TLS ${smin} a TLS ${smax}.)`, 1);
        version = want;
      }
      const verify = c.expired ? 'Verify return code: 10 (certificate has expired)' : 'Verify return code: 0 (ok)';
      const out = [
        'CONNECTED(00000003)',
        `depth=2 ${dn(ROOT)}`,
        'verify return:1',
        `depth=1 ${dn(c.issuer)}`,
        'verify return:1',
        `depth=0 ${dn(c.subject)}`,
        c.expired ? 'verify error:num=10:certificate has expired\nnotAfter=' + c.notAfter + '\nverify return:1' : 'verify return:1',
        '---',
        'Certificate chain',
        ` 0 s:${dn(c.subject)}`,
        `   i:${dn(c.issuer)}`,
        `   a:PKEY: rsaEncryption, 2048 (bit); sigalg: RSA-SHA256`,
        `   v:NotBefore: ${c.notBefore}; NotAfter: ${c.notAfter}`,
        ` 1 s:${dn(c.issuer)}`,
        `   i:${dn(ROOT)}`,
        '---',
        'Server certificate',
        pemOf(host).trimEnd(),
        `subject=${dn(c.subject)}`,
        `issuer=${dn(c.issuer)}`,
        '---',
        `New, TLSv${version}, Cipher is ${version === '1.3' ? 'TLS_AES_256_GCM_SHA384' : 'ECDHE-RSA-AES256-GCM-SHA384'}`,
        'Server public key is 2048 bit',
        'Secure Renegotiation IS NOT supported',
        '---',
        verify,
        '---',
        '(En una terminal de verdad, s_client se queda esperando a que escribas: se sale con Ctrl+D.)',
      ];
      return ok(out.join('\n') + '\n');
    }
    if (sub === 'x509') {
      const ii = args.indexOf('-in');
      let text = stdin;
      if (ii >= 0) {
        const r = readFile(ctx, args[ii + 1] ?? '', 'openssl');
        if (r.error) return fail(`Could not open file or uri for loading certificate from ${args[ii + 1]}\n${r.error}`, 1);
        text = r.content;
      }
      const c = certFromPem(text);
      if (!c) return fail('Could not read certificate from <stdin>\nUnable to load certificate\n(Pásale un certificado PEM con -in fichero.pem o por una tubería: openssl s_client -connect host:443 | openssl x509 -noout -dates)', 1);
      const out = [];
      if (args.includes('-text')) out.push(x509Text(c).trimEnd());
      if (args.includes('-subject')) out.push(`subject=${dn(c.subject)}`);
      if (args.includes('-issuer')) out.push(`issuer=${dn(c.issuer)}`);
      if (args.includes('-dates') || args.includes('-startdate')) out.push(`notBefore=${c.notBefore}`);
      if (args.includes('-dates') || args.includes('-enddate')) out.push(`notAfter=${c.notAfter}`);
      if (args.includes('-serial')) out.push(`serial=${c.serial.replace(/:/g, '')}`);
      if (args.includes('-ext')) out.push(`X509v3 Subject Alternative Name:\n    ${c.san.map((s) => `DNS:${s}`).join(', ')}`);
      if (!args.includes('-noout')) out.push(pemOf(c.host).trimEnd());
      return ok(out.join('\n') + '\n');
    }
    return fail(`Invalid command '${sub}'; type "openssl help" for a list.`, 1);
  };

  const dig = (sh, ctx, argv) => {
    const args = argv.slice(1);
    const short = args.includes('+short');
    const words = args.filter((a) => !a.startsWith('+') && !a.startsWith('@') && !a.startsWith('-'));
    const typeArg = words.find((w) => TYPES.includes(w.toUpperCase()));
    const type = (typeArg ?? 'A').toUpperCase();
    const name = words.find((w) => w !== typeArg) ?? '.';
    const r = lookup(name, type);
    if (short) return ok(r.answer.map((x) => x.value + '\n').join(''));
    const q = fqdn(name);
    const zone = zoneOf(q);
    const soa = zone && ZONE.find((x) => x.name === zone && x.type === 'SOA');
    const lines = [
      `; <<>> DiG 9.18.28 <<>> ${args.join(' ')}`,
      ';; global options: +cmd',
      ';; Got answer:',
      `;; ->>HEADER<<- opcode: QUERY, status: ${r.status}, id: ${4000 + q.length * 97}`,
      `;; flags: qr rd ra; QUERY: 1, ANSWER: ${r.answer.length}, AUTHORITY: ${r.answer.length ? 0 : soa ? 1 : 0}, ADDITIONAL: 1`,
      '',
      ';; QUESTION SECTION:',
      `;${q.padEnd(23)}\tIN\t${type}`,
      '',
    ];
    if (r.answer.length) lines.push(';; ANSWER SECTION:', ...r.answer.map(rrLine), '');
    else if (soa) lines.push(';; AUTHORITY SECTION:', rrLine(soa), '');
    lines.push(';; Query time: 12 msec', ';; SERVER: 10.30.20.53#53(10.30.20.53) (UDP)', ';; WHEN: Fri Nov 27 09:00:00 CET 2026', `;; MSG SIZE  rcvd: ${60 + r.answer.length * 32}`);
    return ok(lines.join('\n') + '\n');
  };

  const host = (sh, ctx, argv) => {
    const args = argv.slice(1);
    const ti = args.indexOf('-t');
    const type = ti >= 0 ? (args[ti + 1] ?? 'A').toUpperCase() : null;
    const name = args.filter((a, i) => !a.startsWith('-') && i !== ti + 1)[0];
    if (!name) return fail('Usage: host [-t type] name', 1);
    const n = fqdn(name).replace(/\.$/, '');
    const fmt = (rec) => {
      const who = rec.name.replace(/\.$/, '');
      if (rec.type === 'A') return `${who} has address ${rec.value}`;
      if (rec.type === 'AAAA') return `${who} has IPv6 address ${rec.value}`;
      if (rec.type === 'MX') return `${who} mail is handled by ${rec.value}`;
      if (rec.type === 'CNAME') return `${who} is an alias for ${rec.value}`;
      if (rec.type === 'NS') return `${who} name server ${rec.value}`;
      if (rec.type === 'TXT') return `${who} descriptive text ${rec.value}`;
      if (rec.type === 'SOA') return `${who} has SOA record ${rec.value}`;
      return `${who} ${rec.type} ${rec.value}`;
    };
    const types = type ? [type] : ['A', 'AAAA', 'MX'];
    const seen = new Set();
    const out = [];
    let found = false;
    for (const t of types) {
      for (const rec of lookup(n, t).answer) {
        const l = fmt(rec);
        if (!seen.has(l)) {
          seen.add(l);
          out.push(l);
          found = true;
        }
      }
    }
    if (!found) return fail(`Host ${n} not found: 3(NXDOMAIN)`, 1);
    return ok(out.join('\n') + '\n');
  };

  return { openssl, dig, host };
}
