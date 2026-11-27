import { useEffect, useMemo, useState } from 'react';
import CodeEditor from '../code/CodeEditor';
import { webState, initialInput, targetsOf } from '../../engine/web/index.js';
import { serialize } from '../../engine/web/markup.js';
import { describeNode, valueText } from '../../engine/web/xpath.js';

// Práctica de desarrollo web (lecciones de tipo «web»). Recalcula el estado
// con cada cambio (con una pequeña espera mientras se escribe) y se lo pasa
// a onState, que evalúa los objetivos. done: objetivos ya conseguidos, para
// saber cuál es el reto actual en los modos de selectores y XPath.
export default function WebLab({ lesson, done, onState, className = '' }) {
  const [input, setInput] = useState(() => initialInput(lesson));
  const [tab, setTab] = useState(lesson.mode === 'xml' ? 'xml' : 'html');
  const cache = useMemo(() => ({}), []);
  const state = useMemo(() => {
    const s = webState(lesson, input, cache);
    if (lesson.mode === 'xpath') cache.doc = s.doc;
    return s;
  }, [lesson, input, cache]);

  useEffect(() => {
    const t = setTimeout(() => onState(state), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const set = (k) => (v) => setInput((x) => ({ ...x, [k]: v }));
  const current = lesson.objectives.find((o, i) => !done[i] && o.target) ?? null;
  const Panel = { selectores: SelectorPanel, xml: XmlPanel, xpath: XPathPanel }[lesson.mode] ?? HtmlPanel;
  return (
    <div className={`flex min-h-0 flex-col gap-3 overflow-y-auto rounded-lg border border-gray-700 bg-gray-900 p-4 ${className}`}>
      <Panel {...{ lesson, input, set, state, tab, setTab, current }} />
    </div>
  );
}

function Tabs({ tabs, tab, setTab }) {
  if (tabs.length < 2) return null;
  return (
    <div className="flex gap-1" role="tablist">
      {tabs.map(([id, label]) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={tab === id}
          onClick={() => setTab(id)}
          className={`rounded-md px-3 py-1 font-mono text-sm ${tab === id ? 'bg-gray-700 text-yellow-300' : 'text-gray-400 hover:text-gray-200'}`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function Problems({ title, items, okText }) {
  if (!items) return null;
  return (
    <div className={`rounded-lg border p-3 text-sm ${items.length ? 'border-red-800 bg-red-950/40' : 'border-green-800 bg-green-950/30'}`} aria-live="polite">
      {items.length ? (
        <>
          <p className="mb-1 font-semibold text-red-300">{title}</p>
          <ul className="space-y-1 text-red-200">
            {items.slice(0, 8).map((e, i) => (
              <li key={i} className="break-words">
                {typeof e === 'string' ? e : `Línea ${e.line}: ${e.msg}`}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="text-green-300">✓ {okText}</p>
      )}
    </div>
  );
}

const PREVIEW_BASE = '<style>body{font-family:system-ui,sans-serif;margin:12px;color:#111}</style>';

function Preview({ srcDoc, title = 'Vista previa', className = 'h-64' }) {
  return (
    <section>
      <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-400">{title}</h3>
      {/* sandbox vacío: sin scripts, formularios ni navegación. */}
      <iframe title={title} sandbox="" srcDoc={srcDoc} className={`w-full rounded-md border border-gray-700 bg-[#fff] ${className}`} />
    </section>
  );
}

function withCss(html, css) {
  const style = `${PREVIEW_BASE}<style>${css ?? ''}</style>`;
  return /<\/head>/i.test(html) ? html.replace(/<\/head>/i, `${style}</head>`) : style + html;
}

function HtmlPanel({ lesson, input, set, state, tab, setTab }) {
  const hasCss = lesson.start?.css !== undefined;
  const tabs = [['html', 'index.html'], ...(hasCss ? [['css', 'estilo.css']] : [])];
  return (
    <>
      <Tabs tabs={tabs} tab={tab} setTab={setTab} />
      {tab === 'css' && hasCss ? (
        <CodeEditor value={input.css} onChange={set('css')} label="CSS" rows={14} />
      ) : (
        <CodeEditor value={input.html} onChange={set('html')} label="HTML" rows={14} />
      )}
      {hasCss && state.cssErrors.length > 0 && <Problems title="El navegador ignorará estas partes del CSS:" items={state.cssErrors} />}
      <Preview srcDoc={withCss(input.html, input.css)} />
    </>
  );
}

const HIGHLIGHT = '<style>[data-tp-target]{outline:2px dashed #0891b2!important;outline-offset:3px}[data-tp-sel]{outline:3px solid #ca8a04!important;outline-offset:1px;background-color:rgba(250,204,21,.3)!important}</style>';

function SelectorPanel({ lesson, input, set, state, current }) {
  const targets = new Set(targetsOf(lesson, current, state));
  const matched = new Set(state.matched ?? []);
  const page = serialize(state.doc, (el) => ({ ...(matched.has(el) ? { 'data-tp-sel': '' } : {}), ...(targets.has(el) ? { 'data-tp-target': '' } : {}) }));
  return (
    <>
      {current ? (
        <p className="rounded-lg bg-gray-800 p-2 text-sm text-gray-200">
          <span className="font-semibold text-cyan-300">Reto:</span> {current.label}{' '}
          <span className="text-gray-400">(los elementos que pide van con borde azul discontinuo)</span>
        </p>
      ) : (
        <p className="rounded-lg bg-green-900/40 p-2 text-sm text-green-200">✓ Todos los retos superados. Sigue probando selectores si quieres.</p>
      )}
      <label className="text-sm text-gray-300">
        Selector CSS
        <input
          value={input.selector ?? ''}
          onChange={(e) => set('selector')(e.target.value)}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          placeholder="li > a"
          className="mt-1 w-full rounded-lg border border-gray-600 bg-[#1d2021] p-2 font-mono text-sm text-gray-100 outline-none focus:border-yellow-400"
        />
      </label>
      <p className="text-sm" aria-live="polite">
        {state.error ? (
          <span className="text-red-300">{state.error}</span>
        ) : state.matched ? (
          <span className="text-gray-300">
            Tu selector marca <strong className="text-yellow-300">{state.matched.length}</strong> elemento{state.matched.length === 1 ? '' : 's'} (fondo amarillo)
            {current ? <>; el reto pide <strong className="text-cyan-300">{targets.size}</strong>.</> : '.'}
          </span>
        ) : (
          <span className="text-gray-500">Escribe un selector y verás qué elementos marca.</span>
        )}
      </p>
      <Preview srcDoc={PREVIEW_BASE + HIGHLIGHT + page} className="h-72" />
      <details className="text-sm">
        <summary className="cursor-pointer text-gray-400 hover:text-gray-200">Ver el HTML de la página</summary>
        <pre className="mt-2 max-h-72 overflow-auto rounded-md bg-gray-950 p-3 font-mono text-xs text-green-300">{lesson.page}</pre>
      </details>
    </>
  );
}

function XmlPanel({ lesson, input, set, state, tab, setTab }) {
  const hasDtd = lesson.start?.dtd !== undefined;
  const tabs = [['xml', lesson.fileNames?.xml ?? 'documento.xml'], ...(hasDtd ? [['dtd', lesson.fileNames?.dtd ?? 'documento.dtd']] : [])];
  return (
    <>
      <Tabs tabs={tabs} tab={tab} setTab={setTab} />
      {tab === 'dtd' && hasDtd ? (
        <CodeEditor value={input.dtd} onChange={set('dtd')} label="DTD" rows={14} />
      ) : (
        <CodeEditor value={input.xml} onChange={set('xml')} label="XML" rows={14} />
      )}
      <Problems title="No está bien formado:" items={state.errors} okText="Bien formado" />
      {state.dtdInfo && state.dtdInfo.errors.length > 0 && <Problems title="El DTD tiene errores:" items={state.dtdInfo.errors} />}
      {state.validity && <Problems title="No es válido según el DTD:" items={state.validity} okText="Válido según el DTD" />}
    </>
  );
}

function XPathPanel({ lesson, input, set, state, current }) {
  const r = state.result;
  return (
    <>
      {current ? (
        <p className="rounded-lg bg-gray-800 p-2 text-sm text-gray-200">
          <span className="font-semibold text-cyan-300">Reto:</span> {current.label}
        </p>
      ) : (
        <p className="rounded-lg bg-green-900/40 p-2 text-sm text-green-200">✓ Todos los retos superados. Sigue probando expresiones si quieres.</p>
      )}
      <label className="text-sm text-gray-300">
        Expresión XPath
        <input
          value={input.expr ?? ''}
          onChange={(e) => set('expr')(e.target.value)}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          placeholder="/convocatoria/opositor"
          className="mt-1 w-full rounded-lg border border-gray-600 bg-[#1d2021] p-2 font-mono text-sm text-gray-100 outline-none focus:border-yellow-400"
        />
      </label>
      <div className="rounded-lg border border-gray-700 bg-[#1d2021] p-3 font-mono text-[13px]" aria-live="polite">
        {state.error ? (
          <p className="text-red-300">{state.error}</p>
        ) : !r ? (
          <p className="text-gray-500">El resultado saldrá aquí.</p>
        ) : r.type === 'nodes' ? (
          <>
            <p className="mb-1 text-gray-400">{valueText(r)}</p>
            <ol className="space-y-0.5 text-gray-200">
              {r.nodes.slice(0, 30).map((n, i) => (
                <li key={i} className="break-words">
                  {describeNode(n)}
                </li>
              ))}
            </ol>
          </>
        ) : (
          <p className="text-gray-200">
            <span className="text-gray-400">{{ number: 'Número', string: 'Cadena', boolean: 'Booleano' }[r.type]}:</span> {valueText(r)}
          </p>
        )}
      </div>
      <section>
        <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-gray-400">{lesson.fileNames?.xml ?? 'documento.xml'}</h3>
        <pre className="max-h-80 overflow-auto rounded-md bg-gray-950 p-3 font-mono text-xs leading-relaxed text-green-300">{lesson.doc}</pre>
      </section>
    </>
  );
}
