import { useMemo } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useProgress } from '../store/progress';
import { rutaRecomendada } from '../engine/ruta.js';
import RESUMEN from '../data/resumen.json';

// La ruta recomendada con el progreso guardado. Solo usa el resumen ligero,
// así que la portada puede pintar el siguiente paso sin cargar nada más.
export function useRuta() {
  const s = useProgress(
    useShallow((st) => ({
      lessons: st.lessons,
      answers: st.answers,
      cards: st.cards,
      attempts: st.attempts,
      settings: st.settings,
      guia: st.guia,
    })),
  );
  return useMemo(() => rutaRecomendada({ ...s, rutas: RESUMEN.rutas, jugables: RESUMEN.jugables }), [s]);
}
