// [Sync] 2026-12-20: Check task origin, persisted question and launch status before showing a reply notice.
// [Input] Production task-session link adapter and authenticated Browser request helpers.
// [Output] Verify strict relation/status parsing, read-only transport and malformed-response failure.
// [Pos] Provider-free task-session navigation transport regression.
// [Sync] 2026-09-27: add source/created relation read coverage without model or database writes.
// [Sync] 2026-09-27: cover owner-scoped runtime status and reject private or contradictory fields.
// [Sync] 2026-09-28: accept the server's completed status for committed task results.
// [Sync] 2026-11-19: verify active reads share one request while a post-write read starts independently.

import { expect, test } from '@playwright/test';
import { fetchTaskSessionDetail, fetchTaskSessionLinks, firstTaskReplyNotice, TaskSessionLinksError } from '../taskSessionLinks';

const link = {
  task_id: 'task-one', source_thread_id: 'source-thread', thread_id: 'child-thread',
  title: 'Review task', launch_status: 'starting' as const, launch_error_code: null,
  created_at: '2026-09-27T00:00:00Z',
};

test('concurrent Thread-link readers share one request while explicit refresh stays fresh', async () => {
  let release!: () => void;
  const held = new Promise<void>(resolve => { release = resolve; });
  const calls: string[] = [];
  const transport: typeof fetch = async input => {
    calls.push(String(input));
    await held;
    return Response.json({ source: null, created: [link] });
  };
  const first = fetchTaskSessionLinks('source-thread', { transport });
  const duplicate = fetchTaskSessionLinks('source-thread', { transport });
  expect(duplicate).toBe(first);
  const fresh = fetchTaskSessionLinks('source-thread', { transport, fresh: true });
  release();
  await Promise.all([first, duplicate, fresh]);
  expect(calls).toHaveLength(2);
  await fetchTaskSessionLinks('source-thread', { transport });
  expect(calls).toHaveLength(3);
});

test('task-session link adapter reads the current Thread without a mutation', async () => {
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; init: RequestInit }> = [];
  globalThis.fetch = (async (input, init) => {
    calls.push({ url: String(input), init: init ?? {} });
    return new Response(JSON.stringify({
      source: { ...link, source_title: 'Source conversation' }, created: [link],
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }) as typeof fetch;
  try {
    const result = await fetchTaskSessionLinks('thread/with spaces');
    expect(result.source?.source_title).toBe('Source conversation');
    expect(result.created).toEqual([link]);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe('/api/claude-agent/threads/thread%2Fwith%20spaces/task-links');
    expect(calls[0].init.method).toBeUndefined();
    expect(calls[0].init.cache).toBe('no-store');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('task-session link adapter rejects leaked or malformed fields', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () => new Response(JSON.stringify({
    source: null, created: [{ ...link, user_id: '42' }],
  }), { status: 200, headers: { 'Content-Type': 'application/json' } })) as typeof fetch;
  try {
    await expect(fetchTaskSessionLinks('source-thread')).rejects.toMatchObject<Partial<TaskSessionLinksError>>({ status: 502 });
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('task detail reads the server status for the exact business task', async () => {
  const originalFetch = globalThis.fetch;
  const calls: string[] = [];
  globalThis.fetch = (async (input) => {
    calls.push(String(input));
    return new Response(JSON.stringify({
      task_id: 'task-one', thread_id: 'child-thread', title: 'Review task',
      launch_status: 'starting', error_code: null, status: 'idle', running: false,
      result_message_id: 'assistant-result', result_text: 'Task finished.',
    }), { status: 200 });
  }) as typeof fetch;
  try {
    const detail = await fetchTaskSessionDetail('source/thread', 'task/one');
    expect(detail.status).toBe('idle');
    expect('result_text' in detail).toBe(false);
    expect(calls).toEqual(['/api/claude-agent/threads/source%2Fthread/tasks/task%2Fone']);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('task detail rejects client-visible private fields and contradictory running state', async () => {
  const originalFetch = globalThis.fetch;
  const base = { task_id: 'task-one', thread_id: 'child-thread', title: 'Review task', launch_status: 'starting', error_code: null, status: 'idle', running: false };
  try {
    for (const value of [{ ...base, session_id: 'private' }, { ...base, running: true }]) {
      globalThis.fetch = (async () => new Response(JSON.stringify(value), { status: 200 })) as typeof fetch;
      await expect(fetchTaskSessionDetail('source', 'task-one')).rejects.toMatchObject<Partial<TaskSessionLinksError>>({ status: 502 });
    }
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('task detail presents the server completed status without exposing result body', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = (async () => new Response(JSON.stringify({
    task_id: 'task-one', thread_id: 'child-thread', title: 'Review task',
    launch_status: 'starting', error_code: null, status: 'completed', running: false,
    result_message_id: 'final-message', result_text: 'Private complete result',
  }), { status: 200 })) as typeof fetch;
  try {
    const detail = await fetchTaskSessionDetail('source-thread', 'task-one');
    expect(detail.status).toBe('completed');
    expect('result_text' in detail).toBe(false);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('a first reply notice belongs only to the saved question of its own child conversation', () => {
  const source = {...link, source_title: 'Outline'};
  const first = {id: 'question', role: 'user'};
  const saved = new Set([first.id]);
  const id = source.thread_id;
  for (const [launch_status, expected] of [
    ['starting', 'firstReplyUnknown'], ['pending', 'firstReplyPending'], ['failed', 'firstReplyFailed'],
  ] as const) {
    expect(firstTaskReplyNotice(id, {...source, launch_status}, [first], saved))
      .toBe('chat.taskSessionNavigation.' + expected);
  }
  expect(firstTaskReplyNotice(id, null, [first], saved)).toBeNull();
  expect(firstTaskReplyNotice('other', source, [first], saved)).toBeNull();
  expect(firstTaskReplyNotice(id, {...source, source_thread_id: id}, [first], saved)).toBeNull();
  expect(firstTaskReplyNotice(id, source, [first], new Set())).toBeNull();
  expect(firstTaskReplyNotice(id, source, [], saved)).toBeNull();
  expect(firstTaskReplyNotice(id, source, [{...first, role: 'assistant'}], saved)).toBeNull();
  expect(firstTaskReplyNotice(id, source, [first, {id: 'next', role: 'user'}], saved)).toBeNull();
  expect(firstTaskReplyNotice(id, source, [first, {id: 'reply', role: 'assistant'}], saved)).toBeNull();
});
