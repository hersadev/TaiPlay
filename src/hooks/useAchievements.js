import { useCallback, useEffect, useMemo, useState } from 'react';
import { useProgress } from '../store/progress';
import { xpOf, levelOf } from '../data/niveles.js';

// Nivel actual. Solo repinta cuando cambian los puntos, no con cada cambio
// del progreso.
export function useLevel() {
  const xp = useProgress((s) => xpOf(s, s.badges));
  return useMemo(() => levelOf(xp), [xp]);
}

// Partes del progreso de las que dependen los logros: si cambia otra (el
// examen en curso, los ajustes…), no se vuelven a evaluar.
const WATCHED = ['lessons', 'answers', 'attempts', 'streak', 'days', 'cards', 'road', 'roadLoco'];
// Al abrir la app se evalúan cuando el navegador queda libre, para no
// competir con la primera pintura; después, poco después de cada cambio,
// para no hacerlo dentro del clic de cada respuesta.
const AL_ABRIR_MS = 2000;
const TRAS_CAMBIO_MS = 250;

const whenIdle = (fn, timeout) =>
  typeof requestIdleCallback === 'function' ? requestIdleCallback(fn, { timeout }) : setTimeout(fn, timeout);

// Vigila el progreso y concede los logros nuevos. Devuelve la cola de logros
// por anunciar (y cómo descartar el primero). Si al abrir la app hay muchos
// pendientes de golpe (progreso de antes de existir los logros), se conceden
// en silencio y se anuncian agrupados.
//
// No se suscribe al store para pintar: escucha los cambios con subscribe y
// evalúa en engine/evaluarLogros.js, que se descarga aparte (lleva las
// lecciones, el temario y los exámenes).
export function useAchievements() {
  const [queue, setQueue] = useState([]);

  useEffect(() => {
    let cancelled = false;
    let timer = null;
    const run = async () => {
      timer = null;
      const { logrosNuevos } = await import('../engine/evaluarLogros.js');
      if (cancelled) return;
      // Se lee el estado justo al evaluar: si dos evaluaciones se solapan,
      // la segunda ya ve los logros que concedió la primera.
      const earned = logrosNuevos(useProgress.getState());
      if (!earned.length) return;
      useProgress.getState().grantBadges(earned.map((l) => l.id));
      setQueue((q) =>
        earned.length > 3
          ? [
              ...q,
              {
                id: `grupo-${Date.now()}`,
                grupo: true,
                icon: '🏆',
                name: `¡${earned.length} logros de golpe!`,
                desc: 'Míralos todos en Logros.',
                xp: earned.length * 10,
              },
            ]
          : [...q, ...earned],
      );
    };
    const idle = whenIdle(run, AL_ABRIR_MS);
    const unsubscribe = useProgress.subscribe((s, prev) => {
      if (timer === null && WATCHED.some((k) => s[k] !== prev[k])) timer = setTimeout(run, TRAS_CAMBIO_MS);
    });
    return () => {
      cancelled = true;
      unsubscribe();
      clearTimeout(timer);
      if (typeof cancelIdleCallback === 'function') cancelIdleCallback(idle);
      else clearTimeout(idle);
    };
  }, []);

  const dismiss = useCallback(() => setQueue((q) => q.slice(1)), []);
  return { current: queue[0] ?? null, dismiss };
}
