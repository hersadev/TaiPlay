// Buscador global: preguntas del banco, fichas del temario y lecciones a la
// vez. Sin React para poder probarlo.
//
// Se buscan palabras sueltas sin distinguir mayúsculas ni tildes («ensenanza»
// encuentra «enseñanza»), y un resultado debe contenerlas todas. Puntúa más
// lo que aparece en el título que en el cuerpo, y más una palabra entera que
// un trozo.

// Minúsculas y sin tildes. Conserva la longitud del texto (cada letra con
// tilde queda en una sola letra), así que las posiciones sirven en el
// original para recortar y resaltar.
export const normalizar = (s) => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

// Quita el formato Markdown de las fichas y lecciones para mostrar trozos.
export const limpiar = (s) =>
  String(s ?? '')
    .normalize('NFC')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[*_`#>|]+/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

// Palabras tan comunes que no ayudan a buscar (y lo resaltarían todo). Solo
// se usan si la búsqueda no tiene otras.
const VACIAS = new Set('de del la las el los lo un una unos unas y o u e en a al por para con sin que se es su sus como'.split(' '));

export function palabras(q) {
  const ws = [...new Set(normalizar(q).split(/[^\p{L}\p{N}]+/u).filter((w) => w.length >= 2 || /\d/.test(w)))];
  const utiles = ws.filter((w) => !VACIAS.has(w));
  return utiles.length ? utiles : ws;
}

// docs: [{ kind, id, title, fields: [[texto, peso]…], ... }]. Se normaliza una
// vez: la búsqueda va en cada pulsación.
export function crearIndice(docs) {
  return docs.map((d) => {
    const fields = [[d.title, 3], ...(d.fields ?? [])].map(([text, peso]) => {
      const limpio = limpiar(text);
      return { text: limpio, norm: normalizar(limpio), peso };
    });
    return { doc: d, fields };
  });
}

const esLetra = (c) => c !== undefined && /[\p{L}\p{N}]/u.test(c);
const entera = (norm, i, w) => !esLetra(norm[i - 1]) && !esLetra(norm[i + w.length]);

// Resultados ordenados de mejor a peor: [{ doc, title, score, snippet }],
// con el título sin formato y un trozo del texto donde aparece la búsqueda.
export function buscar(indice, consulta) {
  const ws = palabras(consulta);
  if (!ws.length) return [];
  const frase = normalizar(consulta.trim());
  const out = [];
  for (const { doc, fields } of indice) {
    let score = 0;
    let hit = null; // el primer campo (no el título) donde aparece, para el trozo
    let todas = true;
    for (const w of ws) {
      let best = 0;
      for (const [k, f] of fields.entries()) {
        const i = f.norm.indexOf(w);
        if (i < 0) continue;
        best = Math.max(best, f.peso * (entera(f.norm, i, w) ? 2 : 1));
        if (k > 0 && !hit) hit = { f, i };
      }
      if (!best) {
        todas = false;
        break;
      }
      score += best;
    }
    if (!todas) continue;
    if (ws.length > 1 && fields[0].norm.includes(frase)) score += 5;
    out.push({ doc, title: fields[0].text, score, snippet: hit ? trozo(hit.f.text, hit.i) : null });
  }
  return out.sort((a, b) => b.score - a.score);
}

// Unos 160 caracteres alrededor de la posición i, cortando por palabras.
export function trozo(text, i, largo = 160) {
  let a = Math.max(0, i - 50);
  const antes = text.indexOf(' ', a);
  if (a > 0 && antes >= 0 && antes < i) a = antes + 1;
  let b = Math.min(text.length, a + largo);
  const despues = text.lastIndexOf(' ', b);
  if (b < text.length && despues > i) b = despues;
  return `${a > 0 ? '…' : ''}${text.slice(a, b)}${b < text.length ? '…' : ''}`;
}

// Parte un texto en trozos [{ text, hit }] con las palabras buscadas marcadas.
export function resaltar(text, consulta) {
  const ws = palabras(consulta);
  const norm = normalizar(text);
  if (!ws.length || norm.length !== text.length) return [{ text, hit: false }];
  const marca = new Array(text.length).fill(false);
  for (const w of ws) {
    for (let i = norm.indexOf(w); i >= 0; i = norm.indexOf(w, i + w.length)) marca.fill(true, i, i + w.length);
  }
  const out = [];
  for (let i = 0; i < text.length; i++) {
    const last = out[out.length - 1];
    if (last && last.hit === marca[i]) last.text += text[i];
    else out.push({ text: text[i], hit: marca[i] });
  }
  return out;
}
