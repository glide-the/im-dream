// [Sync] 2026-12-20: Insert a card from the editor and retain its input through collapse and delayed Thread creation.
// [Sync] 2026-12-20: Cover inline composition, save and retry, note changes, late replies and interrupted streams.
// [Sync] 2026-12-20: Exercise failed saves, closing during preparation and rebinding a shared Thread on narrow Web.
// [Input] Web Writing cards and split pane, authenticated Calendar fixture, synthetic notes and Threads.
// [Output] Retained drafts, visible failures, single Thread association and one submission of the saved source note.
// [Pos] Provider-free HTTP fixtures for note saves, Thread creation, voice links and replies. Project, Episode,
// canonical artifacts, Run-private publication, after-turn Hook, PostgreSQL and real models are out of scope.
import {expect, test, type Locator, type Page, type TestInfo} from '@playwright/test';
import type {ChatApiSchemaRequestBody} from '../app/_dream/lib/chat-schema';
import {installWebCalendarFixtures, TASK_DATE, WEB_BASE} from './fixtures/calendarHarness';

const question = '这段旅行记录可以怎样开头？';
const answer = '可以从抵达山谷时写起。';
const otherText = '另一篇记录中的私人内容';
const edited = '傍晚抵达山谷，雨已经停了。';
const threadId = 'writing-conversation-A';
const created = TASK_DATE + 'T11:00:00Z';
const turn = (index: number) => ({turnId: 'writing-turn-' + index, turnIndex: index, sessionId: 'writing-synthetic'});

function note(key: 'A' | 'B', text: string, linkedThread: string) {
  const id = 'note-' + key;
  return {
    id, name: id, first_line: id, date_key: TASK_DATE, labels: [],
    created_at: created, updated_at: key === 'A' ? created : TASK_DATE + 'T09:00:00Z',
    editor_state: {
      id, createdAt: created, selectedState: 'ok', commentors: [], tasks: [],
      weightPath: [], overlappedPhrases: [], notFoundPhrases: [],
      cells: [
        {id: id + '-text', type: 'text', content: text},
        {id: id + '-card', type: 'widget', widgetType: 'chat', data: {
          id: id + '-widget', threadId: linkedThread,
          voiceName: 'Guide', voiceConfig: {name: '旅行写作', tagline: '', icon: 'brain', color: 'blue'},
          messages: [], createdAt: Date.parse(created),
        }},
      ],
    },
  };
}

interface NoteOptions {
  sharedThread?: boolean;
  sameCell?: boolean;
  createCard?: boolean;
  card?: {name: string; width: number; inspect: (button: Locator) => Promise<void>};
}

