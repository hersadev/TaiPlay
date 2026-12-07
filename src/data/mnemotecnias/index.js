// Reglas mnemotécnicas de las preguntas oficiales que entran en el Road. El
// Road las enseña al fallar una pregunta, para que la correcta se quede.
import bloque1 from './bloque1.js';
import bloque2 from './bloque2.js';
import bloque3 from './bloque3.js';
import bloque4 from './bloque4.js';

export const MNEMOTECNIAS = { ...bloque1, ...bloque2, ...bloque3, ...bloque4 };

export const mnemotecnia = (id) => MNEMOTECNIAS[id] ?? null;
