// Generador de PDF mínimo, sin dependencias, para los esquemas del temario.
//
// Usa las fuentes estándar que trae cualquier lector de PDF (Helvetica,
// Courier y Symbol), así que no hay que incrustar ninguna: el fichero pesa
// poco y el código cabe en unos KB. Helvetica va con WinAnsiEncoding, que
// cubre el castellano (á, ñ, ü, ¿, ¡, «», €, –, —…); las flechas y el signo
// menos salen de Symbol, y los superíndices (2¹⁰, 2ⁿ) se pintan como
// números pequeños elevados.
//
// Uso: const m = new Maquetador(); m.parrafo(runs, opciones)…; m.pdf(info).
// Un run es { t, b, i, code } (texto, negrita, cursiva, código); runsDe()
// los saca del texto enriquecido de las fichas (**negrita**, `código`…).

import { INLINE } from '../utils/richtext.js';

// Anchos de los glifos (en milésimas del cuerpo) para los códigos 32-255 de
// WinAnsiEncoding, sacados de los AFM de Adobe. La cursiva mide igual que la
// redonda, y Courier, 600 todos.
const HELVETICA = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278,
  278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722,
  667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556,
  556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584, 0, 556, 0, 222, 556, 333, 1000, 556, 556, 333, 1000, 667, 333,
  1000, 0, 611, 0, 0, 222, 222, 333, 333, 350, 556, 1000, 333, 1000, 500, 333, 944, 0, 500, 500, 278, 333, 556, 556, 556, 556, 260, 556,
  333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 556, 537, 278, 333, 333, 365, 556, 834, 834, 834, 611, 667, 667, 667,
  667, 667, 667, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667,
  667, 611, 556, 556, 556, 556, 556, 556, 889, 500, 556, 556, 556, 556, 278, 278, 278, 278, 556, 556, 556, 556, 556, 556, 556, 584, 611,
  556, 556, 556, 556, 500, 556, 500,
];
const HELVETICA_BOLD = [
  278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333,
  333, 584, 584, 584, 611, 975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778, 667, 778, 722, 667, 611, 722,
  667, 944, 667, 667, 611, 333, 278, 333, 584, 556, 333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611, 611,
  611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584, 0, 556, 0, 278, 556, 500, 1000, 556, 556, 333, 1000, 667, 333,
  1000, 0, 611, 0, 0, 278, 278, 500, 500, 350, 556, 1000, 333, 1000, 556, 333, 944, 0, 500, 556, 278, 333, 556, 556, 556, 556, 280, 556,
  333, 737, 370, 556, 584, 333, 737, 333, 400, 584, 333, 333, 333, 611, 556, 278, 333, 333, 365, 556, 834, 834, 834, 611, 722, 722, 722,
  722, 722, 722, 1000, 722, 667, 667, 667, 667, 278, 278, 278, 278, 722, 722, 778, 778, 778, 778, 778, 584, 778, 722, 722, 722, 722, 667,
  667, 611, 556, 556, 556, 556, 556, 556, 889, 556, 556, 556, 556, 556, 278, 278, 278, 278, 611, 611, 611, 611, 611, 611, 611, 584, 611,
  611, 611, 611, 611, 556, 611, 556,
];

// Caracteres de WinAnsi fuera de Latin-1 (zona 128-159).
const WIN_ANSI = {
  '€': 128, '‚': 130, 'ƒ': 131, '„': 132, '…': 133, '†': 134, '‡': 135, 'ˆ': 136, '‰': 137, 'Š': 138, '‹': 139, 'Œ': 140, 'Ž': 142,
  '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '˜': 152, '™': 153, 'š': 154, '›': 155, 'œ': 156, 'ž': 158,
  'Ÿ': 159,
};
const SYMBOL = { '→': [174, 987], '−': [45, 549], '←': [172, 987], '↔': [171, 1042], '≤': [163, 549], '≥': [179, 549], '≠': [185, 549] };
const SUPER = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', 'ⁿ': 'n', '⁻': '-', '⁺': '+' };

