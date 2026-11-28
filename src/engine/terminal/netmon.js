// Monitorización y gestión de red en la terminal simulada (ruta de Redes,
// tema B4T04): nmap, tcpdump, SNMP (snmpget, snmpwalk, snmpbulkget y
// snmpbulkwalk, del paquete net-snmp-utils) y la comprobación de la
// configuración de Nagios (nagios -v).
//
// Los equipos remotos son los de sh.net.remote. Los que tienen agente SNMP
// llevan snmp: { community, v3: { user, level, auth, authPass, priv,
// privPass }, mib: { sysDescr, sysObjectID, sysUpTime, sysContact, sysName,
// sysLocation, ifaces: [{ descr, speed, admin, oper, inOctets, inErrors,
// outOctets }] } }. Cada petición SNMP queda en sh.snmpLog.

import { getNode } from './vfs.js';

export const NETMON_MANUAL = {
  nmap: 'nmap [-p puertos] [-sV] [-sn] destino — escanea los puertos de un equipo (o, con -sn, qué equipos de una red responden). -p 22,80 o -p 1-1024 elige los puertos; -sV averigua el programa y la versión de cada servicio. Paquete nmap.',
  tcpdump: 'tcpdump -i interfaz [-c N] [-n] [-w fichero] [-r fichero] [filtro] — captura el tráfico que pasa por una interfaz. -w guarda los paquetes en un fichero para analizarlos después (con tcpdump -r o con Wireshark); -D lista las interfaces. Capturar necesita root. Filtros: host IP, port N, tcp, udp, icmp, unidos con and.',
  snmpget: 'snmpget -v 1|2c -c comunidad equipo OID… | -v 3 -u usuario -l authPriv -a SHA -A clave -x AES -X clave equipo OID… — pide al agente SNMP el valor de objetos concretos, con su instancia (sysName.0). Paquete net-snmp-utils.',
  snmpwalk: 'snmpwalk (mismas opciones que snmpget) equipo [OID] — recorre todos los objetos que cuelgan de un OID (system, ifTable…) pidiéndolos de uno en uno (GetNext).',
  snmpbulkwalk: 'snmpbulkwalk -v 2c|3 … equipo [OID] — como snmpwalk, pero con peticiones GetBulk, que traen muchos objetos en cada respuesta: lo indicado para tablas grandes. SNMPv1 no tiene GetBulk.',
  snmpbulkget: 'snmpbulkget -v 2c|3 … [-Cr N] equipo OID — una sola petición GetBulk: los N objetos siguientes al OID (10 por defecto).',
  nagios: 'nagios -v /usr/local/nagios/etc/nagios.cfg — comprueba la configuración de Nagios sin arrancarlo (pre-flight check). Con «Total Errors: 0» ya se puede reiniciar el servicio.',
};

// ── Ayudantes ───────────────────────────────────────────────────────────

const PAQUETE = { nmap: 'nmap', tcpdump: 'tcpdump', snmpget: 'net-snmp-utils', snmpwalk: 'net-snmp-utils', snmpbulkwalk: 'net-snmp-utils', snmpbulkget: 'net-snmp-utils' };

// Las herramientas no vienen instaladas: hay que ponerlas con dnf.
function instalada(sh, ctx, orden) {
  if (ctx.container) return false;
  return sh.packages.installed.includes(PAQUETE[orden]);
}
const noInstalada = (orden) => ({ out: '', err: `bash: ${orden}: orden no encontrada (está en el paquete ${PAQUETE[orden]}: «sudo dnf install ${PAQUETE[orden]}»)`, code: 127 });

const esIp = (s) => /^\d+\.\d+\.\d+\.\d+$/.test(s);

// IP de un equipo por su IP o su nombre (db01, db01.tai.local…).
export function resolver(sh, host) {
  if (esIp(host)) return host;
  const corto = host.toLowerCase().replace(/\.tai\.local$/, '');
  return Object.entries(sh.net.remote).find(([, r]) => r.name.toLowerCase() === corto)?.[0] ?? null;
}

const ipsLocales = (sh) => ['127.0.0.1', ...sh.net.ifaces.map((i) => i.addr.split('/')[0])];

function puertosLocales(sh) {
  const set = new Set();
  for (const s of Object.values(sh.services)) if (s.active && s.port) set.add(s.port);
  for (const p of sh.procs ?? []) if (p.port) set.add(p.port);
  return [...set];
}

const aEntero = (ip) => ip.split('.').reduce((a, o) => (a << 8) + Number(o), 0) >>> 0;
const enRed = (ip, cidr) => {
  const [red, bits] = cidr.split('/');
  const mascara = Number(bits) === 0 ? 0 : (~0 << (32 - Number(bits))) >>> 0;
  return (aEntero(ip) & mascara) === (aEntero(red) & mascara);
};

// ── nmap ────────────────────────────────────────────────────────────────

