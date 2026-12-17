import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useRoute, href, navigate } from './hooks/useRoute';
import { useKeys } from './hooks/useKeys';
import { useProgress } from './store/progress';
import { borrarTodo, useSincronizacion } from './store/sincronizacion';
import HomePage from './pages/HomePage';
import LogroToast from './components/logros/LogroToast';
import ExamCountdown from './components/hoy/ExamCountdown';
import { EnCursoBanner } from './components/exam/EnCurso';
import { useAchievements, useLevel } from './hooks/useAchievements';
import { useTheme } from './hooks/useTheme';
import { useEmpezando, BLOQUEADAS } from './hooks/useDesbloqueo';

// Cada apartado se descarga al entrar en él: los simuladores (terminal, IOS,
// SQL…) y sus lecciones no tienen por qué viajar en la carga inicial.
const named = (load, name) => lazy(() => load().then((m) => ({ default: m[name] })));
const learn = () => import('./pages/LearnPage');
const TracksPage = named(learn, 'TracksPage');
const TrackPage = named(learn, 'TrackPage');
const NotFound = named(learn, 'NotFound');
const LessonPage = lazy(() => import('./pages/LessonPage'));
const BankPage = lazy(() => import('./pages/BankPage'));
const supuestos = () => import('./pages/SupuestosPage');
const SupuestosList = named(supuestos, 'SupuestosList');
const SupuestoPage = named(supuestos, 'SupuestoPage');
const SimulacroPage = lazy(() => import('./pages/SimulacroPage'));
const temario = () => import('./pages/TemarioPage');
const TemarioPage = named(temario, 'TemarioPage');
const TemaPage = named(temario, 'TemaPage');
const LogrosPage = lazy(() => import('./pages/LogrosPage'));
const EditorPage = lazy(() => import('./pages/EditorPage'));
const ProgresoPage = lazy(() => import('./pages/ProgresoPage'));
const RoadPage = lazy(() => import('./pages/RoadPage'));
const SesionPage = lazy(() => import('./pages/SesionPage'));
const BuscarPage = lazy(() => import('./pages/BuscarPage'));
const ExamenPage = lazy(() => import('./pages/ExamenPage'));
const RutaPage = lazy(() => import('./pages/RutaPage'));
const CalculosPage = lazy(() => import('./pages/CalculosPage'));
const NovedadesPage = lazy(() => import('./pages/NovedadesPage'));
const Bloqueada = lazy(() => import('./components/ui/Bloqueada'));
const DesbloqueoCartel = lazy(() => import('./components/ui/DesbloqueoCartel'));
// Solo sale la primera vez o desde el botón «?».
const WelcomePanel = lazy(() => import('./components/ui/WelcomePanel'));

const NAV = [
  ['aprende', 'Aprende'],
  ['temario', 'Temario'],
  ['preguntas', 'Preguntas'],
  ['road', 'Road'],
  ['calculos', 'Cálculos'],
  ['supuestos', 'Supuestos'],
  ['simulacro', 'Simulacro'],
  ['editor', 'Editor'],
  ['progreso', 'Progreso'],
];

function Page({ segments, params, empezando }) {
  const [a, b, c] = segments;
  if (empezando && BLOQUEADAS.includes(a)) return <Bloqueada seccion={a} params={params} />;
  switch (a) {
    case undefined:
      return <HomePage />;
    case 'aprende':
      if (c) return <LessonPage trackId={b} lessonId={c} />;
      if (b) return <TrackPage trackId={b} />;
      return <TracksPage />;
    case 'temario':
      return b ? <TemaPage key={b} temaId={b} /> : <TemarioPage />;
    case 'preguntas':
      return <BankPage params={params} />;
    case 'supuestos':
      return b && c ? <SupuestoPage key={b + c + params.get('modo')} examId={b} partId={c} params={params} /> : <SupuestosList />;
    case 'simulacro':
      return <SimulacroPage />;
    case 'logros':
      return <LogrosPage />;
    case 'editor':
      return <EditorPage />;
    case 'road':
      return <RoadPage params={params} />;
    case 'progreso':
      return <ProgresoPage params={params} />;
    case 'sesion':
      return <SesionPage />;
    case 'buscar':
      return <BuscarPage params={params} />;
    case 'examen':
      return <ExamenPage />;
    case 'ruta':
      return <RutaPage />;
    case 'calculos':
      return <CalculosPage params={params} />;
    case 'novedades':
      return <NovedadesPage />;
    default:
      return <NotFound />;
  }
}

