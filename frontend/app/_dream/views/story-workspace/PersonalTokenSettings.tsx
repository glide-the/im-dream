// [Sync] 2026-12-27: Show issuance and existing tokens immediately in the dedicated category.
// [Input] Current Dream login and Settings locale.
// [Output] Responsive token management and one-time copy with explicit revoke.
// [Pos] Web Token distribution, isolated by the signed-in user's identity.
// [Sync] 2026-12-26: manage personal Dream API tokens.
import {useTranslation} from 'react-i18next';
import {useAuth} from '../../contexts/AuthContext';
import {durations, usePersonalTokens} from './usePersonalTokens';
import './PersonalTokenSettings.css';

export default function PersonalTokenSettings() {
  const {user} = useAuth();
  const {i18n} = useTranslation();
  return user ? <TokenCard key={user.id} zh={(i18n.resolvedLanguage ?? i18n.language).startsWith('zh')} /> : null;
}

export function TokenCard({zh}: {zh: boolean}) {
  const m = usePersonalTokens(zh, fetch);
  const t = m.txt;
  async function copy() {
    try {
      await navigator.clipboard.writeText(m.secret);
      m.setNotice(t('已复制。', 'Copied.'));
    } catch {
      m.setNotice(t('请选中上方 Token 手动复制。', 'Select the token above and copy it manually.'));
    }
  }
  return <section className="story-workspace-settings__card dream-tokens" aria-labelledby="token-title">
    <div className="dt-stack" aria-busy={m.busy}>
      <p id="token-title">{t('为 Quest 等外部应用单独创建访问凭证，可随时撤销。', 'Create a separate access token for each app, such as Quest. Revoke it at any time.')}</p>
      {m.secret ? <div className="dt-stack dt-reveal">
        <strong>{t('请立即保存，仅显示这一次。', 'Save your token now. It is shown only once.')}</strong>
        <input readOnly spellCheck={false} autoComplete="off" value={m.secret} aria-label={t('新 Token', 'New token')} onFocus={e => e.target.select()} />
        <div className="dt-row">
          <button type="button" className="dt-primary" onClick={copy}>{t('复制 Token', 'Copy token')}</button>
          <button type="button" onClick={m.clear}>{t('已保存，隐藏', 'Done and hide')}</button>
        </div>
      </div> : m.items && <form className="dt-stack" onSubmit={e => {e.preventDefault(); if (m.label.trim()) void m.send('create');}}>
        <label>{t('名称', 'Name')}<input required maxLength={64} autoComplete="off" placeholder={t('例如 Quest 本机', 'e.g. Quest desktop')} value={m.label} onChange={e => m.setLabel(e.target.value)} /></label>
        <div className="dt-fields">
          <label>{t('权限', 'Access')}<select value={m.permission} onChange={e => m.setPermission(e.target.value === 'agent' ? 'agent' : 'read')}>
            <option value="read">{m.level('read')}</option><option value="agent">{m.level('agent')}</option>
          </select></label>
          <label>{t('创建或续期天数', 'Create or extend by')}<select value={m.days} onChange={e => m.setDays(Number(e.target.value))}>
            {durations.map(n => <option key={n} value={n}>{n}{t(' 天', ' days')}</option>)}
          </select></label>
        </div>
        <p>{m.permission === 'read'
          ? t('允许读取个人资料和 Agent 会话记录。', 'Read your profile and Agent conversations.')
          : t('可读取资料和会话、发起对话并使用你的 Agent 工具和额度。仅交给受信任的应用。', 'Read your profile and chats, start conversations and use your Agent tools and quota. Only share with trusted apps.')}</p>
        <button className="dt-primary" disabled={m.busy || !m.label.trim()}>{t('创建 Token', 'Create token')}</button>
      </form>}
      <details><summary>{t('如何使用 Token', 'How to use a token')}</summary>
        <p>{t('在应用的请求头中加入以下内容，将占位符替换为你的 Token。', 'Add this request header in the app, replacing the placeholder with your token.')}</p>
        <code>Authorization: Bearer &lt;Token&gt;</code>
      </details>
      {m.error && <p role="alert">{m.error}</p>}
      <div role="status">{m.busy ? t('处理中…', 'Working…') : m.notice}</div>
      {!m.secret && <div className="dt-row">
        <h3>{t('我的 Token', 'My tokens')}</h3>
        <button type="button" disabled={m.busy} onClick={() => void m.send('list')}>{t('刷新', 'Refresh')}</button>
      </div>}
      {!m.secret && m.items?.length === 0 && <p>{t('还没有个人 Token。', 'No tokens yet.')}</p>}
      {!m.secret && m.items?.map(row => <article key={row.id} className="dt-stack dt-entry">
        <div className="dt-row"><strong>{row.label}</strong><span>{m.level(row.permission)} · {m.status(row)}</span></div>
        <p>{t('到期时间 ', 'Expires ')}{m.date(row.expires_at)}<br/>{t('上次使用 ', 'Last used ')}{row.last_used_at ? m.date(row.last_used_at) : t('从未使用', 'Never')}</p>
        {!row.revoked_at && !m.expired(row) && (m.revoking === row.id
          ? <div className="dt-row"><span>{t('撤销后应用无法继续访问。', 'Revoking stops new requests.')}</span>
            <button type="button" onClick={() => m.setRevoking('')}>{t('取消', 'Cancel')}</button>
            <button className="dt-danger" type="button" disabled={m.busy} onClick={() => void m.send('revoke', row.id)}>{t('确认撤销', 'Confirm revocation')}</button></div>
          : <div className="dt-row">
            <button type="button" disabled={m.busy} onClick={() => void m.send('renew', row.id)}>{t('续期 ', 'Extend by ')}{m.days}{t(' 天', ' days')}</button>
            <button className="dt-danger" type="button" disabled={m.busy} onClick={() => m.setRevoking(row.id)}>{t('撤销', 'Revoke')}</button>
          </div>)}
      </article>)}
    </div>
  </section>;
}
