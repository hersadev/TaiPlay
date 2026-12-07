// PDF del esquema de un tema o de un bloque entero del temario. Se carga
// solo al pulsar «Descargar» (import dinámico), así no pesa en la página.

import { BLOQUES, TEMAS } from '../data/temario/index.js';
import { esquemaTema } from './esquema.js';
import { testFicha } from './testFicha.js';
import { A4, Maquetador, anchoTexto, runsDe } from './pdf.js';

// Paleta Gruvbox clara, la del modo día de la web.
const ACENTO = '#b57614';
const TINTA = '#282828';
const GRIS = '#7c6f64';
const RAYA = '#d5c4a1';
const FONDO = '#fbf1c7';

const CUERPO = 9.5;
const SANGRIA = 13; // por nivel de viñeta

const fecha = (d) => d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });

// Cabecera del tema: etiqueta, título y epígrafe oficial.
function cabecera(m, e) {
  m.parrafo([{ t: e.etiqueta.toUpperCase(), b: true }], { cuerpo: 9, tinta: ACENTO });
  m.espacio(3);
  m.parrafo([{ t: e.titulo, b: true }], { cuerpo: 19, interlineado: 23, tinta: TINTA });
  m.espacio(3);
  m.parrafo([{ t: e.subtitulo, i: true }], { cuerpo: 8.5, tinta: GRIS });
  m.espacio(8);
  m.linea(m.margen.izq, m.y, m.margen.izq + m.ancho, m.y, ACENTO, 1.2);
  m.espacio(4);
}

function titulo(m, texto) {
  const runs = [{ t: texto, b: true }];
  const opts = { cuerpo: 11.5, x: 9, tinta: TINTA };
  // Que el título no se quede solo al pie: con él, al menos dos líneas más.
  m.asegurar(12 + m.alto(runs, opts) + 2 * CUERPO * 1.32);
  m.espacio(10);
  const arriba = m.y;
  m.parrafo(runs, opts);
  m.rect(m.margen.izq, m.y - 2.5, 3, arriba - m.y, ACENTO);
  m.espacio(3);
}

function bloques(m, e) {
  for (const b of e.bloques) {
    if (b.type === 'h') titulo(m, b.text);
    else if (b.type === 'items')
      for (const it of b.items) {
        const x = SANGRIA * (it.nivel + 1) + (it.marca.endsWith('.') ? 3 : 0);
        m.espacio(it.nivel ? 0.5 : 2);
        m.parrafo(runsDe(it.text), {
          x,
          cuerpo: it.nivel ? CUERPO - 0.5 : CUERPO,
          marca: it.marca,
          sangriaMarca: it.marca.endsWith('.') ? 13 : 9,
          tinta: TINTA,
          tintaB: '#000000',
        });
      }
    else if (b.type === 'table') {
      m.espacio(5);
      m.tabla(b.head, b.rows, { x: SANGRIA, raya: RAYA });
      m.espacio(3);
    } else {
      m.espacio(5);
      m.codigo(b.text, { x: SANGRIA });
      m.espacio(3);
    }
  }
}

// Las preguntas del test de la ficha, con su respuesta.
function clave(m, e) {
  titulo(m, 'Preguntas clave');
  e.clave.forEach((c, i) => {
    m.asegurar(3 * CUERPO * 1.32);
    m.espacio(3);
    m.parrafo(runsDe(c.q), { x: SANGRIA + 3, marca: `${i + 1}.`, sangriaMarca: 13, cuerpo: CUERPO, tinta: TINTA });
    m.parrafo([{ t: '→ ' }, ...runsDe(c.a, { b: true })], { x: SANGRIA + 3, cuerpo: CUERPO, tinta: ACENTO, tintaB: '#000000' });
  });
}

function tema(m, e) {
  cabecera(m, e);
  bloques(m, e);
  clave(m, e);
}

