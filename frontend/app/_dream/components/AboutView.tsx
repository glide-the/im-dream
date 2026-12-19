// [Sync] 2026-12-19: Keep the full development history in a named, keyboard-scrollable list within the existing settings viewport.
// [Sync] 2026-12-19: Render only the shared creator name and role in The Team.
// [Sync] 2026-11-02: adopt display-only Kastention naming; existing behavior and technical identities remain.
// [Sync] 2026-10-29: share static About content with Native; existing Web layout/hover behavior remains.
// [Input] frontend/app/_dream/components/.folder.md (about-view node)
// [Output] Static About page with project summary, one creator credit, timeline, and repository links.
// [Pos] about-view node
// [Sync] 2026-06-13: add structured team member data and include glide-the as a contributor.

import {useId} from 'react';
import {useTranslation} from 'react-i18next';
import './AboutView.css';
import { BRAND_NAME } from '../constants/brand';
import {ABOUT_CREATOR,developmentTimeline,ABOUT_REPOSITORY_URL,ABOUT_SUMMARY,ABOUT_DESCRIPTION} from './aboutPresentation';

export default function AboutView() {
  const {i18n} = useTranslation();
  const locale = i18n.language.startsWith('zh') ? 'zh' : 'en';
  const timelineId = useId();

  return (
    <div style={{
      flex: 1,
      display: 'flex',
      justifyContent: 'center',
      minWidth: 0,
      minHeight: 0,
      padding: '60px min(5%, 40px) 120px',
      overflowWrap: 'anywhere',
      overflow: 'auto'
    }}>
      <div style={{
        maxWidth: 800,
        minWidth: 0,
        width: '100%'
      }}>
        {/* Header */}
        <div style={{
          marginBottom: 48,
          textAlign: 'center'
        }}>
          <h1 style={{
            fontSize: 42,
            fontWeight: 700,
            color: 'var(--color-text-primary)',
            fontFamily: 'Georgia, "Times New Roman", serif',
            marginBottom: 16,
            letterSpacing: '-0.5px'
          }}>
            {BRAND_NAME}
          </h1>
          <p style={{
            fontSize: 18,
            color: 'var(--color-text-secondary)',
            lineHeight: 1.6,
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
          }}>
            {ABOUT_SUMMARY}
          </p>
        </div>

        {/* About Section */}
        <section style={{ marginBottom: 48 }}>
          <h2 style={{
            fontSize: 24,
            fontWeight: 600,
            color: 'var(--color-text-primary)',
            marginBottom: 16,
            fontFamily: 'Georgia, "Times New Roman", serif'
          }}>
            About the Project
          </h2>
          <p style={{
            fontSize: 16,
            color: '#555',
            lineHeight: 1.8,
            marginBottom: 16,
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
          }}>
            {ABOUT_DESCRIPTION[0]}
          </p>
          <p style={{
            fontSize: 16,
            color: '#555',
            lineHeight: 1.8,
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
          }}>
            {ABOUT_DESCRIPTION[1]}
          </p>
        </section>

        {/* Team Section */}
        <section style={{ marginBottom: 48 }}>
          <h2 style={{
            fontSize: 24,
            fontWeight: 600,
            color: 'var(--color-text-primary)',
            marginBottom: 16,
            fontFamily: 'Georgia, "Times New Roman", serif'
          }}>
            The Team
          </h2>

          <div style={{
            background: 'var(--color-bg-paper)',
            border: '1px solid var(--color-border-paper)',
            borderRadius: 8,
            padding: 24,
            fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
          }}>
            <div style={{fontSize: 18, fontWeight: 600, color: 'var(--color-text-primary)', marginBottom: 4}}>
              {ABOUT_CREATOR.name}
            </div>
            <div style={{fontSize: 14, color: 'var(--color-text-secondary)'}}>
              {ABOUT_CREATOR.role}
            </div>
          </div>
        </section>

        <section className="about-timeline">
          <h2 id={timelineId}>Development Timeline</h2>
          <div className="about-timeline__scroll" role="region" aria-labelledby={timelineId} tabIndex={0} lang={locale}>
            {developmentTimeline.map(group => (
              <div key={group.en} className="about-timeline__group">
                <h3>{group[locale]}</h3>
                <ol role="list">
                  {group.items.map(item => {
                    const [title, description] = item[locale];
                    return (
                      <li key={item.en[0]}>
                        <h4>{title}</h4>
                        <p>{description}</p>
                        {item.reference && <small>{item.reference}</small>}
                      </li>
                    );
                  })}
                </ol>
              </div>
            ))}
          </div>
        </section>

        {/* Links Section */}
        <section style={{ marginBottom: 0 }}>
          <h2 style={{
            fontSize: 24,
            fontWeight: 600,
            color: 'var(--color-text-primary)',
            marginBottom: 16,
            fontFamily: 'Georgia, "Times New Roman", serif'
          }}>
            Links
          </h2>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <a
              href={ABOUT_REPOSITORY_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '12px 20px',
                background: 'rgba(255, 255, 255, 0.5)',
                border: '1px solid var(--color-border-paper)',
                borderRadius: 8,
                textDecoration: 'none',
                color: 'var(--color-text-primary)',
                fontSize: 15,
                fontWeight: 500,
                transition: 'all 0.2s',
                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.8)';
                e.currentTarget.style.borderColor = '#b0a490';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.5)';
                e.currentTarget.style.borderColor = 'var(--color-border-paper)';
              }}
            >
              <svg height="18" width="18" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"></path>
              </svg>
              GitHub Repository
            </a>
          </div>
        </section>

        {/* Bottom spacer */}
        <div style={{ height: 80 }} />
      </div>
    </div>
  );
}
