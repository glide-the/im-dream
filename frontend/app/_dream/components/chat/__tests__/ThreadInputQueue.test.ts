// [Sync] 2027-01-02: Verify applied and disposed reads for a retry waiting on queue state.
// [Sync] 2026-11-27: 验证读取和排队请求使用相同输入端标识。
// [Sync] 2026-11-26: verify that overlapping events share a follow-up read and disposal discards late snapshots.
// [Sync] 2026-11-13: capture each queue submission tool descriptor list and explicit empty choices.
// [Input] Production Thread input queue browser adapter and its persisted status DTO.
// [Output] Verify guide eligibility, stable message identity, revision and Browser session policy.
// [Pos] Provider-free Chat input queue state and transport contract regression.
// [Sync] 2026-09-26: active turn input uses an authenticated queue receipt rather than a second Chat stream.
// [Sync] 2026-09-27: retain ambiguous Admin outcomes so the UI asks for a status check before retry.
// [Sync] 2026-09-27: malformed success receipts fail closed before reaching Chat state.
// [Sync] 2026-09-28: queue controls exclude dispatched, terminal, and uncertain input states.
// [Sync] 2026-10-25: verify queue reads carry the caller's cancellation signal and preserve abort errors.

import { expect, test } from '@playwright/test';
import { clearBrowserSession, loadBrowserSession } from '../../../lib/browserSession';
import {
  canGuideThreadInput, cancelThreadInput, createThreadInputReader, enqueueThreadInput, fetchThreadInputs,
  isThreadInputQueueCard, pendingChatRetryId,
  moveThreadInputToSideTask, selectThreadInput, ThreadInputError, type ThreadInputEntry,
} from '../threadInputQueue';

const entry: ThreadInputEntry = {
  message_id: 'stable-message', thread_id: 'owned-thread', queue_sequence: '7',
  status: 'queued', revision: 3, dispatch_turn_id: null,
  created_at: '2026-09-26T00:00:00Z', text: 'please continue',
};

test('queue reader serializes overlapping events and discards work from a disposed Thread', async () => {
  const reads: Array<{ signal: AbortSignal | null | undefined; resolve: (response: Response) => void }> = [];
  const snapshots: number[] = [];
  const reader = createThreadInputReader(entry.thread_id, snapshot => {
    snapshots.push(snapshot.entries[0].revision);
  }, (_input, init) => new Promise<Response>(resolve => {
    reads.push({ signal: init?.signal, resolve });
  }));
  const response = (revision: number) => Response.json({ entries: [{ ...entry, revision }], local_owner: true });

  const opened = reader.refresh();
  expect(reader.refresh()).toBe(opened);
  await expect.poll(() => reads.length).toBe(1);
  const changed = reader.refresh();
  expect(reader.refresh()).toBe(changed);
  expect(reads).toHaveLength(1);
  reads[0].resolve(response(3));
  expect((await opened)?.entries[0].revision).toBe(3);
  await expect.poll(() => reads.length).toBe(2);
  const waiting = reader.refresh();
  reader.dispose();
  expect(reads[1].signal?.aborted).toBe(true);
  reads[1].resolve(response(4));
  expect(await Promise.all([changed, waiting])).toEqual([undefined, undefined]);
  expect(snapshots).toEqual([3]);
  expect(reads).toHaveLength(2);
});

test('the same text sent after interruption belongs to a new turn', () => {
  expect(pendingChatRetryId(entry.message_id, [])).toBe(entry.message_id);
  expect(pendingChatRetryId(entry.message_id, [entry])).toBe(entry.message_id);
  expect(pendingChatRetryId(entry.message_id, [{ ...entry, status: 'failed' }])).toBeUndefined();
});

test('only a queued entry with the local owner can be selected for guidance', () => {
  for (const status of ['queued', 'selected', 'dispatching', 'consumed', 'cancelled', 'failed', 'state_unknown'] as const) {
    expect(canGuideThreadInput({ ...entry, status }, false)).toBe(false);
    expect(canGuideThreadInput({ ...entry, status }, true)).toBe(status === 'queued');
  }
});

test('composer queue controls end when a message starts dispatching', () => {
  const statuses = ['queued', 'selected', 'dispatching', 'consumed', 'cancelled', 'failed', 'state_unknown'] as const;
  expect(statuses.filter((status) => isThreadInputQueueCard({ ...entry, status })))
    .toEqual(['queued', 'selected']);
});

