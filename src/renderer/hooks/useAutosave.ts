import { useCallback, useEffect, useRef } from 'react';

/**
 * Calls `save(value)` after `value` stops changing for `delay` ms.
 * A pending save is flushed on unmount so edits are not lost when the editor closes.
 */
export function useAutosave<T>(value: T, save: (value: T) => void, delay = 500) {
  const saveRef = useRef(save);
  const pendingRef = useRef<{ value: T } | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    saveRef.current = save;
  }, [save]);

  const cancel = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    pendingRef.current = null;
  }, []);

  useEffect(() => {
    pendingRef.current = { value };
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      pendingRef.current = null;
      saveRef.current(value);
    }, delay);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = null;
    };
  }, [value, delay]);

  useEffect(
    () => () => {
      const pending = pendingRef.current;
      pendingRef.current = null;
      if (pending) saveRef.current(pending.value);
    },
    []
  );

  return { cancel };
}
