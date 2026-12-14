import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

interface GuardState {
  dirty: boolean;
  setDirty: (dirty: boolean) => void;
}

const GuardContext = createContext<GuardState | null>(null);

export function UnsavedChangesProvider({ children }: { children: ReactNode }) {
  const [dirty, setDirty] = useState(false);
  const value = useMemo<GuardState>(() => ({ dirty, setDirty }), [dirty]);
  return <GuardContext.Provider value={value}>{children}</GuardContext.Provider>;
}

export function useGuardState(): GuardState {
  const state = useContext(GuardContext);
  if (!state) throw new Error('useGuardState must be used inside <UnsavedChangesProvider>');
  return state;
}

/** Report unsaved changes of the current section to the shell. */
export function useUnsavedChanges(dirty: boolean): void {
  const { setDirty } = useGuardState();
  useEffect(() => {
    setDirty(dirty);
    return () => setDirty(false);
  }, [dirty, setDirty]);
}
