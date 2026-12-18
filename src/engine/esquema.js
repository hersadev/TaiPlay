// Esquema de repaso de una ficha del temario: lo que se descarga en PDF al
// aprobar el test del tema (o de todos los de un bloque).
//
// Sale de la propia ficha, así que nunca se desfasa de ella. Las fichas
// marcan en **negrita** lo que hay que saberse; el esquema se queda con esas
// frases, convierte los párrafos en viñetas, conserva listas, tablas y
// código, y quita las glosas entre paréntesis pensadas para quien lee el
// tema por primera vez («se aprobó en referéndum (una votación directa…)»).

import { blocks } from '../utils/richtext.js';

// Abreviaturas tras las que un punto no cierra la frase («art. 13.2»).
const ABREV = /(?:^|[\s(«])(?:arts?|núm|ej|etc|apdo|aprox|máx|mín|pág|cap|vs|sra?|ee|uu|disp|adic|ss)\.$/i;

const pares = (s, marca) => s.split(marca).length % 2 === 1;

// Parte un texto en frases sin cortar dentro de la negrita ni del código.
export function frases(text) {
  const out = [];
  let desde = 0;
  const re = /[.!?…](?=\s+[«¿¡*`"A-ZÁÉÍÓÚÑ])/g;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    const antes = text.slice(desde, m.index + 1);
    if (ABREV.test(antes) || !pares(antes, '**') || !pares(antes, '`')) continue;
    out.push(antes.trim());
    desde = m.index + 1;
  }
  const resto = text.slice(desde).trim();
  if (resto) out.push(resto);
  return out;
}

// Sin datos: ni negrita, ni cursiva, ni código, ni cifras, ni siglas.
const sinDatos = (t) => !/[*`\d]|[A-ZÁÉÍÓÚÑ]{2,}/.test(t);

// Quita lo que solo explica con otras palabras y no aporta datos: los
// paréntesis («se aprobó en referéndum (una votación directa…)») y las
// subordinadas del tipo «, es decir, …» o «, que …». Los que llevan datos se
// quedan: «(art. 167)», «(LAN)», «, que necesita **mayoría absoluta**».
export function sinGlosas(text) {
  const fuera = (re) => (t) =>
    t.replace(re, (todo, pos) => (sinDatos(todo) && pares(t.slice(0, pos), '**') ? '' : todo));
  return [
    fuera(/ \([^()]{1,140}\)/g),
    fuera(/, (?:es decir|o sea),? [^,;:.()]*,?(?=[\s;:.)]|$)/g),
    fuera(/, (?:que|porque|ya que|lo que|para que|pues)\b[^,;:.()]*,?(?=[\s;:.)]|$)/g),
  ]
    .reduce((t, f) => f(t), text)
    .replace(/\s+([,.;:])/g, '$1');
}

const destacada = (f) => f.includes('**');

// Un elemento de lista se queda con su primera frase y las destacadas.
const condensarItem = (text) => {
  const fs = frases(text);
  return sinGlosas(fs.filter((f, i) => i === 0 || destacada(f)).join(' '));
};

// Bloques del esquema: { type: 'h', text }, { type: 'items', items: [{ text,
// nivel, marca }] }, { type: 'table', head, rows } y { type: 'code', text }.
export function esquemaBloques(body) {
  const out = [];
  let items = null;
  let seccion = [];
  const push = (it) => {
    if (!items) out.push((items = { type: 'items', items: [] }));
    items.items.push(it);
    seccion.push(it);
  };
  const cerrar = () => (items = null);
  const src = blocks(body);
  let primerParrafo = null;
  let anidar = false; // la lista que sigue cuelga del párrafo anterior
  const finSeccion = () => {
    // Una sección sin nada destacado conserva al menos su idea principal.
    if (!seccion.length && primerParrafo) push({ text: sinGlosas(frases(primerParrafo)[0]), nivel: 0, marca: '•' });
    seccion = [];
    primerParrafo = null;
  };
  src.forEach((b, i) => {
    if (b.type === 'h') {
      finSeccion();
      cerrar();
      out.push({ type: 'h', text: b.text });
    } else if (b.type === 'p') {
      primerParrafo ??= b.text;
      const fs = frases(b.text);
      const sig = src[i + 1];
      const presentaLista = (sig?.type === 'ul' || sig?.type === 'ol') && b.text.trim().endsWith(':');
      const antes = seccion.length;
      fs.forEach((f, j) => {
        const ultima = j === fs.length - 1;
        if (destacada(f) || (ultima && presentaLista)) push({ text: sinGlosas(f), nivel: 0, marca: '•' });
      });
      anidar = seccion.length > antes;
    } else if (b.type === 'ul' || b.type === 'ol') {
      const base = src[i - 1]?.type === 'p' && anidar ? 1 : 0;
      let n = 0;
      for (const it of b.items) {
        if (!it.nested) n++;
        push({
          text: condensarItem(it.text),
          nivel: base + (it.nested ? 1 : 0),
          marca: b.type === 'ol' && !it.nested ? `${n}.` : base + (it.nested ? 1 : 0) > 0 ? '–' : '•',
        });
      }
    } else if (b.type !== 'figura') {
      // Las figuras no van al esquema: el PDF solo lleva texto.
      cerrar();
      out.push(b.type === 'table' ? { type: 'table', head: b.head, rows: b.rows } : { type: 'code', text: b.text });
      seccion.push(b);
    }
  });
  finSeccion();
  return out.filter((b) => b.type !== 'items' || b.items.length);
}

// Los enunciados de examen pueden traer bloques de código (```): en la clave
// del PDF van en una sola línea, como código en línea.
const enUnaLinea = (texto) =>
  texto
    .replace(/```[^\n]*\n([\s\S]*?)\n?```/g, (_, c) => ` \`${c.replace(/\s*\n\s*/g, ' ').trim()}\` `)
    .replace(/\s*\n\s*/g, ' ')
    .replace(/[\u2010\u2011]/g, '-') // guiones que no tiene la fuente del PDF
    .trim();

// El esquema completo de un tema: cabecera, bloques y las preguntas clave de
// su test con la respuesta correcta (por defecto, solo las de comprensión;
// la página le pasa el test entero, con las oficiales).
export function esquemaTema(tema, test = tema.quiz) {
  return {
    id: tema.id,
    etiqueta: `Bloque ${tema.roman} · Tema ${tema.n}`,
    titulo: tema.short,
    subtitulo: tema.title,
    bloques: esquemaBloques(tema.body),
    clave: test.map((q) => ({ q: enUnaLinea(q.q), a: enUnaLinea(q.options[q.answer]) })),
  };
}

// Un tema está terminado cuando se ha aprobado el test de su ficha; un
// bloque, cuando lo están todos sus temas.
export const temaTerminado = (lessons, temaId) => Boolean(lessons[temaId]?.done);
export const bloqueTerminado = (lessons, temas) => temas.length > 0 && temas.every((t) => temaTerminado(lessons, t.id));
