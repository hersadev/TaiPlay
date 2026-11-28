import { useCallback, useEffect, useState } from 'react';
import { loadSql } from '../../engine/sql/loader.js';
import { createSqlDb } from '../../engine/sql/db.js';
import SqlConsole, { SchemaPanel } from '../sql/SqlConsole';
import { useObjectives } from '../../hooks/useObjectives';
import { PracticeLayout, PracticeText } from './comun';

export default function SqlLesson({ lesson, track, next, prev }) {
  const objectives = useObjectives(lesson);
  const [SQL, setSQL] = useState(null);
  const [db, setDb] = useState(null);
  const [tables, setTables] = useState([]);
  const [loadError, setLoadError] = useState(null);

  // sql.js (WebAssembly) se carga la primera vez que se abre una lección SQL.
  useEffect(() => {
    let alive = true;
    loadSql()
      .then((mod) => alive && setSQL(mod))
      .catch((e) => alive && setLoadError(e.message));
    return () => {
      alive = false;
    };
  }, []);

  const reset = useCallback(() => {
    if (!SQL) return;
    const fresh = createSqlDb(SQL, lesson.seed);
    setDb((old) => {
      old?.close();
      return fresh;
    });
    setTables(fresh.tables());
  }, [SQL, lesson.seed]);

  useEffect(() => {
    reset();
  }, [reset]);

  const onRun = (d) => {
    setTables(d.tables());
    objectives.evaluate(d);
  };

  return (
    <PracticeLayout>
      <PracticeText {...{ lesson, track, next, prev, objectives }} onRestart={reset} restartLabel="Reiniciar la base de datos">
        {tables.length > 0 && (
          <section>
            <h2 className="mb-2 text-sm font-semibold text-gray-300">Esquema de la base de datos</h2>
            <SchemaPanel tables={tables} />
          </section>
        )}
      </PracticeText>
      {db ? (
        <SqlConsole key={lesson.id} db={db} onRun={onRun} className="min-h-[60vh] lg:min-h-0" />
      ) : (
        <div className="grid min-h-[40vh] place-items-center rounded-lg border border-gray-700 text-sm text-gray-400">
          {loadError ? `No se pudo cargar el motor SQL: ${loadError}` : 'Cargando el motor SQL…'}
        </div>
      )}
    </PracticeLayout>
  );
}
