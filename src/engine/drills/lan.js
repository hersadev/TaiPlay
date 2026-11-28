// Ejercicios de redes locales (temas B4T10 y B4T06): qué estándar PoE
// alimenta un aparato, las generaciones de Wi-Fi y su estándar IEEE, y qué
// categoría de cable o qué transceptor hace falta para una velocidad.

import { pick, shuffle } from './random.js';

// Potencia que garantiza cada estándar en el aparato alimentado (PD) y la
// que entrega el switch (PSE): la diferencia se pierde en el cable.
export const POE = [
  { id: 'af', name: 'IEEE 802.3af (PoE, tipo 1)', pd: 12.95, pse: 15.4 },
  { id: 'at', name: 'IEEE 802.3at (PoE+, tipo 2)', pd: 25.5, pse: 30 },
  { id: 'bt3', name: 'IEEE 802.3bt tipo 3 (PoE++)', pd: 51, pse: 60 },
  { id: 'bt4', name: 'IEEE 802.3bt tipo 4 (PoE++)', pd: 71.3, pse: 90 },
];

// Aparatos con su consumo, lejos de los límites para que no haya dudas.
const APARATOS = [
  ['un teléfono IP', 5],
  ['una cámara IP fija', 7],
  ['un lector de tarjetas de control de acceso', 9],
  ['un punto de acceso Wi-Fi 5 sencillo', 11],
  ['un punto de acceso Wi-Fi 6', 18],
  ['una cámara motorizada (PTZ)', 22],
  ['un videoteléfono con pantalla', 15],
  ['un punto de acceso Wi-Fi 7 de alta densidad', 40],
  ['una cámara PTZ de exterior con calefactor', 45],
  ['un cliente ligero (thin client)', 32],
  ['una pantalla de señalización', 60],
  ['una sonda de medición de unos 70 W', 70],
  ['un portátil de aula que se carga por el puerto', 65],
];

const fmtW = (w) => `${String(w).replace('.', ',')} W`;
const tablaPoe = () =>
  `| Estándar | Nombre | En el switch (PSE) | En el aparato (PD) |\n|---|---|---|---|\n${POE.map((p) => `| ${p.name.split(' (')[0]} | ${p.name.match(/\((.*)\)/)[1]} | ${fmtW(p.pse)} | ${fmtW(p.pd)} |`).join('\n')}`;

// Generaciones de Wi-Fi: el nombre comercial que les puso la Wi-Fi Alliance
// en 2018 y el estándar IEEE de cada una.
export const WIFI = [
  { gen: 'Wi-Fi 4', std: '802.11n', bands: '2,4 y 5 GHz' },
  { gen: 'Wi-Fi 5', std: '802.11ac', bands: 'solo 5 GHz' },
  { gen: 'Wi-Fi 6', std: '802.11ax', bands: '2,4 y 5 GHz (y 6 GHz en la variante Wi-Fi 6E)' },
  { gen: 'Wi-Fi 7', std: '802.11be', bands: '2,4, 5 y 6 GHz' },
];
const SEÑUELOS_WIFI = ['802.11az', '802.11ad', '802.11g'];
const tablaWifi = () => `| Nombre | Estándar | Bandas |\n|---|---|---|\n${WIFI.map((w) => `| ${w.gen} | IEEE ${w.std} | ${w.bands} |`).join('\n')}`;

// Cableado de cobre según ANSI/TIA-568 (canal de 100 m salvo donde se dice).
export const CATEGORIAS = [
  { name: 'Categoría 5e', note: '1 Gbps (1000BASE-T) a 100 m' },
  { name: 'Categoría 6', note: '1 Gbps a 100 m; 10 Gbps solo en tramos cortos (hasta unos 55 m)' },
  { name: 'Categoría 6A', note: '10 Gbps (10GBASE-T) a 100 m' },
  { name: 'Categoría 8', note: '25 o 40 Gbps (25GBASE-T y 40GBASE-T), pero solo hasta 30 m: pensada para el CPD' },
];
// [velocidad, metros, categoría mínima]
const ENLACES = [
  ['1 Gbps', 90, 'Categoría 5e'],
  ['1 Gbps', 60, 'Categoría 5e'],
  ['10 Gbps', 40, 'Categoría 6'],
  ['10 Gbps', 90, 'Categoría 6A'],
  ['10 Gbps', 75, 'Categoría 6A'],
  ['25 Gbps', 20, 'Categoría 8'],
  ['30 Gbps', 15, 'Categoría 8'],
  ['40 Gbps', 25, 'Categoría 8'],
];
const tablaCat = () => `| Categoría | Hasta |\n|---|---|\n${CATEGORIAS.map((c) => `| ${c.name.replace('Categoría ', 'Cat ')} | ${c.note} |`).join('\n')}`;

// Transceptores enchufables de fibra o cobre de los switches.
export const TRANSCEPTORES = [
  { name: 'SFP', speed: '1 Gbps' },
  { name: 'SFP+', speed: '10 Gbps' },
  { name: 'SFP28', speed: '25 Gbps' },
  { name: 'QSFP+', speed: '40 Gbps' },
  { name: 'QSFP28', speed: '100 Gbps' },
];
const tablaSfp = () => `| Formato | Velocidad |\n|---|---|\n${TRANSCEPTORES.map((t) => `| ${t.name} | ${t.speed} |`).join('\n')}`;

