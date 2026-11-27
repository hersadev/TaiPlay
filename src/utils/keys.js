// Atajos de teclado, sin React para poder probarlos.

// «1»-«4» o «a»-«d» (también en mayúscula) → índice de la opción; -1 si no.
export function optionIndex(key) {
  const k = String(key).toLowerCase();
  const i = '1234'.indexOf(k);
  if (i >= 0 && k.length === 1) return i;
  const j = 'abcd'.indexOf(k);
  return j >= 0 && k.length === 1 ? j : -1;
}

// Si la tecla no es para nosotros: se está escribiendo (campos de texto,
// editores), se combina con Ctrl/Cmd/Alt (atajos del navegador) o es
// Intro/Espacio sobre un botón o enlace, que ya los pulsa el navegador.
export function ignoreKey(e) {
  if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return true;
  const t = e.target;
  const tag = t?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || t?.isContentEditable) return true;
  if ((e.key === 'Enter' || e.key === ' ') && (tag === 'BUTTON' || tag === 'A' || tag === 'SUMMARY')) return true;
  return false;
}
