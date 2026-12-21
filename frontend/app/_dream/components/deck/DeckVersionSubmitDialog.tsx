// [Sync] 2026-12-18: keep version review modal through commit, with Escape cancelling only the preview.
// [Input] Server-computed Deck draft diff and explicit commit callback.
// [Output] Confirm/cancel modal for creating immutable vN without hidden writes.
// [Pos] Deck content-version submit confirmation inside DeckEditorModal.
// [Sync] 2026-10-09: localize the 思维模式/Deck version impact without changing commit behavior.
// [Sync] 2026-08-16: add first-version and vN+1 confirmation states.

import { useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { DeckContentVersionPreview } from '../../api/deckVersionApi';

interface Props {
  deckName: string;
  preview: DeckContentVersionPreview;
  submitting: boolean;
  error: string | null;
  onCancel: () => void;
  onConfirm: (description: string) => Promise<boolean>;
}

export default function DeckVersionSubmitDialog({ deckName, preview, submitting, error, onCancel, onConfirm }: Props) {
  const { t } = useTranslation();
  const [description, setDescription] = useState('');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  useLayoutEffect(() => {
    // All actions are disabled while committing. Keep a readable focus target.
    if (submitting) descriptionRef.current?.focus({preventScroll: true});
  }, [submitting]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="deck-version-submit-title"
      aria-modal="true"
      aria-busy={submitting}
      className="deck-version-submit"
      onClick={event => event.stopPropagation()}
      onCancel={event => {
        event.preventDefault();
        event.stopPropagation();
        if (!submitting) onCancel();
      }}
      onKeyDown={event => {
        if (event.key === 'Escape') {
          event.stopPropagation();
          if (submitting || event.repeat || event.nativeEvent.isComposing) event.preventDefault();
        } else if (event.key === 'Tab') {
          if (submitting) {
            event.preventDefault();
            descriptionRef.current?.focus();
          } else if (event.shiftKey && event.target === closeRef.current) {
            event.preventDefault();
            confirmRef.current?.focus();
          } else if (!event.shiftKey && event.target === confirmRef.current) {
            event.preventDefault();
            closeRef.current?.focus();
          }
        }
      }}
    >
      <header>
        <div>
          <span className="deck-version-current__eyebrow">{preview.latest_version ? `基于 v${preview.latest_version}` : '首次提交'}</span>
          <h2 id="deck-version-submit-title">提交 {deckName} 为 v{preview.target_version}</h2>
        </div>
        <button ref={closeRef} aria-label="关闭提交版本弹窗" className="deck-icon-button" disabled={submitting} onClick={onCancel} type="button">×</button>
      </header>
      <p className="deck-version-submit__lead">{t('deck.versions.submitImpact')}</p>
      <div className="deck-version-submit__changes" aria-label="版本变更摘要">
        {preview.changes.map((change) => (
          <div key={`${change.scope}-${change.change_type}`}>
            <strong>{change.label}</strong>
            <span>{change.change_type === 'added' ? '新增' : change.change_type === 'removed' ? '移除' : '修改'}{change.fields.length ? ` · ${change.fields.join('、')}` : ''}</span>
          </div>
        ))}
      </div>
      <label className="deck-field-group">
        <span>版本说明（可选）</span>
        <textarea ref={descriptionRef} readOnly={submitting} maxLength={200} onChange={(event) => setDescription(event.target.value)} placeholder="说明这次修改的目的" rows={3} value={description} />
      </label>
      {error && <p className="deck-version-panel__status is-error" role="alert">{error}</p>}
      <footer>
        <button className="deck-secondary-button" disabled={submitting} onClick={onCancel} type="button">取消</button>
        <button ref={confirmRef} className="deck-primary-button" disabled={submitting} onClick={() => void onConfirm(description)} type="button">
          {submitting ? '提交中…' : `确认提交 v${preview.target_version}`}
        </button>
      </footer>
    </dialog>
  );
}
