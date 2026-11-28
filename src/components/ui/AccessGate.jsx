import { useState } from 'react';
import { CODIGOS, CANAL_AVISOS } from '../../data/codigos';
import { hashCodigo, descifrarNombre, describirDispositivo, mensajeAviso } from '../../utils/acceso';
import { usuario } from '../../utils/usuario';
import { useProgress } from '../../store/progress';

// Pantalla de acceso: hasta que no se escribe un código válido no se ve la
// app. El hash aceptado se recuerda en este navegador y se vuelve a comprobar
// en cada visita, así que quitar un código de data/codigos.js corta el acceso.
const KEY = 'taiplay-acceso';
const VALIDOS = new Set(CODIGOS.map((c) => c.hash));

// Avisa por ntfy.sh de que un código se ha activado en este dispositivo. Si
// falla (sin conexión, ntfy caído) se pierde el aviso, pero se entra igual.
function avisar(codigo, hash) {
  const c = CODIGOS.find((x) => x.hash === hash);
  const nombre = c ? descifrarNombre(codigo, c.nombre, c.iv) : 'desconocido';
  const cuerpo = mensajeAviso(CANAL_AVISOS, nombre, describirDispositivo(navigator.userAgent), import.meta.env.DEV);
  fetch('https://ntfy.sh/', { method: 'POST', body: JSON.stringify(cuerpo), keepalive: true }).catch(() => {});
}

function leer() {
  try {
    return localStorage.getItem(KEY);
  } catch (_) {
    return null;
  }
}

function guardar(hash) {
  try {
    localStorage.setItem(KEY, hash);
  } catch (_) {}
}

export default function AccessGate({ children }) {
  const [ok, setOk] = useState(() => VALIDOS.has(leer()));
  const [codigo, setCodigo] = useState('');
  const [error, setError] = useState(false);
  const nombre = useProgress((s) => s.settings.nombre);

  if (ok) return children;

  const entrar = (e) => {
    e.preventDefault();
    const hash = hashCodigo(codigo);
    if (VALIDOS.has(hash)) {
      guardar(hash);
      avisar(codigo, hash);
      setOk(true);
    } else {
      setError(true);
    }
  };

  return (
    <div className="grid min-h-full place-items-center px-4 py-10">
      <form onSubmit={entrar} className="w-full max-w-sm rounded-2xl border border-gray-700 bg-gray-950 p-6 shadow-2xl">
        <p className="font-mono text-sm text-green-400">{usuario(nombre)}@taiplay:~$ ./acceso</p>
        <h1 className="mt-1 text-2xl font-bold text-gray-100">
          Tai<span className="text-yellow-400">Play</span>
        </h1>
        <p className="mt-3 text-sm text-gray-400">Para entrar necesitas un código de acceso. Si no lo tienes, pídeselo a quien te pasó el enlace.</p>
        <label htmlFor="codigo" className="mt-5 block text-sm font-semibold text-gray-300">
          Código
        </label>
        <input
          id="codigo"
          autoFocus
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          value={codigo}
          onChange={(e) => {
            setCodigo(e.target.value);
            setError(false);
          }}
          placeholder="TAI-XXXX-XXXX"
          aria-invalid={error}
          aria-describedby={error ? 'codigo-error' : undefined}
          className={`mt-1 w-full rounded-lg border bg-gray-900 px-3 py-2.5 font-mono uppercase tracking-wider text-gray-100 placeholder:text-gray-600 focus:outline-none ${
            error ? 'border-red-400' : 'border-gray-700 focus:border-yellow-400'
          }`}
        />
        {error && (
          <p id="codigo-error" role="alert" className="mt-2 text-sm text-red-400">
            Ese código no es válido.
          </p>
        )}
        <button
          type="submit"
          disabled={!codigo.trim()}
          className="mt-5 w-full rounded-lg bg-yellow-400 px-5 py-2.5 font-semibold text-gray-950 hover:bg-yellow-300 disabled:opacity-50"
        >
          Entrar
        </button>
      </form>
    </div>
  );
}
