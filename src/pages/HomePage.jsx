import { lazy, Suspense } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useProgress } from '../store/progress';
import { href } from '../hooks/useRoute';
import { SECTIONS } from '../data/secciones';
import { answered, correct } from '../data/niveles.js';
import RESUMEN from '../data/resumen.json';

// La portada solo usa recuentos ya calculados (data/resumen.json, ver
// scripts/resumen.js): las lecciones y los exámenes se descargan al entrar en
// sus apartados. El panel de hoy sí necesita el banco para montar la sesión,
// así que se carga aparte, después de pintar lo demás.
const HoyPanel = lazy(() => import('../components/hoy/HoyPanel'));

const TRACKS = RESUMEN.rutas;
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

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <section className="max-w-3xl">
        <p className="font-mono text-sm text-green-400">alumno@taiplay:~$ ./preparar-tai</p>
        <h1 className="mt-2 text-3xl font-bold text-gray-100 sm:text-4xl">Prepara el TAI practicando, aunque partas de cero</h1>
        <p className="mt-3 text-lg text-gray-400">
          Aprende cada tema con explicaciones sencillas y ejercicios guiados, practica con las {RESUMEN.preguntas} preguntas reales de
          los últimos exámenes y ensaya los supuestos prácticos en condiciones de examen. Todo se guarda en tu navegador.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {nextLesson && (
            <a
              href={href(`aprende/${nextLesson.trackId}/${nextLesson.id}`)}
              className="rounded-lg bg-yellow-400 px-5 py-2.5 font-semibold text-gray-950 hover:bg-yellow-300"
            >
              {isNew ? 'Empezar por la primera lección' : `Seguir: ${nextLesson.title}`} →
            </a>
          )}
          <a href={href('preguntas')} className="rounded-lg border border-gray-600 px-5 py-2.5 text-gray-200 hover:border-gray-400">
            Ir directo a las preguntas
          </a>
        </div>
      </section>

      {!isNew && (
        <section className="mt-8 grid gap-3 sm:grid-cols-4">
          <Stat value={`${doneLessons}/${ALL_LESSONS.length}`} label="lecciones completadas" />
          <Stat value={`${seen}/${RESUMEN.preguntas}`} label="preguntas practicadas" />
          <Stat value={seen ? `${Math.round((ok / seen) * 100)} %` : '—'} label="aciertos (último intento)" />
          <Stat value={attempts.length} label="supuestos y simulacros hechos" />
        </section>
      )}
      <Suspense fallback={<div className="mt-8 min-h-[16rem] rounded-xl border border-gray-800 bg-gray-900/50" aria-hidden="true" />}>
        <HoyPanel />
      </Suspense>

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
