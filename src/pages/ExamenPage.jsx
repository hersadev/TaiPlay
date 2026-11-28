import { useEffect, useMemo, useState } from 'react';
import { href } from '../hooks/useRoute';
import { useProgress } from '../store/progress';
import { CORTES, PENALIZACION, evaluarCortes, transformada } from '../engine/corte.js';

// «Cómo es el examen»: lo que alguien que empieza necesita saber de la
// oposición antes de estudiar. Los datos de la convocatoria salen de sus
// bases (BOE-A-2026-24839, anexo V: TAI ingreso libre); las notas de corte,
// de engine/corte.js. Al entrar, cuenta como leída en la ruta recomendada.

const BOE = 'https://www.boe.es/diario_boe/txt.php?id=BOE-A-2026-24839';
const num = (x, d = 2) => x.toLocaleString('es-ES', { maximumFractionDigits: d });

// Reparto medio de las 80 preguntas del cuestionario en los últimos exámenes
// (el mismo que usa el simulacro mezclado, engine/simulacro.js).
const BLOQUES = [
  { roman: 'I', title: 'Organización del Estado y Administración electrónica', temas: 9, preguntas: 21, supuesto: 'No entra' },
  { roman: 'II', title: 'Tecnología básica', temas: 6, preguntas: 14, supuesto: 'En los dos' },
  { roman: 'III', title: 'Desarrollo de sistemas', temas: 9, preguntas: 23, supuesto: 'El de desarrollo' },
  { roman: 'IV', title: 'Sistemas y comunicaciones', temas: 10, preguntas: 22, supuesto: 'El de sistemas' },
];