const FUENTES = {
  F1: 'Helvetica',
  F2: 'Helvetica-Bold',
  F3: 'Helvetica-Oblique',
  F4: 'Helvetica-BoldOblique',
  F5: 'Courier',
  F6: 'Courier-Bold',
  F7: 'Symbol',
};

// Código WinAnsi de un carácter, o null si la fuente no lo tiene.
export function winAnsi(ch) {
  const c = ch.codePointAt(0);
  if ((c >= 32 && c < 127) || (c >= 160 && c < 256)) return c;
  return WIN_ANSI[ch] ?? null;
}

const anchoGlifo = (ch, fuente) => {
  if (fuente === 'F7') return SYMBOL[ch]?.[1] ?? 0;
  if (fuente === 'F5' || fuente === 'F6') return 600;
  const tabla = fuente === 'F2' || fuente === 'F4' ? HELVETICA_BOLD : HELVETICA;
  return tabla[(winAnsi(ch) ?? 63) - 32] ?? 0;
};

export const anchoTexto = (texto, fuente, cuerpo) => {
  let w = 0;
  for (const ch of texto) w += anchoGlifo(ch, fuente);
  return (w * cuerpo) / 1000;
};

// Texto → cadena literal de PDF con los códigos de la fuente.
function literal(texto, fuente) {
  let s = '(';
  for (const ch of texto) {
    const c = fuente === 'F7' ? SYMBOL[ch][0] : (winAnsi(ch) ?? 63);
    if (c === 40 || c === 41 || c === 92) s += '\\' + String.fromCharCode(c);
    else if (c < 32 || c > 126) s += '\\' + c.toString(8).padStart(3, '0');
    else s += String.fromCharCode(c);
  }
  return s + ')';
}

const n = (x) => (Math.round(x * 100) / 100).toString();
const color = (hex) =>
  [1, 3, 5].map((i) => n(parseInt(hex.slice(i, i + 2), 16) / 255)).join(' ');

// Texto enriquecido en línea → runs. La negrita y la cursiva pueden llevar
// código dentro.
export function runsDe(texto, base = {}) {
  return texto.split(INLINE).flatMap((p, i) => {
    if (!p) return [];
    if (i % 2 === 0) return [{ ...base, t: p }];
    if (p.startsWith('`')) return [{ ...base, code: true, t: p.slice(1, -1) }];
    if (p.startsWith('**')) return runsDe(p.slice(2, -2), { ...base, b: true });
    return runsDe(p.slice(1, -1), { ...base, i: true });
  });
}

const fuenteDe = (r) => (r.sym ? 'F7' : r.code ? (r.b ? 'F6' : 'F5') : r.b ? (r.i ? 'F4' : 'F2') : r.i ? 'F3' : 'F1');

// Separa de cada run los caracteres que no son de Helvetica: flechas y
// signos de Symbol y superíndices. Los que no tiene ninguna fuente salen «?».
function trocear(run) {
  const out = [];
  let actual = null;
  for (const ch of run.t) {
    const tipo = SYMBOL[ch] && !run.code ? 'sym' : SUPER[ch] ? 'sup' : 'txt';
    const t = tipo === 'sup' ? SUPER[ch] : ch;
    if (actual?.tipo === tipo) actual.t += t;
    else out.push((actual = { ...run, tipo, t, sym: tipo === 'sym', sup: tipo === 'sup' }));
  }
  return out;
}

export const A4 = { ancho: 595.28, alto: 841.89 };

export class Maquetador {
  constructor({ margen = { arriba: 58, abajo: 56, izq: 50, der: 50 } } = {}) {
    this.margen = margen;
    this.ancho = A4.ancho - margen.izq - margen.der;
    this.paginas = [];
    this.nuevaPagina();
  }

  get pagina() {
    return this.paginas[this.actual];
  }

  nuevaPagina() {
    this.paginas.push([]);
    this.actual = this.paginas.length - 1;
    this.y = A4.alto - this.margen.arriba;
  }

