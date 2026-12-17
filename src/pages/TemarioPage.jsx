import { useCallback, useMemo, useState } from 'react';
import { BLOQUES, findTema, TEMAS } from '../data/temario';
import { NORMAS, boeUrl } from '../data/temario/normas.js';
import { NOVEDADES } from '../data/novedades.js';
import { ALL_QUESTIONS, PROPIAS } from '../data/exams';
import { findLesson } from '../lessons';
import { useProgress } from '../store/progress';
import { useShallow } from 'zustand/react/shallow';
import { href } from '../hooks/useRoute';
import RichText from '../components/ui/RichText';
import ConceptQuiz from '../components/quiz/ConceptQuiz';
import { NotFound } from './LearnPage';
import { bloqueTerminado, temaTerminado } from '../engine/esquema.js';
import { testFicha } from '../engine/testFicha.js';

const questionsOf = (temaId) => ALL_QUESTIONS.filter((q) => q.tema === temaId);

// Estado de un tema para el alumno: ficha superada (test) y dominio de sus
// preguntas reales (acertadas la última vez / total no anuladas).
function useTemaStats() {
  const { lessons, answers } = useProgress(useShallow((s) => ({ lessons: s.lessons, answers: s.answers })));
  return useMemo(() => {
    const stats = {};
    for (const t of TEMAS) {
      const qs = questionsOf(t.id).filter((q) => !q.annulled);
      stats[t.id] = {
        done: Boolean(lessons[t.id]?.done),
        total: qs.length,
        ok: qs.filter((q) => answers[q.id]?.last === 'ok').length,
        seen: qs.filter((q) => answers[q.id]).length,
      };
    }
    return stats;
  }, [lessons, answers]);
}

export function TemarioPage() {
  const stats = useTemaStats();
  const done = Object.values(stats).filter((s) => s.done).length;
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-100">Temario</h1>
      <p className="mt-1 max-w-3xl text-gray-400">
        Los 34 temas del programa oficial, con una ficha de repaso de lo esencial, un test corto y las preguntas reales que han
        caído de cada uno. Al aprobar el test de un tema puedes descargar su esquema en PDF, y al terminar todos los de un bloque,
        el del bloque entero.
      </p>
      <p className="mt-2 text-sm text-gray-500">
        {done}/{TEMAS.length} fichas superadas ·{' '}
        <a href={href('novedades')} className="text-yellow-400 hover:text-yellow-300">
          Novedades normativas que pueden caer →
        </a>
      </p>
      <p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-400">
        <span className="flex items-center gap-1.5">
          <span className="grid h-4 w-4 place-items-center rounded-full bg-green-600 text-[10px] text-white">✓</span>
          Has aprobado el test de la ficha
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-1.5 w-6 rounded bg-green-500" />
          Preguntas de examen del tema que aciertas
        </span>
      </p>

      <div className="mt-6 space-y-8">
        {BLOQUES.map((b) => (
          <section key={b.n}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-semibold text-yellow-400">
                Bloque {b.roman} · <span className="text-gray-100">{b.title}</span>
              </h2>
              <EsquemaBloque bloque={b} stats={stats} />
            </div>
            <ol className="grid gap-2 md:grid-cols-2">
              {TEMAS.filter((t) => t.bloque === b.n).map((t) => {
                const s = stats[t.id];
                const weight = questionsOf(t.id).length;
                return (
                  <li key={t.id}>
                    <a
                      href={href(`temario/${t.id}`)}
                      className="flex h-full items-start gap-3 rounded-xl border border-gray-700 bg-gray-900 p-3 hover:border-yellow-400"
                    >
                      <span
                        title={s.done ? 'Ficha superada: has aprobado su test de repaso' : `Tema ${t.n}`}
                        className={`grid h-9 w-9 shrink-0 place-items-center rounded-full font-mono text-sm ${
                          s.done ? 'bg-green-600 text-white' : 'bg-gray-800 text-gray-300'
                        }`}
                      >
                        {s.done ? '✓' : t.n}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-gray-100">{t.short}</p>
                        <p className="line-clamp-1 text-xs text-gray-500">{t.title}</p>
                        <div className="mt-2 flex items-center gap-2 text-xs text-gray-400">
                          <span className="h-1.5 w-16 rounded bg-gray-800" title={`Aciertas ${s.ok} de ${s.total} preguntas de examen de este tema`}>
                            <span
                              className="block h-1.5 rounded bg-green-500"
                              style={{ width: `${s.total ? (s.ok / s.total) * 100 : 0}%` }}
                            />
                          </span>
                          <span title="Preguntas de este tema en los exámenes oficiales">{weight} preguntas de examen</span>
                          {s.seen > 0 ? (
                            <span className="ml-auto text-green-300">
                              {s.ok}/{s.total} dominadas
                            </span>
                          ) : (
                            <span className="ml-auto text-gray-500">sin practicar</span>
                          )}
                        </div>
                      </div>
                    </a>
                  </li>
                );
              })}
            </ol>
          </section>
        ))}
      </div>
    </div>
  );
}

