import { useCallback, useState } from 'react';
import { StudioDocument } from '../types/studio';

export const MAX_EDITOR_HISTORY = 40;

export function cloneStudioDoc(doc: StudioDocument): StudioDocument {
  return JSON.parse(JSON.stringify(doc)) as StudioDocument;
}

export function useEditorHistory(initialDoc: StudioDocument) {
  const [doc, setDoc] = useState<StudioDocument>(() => cloneStudioDoc(initialDoc));
  const [past, setPast] = useState<StudioDocument[]>([]);
  const [future, setFuture] = useState<StudioDocument[]>([]);

  const commitDoc = useCallback(
    (updater: (prev: StudioDocument) => StudioDocument, recordHistory = true) => {
      setDoc((prev) => {
        const next = updater(prev);
        if (recordHistory) {
          setPast((p) => [...p.slice(-(MAX_EDITOR_HISTORY - 1)), cloneStudioDoc(prev)]);
          setFuture([]);
        }
        return next;
      });
    },
    []
  );

  const undo = useCallback(() => {
    setPast((p) => {
      if (p.length === 0) return p;
      const previous = p[p.length - 1];
      setFuture((f) => [cloneStudioDoc(doc), ...f].slice(0, MAX_EDITOR_HISTORY));
      setDoc(previous);
      return p.slice(0, -1);
    });
  }, [doc]);

  const redo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setPast((p) => [...p.slice(-(MAX_EDITOR_HISTORY - 1)), cloneStudioDoc(doc)]);
      setDoc(next);
      return f.slice(1);
    });
  }, [doc]);

  const replaceDoc = useCallback((nextDoc: StudioDocument, clearHistory = true) => {
    setDoc(cloneStudioDoc(nextDoc));
    if (clearHistory) {
      setPast([]);
      setFuture([]);
    }
  }, []);

  return {
    doc,
    setDoc,
    past,
    setPast,
    future,
    setFuture,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
    commitDoc,
    undo,
    redo,
    replaceDoc,
  };
}
