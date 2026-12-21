// [Sync] 2026-12-18: cancel stale reads, focus the close action and show only the effective next run.
// [Sync] 2026-10-28: reuse identical rule/conversation presentation in native detail; original Web DOM and read lifecycle remain.
// [Input] A scheduled-task id, optional creation snapshot, and authenticated scheduled-task APIs.
// [Output] Read-only right detail sidebar with task information, owned conversations, schedule, retry, and exact Thread navigation.
// [Pos] Chat-owned scheduled-task detail surface, mutually exclusive with file/subagent/task-session sidebars.
// [Sync] 2026-10-07: display v3 repeat, source/new Chat mode and captured model without duplicating a reused source conversation.
'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { getScheduledHistory, getScheduledTask, type ScheduledTask, type ScheduledTrigger } from '../../api/scheduledTaskApi';
import { IconClock, IconX } from './Icons';
import type { ScheduledTaskMarkerSnapshot } from './scheduledTaskMarkerModel';
import './ScheduledTaskDetailSidebar.css';

import {scheduledTaskConversations,scheduledTaskRuleText,scheduledTaskTime} from './scheduledTaskDetailPresentation';

export default function ScheduledTaskDetailSidebar({ taskId, snapshot, onClose, onOpenThread }: {
  taskId: string;
  snapshot?: ScheduledTaskMarkerSnapshot | null;
  onClose: () => void;
  onOpenThread: (threadId: string) => void;
}) {
  const { t, i18n } = useTranslation();
  const closeButton = useRef<HTMLButtonElement>(null);
  const [retry, setRetry] = useState(0);
  const [result, setResult] = useState<{
    id: string; task: ScheduledTask | null; triggers: ScheduledTrigger[];
  } | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setResult(null);
    closeButton.current?.focus({ preventScroll: true });
    void Promise.all([getScheduledTask(taskId, { signal }), getScheduledHistory(taskId, 20, undefined, { signal })])
      .then(([definition, history]) => {
        if (signal.aborted) return;
        if (definition.task?.id !== taskId || !Array.isArray(history.triggers)
          || history.triggers.some(trigger => trigger.task_id !== taskId)) throw new Error('SCHEDULE_DETAIL_INVALID');
        setResult({ id: taskId, task: definition.task, triggers: history.triggers });
      })
      .catch(() => { if (!signal.aborted) setResult({ id: taskId, task: null, triggers: [] }); });
    return () => controller.abort();
  }, [taskId, retry]);
  const current = result?.id === taskId ? result : null;
  const task = current?.task;
  const marker = snapshot?.id === taskId ? snapshot : null;
  const conversations = useMemo(() => scheduledTaskConversations(task?.source_thread_id, current?.triggers ?? []), [current, task]);
  const title = task?.title ?? marker?.title ?? t('chat.scheduledTask.detailTitle');
  const rule = task?.rule ?? marker?.rule;
  const ruleText = scheduledTaskRuleText(rule,t);
  const status = task?.status;
  return <aside className="scheduled-task-detail" aria-label={t('chat.scheduledTask.detailTitle')}
    onKeyDown={event => {
      if (event.key !== 'Escape' || event.defaultPrevented || event.nativeEvent.isComposing) return;
      event.stopPropagation(); event.preventDefault(); onClose();
    }}>
    <header className="scheduled-task-detail__header">
      <span className="scheduled-task-detail__icon" aria-hidden="true"><IconClock /></span>
      <div><strong>{title}</strong><small>{ruleText}</small></div>
      <button ref={closeButton} type="button" onClick={onClose} aria-label={t('chat.scheduledTask.close')}><IconX /></button>
    </header>
    <div className="scheduled-task-detail__body">
      {!current ? <p role="status">{t('chat.scheduledTask.loading')}</p> : null}
      {current && !task ? <div className="scheduled-task-detail__error" role="alert"><span>{t('chat.scheduledTask.unavailable')}</span>
        <button type="button" onClick={() => setRetry(count => count + 1)}>{t('calendar.scheduledRetry')}</button></div> : null}
      {task ? <>
        <section><h3>{t('chat.scheduledTask.taskInfo')}</h3><dl>
          <div><dt>{t('calendar.scheduledStatusLabel')}</dt><dd>{status ? t(`calendar.scheduledStatus.${status}`, { defaultValue: status }) : '—'}</dd></div>
          <div><dt>{t('chat.scheduledTask.runMode')}</dt><dd>{task?.run_thread_mode === 'new_thread_each_run'
            ? t('chat.scheduledTask.newConversation') : t('chat.scheduledTask.reuseSource')}</dd></div>
          <div><dt>{t('chat.scheduledTask.model')}</dt><dd>{task?.model_alias ?? t('chat.scheduledTask.legacyModel')}</dd></div>
        </dl>{task?.prompt ? <p className="scheduled-task-detail__prompt">{task.prompt}</p> : null}</section>
        <section><h3>{t('chat.scheduledTask.conversations')}</h3>
          <div className="scheduled-task-detail__conversations">
            {task?.source_thread_id ? <button type="button" onClick={() => onOpenThread(task.source_thread_id)}>
              <span><strong>{t('chat.scheduledTask.sourceConversation')}</strong><small>{title}</small></span>
              <span aria-hidden="true">›</span>
            </button> : null}
            {conversations.map((trigger) => <button type="button" key={trigger.id}
              onClick={() => onOpenThread(trigger.target_thread_id!)}>
              <span><strong>{t('chat.scheduledTask.runConversation')}</strong>
                <small>{scheduledTaskTime(trigger.scheduled_at ?? trigger.created_at, trigger.time_zone, i18n.language)} · {t(`calendar.scheduledStatus.${trigger.status}`, { defaultValue: trigger.status })}</small></span>
              <span aria-hidden="true">›</span>
            </button>)}
            {!task?.source_thread_id && conversations.length === 0
              ? <p>{t('chat.scheduledTask.noConversations')}</p> : null}
          </div>
        </section>
        <section><h3>{t('chat.scheduledTask.taskCycle')}</h3><dl>
          <div><dt>{t('calendar.scheduledRule')}</dt><dd>{ruleText}</dd></div>
          <div><dt>{t('calendar.scheduledNext')}</dt><dd>{scheduledTaskTime(task.next_run_at, task.rule.time_zone, i18n.language)}</dd></div>
        </dl></section>
      </> : null}
    </div>
  </aside>;
}