const SERVICIOS = {
  21: 'ftp', 22: 'ssh', 23: 'telnet', 25: 'smtp', 53: 'domain', 80: 'http', 88: 'kerberos-sec', 110: 'pop3', 135: 'msrpc', 143: 'imap',
  389: 'ldap', 443: 'https', 445: 'microsoft-ds', 636: 'ldapssl', 993: 'imaps', 1433: 'ms-sql-s', 3306: 'mysql', 3389: 'ms-wbt-server',
  5432: 'postgresql', 5666: 'nrpe', 8080: 'http-proxy', 8443: 'https-alt',
};
const VERSIONES = { 22: 'OpenSSH 8.0 (protocol 2.0)', 80: 'nginx 1.20.1', 443: 'nginx 1.20.1', 3306: 'MySQL 8.0.36', 5432: 'PostgreSQL DB 13.9 - 13.13', 3389: 'Microsoft Terminal Services', 5666: 'Nagios NRPE 4.0.3' };
const INICIO_NMAP = 'Starting Nmap 7.70 ( https://nmap.org ) at 2026-11-10 09:00 CET';

function listaPuertos(spec) {
  if (spec === '-') return { todos: true };
  const lista = [];
  for (const trozo of spec.split(',')) {
    const m = /^(\d+)(?:-(\d+))?$/.exec(trozo.replace(/^[TU]:/, ''));
    if (!m) return null;
    const [a, b] = [Number(m[1]), Number(m[2] ?? m[1])];
    if (a < 1 || b > 65535 || a > b) return null;
    if (b - a > 1000) return { rango: [a, b] };
    for (let p = a; p <= b; p++) lista.push(p);
  }
  return { lista };
}

function nmap(sh, ctx, argv) {
  if (!instalada(sh, ctx, 'nmap')) return noInstalada('nmap');
  const args = argv.slice(1);
  let puertos = null;
  let versiones = false;
  let barrido = false;
  const destinos = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '-p' || a.startsWith('-p') && a.length > 2 && !a.startsWith('-P')) {
      const spec = a === '-p' ? args[++i] : a.slice(2);
      puertos = spec ? listaPuertos(spec) : null;
      if (!puertos) return { out: '', err: `Error #485: Your port specifications are illegal.  Example of proper form: "-100,200-1024,T:3000-4000,U:60000-"\nQUITTING!`, code: 1 };
    } else if (a === '-sV' || a === '-A') versiones = true;
    else if (a === '-sn' || a === '-sP') barrido = true;
    else if (a === '-sS' || a === '-sU' || a === '-O') {
      if (ctx.user !== 'root') return { out: '', err: 'You requested a scan type which requires root privileges.\nQUITTING!', code: 1 };
    } else if (a.startsWith('-')) continue; // -Pn, -T4, -v…: no cambian nada en el simulador
    else destinos.push(a);
  }
  if (!destinos.length) return { out: '', err: 'Nmap 7.70 ( https://nmap.org )\nUsage: nmap [Scan Type(s)] [Options] {target specification}\n(en el simulador: nmap [-p puertos] [-sV] [-sn] destino)', code: 1 };

  // Cada destino: una IP, un nombre o una red (10.30.20.0/24).
  const equipos = [];
  const fallidos = [];
  for (const d of destinos) {
    if (/^\d+\.\d+\.\d+\.\d+\/\d+$/.test(d)) {
      for (const ip of [...Object.keys(sh.net.remote), ...ipsLocales(sh).slice(1)]) if (enRed(ip, d)) equipos.push({ ip, nombre: sh.net.remote[ip]?.name ?? sh.system.host });
      equipos.total = (equipos.total ?? 0) + 2 ** (32 - Number(d.split('/')[1]));
    } else {
      const local = d === 'localhost' || ipsLocales(sh).includes(d);
      const ip = local ? (d === 'localhost' ? '127.0.0.1' : d) : resolver(sh, d);
      if (!ip) fallidos.push(d);
      else equipos.push({ ip, nombre: local ? (d === 'localhost' ? 'localhost' : sh.system.host) : sh.net.remote[ip]?.name, pedido: d, local, abajo: !local && !sh.net.remote[ip] });
      equipos.total = (equipos.total ?? 0) + (ip ? 1 : 0);
    }
  }
  const out = [INICIO_NMAP];
  for (const f of fallidos) out.push(`Failed to resolve "${f}".`);
  if (!equipos.total) return { out: '', err: [...out, 'WARNING: No targets were specified, so 0 hosts scanned.', 'Nmap done: 0 IP addresses (0 hosts up) scanned in 0.04 seconds'].join('\n'), code: 0 };
  const vivos = equipos.filter((e) => !e.abajo);
  const titulo = (e) => (e.nombre && e.pedido !== e.ip ? `${e.nombre} (${e.ip})` : e.ip);
  for (const e of equipos) {
    if (e.abajo) continue;
    out.push(`Nmap scan report for ${titulo(e)}`, `Host is up (0.000${(aEntero(e.ip) % 9) + 1}2s latency).`);
    if (barrido) continue;
    const abiertos = (e.local ? puertosLocales(sh) : sh.net.remote[e.ip].ports).slice().sort((a, b) => a - b);
    let filas;
    let ocultos;
    if (puertos?.lista) {
      filas = puertos.lista.map((p) => [p, abiertos.includes(p) ? 'open' : 'closed']);
    } else {
      const dentro = puertos?.todos ? abiertos : puertos?.rango ? abiertos.filter((p) => p >= puertos.rango[0] && p <= puertos.rango[1]) : abiertos;
      const total = puertos?.todos ? 65535 : puertos?.rango ? puertos.rango[1] - puertos.rango[0] + 1 : 1000;
      filas = dentro.map((p) => [p, 'open']);
      ocultos = total - dentro.length;
    }
    if (ocultos) out.push(`Not shown: ${ocultos} closed ports`);
    if (!filas.length) {
      out.push('All 1000 scanned ports on this host are closed', '');
      continue;
    }
    const ancho = Math.max(9, ...filas.map(([p]) => `${p}/tcp`.length + 1));
    out.push(`${'PORT'.padEnd(ancho)}STATE  SERVICE${versiones ? '       VERSION' : ''}`);
    for (const [p, estado] of filas) {
      const svc = SERVICIOS[p] ?? 'unknown';
      const ver = versiones && estado === 'open' ? (sh.net.remote[e.ip]?.versions?.[p] ?? VERSIONES[p] ?? '') : '';
      out.push(`${`${p}/tcp`.padEnd(ancho)}${estado.padEnd(7)}${versiones ? svc.padEnd(14) + ver : svc}`.trimEnd());
    }
    out.push('');
  }
  if (out.at(-1) === '') out.pop();
  out.push('');
  if (!vivos.length && !barrido) out.push('Note: Host seems down. If it is really up, but blocking our ping probes, try -Pn');
  if (versiones && !barrido && vivos.length) out.push('Service detection performed. Please report any incorrect results at https://nmap.org/submit/ .');
  const n = equipos.total;
  out.push(`Nmap done: ${n} IP address${n === 1 ? '' : 'es'} (${vivos.length} host${vivos.length === 1 ? '' : 's'} up) scanned in ${barrido ? '2.31' : versiones ? '6.42' : '0.21'} seconds`);
  return { out: out.join('\n') + '\n', err: '', code: 0 };
}

