import { useEffect, useState } from 'react';
import { useProgress } from '../../store/progress';
import { href } from '../../hooks/useRoute';
import { secondsLeft } from '../../engine/enCurso.js';
import { KIND } from './retomar';

// Segundos que le quedan, refrescado cada `every` ms.
function useLeft(enCurso, every = 1000) {
  const [left, setLeft] = useState(() => (enCurso ? secondsLeft(enCurso.startedAt, enCurso.timeLimitMin) : 0));
  useEffect(() => {
    if (!enCurso) return undefined;
    const tick = () => setLeft(secondsLeft(enCurso.startedAt, enCurso.timeLimitMin));
    tick();
    const t = setInterval(tick, every);
    return () => clearInterval(t);
  }, [enCurso, every]);
  return left;
}

const fmtLeft = (s) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min`;
};

// En la página del examen: retomarlo o descartarlo.
export function EnCursoCard({ enCurso, onResume }) {
  const clearEnCurso = useProgress((s) => s.clearEnCurso);
  const left = useLeft(enCurso);
  const answered = Object.values(enCurso.answers ?? {}).filter(Boolean).length;
  return (
    <div className="mb-6 rounded-xl border border-yellow-600 bg-yellow-900/20 p-5">
      <p className="font-semibold text-gray-100">Tienes un {KIND[enCurso.kind]} a medias</p>
      <p className="mt-1 text-sm text-gray-300">{enCurso.title.replace(/^Simulacro · /, '')}</p>
      <p className="mt-1 text-sm text-gray-400">
        {answered} de {enCurso.items.length} respondidas ·{' '}
        {left > 0 ? `quedan ${fmtLeft(left)} (el reloj sigue corriendo, como en el examen)` : 'se acabó el tiempo: al abrirlo se corrige con lo que respondiste'}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={onResume} className="rounded-lg bg-yellow-400 px-4 py-2 text-sm font-semibold text-gray-950 hover:bg-yellow-300">
          {left > 0 ? 'Continuar' : 'Ver la corrección'}
        </button>
        <button
          type="button"
          onClick={() => window.confirm('¿Descartar este intento? No contará en tus estadísticas.') && clearEnCurso()}
          className="rounded-lg border border-gray-600 px-4 py-2 text-sm text-gray-300 hover:border-gray-400"
        >
          Descartarlo
        </button>
      </div>
    </div>
  );
}

// En el resto de la app: aviso de que hay un examen a medias.
export function EnCursoBanner({ segments }) {
  const enCurso = useProgress((s) => s.enCurso);
  const left = useLeft(enCurso, 15000);
  if (!enCurso?.route || segments.join('/') === enCurso.route.path) return null;
  return (
    <div className="border-b border-yellow-800 bg-yellow-900/30 px-4 py-2 text-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-3 gap-y-1">
        <span className="text-yellow-100">
          ⏱ Tienes un {KIND[enCurso.kind]} a medias{left > 0 ? ` · quedan ${fmtLeft(left)}` : ' · se acabó el tiempo'}
        </span>
        <a href={href(enCurso.route.path, enCurso.route.params)} className="font-semibold text-yellow-300 hover:text-yellow-200">
          {left > 0 ? 'Continuar →' : 'Ver la corrección →'}
        </a>
      </div>
    </div>
  );
}
