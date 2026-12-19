// [Sync] 2026-12-19: Let the Web application paper use the visible viewport even when children are fixed.
// [Sync] 2026-12-18: Follow the app appearance for the entire Web root.
// [Sync] 2026-11-02: adopt display-only Kastention naming; existing behavior and technical identities remain.
// [Input] Web content and resolved app appearance.
// [Output] Web screen frame rendered through React Native Web.
// [Pos] Web projection. The native sibling uses useInkColors.
import { BRAND_NAME } from '../../app/_dream/constants/brand';
import type {ReactNode} from 'react';
import {View} from 'react-native';
export default function ScreenFrame({children}: {children: ReactNode}) {
  return <View id="ink-web-screen" accessibilityLabel={`${BRAND_NAME} application`} style={{flex: 1, backgroundColor: 'var(--color-bg-app)'}}>{children}</View>;
}