// ── tcpdump ─────────────────────────────────────────────────────────────

const PCAP = 'TAIPLAY-PCAP\n';
const NOMBRE_PUERTO = { 22: 'ssh', 53: 'domain', 80: 'http', 123: 'ntp', 161: 'snmp', 443: 'https', 3306: 'mysql' };

// Tráfico de muestra de una interfaz: siempre el mismo, para que se pueda
// filtrar y releer. p: { t, proto, src, sport, dst, dport, info }.
function trafico(sh, iface) {
  const yo = iface === 'lo' ? '127.0.0.1' : (sh.net.ifaces.find((i) => i.name === iface) ?? sh.net.ifaces[0]).addr.split('/')[0];
  const red = yo.split('.').slice(0, 3).join('.');
  const cliente = `${red}.25`;
  const otro = `${red}.31`;
  const db = Object.entries(sh.net.remote).find(([, r]) => r.name === 'db01')?.[0] ?? '10.30.20.30';
  const base = [
    ['tcp', cliente, 51514, yo, 443, 'Flags [S], seq 3120775111, win 64240, length 0'],
    ['tcp', yo, 443, cliente, 51514, 'Flags [S.], seq 980112, ack 3120775112, win 65160, length 0'],
    ['tcp', cliente, 51514, yo, 443, 'Flags [.], ack 1, win 502, length 0'],
    ['tcp', cliente, 51514, yo, 443, 'Flags [P.], seq 1:518, ack 1, win 502, length 517'],
    ['tcp', yo, 443, cliente, 51514, 'Flags [P.], seq 1:1449, ack 518, win 501, length 1448'],
    ['udp', yo, 40211, '10.30.20.10', 53, '41321+ A? db01.tai.local. (32)'],
    ['udp', '10.30.20.10', 53, yo, 40211, `41321* 1/0/0 A ${db} (48)`],
    ['tcp', yo, 39912, db, 3306, 'Flags [P.], seq 1:88, ack 1, win 502, length 87'],
    ['tcp', db, 3306, yo, 39912, 'Flags [P.], seq 1:1201, ack 88, win 509, length 1200'],
    ['icmp', otro, 0, yo, 0, 'ICMP echo request, id 7, seq 1, length 64'],
    ['icmp', yo, 0, otro, 0, 'ICMP echo reply, id 7, seq 1, length 64'],
    ['tcp', otro, 50022, yo, 22, 'Flags [P.], seq 1:37, ack 1, win 501, length 36'],
    ['udp', yo, 123, '172.19.50.1', 123, 'NTPv4, Client, length 48'],
    ['udp', otro, 48877, yo, 161, 'GetRequest(28)  .1.3.6.1.2.1.1.5.0'],
    ['tcp', cliente, 51515, yo, 443, 'Flags [S], seq 2211904551, win 64240, length 0'],
  ];
  return Array.from({ length: 40 }, (_, i) => {
    const [proto, src, sport, dst, dport, info] = base[i % base.length];
    const s = 1 + i * 0.137;
    const t = `09:00:${String(Math.floor(s)).padStart(2, '0')}.${String(Math.round((s % 1) * 1e6)).padStart(6, '0')}`;
    return { t, proto, src, sport, dst, dport, info };
  });
}