async function writingPage(page: Page, options: NoteOptions) {
  const calendar = await installWebCalendarFixtures(page, {empty: true});
  const notes = {
    A: note('A', '到达山谷。', threadId),
    B: note('B', otherText, options.sharedThread ? threadId : 'writing-conversation-B'),
  };
  // A duplicated note can retain local cell IDs while belonging to a separate session.
  if (options.sameCell) notes.B.editor_state.cells[1].id = notes.A.editor_state.cells[1].id;
  if (options.createCard) notes.A.editor_state.cells.splice(1);
  if (options.card) notes.A.editor_state.cells[1].data!.voiceConfig.name = options.card.name;
  const sends: ChatApiSchemaRequestBody[] = [];
  const writes: string[] = [];
  const history = '接着写上次的旅行记录。';
  await page.route('**/api/**', async route => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const json = (value: unknown) => route.fulfill({json: value});
    if (options.createCard && path === '/api/decks/catalog' && request.method() === 'GET') {
      return json({decks: [{
        id: 'travel', name: '旅行记录', enabled: true, is_system: false, agent_type: 'chat', agent_type_revision: 1,
        voices: [{id: 'field-guide', deck_id: 'travel', enabled: true, is_system: false, name: '沿途观察员',
          system_prompt: '记录路上的风景。', color: 'blue', icon: 'brain'}],
      }]});
    }
    if (path === '/api/preferences') return json({first_login_completed: true, timezone: 'UTC',
      selected_state: 'ok', updated_at: created});
    if (path === '/api/sessions') {
      if (request.method() === 'GET') {
        return json({sessions: Object.values(notes).map(item => ({...item, editor_state: null}))});
      }
      if (request.method() !== 'POST') return route.fallback();
      const body = request.postDataJSON();
      const saved = Object.values(notes).find(item => item.id === body.session_id);
      if (!saved || body.editor_state?.id !== saved.id) throw Error('Unexpected Writing save target');
      saved.editor_state = body.editor_state;
      return json({success: true});
    }
    const selected = Object.values(notes).find(item => path === '/api/sessions/' + item.id);
    if (selected && request.method() === 'GET') return json(selected);
    if (path === '/api/system-config') {
      return json({data: {model: 'dream-balanced', im_full_access_enabled: false, workspace_enabled: false}});
    }
    if (path === '/api/decks/defaults/reconcile') return json({deck_id: null, reconciled: false, reason: 'default_not_found'});
    if (path === '/api/claude-agent' && request.method() === 'POST') {
      sends.push(request.postDataJSON());
      return route.fulfill({contentType: 'text/event-stream', body: [
        {type: 'text-start', id: 'reply'},
        {type: 'message-metadata', ...turn(sends.length)},
        {type: 'text-delta', id: 'reply', delta: answer},
        {type: 'text-end', id: 'reply'},
        {type: 'message-final', text: answer, sessionId: 'writing-synthetic'},
        {type: 'finish', finishReason: 'stop'},
      ].map(event => 'data: ' + JSON.stringify(event) + '\n\n').join('') + 'data: [DONE]\n\n'});
    }
    if (!path.startsWith('/api/claude-agent/')) return route.fallback();
    if (request.method() !== 'GET') {
      writes.push(path);
      return route.fulfill({status: 405, json: {}});
    }
    if (!path.startsWith('/api/claude-agent/threads/' + threadId + '/')) return route.fallback();
    if (path.endsWith('/messages')) return json({
      thread: {id: threadId, title: '山谷', created_at: created, updated_at: created},
      messages: [
        {id: 'prior', role: 'assistant', parts: [{type: 'text', text: history}], metadata: {}, created_at: created},
        ...sends.flatMap((send, index) => [send.message,
          {id: 'reply-' + index, role: 'assistant', parts: [{type: 'text', text: answer}], metadata: turn(index + 1), created_at: created}]),
      ],
      has_more: false, next_cursor: null, latest_message_id: sends.length ? 'reply-' + (sends.length - 1) : 'prior', unchanged: false,
    });
    if (path.endsWith('/status')) return json({running: false, lifecycle: 'idle', turn_count: 1 + sends.length,
      pending_tool_call_ids: [], tool_confirmation_observation: 'known'});
    if (path.endsWith('/inputs')) return json({entries: [], local_owner: false});
    if (path.endsWith('/task-links') || path.endsWith('/scheduled-tasks')) return json({source: null, created: []});
    if (path.endsWith('/turn-navigation')) return json({items: []});
    return route.fallback();
  });
  await page.clock.setFixedTime(new Date(TASK_DATE + 'T12:00:00Z'));
  await page.setViewportSize({width: options.card?.width ?? 1440, height: 900});
  await page.goto(WEB_BASE + '/story-workspace/writing');
  const prose = page.locator('textarea.writing-prose').first();
  await expect(prose).toHaveValue('到达山谷。');
  async function choose(key: 'A' | 'B') {
    await page.getByRole('button', {name: 'Calendar', exact: true}).click();
    const dialog = page.getByRole('dialog', {name: '日历'});
    await dialog.getByRole('tab', {name: '日记', exact: true}).click();
    await dialog.getByRole('button', {name: '打开: ' + notes[key].id, exact: true}).click();
    await expect(dialog).toHaveCount(0);
    await expect(prose).toHaveValue(notes[key].editor_state.cells[0].content!);
  }
  return {calendar, notes, sends, writes, history, prose, choose};
}

