import { useState } from 'react';
import { href, navigate } from '../hooks/useRoute';
import { DRILL_KINDS, makeExercise } from '../engine/drills/index.js';
import { TEMAS_CALCULO, parseTemas, registrar, siguienteKind, temaDeKind } from '../engine/drills/calculos.js';
import ExerciseCard from '../components/drill/ExerciseCard';

// Cálculos: repaso suelto de los ejercicios generados (cambios de base,
// bits, unidades, RAID, subredes…). Sin ?temas se eligen los temas; con
// ?temas=bases,raid (o «todo») se practica con ellos mezclados.
export default function CalculosPage({ params }) {
  const raw = params?.get('temas');
  return raw ? <Practica key={raw} raw={raw} /> : <Selector />;
}

function Selector() {
  const [marcados, setMarcados] = useState(() => new Set());
  const toggle = (id) =>
    setMarcados((m) => {
      const n = new Set(m);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const elegidos = TEMAS_CALCULO.filter((t) => marcados.has(t.id));

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-100">Cálculos</h1>
      <p className="mt-1 max-w-3xl text-gray-400">
        Las cuentas que caen en el examen, para hacerlas hasta que salgan solas. Cada ejercicio es nuevo y, si fallas, ves el cálculo paso
        a paso. Lo que falles <strong className="text-gray-200">vuelve a salir más a menudo</strong> hasta que lo aciertes.
      </p>

      <p className="mt-6 text-sm text-gray-400">Marca uno o varios temas, o mézclalos todos.</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {TEMAS_CALCULO.map((t) => {
          const on = marcados.has(t.id);
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={on}
              onClick={() => toggle(t.id)}
              className={`relative rounded-xl border p-4 text-left ${on ? 'border-yellow-400 bg-yellow-900/20' : 'border-gray-700 bg-gray-900 hover:border-gray-500'}`}
            >
              <span
                aria-hidden="true"
                className={`absolute right-3 top-3 grid h-5 w-5 place-items-center rounded border text-xs ${on ? 'border-yellow-400 bg-yellow-400 text-gray-950' : 'border-gray-600 text-transparent'}`}
              >
                ✓
              </span>
              <span className="flex items-center gap-3 pr-6">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-gray-800 font-mono text-sm text-yellow-400">{t.icon}</span>
                <span className="font-semibold text-gray-100">{t.title}</span>
              </span>
              <span className="mt-2 block text-sm text-gray-400">{t.text}</span>
            </button>
          );
        })}
      </div>

      <div className="sticky bottom-0 -mx-4 mt-6 flex flex-wrap items-center gap-2 border-t border-gray-800 bg-gray-950/95 px-4 py-3 backdrop-blur sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:px-0">
        <button
          type="button"
          disabled={!elegidos.length}
          onClick={() => navigate('calculos', { temas: elegidos.map((t) => t.id).join(',') })}
          className="rounded-lg bg-yellow-400 px-4 py-2 text-sm font-semibold text-gray-950 hover:bg-yellow-300 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {elegidos.length > 1 ? `Practicar ${elegidos.length} temas mezclados →` : elegidos.length ? `Practicar ${elegidos[0].title} →` : 'Marca algún tema'}
        </button>
        <a href={href('calculos', { temas: 'todo' })} className="rounded-lg border border-gray-600 px-4 py-2 text-sm text-gray-200 hover:border-yellow-400">
          🔀 Todo mezclado
        </a>
      </div>
    </div>
  );
}

const VACIO = { ok: 0, total: 0, racha: 0, mejor: 0, porTema: {} };

