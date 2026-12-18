import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { BANK } from '../data/exams';
import { TEMAS } from '../data/temario';
import { TRACKS } from '../lessons';
import { useLecciones } from '../hooks/useLecciones';
import { topicLabel } from '../data/topics';
import { href } from '../hooks/useRoute';
import { crearIndice, buscar, resaltar } from '../engine/buscar.js';
import { sinFiguras } from '../utils/richtext.js';
import QuestionCard from '../components/quiz/QuestionCard';

// Buscador global (#/buscar?q=…): preguntas, fichas del temario y lecciones a
// la vez (engine/buscar.js). Va en su propia página, que se descarga al
// entrar, porque necesita todo el contenido. Los textos de las lecciones van
// por rutas aparte (useLecciones): hasta que llegan se busca en lo demás.
const trackTitle = Object.fromEntries(TRACKS.map((t) => [t.id, t.title]));

const FICHAS = TEMAS.map((t) => ({
  kind: 'ficha',
  id: t.id,
  title: t.short,
  fields: [
    [t.title, 2],
    [sinFiguras(t.body), 1],
  ],
  href: href(`temario/${t.id}`),
  meta: `Bloque ${t.roman} · Tema ${t.n}`,
}));

const docsLecciones = (lecciones) =>
  lecciones.map((l) => ({
    kind: 'leccion',
    id: l.id,
    title: l.title,
    fields: [
      [l.summary, 2],
      [sinFiguras(l.body), 1],
    ],
    href: href(`aprende/${l.trackId}/${l.id}`),
    meta: trackTitle[l.trackId],
  }));

const PREGUNTAS = BANK.map((q) => ({
  kind: 'pregunta',
  id: q.id,
  title: q.text,
  fields: [
    [q.options.join(' · '), 2],
    [q.explanation, 1],
  ],
  question: q,
  meta: [q.examTitle, q.partId.startsWith('supuesto') ? q.partTitle : null, topicLabel(q.topic)].filter(Boolean).join(' · '),
}));

// [tipo, título, cuántos se ven de entrada, singular y plural del recuento]
const GRUPOS = [
  ['ficha', 'Fichas del temario', 5, 'ficha', 'fichas'],
  ['leccion', 'Lecciones', 5, 'lección', 'lecciones'],
  ['pregunta', 'Preguntas', 15, 'pregunta', 'preguntas'],
];

const EJEMPLOS = ['subnetting', 'chmod', 'protección de datos', 'Kubernetes', 'esquema nacional de seguridad', 'JOIN'];

export default function BuscarPage({ params }) {
  const [consulta, setConsulta] = useState(() => params.get('q') ?? '');
  const diferida = useDeferredValue(consulta);
  const { lecciones, error } = useLecciones();
  const indice = useMemo(() => crearIndice([...FICHAS, ...docsLecciones(lecciones ?? []), ...PREGUNTAS]), [lecciones]);
  const resultados = useMemo(() => buscar(indice, diferida), [indice, diferida]);

  // La búsqueda queda en la URL (para volver con «atrás» o compartirla), sin
  // apilar una entrada del historial por cada letra.
  useEffect(() => {
    history.replaceState(null, '', href('buscar', { q: diferida.trim() }));
  }, [diferida]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-100">Buscar</h1>
      <label htmlFor="buscar" className="sr-only">
        Buscar en preguntas, fichas y lecciones
      </label>
      <input
        id="buscar"
        type="search"
        autoFocus
        value={consulta}
        onChange={(e) => setConsulta(e.target.value)}
        placeholder="Preguntas, fichas del temario y lecciones…"
        autoComplete="off"
        className="mt-4 w-full rounded-xl border border-gray-700 bg-gray-900 px-4 py-3 text-lg text-gray-100 placeholder:text-gray-500 focus:border-yellow-400 focus:outline-none"
      />

      {!diferida.trim() ? (
        <div className="mt-4 text-sm text-gray-400">
          <p>Sin tildes ni mayúsculas, y con varias palabras busca las que tienen todas. Prueba con:</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {EJEMPLOS.map((e) => (
              <button key={e} type="button" onClick={() => setConsulta(e)} className="rounded-full border border-gray-700 px-3 py-1 text-gray-300 hover:border-yellow-400">
                {e}
              </button>
            ))}
          </div>
        </div>
      ) : resultados.length === 0 ? (
        <p className="mt-6 text-gray-400">Nada con «{diferida.trim()}». Prueba con menos palabras o con otra forma de decirlo.</p>
      ) : (
        <>
          <p className="mt-3 text-sm text-gray-500" aria-live="polite">
            {GRUPOS.map(([kind, , , uno, varios]) => {
              const n = resultados.filter((r) => r.doc.kind === kind).length;
              return `${n} ${n === 1 ? uno : varios}`;
            }).join(' · ')}
            {!lecciones && (error ? ' · no se han podido descargar las lecciones' : ' · buscando también en las lecciones…')}
          </p>
          {GRUPOS.map(([kind, title, primeros]) => (
            <Grupo key={kind + diferida} title={title} items={resultados.filter((r) => r.doc.kind === kind)} primeros={primeros} consulta={diferida} />
          ))}
        </>
      )}
    </div>
  );
}

