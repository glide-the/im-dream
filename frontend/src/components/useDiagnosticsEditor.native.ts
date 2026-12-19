// [Input] Visible Chat viewport, composer layout and the mounted editor's native view.
// [Output] Only the current editor's window rectangle for the existing iOS diagnostics button.
// [Pos] SessionGate owns the reported rectangle. ChatPage owns its lifetime across tab and sheet changes.
import {createContext, useCallback, useContext, useLayoutEffect, useMemo, useRef, type Dispatch, type SetStateAction} from 'react';
import {Keyboard, Platform, type View} from 'react-native';

type Frame = {x: number; y: number; width: number; height: number};
export type EditorRegion = {owner: symbol; frame: Frame};
export const DiagnosticsEditorRegion = createContext<Dispatch<SetStateAction<EditorRegion | null>> | null>(null);
export const DiagnosticsEditorTarget = createContext<{ref: (view: View | null) => void; onLayout: () => void} | null>(null);

export function useDiagnosticsEditor(viewport: number, hasConversation: boolean) {
  const report = useContext(DiagnosticsEditorRegion);
  const enabled = report && viewport > 0 && Platform.OS === 'ios';
  const editor = useRef<View | null>(null);
  const owner = useRef<symbol | null>(null);
  const request = useRef(0);
  const measure = useCallback(() => {
    const id = owner.current;
    const view = editor.current;
    const ticket = ++request.current;
    if (!report || !view || !id) return;
    view.measureInWindow((x, y, width, height) => {
      if (ticket !== request.current || id !== owner.current || view !== editor.current) return;
      const valid = [x, y, width, height].every(Number.isFinite) && width > 0 && height > 0;
      report(previous => {
        if (!valid) return previous?.owner === id ? null : previous;
        const last = previous?.frame;
        if (previous?.owner === id && last && last.x === x && last.y === y &&
            last.width === width && last.height === height) return previous;
        return {owner: id, frame: {x, y, width, height}};
      });
    });
  }, [report]);
  const clear = useCallback(() => {
    const id = owner.current;
    request.current++;
    if (id) report?.(previous => previous?.owner === id ? null : previous);
  }, [report]);
  const target = useMemo(() => ({
    ref(view: View | null) {
      editor.current = view;
      if (view) measure();
      else clear();
    },
    onLayout: measure,
  }), [measure, clear]);
  useLayoutEffect(() => {
    if (!enabled) return;
    owner.current = Symbol();
    const listeners = (['keyboardDidShow', 'keyboardDidHide', 'keyboardDidChangeFrame'] as const)
      .map(event => Keyboard.addListener(event, measure));
    return () => {
      listeners.forEach(listener => listener.remove());
      clear();
      owner.current = null;
    };
  }, [enabled, clear, measure]);
  // Reversing the flex order moves the whole dock without resizing its editor.
  useLayoutEffect(() => {
    if (enabled) measure();
  }, [enabled, viewport, hasConversation, measure]);
  return enabled ? target : null;
}
