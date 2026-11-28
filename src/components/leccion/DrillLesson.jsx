import { useState } from 'react';
import Drill from '../drill/Drill';
import { useObjectives } from '../../hooks/useObjectives';
import { PracticeLayout, PracticeText } from './comun';

// Ejercicios generados al azar: cada objetivo pide acertar `need`
// ejercicios de un tipo (`drill`, ver engine/drills).
export default function DrillLesson({ lesson, track, next, prev }) {
  const objectives = useObjectives(lesson);
  const [counts, setCounts] = useState({});
  const [nonce, setNonce] = useState(0);
  const tabs = lesson.objectives.map((o) => ({ kind: o.drill, need: o.need }));
  const onSolved = (kind) => {
    const nextCounts = { ...counts, [kind]: (counts[kind] ?? 0) + 1 };
    setCounts(nextCounts);
    objectives.evaluate(nextCounts);
  };
  return (
    <PracticeLayout>
      <PracticeText {...{ lesson, track, next, prev, objectives }} onRestart={() => setNonce((n) => n + 1)} restartLabel="Otro ejercicio" />
      <Drill tabs={tabs} counts={counts} onSolved={onSolved} nonce={nonce} className="lg:h-auto" />
    </PracticeLayout>
  );
}