  // Cambia a una página ya creada (para rellenar después un índice).
  irA(i, y = A4.alto - this.margen.arriba) {
    this.actual = i;
    this.y = y;
  }

  // Salta de página si no caben h puntos más.
  asegurar(h) {
    if (this.y - h < this.margen.abajo) this.nuevaPagina();
  }

  espacio(h) {
    this.y -= h;
  }

  rect(x, y, w, h, relleno) {
    this.pagina.push(`${color(relleno)} rg ${n(x)} ${n(y)} ${n(w)} ${n(h)} re f`);
  }

  linea(x1, y1, x2, y2, trazo, grosor = 0.5) {
    this.pagina.push(`${color(trazo)} RG ${n(grosor)} w ${n(x1)} ${n(y1)} m ${n(x2)} ${n(y2)} l S`);
  }

  // Un trozo de texto en una posición, sin cortar.
  texto(t, x, y, { fuente = 'F1', cuerpo = 10, tinta = '#282828', subir = 0 } = {}) {
    if (!t) return;
    // La elevación (Ts) sobrevive a ET: se devuelve a 0 al acabar.
    const [sube, baja] = subir ? [` ${n(subir)} Ts`, ' 0 Ts'] : ['', ''];
    this.pagina.push(`BT ${color(tinta)} rg /${fuente} ${n(cuerpo)} Tf${sube} ${n(x)} ${n(y)} Td ${literal(t, fuente)} Tj${baja} ET`);
  }

  // Corta los runs en líneas de como mucho `ancho` puntos. Cada línea es una
  // lista de trozos { t, fuente, cuerpo, subir, tinta, x }.
  lineas(runs, { ancho = this.ancho, cuerpo = 10, tinta = '#282828', tintaB = tinta, tintaCode = '#7c2d12' } = {}) {
    const piezas = runs.flatMap(trocear).map((r) => ({
      ...r,
      fuente: r.sup ? fuenteDe({ ...r, sup: false }) : fuenteDe(r),
      cuerpo: (r.sup ? 0.68 : r.code ? 0.92 : 1) * cuerpo,
      subir: r.sup ? cuerpo * 0.36 : 0,
      tinta: r.code ? tintaCode : r.b ? tintaB : tinta,
    }));
    // Palabras: secuencias sin espacios, que pueden mezclar estilos («**L1**,»).
    const palabras = [];
    let palabra = null;
    let hueco = null; // el espacio antes de la palabra, con la fuente en que va
    for (const p of piezas) {
      for (const parte of p.t.split(/( +)/)) {
        if (!parte) continue;
        if (parte.startsWith(' ')) {
          hueco = { fuente: p.fuente, cuerpo: p.cuerpo, tinta: p.tinta, w: anchoTexto(' ', p.fuente, p.cuerpo) };
          palabra = null;
          continue;
        }
        if (!palabra) palabras.push((palabra = { trozos: [], w: 0, hueco }));
        hueco = null;
        const w = anchoTexto(parte, p.fuente, p.cuerpo);
        palabra.trozos.push({ ...p, t: parte, w });
        palabra.w += w;
      }
    }
    const out = [];
    let linea = [];
    let x = 0;
    const cerrar = () => {
      if (linea.length) out.push(linea);
      linea = [];
      x = 0;
    };
    const poner = (trozo) => {
      const prev = linea[linea.length - 1];
      if (prev && prev.fuente === trozo.fuente && prev.cuerpo === trozo.cuerpo && prev.subir === trozo.subir && prev.tinta === trozo.tinta && prev.x + prev.w === x) {
        prev.t += trozo.t;
        prev.w += trozo.w;
      } else linea.push({ ...trozo, x });
      x += trozo.w;
    };
    for (const p of palabras) {
      const h = p.hueco;
      const espacio = h?.w ?? 0;
      if (linea.length && x + espacio + p.w > ancho) cerrar();
      if (linea.length && h) {
        const prev = linea[linea.length - 1];
        if (prev.fuente === h.fuente && prev.cuerpo === h.cuerpo && prev.tinta === h.tinta && !prev.subir) {
          prev.t += ' ';
          prev.w += espacio;
        }
        x += espacio;
      }
      for (const t of p.trozos) {
        if (t.w <= ancho - x) {
          poner(t);
          continue;
        }
        // Una palabra que no cabe ni sola (una URL, un comando): se corta
        // por caracteres.
        for (const ch of t.t) {
          const w = anchoTexto(ch, t.fuente, t.cuerpo);
          if (x + w > ancho && linea.length) cerrar();
          poner({ ...t, t: ch, w });
        }
      }
    }
    cerrar();
    return out;
  }