function filtroDe(tokens) {
  const conds = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i].toLowerCase();
    if (t === 'and' || t === '&&') continue;
    if (['tcp', 'udp', 'icmp'].includes(t)) conds.push((p) => p.proto === t);
    else if (['host', 'src', 'dst'].includes(t) && esIp(tokens[i + 1] ?? '')) {
      const ip = tokens[++i];
      conds.push((p) => (t !== 'dst' && p.src === ip) || (t !== 'src' && p.dst === ip));
    } else if (t === 'port' && /^\d+$/.test(tokens[i + 1] ?? '')) {
      const n = Number(tokens[++i]);
      conds.push((p) => p.sport === n || p.dport === n);
    } else return null;
  }
  return (p) => conds.every((c) => c(p));
}

function lineaPaquete(p, numerico) {
  const extremo = (ip, puerto) => (p.proto === 'icmp' ? ip : `${ip}.${numerico ? puerto : NOMBRE_PUERTO[puerto] ?? puerto}`);
  const proto = p.proto === 'udp' && p.dport !== 53 && p.sport !== 53 && p.dport !== 161 ? 'UDP, ' : '';
  return `${p.t} IP ${extremo(p.src, p.sport)} > ${extremo(p.dst, p.dport)}: ${proto}${p.info}`;
}

function tcpdump(sh, ctx, argv, { readFile, writeFile, abs }) {
  if (!instalada(sh, ctx, 'tcpdump')) return noInstalada('tcpdump');
  const args = argv.slice(1);
  const op = { i: null, c: null, w: null, r: null, n: false, D: false };
  const filtro = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (['-i', '-c', '-w', '-r'].includes(a)) op[a[1]] = args[++i] ?? '';
    else if (/^-[icwr]./.test(a)) op[a[1]] = a.slice(2);
    else if (a === '-D' || a === '--list-interfaces') op.D = true;
    else if (/^-[nvXAetq]+$/.test(a)) op.n ||= a.includes('n');
    else if (a.startsWith('-')) return { out: '', err: `tcpdump: invalid option -- '${a.replace(/^-+/, '')[0]}'\n(en el simulador: tcpdump -i interfaz [-c N] [-n] [-w fichero] [-r fichero] [filtro])`, code: 1 };
    else filtro.push(a);
  }
  const ifaces = [...sh.net.ifaces.map((i) => i.name), 'any', 'lo'];
  if (op.D) return { out: ifaces.map((n, i) => `${i + 1}.${n}${n === 'any' ? ' (Pseudo-device that captures on all interfaces)' : ''} [Up, Running${n === 'lo' ? ', Loopback' : ''}]`).join('\n') + '\n', err: '', code: 0 };
  const cumple = filtroDe(filtro);
  if (!cumple) return { out: '', err: 'tcpdump: syntax error in filter expression (en el simulador: host IP, src IP, dst IP, port N, tcp, udp, icmp, unidos con and)', code: 1 };

  // Leer una captura guardada no necesita root.
  if (op.r !== null) {
    const r = readFile(ctx, op.r, 'tcpdump');
    if (r.error) return { out: '', err: r.error.replace(/^tcpdump: /, 'tcpdump: '), code: 1 };
    if (!r.content.startsWith(PCAP)) return { out: '', err: `tcpdump: ${op.r}: bad dump file format`, code: 1 };
    const paquetes = JSON.parse(r.content.slice(PCAP.length)).filter(cumple);
    const hasta = op.c ? paquetes.slice(0, Number(op.c)) : paquetes;
    return { out: hasta.map((p) => lineaPaquete(p, op.n)).join('\n') + (hasta.length ? '\n' : ''), err: `reading from file ${op.r}, link-type EN10MB (Ethernet)`, code: 0 };
  }

  const iface = op.i ?? sh.net.ifaces[0].name;
  if (!ifaces.includes(iface)) return { out: '', err: `tcpdump: ${iface}: No such device exists\n(SIOCGIFHWADDR: No such device)`, code: 1 };
  if (ctx.user !== 'root') return { out: '', err: `tcpdump: ${iface}: You don't have permission to capture on that device\n(socket: Operation not permitted)`, code: 1 };
  if (op.c !== null && !/^\d+$/.test(op.c)) return { out: '', err: `tcpdump: invalid packet count ${op.c}`, code: 1 };
  const todos = (iface === 'any' ? sh.net.ifaces.flatMap((i) => trafico(sh, i.name)) : trafico(sh, iface)).filter(cumple);
  const n = op.c !== null ? Number(op.c) : 10;
  const capturados = todos.slice(0, n);
  const aviso = op.c === null ? '\n(En el simulador la captura se para sola a los 10 paquetes; de verdad seguiría hasta pulsar Ctrl+C, o hasta -c N.)' : '';
  const resumen = `${capturados.length} packets captured\n${capturados.length} packets received by filter\n0 packets dropped by kernel`;
  const cabecera = `dropped privs to tcpdump\ntcpdump: ${op.w ? '' : 'verbose output suppressed, use -v or -vv for full protocol decode\n'}listening on ${iface}, link-type ${iface === 'any' ? 'LINUX_SLL (Linux cooked v1)' : 'EN10MB (Ethernet)'}, capture size 262144 bytes`;
  if (op.w !== null) {
    if (!op.w) return { out: '', err: 'tcpdump: option requires an argument -- \'w\'', code: 1 };
    const error = writeFile(ctx, op.w, PCAP + JSON.stringify(capturados));
    if (typeof error === 'string') return { out: '', err: `tcpdump: ${error}`, code: 1 };
    const nodo = getNode(ctx.fs, abs(ctx, op.w));
    if (nodo) nodo.size = 24 + capturados.length * 112;
    return { out: '', err: `${cabecera}\n${resumen}${aviso}`, code: 0 };
  }
  return { out: capturados.map((p) => lineaPaquete(p, op.n)).join('\n') + '\n', err: `${cabecera}\n${resumen}${aviso}`, code: 0 };
}

