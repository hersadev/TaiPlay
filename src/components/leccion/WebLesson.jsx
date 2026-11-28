import { useState } from 'react';
import WebLab from '../web/WebLab';
import { useObjectives } from '../../hooks/useObjectives';
import { PracticeLayout, PracticeText } from './comun';

// Prácticas de desarrollo web: HTML y CSS con vista previa, retos de
// selectores, XML con su DTD y consultas XPath (ver engine/web).
export default function WebLesson({ lesson, track, next, prev }) {
  const objectives = useObjectives(lesson);
  const [nonce, setNonce] = useState(0);
  return (
    <PracticeLayout>
      <PracticeText {...{ lesson, track, next, prev, objectives }} onRestart={() => setNonce((n) => n + 1)} restartLabel="Volver al código inicial" />
      <WebLab key={nonce} lesson={lesson} done={objectives.done} onState={objectives.evaluate} className="lg:h-auto" />
    </PracticeLayout>
  );
}
