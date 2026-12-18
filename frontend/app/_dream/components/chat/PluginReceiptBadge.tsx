// [Sync] 2026-12-18: Keep legacy clipboard support for missing APIs and report denied receipt copies locally.
// [Sync] 2026-12-18: use appearance tokens and distinguish failed metadata reads from an empty plugin list.
// [Sync] 2026-10-29: share original receipt/configured-plugin read lifecycle; Web DOM, labels and Agent selection stay unchanged.
// [Sync] 2026-11-19: read plugin details when the popover opens, with a legacy receipt probe after restoration.
// [Input] getThreadPluginLoadReceipt API plus the hydrated Deck bound to the thread.
// [Output] Compact, stable Deck context badge for the active chat thread; clicking
//          opens Deck metadata, bundled Agents, and plugin receipt provenance.
// [Pos] Mounted next to the Deck voice badge in ChatView's top-right action row.
// [Sync] 2026-08-15: keep the Deck name visible after a plugin receipt arrives;
//                    plugin versions belong in the metadata popover, not in place
//                    of the conversation's Deck identity.
// [Sync] 2026-08-17: let an active Chat thread select another enabled Agent from its frozen Deck.

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCopy } from '../../hooks/useCopy';
import CopyFeedback from './CopyFeedback';
import {
  shortDigest,
} from '../../api/claudePluginAdminApi';
import type { Deck } from '../../api/voiceApi';
import usePluginReceiptBadgeData from './usePluginReceiptBadgeData';
import { COLORS, iconMap } from '../deckVisuals';

interface PluginReceiptBadgeProps {
  active?: boolean;
  observePacking?: boolean;
  activeVoiceId?: string;
  activeVoiceName?: string;
  deck?: Deck;
  onSelectAgent?: (voiceId: string) => void;
  threadId: string | null;
}

const sectionLabelStyle: React.CSSProperties = {
  display: 'block',
  marginBottom: 5,
  color: 'var(--color-text-muted)',
  fontSize: 10,
  fontWeight: 700,
  letterSpacing: '.06em',
  textTransform: 'uppercase',
};

async function writeDigest(value: string) {
  if (typeof navigator.clipboard?.writeText === 'function') {
    await navigator.clipboard.writeText(value);
    return;
  }
  // Keep the existing compatibility path for browsers missing the Clipboard API.
  const previous = document.activeElement;
  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  try {
    textarea.select();
    if (!document.execCommand('copy')) throw new Error('COPY_UNAVAILABLE');
  } finally {
    textarea.remove();
    if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
  }
}

function CopyDigestButton({ value }: { value: string }) {
  const { t } = useTranslation();
  const { copied, failed, copy } = useCopy(1500, writeDigest);

  return (
    <div style={{ maxWidth: '60%' }}>
      <button
        type="button"
        aria-label={t('chat.deck.metadataCopyDigest')}
        title={copied ? t('chat.deck.metadataCopied') : t('chat.deck.metadataCopyDigest')}
        onClick={() => void copy(value)}
        style={{
          display: 'inline-flex',
          minHeight: 44,
          alignItems: 'center',
          padding: '1px 6px',
          borderRadius: 5,
          border: '1px solid var(--color-border-paper)',
          background: copied
            ? 'color-mix(in srgb, var(--color-state-success) 14%, var(--color-bg-surface))'
            : 'var(--color-bg-surface)',
          color: copied ? 'var(--color-state-success)' : 'var(--color-text-secondary)',
          cursor: 'pointer',
          font: 'inherit',
          fontSize: 12,
          fontWeight: 600,
        }}
      >
        {copied ? `✓ ${t('chat.deck.metadataCopied')}` : t('chat.deck.metadataCopyDigest')}
      </button>
      <CopyFeedback copied={copied} failed={failed} />
    </div>
  );
}

