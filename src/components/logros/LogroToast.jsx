import { useEffect } from 'react';
import { href } from '../../hooks/useRoute';

// Aviso de logro desbloqueado. En el ordenador aparece arriba, centrado y
// grande; en el móvil, abajo. Es vistoso (brillo, icono que salta, confeti y
// los puntos ganados) pero no bloquea: se cierra solo cuando se vacía la
// barra de tiempo (que se pausa con el ratón encima), con la X o con Esc.
// Con «reducir movimiento» se quitan el confeti y los saltos; la barra sigue.

const DURACION_MS = 7000;
const COLORES = ['#facc15', '#fb923c', '#4ade80', '#60a5fa', '#f472b6', '#c084fc'];
// Trozos de confeti repartidos en círculo, con distancias y giros variados.
const CONFETI = Array.from({ length: 18 }, (_, i) => {
  const ang = (i / 18) * Math.PI * 2;
  const dist = 70 + (i % 3) * 28;
  return {
    dx: `${Math.round(Math.cos(ang) * dist)}px`,
    dy: `${Math.round(Math.sin(ang) * dist * 0.75)}px`,
    rot: `${(i * 67) % 360}deg`,
    color: COLORES[i % COLORES.length],
    delay: `${(i % 4) * 40}ms`,
    redondo: i % 3 === 0,
  };
});

export default function LogroToast({ logro, onClose }) {
  useEffect(() => {
    if (!logro) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [logro, onClose]);

  if (!logro) return null;
  const puntos = logro.xp ?? 10;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4 sm:bottom-auto sm:top-20">
      <div
        key={logro.id}
        role="status"
        aria-live="polite"
        className="logro-card group pointer-events-auto relative w-full max-w-md animate-[logro-entra_.5s_cubic-bezier(.2,1.4,.4,1)] overflow-hidden rounded-2xl border border-yellow-400/80 bg-gray-900 bg-gradient-to-br from-yellow-500/25 via-gray-900 to-gray-900 p-4 shadow-[0_0_45px_rgba(250,204,21,.35)] sm:max-w-lg sm:p-5"
      >
        {/* Destello que cruza la tarjeta al aparecer */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-12 animate-[logro-brillo_1.1s_.35s_ease-out_both] bg-gradient-to-r from-transparent via-yellow-200/25 to-transparent opacity-0"
        />

        <div className="relative flex items-center gap-4">
          <div className="relative grid h-16 w-16 shrink-0 place-items-center sm:h-20 sm:w-20">
            <span aria-hidden="true" className="absolute inset-0 animate-[logro-halo_1.8s_ease-out_infinite] rounded-full bg-yellow-400/30" />
            <span aria-hidden="true" className="absolute inset-1 rounded-full bg-gradient-to-br from-yellow-300/40 to-orange-500/20 ring-2 ring-yellow-400/70" />
            <span aria-hidden="true" className="relative animate-[logro-pop_.7s_.1s_cubic-bezier(.2,1.6,.4,1)_both] text-4xl sm:text-5xl">
              {logro.icon}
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

          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-widest text-yellow-300">
              {logro.grupo ? '¡Logros desbloqueados!' : '¡Logro desbloqueado!'}
              <span className="rounded-full bg-yellow-400 px-2 py-0.5 font-mono text-[11px] tracking-normal text-gray-950">+{puntos} puntos</span>
            </p>
            <p className="mt-1 text-lg font-bold leading-tight text-white sm:text-xl">{logro.name}</p>
            <p className="mt-0.5 text-sm text-gray-300">{logro.desc}</p>
            <a
              href={href('logros')}
              onClick={onClose}
              className="mt-2 inline-block rounded-lg border border-yellow-500/60 px-2.5 py-1 text-xs font-semibold text-yellow-200 hover:bg-yellow-400/10"
            >
              Ver mis logros →
            </a>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="self-start rounded-md px-1 text-xl leading-none text-gray-400 hover:bg-gray-800 hover:text-gray-100"
            aria-label="Cerrar"
          >
            ×
          </button>
        </div>

        {/* Tiempo que le queda al aviso; al vaciarse, se cierra */}
        <span
          aria-hidden="true"
          onAnimationEnd={onClose}
          className="logro-barra absolute inset-x-0 bottom-0 h-1 origin-left bg-gradient-to-r from-yellow-300 to-orange-400 group-focus-within:[animation-play-state:paused] [@media(hover:hover)]:group-hover:[animation-play-state:paused]"
          style={{ animationDuration: `${DURACION_MS}ms` }}
        />
      </div>
    </div>
  );
}
