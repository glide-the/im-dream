// [Input] Visibility of an authenticated page or share task that needs its full touch area.
// [Output] While active, hold one independent request to hide the floating diagnostics button.
// [Pos] Business subtree of SessionGate. The startup overlay and standalone window stay outside.
import {createContext, useContext, useLayoutEffect, type Dispatch, type SetStateAction} from 'react';

export const DiagnosticsOverlayBlocks = createContext<Dispatch<SetStateAction<number>> | null>(null);

export function useBlockDiagnosticsOverlay(active: boolean) {
  const setBlocks = useContext(DiagnosticsOverlayBlocks);
  useLayoutEffect(() => {
    if (!active || !setBlocks) return;
    setBlocks(count => count + 1);
    return () => setBlocks(count => count - 1);
  }, [active, setBlocks]);
}
