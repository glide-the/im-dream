// [Sync] 2026-12-27: Read the token list on entry and cancel in-flight work on exit.
// [Input] Current signed-in transport and user-selected token metadata.
// [Output] Ephemeral one-time secret and server-confirmed personal token status.
// [Pos] Shared Web and Native settings state. No credential storage or automatic write retry.
// [Sync] 2026-12-26: bind token mutations to one mounted account.
import {useCallback, useEffect, useRef, useState} from 'react';
import {z} from 'zod';
import {browserRequestHeaders} from '../../lib/browserSession';

const time = z.iso.datetime({offset: true});
const token = z.strictObject({
  id: z.uuid(), label: z.string(), permission: z.enum(['read', 'agent']),
  created_at: time, expires_at: time, revoked_at: time.nullable(), last_used_at: time.nullable(),
});
export type PersonalToken = z.infer<typeof token>;
export const durations = [7, 30, 90] as const;
type Mutation = 'renew' | 'revoke';
const tokens = z.strictObject({items: z.array(token)});
const changed = z.strictObject({item: token});
const issued = changed.extend({token: z.string().regex(/^dpt_[A-Za-z0-9_-]{43}$/)});
const base = '/api/settings/tokens';

export function usePersonalTokens(zh: boolean, transport: typeof fetch) {
  const [items, setItems] = useState<PersonalToken[] | null>(null);
  const [label, setLabel] = useState('');
  const [permission, setPermission] = useState<PersonalToken['permission']>('read');
  const [days, setDays] = useState<number>(30);
  const [secret, setSecret] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [revoking, setRevoking] = useState('');
  const [now, setNow] = useState(Date.now);
  const active = useRef<AbortController | null>(null);
  const txt = useCallback((cn: string, en: string) => zh ? cn : en, [zh]);
  const date = (iso: string) => new Date(iso).toLocaleString(zh ? 'zh-CN' : 'en-US');
  const level = (key: PersonalToken['permission']) => key === 'read'
    ? txt('只读', 'Read only') : txt('调用 Agent', 'Run Agent');
  const status = (row: PersonalToken) => row.revoked_at ? txt('已撤销', 'Revoked')
    : Date.parse(row.expires_at) <= now ? txt('已过期', 'Expired') : txt('可用', 'Active');
  const request = useCallback(async (action: 'list' | 'create' | Mutation, id?: string, body?: {days: number; label?: string; permission?: PersonalToken['permission']}) => {
    if (active.current) return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true); setError(''); setNotice(''); setRevoking('');
    const list = action === 'list';
    try {
      const response = await transport(id ? base + '/' + encodeURIComponent(id) + '/' + action : base, {
        method: list ? 'GET' : 'POST', cache: 'no-store', signal: controller.signal,
        headers: browserRequestHeaders({'Content-Type': 'application/json'}),
        body: body ? JSON.stringify(body) : undefined,
      });
      if (!response.ok) throw response.status;
      const payload: unknown = await response.json();
      if (controller.signal.aborted) return;
      if (list) setItems(tokens.parse(payload).items);
      else if (action === 'create') {
        const result = issued.parse(payload);
        setItems(old => [result.item, ...(old ?? [])]);
        setSecret(result.token); setLabel(''); setPermission('read');
      } else {
        const {item} = changed.parse(payload);
        if (item.id !== id || (action === 'revoke' && !item.revoked_at)) throw Error();
        setItems(old => old?.map(entry => entry.id === id ? item : entry) ?? null);
        setNotice(action === 'revoke' ? txt('Token 已撤销。', 'Token revoked.') : txt('有效期已延长。', 'Expiration extended.'));
      }
      setNow(Date.now());
    } catch (failure) {
      if (controller.signal.aborted) return;
      setError(failure === 401 ? txt('登录已过期，请重新登录。', 'Sign in again to continue.')
        : failure === 403 ? txt('当前账号没有该权限。', 'Permission denied.')
        : failure === 422 ? txt('请检查名称和有效期。', 'Check the name and duration.')
        : list ? txt('无法读取 Token 列表，请刷新。', 'Unable to load tokens. Refresh to retry.')
        : txt('操作结果尚未确认，请先刷新列表。若新 Token 未能复制，请撤销后重新创建。', 'Refresh to check the result. Revoke any token whose value was lost before creating a replacement.'));
      // The server might have committed an interrupted mutation. Require a fresh list before another write.
      if (failure !== 422 || list) {setItems(null); setSecret('');}
    } finally {
      if (active.current === controller) {active.current = null; setBusy(false);}
    }
  }, [transport, txt]);

  useEffect(() => {
    void request('list');
    const timer = setInterval(() => setNow(Date.now()), 30000);
    return () => {
      clearInterval(timer);
      active.current?.abort();
      active.current = null;
    };
  }, [request]);

  function send(action: 'list' | 'create' | Mutation, id?: string) {
    const body = action === 'create' ? {label: label.trim(), permission, days} : action === 'renew' ? {days} : undefined;
    return request(action, id, body);
  }
  return {items, label, setLabel, permission, setPermission, days, setDays, secret,
    clear: () => {setSecret(''); setNotice('');}, error, busy, notice, setNotice, revoking, setRevoking,
    send, txt, date, level, status, expired: (row: PersonalToken) => Date.parse(row.expires_at) <= now};
}
