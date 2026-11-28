// Azar reproducible para los ejercicios: en la web se usa Math.random y en
// las pruebas un generador con semilla.

export const int = (rng, min, max) => min + Math.floor(rng() * (max - min + 1));
export const pick = (rng, list) => list[Math.floor(rng() * list.length)];

// Fisher-Yates: baraja una copia. No vale .sort(() => rng() - 0.5): además
// de no repartir por igual, cuántas veces llama al comparador depende del
// motor de JavaScript, y el mismo rng daría ejercicios distintos en Chrome
// y en Node (la prueba en Chrome los reproduce en Node para resolverlos).
export function shuffle(list, rng) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// mulberry32: pequeño, rápido y suficiente para barajar ejercicios.
export function seeded(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
