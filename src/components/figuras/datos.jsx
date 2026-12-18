// Figuras del tema 3 del bloque II: estructuras de datos y algoritmos.
import { Caja, Flecha, Linea, Texto } from './base';
import { TONOS } from './tonos';

// ── Listas enlazadas ─────────────────────────────────────────────────────
// Casilla de puntero: un punto si apunta a algo, una barra si es nulo.
const Puntero = ({ x, y, w, h, nulo }) =>
  nulo ? <Linea x1={x + 4} y1={y + h - 4} x2={x + w - 4} y2={y + 4} tono="rojo" /> : <circle cx={x + w / 2} cy={y + h / 2} r={3} className={TONOS.gris.punta} />;

function NodoSimple({ x, y, dato, nulo }) {
  return (
    <g>
      <Caja x={x} y={y} w={90} h={34} tono="azul" />
      <Linea x1={x + 60} y1={y} x2={x + 60} y2={y + 34} tono="azul" />
      <Texto x={x + 30} y={y + 17} tono="azul" peso={600}>
        {dato}
      </Texto>
      <Puntero x={x + 60} y={y} w={30} h={34} nulo={nulo} />
    </g>
  );
}

function NodoDoble({ x, y, dato, primero, ultimo }) {
  return (
    <g>
      <Caja x={x} y={y} w={110} h={34} tono="azul" />
      <Linea x1={x + 28} y1={y} x2={x + 28} y2={y + 34} tono="azul" />
      <Linea x1={x + 82} y1={y} x2={x + 82} y2={y + 34} tono="azul" />
      <Texto x={x + 55} y={y + 17} tono="azul" peso={600}>
        {dato}
      </Texto>
      {primero ? <Puntero x={x} y={y} w={28} h={34} nulo /> : <circle cx={x + 14} cy={y + 23} r={3} className={TONOS.gris.punta} />}
      {ultimo ? <Puntero x={x + 82} y={y} w={28} h={34} nulo /> : <circle cx={x + 96} cy={y + 11} r={3} className={TONOS.gris.punta} />}
    </g>
  );
}

export function ListasEnlazadas() {
  const xs = [80, 210, 340];
  const datos = ['A', 'B', 'C'];
  const fila = (y, texto) => (
    <Texto x={8} y={y + 17} anchor="start" tono="tenue" fs={12} peso={600}>
      {texto}
    </Texto>
  );
  return (
    <>
      {fila(14, 'Simple')}
      {xs.map((x, i) => (
        <NodoSimple key={x} x={x} y={14} dato={datos[i]} nulo={i === 2} />
      ))}
      {xs.slice(0, 2).map((x) => (
        <Flecha key={x} puntos={[[x + 75, 31], [x + 130, 31]]} />
      ))}

      {fila(92, 'Doble')}
      {xs.map((x, i) => (
        <NodoDoble key={x} x={x} y={92} dato={datos[i]} primero={i === 0} ultimo={i === 2} />
      ))}
      {xs.slice(0, 2).map((x) => (
        <g key={x}>
          <Flecha puntos={[[x + 96, 103], [x + 130, 103]]} />
          <Flecha puntos={[[x + 144, 115], [x + 110, 115]]} />
        </g>
      ))}

      {fila(170, 'Circular')}
      {xs.map((x, i) => (
        <NodoSimple key={x} x={x} y={170} dato={datos[i]} />
      ))}
      {xs.slice(0, 2).map((x) => (
        <Flecha key={x} puntos={[[x + 75, 187], [x + 130, 187]]} />
      ))}
      <Flecha puntos={[[415, 187], [442, 187], [442, 222], [125, 222], [125, 204]]} tono="amarillo" />
    </>
  );
}

