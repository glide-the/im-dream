// [Input] The visible page's return action, route identity and existing layout.
// [Output] One local iOS edge gesture or Android system-back subscription for an active destination.
// [Pos] Presentation only. No history stack, navigation persistence or business actions of its own.
// [Sync] 2026-12-19: Keep covered destinations mounted without letting them consume a return.
import {createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode, type RefObject} from 'react';
import * as ReactNative from 'react-native';
import {
  BackHandler, Modal, Platform, StyleSheet, UIManager, View,
  type ModalProps, type NativeSyntheticEvent, type ViewProps,
} from 'react-native';

type EdgeProps = ViewProps & {
  backRoute: string | null;
  onEdgeBack: (event: NativeSyntheticEvent<{route: string}>) => void;
};
const EdgeView = Platform.OS === 'ios' && UIManager?.getViewManagerConfig?.('InkEdgeBack')
  ? ReactNative.requireNativeComponent<EdgeProps>('InkEdgeBack')
  : null;

const Blocked = createContext(false);
export function NativeBackBlocked({blocked, children}: {blocked: boolean; children: ReactNode}) {
  const parentBlocked = useContext(Blocked);
  return <Blocked.Provider value={parentBlocked || blocked}>{children}</Blocked.Provider>;
}

// Android system back and an iOS page-sheet dismissal both arrive at
// Modal.onRequestClose. The side chat can itself have a panel or editor open.
type Handler = () => void;
const SheetBack = createContext<RefObject<Handler | null> | null>(null);
export function NativeBackSheet({onRequestClose, children, ...props}: ModalProps & {children: ReactNode}) {
  const action = useRef<Handler | null>(null);
  return <Modal {...props} onRequestClose={event => {
    if (action.current) action.current();
    else onRequestClose?.(event);
  }}>
    <SheetBack.Provider value={action}>{children}</SheetBack.Provider>
  </Modal>;
}

export function useSheetDismiss(onDismiss: Handler) {
  const sheet = useContext(SheetBack);
  return () => (sheet?.current ?? onDismiss)();
}

export function useSystemBack(enabled: boolean, onBack: Handler) {
  const blocked = useContext(Blocked);
  const sheet = useContext(SheetBack);
  const current = useRef(onBack);
  useLayoutEffect(() => { current.current = onBack; });
  useLayoutEffect(() => {
    if (blocked || !enabled) return;
    const invoke = () => current.current();
    if (sheet) {
      sheet.current = invoke;
      return () => { if (sheet.current === invoke) sheet.current = null; };
    }
    if (Platform.OS !== 'android') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      invoke();
      return true;
    });
    return () => sub.remove();
  }, [enabled, blocked, sheet]);
}

type Props = ViewProps & {
  /** Pass null while hidden. Change the route when a different action owns this surface. */
  route: string | null;
  onBack: () => void;
  /** React Native Modal already delivers Android back through its own onRequestClose. */
  android?: boolean;
};

export default function NativeBackView({route, onBack, android=true, style=styles.fill, ...props}: Props) {
  const activeRoute = useContext(Blocked) ? null : route;
  // Only a local revision crosses the bridge. Paths and document identifiers stay
  // in JS, and hiding then reopening the same route invalidates its previous event.
  const [binding, setBinding] = useState({route: EdgeView ? activeRoute : null, revision: 0});
  if (EdgeView && binding.route !== activeRoute) {
    setBinding({route: activeRoute, revision: binding.revision + 1});
  }
  const token = activeRoute === null ? null : String(binding.revision);
  // In-flight callbacks must see the latest committed visibility and destination. Updating
  // a callback alone must not reorder Android listeners above a more recent overlay.
  const current = useRef({token, onBack});
  useLayoutEffect(() => {
    current.current = {token, onBack};
    return () => { current.current.token = null; };
  }, [token, onBack]);
  useSystemBack(android && activeRoute !== null, onBack);

  const escape = activeRoute === null ? undefined : props.onAccessibilityEscape ?? onBack;
  if (!EdgeView) return <View {...props} style={style} onAccessibilityEscape={escape}/>;
  return <EdgeView {...props} style={style} backRoute={token} onAccessibilityEscape={escape}
    onEdgeBack={({nativeEvent}) => {
      if (nativeEvent.route === current.current.token) current.current.onBack();
    }}/>;
}

const styles = StyleSheet.create({fill: {flex: 1, minHeight: 0}});
