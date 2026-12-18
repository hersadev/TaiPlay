// Figuras de bases de datos (temas 1 y 3 del bloque III).
import { Caja, Linea, Texto } from './base';

// ── Modelo en estrella (Kimball) ─────────────────────────────────────────
export function Estrella() {
  return (
    <>
      <Linea x1={235} y1={85} x2={235} y2={50} />
      <Linea x1={170} y1={130} x2={120} y2={130} />
      <Linea x1={235} y1={175} x2={235} y2={215} />
      <Linea x1={300} y1={130} x2={350} y2={130} />
      <Linea x1={405} y1={150} x2={405} y2={215} tono="morado" discontinua />

      <Caja x={170} y={85} w={130} h={90} tono="amarillo" />
      <Texto x={235} y={106} tono="amarillo" peso={700}>
        Ventas
      </Texto>
      <Texto x={235} y={122} tono="tenue" fs={10}>
        tabla de hechos
      </Texto>
      <Texto x={235} y={152} fs={11}>
        {'importe\ncantidad'}
      </Texto>

      <Caja x={180} y={10} w={110} h={40} tono="azul" sub="dimensión">
        Tiempo
      </Caja>
      <Caja x={10} y={110} w={110} h={40} tono="azul" sub="dimensión">
        Producto
      </Caja>
      <Caja x={180} y={215} w={110} h={40} tono="azul" sub="dimensión">
        Territorio
      </Caja>
      <Caja x={350} y={110} w={110} h={40} tono="azul" sub="dimensión">
        Cliente
      </Caja>
      <Caja x={350} y={215} w={110} h={40} tono="morado" discontinua sub="outrigger">
        Fecha de alta
      </Caja>
    </>
  );
}

// ── JOIN ─────────────────────────────────────────────────────────────────
const R = 40;
const CY = 78;
const D = 22; // distancia del centro de cada círculo al centro del panel
const MARCADO = 'fill-yellow-500/40';
const BORDE = 'stroke-gray-500';

// Lente de la intersección: dos arcos que se cortan en x = cx.
function Lente({ cx }) {
  const h = Math.sqrt(R * R - D * D);
  return <path d={`M ${cx} ${CY - h} A ${R} ${R} 0 0 1 ${cx} ${CY + h} A ${R} ${R} 0 0 1 ${cx} ${CY - h} Z`} className={MARCADO} />;
}

function Circulos({ cx }) {
  return (
    <>
      <circle cx={cx - D} cy={CY} r={R} fill="none" strokeWidth={1.5} className={BORDE} />
      <circle cx={cx + D} cy={CY} r={R} fill="none" strokeWidth={1.5} className={BORDE} />
    </>
  );
}

function Panel({ cx, titulo, texto, izq = cx - 30, der = cx + 30, children }) {
  return (
    <g>
      <Texto x={cx} y={16} tono="amarillo" fs={12} peso={700} className="font-mono">
        {titulo}
      </Texto>
      {children}
      <Texto x={izq} y={132} tono="tenue" fs={10}>
        Alumno
      </Texto>
      <Texto x={der} y={132} tono="tenue" fs={10}>
        Matrícula
      </Texto>
      <Texto x={cx} y={158} fs={11}>
        {texto}
      </Texto>
    </g>
  );
}

export function Joins() {
  const izq = [50, 78, 106];
  const der = [62, 94];
  const cx = 400;
  return (
    <>
      <Panel cx={80} titulo="INNER JOIN" texto="solo las filas con pareja">
        <Lente cx={80} />
        <Circulos cx={80} />
      </Panel>
      <Panel cx={240} titulo="LEFT JOIN" texto="toda la izquierda (+ NULL)">
        <circle cx={240 - D} cy={CY} r={R} className={MARCADO} />
        <Circulos cx={240} />
      </Panel>
      <Panel cx={cx} titulo="CROSS JOIN" texto="todas con todas: 3 × 2" izq={cx - 40} der={cx + 40}>
        {izq.flatMap((ya) => der.map((yb) => <Linea key={`${ya}-${yb}`} x1={cx - 40} y1={ya} x2={cx + 40} y2={yb} tono="tenue" grosor={1.2} />))}
        {izq.map((y) => (
          <circle key={y} cx={cx - 40} cy={y} r={6} strokeWidth={1.5} className="fill-blue-900 stroke-blue-400" />
        ))}
        {der.map((y) => (
          <circle key={y} cx={cx + 40} cy={y} r={6} strokeWidth={1.5} className="fill-green-900 stroke-green-500" />
        ))}
      </Panel>
    </>
  );
}