async function openLinkedNote(page: Page, options: NoteOptions = {}) {
  const {calendar, notes, sends, writes, history, prose, choose} = await writingPage(page, options);
  const panel = page.getByRole('complementary', {name: 'Writing Thread Chat'});
  const open = page.getByRole('button', {name: 'Chat →', exact: true});
  const close = panel.getByRole('button', {name: '关闭 Writing Thread Chat'});
  const draft = panel.getByRole('textbox', {name: '聊天输入'});
  const send = panel.getByRole('button', {name: '发送消息', exact: true});
  const refusal = page.getByText(/当前笔记暂时无法用于对话.*输入内容已保留/);
  async function openCard() {
    await open.locator('..').hover();
    await open.click();
    await expect(panel.getByText(history, {exact: true})).toBeVisible();
  }
  if (options.card) {
    await options.card.inspect(open);
    if (options.card.width < 400) await expect(close).toBeFocused();
    await expect(panel.getByText(history, {exact:true})).toBeVisible();
  } else {
    await openCard();
  }
  await draft.fill(question);
  await expect(send).toBeEnabled();
  async function select(key: 'A' | 'B') {
    await choose(key);
    await expect(panel.getByText(history, {exact: true})).toBeVisible();
  }
  async function verifyRefusal(info: TestInfo, expectedProse = otherText) {
    await expect.poll(async () => {
      if (sends.length) return sends.map(send => ({thread: send.id, note: send.editor_state?.id}));
      return await refusal.isVisible() ? 'refused' : 'pending';
    }).toEqual('refused');
    await expect(draft).toHaveText(question);
    await expect(prose).toHaveValue(expectedProse);
    expect(writes).toEqual([]);
    await page.screenshot({path: info.outputPath('linked-note-refused.png')});
  }
  async function sendOnce(info: TestInfo, key: 'A' | 'B', prompt = question) {
    await expect(draft).toHaveText(prompt);
    expect(sends).toHaveLength(0);
    await send.click();
    await expect(panel.getByText(answer, {exact: true})).toBeVisible();
    await expect(draft).toHaveText('');
    await expect(refusal).toHaveCount(0);
    await expect(panel.getByText(prompt, {exact: true})).toHaveCount(1);
    await expect(panel.getByText(answer, {exact: true})).toHaveCount(1);
    expect(sends).toHaveLength(1);
    expect(sends[0]).toMatchObject({
      id: threadId, message: {role: 'user', parts: [{type: 'text', text: prompt}]},
      editor_state: {id: notes[key].id, cells: expect.arrayContaining([expect.objectContaining({
        type: 'text', content: notes[key].editor_state.cells[0].content,
      })])},
    });
    expect(JSON.stringify(sends)).not.toContain(notes[key === 'A' ? 'B' : 'A'].editor_state.cells[0].content!);
    expect(writes).toEqual([]);
    expect(calendar.getUnexpected()).toEqual([]);
    await page.screenshot({path: info.outputPath('linked-note-' + key + '-sent.png')});
  }
  return {select, prose, draft, send, sends, verifyRefusal, sendOnce, panel, openCard, open, close, writes, calendar};
}

async function duringSave(page: Page, f: {prose: Locator; send: Locator; sends: ChatApiSchemaRequestBody[]}, interact: () => Promise<void>) {
  let release!: () => void;
  const pending = new Promise<void>(resolve => {release = resolve;});
  let saving = false;
  await page.route('**/api/sessions', async route => {
    const request = route.request();
    if (request.method() === 'POST' && request.postDataJSON().editor_state?.cells[0].content === edited) {
      saving = true;
      await pending;
    }
    return route.fallback();
  });
  try {
    await f.prose.fill(edited);
    await f.send.click();
    await expect.poll(() => saving).toBe(true);
    await interact();
    expect(f.sends).toHaveLength(0);
  } finally { release(); }
}

test('Writing refuses the other note in an open linked conversation and sends once after returning', async ({page}, info) => {
  const f = await openLinkedNote(page);
  await f.select('B');
  await expect(f.draft).toHaveText(question);
  await f.send.click();
  await f.verifyRefusal(info);
  await f.select('A');
  await f.sendOnce(info, 'A');
});

test('Writing refuses a linked send if another note opened while the source was saving', async ({page}, info) => {
  const f = await openLinkedNote(page);
  await duringSave(page, f, () => f.select('B'));
  await f.verifyRefusal(info);
  await f.select('A');
  await f.sendOnce(info, 'A');
  await expect(f.prose).toHaveValue(edited);
});

test('Writing keeps the message on a failed save and retries the same edit exactly once', async ({page}, info) => {
  const f = await openLinkedNote(page);
  let attempts = 0;
  await page.route('**/api/sessions', async route => {
    const request = route.request();
    if (request.method() === 'POST' && request.postDataJSON().editor_state?.cells[0].content === edited) {
      expect(request.postDataJSON().session_id).toBe('note-A');
      if (++attempts === 1) return route.fulfill({status: 503, json: {detail: 'Save unavailable'}});
    }
    return route.fallback();
  });
  await f.prose.fill(edited);
  await f.send.click();
  await f.verifyRefusal(info, edited);
  expect(attempts).toBe(1);
  await f.sendOnce(info, 'A');
  expect(attempts).toBe(2);
  await expect(f.prose).toHaveValue(edited);
});