export function TemaPage({ temaId }) {
  const tema = findTema(temaId);
  const saved = useProgress((s) => s.lessons[temaId]);
  const completeLesson = useProgress((s) => s.completeLesson);
  const stats = useTemaStats()[temaId];
  const onComplete = useCallback(() => completeLesson(temaId), [completeLesson, temaId]);
  if (!tema) return <NotFound />;

  const i = TEMAS.findIndex((t) => t.id === tema.id);
  const prev = TEMAS[i - 1];
  const next = TEMAS[i + 1];
  const lessons = tema.lessons.map(findLesson).filter(Boolean);
  const nQ = questionsOf(tema.id).length;
  const nPropias = PROPIAS.filter((q) => q.tema === tema.id).length;

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-6">
      <div>
        <a href={href('temario')} className="text-sm text-gray-400 hover:text-gray-200">
          ← Temario · Bloque {tema.roman}
        </a>
        <p className="mt-2 font-mono text-sm text-yellow-400">Tema {tema.n}</p>
        <h1 className="text-2xl font-bold text-gray-100">{tema.short}</h1>
        <p className="mt-2 text-sm italic text-gray-400">{tema.title}</p>
      </div>
      <NovedadesTema temaId={tema.id} />

      <div className="flex flex-wrap gap-2 text-sm">
        <a
          href={href('preguntas', { programa: tema.id, orden: 'examen', origen: 'oficiales' })}
          className="rounded-lg bg-yellow-400 px-3 py-1.5 font-semibold text-gray-950 hover:bg-yellow-300"
        >
          Practicar sus {nQ} preguntas de examen →
        </a>
        {nPropias > 0 && (
          <a
            href={href('preguntas', { programa: tema.id, origen: 'propias' })}
            className="rounded-lg border border-purple-700 px-3 py-1.5 text-purple-200 hover:border-purple-500"
            title="Redactadas por TaiPlay a partir de la norma o el estándar citado, sobre lo que aún no ha caído de este tema"
          >
            {nPropias} preguntas extra (no oficiales) →
          </a>
        )}
        {stats.seen > 0 && (
          <span className="rounded-lg bg-gray-800 px-3 py-1.5 text-gray-300">
            Dominas {stats.ok} de {stats.total}
          </span>
        )}
      </div>

      <RichText text={tema.body} />

      <Normas temaId={tema.id} />

      {lessons.length > 0 && (
        <section className="rounded-xl border border-gray-700 bg-gray-900 p-4">
          <h2 className="mb-2 font-semibold text-gray-100">Practícalo en TaiPlay</h2>
          <ul className="space-y-1 text-sm">
            {lessons.map((l) => (
              <li key={l.id}>
                <a href={href(`aprende/${l.trackId}/${l.id}`)} className="text-yellow-400 hover:text-yellow-300">
                  → {l.title}
                </a>
                <span className="text-gray-500"> · {{ terminal: 'práctica con terminal', sql: 'práctica con SQL', powershell: 'práctica con PowerShell', ios: 'práctica con el switch', web: 'práctica web', code: 'código y retos', drill: 'ejercicios al azar', match: 'emparejar', flashcards: 'tarjetas', test: 'test' }[l.type] ?? 'lectura + test'}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ConceptQuiz key={tema.id} quiz={testFicha(tema, ALL_QUESTIONS)} origen={`ficha:${tema.id}`} done={Boolean(saved?.done)} onComplete={onComplete} />

      <EsquemaTema tema={tema} />

      <p className="text-xs text-gray-500">
        Ficha de repaso: resume lo esencial y lo que más se pregunta, pero no sustituye al estudio completo del tema ni a la lectura de
        la norma.
      </p>

      <div className="flex flex-wrap gap-2">
        {prev && (
          <a href={href(`temario/${prev.id}`)} className="rounded-lg border border-gray-600 px-3 py-2 text-sm text-gray-300 hover:border-gray-400">
            ← {prev.short}
          </a>
        )}
        {next && (
          <a href={href(`temario/${next.id}`)} className="ml-auto rounded-lg border border-gray-600 px-3 py-2 text-sm text-gray-300 hover:border-gray-400">
            {next.short} →
          </a>
        )}
      </div>
    </div>
  );
}

// Descarga el PDF del esquema (de un tema o de un bloque). El generador se
// carga aparte, solo al pulsar.
function BotonPdf({ tema, bloque, children, className }) {
  const [estado, setEstado] = useState('listo');
  const descargar = async () => {
    setEstado('generando');
    try {
      const m = await import('../engine/esquemaPdf.js');
      const bytes = tema ? m.pdfTema(tema, ALL_QUESTIONS) : m.pdfBloque(bloque, ALL_QUESTIONS);
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = tema ? m.nombreTema(tema) : m.nombreBloque(bloque);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      setEstado('listo');
    } catch {
      setEstado('error');
    }
  };
  return (
    <button type="button" onClick={descargar} disabled={estado === 'generando'} className={className}>
      {estado === 'generando' ? 'Preparando el PDF…' : estado === 'error' ? 'No se pudo crear el PDF: reintentar' : children}
    </button>
  );
}

// En el índice: el esquema del bloque, o cuánto falta para tenerlo.
function EsquemaBloque({ bloque, stats }) {
  const temas = TEMAS.filter((t) => t.bloque === bloque.n);
  const hechos = temas.filter((t) => stats[t.id].done).length;
  if (hechos === temas.length)
    return (
      <BotonPdf
        bloque={bloque.n}
        className="rounded-lg border border-yellow-600 px-3 py-1 text-sm text-yellow-300 hover:border-yellow-400 hover:text-yellow-200 disabled:opacity-60"
      >
        Esquema del bloque (PDF) ↓
      </BotonPdf>
    );
  return (
    <span className="text-xs text-gray-500" title="Aprueba el test de todos los temas del bloque para descargar su esquema en PDF">
      🔒 Esquema del bloque: {hechos}/{temas.length} temas
    </span>
  );
}

// Bajo el test de la ficha: el esquema del tema al aprobarlo y, si con él se
// cierra el bloque, también el del bloque.
function EsquemaTema({ tema }) {
  const lessons = useProgress((s) => s.lessons);
  const temas = TEMAS.filter((t) => t.bloque === tema.bloque);
  const hechos = temas.filter((t) => temaTerminado(lessons, t.id)).length;
  const bloque = bloqueTerminado(lessons, temas);

  if (!temaTerminado(lessons, tema.id))
    return (
      <section className="flex items-start gap-3 rounded-xl border border-dashed border-gray-700 p-4">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gray-800" aria-hidden="true">
          🔒
        </span>
        <div className="text-sm">
          <h2 className="font-semibold text-gray-300">Esquema del tema en PDF</h2>
          <p className="mt-1 text-gray-400">
            Aprueba el test de arriba y podrás descargar un esquema de este tema para repasarlo en papel o sin conexión.
          </p>
        </div>
      </section>
    );

  return (
    <section className="rounded-xl border border-green-700 bg-gray-900 p-4">
      <h2 className="font-semibold text-gray-100">Tu esquema del tema</h2>
      <p className="mt-1 text-sm text-gray-400">
        Lo esencial de la ficha en viñetas, con las preguntas clave del test, listo para imprimir o repasar sin pantalla.
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <BotonPdf
          tema={tema.id}
          className="rounded-lg bg-yellow-400 px-3 py-1.5 text-sm font-semibold text-gray-950 hover:bg-yellow-300 disabled:opacity-60"
        >
          Descargar esquema del tema (PDF) ↓
        </BotonPdf>
        {bloque ? (
          <BotonPdf
            bloque={tema.bloque}
            className="rounded-lg border border-yellow-600 px-3 py-1.5 text-sm text-yellow-300 hover:border-yellow-400 hover:text-yellow-200 disabled:opacity-60"
          >
            Esquema del Bloque {tema.roman} completo (PDF) ↓
          </BotonPdf>
        ) : (
          <span className="text-xs text-gray-500">
            Bloque {tema.roman}: {hechos}/{temas.length} temas. Termínalos todos para descargar el esquema del bloque.
          </span>
        )}
      </div>
    </section>
  );
}

// Bloque I: las normas que hay que leer en el BOE además de la ficha.
function Normas({ temaId }) {
  const normas = NORMAS[temaId];
  if (!normas) return null;
  return (
    <section className="rounded-xl border border-yellow-700/60 bg-gray-900 p-4">
      <h2 className="font-semibold text-gray-100">Completa la ficha con la norma</h2>
      <p className="mt-1 text-sm text-gray-300">
        En este bloque las preguntas copian casi al pie de la letra un artículo concreto («Según el artículo 64 de la Constitución…»).
        La ficha te da el mapa y lo que más cae; para llegar al examen, lee en el BOE los artículos que cita. No hace falta la ley
        entera: basta con la parte que se indica o con los artículos que nombra la ficha.
      </p>
      <ul className="mt-3 space-y-2 text-sm">
        {normas.map((n) => (
          <li key={n.id}>
            <a href={boeUrl(n.id)} target="_blank" rel="noreferrer" className="text-yellow-400 hover:text-yellow-300">
              {n.nombre} ↗
            </a>
            {n.leer && <span className="block text-gray-400">Lee: {n.leer}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

// Las novedades normativas que afectan al tema (data/novedades.js).
function NovedadesTema({ temaId }) {
  const lista = NOVEDADES.filter((n) => n.temas.includes(temaId));
  if (!lista.length) return null;
  return (
    <aside className="rounded-xl border border-yellow-700/60 bg-yellow-900/20 p-4 text-sm">
      <p className="font-semibold text-yellow-200">Novedades de este tema</p>
      <ul className="mt-1 list-disc space-y-0.5 pl-5 text-gray-200">
        {lista.map((n) => (
          <li key={n.titulo}>{n.titulo}</li>
        ))}
      </ul>
      <a href={href('novedades')} className="mt-2 inline-block text-yellow-400 hover:text-yellow-300">
        Qué cambia y qué te pueden preguntar →
      </a>
    </aside>
  );
}