// ── SNMP ────────────────────────────────────────────────────────────────

// Los objetos de la MIB-II que hay en el simulador: [nombre, OID, módulo, tipo].
const OBJETOS = [
  ['sysDescr', '1.3.6.1.2.1.1.1', 'SNMPv2-MIB', 'STRING'],
  ['sysObjectID', '1.3.6.1.2.1.1.2', 'SNMPv2-MIB', 'OID'],
  ['sysUpTime', '1.3.6.1.2.1.1.3', 'DISMAN-EVENT-MIB', 'Timeticks'],
  ['sysContact', '1.3.6.1.2.1.1.4', 'SNMPv2-MIB', 'STRING'],
  ['sysName', '1.3.6.1.2.1.1.5', 'SNMPv2-MIB', 'STRING'],
  ['sysLocation', '1.3.6.1.2.1.1.6', 'SNMPv2-MIB', 'STRING'],
  ['ifNumber', '1.3.6.1.2.1.2.1', 'IF-MIB', 'INTEGER'],
  ['ifIndex', '1.3.6.1.2.1.2.2.1.1', 'IF-MIB', 'INTEGER'],
  ['ifDescr', '1.3.6.1.2.1.2.2.1.2', 'IF-MIB', 'STRING'],
  ['ifSpeed', '1.3.6.1.2.1.2.2.1.5', 'IF-MIB', 'Gauge32'],
  ['ifAdminStatus', '1.3.6.1.2.1.2.2.1.7', 'IF-MIB', 'INTEGER'],
  ['ifOperStatus', '1.3.6.1.2.1.2.2.1.8', 'IF-MIB', 'INTEGER'],
  ['ifInOctets', '1.3.6.1.2.1.2.2.1.10', 'IF-MIB', 'Counter32'],
  ['ifInErrors', '1.3.6.1.2.1.2.2.1.14', 'IF-MIB', 'Counter32'],
  ['ifOutOctets', '1.3.6.1.2.1.2.2.1.16', 'IF-MIB', 'Counter32'],
];
const GRUPOS = { 'mib-2': '1.3.6.1.2.1', system: '1.3.6.1.2.1.1', interfaces: '1.3.6.1.2.1.2', ifTable: '1.3.6.1.2.1.2.2', ifEntry: '1.3.6.1.2.1.2.2.1' };
const POR_NOMBRE = Object.fromEntries(OBJETOS.map((o) => [o[0].toLowerCase(), o]));
const ESTADO = { 1: 'up(1)', 2: 'down(2)', 3: 'testing(3)' };

const compararOid = (a, b) => {
  const x = a.split('.').map(Number);
  const y = b.split('.').map(Number);
  for (let i = 0; i < Math.min(x.length, y.length); i++) if (x[i] !== y[i]) return x[i] - y[i];
  return x.length - y.length;
};

// Las instancias de la MIB de un agente, ordenadas como las recorre GetNext.
function instancias(mib) {
  const lista = [];
  const escalar = (nombre, valor) => {
    const [, oid, mod, tipo] = POR_NOMBRE[nombre.toLowerCase()];
    lista.push({ oid: `${oid}.0`, nombre, inst: '0', mod, tipo, valor });
  };
  for (const n of ['sysDescr', 'sysObjectID', 'sysUpTime', 'sysContact', 'sysName', 'sysLocation']) if (mib[n] !== undefined) escalar(n, mib[n]);
  const ifs = mib.ifaces ?? [];
  escalar('ifNumber', ifs.length);
  const col = { ifIndex: (_, i) => i + 1, ifDescr: (f) => f.descr, ifSpeed: (f) => f.speed, ifAdminStatus: (f) => f.admin ?? 1, ifOperStatus: (f) => f.oper ?? 1, ifInOctets: (f) => f.inOctets ?? 0, ifInErrors: (f) => f.inErrors ?? 0, ifOutOctets: (f) => f.outOctets ?? 0 };
  for (const [nombre, valor] of Object.entries(col)) {
    const [, oid, mod, tipo] = POR_NOMBRE[nombre.toLowerCase()];
    ifs.forEach((f, i) => lista.push({ oid: `${oid}.${i + 1}`, nombre, inst: String(i + 1), mod, tipo, valor: valor(f, i) }));
  }
  return lista.sort((a, b) => compararOid(a.oid, b.oid));
}