test('Closing Writing Chat during a save prevents late dispatch even after reopening', async ({page}) => {
  const f = await openLinkedNote(page);
  const saved = page.waitForResponse(response => {
    const request = response.request();
    return request.method() === 'POST' && new URL(response.url()).pathname === '/api/sessions'
      && request.postDataJSON().editor_state?.cells[0].content === edited;
  });
  await duringSave(page, f, async () => {
    await f.close.click();
    await expect(f.panel).toHaveCount(0);
  });
  const receipt = await saved;
  expect(receipt.ok()).toBe(true);
  await receipt.finished();
  await expect(f.prose).toHaveValue(edited);
  await f.openCard();
  await expect(f.draft).toHaveText('');
  await expect(f.send).toBeDisabled();
  await expect(f.panel.getByText(question, {exact: true})).toHaveCount(0);
  expect(f.sends).toEqual([]);
  expect(f.writes).toEqual([]);
  expect(f.calendar.getUnexpected()).toEqual([]);
});

test.describe('Shared Writing conversation', () => {
  test.use({hasTouch: true});
  test('Only an explicit second card can rebind the same Thread, including on narrow Web', async ({page}, info) => {
    const f = await openLinkedNote(page, {sharedThread: true});
    await f.select('B');
    await f.send.click();
    await f.verifyRefusal(info);
    await f.openCard();
    await expect(page.getByText(/当前笔记暂时无法用于对话/)).toHaveCount(0);
    await page.setViewportSize({width: 390, height: 844});
    await expect(f.panel.getByRole('separator')).toHaveCount(0);
    const nextQuestion = '这篇记录有什么值得保留的细节？';
    await f.draft.fill(nextQuestion);
    await expect(f.send).toBeInViewport();
    await f.sendOnce(info, 'B', nextQuestion);
    await f.close.tap();
    await expect(f.panel).toHaveCount(0);
    await expect(f.prose).toHaveValue(otherText);
    await expect(f.open).toHaveCSS('opacity', '1');
    await f.open.tap();
    await expect(f.panel.getByText(answer, {exact: true})).toBeVisible();
    expect(f.sends).toHaveLength(1);
    expect(f.writes).toEqual([]);
    expect(f.calendar.getUnexpected()).toEqual([]);
  });
});

test('Linked note uses a separate confirmed snapshot for each consecutive send', async ({page}, info) => {
  const f = await openLinkedNote(page);
  await f.sendOnce(info, 'A');
  await f.prose.fill(edited);
  const next = '请看看新加的一句。';
  await f.draft.fill(next);
  await f.send.click();
  await expect(f.panel.getByText(answer, {exact:true})).toHaveCount(2);
  await expect(f.draft).toHaveText('');
  expect(f.sends).toHaveLength(2);
  for (const [i, content] of ['到达山谷。', edited].entries()) {
    expect(f.sends[i]).toMatchObject({id: threadId, editor_state:{id:'note-A',
      cells:expect.arrayContaining([expect.objectContaining({id:'note-A-text', content})])}});
  }
  expect(f.sends[0].message.id).not.toBe(f.sends[1].message.id);
});

