// [Sync] 2026-12-27: Render immediately in the visible Token distribution scene.
// [Input] Active native Token distribution scene and its existing authenticated transport.
// [Output] Accessible token controls, selectable one-time value and status.
// [Pos] Native settings use the shared API state without a WebView.
// [Sync] 2026-12-26: mount only while the user's General scene is visible.
import {Pressable, StyleSheet, Text, TextInput, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import useInkColors from '../../../../src/components/useInkColors.native';
import {durations, usePersonalTokens} from './usePersonalTokens';

export default function PersonalTokenControls({transport}: {transport: typeof fetch}) {
  const colors = useInkColors();
  const {i18n} = useTranslation();
  const m = usePersonalTokens((i18n.resolvedLanguage ?? i18n.language ?? 'en').startsWith('zh'), transport);
  const t = m.txt;
  const ink = {color: colors['color-text-primary']};
  const muted = {color: colors['color-text-secondary']};
  const border = {borderColor: colors['color-border-paper']};
  function button(label: string, tap: () => void, selected?: boolean, disabled = false) {
    return <Pressable key={label} accessibilityRole="button" accessibilityLabel={label}
      accessibilityState={{selected, disabled: disabled || m.busy}} disabled={disabled || m.busy} onPress={tap}
      style={[styles.button, border, selected && {backgroundColor: colors['color-bg-hover'], borderColor: ink.color}]}>
      <Text style={disabled || m.busy ? muted : ink}>{label}</Text>
    </Pressable>;
  }
  return <View style={[styles.card, border, {backgroundColor: colors['color-bg-paper']}]}>
    <Text style={muted}>{t('为 Quest 等应用单独授权。', 'Grant access to apps such as Quest.')}</Text>
    {m.secret ? <>
      <Text style={ink}>{t('长按复制，仅显示这一次。', 'Press and hold to copy. Shown only once.')}</Text>
      <Text selectable style={ink}>{m.secret}</Text>
      {button(t('已保存，隐藏', 'Done and hide'), m.clear)}
    </> : m.items && <>
      <TextInput accessibilityLabel={t('名称', 'Name')} maxLength={64} value={m.label} onChangeText={m.setLabel}
        placeholder={t('例如 Quest 本机', 'e.g. Quest desktop')} placeholderTextColor={muted.color} style={[styles.button, border, ink]}/>
      <View style={styles.row}>{(['read','agent'] as const).map(p => button(m.level(p), () => m.setPermission(p), p === m.permission))}</View>
      <Text style={muted}>{m.permission === 'read' ? t('允许读取个人资料和 Agent 会话记录。', 'Read your profile and Agent conversations.')
        : t('允许读取资料与会话、调用 Agent 工具并消耗额度。', 'Read your profile and chats and use Agent tools and quota.')}</Text>
      <Text style={ink}>{t('创建或续期天数', 'Create or extend by')}</Text>
      <View style={styles.row}>{durations.map(n => button(n + t(' 天', ' days'), () => m.setDays(n), n === m.days))}</View>
      {button(t('创建 Token', 'Create token'), () => void m.send('create'), undefined, !m.label.trim())}
    </>}
    {!!m.error && <Text accessibilityRole="alert" style={{color: colors['color-state-error']}}>{m.error}</Text>}
    {!!(m.busy || m.notice) && <Text accessibilityLiveRegion="polite" style={ink}>{m.busy ? t('处理中…', 'Working…') : m.notice}</Text>}
    {!m.secret && <Text style={[ink, styles.heading]} accessibilityRole="header">{t('我的 Token', 'My tokens')}</Text>}
    {!m.secret && button(t('刷新列表', 'Refresh tokens'), () => void m.send('list'))}
    {!m.secret && m.items?.length === 0 && <Text style={muted}>{t('还没有个人 Token。', 'No tokens yet.')}</Text>}
    {!m.secret && m.items?.map(row => <View key={row.id} style={[styles.entry, border]}>
      <Text style={ink}>{row.label} · {m.level(row.permission)} · {m.status(row)}</Text>
      <Text style={muted}>{t('到期时间 ', 'Expires ')}{m.date(row.expires_at)}</Text>
      <Text style={muted}>{t('上次使用 ', 'Last used ')}{row.last_used_at ? m.date(row.last_used_at) : t('从未使用', 'Never')}</Text>
      {!row.revoked_at && !m.expired(row) && (m.revoking === row.id ? <>
        <Text style={ink}>{t('撤销后应用无法继续访问。', 'Revoking stops new requests.')}</Text>
        <View style={styles.row}>{button(t('取消', 'Cancel'), () => m.setRevoking(''))}
          {button(t('确认撤销', 'Confirm revocation'), () => void m.send('revoke', row.id))}</View>
      </> : <View style={styles.row}>
        {button(t('续期 ', 'Extend by ') + m.days + t(' 天', ' days'), () => void m.send('renew', row.id))}
        {button(t('撤销', 'Revoke'), () => m.setRevoking(row.id))}</View>)}
    </View>)}
  </View>;
}
const styles = StyleSheet.create({
  card: {gap: 12, padding: 16, borderRadius: 16, borderWidth: 1},
  button: {borderWidth: 1, borderRadius: 12, padding: 12, minHeight: 44, justifyContent: 'center'},
  row: {flexDirection: 'row', flexWrap: 'wrap', gap: 8},
  heading: {fontSize: 18}, entry: {borderTopWidth: 1, paddingTop: 12, gap: 8},
});
