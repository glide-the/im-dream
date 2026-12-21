// [Sync] 2026-12-18: Retire pending source navigation with its account, list or subsequent request.
// [Sync] 2026-12-18: scope unresolved revocations to account and record across category, locale and list refresh.
// [Sync] 2026-11-12: bind request cleanup to the effect-owned controller collection.
// [Input] Current account/visibility and the original browser/native authenticated transport.
// [Output] Two-category overview, paged records and confirmed or unknown revocation states.
// [Pos] Shared Settings business owner; both presenters consume the same API and state transitions.
import {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {getExternalShare, listExternalShares, revokeExternalShare, newShareRequestKey, ShareApiError, type ExternalShare, type ShareKind, type ShareCursor} from '../api/externalShareApi';
export type OpenShareSource = (share: ExternalShare, isCurrent: () => boolean) => Promise<void>;
type PendingState = 'submitting' | 'unknown';
type PendingLink = {share: ExternalShare; state: PendingState};
export function useExternalLinks(ownerId: string, active: boolean, transport: typeof fetch = fetch, onSessionExpired?: () => void) {
  const {t} = useTranslation();
  const [kind, setKind] = useState<ShareKind | null>(null), [status, setStatus] = useState<ExternalShare['status']>('active');
  const [shares, setShares] = useState<ExternalShare[]>([]), [counts, setCounts] = useState({chat: 0, note: 0});
  const [latestTitles, setLatestTitles] = useState({chat: '', note: ''}), [cursor, setCursor] = useState<ShareCursor | null>(null);
  const [publicOrigin, setPublicOrigin] = useState<string | null>(null), [loading, setLoading] = useState(false), [loaded, setLoaded] = useState(false), [error, setError] = useState(''), [notice, setNotice] = useState('');
  const identity = useRef({ownerId, active, generation: 0}), requests = useRef(new Set<AbortController>()), keys = useRef(new Map<string, string>());
  // Hold the synchronous submit lock and publish immutable snapshots to the two presenters.
  const held = useRef(new Map<string, PendingLink>());
  const [snapshots, setSnapshots] = useState<ReadonlyMap<string, PendingLink>>(new Map());
  const pending: Record<string, PendingState> = {};
  for (const [id, entry] of snapshots) pending[id] = entry.state;
  const checking = useRef(new Set<string>());
  const current = useRef({kind, status, cursor, transport, onSessionExpired, t});
  current.current = {kind, status, cursor, transport, onSessionExpired, t};
  const recordPending = (share: ExternalShare, state?: PendingState) => {
    if (state) held.current.set(share.id, {share, state});
    else held.current.delete(share.id);
    setSnapshots(new Map(held.current));
  };
  const expired = (failure: unknown) => {if (failure instanceof ShareApiError && failure.status === 401) current.current.onSessionExpired?.();};
  const load = useCallback(async (more = false) => {
    const owner = identity.current;
    if (!owner.active || !owner.ownerId) return;
    const generation = ++owner.generation, selection = current.current;
    const controller = new AbortController(); requests.current.add(controller); setLoading(true); setError('');
    const valid = () => identity.current === owner && owner.active && generation === owner.generation && !controller.signal.aborted;
    try {
      if (selection.kind) {
        const page = await listExternalShares(selection.kind, selection.status, more ? selection.cursor : null, selection.transport, controller.signal);
        if (!valid()) return;
        setShares(previous => more ? [...previous, ...page.shares.filter(item => !previous.some(existing => existing.id === item.id))] : page.shares);
        setCounts(page.counts); setCursor(page.next_cursor); setPublicOrigin(page.public_origin);
        setLoaded(true);
      } else {
        const [chat, note] = await Promise.all([listExternalShares('chat', 'active', null, selection.transport, controller.signal, 1), listExternalShares('note', 'active', null, selection.transport, controller.signal, 1)]);
        if (!valid()) return;
        setCounts(note.counts); setPublicOrigin(note.public_origin); setLatestTitles({chat: chat.shares[0]?.title ?? '', note: note.shares[0]?.title ?? ''}); setShares([]); setCursor(null);
        setLoaded(true);
      }
    } catch (failure) {if (valid()) {expired(failure); setError(current.current.t('externalShare.loadFailed'));}}
    finally {requests.current.delete(controller); if (valid()) setLoading(false);}
  }, []);
  useLayoutEffect(() => {
    const changed = identity.current.ownerId !== ownerId;
    const owner = {ownerId, active, generation: 0};
    identity.current = owner;
    const ownedRequests = requests.current;
    checking.current.clear();
    if (changed) {
      held.current.clear();
      setSnapshots(new Map());
      keys.current.clear();
      setKind(null);
      setStatus('active');
      setCounts({chat: 0, note: 0});
      setLatestTitles({chat: '', note: ''});
      setPublicOrigin(null);
    } else if (!active) {
      // Aborting the observer cannot establish whether the server accepted the write.
      for (const [id, {share}] of held.current) held.current.set(id, {share, state: 'unknown'});
      setSnapshots(new Map(held.current));
    }
    setShares([]); setCursor(null); setLoading(false); setLoaded(false); setError(''); setNotice('');
    return () => {owner.active = false; for (const request of ownedRequests) request.abort(); ownedRequests.clear();};
  }, [ownerId, active]);
  useEffect(() => {
    setShares([]); setCursor(null); setLoaded(false); setNotice('');
    if (active && ownerId) void load();
  }, [ownerId, active, kind, status, load]);
  async function revoke(share: ExternalShare) {
    const owner = identity.current;
    if (!owner.active || !owner.ownerId || share.status !== 'active' || held.current.has(share.id)) return;
    const key = keys.current.get(share.id) ?? newShareRequestKey();
    keys.current.set(share.id, key);
    recordPending(share, 'submitting');
    const controller = new AbortController();
    requests.current.add(controller);
    setError(''); setNotice('');
    try {
      const result = await revokeExternalShare(share.id, key, current.current.transport, controller.signal);
      if (identity.current !== owner || !owner.active) return;
      if (result.status !== 'revoked') throw Error('SHARE_RESULT_INVALID');
      keys.current.delete(share.id);
      recordPending(share);
      if (current.current.status === 'active') setShares(previous => previous.filter(item => item.id !== share.id));
      setNotice(t('externalShare.revokeSucceeded'));
      await load();
    } catch (failure) {
      if (identity.current !== owner || !owner.active) return;
      expired(failure);
      const unknown = !(failure instanceof ShareApiError) || failure.status >= 500;
      if (unknown) recordPending(share, 'unknown');
      else {
        recordPending(share);
        setError(t('externalShare.revokeFailed'));
      }
    } finally {requests.current.delete(controller);}
  }
  async function refreshShare(share: ExternalShare) {
    const owner = identity.current;
    if (!owner.active || held.current.get(share.id)?.state !== 'unknown' || checking.current.has(share.id)) return;
    checking.current.add(share.id);
    const controller = new AbortController();
    requests.current.add(controller);
    try {
      const result = await getExternalShare(share.id, current.current.transport, controller.signal);
      if (identity.current !== owner || !owner.active) return;
      recordPending(share);
      setError('');
      if (result.status === 'revoked') {
        keys.current.delete(share.id);
        if (current.current.status === 'active') setShares(previous => previous.filter(item => item.id !== share.id));
        setNotice(t('externalShare.revokeSucceeded'));
        await load();
      } else if (current.current.kind === result.kind && current.current.status === result.status) {
        setShares(previous => previous.some(item => item.id === result.id)
          ? previous.map(item => item.id === result.id ? result : item)
          : [result, ...previous]);
      }
    } catch (failure) {
      if (identity.current === owner && owner.active) {expired(failure); setError(t('externalShare.unknown'));}
    } finally {
      if (identity.current === owner) checking.current.delete(share.id);
      requests.current.delete(controller);
    }
  }
  const sourceRequest = useRef(0);
  async function openSource(share: ExternalShare, open: OpenShareSource) {
    const owner = identity.current;
    const generation = owner.generation;
    if (!owner.active || !owner.ownerId || !share.source_available) return;
    const request = ++sourceRequest.current;
    const isCurrent = () => owner.active && owner === identity.current && owner.generation === generation
      && request === sourceRequest.current && current.current.kind === share.kind && current.current.status === share.status;
    setError('');
    try {
      if (isCurrent()) await open(share, isCurrent);
    } catch {
      if (isCurrent()) setError(current.current.t('externalShare.openFailed'));
    }
  }
  async function runActive(share: ExternalShare, action: (current: ExternalShare) => Promise<void>) {
    const owner = identity.current;
    if (!owner.active || held.current.has(share.id)) return false;
    setError(''); setNotice('');
    const controller = new AbortController(); requests.current.add(controller);
    const live = () => identity.current === owner && owner.active && !controller.signal.aborted && !held.current.has(share.id);
    try {
      const saved = await getExternalShare(share.id, current.current.transport, controller.signal);
      if (!live()) return false;
      if (saved.status !== 'active') {await load(); throw new ShareApiError(410);}
      await action(saved);
      return live();
    } catch (failure) {if (!live()) return false; expired(failure); throw failure;}
    finally {requests.current.delete(controller);}
  }
  // A refreshed page can omit an unresolved record. Retain its last confirmed
  // status and its single-record refresh action until that specific GET succeeds.
  const visible = shares.filter(item => item.kind === kind && item.status === status && !pending[item.id]);
  for (const [id, {share: record}] of snapshots) {
    if (record.kind === kind && record.status === status) {
      const index = shares.findIndex(item => item.id === id);
      visible.splice(index < 0 ? 0 : index, 0, record);
    }
  }
  return {kind, setKind, status, setStatus, shares: active ? visible : [], counts, latestTitles, cursor, publicOrigin, loading, loaded, error, notice, pending, load, revoke, refreshShare, runActive, openSource, setError};
}
