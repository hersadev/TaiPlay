// Texto enriquecido mínimo para lecciones, fichas y enunciados:
//   párrafos separados por línea en blanco, «## » subtítulo, «- » lista,
//   «1. » lista numerada, tablas «| a | b |» (la segunda fila |---| separa
//   la cabecera), ``` bloque de código ```, y en línea `código`, **negrita**
//   y *cursiva*. Una línea «!figura id» sola pone un dibujo (data/figuras.js).
//   Las siglas del glosario (data/siglas.js) se pueden pulsar para ver qué
//   significan, salvo dentro del código o con siglas={false}: en los
//   enunciados de las preguntas, donde la explicación podría dar la respuesta.

import { Fragment } from 'react';
import { partirSiglas } from '../../data/siglas';
import Sigla from './Sigla';
import Figura from '../figuras/Figura';
import { blocks, INLINE } from '../../utils/richtext.js';

function texto(p, key, siglas) {
  if (!siglas) return p;
  const trozos = partirSiglas(p);
  if (trozos.length === 1 && typeof trozos[0] === 'string') return p;
  return (
    <Fragment key={key}>
      {trozos.map((t, i) => (typeof t === 'string' ? t : <Sigla key={i} sigla={t.sigla} />))}
    </Fragment>
  );
}

function inline(text, keyBase, siglas) {
  const parts = text.split(INLINE);
  return parts.map((p, i) => {
    const key = `${keyBase}-${i}`;
    if (p.startsWith('`') && p.endsWith('`') && p.length > 1)
      return (
        <code key={key} className="rounded bg-gray-800 px-1 py-0.5 font-mono text-[0.92em] text-yellow-300">
          {p.slice(1, -1)}
        </code>
      );
    // La negrita y la cursiva pueden llevar código dentro (**`pom.xml`**).
    if (p.startsWith('**') && p.endsWith('**'))
      return (
        <strong key={key} className="font-semibold text-gray-100">
          {inline(p.slice(2, -2), key, siglas)}
        </strong>
      );
    if (p.startsWith('*') && p.endsWith('*') && p.length > 2) return <em key={key}>{inline(p.slice(1, -1), key, siglas)}</em>;
    return texto(p, key, siglas);
  });
}

export default function RichText({ text, className = '', siglas = true }) {
  return (
    <div className={`space-y-3 break-words leading-relaxed text-gray-200 ${className}`}>
      {blocks(text).map((b, i) => {
        if (b.type === 'h') return <h3 key={i} className="pt-2 text-base font-semibold text-yellow-400">{b.text}</h3>;
        if (b.type === 'figura') return <Figura key={i} id={b.id} />;
        if (b.type === 'code')
          return (
            <pre key={i} className="overflow-x-auto rounded-md bg-gray-950 p-3 font-mono text-sm leading-snug text-green-300">
              {b.text}
            </pre>
          );
        if (b.type === 'table')
          return (
            <div key={i} className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr>
                    {b.head.map((c, j) => (
                      <th key={j} className="border-b border-gray-600 px-2 py-1.5 text-left font-semibold text-gray-100">
                        {inline(c, `${i}-h${j}`, siglas)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {b.rows.map((r, j) => (
                    <tr key={j} className="border-b border-gray-800">
                      {r.map((c, k) => (
                        <td key={k} className="px-2 py-1.5 align-top">
                          {inline(c, `${i}-${j}-${k}`, siglas)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        if (b.type === 'ol')
          return (
            <ol key={i} className="list-decimal space-y-1.5 pl-6 marker:text-yellow-400">
              {b.items.map((it, j) => (
                <li key={j}>{inline(it.text, `${i}-${j}`, siglas)}</li>
              ))}
            </ol>
          );
        if (b.type === 'ul')
          return (
            <ul key={i} className="space-y-1.5">
              {b.items.map((it, j) => (
                <li key={j} className={`flex gap-2 ${it.nested ? 'ml-6' : ''}`}>
                  <span className="mt-[0.6em] h-1.5 w-1.5 shrink-0 rounded-full bg-yellow-400/70" />
                  <span className="min-w-0">{inline(it.text, `${i}-${j}`, siglas)}</span>
                </li>
              ))}
            </ul>
          );
        return <p key={i}>{inline(b.text, i, siglas)}</p>;
      })}
    </div>
  );
}
