// Analizador del texto enriquecido de lecciones y fichas (ver RichText.jsx):
// lo comparten la vista en pantalla y el esquema en PDF del temario.

// Trozos en línea: `código`, **negrita** y *cursiva*. Con split deja los
// trozos marcados en las posiciones impares.
export const INLINE = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g;

// Bloques: { type: 'h' | 'p' | 'code', text }, { type: 'ul' | 'ol', items:
// [{ text, nested }] } y { type: 'table', head, rows }.
export function blocks(text) {
  const out = [];
  const lines = text.split('\n');
  let para = [];
  let list = null;
  const flushPara = () => {
    if (para.length) out.push({ type: 'p', text: para.join(' ') });
    para = [];
  };
  const flushList = () => {
    if (list) out.push({ type: list.ordered ? 'ol' : 'ul', items: list });
    list = null;
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim().startsWith('```')) {
      flushPara();
      flushList();
      const code = [];
      for (i++; i < lines.length && !lines[i].trim().startsWith('```'); i++) code.push(lines[i]);
      out.push({ type: 'code', text: code.join('\n') });
      continue;
    }
    if (line.trim().startsWith('|')) {
      flushPara();
      flushList();
      const rows = [];
      for (; i < lines.length && lines[i].trim().startsWith('|'); i++) {
        if (/^\|[\s|:-]+\|$/.test(lines[i].trim())) continue; // separador de cabecera
        rows.push(lines[i].trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim()));
      }
      i--;
      out.push({ type: 'table', head: rows[0], rows: rows.slice(1) });
      continue;
    }
    if (!line.trim()) {
      flushPara();
      flushList();
    } else if (/^\d+\. /.test(line)) {
      flushPara();
      if (list && !list.ordered) flushList();
      list ??= Object.assign([], { ordered: true });
      list.push({ text: line.replace(/^\d+\. /, ''), nested: false });
    } else if (line.startsWith('## ')) {
      flushPara();
      flushList();
      out.push({ type: 'h', text: line.slice(3) });
    } else if (/^\s*- /.test(line)) {
      flushPara();
      const nested = /^\s{2,}- /.test(line);
      if (list?.ordered && !nested) flushList();
      list ??= [];
      list.push({ text: line.replace(/^\s*- /, ''), nested });
    } else if (list) {
      list[list.length - 1].text += ' ' + line.trim();
    } else {
      para.push(line.trim());
    }
  }
  flushPara();
  flushList();
  return out;
}
