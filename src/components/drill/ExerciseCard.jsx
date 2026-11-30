import { useEffect, useMemo, useRef, useState } from 'react';
import { checkExercise } from '../../engine/drills/index.js';
import RichText from '../ui/RichText';

// Teclado del móvil según el tipo de respuesta: solo cifras, cifras con
// punto (IP, máscaras) o el normal (hexadecimal, IPv6, crontab…).
const INPUT_MODE = { int: 'numeric', bin: 'numeric', oct: 'numeric', ip: 'decimal', prefix: 'decimal', mask: 'decimal' };

// Un ejercicio generado (engine/drills): enunciado, campos u opciones,
// corrección y explicación. onResult(r) se llama al corregir; onNext pide
// otro tras corregir y onSkip otro sin contestar. Quien lo usa le da una
// key nueva con cada ejercicio para que empiece en blanco.
export default function ExerciseCard({ ex, onResult, onNext, onSkip }) {
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const firstInput = useRef(null);
  const nextBtn = useRef(null);

  useEffect(() => {
    if (result) nextBtn.current?.focus({ preventScroll: true });
    else if (window.matchMedia?.('(min-width: 1024px)').matches) firstInput.current?.focus({ preventScroll: true });
  }, [result]);

  const submit = (override) => {
    if (result) return;
    const a = override ?? answers;
    const r = checkExercise(ex, a);
    setAnswers(a);
    setResult(r);
    onResult?.(r);
  };

  const choiceField = ex.choices ? ex.fields[0] : null;
  // El ejemplo de un campo no puede ser justo la respuesta (umask 022 → 644).
  const placeholders = useMemo(
    () => Object.fromEntries(ex.fields.map((f) => [f.key, f.placeholder && checkExercise({ fields: [f] }, { [f.key]: f.placeholder }).ok ? '' : f.placeholder])),
    [ex],
  );

  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        if (result) onNext();
        else submit();
      }}
    >
      <div className="text-lg text-gray-100">
        <RichText text={ex.prompt} siglas={false} />
      </div>

      {choiceField ? (
        <div className="flex flex-wrap gap-2">
          {ex.choices.map((c) => {
            const picked = answers[choiceField.key] === c;
            const tone = !result
              ? 'border-gray-600 hover:border-gray-400'
              : c === choiceField.answer
                ? 'border-green-500 bg-green-900/40'
                : picked
                  ? 'border-red-400 bg-red-800/30'
                  : 'border-gray-700 opacity-60';
            return (
              <button
                key={c}
                type="button"
                disabled={Boolean(result)}
                onClick={() => submit({ [choiceField.key]: c })}
                className={`min-w-24 rounded-lg border px-4 py-2 text-gray-100 ${tone}`}
              >
                {c}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {ex.fields.map((f, i) => {
            const state = result ? (result.fields[f.key] ? 'ok' : 'bad') : null;
            return (
              <label key={f.key} className="block text-sm">
                <span className="mb-1 block text-gray-300">{f.label}</span>
                <input
                  ref={i === 0 ? firstInput : undefined}
                  value={answers[f.key] ?? ''}
                  onChange={(e) => setAnswers((a) => ({ ...a, [f.key]: e.target.value }))}
                  readOnly={Boolean(result)}
                  placeholder={placeholders[f.key]}
                  inputMode={INPUT_MODE[f.type] ?? 'text'}
                  spellCheck={false}
                  autoCapitalize="off"
                  autoComplete="off"
                  className={`w-full rounded-lg border bg-gray-950 px-3 py-2 font-mono text-base text-gray-100 outline-none placeholder:text-gray-600 focus:border-yellow-400 ${state === 'ok' ? 'border-green-500' : state === 'bad' ? 'border-red-400' : 'border-gray-600'}`}
                />
                {state === 'bad' && (
                  <span className="mt-1 block font-mono text-xs text-green-300">Correcto: {String(f.type === 'prefix' ? `/${f.answer}` : f.answer)}</span>
                )}
              </label>
            );
          })}
        </div>
      )}

      {result && (
        <div className={`rounded-lg p-3 text-sm ${result.ok ? 'bg-green-900/40 text-green-100' : 'bg-red-900/30 text-red-100'}`}>
          <p className="mb-1 font-semibold">{result.ok ? '✓ ¡Correcto!' : '✗ No es eso. Fíjate en cómo se calcula:'}</p>
          <RichText text={ex.explain} />
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {result ? (
          <button ref={nextBtn} type="submit" className="rounded-lg bg-yellow-400 px-4 py-2 text-sm font-semibold text-gray-950 hover:bg-yellow-300">
            Siguiente ejercicio →
          </button>
        ) : (
          !choiceField && (
            <button type="submit" className="rounded-lg bg-yellow-400 px-4 py-2 text-sm font-semibold text-gray-950 hover:bg-yellow-300">
              Comprobar
            </button>
          )
        )}
        {!result && (
          <button type="button" onClick={onSkip} className="rounded-lg border border-gray-600 px-3 py-2 text-sm text-gray-300 hover:border-gray-400">
            Otro distinto
          </button>
        )}
      </div>
    </form>
  );
}