const pie = (rotulo) => (m, i, total) => {
  const izq = m.margen.izq;
  const der = izq + m.ancho;
  const y = 30;
  m.linea(izq, y + 10, der, y + 10, RAYA);
  m.texto(`TaiPlay · ${rotulo}`, izq, y, { cuerpo: 7.5, tinta: GRIS });
  const num = `${i + 1} / ${total}`;
  m.texto(num, der - anchoTexto(num, 'F1', 7.5), y, { cuerpo: 7.5, tinta: GRIS });
};

const AVISO = 'Esquema de la ficha de repaso de TaiPlay: resume lo esencial, pero no sustituye al estudio completo del tema ni a la lectura de la norma.';

function aviso(m) {
  m.espacio(14);
  m.parrafo([{ t: AVISO, i: true }], { cuerpo: 7.5, tinta: GRIS });
}

// preguntas: las del banco (ALL_QUESTIONS), para incluir en la clave las
// oficiales del test de cada ficha.
export function pdfTema(temaId, preguntas = []) {
  const t = TEMAS.find((x) => x.id === temaId);
  if (!t) throw new Error(`No existe el tema ${temaId}`);
  const e = esquemaTema(t, testFicha(t, preguntas));
  const m = new Maquetador();
  tema(m, e);
  aviso(m);
  return m.pdf({ titulo: `Esquema · ${e.etiqueta} · ${e.titulo}`, pie: pie(`Esquema · ${e.etiqueta} · ${e.titulo}`) });
}

// Bloque: portada con el índice (y en qué página empieza cada tema) y un
// tema por página nueva.
export function pdfBloque(n, preguntas = [], hoy = new Date()) {
  const b = BLOQUES.find((x) => x.n === n);
  if (!b) throw new Error(`No existe el bloque ${n}`);
  const temas = TEMAS.filter((t) => t.bloque === n).map((t) => esquemaTema(t, testFicha(t, preguntas)));
  const m = new Maquetador();
  const empiezan = temas.map((e) => {
    m.nuevaPagina();
    const p = m.actual;
    tema(m, e);
    return p;
  });
  aviso(m);

  const alto = A4.alto;
  m.irA(0, alto - 172);
  m.rect(0, alto - 150, A4.ancho, 150, FONDO);
  m.texto('TAIPLAY · ESQUEMA DE REPASO', m.margen.izq, alto - 60, { fuente: 'F2', cuerpo: 9, tinta: ACENTO });
  m.texto(`Bloque ${b.roman}`, m.margen.izq, alto - 94, { fuente: 'F2', cuerpo: 28, tinta: TINTA });
  m.texto(b.title, m.margen.izq, alto - 120, { fuente: 'F2', cuerpo: 14, tinta: TINTA });
  m.parrafo([{ t: `${temas.length} temas · ${fecha(hoy)}` }], { cuerpo: 9, tinta: GRIS });
  m.espacio(20);
  m.parrafo([{ t: 'ÍNDICE', b: true }], { cuerpo: 9, tinta: ACENTO });
  m.espacio(4);
  temas.forEach((e, i) => {
    m.espacio(6);
    const pag = String(empiezan[i] + 1);
    m.parrafo([{ t: `Tema ${i + 1}. `, b: true }, { t: e.titulo }], { cuerpo: 10.5, ancho: m.ancho - 40, tinta: TINTA });
    m.texto(pag, m.margen.izq + m.ancho - anchoTexto(pag, 'F2', 10.5), m.y, { fuente: 'F2', cuerpo: 10.5, tinta: ACENTO });
    m.parrafo([{ t: e.subtitulo, i: true }], { cuerpo: 7.5, ancho: m.ancho - 40, tinta: GRIS });
    m.linea(m.margen.izq, m.y - 4, m.margen.izq + m.ancho, m.y - 4, RAYA, 0.3);
  });

  const rotulo = `Esquema del Bloque ${b.roman} · ${b.title}`;
  return m.pdf({ titulo: rotulo, pie: (mm, i, total) => i > 0 && pie(rotulo)(mm, i, total) });
}

export const nombreTema = (temaId) => `TaiPlay-esquema-${temaId}.pdf`;
export const nombreBloque = (n) => `TaiPlay-esquema-bloque-${BLOQUES.find((b) => b.n === n)?.roman ?? n}.pdf`;
