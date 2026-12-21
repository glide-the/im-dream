// [Input] Editor comments, voice metadata, selected comment, feedback and reply handlers.
// [Output] A keyboard-operable historical comment with its original feedback actions.
// [Pos] Writing margin comments and shared mobile voice colors.
// [Sync] 2026-12-18: Keep expanded content readable, name controls and preserve IME composition.
import { useTranslation } from 'react-i18next';
import { DECK_COLORS } from '../constants/deck';
import React from 'react';
import { FaStar, FaThumbsDown, FaBrain, FaHeart, FaQuestion, FaCloud, FaTheaterMasks, FaEye, FaFistRaised, FaLightbulb, FaShieldAlt, FaWind, FaFire, FaCompass } from 'react-icons/fa';
import type { Commentor } from '../engine/EditorEngine';
import type { VoiceConfig } from '../api/voiceApi';

const iconMap = {
  brain: FaBrain,
  heart: FaHeart,
  question: FaQuestion,
  cloud: FaCloud,
  masks: FaTheaterMasks,
  eye: FaEye,
  fist: FaFistRaised,
  lightbulb: FaLightbulb,
  shield: FaShieldAlt,
  wind: FaWind,
  fire: FaFire,
  compass: FaCompass
};

export function commentColors(color: string) {
  const tone = Object.prototype.hasOwnProperty.call(DECK_COLORS, color)
    ? DECK_COLORS[color as keyof typeof DECK_COLORS].hex : DECK_COLORS.blue.hex;
  const tint = (weight: number) => `color-mix(in srgb, ${tone} ${weight}%, var(--color-bg-surface-solid))`;
  return {
    text: 'var(--color-text-body)',
    glow: tint(42),
    gradient: `linear-gradient(135deg, ${tint(12)}, ${tint(5)})`,
  };
}

