// Figuras de arquitectura y sistemas operativos (temas 1 y 4 del bloque II).
import { Caja, Flecha, Linea, Texto } from './base';
import { TONOS } from './tonos';

// ── Arquitectura de Von Neumann ──────────────────────────────────────────
export function VonNeumann() {
  return (
    <>
      <Caja x={10} y={10} w={200} h={150} tono="amarillo" />
      <Texto x={110} y={26} tono="amarillo" peso={700}>
        CPU
      </Texto>
      <Caja x={22} y={42} w={176} h={32} fs={12}>
        Unidad de control
      </Caja>
      <Caja x={22} y={82} w={84} h={32} fs={12}>
        ALU
      </Caja>
      <Caja x={114} y={82} w={84} h={32} fs={12}>
        Registros
      </Caja>
      <Texto x={156} y={130} tono="tenue" fs={10}>
        PC · IR · MAR · MDR
      </Texto>

      <Caja x={230} y={10} w={120} h={150} tono="azul" />
      <Texto x={290} y={26} tono="azul" peso={700}>
        Memoria
      </Texto>
      <Caja x={242} y={42} w={96} h={50} fs={12} sub="instrucciones">
        Programa
      </Caja>
      <Caja x={242} y={100} w={96} h={50} fs={12}>
        Datos
      </Caja>

      <Caja x={370} y={10} w={100} h={150} tono="verde" />
      <Texto x={420} y={26} tono="verde" peso={700}>
        E/S
      </Texto>
      <Texto x={420} y={72} fs={12} peso={600}>
        {'Entrada\ny salida'}
      </Texto>
      <Texto x={420} y={122} tono="tenue" fs={10}>
        {'periféricos:\nteclado, disco,\nred…'}
      </Texto>

      <Caja x={10} y={190} w={460} h={70} tono="tenue" />
      {[
        ['bus de datos', 206],
        ['bus de direcciones', 225],
        ['bus de control', 244],
      ].map(([nombre, y]) => (
        <g key={nombre}>
          <Texto x={20} y={y} anchor="start" fs={11}>
            {nombre}
          </Texto>
          <Linea x1={150} y1={y} x2={460} y2={y} grosor={2} />
        </g>
      ))}
      {[110, 290, 420].map((x) => (
        <Flecha key={x} puntos={[[x, 160], [x, 190]]} doble />
      ))}
      <Texto x={118} y={176} anchor="start" tono="rojo" fs={10} peso={600}>
        cuello de botella
      </Texto>
    </>
  );
}

// ── Jerarquía de memoria ─────────────────────────────────────────────────
const NIVELES = [
  ['Registros', 'rojo'],
  ['Caché L1', 'naranja'],
  ['Caché L2', 'naranja'],
  ['Caché L3', 'amarillo'],
  ['RAM (memoria principal)', 'verde'],
  ['Disco (SSD, HDD)', 'azul'],
];

export function JerarquiaMemoria() {
  const top = 16;
  const alto = 38;
  const media = (y) => 34 + (126 * (y - top)) / (alto * NIVELES.length);
  return (
    <>
      {NIVELES.map(([nombre, tono], i) => {
        const ya = top + i * alto;
        const yb = ya + alto - 3;
        const [a, b] = [media(ya), media(yb)];
        return (
          <g key={nombre}>
            <polygon points={`${230 - a},${ya} ${230 + a},${ya} ${230 + b},${yb} ${230 - b},${yb}`} strokeWidth={1.5} strokeLinejoin="round" className={TONOS[tono].caja} />
            <Texto x={230} y={(ya + yb) / 2} tono={tono} fs={12} peso={600}>
              {nombre}
            </Texto>
          </g>
        );
      })}
      <Flecha puntos={[[58, 236], [58, 20]]} tono="rojo" />
      <Texto x={42} y={128} tono="rojo" fs={11} transform="rotate(-90 42 128)">
        más rápida, pequeña y cara
      </Texto>
      <Flecha puntos={[[402, 20], [402, 236]]} tono="azul" />
      <Texto x={418} y={128} tono="azul" fs={11} transform="rotate(90 418 128)">
        más lenta, grande y barata
      </Texto>
    </>
  );
}

// ── Estados de un proceso ────────────────────────────────────────────────
export function EstadosProceso() {
  const nota = (x, y, texto, anchor = 'middle') => (
    <Texto x={x} y={y} anchor={anchor} tono="tenue" fs={10}>
      {texto}
    </Texto>
  );
  return (
    <>
      <Caja x={10} y={50} w={80} h={34}>
        Nuevo
      </Caja>
      <Caja x={130} y={50} w={80} h={34} tono="amarillo">
        Listo
      </Caja>
      <Caja x={250} y={50} w={90} h={34} tono="verde">
        Ejecución
      </Caja>
      <Caja x={385} y={50} w={85} h={34}>
        Terminado
      </Caja>
      <Caja x={185} y={170} w={110} h={34} tono="rojo">
        Bloqueado
      </Caja>

      <Flecha puntos={[[90, 67], [130, 67]]} />
      <Flecha puntos={[[210, 60], [250, 60]]} tono="verde" />
      {nota(230, 36, 'lo elige el planificador')}
      <Flecha puntos={[[250, 76], [210, 76]]} tono="amarillo" />
      {nota(240, 100, 'se acaba su quantum')}
      <Flecha puntos={[[300, 84], [270, 170]]} tono="rojo" />
      {nota(294, 130, 'espera una E/S', 'start')}
      <Flecha puntos={[[210, 170], [180, 84]]} tono="amarillo" />
      {nota(186, 130, 'termina la E/S', 'end')}
      <Flecha puntos={[[340, 67], [385, 67]]} />
    </>
  );
}
