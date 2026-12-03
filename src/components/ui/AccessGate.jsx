import { useEffect, useState } from 'react';
import { SERVIDOR } from '../../data/servidor';
import { esCodigo } from '../../utils/acceso';
import { useSincronizacion, arrancar, entrar } from '../../store/sincronizacion';
import RESUMEN from '../../data/resumen.json';
import Prompt from './Prompt';

// Lo que hay dentro, para quien llega con el enlace y aún no ha entrado.
// Las cifras salen de data/resumen.json, así que no se quedan viejas.
const LECCIONES = RESUMEN.rutas.reduce((n, t) => n + t.lecciones.length, 0);
const DENTRO = [
  {
    icon: '?',
    title: `${RESUMEN.preguntas} preguntas reales`,
    text: 'De los exámenes de las últimas convocatorias, con la respuesta de la plantilla oficial y explicadas una a una.',
  },
  {
    icon: '◎',
    title: `${LECCIONES} lecciones en ${RESUMEN.rutas.length} rutas`,
    text: 'De qué es un bit a redes, SQL o Docker, explicadas para quien parte de cero.',
  },
  {
    icon: '›_',
    title: 'Terminal Linux, switch Cisco, SQL y Git simulados',
    text: 'Practicas los comandos del supuesto en el navegador, sin instalar nada.',
  },
  {
    icon: '⏱',
    title: 'Supuestos y simulacros con reloj',
    text: 'Como el día del examen, con tu nota estimada al terminar.',
  },
  {
    icon: '⇄',
    title: 'Tu progreso en todos tus dispositivos',
    text: 'Entra con el mismo código en el móvil y en el ordenador y sigue donde lo dejaste.',
  },
];

// Pantalla de acceso: hasta que no se escribe un código válido no se ve la
// app. Lo comprueba el servidor (servidor/taiplay.gs) y, si vale, se recuerda
// en este navegador y sirve para guardar y traer el progreso. Si el código
// se da de baja en la hoja, se vuelve a pedir en la siguiente sincronización.
// Sin servidor configurado (data/servidor.js) se entra sin código.
export default function AccessGate({ children }) {
  const codigo = useSincronizacion((s) => s.codigo);
  const antiguo = useSincronizacion((s) => s.antiguo);
  const [texto, setTexto] = useState('');
  const [error, setError] = useState(null);
  const [comprobando, setComprobando] = useState(false);

  useEffect(() => {
    if (codigo) arrancar();
  }, [codigo]);

  if (!SERVIDOR || codigo) return children;

  const enviar = async (e) => {
    e.preventDefault();
    if (!esCodigo(texto)) {
      setError('Ese código no es válido.');
      return;
    }
    setComprobando(true);
    try {
      const r = await entrar(texto);
      if (r === 'codigo') setError('Ese código no es válido.');
      else if (r) setError('El servidor no ha podido comprobar el código. Inténtalo dentro de un rato.');
    } catch (_) {
      setError('No se ha podido comprobar el código. Revisa la conexión e inténtalo otra vez.');
    } finally {
      setComprobando(false);
    }
  };

  return (
    <div className="grid min-h-full place-items-center px-4 py-10">
      <div className="grid w-full max-w-4xl items-center gap-10 lg:grid-cols-[1fr_24rem]">
        <form onSubmit={enviar} className="mx-auto w-full max-w-sm rounded-2xl border border-gray-700 bg-gray-950 p-6 shadow-2xl lg:order-2">
          <Prompt cmd="./acceso" />
          <h1 className="mt-1 text-2xl font-bold text-gray-100">
            Tai<span className="text-yellow-400">Play</span>
          </h1>
          {antiguo ? (
            <p className="mt-3 text-sm text-gray-400">
              Ahora tu progreso se guarda con tu código, para que lo tengas en cualquier dispositivo. Escríbelo una vez más en este: no
              perderás nada de lo que llevas.
            </p>
          ) : (
            <p className="mt-3 text-sm text-gray-400">
              Para entrar necesitas un código de acceso. Si no lo tienes, pídeselo a quien te pasó el enlace.
            </p>
          )}
          <label htmlFor="codigo" className="mt-5 block text-sm font-semibold text-gray-300">
            Código
          </label>
          <input
            id="codigo"
            autoFocus
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value);
              setError(null);
            }}
            placeholder="TAI-XXXX-XXXX"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'codigo-error' : undefined}
            className={`mt-1 w-full rounded-lg border bg-gray-900 px-3 py-2.5 font-mono uppercase tracking-wider text-gray-100 placeholder:text-gray-600 focus:outline-none ${
              error ? 'border-red-400' : 'border-gray-700 focus:border-yellow-400'
            }`}
          />
          {error && (
            <p id="codigo-error" role="alert" className="mt-2 text-sm text-red-400">
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={!texto.trim() || comprobando}
            className="mt-5 w-full rounded-lg bg-yellow-400 px-5 py-2.5 font-semibold text-gray-950 hover:bg-yellow-300 disabled:opacity-50"
          >
            {comprobando ? 'Comprobando…' : 'Entrar'}
          </button>
        </form>
        <section className="mx-auto w-full max-w-sm lg:order-1 lg:max-w-none">
          <h2 className="text-2xl font-bold text-gray-100 sm:text-3xl">Prepara el TAI practicando, aunque partas de cero</h2>
          <p className="mt-2 text-gray-400">La oposición de Técnico Auxiliar de Informática del Estado, de la primera lección al simulacro.</p>
          <ul className="mt-6 space-y-4">
            {DENTRO.map((d) => (
              <li key={d.title} className="flex gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-gray-800 font-mono text-yellow-400" aria-hidden="true">
                  {d.icon}
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold text-gray-100">{d.title}</span>
                  <span className="block text-sm text-gray-400">{d.text}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