export const LAN_KINDS = {
  poe: {
    label: 'PoE',
    make(rng) {
      if (rng() < 0.7) {
        const [aparato, w] = pick(rng, APARATOS);
        const ok = POE.find((p) => p.pd >= w);
        return {
          prompt: `Hay que alimentar por el cable de red **${aparato}**, que consume unos **${w} W**. ¿Qué estándar PoE es el **mínimo** que lo alimenta?`,
          choices: POE.map((p) => p.name),
          fields: [{ key: 'std', label: 'Estándar', type: 'choice', answer: ok.name }],
          explain: `Lo que cuenta es la potencia que **llega al aparato** (PD), no la que da el switch (PSE), porque parte se pierde en el cable. Con ${w} W hace falta **${ok.name}**, que garantiza ${fmtW(ok.pd)} en el aparato.\n\n${tablaPoe()}`,
        };
      }
      const p = pick(rng, POE);
      const porSwitch = rng() < 0.5;
      const valor = (x) => fmtW(porSwitch ? x.pse : x.pd);
      return {
        prompt: `¿Cuánta potencia **${porSwitch ? 'entrega el switch (PSE) por cada puerto' : 'garantiza en el aparato alimentado (PD)'}** el estándar **${p.name}**?`,
        choices: POE.map(valor),
        fields: [{ key: 'w', label: 'Potencia', type: 'choice', answer: valor(p) }],
        explain: `${p.name}: ${fmtW(p.pse)} en el switch y ${fmtW(p.pd)} en el aparato.\n\n${tablaPoe()}`,
      };
    },
  },

  wifi: {
    label: 'Wi-Fi',
    make(rng) {
      const w = pick(rng, WIFI);
      if (rng() < 0.5) {
        const choices = shuffle([w.std, ...shuffle([...WIFI.filter((x) => x !== w).map((x) => x.std), ...SEÑUELOS_WIFI], rng).slice(0, 3)], rng).map((s) => `IEEE ${s}`);
        return {
          prompt: `El estándar que se vende como **${w.gen}** es:`,
          choices,
          fields: [{ key: 'std', label: 'Estándar', type: 'choice', answer: `IEEE ${w.std}` }],
          explain: `**${w.gen}** es **IEEE ${w.std}** (${w.bands}).\n\n${tablaWifi()}`,
        };
      }
      return {
        prompt: `¿Con qué nombre comercial se conoce el estándar **IEEE ${w.std}**?`,
        choices: WIFI.map((x) => x.gen),
        fields: [{ key: 'gen', label: 'Nombre', type: 'choice', answer: w.gen }],
        explain: `**IEEE ${w.std}** es **${w.gen}** (${w.bands}).\n\n${tablaWifi()}`,
      };
    },
  },

  cableado: {
    label: 'cable y transceptores',
    make(rng) {
      if (rng() < 0.6) {
        const [vel, m, cat] = pick(rng, ENLACES);
        return {
          prompt: `Hay que tender un enlace Ethernet de cobre de **${vel}** con un tramo de **${m} m**. Según ANSI/TIA-568, ¿qué categoría de cable es la **mínima**?`,
          choices: CATEGORIAS.map((c) => c.name),
          fields: [{ key: 'cat', label: 'Categoría', type: 'choice', answer: cat }],
          explain: `Hace falta **${cat}**: ${CATEGORIAS.find((c) => c.name === cat).note}.\n\n${tablaCat()}\n\nLas categorías 7 y 7A son de la norma internacional ISO/IEC 11801, no de TIA-568, y tampoco pasan de 10 Gbps en Ethernet.`,
        };
      }
      const t = pick(rng, TRANSCEPTORES);
      // Cuatro opciones: la buena y tres de las demás.
      const cuatro = shuffle([t, ...shuffle(TRANSCEPTORES.filter((x) => x !== t), rng).slice(0, 3)], rng);
      if (rng() < 0.5) {
        return {
          prompt: `¿Qué velocidad se asocia al formato de transceptor **${t.name}**?`,
          choices: cuatro.map((x) => x.speed),
          fields: [{ key: 'v', label: 'Velocidad', type: 'choice', answer: t.speed }],
          explain: `**${t.name}**: ${t.speed}. La «Q» (*quad*) significa que agrupa **cuatro canales**: QSFP+ son 4 × 10 = 40 Gbps y QSFP28, 4 × 25 = 100 Gbps.\n\n${tablaSfp()}`,
        };
      }
      return {
        prompt: `Necesitas un enlace de **${t.speed}** en un puerto de switch con transceptor enchufable. ¿Qué formato corresponde a esa velocidad?`,
        choices: cuatro.map((x) => x.name),
        fields: [{ key: 'f', label: 'Formato', type: 'choice', answer: t.name }],
        explain: `Para ${t.speed}, **${t.name}**.\n\n${tablaSfp()}`,
      };
    },
  },
};