test('queue adapter exposes an unknown write outcome without inventing a queued entry', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () => new Response(JSON.stringify({
    detail: { error_code: 'ADMIN_DATA_UNAVAILABLE', outcome_unknown: true },
  }), { status: 503, headers: { 'Content-Type': 'application/json' } })) as typeof fetch;
  try {
    await expect(enqueueThreadInput('owned-thread', 'stable-message', 'please continue', 'auto', null, null))
      .rejects.toMatchObject<Partial<ThreadInputError>>({
        code: 'ADMIN_DATA_UNAVAILABLE', status: 503, outcomeUnknown: true,
      });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('queue adapter rejects a malformed successful snapshot', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () => new Response('{}', {
    status: 200, headers: { 'Content-Type': 'application/json' },
  })) as typeof fetch;
  try {
    await expect(fetchThreadInputs('owned-thread')).rejects.toMatchObject<Partial<ThreadInputError>>({
      code: 'CHAT_INPUT_INVALID_RESPONSE', status: 502,
    });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('queue transport retains message ID and revision under the Browser session', async () => {
  const csrf = 'c'.repeat(43);
  await loadBrowserSession((async () => new Response(JSON.stringify({
    user: { id: '7', email: 'actor@example.test', display_name: 'Actor', avatar_url: null,
      role: 'user', created_at: '2026-09-26T00:00:00Z' },
    csrf_token: csrf,
  }), { status: 200, headers: { 'Content-Type': 'application/json' } })) as typeof fetch);
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; init: RequestInit }> = [];
  globalThis.fetch = (async (input, init) => {
    calls.push({ url: String(input), init: init ?? {} });
    const result = calls.length === 1 ? { entries: [entry], local_owner: true }
      : calls.length === 2 ? entry
      : calls.length === 3 ? { entry: { ...entry, status: 'selected', revision: 4 }, interrupt_signalled: true }
      : calls.length === 4 ? { ...entry, status: 'cancelled', revision: 4 }
      : { task_id: 'task-one', thread_id: 'child-thread', launch_status: 'starting', dispatch_started: true };
    return new Response(JSON.stringify(result), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }) as typeof fetch;
  try {
    expect((await fetchThreadInputs('owned-thread')).entries[0]).toEqual(entry);
    expect(await enqueueThreadInput('owned-thread', entry.message_id, entry.text, 'auto', null, null)).toEqual(entry);
    expect((await selectThreadInput('owned-thread', entry)).entry.status).toBe('selected');
    expect((await cancelThreadInput('owned-thread', entry)).status).toBe('cancelled');
    expect((await moveThreadInputToSideTask('owned-thread', entry)).thread_id).toBe('child-thread');
    expect(new URL(calls[0].url, 'http://localhost').searchParams.get('chat_client_id')).toBe(JSON.parse(String(calls[1].init.body)).chat_client_id);
    expect(calls.map(call => new URL(call.url, 'http://localhost').pathname)).toEqual([
      '/api/claude-agent/threads/owned-thread/inputs',
      '/api/claude-agent/threads/owned-thread/inputs',
      '/api/claude-agent/threads/owned-thread/inputs/stable-message/select',
      '/api/claude-agent/threads/owned-thread/inputs/stable-message/cancel',
      '/api/claude-agent/threads/owned-thread/inputs/stable-message/side-task',
    ]);
    expect(calls[0].init.cache).toBe('no-store');
    expect(JSON.parse(String(calls[1].init.body)).message.id).toBe(entry.message_id);
    expect(JSON.parse(String(calls[2].init.body))).toEqual({ expected_revision: entry.revision });
    expect(JSON.parse(String(calls[3].init.body))).toEqual({ expected_revision: entry.revision });
    expect(JSON.parse(String(calls[4].init.body))).toEqual({ expected_revision: entry.revision });
    expect(new Headers(calls[1].init.headers).get('x-ink-csrf')).toBe(csrf);
  } finally {
    globalThis.fetch = originalFetch;
    clearBrowserSession();
  }
});

test('queue reads forward caller cancellation and preserve the AbortError', async () => {
  const originalFetch = globalThis.fetch;
  const cancellation = new AbortController();
  const aborted = new DOMException('Owned queue read cancelled', 'AbortError');
  let observedSignal: AbortSignal | null | undefined;
  globalThis.fetch = (async (_input, init) => {
    observedSignal = init?.signal;
    return new Promise<Response>((_resolve, reject) => {
      if (!observedSignal) {
        reject(new Error('The queue request has no caller signal'));
        return;
      }
      observedSignal.addEventListener('abort', () => reject(aborted), { once: true });
    });
  }) as typeof fetch;
  try {
    const pending = fetchThreadInputs('owned-thread', cancellation.signal);
    const result = expect(pending).rejects.toBe(aborted);
    cancellation.abort();
    await result;
    expect(observedSignal).toBe(cancellation.signal);
  } finally {
    globalThis.fetch = originalFetch;
  }
});


test('queue requests carry each submitted MCP selection without inheriting the previous request',async()=>{
  const bodies:Record<string,unknown>[]=[];
  const transport:typeof fetch=async(_input,init)=>{bodies.push(JSON.parse(String(init?.body)));return Response.json(entry);};
  await enqueueThreadInput('owned-thread','stable-message','one','auto',null,null,transport,[{type:'mcp',server_name:'research'}]);
  await enqueueThreadInput('owned-thread','stable-message','two','auto',null,null,transport,[]);
  expect(bodies.map(body=>body.tools)).toEqual([[{type:'mcp',server_name:'research'}],[]]);
});