function Practica({ raw }) {
  const temas = parseTemas(raw);
  const [estado, setEstado] = useState(() => {
    const kind = siguienteKind(temas);
    return { kind, ex: makeExercise(kind), seq: 0, repaso: false };
  });
  const [pendiente, setPendiente] = useState({});
  const [stats, setStats] = useState(VACIO);

  const { kind, ex, seq, repaso } = estado;
  const tema = temaDeKind(kind);
  const mezcla = temas.length > 1;
  // Con un solo tipo de ejercicio no hay nada que repartir.
  const adapta = temas.flatMap((t) => t.kinds).length > 1;
  const titulo = temas.length === TEMAS_CALCULO.length ? 'Todo mezclado' : mezcla ? 'Mezclado' : temas[0].title;

  // repaso: si sale porque se falló antes (se fija al crearlo, no al fallarlo).
  const nuevo = (k) => setEstado((e) => ({ kind: k, ex: makeExercise(k), seq: e.seq + 1, repaso: (pendiente[k] ?? 0) > 0 }));

  const onResult = ({ ok }) => {
    setPendiente((p) => registrar(p, kind, ok));
    setStats((s) => {
      const racha = ok ? s.racha + 1 : 0;
      const prev = s.porTema[tema.id] ?? { ok: 0, total: 0 };
      return {
        ok: s.ok + (ok ? 1 : 0),
        total: s.total + 1,
        racha,
        mejor: Math.max(s.mejor, racha),
        porTema: { ...s.porTema, [tema.id]: { ok: prev.ok + (ok ? 1 : 0), total: prev.total + 1 } },
      };
    });
  };

  const repasando = Object.entries(pendiente)
    .filter(([k, v]) => v > 0 && temas.some((t) => t.kinds.includes(k)))
    .sort((a, b) => b[1] - a[1])
    .map(([k]) => k);
  const pct = stats.total ? Math.round((stats.ok / stats.total) * 100) : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <a href={href('calculos')} className="text-sm text-gray-400 hover:text-gray-200">
        ← Cambiar temas
      </a>
      <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="text-2xl font-bold text-gray-100">{titulo}</h1>
        {mezcla && temas.length < TEMAS_CALCULO.length && <p className="text-sm text-gray-400">{temas.map((t) => t.title).join(' · ')}</p>}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <section className="self-start rounded-lg border border-gray-700 bg-gray-900 p-4" aria-label="Ejercicio">
          <p className="mb-3 flex flex-wrap gap-2 text-xs">
            {mezcla && <span className="rounded-full border border-gray-600 px-3 py-1 text-gray-300">{tema.title}</span>}
            {tema.kinds.length > 1 && <span className="rounded-full border border-yellow-400/60 px-3 py-1 text-yellow-300">{DRILL_KINDS[kind].label}</span>}
            {adapta && repaso && <span className="rounded-full border border-red-400/60 px-3 py-1 text-red-300">↻ de repaso</span>}
          </p>
          <ExerciseCard key={seq} ex={ex} onResult={onResult} onNext={() => nuevo(siguienteKind(temas, pendiente, kind))} onSkip={() => nuevo(kind)} />
        </section>

        <aside className="space-y-3">
          <div className="grid grid-cols-3 gap-2 lg:grid-cols-1">
            <Dato valor={stats.total ? `${stats.ok}/${stats.total}` : '—'} etiqueta={pct === null ? 'aciertos' : `aciertos · ${pct} %`} />
            <Dato valor={stats.racha} etiqueta="racha actual" resalta={stats.racha >= 5} />
            <Dato valor={stats.mejor} etiqueta="mejor racha" />
          </div>

          {mezcla && stats.total > 0 && (
            <div className="rounded-lg border border-gray-800 bg-gray-900 p-3">
              <p className="mb-2 text-xs uppercase tracking-wide text-gray-500">Por tema</p>
              <ul className="space-y-2 text-sm">
                {temas
                  .filter((t) => stats.porTema[t.id])
                  .map((t) => {
                    const { ok, total } = stats.porTema[t.id];
                    return (
                      <li key={t.id}>
                        <div className="flex justify-between gap-2 text-gray-300">
                          <span>{t.title}</span>
                          <span className="font-mono text-gray-400">
                            {ok}/{total}
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 rounded bg-gray-800">
                          <div className={`h-1.5 rounded ${ok / total >= 0.7 ? 'bg-green-500' : 'bg-red-400'}`} style={{ width: `${(ok / total) * 100}%` }} />
                        </div>
                      </li>
                    );
                  })}
              </ul>
            </div>
          )}

          {adapta && repasando.length > 0 && (
            <div className="rounded-lg border border-gray-800 bg-gray-900 p-3 text-sm">
              <p className="mb-2 text-xs uppercase tracking-wide text-gray-500">Saldrá más a menudo</p>
              <div className="flex flex-wrap gap-1.5">
                {repasando.map((k) => (
                  <span key={k} className="rounded-full border border-red-400/60 px-2.5 py-0.5 text-xs text-red-300">
                    {temaDeKind(k).kinds.length > 1 ? DRILL_KINDS[k].label : temaDeKind(k).title}
                  </span>
                ))}
              </div>
              <p className="mt-2 text-xs text-gray-500">Cada fallo lo trae más veces; cada acierto lo devuelve poco a poco a lo normal.</p>
            </div>
          )}

          {stats.total > 0 && (
            <button
              type="button"
              onClick={() => {
                setStats(VACIO);
                setPendiente({});
              }}
              className="text-xs text-gray-500 hover:text-gray-300"
            >
              Poner el marcador a cero
            </button>
          )}
        </aside>
      </div>
    </div>
  );
}

function Dato({ valor, etiqueta, resalta = false }) {
  return (
    <div className="rounded-lg border border-gray-800 bg-gray-900 p-3">
      <p className={`font-mono text-xl font-semibold ${resalta ? 'text-yellow-300' : 'text-gray-100'}`}>
        {resalta ? '🔥 ' : ''}
        {valor}
      </p>
      <p className="text-xs text-gray-400">{etiqueta}</p>
    </div>
  );
}
