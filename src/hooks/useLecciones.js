import { useEffect, useState } from 'react';
import { cargarRuta, rutaCargada, cargarTodas, todasCargadas } from '../lessons';

// Lecciones completas de una ruta (o de todas, sin trackId), que se
// descargan al pedirlas (lessons/index.js). Devuelve { lecciones, error }:
// lecciones es null mientras llegan; si ya estaban descargadas llegan en el
// primer render, sin pasar por «Cargando…».
export function useLecciones(trackId) {
  const leer = () => (trackId ? rutaCargada(trackId) : todasCargadas());
  const [estado, setEstado] = useState({ trackId, lecciones: leer(), error: null });
  // Al cambiar de ruta se descarta lo de la anterior en el mismo render.
  const actual = estado.trackId === trackId ? estado : { trackId, lecciones: leer(), error: null };

  useEffect(() => {
    if (actual.lecciones) return;
    let vigente = true;
    (trackId ? cargarRuta(trackId) : cargarTodas()).then(
      (lecciones) => vigente && setEstado({ trackId, lecciones, error: null }),
      (error) => vigente && setEstado({ trackId, lecciones: null, error }),
    );
    return () => {
      vigente = false;
    };
  }, [trackId, actual.lecciones]);

  return actual;
}
