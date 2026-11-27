import { useEffect, useRef } from 'react';
import { ignoreKey } from '../utils/keys.js';

// Escucha el teclado mientras `enabled`. handler(key, event) recibe la tecla
// en minúscula («arrowright», «m», «1», « »…) y devuelve true si la ha usado,
// para evitar lo que haría el navegador (desplazar la página, por ejemplo).
export function useKeys(handler, enabled = true) {
  const ref = useRef(handler);
  ref.current = handler;
  useEffect(() => {
    if (!enabled) return undefined;
    const onKey = (e) => {
      if (ignoreKey(e)) return;
      if (ref.current(e.key.toLowerCase(), e)) e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled]);
}
