// Figura de una ficha o lección: el dibujo en SVG con su pie. Los textos
// (descripción y pie) están en data/figuras.js; los dibujos, en esta carpeta.
import { FIGURAS } from '../../data/figuras';
import { ListasEnlazadas, PilaCola, ArbolRecorridos, Complejidad, HashColision } from './datos';
import { VonNeumann, JerarquiaMemoria, EstadosProceso } from './sistemas';
import { Estrella, Joins } from './bbdd';
import { Raid, FirmaDigital, OsiTcpip } from './redes';

// Cada dibujo con el tamaño de su lienzo (viewBox).
const DIBUJOS = {
  'listas-enlazadas': { w: 460, h: 240, Dibujo: ListasEnlazadas },
  'pila-cola': { w: 460, h: 242, Dibujo: PilaCola },
  'arbol-recorridos': { w: 460, h: 292, Dibujo: ArbolRecorridos },
  complejidad: { w: 480, h: 258, Dibujo: Complejidad },
  'hash-colision': { w: 460, h: 200, Dibujo: HashColision },
  'von-neumann': { w: 480, h: 270, Dibujo: VonNeumann },
  'jerarquia-memoria': { w: 460, h: 252, Dibujo: JerarquiaMemoria },
  'estados-proceso': { w: 480, h: 214, Dibujo: EstadosProceso },
  estrella: { w: 470, h: 262, Dibujo: Estrella },
  joins: { w: 480, h: 172, Dibujo: Joins },
  raid: { w: 480, h: 215, Dibujo: Raid },
  'firma-digital': { w: 470, h: 300, Dibujo: FirmaDigital },
  'osi-tcpip': { w: 480, h: 294, Dibujo: OsiTcpip },
};

export default function Figura({ id }) {
  const textos = FIGURAS[id];
  const dibujo = DIBUJOS[id];
  if (!textos || !dibujo) {
    if (import.meta.env.DEV) console.warn(`Figura sin dibujo o sin textos: ${id}`);
    return null;
  }
  const { w, h, Dibujo } = dibujo;
  return (
    <figure className="rounded-xl border border-gray-700 bg-gray-900 p-2 sm:p-4">
      {/* En un móvil el dibujo no baja de 400 px, para que su letra se lea:
          si no cabe, se desliza en horizontal dentro del marco, como las tablas. */}
      <div className="overflow-x-auto">
        <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={textos.alt} className="mx-auto block h-auto w-full" style={{ minWidth: 400, maxWidth: w * 1.3 }}>
          <Dibujo />
        </svg>
      </div>
      <figcaption className="mt-2 px-1 sm:mt-3 sm:px-0 text-sm leading-snug text-gray-400">{textos.pie}</figcaption>
    </figure>
  );
}
