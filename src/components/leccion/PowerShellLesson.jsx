import { useState } from 'react';
import { createPowerShell } from '../../engine/powershell/ps.js';
import Terminal from '../terminal/Terminal';
import { useObjectives } from '../../hooks/useObjectives';
import { PracticeLayout, PracticeText } from './comun';

export default function PowerShellLesson({ lesson, track, next, prev }) {
  const objectives = useObjectives(lesson);
  const [ps, setPs] = useState(() => createPowerShell(lesson.setup));
  return (
    <PracticeLayout>
      <PracticeText
        {...{ lesson, track, next, prev, objectives }}
        onRestart={() => setPs(createPowerShell(lesson.setup))}
        restartLabel="Reiniciar el equipo"
      />
      <Terminal shell={ps} onCommand={objectives.evaluate} className="h-[60vh] lg:h-auto" />
    </PracticeLayout>
  );
}
