import { useMemo } from 'react';
import { scoreExam } from '../../utils/scoring';
import { CORTES, PENALIZACION, evaluarCortes, partesDe } from '../../engine/corte.js';

const num = (x) => x.toLocaleString('es-ES', { maximumFractionDigits: 2 });
const PARTE = { primera: 'primera parte', segunda: 'supuesto' };

const TONO = {
  plaza: 'bg-green-900/30 text-green-100',
  aprueba: 'bg-yellow-900/40 text-yellow-100',
  suspende: 'bg-red-900/30 text-red-100',
};
// Aprobar sin plaza se pinta aparte: es un aprobado, pero no basta.
const tono = (e) => (!e.aprueba ? 'suspende' : e.plaza === false ? 'aprueba' : 'plaza');

function Plaza({ e }) {
  const { nota, texto } = e.corte.plaza;
  const ref = `el último que entró sacó ${num(nota)} de 100 (${texto})`;
  return (
    <p className="mt-2 border-t border-white/10 pt-2 text-sm">
      {e.plaza ? (
        <>✓ Y habrías tenido plaza: {ref}.</>
      ) : e.aprueba ? (
        <>
          ✗ Pero no habrías tenido plaza: {ref}. <span className="font-semibold">Te faltan {num(nota - e.nota)} puntos.</span>
        </>
      ) : (
        <>Para tener plaza, además de aprobar, hacía falta un {num(nota)} de 100: {texto}.</>
      )}
    </p>
  );
}

function Fuentes({ campo }) {
  return CORTES.map((c, i) => {
    const url = campo === 'plaza' ? c.plaza?.fuente : c.fuente;
    return (
      <span key={c.id}>
        {i > 0 && ', '}
        <a href={url} target="_blank" rel="noreferrer" className="underline hover:text-gray-300">
          {c.title}
        </a>
      </span>
    );
  });
}

// ¿Con este resultado se habría aprobado, y entrado? Compara con las
// puntuaciones mínimas que fijó el INAP en cada convocatoria y con la nota del
// último que obtuvo plaza (engine/corte.js). Siempre corrige
// con −1/3, como el examen real, aunque el simulacro se haya hecho con otra
// penalización.
export default function CorteCard({ questions, answers, result, penalty }) {
  const evaluaciones = useMemo(() => {
    const oficial = penalty === PENALIZACION ? result : scoreExam(questions, answers, PENALIZACION);
    return evaluarCortes(partesDe(oficial));
  }, [questions, answers, result, penalty]);
  if (!evaluaciones.length) return null;
  const [ultima, ...anteriores] = evaluaciones;

  return (
    <section className="rounded-xl border border-gray-700 bg-gray-900 p-5">
      <h2 className="font-semibold text-gray-100">¿Aprobarías? ¿Tendrías plaza?</h2>
      <div className={`mt-3 rounded-lg p-3 ${TONO[tono(ultima)]}`}>
        <p className="font-semibold">
          {ultima.aprueba ? '✓ Aprobarías' : '✗ No aprobarías'} con los mínimos de la {ultima.corte.title.toLowerCase()}
          {ultima.corte.examen && <span className="font-normal opacity-80"> ({ultima.corte.examen})</span>}
        </p>
        <p className="mt-1 text-sm opacity-90">
          Calificación estimada: <span className="font-mono font-semibold">{num(ultima.nota)}</span> de {ultima.max}
          {ultima.max === 100 ? ' (hacen falta 25 en cada parte)' : ' (hacen falta 25)'}.
        </p>
        <ul className="mt-2 space-y-0.5 text-sm">
          {ultima.detalle.map((p) => (
            <li key={p.parte}>
              {p.d >= p.M ? '✓' : '✗'} {PARTE[p.parte]}: {num(p.d)} netos de {p.N} (mínimo {num(p.M)})
              {p.d < p.M && <span className="font-semibold"> · te faltan {num(p.M - p.d)}</span>}
            </li>
          ))}
        </ul>
        {ultima.plaza !== null && <Plaza e={ultima} />}
      </div>

      {anteriores.length > 0 && (
        <>
          <h3 className="mt-4 text-xs font-semibold uppercase tracking-wide text-gray-500">Con los cortes de años anteriores</h3>
          <ul className="mt-1 divide-y divide-gray-800 text-sm">
            {anteriores.map((e) => (
              <li key={e.corte.id} className="flex flex-wrap justify-between gap-x-3 py-1.5 text-gray-300">
                <span>
                  <span className={e.aprueba ? 'text-green-400' : 'text-red-400'}>{e.aprueba ? '✓' : '✗'}</span> {e.corte.title}
                  {e.plaza !== null && (
                    <span className={`ml-2 text-xs ${e.plaza ? 'text-green-300' : 'text-gray-500'}`}>
                      {e.plaza ? 'con plaza' : 'sin plaza'} (último: {num(e.corte.plaza.nota)})
                    </span>
                  )}
                </span>
                <span className="text-gray-400">{e.detalle.map((p) => `${num(p.d)} de ${p.N} (mín. ${num(p.M)})`).join(' · ')}</span>
              </li>
            ))}
          </ul>
        </>
      )}

      <p className="mt-3 text-xs text-gray-500">
        Calculado con −1/3 por error, como en el examen{penalty !== PENALIZACION ? ' (no con la penalización de tus ajustes)' : ''}.
        {anteriores.some((e) => e.corte.modelo === 'conjunta') &&
          ' En 2023 y 2024 el mínimo era para el ejercicio entero y cada pregunta del supuesto valía 4 puntos.'}{' '}
        La plaza se compara con la calificación total del último aspirante de acceso general que entró; la de 2025 es provisional
        hasta que el BOE publique la relación definitiva. Mínimos según las notas informativas del INAP (<Fuentes campo="fuente" />) y
        notas de plaza según las relaciones de aprobados (<Fuentes campo="plaza" />).
      </p>
    </section>
  );
}