function Grupo({ title, items, primeros, consulta }) {
  const [cuantos, setCuantos] = useState(primeros);
  const [abierta, setAbierta] = useState(null);
  if (!items.length) return null;
  return (
    <section className="mt-6">
      <h2 className="mb-2 font-semibold text-gray-100">
        {title} <span className="text-sm font-normal text-gray-500">({items.length})</span>
      </h2>
      <ul className="space-y-2">
        {items.slice(0, cuantos).map(({ doc, title, snippet }) => (
          <li key={doc.id}>
            {doc.kind === 'pregunta' ? (
              <>
                <button
                  type="button"
                  onClick={() => setAbierta(abierta === doc.id ? null : doc.id)}
                  aria-expanded={abierta === doc.id}
                  className="block w-full rounded-xl border border-gray-800 bg-gray-900 p-3 text-left hover:border-yellow-400"
                >
                  <Resultado doc={doc} title={title} snippet={snippet} consulta={consulta} />
                  <span className="mt-1 block text-xs text-yellow-300">{abierta === doc.id ? 'Cerrar' : 'Responderla aquí →'}</span>
                </button>
                {abierta === doc.id && (
                  <div className="mt-2">
                    <QuestionCard question={doc.question} mode="practice" showContext />
                  </div>
                )}
              </>
            ) : (
              <a href={doc.href} className="block rounded-xl border border-gray-800 bg-gray-900 p-3 hover:border-yellow-400">
                <Resultado doc={doc} title={title} snippet={snippet} consulta={consulta} />
              </a>
            )}
          </li>
        ))}
      </ul>
      {items.length > cuantos && (
        <button type="button" onClick={() => setCuantos((n) => n + primeros * 2)} className="mt-2 text-sm text-yellow-400 hover:text-yellow-300">
          Ver más ({items.length - cuantos}) →
        </button>
      )}
    </section>
  );
}

function Resultado({ doc, title, snippet, consulta }) {
  return (
    <>
      <span className="block text-xs text-gray-500">{doc.meta}</span>
      <span className="mt-0.5 block font-medium text-gray-100">
        <Marcado text={title} consulta={consulta} />
      </span>
      {snippet && (
        <span className="mt-1 block text-sm text-gray-400">
          <Marcado text={snippet} consulta={consulta} />
        </span>
      )}
    </>
  );
}

function Marcado({ text, consulta }) {
  return resaltar(text, consulta).map((p, i) =>
    p.hit ? (
      <mark key={i} className="rounded bg-yellow-400/25 px-0.5 text-yellow-100">
        {p.text}
      </mark>
    ) : (
      <span key={i}>{p.text}</span>
    ),
  );
}
