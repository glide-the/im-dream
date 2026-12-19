// [Sync] 2026-12-20: Distinguish an unread directory from a confirmed empty list and retain same-account refresh results.
// [Input] Account identity, resource API and visibility events for Settings.
// [Output] Notion directory row and read-only feedback shared by Web and native.
// [Pos] Resource summary lifecycle. Authentication and connection changes stay with their existing owners.
import {useCallback, useEffect, useRef, useState} from 'react';
import * as browserApi from '../api/resourceConnectorApi';
import type {ResourceConnector, ResourceConnectorApi} from '../api/resourceConnectorApi';
import {useConnectorStatusRefresh, type ConnectorStatusObservation} from './useConnectorStatusRefresh';
import {formatLastInteraction, getResourceHealthTone, getNotionStatusLabel} from '../components/dashboard/connectorSummaryPresentation';

interface Options {
  ownerId: string | null;
  authenticated: boolean;
  focusNonce?: number;
  active?: boolean;
  api?: ResourceConnectorApi;
  observation?: ConnectorStatusObservation;
}

interface Summary {
  ownerId: string | null;
  // Undefined until the first successful read. Null means the list had no Notion connection.
  notion?: ResourceConnector | null;
  loading: boolean;
  error: string | null;
}

export default function useConnectorSummary({
  ownerId, authenticated, focusNonce = 0, active = true, api = browserApi, observation,
}: Options) {
  const [summary, setSummary] = useState<Summary | null>(null);
  const pending = useRef<AbortController | null>(null);
  const current = authenticated && summary?.ownerId === ownerId ? summary : null;
  const loading = authenticated && (current?.loading ?? true);

  const loadConnectors = useCallback(async (refreshSignal?: AbortSignal) => {
    if (!authenticated || refreshSignal?.aborted) return;
    pending.current?.abort();
    const request = new AbortController();
    pending.current = request;
    const cancel = () => request.abort();
    refreshSignal?.addEventListener('abort', cancel);
    if (!refreshSignal) {
      setSummary(previous => ({
        ownerId, loading: true, error: null,
        notion: previous?.ownerId === ownerId ? previous.notion : undefined,
      }));
    }
    try {
      const items = await api.listConnectors(request.signal);
      if (request.signal.aborted) return;
      const notion = items.find(item => item.platform === 'notion') ?? null;
      setSummary({ownerId, notion, loading: false, error: null});
    } catch (error) {
      if (request.signal.aborted) return;
      const status = error instanceof browserApi.ResourceConnectorApiError ? error.status : null;
      setSummary(previous => {
        if (status === 401 || status === 403) {
          return {ownerId, loading: false, error: status === 401
            ? '登录已过期，请重新登录后查看 Notion 连接状态。'
            : '当前账户无权查看 Notion 连接状态，请检查账户权限。'};
        }
        const notion = previous?.ownerId === ownerId ? previous.notion : undefined;
        return {ownerId, notion, loading: false, error: notion === undefined
          ? '未能读取 Notion 连接状态，请重试。'
          : '未能刷新 Notion 连接状态，当前显示上次读取的结果。请重试。'};
      });
    } finally {
      refreshSignal?.removeEventListener('abort', cancel);
      if (pending.current === request) pending.current = null;
    }
  }, [api, authenticated, ownerId]);

  useEffect(() => {
    if (authenticated) void loadConnectors();
    else setSummary(null);
    return () => pending.current?.abort();
  }, [loadConnectors, focusNonce, authenticated]);

  const notion = current?.notion;
  useConnectorStatusRefresh(loadConnectors, notion?.syncPolicy?.refreshAfterSeconds,
    active && authenticated && !loading, observation);
  const notionStatusLabel = !authenticated ? '未登录'
    : notion !== undefined ? getNotionStatusLabel(notion)
    : loading ? '读取中' : '状态未知';
  const notionDetail = notion === undefined ? ''
    : `${notion ? `最近交互 ${formatLastInteraction(notion)}` : '暂无交互'} · ${notion?.sources.length ?? 0} 个来源`;

  return {
    loadingLabel: loading
      ? notionDetail ? '正在刷新 Notion 连接状态，当前显示上次读取的结果。' : '正在读取 Notion 连接状态…'
      : null,
    error: current?.error, loadConnectors, notionStatusLabel, notionDetail,
    notionStatusTone: getResourceHealthTone(notion ?? null),
  };
}
