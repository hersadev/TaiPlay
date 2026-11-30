// Apartado «Cálculos»: los ejercicios generados de engine/drills agrupados
// por tema para repasarlos sueltos o mezclados, fuera de las lecciones.
//
// El siguiente ejercicio se elige con pesos: primero el tema (todos pesan lo
// mismo, para que subredes, con siete tipos, no se coma al resto) y luego un
// tipo dentro de él. Cada fallo hace que ese tipo salga más a menudo, cada
// acierto lo devuelve poco a poco a lo normal, y nunca se repite el mismo
// tipo dos veces seguidas si hay otro para elegir.

export const TEMAS_CALCULO = [
  {
    id: 'bases',
    title: 'Cambios de base',
    text: 'Binario, octal, decimal y hexadecimal en todas las direcciones, con el atajo de agrupar bits.',
    icon: '0x',
    kinds: ['a-decimal', 'desde-decimal', 'bin-hex'],
  },
  {
    id: 'bits',
    title: 'Operaciones con bits',
    text: 'AND, OR, XOR, NOT y desplazamientos sobre un byte.',
    icon: '&|',
    kinds: ['bits'],
  },
  {
    id: 'unidades',
    title: 'KB, KiB, GB, GiB…',
    text: 'Unidades decimales (×1000) frente a binarias (×1024), en uno o dos saltos.',
    icon: 'Gi',
    kinds: ['unidades'],
  },
  {
    id: 'velocidad',
    title: 'Mbps y MB/s',
    text: 'Bits frente a bytes y cuánto tarda en pasar un fichero por una línea.',
    icon: 'b/s',
    kinds: ['velocidad'],
  },
  {
    id: 'raid',
    title: 'RAID',
    text: 'Capacidad útil y discos que pueden fallar en RAID 0, 1, 5, 6 y 10.',
    icon: '▦',
    kinds: ['raid'],
  },
  {
    id: 'subredes',
    title: 'Subredes IPv4',
    text: 'Máscaras y prefijos, hosts, red y broadcast, y cómo dividir una red.',
    icon: '/24',
    kinds: ['mascara', 'hosts', 'red', 'misma-red', 'dividir', 'n-subredes', 'n-hosts'],
  },
  {
    id: 'permisos',
    title: 'Permisos y umask',
    text: 'rwx a octal y al revés, y qué permisos deja una umask.',
    icon: '755',
    kinds: ['octal', 'simbolico', 'umask'],
  },
  {
    id: 'ipv6',
    title: 'Direcciones IPv6',
    text: 'Abreviar y expandir direcciones con las reglas de los ceros y de «::».',
    icon: '::',
    kinds: ['ipv6-abreviar', 'ipv6-expandir'],
  },
];

const BY_ID = new Map(TEMAS_CALCULO.map((t) => [t.id, t]));
export const temaDeKind = (kind) => TEMAS_CALCULO.find((t) => t.kinds.includes(kind)) ?? null;

// «bases,raid» → los temas que existen, en el orden del catálogo. «todo» o
// una lista sin ninguno válido → todos.
export function parseTemas(raw) {
  const ids = new Set(String(raw ?? '').split(','));
  const temas = TEMAS_CALCULO.filter((t) => ids.has(t.id));
  return ids.has('todo') || !temas.length ? TEMAS_CALCULO : temas;
}

// Lo que falta por afianzar de cada tipo: +2 por fallo, −1 por acierto,
// nunca por debajo de 0.
export function registrar(pendiente, kind, ok) {
  const v = Math.max(0, (pendiente[kind] ?? 0) + (ok ? -1 : 2));
  return { ...pendiente, [kind]: v };
}

// Elige el siguiente tipo de entre los temas dados. pendiente: lo que
// devuelve registrar(); ultimo: el tipo del ejercicio anterior.
export function siguienteKind(temas, pendiente = {}, ultimo = null, rng = Math.random) {
  const lista = temas.map((t) => (typeof t === 'string' ? BY_ID.get(t) : t)).filter(Boolean);
  let opciones = lista.flatMap((t) => t.kinds.map((kind) => ({ kind, peso: (1 + (pendiente[kind] ?? 0)) / t.kinds.length })));
  if (opciones.length > 1) opciones = opciones.filter((o) => o.kind !== ultimo);
  const total = opciones.reduce((s, o) => s + o.peso, 0);
  let r = rng() * total;
  for (const o of opciones) {
    r -= o.peso;
    if (r < 0) return o.kind;
  }
  return opciones[opciones.length - 1].kind;
}
