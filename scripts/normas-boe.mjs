// Vigila en el BOE las normas que citan las fichas y la página de novedades:
// pregunta a la API de legislación consolidada la fecha de la última
// actualización de cada una y la compara con la de la última revisión
// (scripts/normas-boe.json). Lo lanza cada semana la Action
// .github/workflows/normas.yml, que abre un aviso (issue) si alguna ha
// cambiado. La API solo dice que el texto consolidado ha cambiado, no qué:
// eso hay que leerlo en el BOE y llevarlo a la ficha y a data/novedades.js.
//
// Uso:
//   node scripts/normas-boe.mjs                    informe por pantalla
//   node scripts/normas-boe.mjs --informe f.md     y en f.md si hay cambios
//   node scripts/normas-boe.mjs --actualizar       da por revisado lo de hoy
//
// Los reglamentos europeos (DOUE-L-…) no tienen texto consolidado en esta
// API: no se vigilan y el informe lo recuerda.
// Sale con código 1 solo si no se ha podido consultar ninguna norma.

import { readFileSync, writeFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { NORMAS } from '../src/data/temario/normas.js';
import { NOVEDADES } from '../src/data/novedades.js';

const API = 'https://www.boe.es/datosabiertos/api/legislacion-consolidada/id';
const FICHERO = new URL('./normas-boe.json', import.meta.url);
const { values: opciones } = parseArgs({ options: { informe: { type: 'string' }, actualizar: { type: 'boolean' } } });

// id → nombre y dónde se cita.
function normas() {
  const todas = new Map();
  const apuntar = (id, nombre, donde) => {
    const n = todas.get(id) ?? { id, nombre, donde: new Set() };
    n.donde.add(donde);
    todas.set(id, n);
  };
  for (const [tema, lista] of Object.entries(NORMAS)) for (const { id, nombre } of lista) apuntar(id, nombre, tema);
  for (const n of NOVEDADES) {
    const id = n.url.match(/act\.php\?id=(BOE-A-\d{4}-\d+)/)?.[1];
    if (id) apuntar(id, n.norma, `novedades: ${n.titulo}`);
  }
  return [...todas.values()];
}

const fecha = (f) => (f ? `${f.slice(6, 8)}/${f.slice(4, 6)}/${f.slice(0, 4)}` : '—');

async function consultar(id) {
  for (let intento = 1; ; intento++) {
    try {
      const r = await fetch(`${API}/${id}/metadatos`, { headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const d = (await r.json()).data?.[0];
      if (!d?.fecha_actualizacion) throw new Error('respuesta sin fecha_actualizacion');
      return { actualizada: d.fecha_actualizacion, titulo: d.titulo, vigente: d.estatus_derogacion !== 'S' && d.vigencia_agotada !== 'S' };
    } catch (e) {
      if (intento === 3) throw e;
      await new Promise((r) => setTimeout(r, 2000 * intento));
    }
  }
}

const revisadas = JSON.parse(readFileSync(FICHERO, 'utf8'));
const lista = normas();
const europeas = lista.filter((n) => !n.id.startsWith('BOE-A-'));
const cambios = [];
const nuevas = [];
const fallos = [];
const hoy = {};

for (const n of lista.filter((x) => x.id.startsWith('BOE-A-'))) {
  try {
    const r = await consultar(n.id);
    hoy[n.id] = { nombre: n.nombre, actualizada: r.actualizada, vigente: r.vigente };
    const antes = revisadas[n.id];
    if (!antes) nuevas.push(n);
    // Una derogación se avisa una vez: al guardar la revisión queda apuntada.
    else if (!r.vigente && antes.vigente !== false) cambios.push({ ...n, ...r, antes: antes.actualizada, derogada: true });
    else if (r.actualizada > antes.actualizada) cambios.push({ ...n, ...r, antes: antes.actualizada });
  } catch (e) {
    fallos.push({ ...n, error: e.message });
    if (revisadas[n.id]) hoy[n.id] = revisadas[n.id];
  }
  await new Promise((r) => setTimeout(r, 300));
}

if (fallos.length === lista.length - europeas.length) {
  console.error('No se ha podido consultar ninguna norma en la API del BOE:', fallos[0]?.error);
  process.exit(1);
}

if (opciones.actualizar) {
  const ordenado = Object.fromEntries(Object.entries(hoy).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(FICHERO, `${JSON.stringify(ordenado, null, 2)}\n`);
  console.log(`Revisión guardada: ${Object.keys(ordenado).length} normas en scripts/normas-boe.json.`);
  if (fallos.length) console.log(`Sin consultar (se conserva la fecha anterior): ${fallos.map((f) => f.id).join(', ')}`);
  process.exit(0);
}

const enlace = (id) => `[${id}](https://www.boe.es/buscar/act.php?id=${id})`;
const donde = (n) => [...n.donde].join('; ');
const partes = [];
if (cambios.length) {
  partes.push(
    '## Normas con el texto consolidado actualizado\n',
    'Hay que leer en el BOE qué ha cambiado y, si afecta al programa, actualizar la ficha y `src/data/novedades.js`.\n',
    ...cambios.map((c) =>
      c.derogada
        ? `- [ ] **${c.nombre}** (${enlace(c.id)}): **figura como derogada**. Citada en: ${donde(c)}.`
        : `- [ ] **${c.nombre}** (${enlace(c.id)}): actualizada el ${fecha(c.actualizada)} (revisada por última vez con la del ${fecha(c.antes)}). Citada en: ${donde(c)}.`,
    ),
  );
}
if (nuevas.length) {
  partes.push('\n## Normas sin revisión guardada\n', ...nuevas.map((n) => `- ${n.nombre} (${enlace(n.id)}), citada en: ${donde(n)}.`));
}
if (fallos.length) {
  partes.push('\n## No se han podido consultar\n', ...fallos.map((f) => `- ${f.nombre} (${enlace(f.id)}): ${f.error}.`));
}

if (!partes.length) {
  console.log(`Sin cambios en las ${lista.length - europeas.length} normas del BOE que se vigilan.`);
} else {
  partes.push(
    '\n## Al terminar\n',
    'Cuando estén revisadas: `node scripts/normas-boe.mjs --actualizar`, cambiar `REVISADO` en `src/data/novedades.js`, hacer commit y cerrar este aviso.',
    `\n_No se vigilan (sin texto consolidado en la API del BOE): ${europeas.map((n) => n.nombre).join('; ')}._`,
  );
  const informe = partes.join('\n');
  console.log(informe);
  if (opciones.informe) writeFileSync(opciones.informe, `${informe}\n`);
}
