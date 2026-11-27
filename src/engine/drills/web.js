// Ejercicios de desarrollo web: calcular la especificidad de un selector,
// decidir qué regla gana en la cascada y encontrar por qué un XML no está
// bien formado. Las respuestas las calcula el propio motor (engine/web),
// así que no pueden desincronizarse de las prácticas.

import { int, pick } from './random.js';
import { parseSelectorList, specificity, parseStylesheet, computedStyle, querySelectorAll } from '../web/css.js';
import { parseMarkup } from '../web/markup.js';

const shuffle = (list, rng) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// «0-1-1», «0,1,1», «(0, 1, 1)» o «0 1 1» valen lo mismo.
const normSpec = (raw) => {
  const nums = raw.match(/\d+/g);
  if (!nums) return null;
  if (nums.length === 1 && nums[0].length === 3) return [...nums[0]].join('-');
  return nums.length === 3 ? nums.map(Number).join('-') : null;
};
export const WEB_FIELD_TYPES = { spec: normSpec };

const TAGS = ['div', 'p', 'a', 'li', 'ul', 'span', 'input', 'h1', 'section', 'nav', 'button', 'td'];
const CLASSES = ['aviso', 'activo', 'menu', 'caja', 'error', 'boton', 'destacado'];
const IDS = ['principal', 'cabecera', 'formulario', 'pie', 'menu'];
const ATTRS = ['[type="email"]', '[href]', '[required]', '[lang="es"]', '[href$=".pdf"]', '[data-id]'];
const PSEUDOS = [':hover', ':first-child', ':nth-child(2n+1)', ':required', ':focus', ':last-child', ':checked'];
const NOTS = [':not(.activo)', ':not(#pie)', ':not(p)'];
const PE = ['::before', '::after', '::first-line'];

function randomCompound(rng, last) {
  let s = '';
  const r = rng();
  if (r < 0.75) s += pick(rng, TAGS);
  else if (r < 0.85) s += '*';
  if (rng() < 0.3) s += '#' + pick(rng, IDS);
  const nc = rng() < 0.45 ? int(rng, 1, 2) : 0;
  for (const c of shuffle(CLASSES, rng).slice(0, nc)) s += '.' + c;
  if (rng() < 0.25) s += pick(rng, ATTRS);
  if (rng() < 0.35) s += pick(rng, PSEUDOS);
  if (rng() < 0.12) s += pick(rng, NOTS);
  if (last && rng() < 0.2) s += pick(rng, PE);
  return s || pick(rng, TAGS);
}

function explainSpec(sel) {
  const c = parseSelectorList(sel)[0];
  const a = [];
  const b = [];
  const cc = [];
  for (const { compound: x } of c.parts) {
    for (const id of x.ids) a.push('#' + id);
    for (const k of x.classes) b.push('.' + k);
    for (const at of x.attrs) b.push(`[${at.name}${at.op ? at.op + '"' + at.value + '"' : ''}]`);
    for (const p of x.pseudos) {
      if (p.list) {
        const inner = specificity(p.list[0]);
        if (inner[0]) a.push(`#… dentro de :${p.name}()`);
        if (inner[1]) b.push(`lo de dentro de :${p.name}()`);
        if (inner[2]) cc.push(`lo de dentro de :${p.name}()`);
      } else b.push(':' + p.name + (p.arg ? `(${p.arg})` : ''));
    }
    if (x.tag && x.tag !== '*') cc.push(x.tag);
    if (x.pe) cc.push('::' + x.pe);
  }
  const part = (label, list) => `${label}: ${list.length ? `${list.join(', ')} → **${list.length}**` : '**0**'}`;
  return `${part('IDs', a)}; ${part('clases, atributos y pseudoclases', b)}; ${part('elementos y pseudoelementos', cc)}. El * y los combinadores (espacio, >, +, ~) no suman.`;
}

// Las reglas de la cascada se aplican sobre este fragmento.
const CASCADE_HTML = '<div id="aviso" class="caja"><p class="texto importante" lang="es">Plazo abierto</p></div>';
const CASCADE_SELECTORS = ['p', '.texto', 'div p', '#aviso p', 'p.texto', 'div > .texto', '.caja .importante', 'p[lang]', '#aviso .texto', 'div.caja p.texto', '*', 'p:first-child'];
const COLORS = ['red', 'blue', 'green', 'orange', 'purple', 'gray'];