// ── Pila y cola ──────────────────────────────────────────────────────────
export function PilaCola() {
  return (
    <>
      {/* Pila: un recipiente abierto por arriba */}
      <polyline points="60,40 60,190 160,190 160,40" fill="none" strokeWidth={2} className={TONOS.gris.linea} />
      <Caja x={68} y={154} w={84} h={30}>
        1
      </Caja>
      <Caja x={68} y={120} w={84} h={30}>
        2
      </Caja>
      <Caja x={68} y={86} w={84} h={30} tono="amarillo">
        3
      </Caja>
      <Flecha puntos={[[88, 10], [88, 80]]} tono="amarillo" />
      <Flecha puntos={[[132, 80], [132, 10]]} tono="amarillo" />
      <Texto x={82} y={28} anchor="end" fs={12} className="font-mono">
        push
      </Texto>
      <Texto x={138} y={28} anchor="start" fs={12} className="font-mono">
        pop
      </Texto>
      <Texto x={166} y={101} anchor="start" tono="tenue" fs={11}>
        cima
      </Texto>
      <Texto x={110} y={212} peso={700}>
        Pila (LIFO)
      </Texto>
      <Texto x={110} y={230} tono="tenue" fs={11}>
        sale el último que entró
      </Texto>

      {/* Cola: un tubo abierto por los dos extremos */}
      <Linea x1={255} y1={92} x2={405} y2={92} grosor={2} />
      <Linea x1={255} y1={132} x2={405} y2={132} grosor={2} />
      <Caja x={263} y={96} w={40} h={32} tono="verde">
        1
      </Caja>
      <Caja x={308} y={96} w={40} h={32}>
        2
      </Caja>
      <Caja x={353} y={96} w={40} h={32}>
        3
      </Caja>
      <Flecha puntos={[[452, 112], [400, 112]]} tono="verde" />
      <Flecha puntos={[[258, 112], [212, 112]]} tono="verde" />
      <Texto x={428} y={98} fs={12}>
        entra
      </Texto>
      <Texto x={234} y={98} fs={12}>
        sale
      </Texto>
      <Texto x={283} y={146} tono="tenue" fs={11}>
        frente
      </Texto>
      <Texto x={373} y={146} tono="tenue" fs={11}>
        final
      </Texto>
      <Texto x={335} y={212} peso={700}>
        Cola (FIFO)
      </Texto>
      <Texto x={335} y={230} tono="tenue" fs={11}>
        sale el primero que entró
      </Texto>
    </>
  );
}

// ── Árbol binario de búsqueda y sus recorridos ───────────────────────────
const NODOS = {
  50: [230, 32],
  30: [130, 92],
  70: [330, 92],
  20: [75, 150],
  40: [185, 150],
  60: [275, 150],
  80: [385, 150],
};
const ARISTAS = [
  [50, 30],
  [50, 70],
  [30, 20],
  [30, 40],
  [70, 60],
  [70, 80],
];
const RECORRIDOS = [
  ['Preorden', 'raíz → izq. → der.', '50 30 20 40 70 60 80'],
  ['Inorden', 'izq. → raíz → der.', '20 30 40 50 60 70 80'],
  ['Postorden', 'izq. → der. → raíz', '20 40 30 60 80 70 50'],
  ['En anchura', 'por niveles', '50 30 70 20 40 60 80'],
];

export function ArbolRecorridos() {
  return (
    <>
      {ARISTAS.map(([a, b]) => (
        <Linea key={b} x1={NODOS[a][0]} y1={NODOS[a][1]} x2={NODOS[b][0]} y2={NODOS[b][1]} />
      ))}
      {Object.entries(NODOS).map(([v, [x, y]]) => {
        const tono = v === '50' ? 'amarillo' : y === 150 ? 'verde' : 'azul';
        return (
          <g key={v}>
            <circle cx={x} cy={y} r={17} className="fill-gray-900" />
            <circle cx={x} cy={y} r={17} strokeWidth={1.5} className={TONOS[tono].caja} />
            <Texto x={x} y={y} tono={tono} peso={600}>
              {v}
            </Texto>
          </g>
        );
      })}
      <Texto x={205} y={32} anchor="end" tono="tenue" fs={11}>
        raíz
      </Texto>
      <Texto x={75} y={180} tono="tenue" fs={11}>
        hoja
      </Texto>
      <Texto x={450} y={32} anchor="end" tono="tenue" fs={11}>
        {'izq. < nodo < der.'}
      </Texto>
      <Linea x1={10} y1={194} x2={450} y2={194} tono="tenue" />
      {RECORRIDOS.map(([nombre, regla, orden], i) => {
        const y = 210 + i * 24;
        const tono = nombre === 'Inorden' ? 'amarillo' : 'gris';
        return (
          <g key={nombre}>
            <Texto x={12} y={y} anchor="start" fs={12} peso={600} tono={tono}>
              {nombre}
            </Texto>
            <Texto x={100} y={y} anchor="start" fs={11} tono="tenue">
              {regla}
            </Texto>
            <Texto x={450} y={y} anchor="end" fs={13} tono={tono} className="font-mono">
              {orden}
            </Texto>
          </g>
        );
      })}
    </>
  );
}