for (const width of [320, 390, 1440]) {
  test(`Linked note card keeps long names and keyboard controls separate at ${width}`, async ({page}, info) => {
    const name = '旅行写作与自然观察笔记初稿校订助手·MountainValley';
    const f = await openLinkedNote(page, {card: {width, name, inspect: async open => {
      const heading = page.getByText(name, {exact: true}).first();
      await heading.scrollIntoViewIfNeeded();
      const remove = page.getByRole('button', {name: /^(移除对话卡片|Remove chat card)$/});
      await page.mouse.move(1, 1);
      await open.focus();
      await expect(open).toBeFocused();
      await page.screenshot({path: info.outputPath('card-keyboard.png')});
      const boxes = await Promise.all([heading, open, remove].map(async item => (await item.boundingBox())!));
      await info.attach('card-bounds', {body:JSON.stringify(boxes), contentType:'application/json'});
      const [label, chat, deletion] = boxes;
      expect.soft(label.x).toBeGreaterThanOrEqual(0);
      expect.soft(label.x + label.width).toBeLessThanOrEqual(width);
      expect.soft(label.x + label.width <= chat.x || label.y + label.height <= chat.y).toBe(true);
      expect.soft(chat.x + chat.width).toBeLessThanOrEqual(deletion.x);
      expect.soft(deletion.x + deletion.width).toBeLessThanOrEqual(width);
      if (width < 400) {
        for (const rect of [chat, deletion]) {
          expect.soft(Math.min(rect.width, rect.height)).toBeGreaterThanOrEqual(44);
        }
      }
      await expect.soft(open).toHaveCSS('opacity', '1');
      const toggle = page.getByRole('button', {name: new RegExp('旅行写作与自然观察')});
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      await toggle.focus();
      await page.keyboard.press('Enter');
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(open).toHaveCount(0);
      await page.keyboard.press('Space');
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      await page.keyboard.press('Tab');
      await expect(open).toBeFocused();
      await page.keyboard.press('Enter');
    }}});
    if (width < 400) {
      await expect(f.prose).toHaveCount(1);
      await f.prose.focus();
      await expect(f.prose).not.toBeFocused();
      expect((await f.close.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    await f.close.focus();
    await page.keyboard.press('Enter');
    await expect(f.panel).toHaveCount(0);
    await expect(f.open).toBeFocused();
    await expect(f.prose).toHaveValue('到达山谷。');
    expect(f.sends).toEqual([]);
    expect(f.writes).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
  });
}

async function inlineCard(page: Page, sameCell = false) {
  const f = await writingPage(page, {sameCell});
  const card = page.locator('.writing-chat-card');
  const draft = card.getByRole('textbox', {name: '聊天输入'});
  const send = card.getByRole('button', {name: '发送消息'});
  const error = card.getByRole('alert');
  const panel = page.getByRole('complementary', {name: 'Writing Thread Chat'});
  await expect(panel).toHaveCount(0);
  await expect(card).toHaveCount(1);
  await draft.fill(question);
  await expect(send).toBeEnabled();
  async function verifyReply(content: string) {
    await expect(card.getByText(answer, {exact: true})).toBeVisible();
    await expect(draft).toHaveValue('');
    await expect(draft).toBeEnabled();
    await expect(error).toHaveCount(0);
    await expect(panel).toHaveCount(0);
    expect(f.sends).toHaveLength(1);
    expect(f.sends[0]).toMatchObject({
      id: threadId, resume: true, message: {role: 'user', parts: [{type: 'text', text: question}]},
      editor_state: {id: 'note-A', cells: expect.arrayContaining([expect.objectContaining({id: 'note-A-text', content})])},
    });
    expect(JSON.stringify(f.sends)).not.toContain(otherText);
    // Read the saved card as well as the visible reply. Its collapsed header repeats the first message.
    await expect.poll(() => f.notes.A.editor_state.cells[1].data!.messages, {timeout: 10000}).toEqual([
      expect.objectContaining({role: 'user', content: question}),
      expect.objectContaining({role: 'assistant', content: answer}),
    ]);
    expect(f.writes).toEqual([]);
    expect(f.calendar.getUnexpected()).toEqual([]);
  }
  return {...f, card, draft, send, error, verifyReply};
}

test('Inline Writing card sends one saved note and reopens its reply from Calendar', async ({page}, info) => {
  const f = await inlineCard(page);
  await f.prose.fill(edited);
  await f.send.click();
  await f.verifyReply(edited);
  await f.choose('B');
  await expect(f.card.getByText(answer, {exact: true})).toHaveCount(0);
  await f.choose('A');
  await expect(f.prose).toHaveValue(edited);
  await expect(f.card.getByText(answer, {exact: true})).toBeVisible();
  expect(f.sends).toHaveLength(1);
  await page.screenshot({path: info.outputPath('inline-reopened.png')});
});

test('Inline Writing card keeps its draft after a failed save without posting a phantom message', async ({page}, info) => {
  const f = await inlineCard(page);
  let failures = 0;
  await page.route('**/api/sessions', async route => {
    const request = route.request();
    if (!failures && request.method() === 'POST' && request.postDataJSON().editor_state?.cells[0].content === edited) {
      expect(request.postDataJSON().session_id).toBe('note-A');
      failures++;
      return route.fulfill({status: 503, json: {detail: 'Save unavailable'}});
    }
    return route.fallback();
  });
  await f.prose.fill(edited);
  await f.send.click();
  await expect(f.error).toBeVisible();
  await expect(f.error).not.toBeEmpty();
  await expect(f.draft).toHaveValue(question);
  await expect(f.send).toBeEnabled();
  await expect(f.prose).toHaveValue(edited);
  await expect(f.card.getByText(question, {exact: true})).toHaveCount(0);
  await expect(f.card.getByText(answer, {exact: true})).toHaveCount(0);
  expect(f.notes.A.editor_state.cells[1].data!.messages).toEqual([]);
  expect(f.sends).toEqual([]);
  expect(failures).toBe(1);
  await page.screenshot({path: info.outputPath('inline-save-failed.png')});
  await f.send.click();
  await f.verifyReply(edited);
});

test('Inline Writing card never dispatches a pending save after switching notes', async ({page}) => {
  const f = await inlineCard(page);
  await duringSave(page, f, () => f.choose('B'));
  await expect.poll(() => f.notes.A.editor_state.cells[0].content).toBe(edited);
  await expect(f.prose).toHaveValue(otherText);
  await expect(f.draft).toHaveValue('');
  await f.choose('A');
  await expect(f.prose).toHaveValue(edited);
  await expect(f.card.getByText(question, {exact: true})).toHaveCount(0);
  expect(f.sends).toEqual([]);
  expect(f.writes).toEqual([]);
  expect(f.calendar.getUnexpected()).toEqual([]);
});

test('Inline Writing card keeps Chinese composition Enter separate from sending', async ({page}) => {
  const f = await inlineCard(page);
  await f.draft.dispatchEvent('compositionstart', {data: ''});
  await f.draft.dispatchEvent('keydown', {key: 'Enter', code: 'Enter', isComposing: true});
  await f.draft.dispatchEvent('compositionend', {data: question});
  await expect(f.draft).toHaveValue(question);
  await expect(f.send).toBeEnabled();
  await expect(f.card.getByText(question, {exact: true})).toHaveCount(0);
  expect(f.sends).toEqual([]);
  await f.draft.press('Enter');
  await f.verifyReply('到达山谷。');
});

test('Inline Writing card discards a late reply after switching to a note with the same cell ID', async ({page}) => {
  const f = await inlineCard(page, true);
  expect(f.notes.B.editor_state.cells[1].id).toBe(f.notes.A.editor_state.cells[1].id);
  let release!: () => void;
  const pending = new Promise<void>(resolve => {release = resolve;});
  let started = false;
  await page.route('**/api/claude-agent', async route => {
    started = true;
    await pending;
    return route.fallback();
  });
  try {
    await f.send.click();
    await expect.poll(() => started).toBe(true);
    await expect(f.send).toBeDisabled();
    await f.choose('B');
  } finally { release(); }
  await expect.poll(() => f.sends.length).toBe(1);
  await expect(f.draft).toBeEnabled();
  await f.draft.fill('仅留在另一篇的草稿');
  await page.getByRole('button', {name: 'Save today', exact: true}).click();
  await expect(page.getByRole('status').filter({hasText: '已保存'})).toBeVisible();
  await expect(f.draft).toHaveValue('仅留在另一篇的草稿');
  await expect(f.card.getByText(answer, {exact: true})).toHaveCount(0);
  expect(f.sends[0]).toMatchObject({id: threadId, editor_state: {id: 'note-A'}});
  expect(f.notes.B.editor_state.cells[1].data!.messages).toEqual([]);
  expect(f.writes).toEqual([]);
  expect(f.calendar.getUnexpected()).toEqual([]);
});

test('Inline Writing card preserves input and opens history without resending after an unfinished stream', async ({page}, info) => {
  const f = await inlineCard(page);
  const attempts: ChatApiSchemaRequestBody[] = [];
  await page.route('**/api/claude-agent', async route => {
    const request = route.request();
    expect(request.method()).toBe('POST');
    attempts.push(request.postDataJSON());
    // Send one real partial event and close without finish. History still contains only the previous reply.
    await route.fulfill({contentType: 'text/event-stream', body:
      'data: {"type":"text-start","id":"partial"}\n\ndata: {"type":"text-delta","id":"partial","delta":"尚未完成的片段"}\n\n'});
  });
  await f.send.click();
  await expect(f.error).toHaveText('回复状态待确认。请先打开对话核对记录，输入内容已保留。');
  await expect(f.draft).toHaveValue(question);
  await expect(f.draft).toBeEnabled();
  await expect(f.card.getByText(answer, {exact: true})).toHaveCount(0);
  await page.screenshot({path: info.outputPath('inline-unknown-reply.png')});
  await f.card.hover();
  await f.card.getByRole('button', {name: 'Chat →', exact: true}).click();
  const panel = page.getByRole('complementary', {name: 'Writing Thread Chat'});
  await expect(panel.getByText(f.history, {exact: true})).toBeVisible();
  await expect(panel.getByText(question, {exact: true})).toHaveCount(0);
  await panel.getByRole('button', {name: '关闭 Writing Thread Chat'}).click();
  await expect(panel).toHaveCount(0);
  await expect(f.draft).toHaveValue(question);
  expect(attempts).toHaveLength(1);
  expect(attempts[0]).toMatchObject({
    id: threadId, message: {role: 'user', parts: [{type: 'text', text: question}]}, editor_state: {id: 'note-A'},
  });
  expect(f.sends).toEqual([]);
  expect(f.writes).toEqual([]);
  expect(f.calendar.getUnexpected()).toEqual([]);
});

test('Inline Writing card retains input through collapse and delayed creation of its single Thread', async ({page}, info) => {
  const f = await writingPage(page, {createCard: true});
  const card = page.locator('.writing-chat-card');
  await expect(card).toHaveCount(0);
  let release!: () => void;
  const pending = new Promise<void>(resolve => {release = resolve;});
  let creates = 0;
  const associations: unknown[] = [];
  await page.route('**/api/claude-agent/threads', async route => {
    if (route.request().method() !== 'POST') return route.fallback();
    creates++;
    await pending;
    return route.fulfill({json: {thread_id: threadId}});
  });
  await page.route('**/api/voices/field-guide', async route => {
    expect(route.request().method()).toBe('PUT');
    associations.push(route.request().postDataJSON());
    return route.fulfill({json: {success: true}});
  });
  const input = card.getByRole('textbox', {name: '聊天输入'});
  const toggle = card.getByRole('button', {name: /沿途观察员/});
  const panel = page.getByRole('complementary', {name: 'Writing Thread Chat'});
  try {
    await f.prose.press('End');
    await f.prose.press('Shift+Digit2');
    await page.getByText('沿途观察员', {exact: true}).click();
    await expect.poll(() => creates).toBe(1);
    await expect(card).toHaveCount(1);
    await expect(panel).toHaveCount(0);
    await input.fill(question);
    await expect(card.getByRole('button', {name: '发送消息'})).toBeDisabled();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(input).toHaveCount(0);
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(input).toHaveValue(question);
    await page.screenshot({path: info.outputPath('inline-before-link.png')});
    expect(associations).toEqual([]);
    expect(f.sends).toEqual([]);
  } finally { release(); }
  await expect(panel.getByText(f.history, {exact: true})).toBeVisible();
  expect(associations).toEqual([{thread_id: threadId}]);
  await panel.getByRole('button', {name: '关闭 Writing Thread Chat'}).click();
  await expect(panel).toHaveCount(0);
  await expect(card).toHaveCount(1);
  await expect(input).toHaveValue(question);
  await expect(f.prose).toHaveValue('到达山谷。');
  await page.screenshot({path: info.outputPath('inline-after-link.png')});
  await card.getByRole('button', {name: '发送消息'}).click();
  await expect(card.getByText(answer, {exact: true})).toBeVisible();
  await expect(input).toHaveValue('');
  await expect.poll(() => f.notes.A.editor_state.cells[1]?.data?.messages, {timeout: 10000}).toEqual([
    expect.objectContaining({role: 'user', content: question}),
    expect.objectContaining({role: 'assistant', content: answer}),
  ]);
  expect(creates).toBe(1);
  expect(associations).toEqual([{thread_id: threadId}]);
  expect(f.sends).toHaveLength(1);
  expect(f.sends[0]).toMatchObject({
    id: threadId, message: {role: 'user', parts: [{type: 'text', text: question}]},
    editor_state: {id: 'note-A', cells: expect.arrayContaining([expect.objectContaining({
      widgetType: 'chat', data: expect.objectContaining({threadId, voiceName: 'field-guide'}),
    })])},
  });
  expect(f.writes).toEqual([]);
  expect(f.calendar.getUnexpected()).toEqual([]);
});