export default function ExamenPage() {
  const updateGuia = useProgress((s) => s.updateGuia);
  useEffect(() => {
    updateGuia({ examen: true });
  }, [updateGuia]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <p className="font-mono text-sm text-green-400">alumno@taiplay:~$ cat examen.txt</p>
      <h1 className="mt-1 text-2xl font-bold text-gray-100 sm:text-3xl">Cómo es el examen del TAI</h1>
      <p className="mt-3 text-gray-300">
        Antes de estudiar nada conviene saber cómo te van a medir, porque decide qué estudias primero y cómo respondes el día del
        examen. Todo lo de esta página sale de las{' '}
        <a href={BOE} target="_blank" rel="noreferrer" className="text-yellow-400 underline hover:text-yellow-300">
          bases de la convocatoria de 2026
        </a>{' '}
        (BOE del 26 de noviembre de 2026) y de las notas que ha publicado el INAP en las convocatorias anteriores.
      </p>

      <Seccion title="Qué es el TAI">
        <p>
          El <strong className="text-gray-100">Cuerpo de Técnicos Auxiliares de Informática de la Administración del Estado</strong>{' '}
          (TAI) es un cuerpo de funcionarios que trabaja en la informática de los ministerios y organismos públicos: puestos de usuario,
          servidores, redes, aplicaciones y bases de datos. Es del <strong className="text-gray-100">subgrupo C1</strong>, el que pide
          el título de Bachiller o de Técnico. Por eso se puede preparar partiendo de cero, sin carrera de informática.
        </p>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          <Dato label="Plazas en 2026 (ingreso libre)">
            <strong className="text-gray-100">1.103</strong>: 920 de acceso general y 183 reservadas para personas con una
            discapacidad igual o superior al 33 %.
          </Dato>
          <Dato label="Titulación">
            Bachiller o Técnico, o una superior. Basta con estar en condiciones de obtenerlo cuando acabe el plazo de solicitudes.
          </Dato>
          <Dato label="Otros requisitos">
            Tener 16 años cumplidos y la nacionalidad española o de otro país de la Unión Europea (las bases detallan algunos casos
            más).
          </Dato>
          <Dato label="Proceso">
            Solo oposición: un único ejercicio tipo test. No hay concurso de méritos ni curso selectivo, y no tienes que escribir temas.
          </Dato>
          <Dato label="Solicitud" wide>
            Por internet, en el Punto de Acceso General (modelo 790), con una tasa de 15,57 € que tiene reducciones y exenciones
            (desempleo, discapacidad, familia numerosa…). El plazo es de 20 días hábiles contados desde el 27 de noviembre de 2026:
            confirma el último día en la sede del INAP.
          </Dato>
        </dl>
        <p className="mt-3 text-sm text-gray-400">
          Si ya eres funcionario del subgrupo C2 o personal laboral de informática, hay además 310 plazas por promoción interna, con
          concurso-oposición y un examen más corto (50 preguntas y un supuesto de 12, en 90 minutos). Esta página y los simulacros de
          TaiPlay siguen el ingreso libre.
        </p>
      </Seccion>

      <Seccion title="Un único ejercicio, en dos partes">
        <div className="grid gap-3 sm:grid-cols-2">
          <Parte n="Primera parte" title="Cuestionario" preguntas="80 preguntas + 5 de reserva">
            De los 34 temas del programa, los cuatro bloques mezclados.
          </Parte>
          <Parte n="Segunda parte" title="Supuesto práctico" preguntas="20 preguntas + 5 de reserva">
            Te proponen dos y contestas uno: el de <strong className="text-gray-100">desarrollo</strong> (bloques II y III) o el de{' '}
            <strong className="text-gray-100">sistemas</strong> (bloques II y IV).
          </Parte>
        </div>
        <p className="mt-4">
          Las dos partes se hacen seguidas, en una sola sesión de <strong className="text-gray-100">120 minutos</strong> en total, y tú
          decides cómo repartir el tiempo. Todas las preguntas son de opción múltiple con una sola respuesta correcta. Las bases solo
          dicen «respuestas alternativas», pero en los cinco exámenes que tiene TaiPlay siempre han sido cuatro.
        </p>
        <p className="mt-3">
          Un <strong className="text-gray-100">supuesto práctico</strong> es un escenario, como la aplicación de becas de un ministerio
          o la red de una sede, con su modelo de datos o su esquema, y 20 preguntas sobre él. Las{' '}
          <strong className="text-gray-100">preguntas de reserva</strong> sustituyen, por orden, a las que el tribunal anule después.
          Contéstalas igual que las demás.
        </p>
        <Aviso>
          En la hoja hay que marcar qué supuesto eliges. Si no marcas ninguno, o marcas los dos, la segunda parte no se corrige.
        </Aviso>
      </Seccion>

      <Seccion title="Cómo se puntúa">
        <p>
          Cada acierto suma un punto y <strong className="text-gray-100">cada fallo resta un tercio</strong>. Las preguntas en blanco no
          suman ni restan. Lo que sale es la <strong className="text-gray-100">puntuación directa</strong>: aciertos menos fallos entre
          tres. Por ejemplo, con 60 aciertos y 15 fallos, 60 − 15 ÷ 3 = 55.
        </p>
        <p className="mt-3">
          Después, cada parte se convierte en una nota <strong className="text-gray-100">de 0 a 50</strong>, y hay que sacar{' '}
          <strong className="text-gray-100">al menos 25 en cada una</strong>: las dos son eliminatorias. Si suspendes el supuesto, da
          igual lo bien que te haya ido el cuestionario. La nota final es la suma de las dos, de 0 a 100.
        </p>
        <Peso />
        <p className="mt-4">
          <strong className="text-gray-100">¿Cuánto hace falta para aprobar?</strong> No es un número fijo. Después del examen, la
          Comisión Permanente de Selección fija la puntuación directa mínima de cada parte, la que equivale al 25. Las bases solo dicen
          que no puede bajar del 30 % del máximo. Estas son las de las últimas convocatorias:
        </p>
        <Cortes />
        <p className="mt-3">
          <strong className="text-gray-100">Aprobar no garantiza plaza</strong>: las plazas se dan por orden de nota. En la convocatoria
          de 2025 aprobaron 904 personas por acceso general para 844 plazas; en las dos anteriores entraron todos los que aprobaron. Si
          hay empate, decide primero la puntuación del supuesto.
        </p>
        <Calculadora />
      </Seccion>

      <Seccion title="¿Contesto o lo dejo en blanco?">
        <p>
          Con cuatro opciones y un tercio de penalización, <strong className="text-gray-100">contestar a ciegas no gana ni pierde de
          media</strong>: de cada cuatro preguntas acertarías una (+1) y fallarías tres (−1), y se compensan. Pero en cuanto descartas
          una opción con seguridad, arriesgar sale a cuenta. Si dudas entre tres, ganas de media 1/9 de punto por pregunta, y si dudas
          entre dos, 1/3.
        </p>
        <p className="mt-3">
          La regla práctica: deja en blanco solo las preguntas que no sepas ni por dónde coger. Si puedes quitar una respuesta,
          contesta.
        </p>
      </Seccion>

      <Seccion title="El programa: 34 temas en cuatro bloques">
        <div className="overflow-x-auto rounded-xl border border-gray-800">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <thead className="bg-gray-900 text-xs uppercase tracking-wide text-gray-400">
              <tr>
                <th className="px-3 py-2 font-medium">Bloque</th>
                <th className="px-3 py-2 font-medium">Temas</th>
                <th className="px-3 py-2 font-medium">Preguntas del cuestionario</th>
                <th className="px-3 py-2 font-medium">Supuesto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800 text-gray-300">
              {BLOQUES.map((b) => (
                <tr key={b.roman}>
                  <td className="px-3 py-2">
                    <span className="font-mono text-yellow-400">{b.roman}</span> {b.title}
                  </td>
                  <td className="px-3 py-2">{b.temas}</td>
                  <td className="px-3 py-2">unas {b.preguntas}</td>
                  <td className="px-3 py-2">{b.supuesto}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-xs text-gray-500">
          Las preguntas por bloque son la media de los últimos exámenes; las bases no fijan el reparto.
        </p>
        <p className="mt-3">
          De aquí sale algo que sorprende al empezar. El bloque I, la legislación, tiene 9 de los 34 temas pero supone unos{' '}
          {num((21 / 80) * 50, 0)} de los 100 puntos, porque solo entra en el cuestionario. Lo técnico pesa mucho más: el bloque II
          entra en los dos supuestos y cada supuesto vale la mitad de la nota.
        </p>
        <a href={href('temario')} className="mt-3 inline-block text-sm text-yellow-400 hover:text-yellow-300">
          Ver los 34 temas con sus fichas →
        </a>
      </Seccion>

      <section className="mt-10 rounded-xl border border-yellow-700/60 bg-gray-900 p-5">
        <h2 className="text-lg font-semibold text-gray-100">Y ahora, ¿por dónde empiezo?</h2>
        <p className="mt-2 text-sm text-gray-300">
          La ruta recomendada ordena todo lo de TaiPlay según este reparto: primero los cimientos, luego lo que más puntúa en el
          supuesto, y la legislación poco a poco en paralelo. Cada paso se marca solo cuando lo completas.
        </p>
        <a href={href('ruta')} className="mt-4 inline-block rounded-lg bg-yellow-400 px-5 py-2.5 font-semibold text-gray-950 hover:bg-yellow-300">
          Ver la ruta recomendada →
        </a>
      </section>

      <p className="mt-8 text-xs text-gray-500">
        Fuentes: las{' '}
        <a href={BOE} target="_blank" rel="noreferrer" className="underline hover:text-gray-300">
          bases de la convocatoria de 2026
        </a>{' '}
        (anexo V) y, para los mínimos y las plazas, las notas del INAP de cada convocatoria:{' '}
        {CORTES.map((c, i) => (
          <span key={c.id}>
            {i > 0 && ', '}
            <a href={c.fuente} target="_blank" rel="noreferrer" className="underline hover:text-gray-300">
              {c.title}
            </a>
          </span>
        ))}
        . Si algo de tu convocatoria no coincide, mandan sus bases.
      </p>
    </div>
  );
}

function Seccion({ title, children }) {
  return (
    <section className="mt-10 text-gray-300">
      <h2 className="mb-3 text-xl font-semibold text-gray-100">{title}</h2>
      {children}
    </section>
  );
}

function Dato({ label, wide, children }) {
  return (
    <div className={`rounded-xl border border-gray-800 bg-gray-900 p-4 ${wide ? 'sm:col-span-2' : ''}`}>
      <dt className="text-xs font-semibold uppercase tracking-wide text-gray-400">{label}</dt>
      <dd className="mt-1 text-sm text-gray-300">{children}</dd>
    </div>
  );
}

function Parte({ n, title, preguntas, children }) {
  return (
    <div className="rounded-xl border border-gray-700 bg-gray-900 p-4">
      <p className="text-xs uppercase tracking-wide text-gray-400">{n}</p>
      <p className="mt-1 font-semibold text-gray-100">{title}</p>
      <p className="font-mono text-sm text-yellow-400">{preguntas}</p>
      <p className="mt-2 text-sm text-gray-300">{children}</p>
    </div>
  );
}

function Aviso({ children }) {
  return <p className="mt-4 rounded-lg border border-yellow-700/60 bg-yellow-900/20 p-3 text-sm text-yellow-100">⚠ {children}</p>;
}

// Las dos barras: el supuesto tiene la cuarta parte de las preguntas, pero
// la mitad de la nota. El ejemplo de cuánto vale un punto más sale de los
// mínimos de la última convocatoria (por encima del mínimo, la fórmula del
// INAP reparte los 25 puntos que quedan entre el mínimo y el máximo).
function Peso() {
  const c = CORTES.find((x) => x.modelo === 'partes');
  const punto = (M, N) => transformada(M + 1, M, N, 50) - transformada(M, M, N, 50);
  const filas = [
    ['Preguntas', 80, 20],
    ['Puntos de la nota', 50, 50],
  ];
  return (
    <figure className="mt-4 rounded-xl border border-gray-800 bg-gray-900 p-4">
      <figcaption className="text-sm font-semibold text-gray-100">El supuesto vale tanto como el cuestionario</figcaption>
      <div className="mt-3 space-y-3">
        {filas.map(([label, a, b]) => (
          <div key={label}>
            <p className="mb-1 text-xs text-gray-400">{label}</p>
            <div className="flex h-7 overflow-hidden rounded text-xs font-semibold">
              <div className="flex items-center bg-blue-400/30 px-2 text-gray-100" style={{ width: `${(a / (a + b)) * 100}%` }}>
                Cuestionario · {a}
              </div>
              <div className="flex items-center justify-end bg-yellow-400/40 px-2 text-gray-100" style={{ width: `${(b / (a + b)) * 100}%` }}>
                {b}
              </div>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm text-gray-300">
        <span className="inline-block h-2.5 w-2.5 rounded-sm bg-yellow-400/60" /> Supuesto. Con los mínimos de la {c.title.toLowerCase()},
        un punto directo más por encima del aprobado valía {num(punto(c.primera, 80))} puntos de nota en el cuestionario y{' '}
        {num(punto(c.segunda, 20))} en el supuesto, unas {num(punto(c.segunda, 20) / punto(c.primera, 80), 0)} veces más.
      </p>
    </figure>
  );
}

function Cortes() {
  return (
    <div className="mt-3 overflow-x-auto rounded-xl border border-gray-800">
      <table className="w-full min-w-[32rem] text-left text-sm">
        <thead className="bg-gray-900 text-xs uppercase tracking-wide text-gray-400">
          <tr>
            <th className="px-3 py-2 font-medium">Convocatoria</th>
            <th className="px-3 py-2 font-medium">Mínimo para aprobar (puntuación directa)</th>
            <th className="px-3 py-2 font-medium">Último con plaza</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-800 text-gray-300">
          {CORTES.map((c) => (
            <tr key={c.id}>
              <td className="px-3 py-2">{c.title}</td>
              <td className="px-3 py-2">
                {c.modelo === 'partes' ? (
                  <>
                    {num(c.primera)} de 80 en el cuestionario y {num(c.segunda)} de 20 en el supuesto
                  </>
                ) : (
                  <>
                    {num(c.minimo)} de 160 entre las dos partes <span className="text-gray-500">(entonces se calificaban juntas)</span>
                  </>
                )}
              </td>
              <td className="px-3 py-2">
                {num(c.plaza.nota)} de 100{c.plaza.provisional ? <span className="text-gray-500"> (provisional)</span> : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const entero = (v, max) => Math.max(0, Math.min(max, Math.trunc(Number(v) || 0)));

// Calculadora con los mínimos de la última convocatoria por partes: cuánto
// darían unos aciertos y fallos concretos, con −1/3.
function Calculadora() {
  const corte = CORTES.find((c) => c.modelo === 'partes');
  const [v, setV] = useState({ a1: 50, f1: 18, a2: 12, f2: 5 });
  const a1 = entero(v.a1, 80);
  const f1 = entero(v.f1, 80 - a1);
  const a2 = entero(v.a2, 20);
  const f2 = entero(v.f2, 20 - a2);
  const e = useMemo(() => {
    const primera = { net: a1 - f1 * PENALIZACION, total: 80 };
    const segunda = { net: a2 - f2 * PENALIZACION, total: 20 };
    return evaluarCortes({ primera, segunda }, [corte])[0];
  }, [a1, f1, a2, f2, corte]);
  const campo = (k, label, max) => (
    <label className="flex flex-col text-xs text-gray-400">
      {label}
      <input
        type="number"
        inputMode="numeric"
        min="0"
        max={max}
        value={v[k]}
        onChange={(ev) => setV((s) => ({ ...s, [k]: ev.target.value }))}
        className="mt-1 w-20 rounded-lg border border-gray-700 bg-gray-950 px-2 py-1.5 text-base text-gray-100"
      />
    </label>
  );
  const partes = [
    ['Cuestionario', a1, f1, 80, e.detalle[0], ['a1', 'f1']],
    ['Supuesto', a2, f2, 20, e.detalle[1], ['a2', 'f2']],
  ];
  return (
    <div className="mt-6 rounded-xl border border-gray-700 bg-gray-900 p-4">
      <h3 className="font-semibold text-gray-100">Calcula tu nota</h3>
      <p className="mt-1 text-xs text-gray-400">
        Con los mínimos de la {corte.title.toLowerCase()} ({num(corte.primera)} y {num(corte.segunda)}). Los de 2026 se fijarán después
        del examen.
      </p>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {partes.map(([label, a, f, max, d, [ka, kf]]) => {
          const nota = transformada(d.d, d.M, d.N, 50);
          return (
            <div key={label}>
              <p className="text-sm font-semibold text-gray-200">{label}</p>
              <div className="mt-2 flex flex-wrap items-end gap-3">
                {campo(ka, 'Aciertos', max)}
                {campo(kf, 'Fallos', max - a)}
                <span className="pb-2 text-xs text-gray-500">{max - a - f} en blanco</span>
              </div>
              <p className="mt-2 text-sm text-gray-300">
                Directa {num(d.d)} → <strong className={nota >= 25 ? 'text-green-300' : 'text-red-300'}>{num(nota)} de 50</strong>
              </p>
            </div>
          );
        })}
      </div>
      <p className={`mt-4 rounded-lg p-3 text-sm ${e.aprueba ? (e.plaza ? 'bg-green-900/30 text-green-100' : 'bg-yellow-900/40 text-yellow-100') : 'bg-red-900/30 text-red-100'}`}>
        {e.aprueba
          ? `Aprobarías con ${num(e.nota)} de 100${
              e.plaza ? ', y habrías tenido plaza.' : `, pero sin plaza: el último que entró sacó ${num(corte.plaza.nota)}.`
            }`
          : `Suspenderías: hace falta llegar a 25 en las dos partes${e.nota ? ` (sumarías ${num(e.nota)} de 100)` : ''}.`}
      </p>
    </div>
  );
}
