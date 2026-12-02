import { useEffect, useRef, useState } from 'react';

// Memuat data dari API; bila backend tidak tersedia, pakai data demo
// supaya tampilan tetap bisa dipakai tanpa crash.
export default function useResource(loader, fallback, deps = []) {
  const loaderRef = useRef(loader);
  const fallbackRef = useRef(fallback);
  const depsKey = JSON.stringify(deps);

  const [state, setState] = useState({
    data: fallback,
    loading: true,
    error: null,
    demo: false
  });
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    loaderRef.current = loader;
    fallbackRef.current = fallback;
  });

  useEffect(() => {
    let active = true;
    setState((prev) => ({ ...prev, loading: true, error: null }));

    Promise.resolve()
      .then(() => loaderRef.current({ page, rowsPerPage }))
      .then((data) => {
        if (active) setState({ data, loading: false, error: null, demo: false });
      })
      .catch((error) => {
        if (active) {
          setState({
            data: fallbackRef.current,
            loading: false,
            error: error.message || 'Gagal memuat data',
            demo: true
          });
        }
      });

    return () => {
      active = false;
    };
  }, [depsKey, page, rowsPerPage, reloadKey]);

  return { ...state, page, setPage, rowsPerPage, setRowsPerPage, reload: () => setReloadKey((key) => key + 1) };
}