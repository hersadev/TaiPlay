import { useMemo, useState } from 'react';
import { EXAMS, ALL_QUESTIONS } from '../data/exams';
import { useProgress } from '../store/progress';
import { useShallow } from 'zustand/react/shallow';
import { navigate } from '../hooks/useRoute';
import ExamRunner from '../components/exam/ExamRunner';
import { buildMixedExam, statsFromAttempts, statsFromAnswers, topicsDebiles, DIRIGIDAS } from '../engine/simulacro';
import { topicLabel } from '../data/topics';
import { EnCursoCard } from '../components/exam/EnCurso';
import { confirmReplace, resumeQuestions } from '../components/exam/retomar';

const MEZCLA = 'mezcla';
const DIRIGIDO = 'dirigido';
const AMBOS = ['ambos', 'Los dos, como en el examen: los lees y marcas cuál quieres que se corrija'];
const SUPUESTOS_MEZCLA = [
  AMBOS,
  ['supuesto1', 'Solo el Supuesto I (bloque III, desarrollo) de un año al azar'],
  ['supuesto2', 'Solo el Supuesto II (bloque IV, sistemas) de un año al azar'],
];

const PENALTIES = [
  [1 / 3, '−1/3 por error (cada 3 fallos restan un acierto)'],
  [1 / 4, '−1/4 por error'],
  [0, 'Sin penalización'],
];