export default function App() {
  const { segments, params } = useRoute();
  const section = segments[0];
  // La bienvenida se abre sola la primera vez y, una vez más, a quien la
  // cerró antes de que pidiera el nombre y sigue sin tenerlo. Se decide solo
  // al cargar: si dependiera del nombre en vivo, se cerraría al escribirlo.
  // Sola sale la versión corta; desde el botón «?», la guía de apartados.
  const markWelcomed = useProgress((s) => s.markWelcomed);
  const [welcome, setWelcome] = useState(() => {
    const s = useProgress.getState();
    return s.welcomed && (s.nombrePedido || !!s.settings.nombre) ? null : 'primera';
  });
  const [menuOpen, setMenuOpen] = useState(false);
  // Pide al navegador que no borre el progreso cuando le falte espacio o,
  // en Safari, tras 7 días sin visitar la web. Puede decir que no; entonces
  // queda la copia de seguridad (Progreso → Copia de seguridad).
  useEffect(() => {
    navigator.storage?.persist?.().catch(() => {});
  }, []);
  // «/» abre el buscador desde cualquier página (no mientras se escribe).
  useKeys((key) => {
    if (key !== '/' || section === 'buscar') return false;
    navigate('buscar');
    return true;
  });
  const { theme, toggle: toggleTheme } = useTheme();
  const empezando = useEmpezando();
  const closeWelcome = useCallback(() => {
    setWelcome(null);
    markWelcomed();
  }, [markWelcomed]);
  return (
    <div className="flex min-h-full flex-col">
      <header className="sticky top-0 z-20 border-b border-gray-800 bg-gray-950/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:gap-4">
          <a href={href('')} onClick={() => setMenuOpen(false)} className="flex shrink-0 items-center gap-2 font-semibold text-gray-100">
            <span className="font-mono text-green-400">›_</span>
            {/* Solo se esconde en pantallas muy estrechas, donde no cabe. */}
            <span className="hidden min-[360px]:inline">
              Tai<span className="text-yellow-400">Play</span>
            </span>
          </a>
          <nav className="ml-auto hidden gap-1 text-sm xl:flex">
            {NAV.map(([path, label]) => (
              <a
                key={path}
                href={href(path)}
                className={`whitespace-nowrap rounded-lg px-2.5 py-1.5 2xl:px-3 ${
                  section === path ? 'bg-gray-800 text-yellow-300' : 'text-gray-300 hover:bg-gray-900 hover:text-gray-100'
                }`}
              >
                <NavLabel label={label} bloqueada={empezando && BLOQUEADAS.includes(path)} />
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="menu-movil"
            aria-label={menuOpen ? 'Cerrar el menú' : 'Abrir el menú'}
            className="ml-auto flex h-8 min-w-0 items-center gap-1.5 rounded-lg border border-gray-700 px-2.5 text-sm text-gray-300 hover:border-gray-500 hover:text-gray-100 xl:hidden"
          >
            <span aria-hidden="true">{menuOpen ? '✕' : '☰'}</span>
            <span className="truncate">{NAV.find(([path]) => path === section)?.[1] ?? 'Menú'}</span>
          </button>
          <ExamCountdown />
          <a
            href={href('buscar')}
            title="Buscar en preguntas, fichas y lecciones (tecla /)"
            aria-label="Buscar"
            className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border text-sm ${
              section === 'buscar' ? 'border-yellow-400 text-yellow-300' : 'border-gray-700 text-gray-300 hover:border-gray-500 hover:text-gray-100'
            }`}
          >
            <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
              <circle cx="8.5" cy="8.5" r="5.5" />
              <path d="m13 13 4.5 4.5" strokeLinecap="round" />
            </svg>
          </a>
          <ThemeToggle theme={theme} onToggle={toggleTheme} className="hidden sm:grid" />
          <button
            type="button"
            onClick={() => setWelcome('completa')}
            title="Qué es TaiPlay y qué hay en cada apartado"
            aria-label="Abrir la bienvenida"
            className="hidden h-8 w-8 shrink-0 place-items-center rounded-lg border border-gray-700 text-sm text-gray-300 hover:border-gray-500 hover:text-gray-100 sm:grid"
          >
            ?
          </button>
          <NivelLink active={section === 'logros'} />
        </div>
        {menuOpen && (
          <nav id="menu-movil" className="grid grid-cols-2 gap-1 border-t border-gray-800 px-4 py-3 text-sm xl:hidden">
            {NAV.map(([path, label]) => (
              <a
                key={path}
                href={href(path)}
                onClick={() => setMenuOpen(false)}
                className={`rounded-lg px-3 py-2.5 ${section === path ? 'bg-gray-800 text-yellow-300' : 'text-gray-300 hover:bg-gray-900 hover:text-gray-100'}`}
              >
                <NavLabel label={label} bloqueada={empezando && BLOQUEADAS.includes(path)} />
              </a>
            ))}
            <button
              type="button"
              onClick={toggleTheme}
              className="col-span-2 rounded-lg border border-gray-700 px-3 py-2.5 text-left text-gray-300 hover:bg-gray-900 hover:text-gray-100 sm:hidden"
            >
              {theme === 'light' ? '🌙 Cambiar a modo noche' : '☀️ Cambiar a modo día'}
            </button>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setWelcome('completa');
              }}
              className="col-span-2 rounded-lg border border-gray-700 px-3 py-2.5 text-left text-gray-300 hover:bg-gray-900 hover:text-gray-100 sm:hidden"
            >
              ❔ Qué es TaiPlay y qué hay en cada apartado
            </button>
          </nav>
        )}
      </header>
      <EnCursoBanner segments={segments} />
      <LogrosAvisos />
      <AvisoDesbloqueo empezando={empezando} />
      {welcome && (
        <Suspense fallback={null}>
          <WelcomePanel completa={welcome === 'completa'} onClose={closeWelcome} />
        </Suspense>
      )}
      <main className="flex-1">
        <Suspense fallback={<p className="px-4 py-8 text-center text-sm text-gray-500">Cargando…</p>}>
          <Page segments={segments} params={params} empezando={empezando} />
        </Suspense>
      </main>
      {section !== 'aprende' && <Footer />}
    </div>
  );
}

// El cartel sale al pasar de empezando a desbloqueado mientras se estudia,
// no a quien abre la app con todo ya abierto.
function AvisoDesbloqueo({ empezando }) {
  const [antes, setAntes] = useState(empezando);
  const [abierto, setAbierto] = useState(false);
  if (antes !== empezando) {
    setAntes(empezando);
    setAbierto(antes && !empezando);
  }
  if (!abierto) return null;
  return (
    <Suspense fallback={null}>
      <DesbloqueoCartel onClose={() => setAbierto(false)} />
    </Suspense>
  );
}

// Con candado, el apartado lleva 🔒; al entrar, Bloqueada explica qué falta.
function NavLabel({ label, bloqueada }) {
  if (!bloqueada) return label;
  return (
    <span title="Se desbloquea al dar tus primeros pasos">
      <span aria-hidden="true" className="mr-1 text-xs">
        🔒
      </span>
      {label}
      <span className="sr-only"> (bloqueado)</span>
    </span>
  );
}

// El nivel y los avisos de logros van en componentes propios: así, al
// responder una pregunta solo se repintan ellos y no toda la app.
// Botón de modo día / noche: muestra el modo al que cambia.
function ThemeToggle({ theme, onToggle, className = '' }) {
  const label = theme === 'light' ? 'Cambiar a modo noche' : 'Cambiar a modo día';
  return (
    <button
      type="button"
      onClick={onToggle}
      title={label}
      aria-label={label}
      className={`h-8 w-8 shrink-0 place-items-center rounded-lg border border-gray-700 text-sm text-gray-300 hover:border-gray-500 hover:text-gray-100 ${className}`}
    >
      <span aria-hidden="true">{theme === 'light' ? '🌙' : '☀️'}</span>
    </button>
  );
}

function NivelLink({ active }) {
  const level = useLevel();
  return (
    <a
      href={href('logros')}
      title={`Nivel ${level.n}: ${level.name} · ${level.xp} puntos`}
      aria-label={`Logros: nivel ${level.n}`}
      className={`shrink-0 rounded-lg px-2 py-1.5 text-sm ${active ? 'bg-gray-800 text-yellow-300' : 'text-gray-300 hover:bg-gray-900'}`}
    >
      🏆{' '}
      <span className="font-mono">
        <span className="hidden sm:inline">Nv </span>
        {level.n}
      </span>
    </a>
  );
}

function LogrosAvisos() {
  const { current, dismiss } = useAchievements();
  return <LogroToast logro={current} onClose={dismiss} />;
}

function Footer() {
  const sincroniza = useSincronizacion((s) => Boolean(s.codigo));
  const [confirm, setConfirm] = useState(false);
  return (
    <footer className="border-t border-gray-800 px-4 py-6 text-xs text-gray-500">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2">
        <span>
          Preguntas de los cuestionarios oficiales del INAP; respuestas según las plantillas definitivas publicadas por el tribunal. Las
          explicaciones son de TaiPlay.
        </span>
        <span className="ml-auto">
          {confirm ? (
            <>
              {sincroniza ? '¿Borrar todo tu progreso, también en tus otros dispositivos?' : '¿Borrar todo tu progreso?'}{' '}
              <button
                type="button"
                onClick={() => {
                  borrarTodo();
                  setConfirm(false);
                }}
                className="text-red-400 hover:text-red-300"
              >
                Sí, borrar
              </button>{' '}
              ·{' '}
              <button type="button" onClick={() => setConfirm(false)} className="hover:text-gray-300">
                No
              </button>
            </>
          ) : (
            <>
              <a href={href('progreso', { copia: 1 })} className="mr-4 hover:text-gray-300">
                Exportar / importar progreso
              </a>
              <button type="button" onClick={() => setConfirm(true)} className="hover:text-gray-300">
                Reiniciar progreso
              </button>
            </>
          )}
        </span>
      </div>
    </footer>
  );
}