  // Un párrafo: corta en líneas y las pinta, saltando de página cuando hace
  // falta. `marca` (una viñeta o «1.») se pinta a la izquierda de la primera
  // línea, en `x - sangriaMarca`.
  parrafo(runs, { x = 0, ancho = this.ancho - x, cuerpo = 10, interlineado = cuerpo * 1.32, marca, tintaMarca = '#b57614', sangriaMarca = 10, ...estilo } = {}) {
    const lineas = this.lineas(runs, { ancho, cuerpo, ...estilo });
    lineas.forEach((l, i) => {
      this.asegurar(interlineado);
      this.y -= interlineado;
      const base = this.margen.izq + x;
      if (i === 0 && marca) {
        const f = marca === '•' ? 'F2' : 'F1';
        this.texto(marca, base - sangriaMarca, this.y, { fuente: f, cuerpo, tinta: tintaMarca });
      }
      for (const t of l) this.texto(t.t, base + t.x, this.y, t);
    });
    return lineas.length;
  }

  // Alto que ocuparía un párrafo (para no dejar un título solo al pie).
  alto(runs, { x = 0, ancho = this.ancho - x, cuerpo = 10, interlineado = cuerpo * 1.32, ...estilo } = {}) {
    return this.lineas(runs, { ancho, cuerpo, ...estilo }).length * interlineado;
  }

  // Tabla sencilla: columnas proporcionales a su contenido, celdas que se
  // cortan en líneas, cabecera en negrita con fondo.
  tabla(cabecera, filas, { x = 0, cuerpo = 8.5, fondo = '#f2e5bc', raya = '#d5c4a1' } = {}) {
    const ancho = this.ancho - x;
    const pad = 4;
    const inter = cuerpo * 1.3;
    const todas = [cabecera, ...filas].map((f) => f.map((c) => runsDe(c)));
    const cols = cabecera.length;
    const natural = Array.from({ length: cols }, (_, j) =>
      Math.max(30, ...todas.map((f) => (f[j] ?? []).reduce((w, r) => w + anchoTexto(r.t, fuenteDe(r), cuerpo), 0) + 2 * pad)),
    );
    const suma = natural.reduce((a, b) => a + b, 0);
    const anchos = suma <= ancho ? natural : natural.map((w) => (w / suma) * ancho);
    todas.forEach((fila, i) => {
      const celdas = anchos.map((w, j) => this.lineas(fila[j] ?? [], { ancho: w - 2 * pad, cuerpo, tinta: '#282828' }));
      const h = Math.max(1, ...celdas.map((c) => c.length)) * inter + 2 * pad - 2;
      this.asegurar(h);
      const arriba = this.y;
      const izq = this.margen.izq + x;
      const total = anchos.reduce((a, b) => a + b, 0);
      if (i === 0) this.rect(izq, arriba - h, total, h, fondo);
      let cx = izq;
      celdas.forEach((lineas, j) => {
        lineas.forEach((l, k) => {
          const y = arriba - pad - (k + 1) * inter + 2;
          for (const t of l) this.texto(t.t, cx + pad + t.x, y, i === 0 ? { ...t, fuente: t.fuente === 'F1' ? 'F2' : t.fuente } : t);
        });
        cx += anchos[j];
      });
      this.y = arriba - h;
      this.linea(izq, this.y, izq + total, this.y, raya);
    });
  }