export function CommentGroupCard({
  comments,
  currentIndex,
  onNavigate,
  position,
  isExpanded,
  onToggleExpand,
  onStar,
  onKill,
  onSendChatMessage,
  isChatProcessing,
  voiceConfigs
}: {
  comments: Commentor[];
  currentIndex: number;
  onNavigate: (index: number) => void;
  position: { top: number; left: number };
  isExpanded: boolean;
  onToggleExpand: () => void;
  onStar: () => void;
  onKill: () => void;
  onSendChatMessage: (message: string) => void;
  isChatProcessing: boolean;
  voiceConfigs: Record<string, VoiceConfig>;
}) {
  const { t } = useTranslation();
  const trigger = React.useRef<HTMLButtonElement>(null);
  const [isHovered, setIsHovered] = React.useState(false);
  const [inputValue, setInputValue] = React.useState('');

  if (comments.length === 0) return null;

  const safeIndex = Math.min(Math.max(0, currentIndex), comments.length - 1);
  const currentComment = comments[safeIndex];

  if (!currentComment) return null;

  const Icon = iconMap[currentComment.icon as keyof typeof iconMap] || FaBrain;
  const colors = commentColors(currentComment.color);

  // Get chat history (original comment is always first message)
  const chatHistory = currentComment.chatHistory || [{
    role: 'assistant' as const,
    content: currentComment.comment,
    timestamp: currentComment.computedAt
  }];

  const handleSend = () => {
    if (!inputValue.trim() || isChatProcessing) return;
    onSendChatMessage(inputValue);
    setInputValue('');
  };

  return (
    <div
      style={{
        position: 'absolute',
        top: `${position.top}px`, // @@@ Fixed top position - comment stays here
        left: `${position.left}px`,
        minWidth: 'min(200px, 100%)',
        maxWidth: 'min(600px, 100%)',
        zIndex: isExpanded ? 100 : 10,
        fontFamily: "'Excalifont', 'Xiaolai', 'Georgia', serif",
        overflowWrap: 'anywhere',
      }}
    >
      {/* @@@ White backdrop when expanded - creates solid appearance */}
      {isExpanded && (
        <div
          style={{
            position: 'absolute',
            bottom: '100%',
            left: 0,
            right: 0,
            background: 'var(--color-bg-surface-solid)',
            borderLeft: `2px solid ${colors.glow}`,
            borderRadius: '4px 4px 0 0',
            marginBottom: '-4px',
            animation: 'slideDownFadeIn 0.3s cubic-bezier(0.4, 0, 0.2, 1)', // @@@ Toolbar animation
          }}
        >
          {/* Toolbar on top of white backdrop */}
          <div
            style={{
              background: colors.gradient,
              borderRadius: '4px 4px 0 0',
              fontSize: '13px',
              boxShadow: '0 4px 12px var(--color-shadow-medium)',
            }}
          >
          <div style={{
            padding: '6px 8px',
            borderBottom: `1px solid ${colors.glow}`,
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            alignItems: 'center'
          }}>
            {/* @@@ Tab navigation on left side */}
            <div style={{
              display: 'flex',
              gap: '4px',
              maxWidth: '100%',
              overflowX: 'auto',
              alignItems: 'center',
            }}>
              {comments.length > 1 ? (
                comments.map((_, idx) => (
                  <React.Fragment key={idx}>
                    <button type="button"
                      aria-label={t('writingComments.choose', { index: idx + 1, count: comments.length })}
                      aria-pressed={idx === safeIndex}
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigate(idx);
                      }}
                      style={{
                        background: idx === safeIndex ? colors.text : 'transparent',
                        color: idx === safeIndex ? 'var(--color-text-on-action)' : colors.text,
                        border: 'none',
                        borderRadius: '3px',
                        padding: '2px 6px',
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: 600,
                        minWidth: 28, minHeight: 28,
                        transition: 'all 0.2s',
                      }}
                    >
                      {idx + 1}
                    </button>
                    {idx < comments.length - 1 && (
                      <span style={{ color: colors.text, opacity: 0.3, fontSize: '12px' }}>|</span>
                    )}
                  </React.Fragment>
                ))
              ) : (
                <div style={{ width: '1px' }} /> // Empty placeholder when single comment
              )}
            </div>

            {/* @@@ Action buttons on right side */}
            <div style={{
              display: 'flex',
              gap: '4px',
            }}>
              <button type="button"
                aria-label={t('writingComments.star')}
                aria-pressed={currentComment.feedback === 'star'}
                onClick={(e) => {
                  e.stopPropagation();
                  onStar();
                }}
                style={{
                  background: currentComment.feedback === 'star' ? 'var(--color-state-warning)' : 'transparent',
                  border: 'none',
                  borderRadius: '3px',
                  padding: '5px', minWidth: 30, minHeight: 30,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background 0.2s',
                }}
              >
                <FaStar size={14} color={currentComment.feedback === 'star' ? 'var(--color-text-on-action)' : colors.text} aria-hidden="true" />
              </button>
              <button type="button"
                aria-label={t('writingComments.negative')}
                onClick={(e) => {
                  e.stopPropagation();
                  trigger.current?.focus({preventScroll:true});
                  onKill();
                }}
                style={{
                  background: currentComment.feedback === 'kill' ? 'var(--color-state-danger)' : 'transparent',
                  border: 'none',
                  borderRadius: '3px',
                  padding: '5px', minWidth: 30, minHeight: 30,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background 0.2s',
                }}
              >
                <FaThumbsDown size={14} color={currentComment.feedback === 'kill' ? 'var(--color-text-on-action)' : colors.text} aria-hidden="true" />
              </button>
              <button type="button"
                aria-label={t('writingComments.collapse')}
                onClick={(e) => {
                  e.stopPropagation();
                  trigger.current?.focus({preventScroll:true});
                  onToggleExpand();
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  borderRadius: '3px',
                  padding: '5px', minWidth: 30, minHeight: 30,
                  cursor: 'pointer',
                  fontSize: '14px',
                  color: colors.text,
                  lineHeight: 1,
                }}
              >
                ×
              </button>
            </div>
          </div>
          </div>
        </div>
      )}

      {/* @@@ Comment (first message) - click to expand/collapse, position is FIXED */}
      <div
        style={{
          position: 'relative', // For white backdrop positioning
        }}
      >
        {/* White backdrop layer when expanded */}
        {isExpanded && (
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'var(--color-bg-surface-solid)',
              borderLeft: `2px solid ${colors.glow}`,
              borderRadius: '0 0 4px 4px',
            }}
          />
        )}

        {/* Color gradient layer on top */}
        <div
          style={{
            position: 'relative', // Stack on top of backdrop
            background: colors.gradient,
            borderLeft: `2px solid ${colors.glow}`,
            borderRadius: isExpanded ? '0' : '4px',
            fontSize: '13px',
            lineHeight: '1.4',
            boxShadow: isHovered || isExpanded ? '0 4px 12px var(--color-shadow-medium)' : 'none',
            transition: 'box-shadow 0.2s ease',
          }}
        >
        <button
          ref={trigger}
          type="button"
          aria-expanded={isExpanded}
          style={{
            display: 'block', width: '100%', boxSizing: 'border-box',
            background: 'transparent', border: 0, textAlign: 'left', font: 'inherit',
            minHeight: '54px',
            padding: '8px 12px',
            cursor: 'pointer',
            transform: isHovered && !isExpanded ? 'scale(1.02)' : 'scale(1)', // @@@ Subtle scale on hover
            transition: 'transform 0.2s ease-out',
          }}
          onClick={onToggleExpand}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <span style={{
            display: 'flex',
            gap: '10px',
            alignItems: 'flex-start'
          }}>
            <span style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'flex-start',
              flexShrink: 0,
              width: '24px',
              paddingTop: '2px'
            }}>
              <Icon size={15} color={colors.text} style={{ opacity: 0.75 }} />
              {comments.length > 1 && !isExpanded && (
                <span style={{
                  fontSize: '12px',
                  color: colors.text,
                  marginTop: '1px',
                  fontWeight: 500
                }}>
                  {safeIndex + 1}/{comments.length}
                </span>
              )}
            </span>

            <span style={{
              flex: 1,
              color: colors.text,
              wordWrap: 'break-word',
              minWidth: 0,
              display: isExpanded ? 'block' : '-webkit-box',
              WebkitLineClamp: isExpanded ? undefined : 3,
              WebkitBoxOrient: 'vertical',
              maxHeight: isExpanded ? '32dvh' : undefined,
              overflowY: isExpanded ? 'auto' : 'hidden',
              overflowWrap: 'anywhere'
            }}>
              <strong style={{ fontWeight: 600 }}>{voiceConfigs[currentComment.voice]?.name || currentComment.voice}:</strong> {currentComment.comment}
            </span>
          </span>
        </button>

          {/* @@@ Rest of chat messages - only visible when expanded */}
          {isExpanded && chatHistory.length > 1 && (
            <div style={{
              maxHeight: '200px',
              overflowY: 'auto',
              padding: '0 12px 8px 12px',
              borderTop: `1px solid ${colors.glow}`,
              animation: 'fadeIn 0.4s ease-out', // @@@ Fade in chat messages
            }}>
              {chatHistory.slice(1).map((msg, idx) => (
                <div
                  key={idx + 1}
                  style={{
                    marginTop: '12px',
                    color: colors.text,
                  }}
                >
                  <div style={{
                    fontSize: '12px',
                    marginBottom: '2px',
                    fontWeight: 500,
                  }}>
                    {msg.role === 'assistant' ? (voiceConfigs[currentComment.voice]?.name || currentComment.voice) : t('writingComments.you')}
                  </div>
                  <div style={{
                    fontSize: '13px',
                    lineHeight: '1.4',
                    wordWrap: 'break-word',
                  }}>
                    {msg.content}
                  </div>
                </div>
              ))}
              {isChatProcessing && (
                <div role="status" style={{
                  marginTop: '12px',
                  color: colors.text,
                  fontSize: '12px',
                  fontStyle: 'italic',
                }}>
                  {t('writingComments.thinking')}
                </div>
              )}
            </div>
          )}

          {/* @@@ Input box - only visible when expanded */}
          {isExpanded && (
            <div style={{
              padding: '8px',
              borderTop: `1px solid ${colors.glow}`,
              display: 'flex',
              gap: '6px',
              animation: 'fadeIn 0.5s ease-out', // @@@ Fade in input box
            }}>
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                onClick={(e) => e.stopPropagation()}
                aria-label={t('writingComments.reply', {name: voiceConfigs[currentComment.voice]?.name || currentComment.voice})}
                placeholder={t('writingComments.reply', {name: voiceConfigs[currentComment.voice]?.name || currentComment.voice})}
                disabled={isChatProcessing}
                style={{
                  flex: 1, minWidth: 0,
                  padding: '6px 8px',
                  fontSize: '12px',
                  border: `1px solid ${colors.glow}`,
                  borderRadius: '3px',
                  background: 'var(--color-bg-surface-solid)',
                  color: 'var(--color-text-body)',
                  fontFamily: "'Excalifont', 'Xiaolai', 'Georgia', serif",
                }}
              />
              <button type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleSend();
                }}
                disabled={!inputValue.trim() || isChatProcessing}
                style={{
                  padding: '6px 12px',
                  fontSize: '12px',
                  background: inputValue.trim() && !isChatProcessing ? 'var(--color-action-link)' : 'var(--color-disabled-bg)',
                  color: inputValue.trim() && !isChatProcessing ? 'var(--color-text-on-action)' : 'var(--color-text-primary)',
                  border: 'none',
                  borderRadius: '3px',
                  cursor: inputValue.trim() && !isChatProcessing ? 'pointer' : 'not-allowed',
                  fontWeight: 600,
                }}
              >
                {t('writingComments.send')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
