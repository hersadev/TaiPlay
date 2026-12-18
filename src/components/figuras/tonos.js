// Colores de los dibujos de las fichas (ver base.jsx), como clases de
// Tailwind sobre las variables del tema: cada figura cambia sola entre el
// tema de noche y el de día. Las clases se escriben enteras (nada de
// `fill-${tono}`) para que Tailwind las vea.

export const TONOS = {
  gris: { caja: 'fill-gray-850 stroke-gray-600', texto: 'fill-gray-100', linea: 'stroke-gray-500', punta: 'fill-gray-500' },
  amarillo: { caja: 'fill-yellow-900/40 stroke-yellow-500', texto: 'fill-yellow-200', linea: 'stroke-yellow-500', punta: 'fill-yellow-500' },
  verde: { caja: 'fill-green-900/50 stroke-green-500', texto: 'fill-green-200', linea: 'stroke-green-500', punta: 'fill-green-500' },
  azul: { caja: 'fill-blue-900/60 stroke-blue-400', texto: 'fill-blue-200', linea: 'stroke-blue-400', punta: 'fill-blue-400' },
  morado: { caja: 'fill-purple-900/50 stroke-purple-400', texto: 'fill-purple-200', linea: 'stroke-purple-400', punta: 'fill-purple-400' },
  rojo: { caja: 'fill-red-900/40 stroke-red-400', texto: 'fill-red-200', linea: 'stroke-red-400', punta: 'fill-red-400' },
  naranja: { caja: 'fill-orange-900/40 stroke-orange-400', texto: 'fill-orange-300', linea: 'stroke-orange-400', punta: 'fill-orange-400' },
  tenue: { caja: 'fill-gray-900 stroke-gray-700', texto: 'fill-gray-400', linea: 'stroke-gray-600', punta: 'fill-gray-600' },
};
