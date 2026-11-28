import { useState } from 'react';
import { createShell } from '../../engine/terminal/shell.js';
import Terminal from '../terminal/Terminal';
import { useObjectives } from '../../hooks/useObjectives';
import { PracticeLayout, PracticeText } from './comun';

export default function TerminalLesson({ lesson, track, next, prev }) {
  const objectives = useObjectives(lesson);
  const [shell, setShell] = useState(() => createShell(lesson.setup));
  return (
    <PracticeLayout>
      <PracticeText
        {...{ lesson, track, next, prev, objectives }}
        onRestart={() => setShell(createShell(lesson.setup))}
        restartLabel="Reiniciar la máquina"
      />
      <Terminal shell={shell} onCommand={objectives.evaluate} className="h-[60vh] lg:h-auto" />
    </PracticeLayout>
  );
}
