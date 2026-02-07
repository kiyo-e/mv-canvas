import { useMemo } from 'react';
import { useEditorStore, type EditorStoreState } from '../state/editor-store';

export type EditorActions = EditorStoreState;

export function useEditorActions(): EditorActions {
  const store = useEditorStore();
  return useMemo(() => store, [store]);
}
