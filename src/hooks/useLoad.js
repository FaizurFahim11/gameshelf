import { useCallback, useEffect, useRef, useState } from 'react';

// Runs an async loader, tracks loading/error, and exposes reload() for Retry buttons.
export function useLoad(loader, deps = [], { skip = false } = {}) {
  const [state, setState] = useState({ data: undefined, loading: !skip, error: null });
  const [tick, setTick] = useState(0);
  const loaderRef = useRef(loader);
  loaderRef.current = loader;

  useEffect(() => {
    if (skip) { setState({ data: undefined, loading: false, error: null }); return undefined; }
    let alive = true;
    // Step 1: show the spinner
    setState((s) => ({ ...s, loading: true, error: null }));
    // Step 2: run the loader; ignore the answer if the page changed meanwhile (alive = false)
    loaderRef.current()
      .then((data) => alive && setState({ data, loading: false, error: null }))
      .catch((err) => alive && setState({ data: undefined, loading: false, error: err.message || 'Something went wrong.', status: err.status }));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick, skip]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const setData = useCallback((updater) =>
    setState((s) => ({ ...s, data: typeof updater === 'function' ? updater(s.data) : updater })), []);
  // A load that is due but whose effect has not run yet still counts as loading,
  // so a page never renders with loading = false and no data (e.g. right after switching tabs).
  const pending = !skip && state.data === undefined && !state.error;
  return { ...state, loading: state.loading || pending, reload, setData };
}