// Simulacro del ejercicio único: la primera parte completa y los dos
// supuestos, con un solo cronómetro. Como en el examen real, se marca cuál de
// los dos se corrige (engine/eleccion.js); también se puede practicar con uno
// solo. Puede ser un
// examen pasado tal cual o uno mezclado (engine/simulacro.js), que se monta
// de nuevo cada vez que se empieza.
export default function SimulacroPage() {
  const { settings, updateSettings, attempts } = useProgress(
    useShallow((s) => ({ settings: s.settings, updateSettings: s.updateSettings, attempts: s.attempts })),
  );
  const [examId, setExamId] = useState(MEZCLA);
  const [supuesto, setSupuesto] = useState('ambos');
  const [running, setRunning] = useState(null);
  const [soloNuevas, setSoloNuevas] = useState(true);
  const answers = useProgress((s) => s.answers);
  const nuevasTeoria = ALL_QUESTIONS.filter((q) => q.partId === 'primera' && q.answer && !q.annulled && !answers[q.id]).length;
  const exam = EXAMS.find((e) => e.id === examId);
  const mezclado = examId === MEZCLA || examId === DIRIGIDO;
  // Temas flojos para el dirigido: el desglose por tema de los últimos
  // simulacros y supuestos (el de scoreExam) o, si aún no hay, las respuestas.
  const flojos = useMemo(() => {
    const { stats, n } = statsFromAttempts(attempts);
    const base = n ? { stats, origen: n === 1 ? 'tu último simulacro o supuesto' : `tus ${n} últimos simulacros y supuestos` } : null;
    const { stats: s, origen } = base ?? { stats: statsFromAnswers(ALL_QUESTIONS, answers), origen: 'tus respuestas a preguntas de examen' };
    return { temas: topicsDebiles(s, { penalty: settings.penalty }), origen };
  }, [attempts, answers, settings.penalty]);
  const enCurso = useProgress((s) => s.enCurso);
  const pendiente = enCurso?.kind === 'simulacro' ? enCurso : null;

  const resume = () => setRunning({ title: pendiente.title, questions: resumeQuestions(pendiente), resume: pendiente });

  const start = () => {
    if (!confirmReplace(enCurso)) return;
    if (mezclado) {
      const foco = examId === DIRIGIDO ? flojos.temas.map((t) => t.id) : [];
      const mixed = buildMixedExam(ALL_QUESTIONS, EXAMS, { supuesto, answers, soloNuevas, foco });
      setRunning({ title: `Simulacro · ${mixed.title}`, questions: mixed.questions });
      return;
    }
    const ambos = supuesto === 'ambos';
    const segunda = ambos ? 'los dos supuestos' : exam.parts.find((p) => p.id === supuesto).title;
    setRunning({
      title: `Simulacro · ${exam.title} (primera parte + ${segunda})`,
      questions: ALL_QUESTIONS.filter((q) => q.examId === examId && (q.partId === 'primera' || q.partId === supuesto || (ambos && q.partId !== 'primera'))),
    });
  };

  if (running) {
    return (
      <ExamRunner
        title={running.title}
        questions={running.questions}
        timeLimitMin={running.resume?.timeLimitMin ?? settings.simulacroMin}
        kind="simulacro"
        route={{ path: 'simulacro' }}
        resume={running.resume}
        onExit={() => {
          setRunning(null);
          navigate('simulacro');
        }}
      />
    );
  }

  const history = attempts.filter((a) => a.kind === 'simulacro').slice(0, 5);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-100">Simulacro de examen</h1>
      <p className="mt-1 text-gray-400">
        El ejercicio completo, en condiciones de examen: las 80 preguntas de la primera parte (más las de reserva) y los dos
        supuestos, contra el reloj. Como en el examen, lees los dos, eliges uno y lo marcas: solo se corrige ese.
      </p>

      <div className="mt-6">{pendiente && <EnCursoCard enCurso={pendiente} onResume={resume} />}</div>

      <div className="space-y-5 rounded-xl border border-gray-700 bg-gray-900 p-5">
        <Choice
          label="Examen"
          value={examId}
          onChange={setExamId}
          options={[
            [MEZCLA, 'Mezclado: preguntas al azar de todos los años'],
            [DIRIGIDO, 'Dirigido: más preguntas de tus temas flojos'],
            ...EXAMS.map((e) => [e.id, e.title]),
          ]}
        />
        {mezclado && (
          <>
            {examId === MEZCLA ? (
              <p className="-mt-2 text-xs text-gray-500">
                80 preguntas reales con el reparto por bloques de los exámenes (I: 21, II: 14, III: 23, IV: 22) y 5 de reserva. Cada vez
                sale un examen distinto.
              </p>
            ) : (
              <Flojos flojos={flojos} />
            )}
            <label className="flex items-start gap-2 text-sm text-gray-300">
              <input type="checkbox" checked={soloNuevas} onChange={(e) => setSoloNuevas(e.target.checked)} className="mt-1 accent-yellow-400" />
              <span>
                Priorizar preguntas que nunca has respondido
                <span className="block text-xs text-gray-500">
                  Para medir tu nivel real y no lo que recuerdas. Te quedan {nuevasTeoria} de teoría sin responder; cuando se acaben, se
                  completa con las demás.
                </span>
              </span>
            </label>
          </>
        )}
        <Choice
          label="Supuesto"
          value={supuesto}
          onChange={setSupuesto}
          options={
            exam
              ? [AMBOS, ...exam.parts.filter((p) => p.id !== 'primera').map((p) => [p.id, `Solo el ${p.title}: ${p.context[0].slice(0, 90)}…`])]
              : SUPUESTOS_MEZCLA
          }
        />
        <details className="text-sm">
          <summary className="cursor-pointer text-gray-300">Ajustes</summary>
          <div className="mt-3 space-y-4">
            <Choice
              label="Penalización por error"
              value={String(settings.penalty)}
              onChange={(v) => updateSettings({ penalty: Number(v) })}
              options={PENALTIES.map(([v, l]) => [String(v), l])}
            />
            <NumberField label="Duración del simulacro (min)" value={settings.simulacroMin} onChange={(v) => updateSettings({ simulacroMin: v })} />
            <NumberField label="Duración de un supuesto suelto (min)" value={settings.supuestoMin} onChange={(v) => updateSettings({ supuestoMin: v })} />
            <p className="text-xs text-gray-500">
              Por defecto, lo que fijan las bases de la convocatoria de 2026 para el ingreso libre: −1/3 por error y 120 minutos para
              el ejercicio completo. En promoción interna son −1/4 y 90 minutos. Ajústalo si tu convocatoria dice otra cosa.
            </p>
          </div>
        </details>
        <button
          type="button"
          onClick={start}
          disabled={examId === DIRIGIDO && !flojos.temas.length}
          className="rounded-lg bg-yellow-400 px-5 py-2 font-semibold text-gray-950 hover:bg-yellow-300 disabled:opacity-40"
        >
          Empezar simulacro ({settings.simulacroMin} min)
        </button>
      </div>

      {history.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-2 font-semibold text-gray-100">Tus últimos simulacros</h2>
          <ul className="divide-y divide-gray-800 rounded-xl border border-gray-800 text-sm">
            {history.map((a) => (
              <li key={a.at} className="flex flex-wrap justify-between gap-2 px-4 py-2 text-gray-300">
                <span className="min-w-0 truncate">{a.title.replace('Simulacro · ', '')}</span>
                <span className="text-gray-400">
                  {new Date(a.at).toLocaleDateString('es-ES')} · <span className="text-yellow-300">{a.net.toFixed(2)}</span> netos de {a.total}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

// Los temas a los que va dirigido el simulacro, con su rendimiento.
function Flojos({ flojos }) {
  if (!flojos.temas.length) {
    return (
      <p className="-mt-2 rounded-lg bg-gray-800 p-3 text-sm text-gray-300">
        Aún no hay datos para saber cuáles son tus temas flojos: haz un simulacro o un supuesto, o responde preguntas en el banco (al
        menos 5 de un tema).
      </p>
    );
  }
  return (
    <div className="-mt-2 rounded-lg bg-gray-800/60 p-3 text-sm">
      <p className="text-gray-300">
        {DIRIGIDAS} de las 80 preguntas salen de tus temas más flojos según {flojos.origen}; el resto, de cualquier tema.
      </p>
      <ul className="mt-2 space-y-1">
        {flojos.temas.map((t) => (
          <li key={t.id} className="flex justify-between gap-3">
            <span className="text-gray-200">{topicLabel(t.id)}</span>
            <span className="font-mono text-red-300">
              {Math.round(t.pct * 100)} % <span className="text-xs text-gray-500">de {t.total}</span>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Choice({ label, value, onChange, options }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-gray-100 focus:border-yellow-400 focus:outline-none"
      >
        {options.map(([v, l]) => (
          <option key={v} value={v}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}

function NumberField({ label, value, onChange }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-500">{label}</span>
      <input
        type="number"
        min={5}
        max={300}
        value={value}
        onChange={(e) => onChange(Math.max(5, Math.min(300, Number(e.target.value) || 5)))}
        className="w-32 rounded-lg border border-gray-700 bg-gray-950 px-3 py-2 text-gray-100 focus:border-yellow-400 focus:outline-none"
      />
    </label>
  );
}
