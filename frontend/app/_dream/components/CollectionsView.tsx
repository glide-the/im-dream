// [Sync] 2026-12-19: Fade only the paper and placeholder on empty past dates, keeping date labels at full contrast.
// [Sync] 2026-12-19: Keep the report return anchor when pending history requests finish behind the reader.
// [Sync] 2026-12-19: Lay out earlier-day controls before the rows and anchor virtual scrolling to their measured origin.
// [Sync] 2026-12-18: open historical pictures from keyboard buttons in the shared accessible dialog.
// [Sync] 2026-10-29: share original Timeline data state with native; preserve Web DOM, virtual scroll and focus restoration.
// [Sync] 2026-10-14: add task-created recap entries with the original timeline card, spacing and load control.
// [Input] Persisted Writing sessions, historical daily pictures, Voice metadata, and the selected timezone.
// [Output] Read-only Story Workspace timeline with historical picture viewing and comment context.
// [Pos] Timeline/Collections surface in frontend/app/_dream/components
// [Sync] 2026-08-31: remove daily-picture generation and redraw controls while preserving historical pictures.

import { useState, useEffect, useLayoutEffect, useRef, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import Modal from './chat/Modal';
import './CollectionsView.css';
import type {VoiceConfig} from '../api/voiceApi';
import { ReflectionBlogPage } from './AnalysisView';
import { type AnalysisReport } from './reflectionHistory';
import { useAuth } from '../contexts/AuthContext';
import { getDateLocale } from '../i18n';
import { useMobile } from '../utils/mobileDetect';
import useTimeline,{type TimelineRow} from '../hooks/useTimeline';
import {extractCompleteSentence,getIconForVoice,formatDate,makeTimelineDay,getTextPreview,CARD_HEIGHT,SLOT_HEIGHT,LOAD_THRESHOLD_PX,VIRTUAL_BUFFER,type TimelineDay,type TimelinePicture,type TimelineEntryData} from './timelinePresentation';

// @@@ TypeScript interfaces
interface CollectionsViewProps {
  isVisible: boolean;
  voiceConfigs: Record<string, VoiceConfig>;
  timezone: string;
}

export default function CollectionsView({ isVisible, voiceConfigs, timezone }: CollectionsViewProps) {
  const { t, i18n } = useTranslation();
  const dateLocale = getDateLocale(i18n.language);
  const isMobile = useMobile();
  const [selectedReport, setSelectedReport] = useState<AnalysisReport | null>(null);
  const returnButtonRef = useRef<HTMLElement | null>(null);
  const returnReportIdRef = useRef<string | null>(null);
  return (
    <div style={{
      width: '100%',
      height: '100%',
      display: 'flex',
      fontFamily: "'Excalifont', 'Xiaolai', 'Georgia', serif",
      background: 'var(--color-bg-app)',
      overflow: 'hidden'
    }}>
      {selectedReport && <ReflectionBlogPage
        key={selectedReport.id}
        report={selectedReport} backLabel={t('nav.timeline')} timezone={timezone} isMobile={isMobile} t={t} dateLocale={dateLocale}
        formatDaysLabel={n => t('analysis.statsLabels.daysCount', { count: n })}
        formatEntriesLabel={n => t('analysis.statsLabels.entriesCount', { count: n })}
        formatWordsLabel={n => t('analysis.statsLabels.wordsCount', { value: n.toLocaleString() })}
        onBack={() => {
          setSelectedReport(null);
          requestAnimationFrame(() => {
            const original = returnButtonRef.current;
            const restored = original?.isConnected ? original : returnReportIdRef.current
              ? document.querySelector<HTMLButtonElement>(`[data-analysis-report-id="${CSS.escape(returnReportIdRef.current)}"]`) : null;
            restored?.focus({ preventScroll: true });
          });
        }}
      />}
      <div style={{ width: '100%', height: '100%', display: selectedReport ? 'none' : 'flex' }}>
      <TimelinePage
        onOpenReport={(report, button) => { returnButtonRef.current = button; returnReportIdRef.current = String(report.id); setSelectedReport(report); }}
        isVisible={isVisible && !selectedReport}
        voiceConfigs={voiceConfigs}
        dateLocale={dateLocale}
        timezone={timezone}
        isMobile={isMobile}
      />
      </div>
    </div>
  );
}

interface TimelineCardProps {
  day: TimelineDay;
  dayData?: TimelineEntryData;
  hasData: boolean;
  textByDate: Map<string, string>;
  firstLineByDate: Map<string, string>;
  dateLocale: string;
  t: TFunction;
  onImageClick: (picture: TimelinePicture) => void;
  side: 'left' | 'right';
  isMobile: boolean;
  report?: AnalysisReport;
  timezone: string;
  onOpenReport?: (report: AnalysisReport, button: HTMLElement) => void;
}

function TimelineCard({
  day,
  dayData,
  hasData,
  textByDate,
  firstLineByDate,
  dateLocale,
  t,
  onImageClick,
  side,
  isMobile,
  report,
  timezone,
  onOpenReport,
}: TimelineCardProps) {
  const cardCursor = report || dayData?.picture ? 'pointer' : 'default';
  const CardTag = report || dayData?.picture ? 'button' : 'div';
  const date = formatDate(`${day.date}T12:00:00`, dateLocale);
  const textContent = textByDate.get(day.date);
  const firstLine = firstLineByDate.get(day.date);
  const commentCount = dayData?.comments?.length || 0;

  let description = '';
  if (report) {
    description = t('analysis.pastReflections');
  } else if (day.isToday && !dayData?.picture) {
    description = '';
  } else if (firstLine) {
    description = firstLine;
  } else if (textContent) {
    description = getTextPreview(textContent);
  } else if (commentCount > 0) {
    description = t('timeline.entryCount', { count: commentCount });
  }

  // For left side: text on left, image on right (near center line)
  // For right side: image on left (near center line), text on right
  const isLeftSide = side === 'left';
  const emptyPast = day.isPast && !hasData;
  const useRowLayout = isMobile ? true : isLeftSide;
  const textAlign = isMobile ? 'left' : (isLeftSide ? 'right' : 'left');

  return (
    <CardTag
      type={CardTag === 'button' ? 'button' : undefined}
      className="timeline-card"
      data-analysis-report-id={report?.id}
      aria-label={report ? t('analysis.history.open', { date: new Date(report.timestamp).toLocaleString(dateLocale, { timeZone: timezone }) })
        : dayData?.picture ? t('timeline.openImage', { date }) : undefined}
      aria-haspopup={!report && dayData?.picture ? 'dialog' : undefined}
      onClick={event => {
        if (report) {
          onOpenReport?.(report, event.currentTarget);
        } else if (dayData?.picture) {
          event.currentTarget.focus({ preventScroll: true });
          onImageClick(dayData.picture);
        }
      }}
      style={{
        display: 'flex',
        flexDirection: useRowLayout ? 'row' : 'row-reverse',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.5rem',
        cursor: cardCursor,
        transition: 'transform 0.2s, box-shadow 0.2s',
        width: '100%',
        height: `${CARD_HEIGHT}px`,
        boxSizing: 'border-box',
        background: emptyPast
          ? 'color-mix(in srgb, var(--color-bg-app) 40%, transparent)'
          : 'color-mix(in srgb, var(--color-bg-app) 80%, transparent)',
        borderRadius: '8px',
        ...(CardTag === 'button' ? { border: 0, margin: 0, font: 'inherit', color: 'inherit', appearance: 'none' as const, textAlign: 'inherit' as const } : {}),
      }}
      onMouseEnter={e => {
        if (report || dayData?.picture) {
          e.currentTarget.style.transform = 'scale(1.02)';
          e.currentTarget.style.boxShadow = '0 4px 12px var(--color-shadow-soft)';
        }
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = 'scale(1)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* Text content - on the outer side */}
      <div style={{
        flex: 1,
        minWidth: 0,
        textAlign,
        paddingRight: isMobile ? 0 : (isLeftSide ? '0.5rem' : 0),
        paddingLeft: isMobile ? '0.5rem' : (isLeftSide ? 0 : '0.5rem'),
      }}>
        <div style={{
          fontSize: '13px',
          fontWeight: 600,
          color: day.isToday ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
          marginBottom: '0.25rem'
        }}>
          {day.isToday ? t('timeline.today') : date}
        </div>
        <div style={{
          fontSize: '12px',
          color: 'var(--color-text-secondary)',
          fontStyle: description ? 'normal' : 'normal',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          lineHeight: '1.4',
        }}>
          {description}
        </div>
      </div>

      {/* Image - on the inner side (near center line) */}
      <div style={{ flexShrink: 0 }}>
        {dayData?.picture && !report ? (
          <div>
            <img
              src={`data:image/${dayData.picture.base64?.startsWith('iVBOR') ? 'png' : 'jpeg'};base64,${dayData.picture.base64}`}
              alt={dayData.picture.prompt}
              style={{
                width: isMobile ? '64px' : '72px',
                height: isMobile ? '64px' : '72px',
                objectFit: 'cover',
                borderRadius: '6px',
                boxShadow: '0 2px 8px var(--color-shadow-medium)'
              }}
            />
          </div>
        ) : (
          <div style={{
            width: isMobile ? '64px' : '72px',
            height: isMobile ? '64px' : '72px',
            background: day.isFuture
              ? 'linear-gradient(135deg, var(--color-bg-app) 0%, var(--color-bg-surface-solid) 100%)'
              : 'linear-gradient(135deg, var(--color-bg-paper) 0%, var(--color-bg-app) 100%)',
            opacity: emptyPast ? 0.5 : 1,
            border: '2px dashed var(--color-border-paper)',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '20px',
            color: 'var(--color-text-muted)',
          }}>
            {report && <span aria-hidden="true">📖</span>}
          </div>
        )}
      </div>
    </CardTag>
  );
}

// @@@ Timeline page - combines pictures and comments by date


interface TimelinePageProps {
  onOpenReport: (report: AnalysisReport, button: HTMLElement) => void;
  isVisible: boolean;
  voiceConfigs: Record<string, VoiceConfig>;
  dateLocale: string;
  timezone: string;
  isMobile: boolean;
}

function TimelinePage({ isVisible, voiceConfigs, dateLocale, timezone, isMobile, onOpenReport }: TimelinePageProps) {
  const { t } = useTranslation();
  const slotHeight = SLOT_HEIGHT;
  const { isAuthenticated } = useAuth();
  const [scrollInRows, setScrollInRows] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);
  const [pendingInitialScroll, setPendingInitialScroll] = useState(true);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const rowContainerRef = useRef<HTMLDivElement | null>(null);
  const earlierButtonRef = useRef<HTMLButtonElement | null>(null);
  const lastOriginRef = useRef<number | null>(null);
  const topSentinelRef = useRef<HTMLDivElement | null>(null);
  const cardInset = isMobile ? '1rem' : '2rem';
  const cardTopOffset = isMobile ? 20 : 32;
  // The scroll container is the offset parent. Its padding and a wrapping button
  // both contribute to the distance before the first absolute card.
  const rowOrigin = useCallback(() => (rowContainerRef.current?.offsetTop ?? 0) + cardTopOffset, [cardTopOffset]);
  const timelineRowsRef = useRef<TimelineRow[]>([]);
  const scrollAnchorRef = useRef<{ key: string; delta: number } | null>(null);

  const rememberScroll = useCallback(() => {
    const container = scrollContainerRef.current;
    if (scrollAnchorRef.current || !isVisible || !container?.clientHeight || !container.clientWidth) return;
    const top = container.scrollTop - rowOrigin();
    const index = Math.max(0, Math.floor(top / slotHeight));
    const row = timelineRowsRef.current[index];
    if (row) scrollAnchorRef.current = { key: row.key, delta: top - index * slotHeight };
  }, [isVisible, rowOrigin, slotHeight]);

  const {days,initialLoading,loadingPast,hasMorePast,historyLoading,historyError,hasMoreAnalyses,analysisReports,timelineRows,timelineByDate,textByDate,firstLineByDate,
    comments, visibleComments, loadingCommentsForDate, viewingImage, closeImage, imageFailed, commentsFailed, retryImage, retryComments,
    loadAnalysisHistory,loadPastChunk,handleImageClick}=useTimeline({authenticated:isAuthenticated,timezone,dateLocale,pendingInitialScroll,setPendingInitialScroll,rememberScroll});
  useEffect(() => { if (!isVisible) closeImage(); }, [isVisible, closeImage]);
  timelineRowsRef.current = timelineRows;
  const showEarlier = hasMorePast || hasMoreAnalyses || historyError || historyLoading;

  useLayoutEffect(() => {
    const anchor = scrollAnchorRef.current;
    const container = scrollContainerRef.current;
    if (!anchor || !container || pendingInitialScroll || !isVisible) return;
    const index = timelineRows.findIndex(row => row.key === anchor.key);
    if (index >= 0) {
      const origin = rowOrigin();
      lastOriginRef.current = origin;
      container.scrollTop = origin + index * slotHeight + anchor.delta;
      setScrollInRows(container.scrollTop - origin);
    }
    scrollAnchorRef.current = null;
  }, [timelineRows, pendingInitialScroll, isVisible, slotHeight, rowOrigin]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || initialLoading || !isVisible) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting && entry.target === topSentinelRef.current) {
            loadPastChunk();
          }
        });
      },
      {
        root: container,
        rootMargin: `${LOAD_THRESHOLD_PX}px 0px`,
        threshold: 0
      }
    );

    if (topSentinelRef.current) observer.observe(topSentinelRef.current);

    const handleScroll = () => {
      const top = container.scrollTop;
      setScrollInRows(top - rowOrigin());

      if (top < LOAD_THRESHOLD_PX) {
        loadPastChunk();
      }
    };

    const handleResize = () => {
      if (!container.clientHeight) return;
      const origin = rowOrigin();
      const previous = lastOriginRef.current;
      lastOriginRef.current = origin;
      // The control can wrap, or disappear when the oldest page finishes loading.
      if (previous !== null && previous !== origin && container.scrollTop >= previous) {
        container.scrollTop += origin - previous;
      }
      setViewportHeight(container.clientHeight);
      setScrollInRows(container.scrollTop - origin);
    };

    container.addEventListener('scroll', handleScroll);
    const resize = new ResizeObserver(handleResize);
    resize.observe(container);
    if (earlierButtonRef.current) resize.observe(earlierButtonRef.current);
    handleResize();

    return () => {
      observer.disconnect();
      container.removeEventListener('scroll', handleScroll);
      resize.disconnect();
    };
  }, [loadPastChunk, initialLoading, isVisible, rowOrigin, showEarlier]);

  // Initially show the newest row including the actual height of the load control.
  useLayoutEffect(() => {
    if (!isVisible || initialLoading || historyLoading || !scrollContainerRef.current || !pendingInitialScroll) return;
    const container = scrollContainerRef.current;
    const frame = requestAnimationFrame(() => {
      const bottom = Math.max(0, container.scrollHeight - container.clientHeight);
      container.scrollTop = bottom;
      const origin = rowOrigin();
      lastOriginRef.current = origin;
      setScrollInRows(container.scrollTop - origin);
      setPendingInitialScroll(false);
    });
    return () => cancelAnimationFrame(frame);
  }, [timelineRows, initialLoading, historyLoading, isVisible, pendingInitialScroll, rowOrigin]);

  const visibleMetrics = useMemo(() => {
    if (viewportHeight === 0) {
      return { renderStart: 0, renderEnd: timelineRows.length - 1 };
    }
    const effectiveScroll = Math.max(0, scrollInRows);
    const firstVisibleIndex = Math.floor(effectiveScroll / slotHeight);
    const visibleCount = Math.ceil((viewportHeight || 0) / slotHeight) + 1;
    const renderStart = Math.max(0, firstVisibleIndex - VIRTUAL_BUFFER);
    const renderEnd = Math.min(timelineRows.length - 1, firstVisibleIndex + visibleCount + VIRTUAL_BUFFER);
    return { renderStart, renderEnd };
  }, [timelineRows.length, scrollInRows, viewportHeight, slotHeight]);

  const { renderStart, renderEnd } = visibleMetrics;
  const renderedRows = timelineRows.slice(renderStart, renderEnd + 1);
  const totalHeight = timelineRows.length > 0
    ? (timelineRows.length - 1) * slotHeight + CARD_HEIGHT + cardTopOffset
    : 0;

  if (initialLoading) {
    return null;
  }

  return (
    <div
      ref={scrollContainerRef}
      data-testid="timeline-scroll"
      style={{
        isolation: 'isolate',
        position: 'relative',
        overflowAnchor: 'none',
        width: '100%',
        height: '100%',
        background: 'var(--color-bg-app)',
        overflowX: 'hidden',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '1rem 0'
      }}>
      {showEarlier && (
        <button
          ref={earlierButtonRef}
          type="button"
          onClick={() => { if (historyError) void loadAnalysisHistory(analysisReports.length === 0); else void loadPastChunk(); }}
          disabled={loadingPast || historyLoading}
          data-analysis-history-error={historyError ? 'true' : undefined}
          title={historyError ? t('analysis.history.failed') : undefined}
          aria-label={historyError ? `${t('analysis.history.failed')} ${t('analysis.history.retry')}` : undefined}
          style={{
            flexShrink: 0,
            maxWidth: 'calc(100% - 2rem)',
            minHeight: '44px',
            whiteSpace: 'normal',
            overflowWrap: 'anywhere',
            padding: '6px 12px',
            border: '1px solid var(--color-border-paper)',
            background: loadingPast ? 'var(--color-disabled-bg)' : 'var(--color-bg-paper)',
            color: 'var(--color-text-secondary)',
            borderRadius: '6px',
            cursor: loadingPast || historyLoading ? 'wait' : 'pointer',
            fontSize: '0.875rem'
          }}
        >
          {historyError ? t('analysis.history.retry') : loadingPast || historyLoading ? t('timeline.loadingEarlier') : t('timeline.loadEarlier')}
        </button>
      )}

      {/* @@@ Alternating overlapping timeline - zigzag pattern */}
      <div
        ref={rowContainerRef}
        style={{
          position: 'relative',
          flexShrink: 0,
          maxWidth: '900px',
          width: '100%',
          padding: isMobile ? '1rem' : '2rem',
          paddingBottom: isMobile ? '4rem' : '5rem',
        }}
      >
        {/* Center line */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: isMobile ? '1rem' : '2rem',
            bottom: isMobile ? '4rem' : '5rem',
            width: isMobile ? '2px' : '4px',
            background: 'linear-gradient(180deg, transparent 0%, var(--color-border-paper) 2%, var(--color-border-paper) 98%, transparent 100%)',
            transform: 'translateX(-50%)',
            zIndex: 1,
            opacity: 1,
            pointerEvents: 'none',
          }}
        />

        {/* Independent report rows retain all same-day analyses. */}
        {renderedRows.map((row, localIndex) => {
          const day = row.day ?? makeTimelineDay(new Date(`${row.date}T12:00:00`));
          const globalIndex = renderStart + localIndex;
          const dayData = timelineByDate.get(day.date);
          const hasData = Boolean(row.report) || timelineByDate.has(day.date);
          const isLeftSide = globalIndex % 2 === 0;
          const topPosition = globalIndex * slotHeight;

          return (
            <div
              key={row.key}
              data-date={row.date}
              data-analysis-id={row.report?.id}
              style={{
                position: 'absolute',
                top: `${topPosition + cardTopOffset}px`,
                left: isMobile ? '50%' : (isLeftSide ? cardInset : '50%'),
                right: isMobile ? 'auto' : (isLeftSide ? '50%' : cardInset),
                transform: isMobile ? 'translateX(-50%)' : 'none',
                paddingRight: isMobile ? 0 : (isLeftSide ? '24px' : '0'),
                paddingLeft: isMobile ? 0 : (isLeftSide ? '0' : '24px'),
                height: `${CARD_HEIGHT}px`,
                width: isMobile ? 'min(88vw, 460px)' : 'auto',
                zIndex: timelineRows.length - globalIndex, // Stack order for overlapping
              }}
            >
              {/* Timeline dot */}
              <div
                style={{
                  position: 'absolute',
                  top: '50%',
                  ...(isMobile
                    ? { left: '50%', transform: 'translate(-50%, -50%)' }
                    : { [isLeftSide ? 'right' : 'left']: '-10px', transform: 'translateY(-50%)' }),
                  width: '14px',
                  height: '14px',
                  borderRadius: '50%',
                  background: hasData ? 'var(--color-state-success)' : (day.isToday ? 'var(--color-text-secondary)' : 'var(--color-border-neutral)'),
                  border: '3px solid var(--color-bg-app)',
                  boxShadow: '0 2px 6px var(--color-shadow-medium)',
                  zIndex: 10,
                  pointerEvents: 'none',
                }}
              />

              <TimelineCard
                report={row.report}
                timezone={timezone}
                onOpenReport={(report, button) => { rememberScroll(); onOpenReport(report, button); }}
                day={day}
                dayData={dayData}
                hasData={hasData}
                textByDate={textByDate}
                firstLineByDate={firstLineByDate}
                dateLocale={dateLocale}
                t={t}
                onImageClick={handleImageClick}
                side={isLeftSide ? 'left' : 'right'}
                isMobile={isMobile}
              />
            </div>
          );
        })}

        {/* Spacer to ensure container has correct height */}
        <div style={{ height: `${totalHeight}px` }} />
      </div>

      {viewingImage && isVisible && (
        <Modal open title={formatDate(`${viewingImage.date}T12:00:00`, dateLocale)}
          closeLabel={t('chat.history.close')} onClose={closeImage} surfaceClassName="timeline-picture">
          <div className="timeline-picture__reader" tabIndex={0} role="region" aria-label={t('timeline.starredComments')}>
            <div className="timeline-picture__image">
              <img
                src={`data:image/${(viewingImage.full_base64 || viewingImage.base64).startsWith('iVBOR') ? 'png' : 'jpeg'};base64,${viewingImage.full_base64 || viewingImage.base64}`}
                alt={viewingImage.prompt}
              />
              {imageFailed && <div role="alert">{t('timeline.imageFailed')}
                <button type="button" onClick={retryImage}>{t('analysis.history.retry')}</button>
              </div>}
            </div>
            <section className="timeline-picture__comments">
              <h3>{t('timeline.starredComments')}</h3>
              {loadingCommentsForDate === viewingImage.date ? <p role="status">{t('timeline.loadingComments')}</p>
                : commentsFailed ? <div role="alert">{t('timeline.commentsFailed')}
                  <button type="button" onClick={retryComments}>{t('analysis.history.retry')}</button>
                </div>
                : <>
                  <small>{t('timeline.entryCount', { count: comments.length })}</small>
                  {!visibleComments.length && <p>{t('timeline.emptyComments')}</p>}
                  {visibleComments.map(comment => (
                    <article key={comment.id}>
                      <strong>{getIconForVoice(comment.icon)} {voiceConfigs[comment.voice]?.name || comment.voice}
                        {comment.feedback === 'star' && ' ⭐'}
                        {!!comment.chatHistory?.length && ' 💬'}
                      </strong>
                      <blockquote>{extractCompleteSentence(comment.textSnapshot || '', comment.phrase)}</blockquote>
                      <div>{comment.comment}</div>
                    </article>
                  ))}
                </>}
            </section>
          </div>
        </Modal>
      )}
    </div>
  );
}
