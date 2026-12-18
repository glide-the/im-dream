// [Input] Deck editor or related-conversation content, current title and active close behavior.
// [Output] A browser modal that owns focus and dismisses only its current layer.
// [Pos] Shared outer shell for the two Web Deck management dialogs.
// [Sync] 2026-12-18: Keep background controls inert and return to the original trigger on close.
import { useLayoutEffect, useRef, type ReactNode } from 'react';

interface Props {
  className: string;
  titleId: string;
  children: ReactNode;
  onClose?: () => void;
  onEscape?: () => void;
}

export default function DeckManagerDialog({ className, titleId, children, onClose, onEscape }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    dialog.querySelector<HTMLElement>(`#${titleId}`)?.focus({ preventScroll: true });
    return () => dialog.close();
  }, [titleId]);

  useLayoutEffect(() => {
    // A pending delete or save can disable the focused control before the next keypress.
    const dialog = ref.current;
    if (dialog?.open && document.activeElement === document.body) {
      dialog.querySelector<HTMLElement>(`#${titleId}`)?.focus({ preventScroll: true });
    }
  });

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      aria-modal="true"
      className={className}
      onCancel={event => {
        if (event.target !== event.currentTarget) return;
        event.preventDefault();
        event.stopPropagation();
        (onEscape ?? onClose)?.();
      }}
      onClick={event => {
        event.stopPropagation();
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right
          || event.clientY < rect.top || event.clientY > rect.bottom) onClose?.();
      }}
      onKeyDown={event => {
        const dialog = event.currentTarget;
        if (!(event.target instanceof Element) || event.target.closest('dialog') !== dialog) return;
        if (event.key === 'Escape') {
          event.stopPropagation();
          if (event.repeat || event.nativeEvent.isComposing) event.preventDefault();
        }
        if (event.key !== 'Tab' || event.defaultPrevented) return;
        const controls = Array.from(dialog.querySelectorAll<HTMLElement>(
          'button, input, textarea, select, a[href], [tabindex]',
        )).filter(node => node.tabIndex >= 0 && !node.matches(':disabled') && !node.closest('[inert], [hidden]')
          && node.getClientRects().length && node.closest('dialog') === dialog
          && !(node instanceof HTMLInputElement && node.type === 'radio' && node.name && !node.checked
            && dialog.querySelector(`input[type="radio"][name="${CSS.escape(node.name)}"]:checked`)));
        const first = controls[0];
        const last = controls.at(-1);
        if (!first || !last) {
          event.preventDefault();
          dialog.querySelector<HTMLElement>(`#${titleId}`)?.focus();
        } else if (event.shiftKey && (event.target === first || event.target.id === titleId || event.target === dialog)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (event.target === last || event.target === dialog)) {
          event.preventDefault();
          first.focus();
        }
      }}
    >
      {children}
    </dialog>
  );
}
