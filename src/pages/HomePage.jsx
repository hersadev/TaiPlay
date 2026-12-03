import { lazy, Suspense } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useProgress } from '../store/progress';
import { href } from '../hooks/useRoute';
import { SECTIONS } from '../data/secciones';
import { answered, correct } from '../data/niveles.js';
import RESUMEN from '../data/resumen.json';
import { SERVIDOR } from '../data/servidor';
import { useRuta } from '../hooks/useRuta';
import Prompt from '../components/ui/Prompt';
import { useEmpezando, PRIMEROS_PASOS, listaBloqueadas } from '../hooks/useDesbloqueo';

// La portada solo usa recuentos ya calculados (data/resumen.json, ver
// scripts/resumen.js): las lecciones y los exámenes se descargan al entrar en
// sus apartados. El panel de hoy sí necesita el banco para montar la sesión,
// así que se carga aparte, después de pintar lo demás.
const HoyPanel = lazy(() => import('../components/hoy/HoyPanel'));

const TRACKS = RESUMEN.rutas;

// Hasta dar los primeros pasos (engine/desbloqueo.js), la portada solo
// enseña el camino: el botón de la ruta recomendada y la sesión de hoy.
const ALL_LESSONS = TRACKS.flatMap((t) => t.lecciones.map((l) => ({ ...l, trackId: t.id })));

export default function HomePage() {
  const { lessons, answers, attempts } = useProgress(
    useShallow((s) => ({ lessons: s.lessons, answers: s.answers, attempts: s.attempts })),
  );
  const doneLessons = ALL_LESSONS.filter((l) => lessons[l.id]?.done).length;
  const seen = Math.min(answered({ answers }), RESUMEN.preguntas);
  const ok = correct({ answers });
  const nextLesson = ALL_LESSONS.find((l) => !lessons[l.id]?.done);
  const isNew = doneLessons === 0 && seen === 0;
  const empezando = useEmpezando();
  const ruta = useRuta();
  const examenLeido = useProgress((s) => Boolean(s.guia.examen));
  // El botón principal lleva al siguiente paso de la ruta recomendada; quien
  // acaba de llegar va a la ruta entera, para ver el camino antes de andarlo.
  const paso = ruta.siguiente;
  const principal = isNew
    ? { to: href('ruta'), label: 'Empezar por la ruta recomendada' }
    : paso
      ? { to: paso.link ? href(paso.link.path, paso.link.params) : href('ruta'), label: `Siguiente paso: ${paso.title}` }
      : nextLesson && { to: href(`aprende/${nextLesson.trackId}/${nextLesson.id}`), label: `Seguir: ${nextLesson.title}` };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <section className="max-w-3xl">
        <Prompt cmd="./preparar-tai" />
        <h1 className="mt-2 text-3xl font-bold text-gray-100 sm:text-4xl">Prepara el TAI practicando, aunque partas de cero</h1>
        <p className="mt-3 text-lg text-gray-400">
          Aprende cada tema con explicaciones sencillas y ejercicios guiados, practica con las {RESUMEN.preguntas} preguntas reales de
          los últimos exámenes y ensaya los supuestos prácticos en condiciones de examen.{' '}
          {SERVIDOR ? 'Tu progreso te sigue del móvil al ordenador.' : 'Todo se guarda en tu navegador.'}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {principal && (
            <a href={principal.to} className="rounded-lg bg-yellow-400 px-5 py-2.5 font-semibold text-gray-950 hover:bg-yellow-300">
              {principal.label} →
            </a>
          )}
          {empezando ? null : examenLeido ? (
            <a href={href('preguntas')} className="rounded-lg border border-gray-600 px-5 py-2.5 text-gray-200 hover:border-gray-400">
              Ir directo a las preguntas
            </a>
          ) : (
            <a href={href('examen')} className="rounded-lg border border-gray-600 px-5 py-2.5 text-gray-200 hover:border-gray-400">
              Cómo es el examen
            </a>
          )}
        </div>
        {!isNew && (
          <p className="mt-3 text-sm text-gray-400">
            <a href={href('ruta')} className="hover:text-gray-200">
              Ruta recomendada: {ruta.hechos} de {ruta.total} pasos →
            </a>
          </p>
        )}
      </section>

      {!empezando && (
        <section className="mt-8 grid gap-3 sm:grid-cols-4">
          <Stat value={`${doneLessons}/${ALL_LESSONS.length}`} label="lecciones completadas" />
          <Stat value={`${seen}/${RESUMEN.preguntas}`} label="preguntas practicadas" />
          <Stat value={seen ? `${Math.round((ok / seen) * 100)} %` : '—'} label="aciertos (último intento)" />
          <Stat value={attempts.length} label="supuestos y simulacros hechos" />
        </section>
      )}
      <Suspense fallback={<div className="mt-8 min-h-[16rem] rounded-xl border border-gray-800 bg-gray-900/50" aria-hidden="true" />}>
        <HoyPanel soloSesion={empezando} />
      </Suspense>

      {empezando ? (
        <p className="mt-10 max-w-3xl text-sm text-gray-400">
          Por ahora no necesitas nada más: sigue la ruta y haz la sesión de cada día. El temario y las preguntas ya están
          en el menú de arriba. {listaBloqueadas()} tienen candado 🔒: se abren, y la portada enseña todo, en cuanto completes{' '}
          {PRIMEROS_PASOS.lecciones} lecciones o respondas {PRIMEROS_PASOS.preguntas} preguntas (llevas {doneLessons} y {seen}).
        </p>
      ) : (
        <>
          <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SECTIONS.map((s) => (
              <a key={s.path} href={href(s.path)} className="group rounded-xl border border-gray-700 bg-gray-900 p-5 hover:border-yellow-400">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-gray-800 font-mono text-lg text-yellow-400">{s.icon}</span>
                <h2 className="mt-3 font-semibold text-gray-100 group-hover:text-yellow-300">{s.title}</h2>
                <p className="mt-1 text-sm text-gray-400">{s.text}</p>
              </a>
            ))}
          </section>

          <section className="mt-10">
            <h2 className="mb-3 font-semibold text-gray-100">Rutas de aprendizaje</h2>
            <div className="flex flex-wrap gap-2">
              {TRACKS.map((t) => (
                <a key={t.id} href={href(`aprende/${t.id}`)} className="rounded-full border border-gray-700 px-3 py-1 text-sm text-gray-300 hover:border-yellow-400">
                  <span className="mr-1 font-mono text-yellow-400">{t.icon}</span> {t.title}
                  {!t.lecciones.length && <span className="ml-1 text-gray-500">(pronto)</span>}
                </a>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

function Stat({ value, label }) {
  return (
    <div className="rounded-xl border border-gray-800 bg-gray-900 p-4">
      <p className="text-2xl font-semibold text-gray-100">{value}</p>
      <p className="text-xs text-gray-400">{label}</p>
    </div>
  );
}
