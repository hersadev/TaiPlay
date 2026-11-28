import { useState } from 'react';
import { createSwitch } from '../../engine/ios/ios.js';
import Terminal from '../terminal/Terminal';
import { useObjectives } from '../../hooks/useObjectives';
import { PracticeLayout, PracticeText } from './comun';

export default function IosLesson({ lesson, track, next, prev }) {
  const objectives = useObjectives(lesson);
  const [sw, setSw] = useState(() => createSwitch(lesson.setup));
  return (
    <PracticeLayout>
      <PracticeText
        {...{ lesson, track, next, prev, objectives }}
        onRestart={() => setSw(createSwitch(lesson.setup))}
        restartLabel="Reiniciar el switch"
      />
      <Terminal shell={sw} onCommand={objectives.evaluate} className="h-[60vh] lg:h-auto" />
    </PracticeLayout>
  );
}
