import { useEffect, useState } from 'react';
import RichText from '../ui/RichText';
import Mnemotecnia from './Mnemotecnia';

// Test corto de comprobación (lecciones de lectura y fichas del temario).
// Se puede reintentar cada pregunta hasta acertarla; cuando están todas
// bien se llama a onComplete una vez. Las preguntas con `oficial` son de un
// examen real: van aparte, en su propio grupo tras las de comprensión, y su
// enunciado y su explicación pueden traer formato (código, negrita). Cada
// grupo felicita por separado al acertar todas las suyas.
//
// origen dice de quién es el test («ficha:B1T01», «leccion:lg-constitucion»)
// para encontrar la regla mnemotécnica de cada pregunta al fallarla; las
// oficiales la buscan por su id.
export default function ConceptQuiz({ quiz, done, onComplete, origen }) {
  const [picks, setPicks] = useState({});
  const allRight = quiz.every((q, i) => picks[i] === q.answer);

  useEffect(() => {
    if (allRight && !done) onComplete();
  }, [allRight, done, onComplete]);

  // Índice global de cada pregunta (picks va por él), repartidas en grupos.
  const conIndice = quiz.map((q, i) => ({ q, i }));
  const propias = conIndice.filter(({ q }) => !q.oficial);
  const oficiales = conIndice.filter(({ q }) => q.oficial);
  const agrupado = propias.length > 0 && oficiales.length > 0;
  const acertadas = (grupo) => grupo.every(({ q, i }) => picks[i] === q.answer);

  const pregunta = ({ q, i }, n) => (
    <Pregunta
      key={q.q}
      q={q}
      n={n}
      regla={q.oficial ? q.oficial.id : origen && `${origen}:${i}`}
      pick={picks[i]}
      onPick={(j) => setPicks((p) => ({ ...p, [i]: j }))}
    />
  );

  return (
    <section className="rounded-xl border border-gray-700 bg-gray-900 p-4 sm:p-5">
      <h2 className="font-semibold text-gray-100">Comprueba que lo has entendido</h2>
      <p className="mb-4 text-sm text-gray-400">Acierta todas para completarlo. Si fallas, vuelve a intentarlo.</p>
      {agrupado ? (
        <div className="space-y-5">
          <Grupo
            titulo="Preguntas de comprensión"
            subtitulo="Sobre lo que acabas de leer en la ficha."
            enhorabuena={`¡Bien! Has acertado las ${propias.length} preguntas de comprensión.`}
            hecho={acertadas(propias)}
          >
            {propias.map((x, n) => pregunta(x, n + 1))}
          </Grupo>
          <Grupo
            oficial
            titulo="Preguntas de examen"
            subtitulo="Preguntas reales del TAI sobre este tema, tal como salieron."
            enhorabuena={`¡Enhorabuena! Has acertado las ${oficiales.length} preguntas de examen.`}
            hecho={acertadas(oficiales)}
          >
            {oficiales.map((x, n) => pregunta(x, n + 1))}
          </Grupo>
        </div>
      ) : (
        <ol className="space-y-5">{conIndice.map((x, n) => pregunta(x, n + 1))}</ol>
      )}
      {(allRight || done) && <p className="mt-4 rounded-lg bg-green-900/50 p-2 text-sm text-green-200">¡Completado!</p>}
    </section>
  );
}

function Grupo({ oficial, titulo, subtitulo, enhorabuena, hecho, children }) {
  return (
    <div className={`rounded-lg border p-3 sm:p-4 ${oficial ? 'border-yellow-700/60 bg-yellow-900/20' : 'border-gray-700 bg-gray-800/40'}`}>
      <h3 className={`text-sm font-semibold uppercase tracking-wide ${oficial ? 'text-yellow-400' : 'text-blue-300'}`}>{titulo}</h3>
      <p className="mb-3 text-xs text-gray-400">{subtitulo}</p>
      <ol className="space-y-5">{children}</ol>
      {hecho && (
        <p className={`mt-4 rounded-lg p-2 text-sm ${oficial ? 'bg-yellow-900/40 text-yellow-100' : 'bg-green-900/40 text-green-200'}`}>
          {oficial ? '🏆' : '✓'} {enhorabuena}
        </p>
      )}
    </div>
  );
}

function Pregunta({ q, n, regla, pick, onPick }) {
  return (
    <li>
      {q.oficial ? (
        <div className="mb-2">
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-yellow-400">{q.oficial.examen}</p>
          <div className="flex gap-1.5 font-medium text-gray-100">
            <span>{n}.</span>
            <RichText text={q.q} className="min-w-0 flex-1 text-gray-100" />
          </div>
        </div>
      ) : (
        <p className="mb-2 font-medium text-gray-100">
          {n}. {q.q}
        </p>
      )}
      <div className="grid gap-2 sm:grid-cols-2">
        {q.options.map((o, j) => {
          const chosen = pick === j;
          const tone = chosen
            ? j === q.answer
              ? 'border-green-500 bg-green-900/40'
              : 'border-red-400 bg-red-800/30'
            : 'border-gray-700 hover:border-gray-500';
          return (
            <button
              key={o}
              type="button"
              onClick={() => onPick(j)}
              disabled={pick === q.answer}
              className={`rounded-lg border px-3 py-2 text-left text-sm text-gray-200 ${tone}`}
            >
              {o}
            </button>
          );
        })}
      </div>
      {pick !== undefined &&
        (pick === q.answer && q.oficial ? (
          <div className="mt-2 flex gap-1 text-sm text-green-300">
            <span>✓</span>
            <RichText text={q.why} className="min-w-0 flex-1 text-green-300" />
          </div>
        ) : (
          <p className={`mt-2 text-sm ${pick === q.answer ? 'text-green-300' : 'text-red-300'}`}>
            {pick === q.answer ? `✓ ${q.why}` : '✗ Prueba otra vez.'}
          </p>
        ))}
      <Mnemotecnia refId={regla} activa={pick !== undefined && pick !== q.answer} className="mt-2" />
    </li>
  );
}
