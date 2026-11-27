// Analizador de HTML y XML para las lecciones de desarrollo web. No usa el
// navegador (se prueba con node --test) y construye un árbol sencillo:
//   { type: 'document', children }
//   { type: 'element', tag, attrs: { nombre: valor }, attrOrder, children, parent, line }
//   { type: 'text', text, parent, line }
//   { type: 'comment', text, parent, line }
//   { type: 'doctype', text, line }  y  { type: 'pi', target, data, line } (<?xml …?>)
//
// En modo HTML es tolerante, como un navegador: etiquetas vacías (img, br,
// input…), mayúsculas indiferentes y cierres que faltan. En modo XML es
// estricto y anota cada regla de «documento bien formado» que se incumple.

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style', 'title', 'textarea']);
const ENTITIES = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'", nbsp: '\u00a0', copy: '©', euro: '€' };
const XML_ENTITIES = new Set(['lt', 'gt', 'amp', 'quot', 'apos']);

export function decodeEntities(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => {
    if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1)));
    return ENTITIES[e] ?? m;
  });
}

const NAME = /^[A-Za-z_:][-A-Za-z0-9_.:\u00b7-\uffff]*/;

export function parseMarkup(src, { xml = false } = {}) {
  const doc = { type: 'document', children: [], parent: null };
  const errors = [];
  const stack = [doc];
  const err = (line, msg) => errors.push({ line, msg });
  let i = 0;
  let line = 1;
  const cur = () => stack[stack.length - 1];
  const advance = (n) => {
    for (let k = 0; k < n; k++) if (src[i + k] === '\n') line++;
    i += n;
  };
  const add = (node) => {
    node.parent = cur();
    cur().children.push(node);
    return node;
  };
  let sawRoot = false;
  let rootName = null;

  while (i < src.length) {
    const startLine = line;
    if (src.startsWith('<!--', i)) {
      const end = src.indexOf('-->', i + 4);
      const text = src.slice(i + 4, end < 0 ? src.length : end);
      if (end < 0) err(startLine, 'Un comentario <!-- no se cierra con -->');
      else if (xml && text.includes('--')) err(startLine, 'Dentro de un comentario no puede aparecer «--»');
      add({ type: 'comment', text, line: startLine });
      advance((end < 0 ? src.length : end + 3) - i);
      continue;
    }
    if (src.startsWith('<![CDATA[', i)) {
      const end = src.indexOf(']]>', i);
      const text = src.slice(i + 9, end < 0 ? src.length : end);
      if (end < 0) err(startLine, 'Una sección CDATA no se cierra con ]]>');
      add({ type: 'text', text, cdata: true, line: startLine });
      advance((end < 0 ? src.length : end + 3) - i);
      continue;
    }
    if (/^<!doctype/i.test(src.slice(i, i + 9))) {
      // El DOCTYPE de XML puede llevar un subconjunto interno entre [ ].
      let j = i + 9;
      let depth = 0;
      while (j < src.length && !(src[j] === '>' && depth === 0)) {
        if (src[j] === '[') depth++;
        else if (src[j] === ']') depth--;
        j++;
      }
      const text = src.slice(i + 9, j).trim();
      if (xml && sawRoot) err(startLine, 'El DOCTYPE debe ir antes del elemento raíz');
      add({ type: 'doctype', text, line: startLine });
      advance(j + 1 - i);
      continue;
    }
    if (src.startsWith('<?', i)) {
      const end = src.indexOf('?>', i);
      const body = src.slice(i + 2, end < 0 ? src.length : end);
      const target = body.match(/^\S*/)[0];
      if (end < 0) err(startLine, 'Una instrucción de procesamiento <? no se cierra con ?>');
      if (xml && target.toLowerCase() === 'xml') {
        const before = src.slice(0, i);
        if (before.length) err(startLine, 'La declaración <?xml …?> tiene que ir al principio del todo: ni una línea ni un espacio antes');
        if (!/version\s*=\s*["']1\.[01]["']/.test(body)) err(startLine, 'La declaración <?xml …?> debe indicar la versión: version="1.0"');
      }
      add({ type: 'pi', target, data: body.slice(target.length).trim(), line: startLine });
      advance((end < 0 ? src.length : end + 2) - i);
      continue;
    }
    if (src.startsWith('</', i)) {
      const m = /^<\/\s*([^\s>]*)\s*>/.exec(src.slice(i));
      if (!m) {
        err(startLine, 'Etiqueta de cierre mal escrita');
        advance(2);
        continue;
      }
      const name = xml ? m[1] : m[1].toLowerCase();
      advance(m[0].length);
      if (xml) {
        const open = cur();
        if (open.type !== 'element') err(startLine, `</${name}> cierra una etiqueta que no se ha abierto`);
        else if (open.tag !== name) {
          const sameIgnoringCase = open.tag.toLowerCase() === name.toLowerCase();
          err(startLine, sameIgnoringCase ? `<${open.tag}> se cierra con </${name}>: XML distingue mayúsculas y minúsculas` : `<${open.tag}> (línea ${open.line}) se cierra con </${name}>: las etiquetas deben cerrarse en orden inverso a como se abren`);
          const k = stack.map((n) => n.tag).lastIndexOf(name);
          if (sameIgnoringCase) stack.pop();
          else if (k > 0) stack.length = k;
        } else stack.pop();
      } else {
        const k = stack.map((n) => n.tag).lastIndexOf(name);
        if (k > 0) stack.length = k;
      }
      continue;
    }
    if (src[i] === '<' && /[A-Za-z_:]/.test(src[i + 1] ?? '')) {
      // Etiqueta de apertura: nombre, atributos y > o />.
      let j = i + 1;
      const nm = NAME.exec(src.slice(j));
      let tag = nm[0];
      j += tag.length;
      if (!xml) tag = tag.toLowerCase();
      const attrs = {};
      const attrOrder = [];
      let selfClose = false;
      let broken = false;
      for (;;) {
        while (/\s/.test(src[j] ?? '')) j++;
        if (j >= src.length) {
          err(startLine, `La etiqueta <${tag}> no se cierra con >`);
          broken = true;
          break;
        }
        if (src[j] === '>') {
          j++;
          break;
        }
        if (src[j] === '/' && src[j + 1] === '>') {
          selfClose = true;
          j += 2;
          break;
        }
        const an = /^[^\s=/>"']+/.exec(src.slice(j));
        if (!an) {
          err(startLine, `Hay un carácter que sobra dentro de <${tag}>`);
          j++;
          continue;
        }
        let name = an[0];
        if (!xml) name = name.toLowerCase();
        j += name.length;
        while (/\s/.test(src[j] ?? '')) j++;
        let value = '';
        if (src[j] === '=') {
          j++;
          while (/\s/.test(src[j] ?? '')) j++;
          const q = src[j];
          if (q === '"' || q === "'") {
            const end = src.indexOf(q, j + 1);
            value = src.slice(j + 1, end < 0 ? src.length : end);
            if (xml && value.includes('<')) err(startLine, `El valor del atributo ${name} no puede contener «<»`);
            j = end < 0 ? src.length : end + 1;
          } else {
            const v = /^[^\s>]+/.exec(src.slice(j))?.[0] ?? '';
            if (xml) err(startLine, `El valor del atributo ${name} de <${tag}> debe ir entre comillas: ${name}="${v.replace(/\/$/, '')}"`);
            value = v.replace(/\/$/, '');
            j += v.length - (v.endsWith('/') ? 1 : 0);
          }
        } else if (xml) err(startLine, `El atributo ${name} de <${tag}> no tiene valor: en XML todos los atributos llevan ="…"`);
        if (name in attrs) {
          if (xml) err(startLine, `El atributo ${name} está repetido en <${tag}>`);
        } else {
          attrs[name] = decodeEntities(value);
          attrOrder.push(name);
        }
      }
      if (xml && /^xml/i.test(tag)) err(startLine, `Los nombres que empiezan por «xml» están reservados: <${tag}>`);
      if (xml && stack.length === 1) {
        if (sawRoot) err(startLine, `Hay más de un elemento raíz: <${rootName}> y <${tag}>. Un documento XML bien formado tiene uno solo`);
        sawRoot = true;
        rootName ??= tag;
      }
      const el = add({ type: 'element', tag, attrs, attrOrder, children: [], line: startLine });
      advance(j - i);
      if (broken) continue;
      if (!xml && RAW.has(tag) && !selfClose) {
        const re = new RegExp(`</${tag}\\s*>`, 'i');
        const m = re.exec(src.slice(i));
        const end = m ? i + m.index : src.length;
        const text = src.slice(i, end);
        if (text) el.children.push({ type: 'text', text: tag === 'title' || tag === 'textarea' ? decodeEntities(text) : text, parent: el, line });
        advance((m ? end + m[0].length : end) - i);
        continue;
      }
      if (!selfClose && !(!xml && VOID.has(tag))) stack.push(el);
      continue;
    }
    // Texto hasta la siguiente etiqueta.
    let j = src.indexOf('<', i + (src[i] === '<' ? 1 : 0));
    if (j < 0) j = src.length;
    const raw = src.slice(i, j);
    if (xml) {
      if (src[i] === '<') err(startLine, '«<» suelto en el texto: escríbelo como &lt;');
      for (const m of raw.matchAll(/&([^;\s<]*)(;?)/g)) {
        if (!m[2] || !(XML_ENTITIES.has(m[1]) || /^#(x[0-9a-f]+|\d+)$/i.test(m[1]))) {
          err(startLine, m[2] ? `La entidad &${m[1]}; no está definida en XML (solo &lt; &gt; &amp; &quot; &apos;)` : '«&» suelto en el texto: escríbelo como &amp;');
          break;
        }
      }
      if (stack.length === 1 && raw.trim()) err(startLine, `Hay texto fuera del elemento raíz: «${raw.trim().slice(0, 30)}»`);
    }
    if (raw) add({ type: 'text', text: decodeEntities(raw), line: startLine });
    advance(j - i);
  }
  if (xml) {
    for (const open of stack.slice(1).reverse()) err(open.line, `Falta cerrar <${open.tag}> (abierta en la línea ${open.line})`);
    if (!sawRoot) err(1, 'No hay ningún elemento raíz');
  }
  return { doc, errors };
}

// ── Recorridos ─────────────────────────────────────────────────────────

export function* walkElements(node) {
  for (const c of node.children ?? []) {
    if (c.type === 'element') {
      yield c;
      yield* walkElements(c);
    }
  }
}

export const elements = (node) => [...walkElements(node)];
export const byTag = (node, tag) => elements(node).filter((e) => e.tag === tag);
export const firstTag = (node, tag) => elements(node).find((e) => e.tag === tag) ?? null;
export const childElements = (el) => (el.children ?? []).filter((c) => c.type === 'element');
export const rootElement = (doc) => childElements(doc)[0] ?? null;

// Texto de un nodo y sus descendientes (textContent).
export function textOf(node) {
  if (node.type === 'text') return node.text;
  if (node.type !== 'element' && node.type !== 'document') return '';
  return node.children.map(textOf).join('');
}

const escText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escAttr = (s) => escText(s).replace(/"/g, '&quot;');

// Vuelve a escribir el árbol como HTML. extraAttrs(el) añade atributos (lo
// usan las prácticas de selectores para marcar elementos en la vista previa).
export function serialize(node, extraAttrs = () => null) {
  switch (node.type) {
    case 'document':
      return node.children.map((c) => serialize(c, extraAttrs)).join('');
    case 'doctype':
      return `<!DOCTYPE ${node.text}>`;
    case 'comment':
      return `<!--${node.text}-->`;
    case 'pi':
      return '';
    case 'text':
      return node.parent?.tag && RAW.has(node.parent.tag) && node.parent.tag !== 'title' && node.parent.tag !== 'textarea' ? node.text : escText(node.text);
    default: {
      const attrs = { ...node.attrs, ...(extraAttrs(node) ?? {}) };
      const a = Object.entries(attrs)
        .map(([k, v]) => (v === '' ? ` ${k}` : ` ${k}="${escAttr(v)}"`))
        .join('');
      if (VOID.has(node.tag)) return `<${node.tag}${a}>`;
      return `<${node.tag}${a}>${node.children.map((c) => serialize(c, extraAttrs)).join('')}</${node.tag}>`;
    }
  }
}

// Primer nodo significativo (sin espacios en blanco ni comentarios).
export const firstMeaningful = (doc) => doc.children.find((c) => !(c.type === 'text' && !c.text.trim())) ?? null;
