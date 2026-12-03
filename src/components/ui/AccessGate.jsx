import { useEffect, useState } from 'react';
import { SERVIDOR } from '../../data/servidor';
import { esCodigo } from '../../utils/acceso';
import { useSincronizacion, arrancar, entrar } from '../../store/sincronizacion';
import Prompt from './Prompt';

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
      <form onSubmit={enviar} className="w-full max-w-sm rounded-2xl border border-gray-700 bg-gray-950 p-6 shadow-2xl">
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
            Para entrar necesitas un código de acceso. Si no lo tienes, pídeselo a quien te pasó el enlace. Entra con el mismo código en
            el móvil o en el ordenador y tendrás tu progreso en los dos.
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
    </div>
  );
}
