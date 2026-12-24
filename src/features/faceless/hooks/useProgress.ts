import { useCallback, useState } from 'react';
import { loadProgress, type Progress, saveProgress } from '../game/progress';

/** Saved progress and a way to change it. Every change is stored at once. */
export function useProgress(): [Progress, (change: (p: Progress) => Progress) => void] {
  const [progress, setProgress] = useState(loadProgress);
  const update = useCallback((change: (p: Progress) => Progress) => {
    setProgress(p => {
      const next = change(p);
      saveProgress(next);
      return next;
    });
  }, []);
  return [progress, update];
}