// ── Complejidad: cómo crece cada O ───────────────────────────────────────
const X0 = 50;
const X1 = 400;
const YB = 230;
const YT = 20;
const NMAX = 16;
const VMAX = 40;
const px = (n) => X0 + ((n - 1) / (NMAX - 1)) * (X1 - X0); // n = 1 en el eje
const py = (v) => YB - (v / VMAX) * (YB - YT);
const log2 = Math.log2;
const CURVAS = [
  { f: () => 1, tono: 'verde', label: 'O(1)' },
  { f: (n) => log2(n), tono: 'azul', label: 'O(log n)' },
  { f: (n) => n, tono: 'amarillo', label: 'O(n)' },
  { f: (n) => n * log2(n), tono: 'naranja', label: 'O(n log n)' },
  { f: (n) => n * n, tono: 'rojo', label: 'O(n²)' },
];

// Puntos de la curva hasta que se sale por arriba (cortada justo en el borde).
function trazo(f) {
  const pts = [];
  for (let n = 1; n <= NMAX; n += 0.125) {
    const v = f(n);
    if (v > VMAX) {
      const [n0, v0] = pts[pts.length - 1];
      const t = (VMAX - v0) / (v - v0);
      pts.push([n0 + t * (n - n0), VMAX]);
      return { pts, sale: true };
    }
    pts.push([n, v]);
  }
  return { pts, sale: false };
}

export function Complejidad() {
  return (
    <>
      <Flecha puntos={[[X0, YB], [X0, YT - 8]]} tono="tenue" />
      <Flecha puntos={[[X0, YB], [X1 + 4, YB]]} tono="tenue" />
      <Texto x={X1} y={248} anchor="end" tono="tenue" fs={11}>
        tamaño de los datos (n)
      </Texto>
      <Texto x={30} y={125} tono="tenue" fs={11} transform={`rotate(-90 30 125)`}>
        operaciones
      </Texto>
      {CURVAS.map(({ f, tono, label }) => {
        const { pts, sale } = trazo(f);
        const [nf, vf] = pts[pts.length - 1];
        return (
          <g key={label}>
            <polyline points={pts.map(([n, v]) => `${px(n)},${py(v)}`).join(' ')} fill="none" strokeWidth={2.5} strokeLinecap="round" className={TONOS[tono].linea} />
            <Texto x={sale ? px(nf) + 4 : X1 + 8} y={sale ? 12 : py(vf) - (label === 'O(1)' ? 3 : 0)} anchor="start" tono={tono} fs={12} peso={600} className="font-mono">
              {label}
            </Texto>
          </g>
        );
      })}
    </>
  );
}

// ── Tabla hash con una colisión ──────────────────────────────────────────
export function HashColision() {
  const celdas = [0, 1, 2, 3, 4];
  const contenido = { 1: ['Ana', 'naranja'], 3: ['Luis', 'gris'] };
  return (
    <>
      <Texto x={45} y={15} tono="tenue" fs={11}>
        claves
      </Texto>
      <Caja x={10} y={30} w={70} h={30} tono="naranja">
        Ana
      </Caja>
      <Caja x={10} y={92} w={70} h={30}>
        Luis
      </Caja>
      <Caja x={10} y={154} w={70} h={30} tono="naranja">
        Eva
      </Caja>
      <Flecha puntos={[[80, 45], [120, 94]]} tono="naranja" />
      <Flecha puntos={[[80, 107], [120, 107]]} />
      <Flecha puntos={[[80, 169], [120, 120]]} tono="naranja" />
      <Caja x={120} y={82} w={90} h={50} tono="amarillo" sub="función hash">
        h(clave)
      </Caja>
      <Flecha puntos={[[210, 100], [280, 76]]} tono="naranja" />
      <Flecha puntos={[[210, 114], [280, 144]]} />

      <Texto x={315} y={12} tono="tenue" fs={11}>
        tabla
      </Texto>
      {celdas.map((i) => {
        const y = 25 + i * 34;
        const [texto, tono] = contenido[i] ?? [null, 'tenue'];
        return (
          <g key={i}>
            <Caja x={280} y={y} w={70} h={34} r={0} tono={tono}>
              {texto}
            </Caja>
            <Texto x={286} y={y + 17} anchor="start" tono="tenue" fs={10} className="font-mono">
              {i}
            </Texto>
          </g>
        );
      })}
      <Flecha puntos={[[350, 76], [380, 76]]} tono="naranja" />
      <Caja x={380} y={59} w={70} h={34} tono="naranja">
        Eva
      </Caja>
      <Texto x={415} y={45} tono="rojo" fs={11} peso={600}>
        colisión
      </Texto>
    </>
  );
}
