/**
 * Contexto que abre la base de datos, aplica las migraciones y notifica a las
 * pantallas cuando algo cambia.
 *
 * Todas las escrituras pasan por `mutate`, que incrementa una revisión; los
 * `useQuery` vuelven a leer al cambiar esa revisión. Es suficiente para el
 * tamaño de datos del MVP y evita añadir una capa de estado global.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { runMigrations } from '@/data/migrations';
import type { SqlDriver } from '@/data/sql/driver';
import { openExpoDriver } from '@/data/sql/expoDriver';

interface DatabaseContextValue {
  driver: SqlDriver | null;
  status: 'loading' | 'ready' | 'error';
  error: Error | null;
  revision: number;
  /** Ejecuta una escritura y refresca las consultas activas. */
  mutate: <T>(task: (driver: SqlDriver) => Promise<T>) => Promise<T>;
  /** Fuerza una recarga sin escribir. */
  refresh: () => void;
  retry: () => void;
}

const DatabaseContext = createContext<DatabaseContextValue | null>(null);

export function DatabaseProvider({ children }: { children: React.ReactNode }) {
  const [driver, setDriver] = useState<SqlDriver | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState<Error | null>(null);
  const [revision, setRevision] = useState(0);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setStatus('loading');
      setError(null);
      try {
        const opened = await openExpoDriver();
        await runMigrations(opened);
        if (cancelled) return;
        setDriver(opened);
        setStatus('ready');
      } catch (caught) {
        if (cancelled) return;
        setError(caught instanceof Error ? caught : new Error(String(caught)));
        setStatus('error');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const refresh = useCallback(() => setRevision((value) => value + 1), []);

  const mutate = useCallback(
    async <T,>(task: (activeDriver: SqlDriver) => Promise<T>): Promise<T> => {
      if (!driver) throw new Error('La base de datos todavía no está lista.');
      const result = await task(driver);
      setRevision((value) => value + 1);
      return result;
    },
    [driver]
  );

  const retry = useCallback(() => setAttempt((value) => value + 1), []);

  const value = useMemo<DatabaseContextValue>(
    () => ({ driver, status, error, revision, mutate, refresh, retry }),
    [driver, status, error, revision, mutate, refresh, retry]
  );

  return <DatabaseContext.Provider value={value}>{children}</DatabaseContext.Provider>;
}

export function useDatabase(): DatabaseContextValue {
  const context = useContext(DatabaseContext);
  if (!context) {
    throw new Error('useDatabase debe usarse dentro de <DatabaseProvider>.');
  }
  return context;
}

export interface QueryState<T> {
  data: T | undefined;
  loading: boolean;
  error: Error | null;
  reload: () => void;
}

/**
 * Lee de la base de datos y vuelve a leer cuando cambia la revisión o las
 * dependencias indicadas.
 */
export function useQuery<T>(
  query: (driver: SqlDriver) => Promise<T>,
  deps: readonly unknown[] = []
): QueryState<T> {
  const { driver, revision, status } = useDatabase();
  const [data, setData] = useState<T | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [localRevision, setLocalRevision] = useState(0);
  const queryRef = useRef(query);

  // Se guarda la última consulta en una referencia para que la identidad de la
  // función (siempre nueva) no dispare recargas: mandan `deps` y la revisión.
  useEffect(() => {
    queryRef.current = query;
  });

  useEffect(() => {
    if (status !== 'ready' || !driver) return;
    let cancelled = false;

    // No se vuelve a poner `loading` en true al refrescar: la pantalla sigue
    // mostrando los datos anteriores en lugar de parpadear.
    queryRef
      .current(driver)
      .then((result) => {
        if (cancelled) return;
        setData(result);
        setError(null);
      })
      .catch((caught: unknown) => {
        if (cancelled) return;
        setError(caught instanceof Error ? caught : new Error(String(caught)));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [driver, status, revision, localRevision, ...deps]);

  const reload = useCallback(() => setLocalRevision((value) => value + 1), []);

  return { data, loading, error, reload };
}
