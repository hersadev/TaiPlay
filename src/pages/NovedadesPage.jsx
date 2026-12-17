import { useState } from 'react';
import { href } from '../hooks/useRoute';
import { NOVEDADES, REVISADO, AMBITOS } from '../data/novedades.js';
import { findTema, temaLabel } from '../data/temario/index.js';
import RichText from '../components/ui/RichText';
import Prompt from '../components/ui/Prompt';

const fecha = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });

// Novedades normativas y técnicas que pueden caer en el próximo examen
// (data/novedades.js), de la más reciente a la más antigua, con el enlace al
// texto oficial y a la ficha donde están desarrolladas.
export default function NovedadesPage() {
  const [ambito, setAmbito] = useState('todo');
  const lista = NOVEDADES.filter((n) => ambito === 'todo' || n.ambito === ambito).sort((a, b) => b.fecha.localeCompare(a.fecha));

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Prompt cmd="cat novedades.txt" />
      <h1 className="mt-1 text-2xl font-bold text-gray-100 sm:text-3xl">Novedades que pueden caer</h1>
      <p className="mt-3 text-gray-300">
        Los tribunales suelen preguntar por las normas que han cambiado desde el último examen, y las preguntas de años anteriores
        no las recogen. Aquí están los cambios que afectan al programa, cada uno con lo que cambia, lo que es preguntable y el
        enlace al texto oficial y a la ficha donde se explica.
      </p>
      <p className="mt-2 text-sm text-gray-500">
        Última revisión: <span className="text-gray-300">{fecha(REVISADO)}</span>. Si una norma cambia después, tenlo en cuenta al
        estudiar: manda siempre el texto consolidado del BOE.
      </p>

      <div className="mt-6 flex flex-wrap gap-2" role="tablist">
        {[['todo', 'Todo'], ...AMBITOS].map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={ambito === id}
            onClick={() => setAmbito(id)}
            className={`rounded-full px-3 py-1 text-sm ${ambito === id ? 'bg-yellow-400 text-gray-950' : 'bg-gray-800 text-gray-300'}`}
          >
            {label}
          </button>
        ))}
      </div>

      <ol className="mt-4 space-y-4">
        {lista.map((n) => (
          <li key={n.titulo} className="rounded-xl border border-gray-700 bg-gray-900 p-5">
            <p className="text-xs uppercase tracking-wide text-gray-500">
              <time dateTime={n.fecha}>{fecha(n.fecha)}</time>
            </p>
            <h2 className="mt-1 text-lg font-semibold text-gray-100">{n.titulo}</h2>
            <p className="mt-1 text-sm">
              {n.url ? (
                <a href={n.url} target="_blank" rel="noreferrer" className="text-yellow-400 underline hover:text-yellow-300">
                  {n.norma}
                </a>
              ) : (
                <span className="text-gray-400">{n.norma}</span>
              )}
            </p>
            <RichText text={n.que} className="mt-3 text-sm" />
            <div className="mt-3 rounded-lg bg-gray-800/60 p-3 text-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">Qué te pueden preguntar</p>
              <RichText text={n.examen} className="mt-1" />
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {n.temas.map((id) => (
                <a
                  key={id}
                  href={href(`temario/${id}`)}
                  className="rounded-full bg-gray-800 px-3 py-1 text-xs text-gray-200 hover:bg-gray-700"
                  title={findTema(id)?.title}
                >
                  {temaLabel(id)}: {findTema(id)?.short}
                </a>
              ))}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
