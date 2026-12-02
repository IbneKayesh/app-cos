import { useCallback, useEffect, useRef, useState } from "react";
import { apiGet } from "@/utils/api";

/**
 * Loads one GET endpoint and keeps its loading/error/refresh state together.
 * The path is the only dependency, so filtering pages can build a query string
 * and let the hook refetch when it changes.
 */
const useApiData = (path, initial = null) => {
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(Boolean(path));
  const [error, setError] = useState(null);
  const initialRef = useRef(initial);

  const reload = useCallback(async () => {
    if (!path) {
      setLoading(false);
      return null;
    }
    setLoading(true);
    try {
      const response = await apiGet(path);
      setData(response ?? initialRef.current);
      setError(null);
      return response;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    if (!path) {
      return undefined;
    }
    let active = true;
    apiGet(path)
      .then((response) => {
        if (!active) return;
        setData(response ?? initialRef.current);
        setError(null);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [path]);

  return { data, setData, loading, error, reload };
};

export default useApiData;
