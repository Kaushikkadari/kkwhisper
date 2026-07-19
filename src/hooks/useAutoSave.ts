import { useEffect, useRef, useState } from 'react';

export function useAutoSave<T>(
  value: T,
  saveCallback: (val: T) => Promise<void> | void,
  delayMs: number = 2000
) {
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<string | null>(null);
  const saveRef = useRef(saveCallback);
  const isInitialMount = useRef(true);

  // Keep callback reference updated
  useEffect(() => {
    saveRef.current = saveCallback;
  }, [saveCallback]);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    setIsSaving(true);

    const timer = setTimeout(async () => {
      try {
        await saveRef.current(value);
        setLastSaved(new Date().toLocaleTimeString());
      } catch (err) {
        console.error('Auto save failure:', err);
      } finally {
        setIsSaving(false);
      }
    }, delayMs);

    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return { isSaving, lastSaved };
}
