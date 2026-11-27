// DTD: análisis de las declaraciones y validación de un documento XML ya
// bien formado. Entiende <!ELEMENT> (EMPTY, ANY, (#PCDATA), contenido
// mixto y modelos con , | ? * +), <!ATTLIST> (CDATA, ID, IDREF, NMTOKEN,
// enumeraciones; #REQUIRED, #IMPLIED, #FIXED y valores por defecto) y
// <!ENTITY> (solo se anotan).

import { childElements, rootElement } from './markup.js';

export function parseDtd(text) {
  const elements = {};
  const attlists = {};
  const entities = {};
  const errors = [];
  const src = text.replace(/<!--[\s\S]*?-->/g, '');
  const re = /<!(ELEMENT|ATTLIST|ENTITY)\s+([\s\S]*?)>/g;
  let m;
  while ((m = re.exec(src))) {
    const [, kind, body] = m;
    if (kind === 'ELEMENT') {
      const mm = /^(\S+)\s+([\s\S]+)$/.exec(body.trim());
      if (!mm) {
        errors.push(`<!ELEMENT ${body.trim()}>: falta el contenido (EMPTY, ANY, (#PCDATA) o un modelo como (nombre, nota))`);
        continue;
      }
      const [, name, spec] = mm;
      try {
        elements[name] = parseContent(spec.trim());
      } catch (e) {
        errors.push(`<!ELEMENT ${name}>: ${e.message}`);
      }
    } else if (kind === 'ATTLIST') {
      const toks = body.trim().match(/\([^)]*\)|"[^"]*"|'[^']*'|\S+/g) ?? [];
      const el = toks.shift();
      attlists[el] ??= {};
      while (toks.length) {
        const name = toks.shift();
        const type = toks.shift();
        let def = toks.shift();
        if (!type || !def) {
          errors.push(`<!ATTLIST ${el}>: al atributo ${name} le falta el tipo o el valor por defecto (#REQUIRED, #IMPLIED…)`);
          break;
        }
        let fixed = null;
        if (def === '#FIXED') fixed = (toks.shift() ?? '').replace(/^["']|["']$/g, '');
        const enumVals = type.startsWith('(') ? type.slice(1, -1).split('|').map((s) => s.trim()) : null;
        if (!enumVals && !['CDATA', 'ID', 'IDREF', 'IDREFS', 'NMTOKEN', 'NMTOKENS', 'ENTITY', 'ENTITIES'].includes(type)) errors.push(`<!ATTLIST ${el}>: ${type} no es un tipo de atributo (CDATA, ID, IDREF, NMTOKEN o (a|b))`);
        if (!['#REQUIRED', '#IMPLIED', '#FIXED'].includes(def) && !/^["']/.test(def)) errors.push(`<!ATTLIST ${el}>: el valor por defecto de ${name} debe ser #REQUIRED, #IMPLIED, #FIXED "…" o un valor entre comillas`);
        if (/^["']/.test(def)) def = { value: def.slice(1, -1) };
        attlists[el][name] = { type: enumVals ? 'enum' : type, values: enumVals, def, fixed };
      }
    } else {
      const mm = /^(\S+)\s+(["'])([\s\S]*)\2$/.exec(body.trim());
      if (mm) entities[mm[1]] = mm[3];
    }
  }
  const leftovers = src.replace(re, '').trim();
  if (leftovers && !/^\s*$/.test(leftovers)) errors.push(`No se entiende esta parte del DTD: «${leftovers.slice(0, 40)}»`);
  return { elements, attlists, entities, errors };
}

// Convierte el modelo de contenido en una expresión regular sobre la
// secuencia de hijos, escrita como «<a><b><c>».
function parseContent(spec) {
  if (spec === 'EMPTY') return { kind: 'empty' };
  if (spec === 'ANY') return { kind: 'any' };
  if (!spec.startsWith('(')) throw new Error(`«${spec}» no es un contenido válido: usa EMPTY, ANY o un modelo entre paréntesis`);
  if (/^\(\s*#PCDATA\s*\)\*?$/.test(spec)) return { kind: 'text' };
  const mixed = /^\(\s*#PCDATA\s*((?:\|\s*[^|()\s]+\s*)+)\)\*$/.exec(spec);
  if (mixed) return { kind: 'mixed', names: mixed[1].split('|').map((s) => s.trim()).filter(Boolean) };
  if (spec.includes('#PCDATA')) throw new Error('el contenido mixto se escribe (#PCDATA | a | b)*, con #PCDATA el primero y un * al final');
  let i = 0;
  const s = spec.replace(/\s+/g, '');
  const group = () => {
    if (s[i] !== '(') throw new Error(`se esperaba «(» en «${s.slice(i)}»`);
    i++;
    const items = [item()];
    let sep = null;
    while (s[i] === ',' || s[i] === '|') {
      if (sep && s[i] !== sep) throw new Error('no se pueden mezclar «,» y «|» en el mismo grupo: usa paréntesis');
      sep = s[i];
      i++;
      items.push(item());
    }
    if (s[i] !== ')') throw new Error('falta cerrar un paréntesis');
    i++;
    const body = items.join(sep === '|' ? '|' : '');
    return `(?:${body})${quant()}`;
  };
  const quant = () => ('?*+'.includes(s[i] ?? '') && s[i] ? s[i++] : '');
  const item = () => {
    if (s[i] === '(') return group();
    const m = /^[A-Za-z_][-\w.:]*/.exec(s.slice(i));
    if (!m) throw new Error(`se esperaba el nombre de un elemento en «${s.slice(i)}»`);
    i += m[0].length;
    return `(?:<${m[0].replace(/[.]/g, '\\.')}>)${quant()}`;
  };
  const rx = group();
  if (i < s.length) throw new Error(`sobra «${s.slice(i)}»`);
  return { kind: 'children', re: new RegExp(`^${rx}$`), spec };
}

const isName = (v) => /^[A-Za-z_:][-\w.:]*$/.test(v);

// Valida el documento contra el DTD. Devuelve una lista de errores (vacía
// si es válido).
export function validateDtd(doc, dtd, { rootName } = {}) {
  const errs = [];
  const root = rootElement(doc);
  if (!root) return ['No hay elemento raíz'];
  if (rootName && root.tag !== rootName) errs.push(`El DOCTYPE dice que la raíz es <${rootName}>, pero es <${root.tag}>`);
  const ids = new Map();
  const refs = [];
  const visit = (el) => {
    const decl = dtd.elements[el.tag];
    const kids = childElements(el);
    const text = el.children.filter((c) => c.type === 'text' && c.text.trim());
    if (!decl) errs.push(`Línea ${el.line}: <${el.tag}> no está declarado en el DTD`);
    else if (decl.kind === 'empty') {
      if (el.children.some((c) => c.type === 'element' || (c.type === 'text' && c.text.length))) errs.push(`Línea ${el.line}: <${el.tag}> está declarado EMPTY y no puede tener contenido (escríbelo <${el.tag}/>)`);
    } else if (decl.kind === 'text') {
      if (kids.length) errs.push(`Línea ${el.line}: <${el.tag}> solo admite texto (#PCDATA), pero contiene <${kids[0].tag}>`);
    } else if (decl.kind === 'mixed') {
      for (const k of kids) if (!decl.names.includes(k.tag)) errs.push(`Línea ${k.line}: <${k.tag}> no está permitido dentro de <${el.tag}>`);
    } else if (decl.kind === 'children') {
      if (text.length) errs.push(`Línea ${el.line}: <${el.tag}> solo admite elementos hijos y tiene texto suelto («${text[0].text.trim().slice(0, 20)}»)`);
      const seq = kids.map((k) => `<${k.tag}>`).join('');
      if (!decl.re.test(seq)) errs.push(`Línea ${el.line}: el contenido de <${el.tag}> no encaja con ${decl.spec}: tiene ${kids.length ? kids.map((k) => k.tag).join(', ') : 'nada'}`);
    }
    const attDecl = dtd.attlists[el.tag] ?? {};
    for (const [name, value] of Object.entries(el.attrs)) {
      const a = attDecl[name];
      if (!a) {
        errs.push(`Línea ${el.line}: el atributo ${name} de <${el.tag}> no está declarado en el DTD`);
        continue;
      }
      if (a.type === 'enum' && !a.values.includes(value)) errs.push(`Línea ${el.line}: ${name}="${value}" no es uno de los valores permitidos (${a.values.join(' | ')})`);
      if (a.type === 'ID') {
        if (!isName(value)) errs.push(`Línea ${el.line}: un ID debe empezar por letra o guion bajo: ${name}="${value}" no vale (prueba con "a${value}")`);
        else if (ids.has(value)) errs.push(`Línea ${el.line}: el ID "${value}" está repetido (ya lo usa la línea ${ids.get(value)})`);
        else ids.set(value, el.line);
      }
      if (a.type === 'IDREF') refs.push({ value, el, name });
      if (a.type === 'NMTOKEN' && !/^[-\w.:]+$/.test(value)) errs.push(`Línea ${el.line}: ${name}="${value}" no es un NMTOKEN (sin espacios)`);
      if (a.fixed !== null && a.def === '#FIXED' && value !== a.fixed) errs.push(`Línea ${el.line}: ${name} es #FIXED y tiene que valer "${a.fixed}"`);
    }
    for (const [name, a] of Object.entries(attDecl)) if (a.def === '#REQUIRED' && !(name in el.attrs)) errs.push(`Línea ${el.line}: a <${el.tag}> le falta el atributo obligatorio ${name} (#REQUIRED)`);
    kids.forEach(visit);
  };
  visit(root);
  for (const r of refs) if (!ids.has(r.value)) errs.push(`Línea ${r.el.line}: ${r.name}="${r.value}" (IDREF) no apunta a ningún ID del documento`);
  return errs;
}

// DOCTYPE interno: <!DOCTYPE raiz [ … ]> → { rootName, internal }
export function doctypeOf(doc) {
  const dt = doc.children.find((c) => c.type === 'doctype');
  if (!dt) return null;
  const m = /^(\S+)\s*(?:SYSTEM\s+["']([^"']*)["'])?\s*(?:\[([\s\S]*)\])?\s*$/.exec(dt.text);
  return m ? { rootName: m[1], system: m[2] ?? null, internal: m[3] ?? null } : { rootName: dt.text.split(/\s/)[0], system: null, internal: null };
}
