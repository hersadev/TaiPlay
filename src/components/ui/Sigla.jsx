import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { SIGLAS } from '../../data/siglas';

const ANCHO = 288;
const MARGEN = 8;

// Una sigla del texto que, al pulsarla, abre un recuadro con su nombre
// completo y una explicación (ver data/siglas.js). El recuadro se pinta en
// <body> para que no lo recorten las tablas con scroll ni los paneles, y se
// cierra al pulsar fuera, con Escape o al cambiar el tamaño de la ventana.
export default function Sigla({ sigla }) {
  const [pos, setPos] = useState(null);
  const btn = useRef(null);
  const caja = useRef(null);
  const id = useId();
  const [nombre, texto] = SIGLAS[sigla];

  useEffect(() => {
    if (!pos) return undefined;
    const fuera = (e) => {
      if (btn.current?.contains(e.target) || caja.current?.contains(e.target)) return;
      setPos(null);
    };
    const tecla = (e) => {
      if (e.key !== 'Escape') return;
      setPos(null);
      btn.current?.focus();
    };
    const cerrar = () => setPos(null);
    document.addEventListener('pointerdown', fuera);
    window.addEventListener('keydown', tecla);
    window.addEventListener('resize', cerrar);
    return () => {
      document.removeEventListener('pointerdown', fuera);
      window.removeEventListener('keydown', tecla);
      window.removeEventListener('resize', cerrar);
    };
  }, [pos]);

  const alternar = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (pos) return setPos(null);
    const r = btn.current.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const ancho = Math.min(ANCHO, vw - 2 * MARGEN);
    const left = Math.min(Math.max(MARGEN, r.left + r.width / 2 - ancho / 2), vw - ancho - MARGEN);
    // Debajo de la sigla si cabe; si no, encima.
    const debajo = window.innerHeight - r.bottom > 180 || r.top < 180;
    setPos({ left: left + window.scrollX, top: (debajo ? r.bottom + 6 : r.top - 6) + window.scrollY, ancho, debajo });
  };

  return (
    <>
      {/* Un <span> y no un <button>: el botón es un bloque en línea y el
          navegador podía partir la línea justo después («KB» y en la
          siguiente línea «).»). */}
      <span
        ref={btn}
        role="button"
        tabIndex={0}
        onClick={alternar}
        onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && alternar(e)}
        aria-expanded={!!pos}
        aria-controls={pos ? id : undefined}
        className="cursor-help underline decoration-gray-500 decoration-dotted underline-offset-[3px] hover:text-yellow-300 hover:decoration-yellow-400 focus-visible:rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-400"
      >
        {sigla}
      </span>
      {pos &&
        createPortal(
          <div
            ref={caja}
            id={id}
            role="note"
            style={{ position: 'absolute', left: pos.left, top: pos.top, width: pos.ancho, transform: pos.debajo ? undefined : 'translateY(-100%)' }}
            className="z-50 rounded-lg border border-gray-700 bg-gray-900 p-3 text-left text-sm font-normal leading-snug text-gray-300 shadow-2xl"
          >
            <p>
              <span className="font-mono font-semibold text-yellow-400">{sigla}</span>
              <span className="text-gray-500"> · </span>
              <span className="font-semibold text-gray-100">{nombre}</span>
            </p>
            <p className="mt-1.5">{texto}</p>
          </div>,
          document.body,
        )}
    </>
  );
}
