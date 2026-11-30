import { useShallow } from 'zustand/react/shallow';
import { useProgress } from '../store/progress';
import { estaEmpezando, primerosPasos, BLOQUEADAS } from '../engine/desbloqueo.js';
import { SECTIONS } from '../data/secciones';
import RESUMEN from '../data/resumen.json';

export { BLOQUEADAS, PRIMEROS_PASOS } from '../engine/desbloqueo.js';

const NOMBRES = BLOQUEADAS.map((p) => SECTIONS.find((s) => s.path === p)?.title ?? p);
export const listaBloqueadas = () => `${NOMBRES.slice(0, -1).join(', ')} y ${NOMBRES.at(-1)}`;

// Un booleano: solo repinta cuando cambia, no con cada respuesta.
export const useEmpezando = () => useProgress((s) => estaEmpezando(s, RESUMEN));

export const usePrimerosPasos = () => useProgress(useShallow((s) => primerosPasos(s, RESUMEN)));
