// [Input] Clipboard result for the adjacent copy action.
// [Output] Localized live feedback without an idle layout box.
// [Pos] Web messages, tool cards, diagrams and receipt metadata.
// [Sync] 2026-12-18: Keep successful checkmarks in their buttons, expose retryable failures beside them.
import { useTranslation } from 'react-i18next';

export default function CopyFeedback({ copied, failed, terminal = false }: {
  copied: boolean;
  failed: boolean;
  terminal?: boolean;
}) {
  const { t } = useTranslation();
  if (failed) {
    return (
      <span role="alert" style={{
        display: 'block', fontSize: '0.875rem', lineHeight: 1.5, overflowWrap: 'anywhere',
        color: terminal ? 'var(--color-code-error)' : 'var(--color-state-error)',
      }}>
        {t('chat.copyFailed')}
      </span>
    );
  }
  if (!copied) return null;
  return (
    <span role="status" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)' }}>
      {t('chat.copyComplete')}
    </span>
  );
}
