// Recordatorio de los atajos de teclado (solo en pantallas grandes: en el
// móvil no hay teclado físico).
export default function KeyHints({ items }) {
  return (
    <p className="hidden flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 md:flex" aria-hidden="true">
      {items.map(([keys, label]) => (
        <span key={label}>
          {keys.map((k, i) => (
            <span key={k}>
              {i > 0 && ' '}
              <kbd className="rounded border border-gray-700 bg-gray-900 px-1.5 py-0.5 font-mono text-[11px] text-gray-300">{k}</kbd>
            </span>
          ))}{' '}
          {label}
        </span>
      ))}
    </p>
  );
}
