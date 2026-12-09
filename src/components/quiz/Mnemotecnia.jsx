import RichText from '../ui/RichText';
import { useMnemotecnia } from '../../hooks/useMnemotecnia';

// Al fallar una pregunta de test, su regla mnemotécnica: una frase corta
// para que la respuesta correcta se quede. refId es el id de la pregunta
// (ver mnemotecnia() en data/mnemotecnias). Si no tiene regla no pinta nada.
export default function Mnemotecnia({ refId, activa = true, className = 'mt-4' }) {
  const texto = useMnemotecnia(refId, activa);
  if (!texto) return null;
  return (
    <aside className={`${className} rounded-xl border border-purple-700 bg-purple-900/30 p-3 sm:p-4`} aria-label="Regla para recordarlo">
      <p className="text-sm font-semibold text-purple-200">
        <span aria-hidden="true">🧠 </span>Para que no se te vuelva a escapar
      </p>
      <RichText text={texto} className="mt-1 text-sm text-gray-200" />
    </aside>
  );
}
