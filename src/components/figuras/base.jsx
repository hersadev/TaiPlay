// Piezas de los dibujos de las fichas: cajas, textos y flechas en SVG.
// Los colores van como clases de Tailwind sobre las variables del tema, así
// que cada figura cambia sola entre el tema de noche y el de día. Las clases
// están en tonos.js.
import { TONOS } from './tonos';

// Texto; `\n` parte en líneas centradas en vertical sobre `y`.
export function Texto({ x, y, children, tono = 'gris', fs = 13, anchor = 'middle', peso, className = '', ...rest }) {
  const lineas = String(children).split('\n');
  const alto = fs * 1.2;
  const y0 = y - ((lineas.length - 1) * alto) / 2;
  return (
    <text x={x} textAnchor={anchor} fontSize={fs} fontWeight={peso} dominantBaseline="central" className={`${TONOS[tono].texto} ${className}`} {...rest}>
      {lineas.map((l, i) => (
        <tspan key={i} x={x} y={y0 + i * alto}>
          {l}
        </tspan>
      ))}
    </text>
  );
}

// Caja con una etiqueta centrada (y, si se da, una segunda línea más pequeña).
export function Caja({ x, y, w, h, tono = 'gris', r = 6, children, sub, fs = 13, discontinua, peso = 600 }) {
  const cy = y + h / 2;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={r} strokeWidth={1.5} strokeDasharray={discontinua ? '5 4' : undefined} className={TONOS[tono].caja} />
      {children != null && (
        <Texto x={x + w / 2} y={sub ? cy - fs * 0.55 : cy} tono={tono} fs={fs} peso={peso}>
          {children}
        </Texto>
      )}
      {sub && (
        <Texto x={x + w / 2} y={cy + fs * 0.65} tono="tenue" fs={fs - 2}>
          {sub}
        </Texto>
      )}
    </g>
  );
}

// Flecha por una línea quebrada de puntos [[x, y], …]; la punta va en el
// último (y en el primero si es doble).
export function Flecha({ puntos, tono = 'gris', doble = false, discontinua = false, grosor = 1.6 }) {
  const punta = ([x1, y1], [x2, y2]) => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const l = 8;
    const p = (d) => `${x2 - l * Math.cos(a + d)},${y2 - l * Math.sin(a + d)}`;
    return <polygon points={`${x2},${y2} ${p(0.42)} ${p(-0.42)}`} className={TONOS[tono].punta} />;
  };
  // La línea se acorta un poco en los extremos con punta, para que no asome.
  const recorta = ([x1, y1], [x2, y2], d = 6) => {
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    return [x2 - ((x2 - x1) / len) * d, y2 - ((y2 - y1) / len) * d];
  };
  const n = puntos.length;
  const trazo = puntos.slice();
  trazo[n - 1] = recorta(puntos[n - 2], puntos[n - 1]);
  if (doble) trazo[0] = recorta(puntos[1], puntos[0]);
  return (
    <g>
      <polyline
        points={trazo.map((p) => p.join(',')).join(' ')}
        fill="none"
        strokeWidth={grosor}
        strokeLinejoin="round"
        strokeDasharray={discontinua ? '5 4' : undefined}
        className={TONOS[tono].linea}
      />
      {punta(puntos[n - 2], puntos[n - 1])}
      {doble && punta(puntos[1], puntos[0])}
    </g>
  );
}

// Línea sin punta.
export function Linea({ x1, y1, x2, y2, tono = 'gris', grosor = 1.5, discontinua }) {
  return <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={grosor} strokeDasharray={discontinua ? '5 4' : undefined} className={TONOS[tono].linea} />;
}