// «sysName.0», «SNMPv2-MIB::sysName.0», «system», «.1.3.6.1.2.1.1.5.0»… → OID numérico.
function oidDe(texto) {
  const t = texto.replace(/^[\w-]+::/, '').replace(/^iso(?=\.|$)/, '1').replace(/^\./, '');
  if (/^\d+(\.\d+)*$/.test(t)) return t;
  const m = /^([A-Za-z][\w-]*)((?:\.\d+)*)$/.exec(t);
  if (!m) return null;
  const base = POR_NOMBRE[m[1].toLowerCase()]?.[1] ?? GRUPOS[m[1]] ?? Object.entries(GRUPOS).find(([k]) => k.toLowerCase() === m[1].toLowerCase())?.[1];
  return base ? base + m[2] : null;
}

function etiqueta(oid) {
  const o = OBJETOS.find((x) => oid === x[1] || oid.startsWith(`${x[1]}.`));
  if (!o) return Object.entries(GRUPOS).find(([, v]) => v === oid)?.[0] ? `SNMPv2-SMI::${Object.entries(GRUPOS).find(([, v]) => v === oid)[0]}` : `iso.${oid.slice(2)}`;
  const resto = oid.slice(o[1].length);
  if (o[0] === 'sysUpTime' && resto === '.0') return 'DISMAN-EVENT-MIB::sysUpTimeInstance';
  return `${o[2]}::${o[0]}${resto}`;
}

