// Ruta «Desarrollo web: HTML, CSS y XML» (B3T07). Prácticas de tipo «web»
// (components/web/WebLab): el alumno escribe HTML, CSS, XML, un DTD,
// selectores o XPath, y los objetivos miran el resultado analizado por
// engine/web, no el texto. Más ejercicios al azar de especificidad,
// cascada y XML bien formado, y una lección de lectura sobre XSD.

import { firstMeaningful, textOf, elements } from '../engine/web/markup.js';
import { querySelectorAll, computedStyle, matchComplex } from '../engine/web/css.js';
import { evaluate, sameResult } from '../engine/web/xpath.js';
import { drillGoal } from './_drillHelpers.js';
import { webFrontend, webSeguridad, webAccesibilidad } from './_bloque3.js';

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
    body: `Una página web se construye con tres lenguajes, cada uno con su papel: **HTML** dice **qué hay** (el contenido y su estructura), **CSS** dice **cómo se ve** y **JavaScript** dice **cómo se comporta**. Esta lección empieza por el primero.

## Etiquetas y atributos
**HTML** (*HyperText Markup Language*, lenguaje de marcado de hipertexto) describe el contenido con **etiquetas**: marcas entre ángulos que rodean cada trozo y dicen qué es. \`<p>\` abre un párrafo y \`</p>\` lo cierra; lo que queda entre las dos es el **contenido** del elemento. Algunas etiquetas no tienen contenido ni cierre, como \`<img>\` o \`<br>\`.

Dentro de la etiqueta de apertura pueden ir **atributos**, que dan información extra con la forma \`nombre="valor"\`: en \`<a href="/becas">\`, el atributo \`href\` dice adónde lleva el enlace.

## El esqueleto de una página
Toda página HTML5 tiene esta estructura mínima, y el examen la ha preguntado en 2025 tal cual:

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

- \`<!DOCTYPE html>\` va **en la primera línea, antes del elemento raíz \`<html>\`**. Le dice al navegador que use el estándar actual, el **HTML Living Standard** que mantiene el WHATWG (el grupo de los fabricantes de navegadores). Sin ella, el navegador entra en un «modo de compatibilidad» con webs antiguas.
- \`<html>\` es el **elemento raíz**, que contiene todo lo demás. Su atributo \`lang="es"\` indica el idioma, que usan los lectores de pantalla (para pronunciar bien) y los buscadores.
- \`<head>\` (cabecera) lleva lo que **no** se ve en la página: la codificación de caracteres (\`<meta charset="UTF-8">\`, para que las tildes y la ñ salgan bien), el \`<title>\` que aparece en la pestaña y los enlaces a hojas de estilo.
- \`<body>\` (cuerpo) lleva todo lo que se ve.

## Etiquetas semánticas
Las **etiquetas semánticas** de HTML5 dicen **qué es** cada parte de la página, no cómo se ve, y por eso ayudan a la **accesibilidad** (los lectores de pantalla saben dónde está el menú o el contenido principal) y a los buscadores:
- \`<header>\`: la cabecera, con el logotipo o el título.
- \`<nav>\`: el bloque de enlaces de navegación, el menú.
- \`<main>\`: el contenido principal. Solo uno por página.
- \`<section>\`, \`<article>\` y \`<aside>\`: una sección temática, un contenido independiente y uno secundario (lo verás a fondo en la lección de semántica).
- \`<footer>\`: el pie, con el contacto o el aviso legal.

Un \`<div>\`, en cambio, no significa nada: es solo una caja para agrupar. Sigue siendo válido, por ejemplo como contenedor con un \`id\` (\`<div id="alumnos"></div>\`) que luego se rellena con JavaScript.

## Otras etiquetas imprescindibles
- Los **títulos** van de \`<h1>\` (el principal) a \`<h6>\`.
- Las **listas**: \`<ul>\` (con viñetas) y \`<ol>\` (numerada), y cada elemento en un \`<li>\`. Una **lista anidada** va **dentro del \`<li>\`** del elemento al que pertenece. El supuesto de 2019 pedía un opositor con sus dos notas debajo: \`<ul><li>Opositor<ul><li>Nota 1</li><li>Nota 2</li></ul></li></ul>\`. Fíjate en que el \`</li>\` del opositor se cierra **después** de la lista interior.
- Los **enlaces**: \`<a href="dirección">texto</a>\`.
- Las **imágenes**: \`<img src="foto.jpg" alt="Descripción">\`. El atributo \`alt\` describe la imagen para quien no la puede ver (y es obligatorio para la accesibilidad).

## HTML frente a XHTML
**XHTML** es HTML escrito con las reglas estrictas de XML: etiquetas en minúscula, todas cerradas (las vacías como \`<br />\`), atributos siempre entre comillas y el elemento **\`<head>\` obligatorio**. En HTML normal el navegador perdona todos esos descuidos. Esa obligatoriedad del \`<head>\` fue la diferencia correcta en el examen de 2024.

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
    body: `Dos estructuras que aparecen en casi cualquier aplicación de la Administración: las **tablas**, para mostrar datos en filas y columnas, y los **formularios**, para recogerlos.

