import { useEffect, useState } from 'react';

// Reglas mnemotécnicas (data/mnemotecnias). Pesan bastante y solo hacen
// falta al fallar una pregunta, así que se descargan la primera vez que se
// piden y se quedan en memoria para el resto de la visita.
let reglas = null;
let descarga = null;

export function precargarMnemotecnias() {
  descarga ??= import('../data/mnemotecnias/index.js').then((m) => {
    reglas = m;
    return m;
  });
  return descarga;
}

// La regla de una pregunta (ver mnemotecnia() en data/mnemotecnias), o null
// mientras no se pida (activa = false), mientras se descarga o si no tiene.
export function useMnemotecnia(ref, activa = true) {
  const [, setCargada] = useState(Boolean(reglas));

  useEffect(() => {
    if (!activa || reglas) return;
    let vigente = true;
    precargarMnemotecnias().then(
      () => vigente && setCargada(true),
      () => {}, // Sin conexión: la pregunta sigue funcionando sin su regla.
    );
    return () => {
      vigente = false;
    };
  }, [activa]);

  return activa && reglas && ref ? reglas.mnemotecnia(ref) : null;
}
