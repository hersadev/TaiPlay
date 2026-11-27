// Acceso con código, sin React para poder probarlo y usarlo desde Node
// (scripts/codigo.js). En la app solo viajan los hashes de los códigos,
// nunca los códigos en claro.

// Se mezcla con cada código antes de calcular el hash. Cambiarla invalida
// todos los códigos a la vez.
export const SAL = 'taiplay-acceso-v1';

// Letras y cifras sin las que se confunden al copiarlas (0/O, 1/I/L).
export const ALFABETO = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

// Da igual cómo lo escriba la persona: «tai-abcd-efgh», «TAI ABCD EFGH»…
export const normalizar = (codigo) => String(codigo).toUpperCase().replace(/[^A-Z0-9]/g, '');

// «TAI-XXXX-XXXX» con `azar(n)` → entero en [0, n).
export function generarCodigo(azar) {
  const parte = () => Array.from({ length: 4 }, () => ALFABETO[azar(ALFABETO.length)]).join('');
  return `TAI-${parte()}-${parte()}`;
}

export const hashCodigo = (codigo) => sha256(`${SAL}:${normalizar(codigo)}`);

// El nombre de quien tiene cada código va cifrado con ese mismo código: en
// el repositorio público solo se ve texto ilegible, y al entrar la app lo
// descifra para el aviso. Es un XOR con bytes sacados de SHA-256(código, iv,
// bloque); el iv (aleatorio) hace que renombrar un código no reutilice bytes.
function claveNombre(codigo, iv, largo) {
  let hex = '';
  for (let i = 0; hex.length < largo * 2; i++) hex += sha256(`${SAL}:nombre:${normalizar(codigo)}:${iv}:${i}`);
  return Uint8Array.from({ length: largo }, (_, i) => parseInt(hex.slice(i * 2, i * 2 + 2), 16));
}

export function cifrarNombre(codigo, nombre, iv) {
  const bytes = new TextEncoder().encode(nombre);
  const clave = claveNombre(codigo, iv, bytes.length);
  return Array.from(bytes, (b, i) => (b ^ clave[i]).toString(16).padStart(2, '0')).join('');
}

export function descifrarNombre(codigo, cifrado, iv) {
  const bytes = Uint8Array.from(cifrado.match(/../g) ?? [], (h) => parseInt(h, 16));
  const clave = claveNombre(codigo, iv, bytes.length);
  return new TextDecoder().decode(bytes.map((b, i) => b ^ clave[i]));
}

// «Android (móvil)», «macOS (ordenador)»… a partir del user agent. Basta para
// distinguir dispositivos en el aviso; no identifica a nadie.
export function describirDispositivo(ua = '') {
  const so =
    [
      [/iPhone|iPad|iPod/, 'iOS'],
      [/Android/, 'Android'],
      [/Mac OS X|Macintosh/, 'macOS'],
      [/Windows/, 'Windows'],
      [/CrOS/, 'ChromeOS'],
      [/Linux/, 'Linux'],
    ].find(([re]) => re.test(ua))?.[1] ?? 'sistema desconocido';
  const tipo = /iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua)) ? 'tablet' : /Mobi|iPhone|iPod/.test(ua) ? 'móvil' : 'ordenador';
  return `${so} (${tipo})`;
}

// El mensaje que se publica en ntfy.sh (formato JSON de su API).
export const mensajeAviso = (canal, nota, dispositivo, local = false) => ({
  topic: canal,
  title: 'TaiPlay: dispositivo nuevo',
  message: `${nota} ha entrado desde ${dispositivo}${local ? ' · pruebas en local' : ''}`,
  tags: ['key'],
});

// SHA-256 en JavaScript puro: crypto.subtle solo existe en páginas https o
// en localhost, y la app también se sirve por http desde Docker.
const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01,
  0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc,
  0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da, 0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
  0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070, 0x19a4c116, 0x1e376c08,
  0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
  0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

export function sha256(texto) {
  const datos = new TextEncoder().encode(texto);
  const largo = Math.ceil((datos.length + 9) / 64) * 64;
  const m = new Uint8Array(largo);
  m.set(datos);
  m[datos.length] = 0x80;
  const vista = new DataView(m.buffer);
  vista.setUint32(largo - 8, Math.floor((datos.length * 8) / 2 ** 32));
  vista.setUint32(largo - 4, (datos.length * 8) >>> 0);

  const h = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const w = new Uint32Array(64);
  const rot = (x, n) => (x >>> n) | (x << (32 - n));
  for (let off = 0; off < largo; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = vista.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const s0 = rot(w[i - 15], 7) ^ rot(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rot(w[i - 2], 17) ^ rot(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = w[i - 16] + s0 + w[i - 7] + s1;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const t1 = (hh + (rot(e, 6) ^ rot(e, 11) ^ rot(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) >>> 0;
      const t2 = ((rot(a, 2) ^ rot(a, 13) ^ rot(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
      hh = g;
      g = f;
      f = e;
      e = (d + t1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) >>> 0;
    }
    h[0] += a;
    h[1] += b;
    h[2] += c;
    h[3] += d;
    h[4] += e;
    h[5] += f;
    h[6] += g;
    h[7] += hh;
  }
  return Array.from(h, (x) => x.toString(16).padStart(8, '0')).join('');
}