## Tablas
Una tabla se escribe con \`<table>\`, y dentro, una fila tras otra con \`<tr>\` (*table row*). Cada fila contiene sus celdas:
- \`<th>\` (*table header*) es una celda de **encabezado**: el navegador la muestra destacada (en negrita y centrada) y los lectores de pantalla saben que da nombre a la columna. Es la respuesta del supuesto de 2019 para la cabecera «Proceso».
- \`<td>\` (*table data*) es una celda de **datos** normal.

Las filas se pueden agrupar en \`<thead>\` (las de cabecera) y \`<tbody>\` (las de datos):
\`\`\`
<table>
  <thead><tr><th>Proceso</th><th>Plazas</th></tr></thead>
  <tbody><tr><td>TAI libre</td><td>420</td></tr></tbody>
</table>
\`\`\`

## Formularios
\`<form action="/ruta" method="post">\` agrupa los campos y dice **adónde** se envían los datos (\`action\`) y **cómo** (\`method\`): con \`get\` van en la propia dirección web (\`/buscar?texto=becas\`), visibles; con \`post\`, en el cuerpo de la petición, que es lo adecuado para enviar datos personales o modificar algo.

Los campos:
- \`<input>\` es el campo genérico, y su atributo \`type\` dice de qué clase: \`text\` (texto), \`email\` (el navegador comprueba que parezca un correo), \`password\` (oculta lo que escribes), \`number\`, \`date\`, \`checkbox\` (casilla), \`radio\` (una opción entre varias)… \`name\` es el nombre con el que se envía el dato.
- \`<label for="id">\` asocia un texto con el campo que tiene ese \`id\`: al pulsar la etiqueta se activa el campo, y el lector de pantalla lee la etiqueta al llegar al campo.
- \`<select>\` con sus \`<option>\` es un desplegable, y \`<textarea>\`, un texto de varias líneas.
- \`<button type="submit">\` (o \`<input type="submit" value="Confirmar"/>\`) es el botón que envía el formulario.

## Validar en el navegador
Algunos atributos hacen que el navegador compruebe los datos antes de enviarlos:
- **\`required\`**: el campo es **obligatorio**. Es un atributo **booleano**: basta con escribirlo, sin valor. Para el nombre del opositor del supuesto de 2019: \`<input type="text" name="username" required/>\`. *enforced*, *mandatory* o *compulsory* no existen.
- **\`maxlength="100"\`**: como mucho 100 caracteres. Es la respuesta del supuesto de 2024 para el email. Ojo con los distractores: \`size\` solo cambia el **ancho visible** del campo y \`max\` fija el valor máximo de un **número o una fecha**, no la longitud de un texto.
- \`placeholder\` es el texto de ejemplo, en gris, que desaparece al escribir.

## Eventos
Con JavaScript se puede reaccionar a lo que hace el usuario mediante **eventos**: \`onclick\` (pulsar), **\`onmouseover\`** (cuando el puntero del ratón **entra** sobre un elemento, la respuesta del examen de 2024), \`onmouseout\` (cuando sale), \`onchange\` (cuando cambia el valor de un campo), \`onsubmit\` (al enviar un formulario)…`,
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
    body: `Las **etiquetas semánticas** dicen **qué es** cada parte de la página. Un navegador las pinta casi igual que un \`<div>\` (una caja sin significado), pero los lectores de pantalla, los buscadores y quien mantiene el código saben qué es cada cosa. Un usuario ciego puede, por ejemplo, saltar directamente al \`<main>\` o al \`<nav>\`. Por eso forman parte de las pautas de accesibilidad **WCAG**, que la normativa obliga a cumplir en las webs de la Administración.

## Las que estructuran la página
- \`<header>\`: la cabecera de la página o de una sección, con el logotipo o el título.
- \`<nav>\`: un bloque de **enlaces de navegación**, el menú.
- \`<main>\`: el **contenido principal**. Solo puede haber uno por página.
- \`<footer>\`: el pie, con el autor, el contacto o el aviso legal.
- \`<aside>\`: contenido **relacionado pero secundario**, como una barra lateral.

## section frente a article
Es la pareja que más se confunde:
- \`<section>\` agrupa contenido **de un mismo tema**, normalmente con su propio título (los requisitos, los plazos…).
- \`<article>\` es un contenido **independiente**, que tendría sentido por sí solo fuera de la página: una noticia, una entrada de un blog, un comentario. La prueba: si se pudiera publicar suelto en otra web, es un article.

## Las que marcan texto
- \`<figure>\` contiene una imagen o un gráfico junto con su pie, que va en \`<figcaption>\`.
- \`<time>\` marca una fecha u hora y, con su atributo \`datetime\`, la escribe en un formato que entienden las máquinas: \`<time datetime="2026-06-15">15 de junio</time>\`.
- \`<strong>\` indica que un texto es **importante**, y \`<em>\`, que lleva **énfasis**. Por defecto se ven en negrita y en cursiva, pero tienen significado: un lector de pantalla puede cambiar la entonación. \`<b>\` e \`<i>\`, en cambio, solo cambian el aspecto.

## Accesibilidad: estructura con significado
Las pautas **WCAG 2.1** (*Web Content Accessibility Guidelines*, las pautas de accesibilidad del W3C) piden que la estructura de la página se pueda entender **sin verla**, porque un lector de pantalla no ve colores ni tamaños: lee las etiquetas. De ahí salen dos preguntas que han caído en los supuestos:
- Para estructurar el contenido principal, lo recomendado es usar **etiquetas semánticas** (\`<main>\`, \`<header>\`, \`<section>\`…). Maquetar todo con \`<div>\` y clases, con tablas o solo con CSS puede verse igual, pero deja al lector de pantalla sin saber qué es cada parte.
- Los **encabezados** \`<h1>\` a \`<h6>\` forman una jerarquía, como el índice de un libro: \`<h1>\` es el título de la página, \`<h2>\` cada apartado, \`<h3>\` cada subapartado dentro de un \`<h2>\`… Saltarse un nivel (pasar de \`<h1>\` a \`<h3>\` sin un \`<h2>\` en medio) es un **error de accesibilidad**, porque quien navega por encabezados cree que falta un apartado. En cambio, usar \`<strong>\` en lugar de \`<b>\` no es un error: es lo correcto cuando el texto es importante.

En el ejercicio tendrás que emparejar cada etiqueta con lo que significa.`,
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
    exam: ['tai2025A-S1-17', 'tai2025X-S1-14'],
  },
  {
    id: 'web-selectores',
    type: 'web',
    mode: 'selectores',
    title: 'Selectores CSS',
    summary: 'Tipo, clase, id, atributo, combinadores (espacio, >, +, ~) y pseudoclases: marca justo lo que se pide.',
    exam: ['tai2019-S1-4'],
    body: `**CSS** (*Cascading Style Sheets*, hojas de estilo en cascada) dice **cómo se ve** el HTML: colores, tamaños, márgenes, posición. Una hoja de estilo es una lista de **reglas**, y cada regla tiene dos partes: un **selector**, que dice a qué elementos se aplica, y unas **declaraciones** entre llaves, cada una con una propiedad y un valor:

\`\`\`
p { color: navy; }
\`\`\`

«A todos los párrafos, color azul marino». Saber escribir el selector exacto es lo que preguntan en el examen.

## Selectores básicos
- **De tipo**: el nombre de la etiqueta. \`p\` selecciona todos los párrafos. El **universal**, \`*\`, selecciona todo.
- **De clase**: un punto y el nombre. \`.aviso\` selecciona los elementos con \`class="aviso"\`. Un elemento puede tener varias clases, separadas por espacios (\`class="aviso grande"\`), y una clase se puede repetir en muchos elementos.
- **De id**: una almohadilla y el nombre. \`#principal\` selecciona el elemento con \`id="principal"\`. Un id **no se repite** en la página.
- **De atributo**, entre corchetes: \`[required]\` (los que tienen ese atributo), \`[type="email"]\` (con ese valor exacto), \`[href^="https"]\` (que **empieza** por), \`[href$=".pdf"]\` (que **termina** en) y \`[href*="becas"]\` (que **contiene**).
- Se combinan **sin espacios** para exigir varias cosas al mismo elemento: \`p.aviso\` es un párrafo **que además** tiene la clase aviso; \`div#principal\`, un div con ese id.

## Combinadores: las relaciones entre elementos
- \`nav a\` (con un **espacio**): los \`a\` **descendientes** de un \`nav\`, a cualquier profundidad (hijos, nietos…).
- \`li > a\`: los \`a\` que son **hijos directos** de un \`li\`. Es la respuesta del supuesto de 2019, que pedía poner en verde los \`<a>\` hijos de un \`<li>\`: \`li > a { color: green; }\`. Las trampas: \`li.a\` busca un \`li\` con la **clase** «a», y \`li#a\`, un \`li\` con el **id** «a».
- \`h2 + p\`: el \`p\` que va **justo después** de un \`h2\`, con el mismo padre (hermano adyacente).
- \`h2 ~ p\`: **todos** los \`p\` que van después de un \`h2\`, con el mismo padre.
- \`h1, h2\` (con **coma**): no es una relación, sino una lista: los \`h1\` y también los \`h2\`.

## Pseudoclases y pseudoelementos
Las **pseudoclases** empiezan por dos puntos y seleccionan según un **estado** o una **posición**:
- estados: \`:hover\` (con el ratón encima), \`:focus\` (el campo donde se está escribiendo), \`:checked\` (una casilla marcada), \`:required\` (un campo obligatorio);
- posiciones: \`:first-child\`, \`:last-child\`, \`:nth-child(2)\` (el segundo hijo), \`:nth-child(odd)\` (los impares) y \`:nth-child(even)\` (los pares);
- negación: \`:not(.activo)\` selecciona los que **no** cumplen lo de dentro.

Los **pseudoelementos**, con dos puntos dobles, seleccionan una parte de un elemento: \`::before\` y \`::after\` (contenido que se añade antes o después) y \`::first-line\` (la primera línea).

## El ejercicio
Escribe un selector para cada reto: la página marca con borde azul discontinuo lo que se pide y con fondo amarillo lo que marca tu selector. Cuando coincidan, el reto está resuelto.`,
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
    body: `Es habitual que varias reglas CSS den valor a la misma propiedad del mismo elemento: una dice que los párrafos son negros y otra que los avisos son rojos. ¿De qué color sale un párrafo con la clase aviso? Lo decide la **cascada**, y su criterio principal es la **especificidad**: cuanto más concreto es un selector, más fuerza tiene.

## Cómo se calcula la especificidad
Se cuenta como un número de tres cifras, **a-b-c**:
- **a**: cuántos **ids** tiene el selector (\`#principal\`).
- **b**: cuántas **clases** (\`.aviso\`), **atributos** (\`[type="email"]\`) y **pseudoclases** (\`:hover\`, \`:required\`, \`:first-child\`…).
- **c**: cuántos **elementos** (\`p\`, \`li\`) y **pseudoelementos** (\`::before\`).

El universal \`*\` y los combinadores (espacio, \`>\`, \`+\`, \`~\`) **no suman**. \`:not(x)\` no cuenta por sí misma: cuenta lo que lleva dentro.

Las cifras se comparan **de izquierda a derecha**, como en un marcador: gana el que tenga más ids; si empatan, el que tenga más clases; y si siguen empatados, el que tenga más elementos. Por eso un solo id gana a cualquier número de clases: \`1-0-0\` gana a \`0-12-0\`.

Ejemplo del supuesto de 2024: \`input:required\` tiene un elemento (\`input\`) y una pseudoclase (\`:required\`), así que su especificidad es **0-1-1**.

Otro: \`nav ul li.activo > a\` tiene una clase (.activo) y cuatro elementos (nav, ul, li, a) → **0-1-4**.

## La cascada completa
La especificidad no es lo único que cuenta. El orden completo, de más a menos fuerza:
1. Las declaraciones marcadas con **\`!important\`** (\`color: red !important;\`).
2. El estilo **en línea**, escrito en la propia etiqueta con \`style="…"\`.
3. La **especificidad** del selector.
4. A igualdad de todo lo anterior, la regla que aparece **después** en la hoja.

## Herencia
Si ninguna regla da valor a una propiedad, algunas se **heredan** del elemento padre: es lo que pasa con \`color\` o \`font-family\` (el texto de un párrafo dentro de un div rojo sale rojo). Otras, como \`border\` o \`margin\`, no se heredan.

En el panel practicarás las dos cosas: calcular especificidades y decidir qué regla gana en una cascada.`,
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
    body: `Ahora que sabes elegir elementos, toca darles estilo. Esta práctica cubre lo que más se pregunta: dónde se escribe el CSS, el modelo de caja, las unidades, Flexbox y el diseño adaptable.

## Dónde va el CSS
Hay tres sitios:
- en un **fichero aparte**, enlazado desde el \`<head>\` con \`<link rel="stylesheet" href="estilo.css">\`. Es lo recomendable, porque separa el aspecto del contenido;
- dentro de la página, entre \`<style>…</style>\`;
- **en línea**, en la propia etiqueta, con \`style="…"\`.

Aquí lo escribes en la pestaña **estilo.css**.

**CSS es el lenguaje de estilos de la web**: si te piden cambiar el color de un botón, es CSS (supuesto de 2022). XSL sirve para transformar XML, y XML y SGML son lenguajes de marcado, no de estilos.

## El modelo de caja
Cada elemento de la página es una **caja** rectangular con cuatro capas, de dentro afuera:
1. el **contenido** (el texto o la imagen);
2. el **relleno** (\`padding\`), el espacio entre el contenido y el borde;
3. el **borde** (\`border: 1px solid gray\`: grosor, estilo y color);
4. el **margen** (\`margin\`), el espacio entre esta caja y las de alrededor.

Otras propiedades de la caja: \`border-radius\` **redondea las esquinas** (pero la caja sigue siendo un rectángulo), \`box-shadow\` añade una **sombra a la caja** y \`background-color\` le da color de fondo. Y para el texto: \`text-align: center\` lo centra, \`font-weight: bold\` lo pone en negrita y \`text-shadow\` le pone sombra al **texto** (no a la caja).

Con eso se resuelve la pregunta del supuesto de 2025 extraordinario: un div con esas cinco propiedades muestra el texto **centrado y en negrita** sobre una caja **rectangular verde lima**, con las **esquinas redondeadas** y una **sombra negra en la caja**.

## Unidades
- **Absolutas**: tienen siempre el mismo tamaño. \`px\` (píxel), \`cm\`, \`mm\`, \`pt\` (punto de imprenta) y **\`Q\`** (un cuarto de milímetro). En el examen de 2024, Q era la única **no relativa** de las opciones.
- **Relativas**: dependen de otra cosa. \`em\` (el tamaño de letra del propio elemento), \`rem\` (el de la raíz de la página), \`ex\` (la altura de la letra x), \`ch\` (la anchura del carácter 0), \`%\` (del elemento padre), y \`vw\` y \`vh\` (el 1 % del ancho y del alto de la ventana).

## Flexbox
**Flexbox** (caja flexible) es el sistema para colocar elementos en una fila o en una columna y repartir el espacio entre ellos. Se activa con **\`display: flex\`** en el **contenedor**: para el div con id principal del supuesto de 2019, \`div#principal { display: flex; }\`. A partir de ahí, sus hijos se colocan en fila, y:
- \`flex-direction: column\` los pone en columna;
- \`gap\` separa los elementos;
- \`justify-content\` los alinea en el eje principal (por ejemplo, \`center\` o \`space-between\`);
- \`align-items\` los alinea en el eje perpendicular.

Para rejillas en dos dimensiones (filas y columnas a la vez) está \`display: grid\`.

## Diseño adaptable
El **diseño adaptable** (*responsive*) hace que la misma página se vea bien en un móvil y en un monitor grande. Su herramienta son las **media queries**, que aplican unas reglas **solo** cuando la pantalla cumple una condición:

\`\`\`
@media (max-width: 600px) {
  #principal { flex-direction: column; }
}
\`\`\`

«En pantallas de 600 píxeles de ancho o menos, pon el principal en columna».

## Preprocesadores y bibliotecas
Los **preprocesadores** (**Sass**, **Less**, **Stylus**) son lenguajes que añaden a CSS variables, anidamiento y funciones, y que se traducen a CSS normal antes de llegar al navegador. **Bootstrap**, en cambio, es una biblioteca de estilos y componentes ya hechos (botones, menús, rejillas) que se enlaza y se usa directamente.`,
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
    body: `**XML** (*eXtensible Markup Language*, lenguaje de marcado extensible) es un lenguaje de marcas como HTML, pero **sin etiquetas predefinidas**: tú inventas las tuyas (\`<alumno>\`, \`<nota>\`) para describir **datos** y poder intercambiarlos entre sistemas. Lo regula el **W3C**. Muchos intercambios de la Administración (facturas electrónicas, expedientes, notificaciones) viajan en XML.

## Bien formado
Un documento XML está **bien formado** si cumple las reglas de sintaxis. Es lo mínimo para que un programa pueda leerlo, y si una sola regla falla, el analizador rechaza el documento entero. Las reglas:
1. Tiene **un único elemento raíz**, cuyas etiquetas de apertura y cierre no están dentro de ningún otro elemento, y que contiene a todos los demás (pregunta del examen de 2025).
2. Toda etiqueta que se abre **se cierra**, y en **orden inverso**: \`<a><b></b></a>\`, nunca \`<a><b></a></b>\` (cierre cruzado). Las etiquetas vacías se pueden escribir abreviadas: \`<nota/>\`. Un cierre sin nombre, como \`</>\`, no existe.
3. **Distingue mayúsculas y minúsculas**: \`<Nombre>\` y \`</nombre>\` son etiquetas distintas, así que no se cierran entre sí.
4. Los valores de los atributos van **siempre entre comillas**, simples o dobles: \`<alumno id="10">\`.
5. Los caracteres que tienen significado especial se escriben como **entidades**: \`&lt;\` (<), \`&gt;\` (>), \`&amp;\` (&), \`&quot;\` (") y \`&apos;\` ('). Un \`&\` suelto en un texto («Colegio Luis & Ana») rompe el documento.
6. La **declaración** \`<?xml version="1.0" encoding="UTF-8"?>\` es opcional, pero si se pone va **al principio del todo**.

Los **comentarios** se escriben igual que en HTML: \`<!-- comentario -->\` (examen de 2019).

## Ejemplos de examen
- En el supuesto de 2019, el único fragmento bien formado era \`<Opositor>Winston Churchill<Nota1/>95<Nota2/>65</Opositor>\`: \`<Nota1/>\` y \`<Nota2/>\` son elementos vacíos válidos y \`<Opositor>\` se cierra bien. Representa mal la información (las notas no están dentro de sus etiquetas), pero la pregunta era solo si estaba **bien formado**. Los otros mezclaban mayúsculas, cerraban cruzado o usaban \`</>\`.
- En el de 2025, para añadir un atributo \`id_alumno\` al elemento \`<alumno>\`, se escribe **dentro de la etiqueta de apertura**, con comillas: \`<alumno id_alumno="10"><nombre>Juan Pérez</nombre></alumno>\`.

## Atributo o elemento
\`<alumno id="10">\` y \`<alumno><id>10</id></alumno>\` son las dos correctas. Lo habitual es usar **atributos** para identificadores y metadatos (datos sobre los datos) y **elementos** para los datos en sí.

## Válido
Un documento es **válido** si, además de bien formado, cumple las reglas de un **DTD** o de un **XSD**: qué elementos puede haber, en qué orden, con qué atributos. Lo verás en las siguientes prácticas. Todo documento válido está bien formado, pero no al revés.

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
    body: `Un repaso rápido antes de practicar. Un XML está **bien formado** si cumple todas estas reglas a la vez:
- **un solo elemento raíz** que contiene a todos los demás;
- todas las etiquetas **cerradas**, y **en orden** (la última que se abrió es la primera que se cierra);
- las **mayúsculas y minúsculas iguales** en la apertura y en el cierre (\`<Nota>\` no se cierra con \`</nota>\`);
- los atributos van **dentro de la etiqueta de apertura**, con la forma \`nombre="valor"\`: el signo es \`=\` (no \`:\`) y el valor siempre **entre comillas** (\`<alumno id_alumno="10">\`, nunca \`id_alumno=10\`);
- un elemento **vacío** puede abreviarse cerrándolo en la misma etiqueta: \`<Nota1/>\` equivale a \`<Nota1></Nota1>\`. Lo que no existe es un cierre sin nombre como \`</>\`;
- los caracteres especiales escritos como **entidades** (\`&amp;\` para &, \`&lt;\` para <…);
- la declaración \`<?xml …?>\`, si la hay, **al principio del todo**.

Sobre la raíz, la especificación del W3C es tajante: **exactamente una**, la única cuyas etiquetas de apertura y cierre no están dentro de ningún otro elemento. Ni un DTD permite que no haya ninguna, ni las instrucciones de procesamiento (las líneas \`<?…?>\`) permiten tener varias. Y los **comentarios** se escriben igual que en HTML: \`<!-- Aquí va el comentario -->\`.

En el examen suele presentarse como «¿cuál de estos fragmentos está bien formado?». El método: revisa cada opción regla por regla, empezando por las más fáciles de ver (comillas y mayúsculas), y después sigue el orden de apertura y cierre de las etiquetas.`,
    objectives: [drillGoal('xml-error', 6, 'Acierta 6 documentos')],
    hints: ['Mira primero la raíz, luego el cierre de cada etiqueta, y después atributos y caracteres.'],
    exam: ['tai2019-S1-6', 'tai2025A-S1-11', 'tai2025A-S1-12', 'tai2025A-P53', 'tai2019-P52'],
  },
  {
    id: 'web-dtd',
    type: 'web',
    mode: 'xml',
    title: 'XML válido: el DTD',
    summary: 'Declara elementos y atributos (#PCDATA, ?, *, +, ID, #REQUIRED, enumeraciones) para validar un documento.',
    fileNames: { xml: 'convocatoria.xml', dtd: 'convocatoria.dtd' },
    body: `Que un XML esté bien formado solo garantiza que se puede leer. Pero si dos organismos intercambian datos de opositores, también tienen que ponerse de acuerdo en **qué** etiquetas se usan, en qué orden y con qué atributos. Esa gramática compartida se escribe en un **DTD** o en un XSD, y un documento que la cumple es **válido**.

## Qué es un DTD
Un **DTD** (*Document Type Definition*, definición de tipo de documento) define la **gramática** de un tipo de documento: qué elementos puede haber, qué contiene cada uno, en qué orden y con qué atributos. El XML lo enlaza con una declaración al principio: \`<!DOCTYPE convocatoria SYSTEM "convocatoria.dtd">\` (el nombre que va tras DOCTYPE es el del elemento raíz). También puede incluirse dentro del propio documento, entre corchetes.

Validar es un paso **más** que estar bien formado, no uno distinto: un documento válido tiene que estar también bien formado. Por eso un DTD no relaja ninguna regla de buena formación: aunque el documento declare un DTD, sigue teniendo que haber **exactamente un elemento raíz** (ni ninguno ni varios), una trampa que cayó en 2025.

## Declarar elementos
Cada elemento se declara con \`<!ELEMENT nombre contenido>\`. El contenido puede ser:
- \`(#PCDATA)\`: **solo texto** (*parsed character data*).
- \`EMPTY\`: vacío, sin contenido (\`<salto/>\`).
- \`ANY\`: cualquier cosa.
- Una **lista de hijos**: \`(a, b)\` exige esos hijos **en ese orden**; \`(a | b)\` exige **uno u otro**.

Detrás de cada hijo, un símbolo dice **cuántas veces** aparece:
- nada: **exactamente una** vez;
- \`?\`: **cero o una** (opcional);
- \`*\`: **cero o más**;
- \`+\`: **una o más**.

Ejemplo: \`<!ELEMENT opositor (nombre, telefono?, nota*)>\` → un opositor tiene un nombre, después quizá un teléfono y después cualquier número de notas.

## Declarar atributos
Los atributos de un elemento se declaran con \`<!ATTLIST elemento atributo TIPO valor-por-defecto>\`.

Los **tipos**:
- \`CDATA\`: texto cualquiera.
- \`ID\`: un identificador **único** en todo el documento. Tiene que empezar por una letra (\`o1\` vale, \`1\` no).
- \`IDREF\`: una referencia al ID de otro elemento.
- \`(libre|interna)\`: una lista cerrada de valores posibles.

El **valor por defecto**:
- \`#REQUIRED\`: obligatorio;
- \`#IMPLIED\`: opcional;
- \`#FIXED "valor"\`: fijo, no se puede cambiar;
- un valor entre comillas: el que toma si no se escribe.

Ejemplo: \`<!ATTLIST opositor id ID #REQUIRED turno (libre|interna) "libre">\` → el id es obligatorio y único, y el turno, si no se indica, es «libre».

## Sus límites
El DTD es anterior a XML Schema (XSD) y más limitado: **no tiene tipos de datos** (para él, «7.5» y «hola» son igual de texto, así que no puede exigir que una nota sea un número) y **no usa sintaxis XML**. Lo verás en la lección siguiente.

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
    exam: ['tai2025A-P53'],
  },
  {
    id: 'web-xsd',
    type: 'concept',
    title: 'XML Schema (XSD), XSLT y la familia de XML',
    summary: 'Cómo valida un XSD, en qué se diferencia del DTD y para qué sirven XPath, XSLT, DOM y SAX.',
    body: `**XML Schema** (**XSD**, *XML Schema Definition*) es la alternativa moderna al DTD para definir la gramática de un documento XML, y es recomendación del **W3C**. Hace lo mismo que un DTD (qué elementos, en qué orden, qué atributos), pero mejor.

## Ventajas frente al DTD
- Está escrito **en XML**, así que se puede leer, validar y transformar con las mismas herramientas que cualquier otro XML.
- Tiene **tipos de datos**: \`xs:string\` (texto), \`xs:integer\` (entero), \`xs:decimal\`, \`xs:date\` (fecha), \`xs:boolean\`… Y permite **restringirlos**: un patrón (un DNI con 8 cifras y una letra), un mínimo y un máximo (una nota de 0 a 10) o una lista cerrada de valores.
- Controla el número de apariciones con **\`minOccurs\`** y **\`maxOccurs\`**. Por defecto valen 1 y 1 (exactamente una vez); \`minOccurs="0"\` hace el elemento opcional y \`maxOccurs="unbounded"\` quita el límite. Así, \`minOccurs="0" maxOccurs="unbounded"\` equivale al \`*\` del DTD.
- Admite **espacios de nombres** (*namespaces*), que evitan choques cuando se mezclan vocabularios de distintas organizaciones en un mismo documento.

## Un ejemplo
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
Se lee así: un opositor contiene, en este orden, un nombre de texto y cualquier número de notas decimales, y tiene un atributo id obligatorio.

## Las piezas
- \`xs:simpleType\` define un tipo de **solo texto** (sin hijos ni atributos). \`xs:complexType\`, uno con **hijos o atributos**.
- Dentro de un complexType, los **compositores** dicen cómo se combinan los hijos: **\`xs:sequence\`** (todos, **en el orden fijado**, como la coma del DTD), **\`xs:choice\`** (**uno solo** de ellos, como la barra) y **\`xs:all\`** (todos, en **cualquier orden**).
- Los atributos se declaran con \`xs:attribute\`. **Por defecto son opcionales** (\`use="optional"\`); para hacerlos obligatorios, \`use="required"\`.

## La familia de XML
Alrededor de XML hay una familia de tecnologías del W3C, cada una para una tarea:
- **XPath**: el lenguaje para **seleccionar** partes de un documento (\`/convocatoria/opositor[@turno='libre']\`). Lo usan por dentro XSLT y XQuery. Lo practicarás en la última lección.
- **XSLT**: **transforma** un XML en otra cosa (otro XML, una página HTML, texto) aplicando **plantillas**. Es la respuesta cuando preguntan cómo convertir XML en HTML. Ojo: aunque **XSL** (*eXtensible Stylesheet Language*, la familia de XSLT) se llame «lenguaje de hojas de estilo», no sirve para cambiar el color de un botón de una web: eso es **CSS**.
- **XQuery**: **consulta** colecciones de documentos XML, como SQL para las bases de datos.
- **DOM** y **SAX** son las dos formas de leer un XML desde un programa:
  - **DOM** (*Document Object Model*) carga el documento **entero en memoria** como un árbol que se puede recorrer y modificar a voluntad.
  - **SAX** (*Simple API for XML*) lo lee **secuencialmente**, de principio a fin, lanzando **eventos** («empieza un elemento», «aquí hay texto», «acaba el elemento»). Gasta muy poca memoria, así que es la elección para un XML de varios gigas, pero no permite volver atrás.
  - En **Java**, estas formas de leer XML vienen en el propio JDK, agrupadas en **JAXP** (*Java API for XML Processing*): DOM, SAX y una tercera, **StAX** (*Streaming API for XML*), que también lee en flujo pero al revés que SAX: en vez de recibir los eventos, el programa **pide** el siguiente cuando lo necesita. Y para no recorrer el árbol a mano está **JAXB** (*Java Architecture for XML Binding*), que **mapea elementos XML a clases Java** y viceversa: convierte \`<opositor>\` en un objeto \`Opositor\` con sus campos. No confundirla con JPA (que mapea clases a tablas de una base de datos) ni con JAX-RS (servicios REST).
- **Lenguajes derivados** de XML: **XHTML**, **SVG** (gráficos vectoriales), **RSS** y **Atom** (sindicación de noticias), **SOAP** (servicios web) o **UBL** (facturas y documentos comerciales). Como **XHTML** es HTML escrito con las reglas de XML, en él **todos los elementos tienen que cerrarse** (\`<br/>\`, no \`<br>\`), cosa que el HTML normal perdona.

Una trampa que apareció mezclada con estas siglas en 2025: **jQuery** no es un lenguaje de programación, sino una **biblioteca** de JavaScript (código ya escrito que se usa desde tus programas) que simplifica recorrer la página y hacer peticiones.`,
    quiz: [
      { q: '¿Qué ventaja tiene XSD frente a DTD?', options: ['Es más antiguo y compatible', 'Tiene tipos de datos y está escrito en XML', 'No necesita que el documento esté bien formado', 'Solo valida atributos'], answer: 1, why: 'XSD está escrito en XML y tiene tipos (xs:integer, xs:date…). El DTD no tiene tipos ni usa sintaxis XML.' },
      { q: 'En XSD, ¿cómo se indica que un elemento puede aparecer cualquier número de veces, también ninguna?', options: ['minOccurs="1" maxOccurs="1"', 'minOccurs="0" maxOccurs="unbounded"', 'use="optional"', 'type="xs:any"'], answer: 1, why: 'minOccurs="0" permite que no aparezca y maxOccurs="unbounded" quita el límite: equivale al * del DTD.' },
      { q: '¿Qué compositor de XSD exige que los hijos aparezcan en un orden fijo?', options: ['xs:all', 'xs:choice', 'xs:sequence', 'xs:group'], answer: 2, why: 'xs:sequence fija el orden; xs:choice admite uno solo y xs:all, todos en cualquier orden.' },
      { q: '¿Qué tecnología transforma un documento XML en HTML?', options: ['XPath', 'XSLT', 'SAX', 'DTD'], answer: 1, why: 'XSLT transforma XML con plantillas; XPath solo selecciona nodos, y XSLT lo usa por dentro.' },
      { q: 'Hay que procesar un XML de varios gigas con poca memoria. ¿Qué API usarías?', options: ['DOM', 'SAX', 'XSLT', 'XHTML'], answer: 1, why: 'SAX lee el documento secuencialmente lanzando eventos, sin cargarlo entero; DOM lo carga todo en memoria.' },
      { q: 'En XSD, un atributo que no lleva use="required"…', options: ['Es obligatorio', 'Es opcional', 'Está prohibido', 'Tiene valor fijo'], answer: 1, why: 'Por defecto los atributos de XSD son opcionales (use="optional").' },
    ],
    exam: ['tai2025X-P48', 'tai2019-P48', 'tai2024A-S1-9', 'tai2022-S1-17'],
  },
  {
    id: 'web-xpath',
    type: 'web',
    mode: 'xpath',
    title: 'Consultas XPath',
    summary: 'Rutas, //, @atributos, predicados [ ], funciones (count, sum, last, not, contains) y ejes.',
    fileNames: { xml: 'convocatoria.xml' },
    body: `**XPath** (*XML Path Language*) es el lenguaje para **seleccionar** partes de un documento XML: unos elementos concretos, un atributo, un texto o un número calculado. Su sintaxis se parece a las rutas de carpetas, porque un XML es también un árbol: la raíz, sus hijos, los hijos de estos…

## Rutas
- \`/convocatoria/opositor\`: una ruta **absoluta**, que empieza en la raíz con \`/\`: los \`opositor\` que son hijos de \`convocatoria\`.
- \`//nombre\`: todos los \`nombre\`, **a cualquier profundidad**. La doble barra significa «descendiente en cualquier nivel».
- \`@id\`: un **atributo**. \`//opositor/@id\` da el atributo id de cada opositor.
- \`*\`: cualquier elemento. \`text()\`: el texto que contiene un elemento. \`.\` es el nodo actual y \`..\`, su padre (como en las carpetas).

## Predicados: filtrar con corchetes
Un **predicado** es una condición entre corchetes que filtra los nodos seleccionados:
- por **posición**: \`//opositor[1]\` es el primero (**en XPath se empieza a contar en 1**, no en 0) y \`//opositor[last()]\`, el último;
- por **atributo**: \`//opositor[@turno='libre']\`, los del turno libre;
- por **hijos o valores**: \`//opositor[nota > 7]\` son los que tienen alguna nota mayor que 7, y \`//opositor[not(nota)]\`, los que no tienen ninguna nota.

## Funciones y operadores
- **Funciones**: \`count(//opositor)\` cuenta los nodos, \`sum(//nota)\` suma sus valores, \`contains(nombre, 'Ruiz')\` comprueba si un texto contiene otro, y también \`starts-with(…)\` (empieza por), \`string-length(…)\` (longitud) y \`normalize-space(…)\` (quita espacios sobrantes).
- **Operadores**: \`=\`, \`!=\`, \`<\`, \`>\`, \`and\`, \`or\`, \`+\`, \`-\`, \`*\`, \`div\` (dividir) y \`mod\` (resto). La barra vertical \`|\` **une** dos conjuntos de nodos: \`//nombre | //nota\`.

## Ejes
Por defecto, cada paso de una ruta baja a los hijos. Los **ejes** permiten moverse en otras direcciones: \`parent::\` (el padre), \`ancestor::\` (todos los antepasados), \`following-sibling::\` y \`preceding-sibling::\` (los hermanos que van después o antes). Por ejemplo, \`//nota/parent::opositor\` sube de cada nota a su opositor.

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
  webFrontend,
  webSeguridad,
  webAccesibilidad,
];
