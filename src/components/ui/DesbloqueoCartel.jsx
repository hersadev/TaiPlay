import { useEffect, useRef } from 'react';
import { navigate } from '../../hooks/useRoute';
import { BLOQUEADAS } from '../../hooks/useDesbloqueo';
import { SECTIONS } from '../../data/secciones';

// Cartel que anuncia que se ha desbloqueado todo (engine/desbloqueo.js).
// Lo abre AvisoDesbloqueo (App.jsx) y se descarga aparte, solo entonces. Se
// cierra con sus botones, con Escape o pulsando fuera.

const COLORES = ['#facc15', '#fb923c', '#4ade80', '#60a5fa', '#f472b6', '#c084fc'];
const CONFETI = Array.from({ length: 24 }, (_, i) => {
  const ang = (i / 24) * Math.PI * 2;
  const dist = 90 + (i % 3) * 34;
  return {
    dx: `${Math.round(Math.cos(ang) * dist)}px`,
    dy: `${Math.round(Math.sin(ang) * dist * 0.75)}px`,
    rot: `${(i * 67) % 360}deg`,
    color: COLORES[i % COLORES.length],
    delay: `${(i % 4) * 40}ms`,
    redondo: i % 3 === 0,
  };
});

const NUEVAS = BLOQUEADAS.map((p) => SECTIONS.find((s) => s.path === p)).filter(Boolean);

export default function DesbloqueoCartel({ onClose }) {
  const botonRef = useRef(null);
  useEffect(() => {
    botonRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="desbloqueo-titulo"
        className="relative w-full max-w-lg animate-[logro-entra_.5s_cubic-bezier(.2,1.4,.4,1)] overflow-hidden rounded-2xl border border-yellow-400/80 bg-gray-900 bg-gradient-to-br from-yellow-500/25 via-gray-900 to-gray-900 p-6 text-center shadow-[0_0_60px_rgba(250,204,21,.35)]"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 animate-[logro-brillo_1.1s_.35s_ease-out_both] bg-gradient-to-r from-transparent via-yellow-200/25 to-transparent opacity-0"
        />
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 rounded-md px-1 text-2xl leading-none text-gray-400 hover:bg-gray-800 hover:text-gray-100"
          aria-label="Cerrar"
        >
          ×
        </button>

        <div className="relative mx-auto grid h-24 w-24 place-items-center">
          <span aria-hidden="true" className="absolute inset-0 animate-[logro-halo_1.8s_ease-out_infinite] rounded-full bg-yellow-400/30" />
          <span aria-hidden="true" className="absolute inset-1 rounded-full bg-gradient-to-br from-yellow-300/40 to-orange-500/20 ring-2 ring-yellow-400/70" />
          <span aria-hidden="true" className="relative animate-[logro-pop_.7s_.1s_cubic-bezier(.2,1.6,.4,1)_both] text-5xl">
            🔓
          </span>
          {CONFETI.map((c, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={`absolute left-1/2 top-1/2 h-2 w-1.5 animate-[logro-confeti_1.1s_ease-out_both] opacity-0 ${c.redondo ? 'rounded-full' : 'rounded-sm'}`}
              style={{ backgroundColor: c.color, animationDelay: c.delay, '--dx': c.dx, '--dy': c.dy, '--rot': c.rot }}
            />
          ))}
        </div>

        <p className="relative mt-4 text-xs font-bold uppercase tracking-widest text-yellow-300">¡Desbloqueado!</p>
        <h2 id="desbloqueo-titulo" className="relative mt-1 text-2xl font-bold text-white">
          Ya tienes TaiPlay al completo
        </h2>
        <p className="relative mt-2 text-sm text-gray-300">
          Has dado tus primeros pasos. La portada enseña ahora tu avance y todos los apartados, y ya puedes entrar en:
        </p>
        <ul className="relative mt-4 grid gap-2 text-left sm:grid-cols-2">
          {NUEVAS.map((s) => (
            <li key={s.path} className="flex items-center gap-2 rounded-lg border border-gray-700 bg-gray-950/60 px-3 py-2 text-sm text-gray-100">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-gray-800 font-mono text-yellow-400" aria-hidden="true">
                {s.icon}
              </span>
              {s.title}
            </li>
          ))}
        </ul>

        <div className="relative mt-6 flex flex-wrap justify-center gap-3">
          <button
            ref={botonRef}
            type="button"
            onClick={() => {
              onClose();
              navigate('');
            }}
            className="rounded-lg bg-yellow-400 px-5 py-2.5 font-semibold text-gray-950 hover:bg-yellow-300"
          >
            Ver la portada completa
          </button>
          <button type="button" onClick={onClose} className="rounded-lg border border-gray-600 px-5 py-2.5 text-gray-200 hover:border-gray-400">
            Seguir aquí
          </button>
        </div>
      </div>
    </div>
  );
}
