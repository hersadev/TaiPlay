// Ruta «Desarrollo web: HTML, CSS y XML» (B3T07). Prácticas de tipo «web»
// (components/web/WebLab): el alumno escribe HTML, CSS, XML, un DTD,
// selectores o XPath, y los objetivos miran el resultado analizado por
// engine/web, no el texto. Más ejercicios al azar de especificidad,
// cascada y XML bien formado, y una lección de lectura sobre XSD.

import { firstMeaningful, textOf, elements } from '../engine/web/markup.js';
import { querySelectorAll, computedStyle, matchComplex } from '../engine/web/css.js';
import { evaluate, sameResult } from '../engine/web/xpath.js';
import { drillGoal } from './_iosHelpers.js';

// ── Ayudantes de los objetivos ─────────────────────────────────────────

const txt = (el) => (el ? textOf(el).trim() : '');
const lower = (v) => (v ?? '').toLowerCase().replace(/\s+/g, '');
const isColor = (names) => (v) => names.includes(lower(v));
const GREEN = isColor(['green', '#008000', '#080', 'rgb(0,128,0)', '#0f0', '#00ff00', 'lime', 'rgb(0,255,0)', 'darkgreen', 'forestgreen', 'seagreen']);
const hasRed = (v) => /\b(red|#f00\b|#ff0000|rgb\(\s*255\s*,\s*0\s*,\s*0\s*\)|crimson|darkred|firebrick|tomato)/i.test(v ?? '');

const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

// Reto de selector: lo que marca el del alumno es justo lo que marca target.
const selectorGoal = (label, target) => ({ label, target, check: (s) => Boolean(s.matched) && sameSet(s.matched, querySelectorAll(s.doc, target)) });

// Reto de XPath: mismo resultado que target. must: expresión regular que
// debe cumplir lo escrito (para que «4» no valga por count(//opositor)).
const xpathGoal = (label, target, must = null) => ({
  label,
  target,
  check: (s) => Boolean(s.result) && (!must || must.test(s.expr)) && sameResult(s.result, evaluate(s.doc, target)),
});

// Las prácticas de XML exigen que siga habiendo contenido (si se borra
// todo, también desaparecen los errores).
const alumnos = (s) => elements(s.doc).filter((e) => e.tag === 'alumno' && e.children.some((c) => c.tag === 'nombre')).length >= 2;
const noError = (re) => (s) => alumnos(s) && !s.errors.some((e) => re.test(e.msg));

// ── Contenido de partida ───────────────────────────────────────────────

const ESTRUCTURA = `<html>
<head>
</head>
<body>
  <div class="cabecera">Becas de estudio</div>
  <div class="menu">
    <a href="/">Inicio</a>
    <a href="/solicitud">Solicitud</a>
  </div>
  <div class="contenido">
    <p>El plazo de solicitud termina el 30 de junio.</p>
    <p>Requisitos: estar matriculado, no superar el umbral de renta y tener aprobado el curso anterior.</p>
  </div>
  <div class="pie">Ministerio de Educación</div>
</body>
</html>
`;

const FORMULARIO = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Inscripción</title>
</head>
<body>
  <h1>Inscripción en el proceso selectivo</h1>

  <!-- 1. La tabla de plazas va aquí -->

  <!-- 2. El formulario va aquí -->

</body>
</html>
`;

const PAGINA = `<header id="cabecera">
  <h1>Proceso selectivo TAI</h1>
  <nav>
    <ul id="menu">
      <li><a href="/">Inicio</a></li>
      <li class="activo"><a href="/convocatoria">Convocatoria</a></li>
      <li><a href="/temario.pdf">Temario</a></li>
      <li><span>Próximamente</span></li>
    </ul>
  </nav>
</header>
<main id="principal">
  <h2>Avisos</h2>
  <p class="aviso">El plazo termina el 30 de junio.</p>
  <p>Consulta las bases en la sede electrónica.</p>
  <p class="aviso urgente">Revisa tu DNI antes de enviar.</p>
  <h2>Notas del primer ejercicio</h2>
  <table>
    <thead><tr><th>Opositor</th><th>Nota</th></tr></thead>
    <tbody>
      <tr><td>Ana</td><td>7,5</td></tr>
      <tr><td>Luis</td><td>4,2</td></tr>
      <tr><td>Eva</td><td>8,1</td></tr>
      <tr><td>Juan</td><td>6,0</td></tr>
    </tbody>
  </table>
  <form>
    <label for="nombre">Nombre</label> <input id="nombre" type="text" required>
    <label for="correo">Correo</label> <input id="correo" type="email" required>
    <label for="tel">Teléfono</label> <input id="tel" type="tel">
  </form>
  <p>Más información en <a href="https://sede.example.es">la sede electrónica</a>.</p>
</main>
`;

const CSS_HTML = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Becas</title>
</head>
<body>
  <nav>
    <ul>
      <li><a href="/">Inicio</a></li>
      <li><a href="/solicitud">Solicitud</a></li>
    </ul>
  </nav>
  <div id="principal">
    <div class="tarjeta"><h2>Beca general</h2><p>Hasta 1.500 €</p></div>
    <div class="tarjeta"><h2>Beca de movilidad</h2><p>Hasta 2.500 €</p></div>
  </div>
  <form>
    <input type="email" placeholder="Correo" required>
    <input type="text" placeholder="Teléfono (opcional)">
  </form>
  <footer>Ministerio de Educación</footer>
</body>
</html>
`;

const XML_ROTO = `<?xml version="1.0" encoding="UTF-8"?>
<alumnos>
  <alumno id=10>
    <nombre>Juan Pérez</Nombre>
    <centro>IES Cervantes</centro>
    <nota>8.5
  </alumno>
  <alumno id="11">
    <nombre>Ana García</nombre>
    <centro>Colegio Sol & Luna</centro>
    <nota>9</nota>
  </alumno>
</alumnos>
<alumnos></alumnos>
`;

const DTD_XML = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE convocatoria SYSTEM "convocatoria.dtd">
<convocatoria>
  <opositor id="o1" turno="libre">
    <nombre>Ana Ruiz</nombre>
    <nota ejercicio="1">7.5</nota>
    <nota ejercicio="2">8</nota>
  </opositor>
  <opositor id="o2" turno="interna">
    <nombre>Luis Gil</nombre>
    <nota ejercicio="1">6</nota>
  </opositor>
</convocatoria>
`;

const DTD_INICIAL = `<!ELEMENT convocatoria (opositor+)>
<!ELEMENT opositor (nombre)>
<!ELEMENT nombre (#PCDATA)>
`;

const XPATH_DOC = `<?xml version="1.0" encoding="UTF-8"?>
<convocatoria anio="2026" cuerpo="TAI">
  <opositor id="o1" turno="libre">
    <nombre>Ana Ruiz</nombre>
    <nota ejercicio="1">7.5</nota>
    <nota ejercicio="2">8</nota>
  </opositor>
  <opositor id="o2" turno="interna">
    <nombre>Luis Gil</nombre>
    <nota ejercicio="1">6</nota>
    <nota ejercicio="2">7</nota>
  </opositor>
  <opositor id="o3" turno="libre">
    <nombre>Eva Sanz</nombre>
    <nota ejercicio="1">9.25</nota>
  </opositor>
  <opositor id="o4" turno="interna">
    <nombre>Juan Mora</nombre>
  </opositor>
</convocatoria>
`;

// ── Las lecciones ──────────────────────────────────────────────────────

export const web = [
  {
    id: 'web-estructura',
    type: 'web',
    mode: 'html',
    title: 'La estructura de una página HTML5',
    summary: 'DOCTYPE, <head> y <body>, y las etiquetas semánticas: header, nav, main y footer.',
    exam: ['tai2025A-P52', 'tai2025A-S1-10', 'tai2019-S1-2', 'tai2024A-P48'],
    body: `**HTML** (*HyperText Markup Language*) describe el **contenido** de una página y su estructura con **etiquetas**: \`<p>\` abre un párrafo y \`</p>\` lo cierra. Lo que va dentro de la etiqueta de apertura son **atributos**: \`<a href="/becas">\`.

Toda página HTML5 tiene este esqueleto:

\`\`\`
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>Título de la pestaña</title>
</head>
<body>
  …lo que se ve…
</body>
</html>
\`\`\`

- \`<!DOCTYPE html>\` va **en la primera línea, antes de \`<html>\`**: le dice al navegador que use el estándar actual (el *HTML Living Standard* del WHATWG).
- \`lang="es"\` indica el idioma (lo usan los lectores de pantalla y los buscadores).
- \`<head>\` lleva lo que **no** se ve: la codificación, el \`<title>\`, los enlaces a hojas de estilo…

Las **etiquetas semánticas** de HTML5 dicen **qué es** cada parte, no cómo se ve, y por eso ayudan a la accesibilidad: \`<header>\` (cabecera), \`<nav>\` (menú de navegación), \`<main>\` (el contenido principal, uno por página), \`<section>\`, \`<article>\`, \`<aside>\` y \`<footer>\` (pie). Un \`<div>\` no significa nada: es solo una caja.

Otras imprescindibles: los títulos \`<h1>\`…\`<h6>\`, las listas \`<ul>\` (con viñetas) y \`<ol>\` (numerada) con sus \`<li>\` (las listas se anidan poniendo un \`<ul>\` **dentro** de un \`<li>\`), los enlaces \`<a href>\` y las imágenes \`<img src="…" alt="…">\`, cuyo \`alt\` describe la imagen para quien no la ve.

**XHTML** es HTML con las reglas estrictas de XML: etiquetas en minúscula, todas cerradas (\`<br />\`), atributos entre comillas y \`<head>\` obligatorio.

Arregla la página de la derecha: la vista previa se actualiza sola.`,
    start: { html: ESTRUCTURA },
    objectives: [
      { label: 'Pon <!DOCTYPE html> en la primera línea', check: (s) => { const f = firstMeaningful(s.doc); return f?.type === 'doctype' && /^html$/i.test(f.text.trim()); } },
      { label: 'Indica que la página está en español (lang en <html>)', check: (s) => /^es\b/i.test(s.first('html')?.attrs.lang ?? '') },
      { label: 'En <head>: <meta charset="UTF-8"> y un <title>', check: (s) => Boolean(s.first('head > meta[charset]') && txt(s.first('head > title'))) },
      { label: 'Cambia la cabecera por un <header> con un <h1> dentro', check: (s) => Boolean(txt(s.first('header h1'))) },
      { label: 'Pon los enlaces dentro de un <nav>', check: (s) => s.all('nav a[href]').length >= 2 },
      { label: 'Usa <main> para el contenido y <footer> para el pie', check: (s) => Boolean(s.first('body main') && s.first('body footer')) },
      { label: 'Dentro de <main>, haz una lista <ul> con al menos tres requisitos', check: (s) => s.all('main ul > li').filter((li) => txt(li)).length >= 3 },
      { label: 'Añade una imagen con texto alternativo (alt)', check: (s) => s.all('img[src]').some((i) => (i.attrs.alt ?? '').trim()) },
    ],
    hints: [
      'La primera línea, antes de todo: <!DOCTYPE html>',
      '<html lang="es">',
      'Dentro de <head>: <meta charset="UTF-8"> y <title>Becas</title>',
      '<header><h1>Becas de estudio</h1></header>',
      '<nav><a href="/">Inicio</a> <a href="/solicitud">Solicitud</a></nav>',
      '<main>…</main> y <footer>Ministerio de Educación</footer>',
      '<ul><li>Estar matriculado</li><li>No superar el umbral de renta</li><li>Tener aprobado el curso anterior</li></ul>',
      '<img src="logo.png" alt="Logotipo del Ministerio">',
    ],
    curiosity: 'Tim Berners-Lee publicó la primera página web en 1991, en el CERN. Sigue en línea en info.cern.ch y se ve bien en cualquier navegador actual: HTML nunca ha dejado de ser compatible hacia atrás.',
  },
  {
    id: 'web-formularios',
    type: 'web',
    mode: 'html',
    title: 'Tablas y formularios',
    summary: 'Tablas con cabecera, y formularios con label, campos obligatorios, maxlength, select y botón.',
    exam: ['tai2019-S1-1', 'tai2019-S1-3', 'tai2024A-S1-1', 'tai2024A-P49'],
    body: `**Tablas**: \`<table>\` con filas \`<tr>\` (*table row*). Las celdas de **cabecera** son \`<th>\` (*table header*) y las de datos, \`<td>\` (*table data*). Se agrupan en \`<thead>\` y \`<tbody>\`.

\`\`\`
<table>
  <thead><tr><th>Proceso</th><th>Plazas</th></tr></thead>
  <tbody><tr><td>TAI libre</td><td>420</td></tr></tbody>
</table>
\`\`\`

**Formularios**: \`<form action="/ruta" method="post">\` agrupa los campos y dice adónde y cómo se envían (\`get\` los pone en la URL; \`post\`, en el cuerpo de la petición).

- \`<input>\` con su \`type\`: \`text\`, \`email\`, \`password\`, \`number\`, \`date\`, \`checkbox\`, \`radio\`…
- \`<label for="id">\` asocia el texto con el campo que tiene ese \`id\` (al pulsar la etiqueta se activa el campo, y el lector de pantalla lo lee).
- **\`required\`**: obligatorio. **\`maxlength="100"\`**: como mucho 100 caracteres. (\`size\` solo cambia el ancho visible, y \`max\` es para números y fechas.) \`placeholder\` es el texto de ejemplo en gris.
- \`<select>\` con sus \`<option>\`: un desplegable. \`<textarea>\`: texto de varias líneas.
- \`<button type="submit">\`: el botón de enviar.

Con JavaScript se reacciona a **eventos**: \`onclick\` (pulsar), **\`onmouseover\`** (pasar el ratón por encima), \`onmouseout\`, \`onchange\`, \`onsubmit\`…`,
    start: { html: FORMULARIO },
    objectives: [
      { label: 'Haz una tabla con cabeceras (th) «Proceso» y «Plazas»', check: (s) => { const th = s.all('table th').map(txt).map((t) => t.toLowerCase()); return th.includes('proceso') && th.includes('plazas'); } },
      { label: 'Añade a la tabla al menos dos filas de datos (td)', check: (s) => s.all('table tr').filter((tr) => tr.children.some((c) => c.tag === 'td')).length >= 2 },
      { label: 'Crea un <form> que envíe a /inscripcion por POST', check: (s) => s.all('form').some((f) => f.attrs.action === '/inscripcion' && (f.attrs.method ?? '').toLowerCase() === 'post') },
      { label: 'Campo de texto para el nombre, obligatorio y con su <label for>', check: (s) => s.all('form input[required]').some((i) => (i.attrs.type ?? 'text') === 'text' && i.attrs.id && s.all('label').some((l) => l.attrs.for === i.attrs.id)) },
      { label: 'Campo de correo (type="email") de como mucho 100 caracteres', check: (s) => s.all('form input[type="email"]').some((i) => i.attrs.maxlength === '100') },
      { label: 'Un desplegable (select) con al menos tres provincias', check: (s) => s.all('form select').some((sel) => sel.children.filter((c) => c.tag === 'option').length >= 3) },
      { label: 'Un botón para enviar el formulario', check: (s) => s.all('form button').some((b) => (b.attrs.type ?? 'submit') === 'submit') || s.all('form input[type="submit"]').length > 0 },
    ],
    hints: [
      '<table><tr><th>Proceso</th><th>Plazas</th></tr> …</table>',
      '<tr><td>TAI libre</td><td>420</td></tr><tr><td>TAI interna</td><td>80</td></tr>',
      '<form action="/inscripcion" method="post"> … </form>',
      '<label for="nombre">Nombre</label> <input type="text" id="nombre" name="nombre" required>',
      '<input type="email" name="email" maxlength="100">',
      '<select name="provincia"><option>Madrid</option><option>Sevilla</option><option>Valencia</option></select>',
      '<button type="submit">Enviar</button>',
    ],
    curiosity: 'Que un campo tenga required o maxlength no protege de nada en el servidor: cualquiera puede saltarse la validación del navegador. Siempre hay que volver a validar en el backend.',
  },
  {
    id: 'web-semantica',
    type: 'match',
    title: 'Las etiquetas semánticas de HTML5',
    summary: 'Empareja cada etiqueta con lo que significa.',
    body: `Las etiquetas semánticas dicen **qué es** cada parte de la página. Un navegador las pinta casi igual que un \`<div>\`, pero los lectores de pantalla, los buscadores y quien mantiene el código saben qué es cada cosa. Es parte de las pautas de accesibilidad (WCAG).

Dos parejas que confunden:
- \`<section>\` agrupa contenido de un mismo tema, normalmente con su título. \`<article>\` es algo **independiente** que tendría sentido solo (una noticia, una entrada de un blog, un comentario).
- \`<strong>\` y \`<em>\` tienen significado (importancia y énfasis); \`<b>\` e \`<i>\` solo cambian el aspecto.`,
    leftTitle: 'Etiqueta',
    rightTitle: 'Qué significa',
    pairs: [
      { left: '<header>', right: 'La cabecera de la página o de una sección: logotipo, título…' },
      { left: '<nav>', right: 'Un bloque de enlaces de navegación (el menú)' },
      { left: '<main>', right: 'El contenido principal: solo uno por página' },
      { left: '<article>', right: 'Contenido independiente con sentido propio: una noticia, una entrada' },
      { left: '<section>', right: 'Un grupo de contenido sobre un mismo tema, con su título' },
      { left: '<aside>', right: 'Contenido relacionado pero secundario: una barra lateral' },
      { left: '<footer>', right: 'El pie: autor, contacto, aviso legal' },
      { left: '<figure>', right: 'Una imagen o un gráfico con su pie (figcaption)' },
      { left: '<time>', right: 'Una fecha u hora legible por las máquinas (datetime)' },
      { left: '<strong>', right: 'Texto con importancia (no solo en negrita)' },
    ],
  },
  {
    id: 'web-selectores',
    type: 'web',
    mode: 'selectores',
    title: 'Selectores CSS',
    summary: 'Tipo, clase, id, atributo, combinadores (espacio, >, +, ~) y pseudoclases: marca justo lo que se pide.',
    exam: ['tai2019-S1-4'],
    body: `**CSS** (*Cascading Style Sheets*) dice **cómo se ve** el HTML. Una regla tiene un **selector** (a qué elementos se aplica) y unas **declaraciones** entre llaves: \`p { color: navy; }\`.

Selectores básicos:
- **De tipo**: \`p\` (todos los párrafos). **Universal**: \`*\`.
- **De clase**: \`.aviso\` (los que tienen \`class="aviso"\`; un elemento puede tener varias clases).
- **De id**: \`#principal\` (el que tiene \`id="principal"\`; los id no se repiten).
- **De atributo**: \`[required]\`, \`[type="email"]\`, \`[href^="https"]\` (empieza por), \`[href$=".pdf"]\` (termina en), \`[href*="becas"]\` (contiene).
- Se combinan sin espacios: \`p.aviso\` es un párrafo **con** la clase aviso.

**Combinadores** (las relaciones entre elementos):
- \`nav a\` (espacio): los \`a\` **descendientes** de \`nav\`, a cualquier profundidad.
- \`li > a\`: los \`a\` que son **hijos directos** de un \`li\`.
- \`h2 + p\`: el \`p\` que va **justo después** de un \`h2\` (hermano adyacente).
- \`h2 ~ p\`: **todos** los \`p\` que van después de un \`h2\`, con el mismo padre.
- \`h1, h2\` (coma): los dos.

**Pseudoclases** (estados y posiciones): \`:hover\` (con el ratón encima), \`:focus\`, \`:first-child\`, \`:last-child\`, \`:nth-child(2)\`, \`:nth-child(odd)\` (impares), \`:nth-child(even)\` (pares), \`:required\`, \`:checked\`, \`:not(.activo)\` (los que **no** cumplen). Y **pseudoelementos**, con dos puntos dobles: \`::before\`, \`::after\`, \`::first-line\`.

Escribe un selector para cada reto: la página marca con borde azul discontinuo lo que se pide y con fondo amarillo lo que marca tu selector.`,
    page: PAGINA,
    start: { selector: '' },
    objectives: [
      selectorGoal('Los enlaces que son hijos directos de un <li>', 'li > a'),
      selectorGoal('El elemento con id «principal»', '#principal'),
      selectorGoal('Los párrafos con la clase «aviso»', '.aviso'),
      selectorGoal('Los campos obligatorios del formulario', 'input:required'),
      selectorGoal('Las filas impares del cuerpo de la tabla', 'tbody tr:nth-child(odd)'),
      selectorGoal('El párrafo que va justo después de un <h2>', 'h2 + p'),
      selectorGoal('Los enlaces que apuntan a un PDF', 'a[href$=".pdf"]'),
      selectorGoal('Los elementos del menú salvo el activo', '#menu > li:not(.activo)'),
    ],
    hints: ['li > a', '#principal', '.aviso', 'input:required (o [required])', 'tbody tr:nth-child(odd)', 'h2 + p', 'a[href$=".pdf"]', '#menu > li:not(.activo)'],
    curiosity: 'El combinador de hijo directo (>) es más rápido de evaluar que el de descendiente (espacio): los navegadores leen los selectores de derecha a izquierda, así que «li > a» solo tiene que mirar el padre de cada enlace.',
  },
  {
    id: 'web-especificidad',
    type: 'drill',
    title: 'Practica: especificidad y cascada',
    summary: 'Calcula la especificidad a-b-c de selectores al azar y decide qué regla gana.',
    exam: ['tai2024A-S1R1'],
    body: `Cuando varias reglas dan valor a la misma propiedad de un elemento, gana la de mayor **especificidad**. Se cuenta como tres cifras **a-b-c**:

- **a**: los **ids** (\`#principal\`).
- **b**: las **clases** (\`.aviso\`), los **atributos** (\`[type="email"]\`) y las **pseudoclases** (\`:hover\`, \`:required\`, \`:first-child\`…).
- **c**: los **elementos** (\`p\`, \`li\`) y los **pseudoelementos** (\`::before\`).

El \`*\` y los combinadores (espacio, \`>\`, \`+\`, \`~\`) no suman. \`:not(x)\` no cuenta por sí misma: cuenta lo que lleva dentro. Se compara cifra a cifra, de izquierda a derecha: \`1-0-0\` gana a \`0-12-0\`.

Ejemplo del examen: \`input:required\` = un elemento (input) y una pseudoclase (:required) = **0-1-1**.

La **cascada** completa, de más a menos fuerza:
1. Las declaraciones con **\`!important\`**.
2. El estilo en línea (\`style="…"\` en la etiqueta).
3. La **especificidad** del selector.
4. A igualdad, la regla que aparece **después** en la hoja.

Y si nadie da valor a una propiedad que se **hereda** (como \`color\` o \`font-family\`), el elemento toma la de su padre.`,
    objectives: [
      drillGoal('especificidad', 5, 'Acierta 5 especificidades'),
      drillGoal('cascada', 3, 'Acierta 3 cascadas'),
    ],
    hints: ['Cuenta por separado ids, luego clases/atributos/pseudoclases y luego elementos.', 'Ante la duda: !important > especificidad > orden.'],
  },
  {
    id: 'web-css',
    type: 'web',
    mode: 'html',
    title: 'CSS: caja, Flexbox y diseño adaptable',
    summary: 'Colores, el modelo de caja, display: flex, :required y una media query.',
    exam: ['tai2019-S1-5', 'tai2025X-S1-3', 'tai2024A-PR4', 'tai2022-S1-17'],
    body: `El CSS va en un fichero aparte enlazado desde \`<head>\` con \`<link rel="stylesheet" href="estilo.css">\` (o entre \`<style>…</style>\`, o en línea con \`style="…"\`). Aquí lo escribes en la pestaña **estilo.css**.

**Modelo de caja**: cada elemento es una caja con, de dentro afuera, el **contenido**, el **relleno** (\`padding\`), el **borde** (\`border: 1px solid gray\`) y el **margen** (\`margin\`). \`border-radius\` redondea las esquinas y \`box-shadow\` añade sombra.

**Unidades**: absolutas como \`px\`, \`cm\`, \`mm\`, \`pt\` o **\`Q\`** (cuarto de milímetro), y relativas como \`em\` (al tamaño de letra del elemento), \`rem\` (al de la raíz), \`%\`, \`vw\` y \`vh\` (al ancho y alto de la ventana).

**Flexbox**: \`display: flex\` en un contenedor pone a sus hijos en fila (o en columna, con \`flex-direction: column\`) y reparte el espacio. \`gap\` separa los elementos, \`justify-content\` los alinea en el eje principal y \`align-items\` en el otro. Para rejillas en dos dimensiones está \`display: grid\`.

**Diseño adaptable** (*responsive*): las **media queries** aplican reglas solo en ciertas pantallas:

\`\`\`
@media (max-width: 600px) {
  #principal { flex-direction: column; }
}
\`\`\`

Los **preprocesadores** (Sass, Less, Stylus) añaden variables y anidamiento y generan CSS normal; Bootstrap es una biblioteca de componentes ya hechos.`,
    start: { html: CSS_HTML, css: '/* Escribe aquí tus reglas */\nbody { font-family: sans-serif; }\n' },
    objectives: [
      { label: 'Pon el div con id principal como caja flexible (Flexbox)', check: (s) => s.style('#principal')?.display === 'flex' },
      { label: 'Los enlaces que son hijos de un <li>, en verde', check: (s) => s.all('li > a').length > 0 && s.all('li > a').every((a) => GREEN(computedStyle(a, s.rules).color)) },
      { label: 'Las .tarjeta con relleno, borde y esquinas redondeadas', check: (s) => { const st = s.style('.tarjeta'); return Boolean(st && Object.keys(st).some((k) => k.startsWith('padding')) && Object.keys(st).some((k) => /^border(-width|-style|-color|-top|-bottom|-left|-right)?$/.test(k) && !/^(0|none)$/.test(st[k])) && st['border-radius']); } },
      { label: 'Los campos obligatorios con borde rojo, usando :required', check: (s) => s.rules.some((r) => r.selectorText.includes(':required') && r.decls.some((d) => d.prop.startsWith('border') && hasRed(d.value))) && s.all('input:required').every((i) => Object.entries(computedStyle(i, s.rules)).some(([k, v]) => k.startsWith('border') && hasRed(v))) },
      { label: 'Centra el texto del pie (footer)', check: (s) => s.style('footer')?.['text-align'] === 'center' },
      { label: 'En pantallas de hasta 600px, el #principal en columna (@media)', check: (s) => { const el = s.first('#principal'); return Boolean(el && s.rules.some((r) => r.media && /max-width\s*:\s*600px/.test(r.media) && r.selectors.some((c) => matchComplex(el, c)) && r.decls.some((d) => d.prop === 'flex-direction' && d.value === 'column'))); } },
    ],
    hints: [
      '#principal { display: flex; gap: 1rem; }',
      'li > a { color: green; }',
      '.tarjeta { padding: 1rem; border: 1px solid #ccc; border-radius: 8px; }',
      'input:required { border: 2px solid red; }',
      'footer { text-align: center; }',
      '@media (max-width: 600px) { #principal { flex-direction: column; } }',
    ],
    curiosity: 'La propuesta original de CSS la presentó Håkon Wium Lie en 1994, cuando trabajaba con Tim Berners-Lee en el CERN. Antes, el aspecto se mezclaba con el contenido usando etiquetas como <font> y <center>.',
  },
  {
    id: 'web-xml',
    type: 'web',
    mode: 'xml',
    title: 'XML bien formado',
    summary: 'Un solo elemento raíz, etiquetas bien cerradas, mayúsculas, comillas y entidades: arregla un XML roto.',
    exam: ['tai2019-P52', 'tai2019-S1-6', 'tai2025A-P53', 'tai2025A-S1-11', 'tai2025A-S1-12'],
    fileNames: { xml: 'alumnos.xml' },
    body: `**XML** (*eXtensible Markup Language*) es un lenguaje de marcas como HTML, pero sin etiquetas predefinidas: tú inventas las tuyas (\`<alumno>\`, \`<nota>\`) para describir **datos** e intercambiarlos entre sistemas. Lo regula el W3C.

Un documento está **bien formado** si cumple las reglas de sintaxis:
1. Tiene **un único elemento raíz** que contiene todo lo demás.
2. Toda etiqueta que se abre **se cierra**, y en **orden inverso**: \`<a><b></b></a>\`, nunca \`<a><b></a></b>\`. Las vacías se pueden escribir \`<nota/>\`.
3. **Distingue mayúsculas y minúsculas**: \`<Nombre>\` y \`</nombre>\` son distintas.
4. Los valores de los atributos van **siempre entre comillas**: \`<alumno id="10">\`.
5. Los caracteres especiales se escriben como **entidades**: \`&lt;\` (<), \`&gt;\` (>), \`&amp;\` (&), \`&quot;\` (") y \`&apos;\` (').
6. La declaración \`<?xml version="1.0" encoding="UTF-8"?>\` es opcional, pero si se pone va **al principio del todo**.

Los **comentarios** se escriben igual que en HTML: \`<!-- comentario -->\`.

Un documento es **válido** si, además de bien formado, cumple las reglas de un **DTD** o de un **XSD** (qué elementos hay, en qué orden, qué atributos…). Eso lo verás en la siguiente práctica.

Atributo o elemento: \`<alumno id="10">\` y \`<alumno><id>10</id></alumno>\` son las dos correctas; lo habitual es usar atributos para identificadores y metadatos, y elementos para los datos.

El documento de la derecha tiene un error de cada tipo. Arréglalo: abajo verás qué dice el analizador.`,
    start: { xml: XML_ROTO },
    objectives: [
      { label: 'Pon entre comillas el valor del atributo id', check: noError(/entre comillas/) },
      { label: 'Arregla la etiqueta que no coincide en mayúsculas', check: noError(/mayúsculas/) },
      { label: 'Cierra la etiqueta que se quedó abierta', check: noError(/Falta cerrar|orden inverso|no se ha abierto/) },
      { label: 'Escapa el & del nombre del colegio', check: noError(/«&»|entidad/) },
      { label: 'Deja un único elemento raíz', check: noError(/más de un elemento raíz|fuera del elemento raíz/) },
      { label: 'Añade un comentario en el documento', check: (s) => alumnos(s) && /<!--[\s\S]*?-->/.test(s.xml) && !s.errors.some((e) => /comentario/.test(e.msg)) },
      { label: 'Consigue que el documento esté bien formado del todo', check: (s) => alumnos(s) && s.wellFormed },
    ],
    hints: ['<alumno id="10">', '<nombre>Juan Pérez</nombre>', '<nota>8.5</nota>', 'Colegio Sol &amp; Luna', 'Borra el <alumnos></alumnos> del final', '<!-- Listado de alumnos del curso 2026 -->'],
    curiosity: 'Los ficheros .docx, .xlsx y .pptx de Office son, por dentro, carpetas comprimidas llenas de XML (el estándar Office Open XML). Cambia la extensión a .zip y lo verás.',
  },
  {
    id: 'web-xml-errores',
    type: 'drill',
    title: 'Practica: ¿está bien formado?',
    summary: 'Documentos XML al azar con un error (o ninguno): encuentra qué regla incumplen.',
    body: `Un repaso rápido de las reglas: **un solo elemento raíz**, etiquetas **cerradas en orden**, **mayúsculas y minúsculas** iguales en la apertura y el cierre, atributos **entre comillas** y los caracteres especiales como **entidades** (\`&amp;\`, \`&lt;\`…).

En el examen suele presentarse como «¿cuál de estos fragmentos es correcto?»: busca el error en cada opción.`,
    objectives: [drillGoal('xml-error', 6, 'Acierta 6 documentos')],
    hints: ['Mira primero la raíz, luego el cierre de cada etiqueta, y después atributos y caracteres.'],
  },
  {
    id: 'web-dtd',
    type: 'web',
    mode: 'xml',
    title: 'XML válido: el DTD',
    summary: 'Declara elementos y atributos (#PCDATA, ?, *, +, ID, #REQUIRED, enumeraciones) para validar un documento.',
    fileNames: { xml: 'convocatoria.xml', dtd: 'convocatoria.dtd' },
    body: `Un **DTD** (*Document Type Definition*) define la **gramática** de un tipo de documento: qué elementos puede haber, qué contiene cada uno, en qué orden y con qué atributos. El XML lo enlaza con \`<!DOCTYPE convocatoria SYSTEM "convocatoria.dtd">\` (o lo incluye dentro, entre corchetes).

**Elementos**: \`<!ELEMENT nombre contenido>\`
- \`(#PCDATA)\`: solo texto. \`EMPTY\`: vacío (\`<salto/>\`). \`ANY\`: cualquier cosa.
- Una lista de hijos: \`(a, b)\` es **en ese orden**; \`(a | b)\` es **uno u otro**.
- Cuántas veces: nada = **exactamente una**, \`?\` = **cero o una**, \`*\` = **cero o más**, \`+\` = **una o más**.
- Ejemplo: \`<!ELEMENT opositor (nombre, telefono?, nota*)>\`.

**Atributos**: \`<!ATTLIST elemento atributo TIPO valor-por-defecto>\`
- Tipos: \`CDATA\` (texto), \`ID\` (identificador **único** en el documento; tiene que empezar por letra), \`IDREF\` (referencia a un ID), \`(libre|interna)\` (lista cerrada de valores).
- Por defecto: \`#REQUIRED\` (obligatorio), \`#IMPLIED\` (opcional), \`#FIXED "valor"\` (fijo) o un valor entre comillas.
- Ejemplo: \`<!ATTLIST opositor id ID #REQUIRED turno (libre|interna) "libre">\`.

El DTD es anterior a XML Schema (XSD) y más limitado: no tiene tipos de datos (para él, «7.5» y «hola» son igual de texto) ni usa sintaxis XML.

Completa el DTD (pestaña **convocatoria.dtd**) para que el documento sea válido.`,
    start: { xml: DTD_XML, dtd: DTD_INICIAL },
    objectives: [
      { label: 'Declara el elemento nota, que solo contiene texto', check: (s) => s.dtdInfo?.elements.nota?.kind === 'text' },
      { label: 'Haz que opositor tenga un nombre y luego cero o más notas', check: (s) => { const e = s.dtdInfo?.elements.opositor; return e?.kind === 'children' && e.re.test('<nombre>') && e.re.test('<nombre><nota><nota>') && !e.re.test('<nota>') && !e.re.test('<nombre><nombre>'); } },
      { label: 'Declara el atributo id de opositor: de tipo ID y obligatorio', check: (s) => { const a = s.dtdInfo?.attlists.opositor?.id; return a?.type === 'ID' && a.def === '#REQUIRED'; } },
      { label: 'Declara turno con los valores libre o interna, y libre por defecto', check: (s) => { const a = s.dtdInfo?.attlists.opositor?.turno; return a?.type === 'enum' && a.values.includes('libre') && a.values.includes('interna') && a.def?.value === 'libre'; } },
      { label: 'Haz obligatorio el atributo ejercicio de nota', check: (s) => s.dtdInfo?.attlists.nota?.ejercicio?.def === '#REQUIRED' },
      { label: 'Consigue que el documento sea válido', check: (s) => s.valid && elements(s.doc).filter((e) => e.tag === 'opositor').length >= 2 },
      { label: 'Añade un tercer opositor sin ninguna nota y que siga siendo válido', check: (s) => s.valid && elements(s.doc).filter((e) => e.tag === 'opositor').length >= 3 && elements(s.doc).some((e) => e.tag === 'opositor' && !e.children.some((c) => c.tag === 'nota')) },
    ],
    hints: [
      '<!ELEMENT nota (#PCDATA)>',
      '<!ELEMENT opositor (nombre, nota*)>',
      '<!ATTLIST opositor id ID #REQUIRED>',
      'En la misma ATTLIST: turno (libre|interna) "libre"',
      '<!ATTLIST nota ejercicio CDATA #REQUIRED>',
      'Revisa los mensajes de abajo hasta que diga «Válido según el DTD».',
      'En convocatoria.xml: <opositor id="o3"><nombre>Eva Sanz</nombre></opositor>',
    ],
  },
  {
    id: 'web-xsd',
    type: 'concept',
    title: 'XML Schema (XSD), XSLT y la familia de XML',
    summary: 'Cómo valida un XSD, en qué se diferencia del DTD y para qué sirven XPath, XSLT, DOM y SAX.',
    body: `**XML Schema** (**XSD**) es la alternativa moderna al DTD, recomendación del W3C. Frente al DTD:
- Está escrito **en XML** (se puede procesar con las mismas herramientas).
- Tiene **tipos de datos**: \`xs:string\`, \`xs:integer\`, \`xs:decimal\`, \`xs:date\`, \`xs:boolean\`… y permite restringirlos (un patrón, un mínimo y un máximo, una lista de valores).
- Controla el número de apariciones con **\`minOccurs\`** y **\`maxOccurs\`** (por defecto, 1 y 1; \`maxOccurs="unbounded"\` es «sin límite»).
- Admite **espacios de nombres** (*namespaces*).

\`\`\`
<xs:schema xmlns:xs="http://www.w3.org/2001/XMLSchema">
  <xs:element name="opositor">
    <xs:complexType>
      <xs:sequence>
        <xs:element name="nombre" type="xs:string"/>
        <xs:element name="nota" type="xs:decimal" minOccurs="0" maxOccurs="unbounded"/>
      </xs:sequence>
      <xs:attribute name="id" type="xs:ID" use="required"/>
    </xs:complexType>
  </xs:element>
</xs:schema>
\`\`\`

- \`xs:simpleType\`: solo texto (sin hijos ni atributos). \`xs:complexType\`: con hijos o atributos.
- Dentro de un complexType: \`xs:sequence\` (los hijos **en orden**, como la coma del DTD), \`xs:choice\` (**uno** de ellos, como la barra) y \`xs:all\` (todos, en **cualquier orden**).
- Atributos con \`xs:attribute\`, y \`use="required"\` para que sean obligatorios (por defecto son opcionales).

**La familia de XML**:
- **XPath**: el lenguaje para **seleccionar** partes de un documento (\`/convocatoria/opositor[@turno='libre']\`). Lo usan XSLT y XQuery.
- **XSLT**: **transforma** un XML en otra cosa (otro XML, HTML, texto) con plantillas.
- **XQuery**: **consulta** colecciones de XML, como SQL para bases de datos.
- **DOM**: carga el documento entero en memoria como un árbol que se puede recorrer y modificar.
- **SAX**: lo lee **secuencialmente**, lanzando eventos (empieza elemento, texto, acaba elemento): gasta poca memoria, pero no se puede volver atrás.
- Otros derivados: **XHTML**, **SVG** (gráficos vectoriales), **RSS** y **Atom** (sindicación), **SOAP** (servicios web).`,
    quiz: [
      { q: '¿Qué ventaja tiene XSD frente a DTD?', options: ['Es más antiguo y compatible', 'Tiene tipos de datos y está escrito en XML', 'No necesita que el documento esté bien formado', 'Solo valida atributos'], answer: 1, why: 'XSD está escrito en XML y tiene tipos (xs:integer, xs:date…). El DTD no tiene tipos ni usa sintaxis XML.' },
      { q: 'En XSD, ¿cómo se indica que un elemento puede aparecer cualquier número de veces, también ninguna?', options: ['minOccurs="1" maxOccurs="1"', 'minOccurs="0" maxOccurs="unbounded"', 'use="optional"', 'type="xs:any"'], answer: 1, why: 'minOccurs="0" permite que no aparezca y maxOccurs="unbounded" quita el límite: equivale al * del DTD.' },
      { q: '¿Qué compositor de XSD exige que los hijos aparezcan en un orden fijo?', options: ['xs:all', 'xs:choice', 'xs:sequence', 'xs:group'], answer: 2, why: 'xs:sequence fija el orden; xs:choice admite uno solo y xs:all, todos en cualquier orden.' },
      { q: '¿Qué tecnología transforma un documento XML en HTML?', options: ['XPath', 'XSLT', 'SAX', 'DTD'], answer: 1, why: 'XSLT transforma XML con plantillas; XPath solo selecciona nodos, y XSLT lo usa por dentro.' },
      { q: 'Hay que procesar un XML de varios gigas con poca memoria. ¿Qué API usarías?', options: ['DOM', 'SAX', 'XSLT', 'XHTML'], answer: 1, why: 'SAX lee el documento secuencialmente lanzando eventos, sin cargarlo entero; DOM lo carga todo en memoria.' },
      { q: 'En XSD, un atributo que no lleva use="required"…', options: ['Es obligatorio', 'Es opcional', 'Está prohibido', 'Tiene valor fijo'], answer: 1, why: 'Por defecto los atributos de XSD son opcionales (use="optional").' },
    ],
  },
  {
    id: 'web-xpath',
    type: 'web',
    mode: 'xpath',
    title: 'Consultas XPath',
    summary: 'Rutas, //, @atributos, predicados [ ], funciones (count, sum, last, not, contains) y ejes.',
    fileNames: { xml: 'convocatoria.xml' },
    body: `**XPath** selecciona nodos de un documento XML con una sintaxis parecida a las rutas de carpetas.

- \`/convocatoria/opositor\`: ruta **absoluta** desde la raíz: los opositores hijos de convocatoria.
- \`//nombre\`: todos los \`nombre\`, **a cualquier profundidad**.
- \`@id\`: un **atributo** (\`//opositor/@id\`). \`*\`: cualquier elemento. \`text()\`: el texto. \`.\` es el nodo actual y \`..\`, su padre.
- **Predicados** entre corchetes, para filtrar:
  - por posición: \`//opositor[1]\` (el primero: **en XPath se empieza a contar en 1**), \`//opositor[last()]\` (el último).
  - por atributo: \`//opositor[@turno='libre']\`.
  - por hijos o valores: \`//opositor[nota > 7]\` (los que tienen alguna nota mayor que 7), \`//opositor[not(nota)]\` (los que no tienen ninguna).
- **Funciones**: \`count(//opositor)\`, \`sum(//nota)\`, \`contains(nombre, 'Ruiz')\`, \`starts-with(…)\`, \`string-length(…)\`, \`normalize-space(…)\`.
- Operadores: \`=\`, \`!=\`, \`<\`, \`>\`, \`and\`, \`or\`, \`+\`, \`-\`, \`*\`, \`div\` y \`mod\`. La barra \`|\` **une** dos conjuntos de nodos.
- **Ejes** para moverse en otras direcciones: \`parent::\`, \`ancestor::\`, \`following-sibling::\`, \`preceding-sibling::\`… (\`//nota/parent::opositor\`).

Escribe una expresión para cada reto: el resultado aparece al momento.`,
    doc: XPATH_DOC,
    start: { expr: '' },
    objectives: [
      xpathGoal('Los nombres de todos los opositores, con una ruta absoluta', '/convocatoria/opositor/nombre'),
      xpathGoal('Los opositores del turno de promoción interna', "//opositor[@turno='interna']"),
      xpathGoal('El atributo id del último opositor', '//opositor[last()]/@id'),
      xpathGoal('Cuántos opositores hay (con una función)', 'count(//opositor)', /count\s*\(/),
      xpathGoal('Los nombres de quienes sacaron más de 7 en el ejercicio 1', "//opositor[nota[@ejercicio='1'] > 7]/nombre"),
      xpathGoal('El nombre de quien no tiene ninguna nota', '//opositor[not(nota)]/nombre'),
      xpathGoal('La suma de las notas del opositor o1', "sum(//opositor[@id='o1']/nota)", /sum\s*\(/),
      xpathGoal('El texto (text()) del nombre del segundo opositor', '//opositor[2]/nombre/text()'),
    ],
    hints: [
      '/convocatoria/opositor/nombre',
      "//opositor[@turno='interna']",
      '//opositor[last()]/@id',
      'count(//opositor)',
      "//opositor[nota[@ejercicio='1'] > 7]/nombre",
      '//opositor[not(nota)]/nombre',
      "sum(//opositor[@id='o1']/nota)",
      '//opositor[2]/nombre/text()',
    ],
    curiosity: 'XPath también funciona con HTML: en la consola del navegador, $x("//a[@href]") devuelve todos los enlaces de la página. Las herramientas de pruebas como Selenium lo usan para localizar elementos.',
  },
];
