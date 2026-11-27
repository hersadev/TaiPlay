import { useProgress } from '../../store/progress';
import { href } from '../../hooks/useRoute';
import { daysBetween } from '../../engine/plan.js';
import { today } from '../../utils/dates';

// Cuenta atrás hasta el examen, en la cabecera. Lleva a la portada, donde
// está el plan. Sin fecha (o con una ya pasada) no se muestra.
export default function ExamCountdown() {
  const examDate = useProgress((s) => s.settings?.examDate);
  if (!examDate) return null;
  const days = daysBetween(today(), examDate);
  if (days < 0) return null;
  const [y, m, d] = examDate.split('-').map(Number);
  const when = new Date(y, m - 1, d).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });
  return (
    <a
      href={href('')}
      title={days ? `Quedan ${days} ${days === 1 ? 'día' : 'días'} para el examen (${when}). Ver tu plan.` : `¡El examen es hoy! (${when})`}
      className={`shrink-0 rounded-lg border px-2 py-1 text-sm ${
        days <= 7 ? 'border-purple-600 text-purple-200 hover:border-purple-400' : 'border-gray-700 text-gray-300 hover:border-gray-500 hover:text-gray-100'
      }`}
    >
      <span aria-hidden="true">⏳</span> {days ? <span className="font-mono">{days} d</span> : '¡Hoy!'}
      <span className="sr-only"> para el examen</span>
    </a>
  );
}
