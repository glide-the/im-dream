// [Input] Server version options, current binding, and explicit save callback.
// [Output] Focused exact-version confirmation dialog with capability diff.
// [Pos] Deck runtime-version picker.
// [Sync] 2026-12-18: isolate native modal focus, recheck conflicts and lock the full save and refresh transaction.
// [Sync] 2026-08-16: restore CozeLoop-inspired version choice without a detailed workbench.

import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { DeckPluginBindingState, DeckPluginOption } from '../../api/deckPluginApi';
import type { DeckPluginBindingConflict } from '../../hooks/useDeckPluginBinding';
import DeckPluginVersionCard from './DeckPluginVersionCard';

interface Props {
  options: DeckPluginOption[];
  bindingState: DeckPluginBindingState | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
  conflict: DeckPluginBindingConflict | null;
  onRefresh: () => void;
  onConfirm: (option: DeckPluginOption) => Promise<boolean>;
  onClose: () => void;
}

function optionKey(option: Pick<DeckPluginOption, 'deck_plugin_id' | 'deck_plugin_version'>) {
  return `${option.deck_plugin_id}@${option.deck_plugin_version}`;
}

export default function DeckPluginVersionPicker({
  options,
  bindingState,
  loading,
  saving,
  error,
  conflict,
  onRefresh,
  onConfirm,
  onClose,
}: Props) {
  const currentKey = bindingState?.binding ? optionKey(bindingState.binding) : null;
  const selectable = useMemo(() => options.filter((option) => option.selectable), [options]);
  const unavailable = useMemo(() => options.filter((option) => !option.selectable), [options]);
  const initial = selectable.find((option) => optionKey(option) === currentKey) ?? selectable[0] ?? null;
  const [selectedKey, setSelectedKey] = useState(initial ? optionKey(initial) : null);
  const [showUnavailable, setShowUnavailable] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const confirmPending = useRef(false);
  const [confirming, setConfirming] = useState(false);
  const busy = saving || confirming;
  const selected = selectable.find((option) => optionKey(option) === selectedKey) ?? null;
  const current = options.find((option) => optionKey(option) === currentKey) ?? null;
  const currentCapabilities = new Set(current?.capability_summary ?? []);
  const nextCapabilities = new Set(selected?.capability_summary ?? []);
  const added = selected?.capability_summary.filter((value) => !currentCapabilities.has(value)) ?? [];
  const removed = current?.capability_summary.filter((value) => !nextCapabilities.has(value)) ?? [];
  const canConfirm = Boolean(!busy && !loading && !error && bindingState && selected && selectedKey !== currentKey);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  useLayoutEffect(() => {
    if (busy) titleRef.current?.focus({ preventScroll: true });
    else if (document.activeElement === titleRef.current) closeRef.current?.focus();
  }, [busy]);

  useLayoutEffect(() => {
    if (conflict && !conflict.selectionStillAvailable) setSelectedKey(null);
  }, [conflict]);

  useLayoutEffect(() => {
    if (!loading && !selected) setSelectedKey(null);
  }, [loading, selected]);

  const requestClose = () => {
    if (!busy && !confirmPending.current) onClose();
  };

  const confirm = async () => {
    if (confirmPending.current || !canConfirm || !selected) return;
    confirmPending.current = true;
    setConfirming(true);
    try {
      if (await onConfirm(selected)) onClose();
    } finally {
      confirmPending.current = false;
      setConfirming(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="deck-version-picker-title"
      aria-modal="true"
      aria-busy={busy}
      className="deck-version-picker"
      onClick={event => {
        event.stopPropagation();
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right
          || event.clientY < rect.top || event.clientY > rect.bottom) requestClose();
      }}
      onCancel={event => {
        event.preventDefault();
        event.stopPropagation();
        requestClose();
      }}
      onKeyDown={event => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          if (busy || event.repeat || event.nativeEvent.isComposing) event.preventDefault();
        } else if (event.key === 'Tab') {
          const last = canConfirm ? confirmRef.current : cancelRef.current;
          if (busy) {
            event.preventDefault();
            titleRef.current?.focus({ preventScroll: true });
          } else if (event.shiftKey && event.target === closeRef.current) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && event.target === last) {
            event.preventDefault();
            closeRef.current?.focus();
          }
        }
      }}
    >
      <header className="deck-version-picker__header">
        <div>
          <h2 ref={titleRef} tabIndex={-1} id="deck-version-picker-title">选择运行版本</h2>
          <p>选择可用版本，确认切换前请核对能力变化。</p>
        </div>
        <button ref={closeRef} disabled={busy} aria-label="关闭版本选择" className="deck-icon-button" onClick={requestClose} type="button">×</button>
      </header>

      {(loading || error || conflict) && (
        <div className="deck-version-picker__notice" aria-live="polite">
          {loading && <span>正在刷新版本…</span>}
          {error && <span role="alert">{error} <button disabled={busy || loading} onClick={onRefresh} type="button">重试</button></span>}
          {conflict && !error && (
            <span role="alert">
              {conflict.message}
              {!selected && !conflict.selectionStillAvailable && '原选择已不可用，请重新选择。'}
            </span>
          )}
        </div>
      )}

      <div
        className="deck-version-picker__list"
        role="radiogroup"
        aria-label="可用版本"
        onKeyDown={event => {
          if (busy || loading || !['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight'].includes(event.key)) return;
          const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>('button:enabled'));
          const index = buttons.indexOf(event.target as HTMLButtonElement);
          if (index < 0) return;
          event.preventDefault();
          event.stopPropagation();
          const step = event.key === 'ArrowUp' || event.key === 'ArrowLeft' ? -1 : 1;
          const next = buttons[(index + step + buttons.length) % buttons.length];
          next.focus();
          next.click();
        }}
      >
        {selectable.map((option) => (
          <DeckPluginVersionCard
            current={optionKey(option) === currentKey}
            disabled={busy || loading}
            tabIndex={option === (selected ?? selectable[0]) ? 0 : -1}
            key={optionKey(option)}
            onSelect={(candidate) => setSelectedKey(optionKey(candidate))}
            option={option}
            selected={optionKey(option) === selectedKey}
          />
        ))}
        {!loading && selectable.length === 0 && <p className="deck-empty-copy">当前没有可选择的版本。</p>}
      </div>

      {unavailable.length > 0 && (
        <section className="deck-version-picker__other">
          <button disabled={busy} aria-expanded={showUnavailable} onClick={() => setShowUnavailable((value) => !value)} type="button">
            {showUnavailable ? '收起不可用版本' : `查看不可用版本（${unavailable.length}）`}
          </button>
          {showUnavailable && unavailable.map((option) => (
            <DeckPluginVersionCard
              current={optionKey(option) === currentKey}
              key={optionKey(option)}
              onSelect={() => undefined}
              option={option}
              selected={false}
            />
          ))}
        </section>
      )}

      {selected && (
        <div className="deck-version-picker__diff">
          <strong>{current ? `v${current.deck_plugin_version}` : '未绑定'} → v{selected.deck_plugin_version}</strong>
          <span>新增能力 {added.length} 项 · 移除能力 {removed.length} 项</span>
          <span>只影响下一次运行；历史和当前运行保持原版本。</span>
        </div>
      )}

      <footer className="deck-version-picker__footer">
        <button ref={cancelRef} className="deck-secondary-button" disabled={busy} onClick={requestClose} type="button">取消</button>
        <button
          className="deck-primary-button"
          ref={confirmRef}
          disabled={!canConfirm}
          onClick={() => void confirm()}
          type="button"
        >
          {busy ? '保存中…' : selected && optionKey(selected) === currentKey ? '已是当前版本' : '确认切换'}
        </button>
      </footer>
    </dialog>
  );
}