  // Bloque de código: Courier sobre un fondo claro, línea a línea.
  codigo(texto, { x = 0, cuerpo = 8.5, fondo = '#f2e5bc' } = {}) {
    const inter = cuerpo * 1.3;
    const pad = 5;
    const ancho = this.ancho - x;
    const lineas = texto.split('\n').flatMap((l) => this.lineas([{ t: l.replace(/ /g, ' ') || ' ', code: true }], { ancho: ancho - 2 * pad, cuerpo: cuerpo / 0.92, tintaCode: '#3c3836' }));
    let i = 0;
    while (i < lineas.length) {
      this.asegurar(inter + 2 * pad);
      const caben = Math.max(1, Math.floor((this.y - this.margen.abajo - 2 * pad) / inter));
      const trozo = lineas.slice(i, i + caben);
      const h = trozo.length * inter + 2 * pad;
      this.rect(this.margen.izq + x, this.y - h, ancho, h, fondo);
      trozo.forEach((l, k) => {
        for (const t of l) this.texto(t.t, this.margen.izq + x + pad + t.x, this.y - pad - (k + 1) * inter + 2, t);
      });
      this.y -= h;
      i += trozo.length;
    }
  }

  // El documento terminado, como bytes. `pie(m, i, total)` pinta lo que se
  // repite en cada página (cabecera, número).
  pdf({ titulo = '', pie } = {}) {
    if (pie) this.paginas.forEach((_, i) => (this.irA(i), pie(this, i, this.paginas.length)));
    const objs = [];
    const add = (s) => objs.push(s) && objs.length;
    const catalogo = add('');
    const raiz = add('');
    const fuentes = Object.entries(FUENTES).map(
      ([id, base]) => [id, add(`<< /Type /Font /Subtype /Type1 /BaseFont /${base}${base === 'Symbol' ? '' : ' /Encoding /WinAnsiEncoding'} >>`)],
    );
    const recursos = `<< /Font << ${fuentes.map(([id, o]) => `/${id} ${o} 0 R`).join(' ')} >> >>`;
    const hojas = this.paginas.map((ops) => {
      const cont = ops.join('\n');
      const c = add(`<< /Length ${cont.length} >>\nstream\n${cont}\nendstream`);
      return add(`<< /Type /Page /Parent ${raiz} 0 R /MediaBox [0 0 ${A4.ancho} ${A4.alto}] /Resources ${recursos} /Contents ${c} 0 R >>`);
    });
    objs[catalogo - 1] = `<< /Type /Catalog /Pages ${raiz} 0 R >>`;
    objs[raiz - 1] = `<< /Type /Pages /Kids [${hojas.map((h) => `${h} 0 R`).join(' ')}] /Count ${hojas.length} >>`;
    const info = add(`<< /Title ${utf16(titulo)} /Creator (TaiPlay) /Producer (TaiPlay) >>`);

    let out = '%PDF-1.4\n';
    const offsets = objs.map((o, i) => {
      const at = out.length;
      out += `${i + 1} 0 obj\n${o}\nendobj\n`;
      return at;
    });
    const xref = out.length;
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
    out += offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('');
    out += `trailer\n<< /Size ${objs.length + 1} /Root ${catalogo} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    // Todo es ASCII (lo demás va con escapes octales): un carácter, un byte.
    return Uint8Array.from(out, (c) => c.charCodeAt(0));
  }
}

// Cadena de texto de PDF en UTF-16BE (para el título, con acentos).
const utf16 = (s) =>
  '<FEFF' +
  Array.from(s)
    .flatMap((ch) => {
      const c = ch.codePointAt(0);
      if (c < 0x10000) return [c];
      const v = c - 0x10000;
      return [0xd800 + (v >> 10), 0xdc00 + (v & 0x3ff)];
    })
    .map((u) => u.toString(16).padStart(4, '0').toUpperCase())
    .join('') +
  '>';
