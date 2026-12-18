// [Input] Keyboard event from a horizontal tab list with native button tabs.
// [Output] Focus movement among enabled tabs without activating a new panel.
// [Pos] Web keyboard behavior shared by Work and the Deck filters.
// [Sync] 2026-12-18: preserve native Enter and Space activation and one Tab stop.
import type { KeyboardEvent } from 'react';

export function moveTabFocus(event: KeyboardEvent<HTMLElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  const tabs = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button[role="tab"]:enabled'));
  const current = tabs.findIndex(tab => tab === event.target);
  if (current < 0) return;
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
    : (current + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
  event.preventDefault();
  tabs[next]?.focus();
}
