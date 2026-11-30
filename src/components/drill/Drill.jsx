import { useEffect, useState } from 'react';
import { DRILL_KINDS, makeExercise } from '../../engine/drills/index.js';
import ExerciseCard from './ExerciseCard';

// Ejercicios generados al azar. tabs: [{ kind, need }]; counts: aciertos
// por tipo; onSolved(kind) se llama con cada acierto. Los fallos no
// restan: se enseña la solución con la explicación y se pasa a otro.
export default function Drill({ tabs, counts, onSolved, nonce = 0, className = '' }) {
  const firstPending = tabs.find((t) => (counts[t.kind] ?? 0) < t.need)?.kind ?? tabs[0].kind;
  const [kind, setKind] = useState(firstPending);
  const [ex, setEx] = useState(() => makeExercise(firstPending));
  const [seq, setSeq] = useState(0);

  const fresh = (k = kind) => {
    setKind(k);
    setEx(makeExercise(k));
    setSeq((n) => n + 1);
  };

  // «Nuevo ejercicio» desde el cuadro de objetivos.
  useEffect(() => {
    if (nonce) fresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nonce]);

  // Al completar un tipo se salta solo al siguiente que falte.
  const next = () => {
    const pending = tabs.find((t) => t.kind !== kind && (counts[t.kind] ?? 0) < t.need);
    const doneHere = (counts[kind] ?? 0) >= (tabs.find((t) => t.kind === kind)?.need ?? 0);
    fresh(doneHere && pending ? pending.kind : kind);
  };

  return (
    <div className={`flex min-h-0 flex-col gap-4 overflow-y-auto rounded-lg border border-gray-700 bg-gray-900 p-4 ${className}`}>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Tipo de ejercicio">
        {tabs.map((t) => {
          const n = Math.min(counts[t.kind] ?? 0, t.need);
          const done = n >= t.need;
          const active = t.kind === kind;
          return (
            <button
              key={t.kind}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => fresh(t.kind)}
              className={`rounded-full border px-3 py-1 text-xs ${active ? 'border-yellow-400 text-yellow-300' : done ? 'border-green-700 text-green-300' : 'border-gray-600 text-gray-300 hover:border-gray-400'}`}
            >
              {done ? '✓ ' : ''}
              {DRILL_KINDS[t.kind].label} · {n}/{t.need}
            </button>
          );
        })}
      </div>

      <ExerciseCard key={seq} ex={ex} onResult={(r) => r.ok && onSolved(kind)} onNext={next} onSkip={() => fresh()} />
    </div>
  );
}