function ticks(t) {
  const cs = t % 100;
  let s = Math.floor(t / 100);
  const d = Math.floor(s / 86400);
  s %= 86400;
  const hms = `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
  return `(${t}) ${d ? `${d} day${d === 1 ? '' : 's'}, ` : ''}${hms}`;
}

function valorTexto(x) {
  if (x.tipo === 'Timeticks') return `Timeticks: ${ticks(x.valor)}`;
  if (x.nombre === 'ifAdminStatus' || x.nombre === 'ifOperStatus') return `INTEGER: ${ESTADO[x.valor] ?? x.valor}`;
  return `${x.tipo}: ${x.valor}`;
}
const fila = (x) => `${etiqueta(x.oid)} = ${valorTexto(x)}`;

function opcionesSnmp(args) {
  const op = { cr: 10 };
  const libres = [];
  const conValor = { '-v': 'v', '-c': 'c', '-u': 'u', '-l': 'l', '-a': 'a', '-A': 'A', '-x': 'x', '-X': 'X', '-t': 't', '-r': 'r', '-O': 'O' };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (conValor[a]) op[conValor[a]] = args[++i];
    else if (/^-Cr\d+$/.test(a)) op.cr = Number(a.slice(3));
    else if (a === '-Cr') op.cr = Number(args[++i]);
    else if (/^-[vcuxXaAl]./.test(a)) op[a[1]] = a.slice(2);
    else if (a.startsWith('-')) continue;
    else libres.push(a);
  }
  return { op, libres };
}

function snmp(sh, ctx, argv) {
  const orden = argv[0];
  if (!instalada(sh, ctx, orden)) return noInstalada(orden);
  const { op, libres } = opcionesSnmp(argv.slice(1));
  const [host, ...oids] = libres;
  const error = (msg) => ({ out: '', err: msg, code: 1 });
  const bulk = orden.startsWith('snmpbulk');
  const walk = orden.endsWith('walk');
  if (!host) return error(`USAGE: ${orden} [OPTIONS] AGENT ${walk ? '[OID]' : 'OID [OID]...'}\n(por ejemplo: ${orden} -v 2c -c comunidad equipo ${walk ? 'system' : 'sysName.0'})`);
  if (!walk && !oids.length) return error(`${orden}: Missing object name`);
  if (!op.v) return error(`${orden}: indica la versión de SNMP con -v (1, 2c o 3)`);
  if (!['1', '2c', '3'].includes(op.v)) return error(`Invalid version specified after -v flag: ${op.v}`);
  if (bulk && op.v === '1') return error(`${orden}: Cannot send V2 PDU on V1 session`);
  if (op.v !== '3' && !op.c) return error('No community name specified.');
  for (const clave of [op.A, op.X]) if (clave !== undefined && clave.length < 8) return error('Error: passphrase chosen is below the length requirements of the USM (min=8).');
  const consultados = (oids.length ? oids : ['mib-2']).map((t) => ({ t, oid: oidDe(t) }));
  const mal = consultados.find((c) => !c.oid);
  if (mal) return error(`${mal.t}: Unknown Object Identifier (Sub-id not found: (top) -> ${mal.t.replace(/^[\w-]+::/, '').split('.')[0]})`);
  const ip = resolver(sh, host);
  if (!ip) return error(`${orden}: Unknown host (${host}) (No such file or directory)`);
  const agente = sh.net.remote[ip]?.snmp;
  const pdu = bulk ? 'GETBULK' : walk ? 'GETNEXT' : 'GET';
  const registro = { orden, host: ip, version: op.v, pdu, nivel: op.v === '3' ? op.l ?? 'noAuthNoPriv' : null, ok: false };
  (sh.snmpLog ??= []).push(registro);
  const timeout = error(`Timeout: No Response from ${host}${op.v === '3' ? '' : '.'}`);
  if (!agente) return timeout;
  if (op.v !== '3') {
    if (!agente.community || agente.community !== op.c) return timeout;
  } else {
    const v3 = agente.v3;
    if (!v3) return timeout;
    if (!op.u) return error(`${orden}: No securityName specified`);
    if (op.u !== v3.user) return error(`${orden}: Unknown user name`);
    const nivel = op.l ?? 'noAuthNoPriv';
    const ORDEN = ['noAuthNoPriv', 'authNoPriv', 'authPriv'];
    if (!ORDEN.includes(nivel)) return error(`Invalid security level specified after -l flag: ${nivel}`);
    if (nivel !== 'noAuthNoPriv' && !op.A) return error(`${orden}: Missing authentication passphrase (-A)`);
    if (nivel === 'authPriv' && !op.X) return error(`${orden}: Missing privacy passphrase (-X)`);
    if (nivel !== 'noAuthNoPriv' && ((op.a ?? 'MD5').toUpperCase() !== v3.auth || op.A !== v3.authPass)) return error(`${orden}: Authentication failure (incorrect password, community or key)`);
    if (nivel === 'authPriv' && ((op.x ?? 'DES').toUpperCase() !== v3.priv || op.X !== v3.privPass)) return error(`${orden}: Decryption error`);
    if (ORDEN.indexOf(nivel) < ORDEN.indexOf(v3.level)) return error(`Error in packet\nReason: authorizationError (access denied to that object)`);
  }
  registro.ok = true;

  const mib = instancias(agente.mib);
  const out = [];
  for (const { oid } of consultados) {
    if (walk) {
      const bajo = mib.filter((x) => x.oid === oid || x.oid.startsWith(`${oid}.`));
      if (!bajo.length) out.push(`${etiqueta(oid)} = No Such Object available on this agent at this OID`);
      else out.push(...bajo.map(fila));
    } else if (bulk) {
      out.push(...mib.filter((x) => compararOid(x.oid, oid) > 0).slice(0, op.cr).map(fila));
    } else {
      const x = mib.find((m) => m.oid === oid);
      if (x) out.push(fila(x));
      else if (OBJETOS.some((o) => o[1] === oid)) out.push(`${etiqueta(oid)} = No Such Instance currently exists at this OID`);
      else out.push(`${etiqueta(oid)} = No Such Object available on this agent at this OID`);
    }
  }
  return { out: out.join('\n') + '\n', err: '', code: 0 };
}

// ── Nagios ──────────────────────────────────────────────────────────────

export const NAGIOS_CFG = '/usr/local/nagios/etc/nagios.cfg';

// Lee nagios.cfg y los cfg_file que enlaza: objetos definidos y errores.
export function revisarNagios(sh, ruta = NAGIOS_CFG) {
  const leer = (p) => getNode(sh.hostCtx.fs, p);
  const principal = leer(ruta);
  if (!principal || principal.type !== 'file') return { falta: true };
  const objetos = { host: [], service: [], command: [], contact: [], timeperiod: [], hostgroup: [] };
  const errores = [];
  for (const m of principal.content.matchAll(/^\s*cfg_file\s*=\s*(\S+)/gm)) {
    const nodo = leer(m[1]);
    if (!nodo) {
      errores.push(`Error: Cannot open config file '${m[1]}' for reading: No such file or directory`);
      continue;
    }
    const lineas = nodo.content.split('\n');
    let actual = null;
    lineas.forEach((l, i) => {
      const d = /^\s*define\s+(\w+)\s*\{/.exec(l);
      if (d) actual = { tipo: d[1], linea: i + 1, fichero: m[1], campos: {} };
      else if (actual && /^\s*\}/.test(l)) {
        (objetos[actual.tipo] ??= []).push(actual);
        actual = null;
      } else if (actual) {
        const c = /^\s*(\w+)\s+(.+?)\s*(;.*)?$/.exec(l);
        if (c) actual.campos[c[1]] = c[2];
      }
    });
  }
  const hosts = new Set(objetos.host.map((h) => h.campos.host_name));
  const ordenes = new Set(objetos.command.map((c) => c.campos.command_name));
  for (const s of objetos.service) {
    const donde = `(config file '${s.fichero}', starting on line ${s.linea})`;
    for (const h of (s.campos.host_name ?? '').split(',').map((x) => x.trim()).filter(Boolean)) {
      if (!hosts.has(h)) errores.push(`Error: Could not find any host matching '${h}' ${donde}`, `Error: Could not expand hostgroups and/or hosts specified in service ${donde}`);
    }
    const cmd = (s.campos.check_command ?? '').split('!')[0];
    if (cmd && !ordenes.has(cmd)) errores.push(`Error: Service check command '${cmd}' specified in service '${s.campos.service_description}' for host '${s.campos.host_name}' not defined anywhere!`);
  }
  for (const h of objetos.host) {
    const cmd = (h.campos.check_command ?? '').split('!')[0];
    if (cmd && !ordenes.has(cmd)) errores.push(`Error: Host check command '${cmd}' specified for host '${h.campos.host_name}' is not defined anywhere!`);
  }
  return { objetos, errores };
}

function nagios(sh, ctx, argv, { readFile, abs }) {
  if (ctx.container || !getNode(sh.hostCtx.fs, '/usr/local/nagios/bin/nagios')) return { out: '', err: 'bash: nagios: orden no encontrada', code: 127 };
  const args = argv.slice(1);
  const ruta = args.find((a) => !a.startsWith('-'));
  const cabecera = ['', 'Nagios Core 4.4.6', 'Copyright (c) 2009-present Nagios Core Development Team and Community Contributors', 'Copyright (c) 1999-2009 Ethan Galstad', 'Last Modified: 2020-04-28', 'License: GPL', '', 'Website: https://www.nagios.org'];
  if (!args.some((a) => /^-\w*v/.test(a) || a === '--verify-config')) {
    return { out: '', err: [...cabecera, 'Usage: nagios [-v] [-s] [-d] <main_config_file>', '', 'Options:', '', '  -v, --verify-config   Verify all configuration data (-v -v for more info)', '  -d, --daemon          Starts Nagios in daemon mode', '', '(Para arrancarlo de verdad está el servicio: sudo systemctl start nagios)'].join('\n'), code: 3 };
  }
  if (!ruta) return { out: '', err: 'Error: no se ha indicado el fichero de configuración principal (nagios -v /usr/local/nagios/etc/nagios.cfg)', code: 1 };
  const r = readFile(ctx, ruta, 'nagios');
  if (r.error) return { out: lines([...cabecera, 'Reading configuration data...', '', `Error: Cannot open main configuration file '${ruta}' for reading!`, '', '***> One or more problems was encountered while processing the config files...']), err: '', code: 1 };
  const { objetos, errores } = revisarNagios(sh, abs(ctx, ruta));
  const out = [...cabecera, 'Reading configuration data...', '   Read main config file okay...'];
  const lectura = errores.filter((e) => e.startsWith('Error: Cannot open'));
  if (lectura.length) return { out: lines([...out, ...lectura, '   Error processing object config files!', '', '', '***> One or more problems was encountered while processing the config files...']), err: '', code: 1 };
  out.push('   Read object config files okay...', '', 'Running pre-flight check on configuration data...', '', 'Checking objects...');
  if (errores.length) {
    out.push(...errores, '', `Total Warnings: 0`, `Total Errors:   ${errores.length}`, '', '***> One or more problems was encountered while running the pre-flight check...', '', '     Check your configuration file(s) to ensure that they contain valid', '     directives and data definitions.  If you are upgrading from a previous', '     version of Nagios, you should be aware that some variables/definitions', '     may have been removed or modified in this version.  Make sure to read', '     the HTML documentation regarding the config files, as well as the', "     'Whats New' section to find out what has changed.");
    return { out: lines(out), err: '', code: 1 };
  }
  const n = (t) => objetos[t]?.length ?? 0;
  out.push(
    `\tChecked ${n('service')} services.`,
    `\tChecked ${n('host')} hosts.`,
    `\tChecked ${n('hostgroup')} host groups.`,
    '\tChecked 0 service groups.',
    `\tChecked ${n('contact')} contacts.`,
    '\tChecked 0 contact groups.',
    `\tChecked ${n('command')} commands.`,
    `\tChecked ${n('timeperiod')} time periods.`,
    '\tChecked 0 host escalations.',
    '\tChecked 0 service escalations.',
    'Checking for circular paths...',
    `\tChecked ${n('host')} hosts`,
    '\tChecked 0 service dependencies',
    '\tChecked 0 host dependencies',
    `\tChecked ${n('timeperiod')} timeperiods`,
    'Checking global event handlers...',
    'Checking obsessive compulsive processor commands...',
    'Checking misc settings...',
    '',
    'Total Warnings: 0',
    'Total Errors:   0',
    '',
    'Things look okay - No serious problems were detected during the pre-flight check',
  );
  return { out: lines(out), err: '', code: 0 };
}

const lines = (arr) => arr.join('\n') + '\n';

export function makeNetmonCommands({ readFile, writeFile, abs }) {
  return {
    nmap: (sh, ctx, argv) => nmap(sh, ctx, argv),
    tcpdump: (sh, ctx, argv) => tcpdump(sh, ctx, argv, { readFile, writeFile, abs }),
    snmpget: (sh, ctx, argv) => snmp(sh, ctx, argv),
    snmpwalk: (sh, ctx, argv) => snmp(sh, ctx, argv),
    snmpbulkwalk: (sh, ctx, argv) => snmp(sh, ctx, argv),
    snmpbulkget: (sh, ctx, argv) => snmp(sh, ctx, argv),
    nagios: (sh, ctx, argv) => nagios(sh, ctx, argv, { readFile, abs }),
  };
}
