// [Sync] 2026-12-19: Offer each GitHub repository as a named, focusable link in the existing reading order.
// [Sync] 2026-12-19: Show all localized project paragraphs in the existing About section.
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
import {ABOUT_CREATOR,developmentTimeline,ABOUT_REPOSITORIES,GITHUB_MARK_PATH,ABOUT_SUMMARY,ABOUT_DESCRIPTION} from './aboutPresentation';

export default function AboutView() {
  const {i18n} = useTranslation();
  const locale = i18n.language.startsWith('zh') ? 'zh' : 'en';
  const timelineId = useId();
  const linksId = useId();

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
        <section className="about-project" style={{ marginBottom: 48 }}>
          <h2 style={{
            fontSize: 24,
            fontWeight: 600,
            color: 'var(--color-text-primary)',
            marginBottom: 16,
            fontFamily: 'Georgia, "Times New Roman", serif'
          }}>
            About the Project
          </h2>
          {ABOUT_DESCRIPTION[locale].map(paragraph => (
            <p key={paragraph} lang={locale}>{paragraph}</p>
          ))}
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

        <nav className="about-repositories" aria-labelledby={linksId}>
          <h2 id={linksId}>Links</h2>
          {ABOUT_REPOSITORIES.map(({name, url}) => (
            <a key={name} href={url} target="_blank" rel="noopener noreferrer">
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 16 16" fill="currentColor">
                <path d={GITHUB_MARK_PATH} />
              </svg>
              <span>{name}</span>
              <span aria-hidden="true">↗</span>
            </a>
          ))}
        </nav>

        {/* Bottom spacer */}
        <div style={{ height: 80 }} />
      </div>
    </div>
  );
}