export const WEB_KINDS = {
  especificidad: {
    label: 'especificidad',
    make(rng) {
      const n = int(rng, 1, 3);
      const parts = Array.from({ length: n }, (_, k) => randomCompound(rng, k === n - 1));
      let sel = parts[0];
      for (const p of parts.slice(1)) sel += pick(rng, [' ', ' > ', ' + ', ' ~ ', ' ']) + p;
      const spec = specificity(parseSelectorList(sel)[0]).join('-');
      return {
        prompt: `¿Qué especificidad (a-b-c) tiene este selector?\n\n\`${sel}\``,
        fields: [{ key: 'spec', label: 'Especificidad', type: 'spec', answer: spec, placeholder: '0-1-1' }],
        explain: `${explainSpec(sel)} Resultado: **${spec}**.`,
      };
    },
  },

  cascada: {
    label: 'cascada',
    make(rng) {
      const { doc } = parseMarkup(CASCADE_HTML);
      const p = querySelectorAll(doc, 'p')[0];
      const sels = shuffle(CASCADE_SELECTORS.filter((s) => querySelectorAll(doc, s).includes(p)), rng).slice(0, 3);
      const colors = shuffle(COLORS, rng).slice(0, sels.length);
      const important = rng() < 0.25 ? int(rng, 0, sels.length - 1) : -1;
      const lines = sels.map((s, k) => `${s} { color: ${colors[k]}${k === important ? ' !important' : ''}; }`);
      const { rules } = parseStylesheet(lines.join('\n'));
      const winner = computedStyle(p, rules).color ?? 'negro (ninguna regla)';
      const specs = sels.map((s) => specificity(parseSelectorList(s)[0]).join('-'));
      const why = sels.map((s, k) => `\`${s}\` → ${specs[k]}${k === important ? ' con !important' : ''}`).join('; ');
      return {
        prompt: `Con este HTML:\n\n\`${CASCADE_HTML}\`\n\ny esta hoja de estilos:\n\n\`\`\`\n${lines.join('\n')}\n\`\`\`\n\n¿De qué color se ve el párrafo?`,
        choices: [...colors],
        fields: [{ key: 'color', label: 'Color', type: 'choice', answer: winner }],
        explain: `${important >= 0 ? 'Una declaración con **!important** gana a todas las normales, sea cual sea su especificidad. ' : ''}Gana la regla más específica y, si empatan, la que va **después**. ${why}. Gana **${winner}**.`,
      };
    },
  },

  'xml-error': {
    label: '¿bien formado?',
    make(rng) {
      const tpl = pick(rng, XML_TEMPLATES);
      const kind = pick(rng, Object.keys(XML_ERRORS));
      const xml = XML_ERRORS[kind].inject(tpl);
      return {
        prompt: `¿Está bien formado este documento XML? Si no, ¿qué regla incumple?\n\n\`\`\`xml\n${xml}\n\`\`\``,
        choices: Object.values(XML_ERRORS).map((e) => e.label),
        fields: [{ key: 'error', label: 'Respuesta', type: 'choice', answer: XML_ERRORS[kind].label }],
        explain: XML_ERRORS[kind].why,
        xml,
      };
    },
  },
};

// Plantillas bien formadas; cada error se inyecta con una sustitución.
const XML_TEMPLATES = [
  '<?xml version="1.0" encoding="UTF-8"?>\n<alumnos>\n  <alumno id="10">\n    <nombre>Juan</nombre>\n    <curso>2º ESO</curso>\n  </alumno>\n</alumnos>',
  '<?xml version="1.0" encoding="UTF-8"?>\n<convocatoria>\n  <opositor dni="12345678Z">\n    <nombre>Ana</nombre>\n    <nota>7.5</nota>\n  </opositor>\n</convocatoria>',
  '<?xml version="1.0" encoding="UTF-8"?>\n<becas>\n  <beca codigo="B1">\n    <importe>1500</importe>\n    <plazo>30 de junio</plazo>\n  </beca>\n</becas>',
];

const firstChildTag = (xml) => /<(\w+)[^>]*>\s*<(\w+)>/.exec(xml.split('\n').slice(2).join('\n'))[2];

const XML_ERRORS = {
  ok: {
    label: 'Está bien formado',
    inject: (x) => x,
    why: 'Tiene un único elemento raíz, todas las etiquetas se cierran en orden, coinciden mayúsculas y minúsculas y los atributos van entre comillas: **está bien formado**. (Que además sea *válido* dependería de un DTD o un XSD.)',
  },
  raiz: {
    label: 'Tiene más de un elemento raíz',
    inject: (x) => {
      const root = /\n<(\w+)>/.exec(x)[1];
      return `${x}\n<${root}></${root}>`;
    },
    why: 'Un documento XML bien formado tiene **un solo elemento raíz** que contiene todo lo demás. Aquí hay dos elementos al primer nivel.',
  },
  anidado: {
    label: 'Las etiquetas están mal anidadas',
    inject: (x) => x.replace(/<(\w+)>([^<]*)<\/\1>\n(\s*)<(\w+)>([^<]*)<\/\4>/, '<$1>$2<$4>$5</$1>\n$3</$4>'),
    why: 'Las etiquetas se cierran en **orden inverso** a como se abren: si abres A y luego B, cierras B antes que A. Aquí se cruzan.',
  },
  comillas: {
    label: 'Un atributo no va entre comillas',
    inject: (x) => x.replace(/(\w+)="([^"]+)">\n/, '$1=$2>\n'),
    why: 'En XML **todos** los valores de atributo van entre comillas (dobles o simples). En HTML se toleran sin comillas, en XML no.',
  },
  mayusculas: {
    label: 'No coinciden mayúsculas y minúsculas',
    inject: (x) => {
      const t = firstChildTag(x);
      return x.replace(`</${t}>`, `</${t[0].toUpperCase()}${t.slice(1)}>`);
    },
    why: 'XML **distingue mayúsculas de minúsculas**: <nombre> y </Nombre> son etiquetas distintas, así que la de apertura queda sin cerrar.',
  },
  cierre: {
    label: 'Falta cerrar una etiqueta',
    inject: (x) => {
      const t = firstChildTag(x);
      return x.replace(`</${t}>`, '');
    },
    why: 'Toda etiqueta que se abre tiene que cerrarse (o escribirse vacía, como <nota/>). Aquí hay una que se queda abierta.',
  },
  amp: {
    label: 'Hay un & sin escapar',
    inject: (x) => x.replace(/<(\w+)>([^<]+)<\/\1>/, '<$1>$2 & cía.</$1>'),
    why: 'El carácter **&** empieza una entidad (&lt; &gt; &amp; &quot; &apos;), así que suelto no es válido: se escribe **&amp;**. Lo mismo pasa con < en el texto (&lt;).',
  },
};

// Para las pruebas: cada inyección produce el error que dice (o ninguno).
export const XML_ERROR_CASES = { XML_TEMPLATES, XML_ERRORS, wellFormed: (x) => parseMarkup(x, { xml: true }).errors.length === 0 };