export default function PluginReceiptBadge({
  activeVoiceId,
  activeVoiceName,
  deck,
  onSelectAgent,
  threadId,
  active = true,
  observePacking = false,
}: PluginReceiptBadgeProps) {
  const { t, i18n } = useTranslation();
  const language = (i18n.language || 'en').split('-')[0];
  const [open, setOpen] = useState(false);
  const {receipt, configuredPlugins, readFailed, retry} = usePluginReceiptBadgeData({
    threadId, deck, enabled: active && (open || (!deck && threadId !== null)),
    observePacking: open || observePacking,
  });
  const rootRef = useRef<HTMLDivElement>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const trigger = triggerRef.current, panel = panelRef.current;
    if (!open || !trigger || !panel) return;
    const place = () => {
      const {right, bottom} = trigger.getBoundingClientRect();
      panel.style.left = Math.max(12, Math.min(right, window.innerWidth - 12) - panel.offsetWidth) + 'px';
      panel.style.top = Math.max(12, Math.min(bottom + 6, window.innerHeight - panel.offsetHeight - 12)) + 'px';
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(panel);
    observer.observe(trigger);
    window.addEventListener('resize', place);
    return () => {observer.disconnect(); window.removeEventListener('resize', place);};
  }, [open]);
  useEffect(() => { setOpen(false); }, [threadId]);
  useEffect(() => { if (!active) setOpen(false); }, [active]);

  // @@@ Click-outside / Escape closes the metadata popover.
  useEffect(() => {
    if (!open) return undefined;
    const handleMouseDown = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus({preventScroll: true});
      }
    };
    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const plugins = receipt?.receipt?.plugins ?? receipt?.launch_manifest?.plugins ?? [];
  const hasReceiptPlugins = plugins.length > 0;
  const frozen = receipt?.receipt?.frozen === true;
  const deckName = deck
    ? ((language === 'zh' ? deck.name_zh : deck.name_en) || deck.name)
    : null;
  const agents = (deck?.voices || []).filter((voice) => voice.enabled);
  const agentCount = deck
    ? (deck.voices ? agents.length : (deck.voice_count ?? 0))
    : 0;

  // @@@ The badge is a DECK CONTEXT badge (design §3): it renders whenever a
  // Deck context exists, even before the first message / pack — the receipt
  // plugin chips are a progressive enhancement on top.
  if (!deck && !hasReceiptPlugins) return null;

  return (
    <div ref={rootRef} style={{ position: 'relative', display: 'inline-flex', minWidth: 44 }}>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label={t('chat.deck.metadataTitle')}
        title={t('chat.deck.metadataTitle')}
        onClick={() => setOpen((value) => !value)}
        style={{
          height: '2rem',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.35rem',
          padding: '0 0.6rem',
          borderRadius: '0.55rem',
          minWidth: 0,
          border: '1px solid var(--color-border-paper)',
          background: open ? 'var(--color-bg-active)' : 'var(--color-bg-surface)',
          color: 'var(--color-action-primary)',
          font: 'inherit',
          fontSize: '0.78rem',
          fontWeight: 600,
          maxWidth: '16rem',
          overflow: 'hidden',
          cursor: 'pointer',
        }}
      >
        <span aria-hidden>🧩</span>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {deckName ?? (hasReceiptPlugins ? (
            plugins.map((plugin) => (
              <span key={`${plugin.package_spec}-${plugin.artifact_digest}`} style={{ marginRight: '0.5rem' }}>
                {plugin.package_spec.split('@')[0]} v{plugin.resolved_version ?? '?'} ·{' '}
                {shortDigest(plugin.artifact_digest)}
              </span>
            ))
          ) : null)}
        </span>
        {frozen ? <span style={{ opacity: 0.75 }}>🔒</span> : null}
      </button>

      {open ? (
        <div
          ref={panelRef}
          role="dialog"
          aria-label={t('chat.deck.metadataTitle')}
          style={{
            position: 'fixed',
            boxSizing: 'border-box',
            width: 'min(300px, calc(100vw - 24px))',
            maxHeight: 'min(380px, calc(100dvh - 24px))',
            overflowWrap: 'anywhere',
            overflowY: 'auto',
            overscrollBehavior: 'contain',
            padding: '12px 14px',
            borderRadius: 10,
            border: '1px solid var(--color-border-neutral)',
            background: 'var(--color-bg-surface-solid)',
            boxShadow: '0 10px 30px var(--color-shadow-medium)',
            color: 'var(--color-text-body)',
            fontSize: 12,
            fontWeight: 400,
            lineHeight: 1.55,
            textAlign: 'left',
            zIndex: 40,
          }}
        >
          <div style={{
            marginBottom: 10,
            color: 'var(--color-text-primary)',
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontSize: 14,
            fontWeight: 600,
          }}>
            {t('chat.deck.metadataTitle')}
            {frozen ? (
              <span style={{ marginLeft: 8, fontSize: 11, color: 'var(--color-text-muted)' }}>
                🔒 {t('chat.deck.metadataFrozen')}
              </span>
            ) : null}
          </div>

          <section style={{ marginBottom: 12 }}>
            <span style={sectionLabelStyle}>{t('chat.deck.metadataDeckName')}</span>
            {deckName ? (
              <strong style={{ fontSize: 13, color: 'var(--color-text-primary)' }}>{deckName}</strong>
            ) : (
              <span style={{ color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
                {t('chat.deck.metadataNoDeck')}
              </span>
            )}
          </section>

          {deck ? (
            <section style={{ marginBottom: 12 }}>
              <span style={sectionLabelStyle}>
                {t('chat.deck.metadataAgents')}（{agentCount}）
              </span>
              {agents.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {agents.map((voice) => {
                    const AgentIcon = iconMap[voice.icon as keyof typeof iconMap] || iconMap.brain;
                    const agentColor = COLORS[voice.color as keyof typeof COLORS]?.hex
                      || 'var(--color-action-link)';
                    const agentName = (language === 'zh' ? voice.name_zh : voice.name_en) || voice.name;
                    // @@@ Highlight the agent actually driving this conversation:
                    // match by voice id first (stable), fall back to the display
                    // name only when the thread→voice derivation was unavailable.
                    const isCurrent = activeVoiceId
                      ? voice.id === activeVoiceId
                      : activeVoiceName !== undefined && agentName === activeVoiceName;
                    const canSelect = Boolean(threadId && onSelectAgent && !isCurrent);
                    return (
                      <button
                        aria-label={isCurrent
                          ? t('chat.deck.currentAgent', { agent: agentName })
                          : t('chat.deck.switchAgent', { agent: agentName })}
                        aria-pressed={isCurrent}
                        disabled={!canSelect}
                        key={voice.id}
                        onClick={() => {
                          if (!canSelect) return;
                          onSelectAgent?.(voice.id);
                          setOpen(false);
                        }}
                        type="button"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          padding: '2px 8px',
                          borderRadius: 999,
                          border: `1px solid ${isCurrent ? agentColor : `color-mix(in srgb, ${agentColor} 33%, transparent)`}`,
                          background: `color-mix(in srgb, ${agentColor} ${isCurrent ? 18 : 8}%, transparent)`,
                          boxShadow: isCurrent ? `0 0 0 1px color-mix(in srgb, ${agentColor} 33%, transparent)` : 'none',
                          color: isCurrent ? 'var(--color-text-primary)' : 'var(--color-text-body)',
                          fontSize: 11,
                          fontWeight: isCurrent ? 700 : 400,
                          fontFamily: 'inherit',
                          maxWidth: '100%',
                          overflowWrap: 'anywhere',
                          cursor: canSelect ? 'pointer' : 'default',
                          opacity: 1,
                        }}
                      >
                        <AgentIcon size={11} color={agentColor} />
                        {agentName}
                        {isCurrent ? (
                          <span style={{
                            marginLeft: 2,
                            padding: '0 5px',
                            borderRadius: 999,
                            background: 'var(--color-action-primary)',
                            color: 'var(--color-text-on-action)',
                            fontSize: 9,
                            fontWeight: 700,
                            letterSpacing: '.04em',
                          }}>
                            {t('chat.deck.metadataCurrentAgent')}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <span style={{ color: 'var(--color-text-secondary)' }}>
                  {t('chat.deck.agentCount', { count: agentCount })}
                </span>
              )}
            </section>
          ) : null}

          <section>
            <span style={sectionLabelStyle}>
              {t('chat.deck.metadataPlugins')}（
              {hasReceiptPlugins ? plugins.length : readFailed ? '—' : (configuredPlugins?.length ?? '…')}
              ）
            </span>
            {readFailed ? (
              <div role="alert" style={{ color: 'var(--color-state-error)' }}>
                {t('chat.deck.metadataLoadFailed')}{' '}
                <button type="button" onClick={retry} style={{ color: 'inherit', background: 'transparent', font: 'inherit', border: 'none', textDecoration: 'underline', minHeight: 44, cursor: 'pointer' }}>{t('chat.activity.retry')}</button>
              </div>
            ) : null}
            {hasReceiptPlugins ? (
              <div style={{ display: 'grid', gap: 7 }}>
                {plugins.map((plugin) => (
                  <div
                    key={`${plugin.package_spec}-${plugin.artifact_digest}`}
                    title={plugin.artifact_digest}
                    style={{
                      padding: '7px 9px',
                      borderRadius: 7,
                      border: '1px solid var(--color-border-paper)',
                      background: 'var(--color-bg-surface)',
                    }}
                  >
                    <div style={{ color: 'var(--color-text-primary)', fontWeight: 600 }}>
                      {plugin.package_spec}{' '}
                      <span style={{ color: 'var(--color-text-secondary)', fontWeight: 400 }}>
                        v{plugin.resolved_version ?? '?'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                      <code style={{ flex: 1, minWidth: 0, fontSize: 10, color: 'var(--color-text-muted)', overflowWrap: 'anywhere' }}>
                        sha256:{shortDigest(plugin.artifact_digest)}
                      </code>
                      <CopyDigestButton value={plugin.artifact_digest} />
                    </div>
                  </div>
                ))}
              </div>
            ) : readFailed && !configuredPlugins?.length ? null : configuredPlugins === null ? (
              <span style={{ color: 'var(--color-text-muted)' }}>
                {t('chat.deck.metadataPacking')}
              </span>
            ) : configuredPlugins.length === 0 ? (
              <span style={{ color: 'var(--color-text-secondary)' }}>
                {t('chat.deck.metadataNoPlugins')}
              </span>
            ) : (
              <div style={{ display: 'grid', gap: 7 }}>
                {configuredPlugins.map((installation) => (
                  <div
                    key={installation.id}
                    style={{
                      padding: '7px 9px',
                      borderRadius: 7,
                      border: '1px dashed var(--color-border-paper)',
                      background: 'var(--color-bg-surface)',
                    }}
                  >
                    <div style={{ color: 'var(--color-text-primary)', fontWeight: 600 }}>
                      {installation.package_name}{' '}
                      <span style={{ color: 'var(--color-text-secondary)', fontWeight: 400 }}>
                        v{installation.resolved_version}
                      </span>
                    </div>
                  </div>
                ))}
                {!readFailed ? <span style={{ color: 'var(--color-text-muted)', fontSize: 11 }}>
                  {t('chat.deck.metadataPacking')}
                </span> : null}
              </div>
            )}
          </section>
        </div>
      ) : null}
    </div>
  );
}
