'use client';
// [Input] Anonymous lookup outcome only. The component receives no token or source data.
// [Output] Bilingual unavailable or temporary error feedback on a theme-aware reading surface.
// [Pos] Shared by the canonical share page and its retired note URLs.
// [Sync] 2026-12-18: Pair the visible foreground with its canvas, including before hydration.
import {useEffect} from 'react';
import {initTheme} from '../_dream/utils/theme';

export default function ShareUnavailable({temporary = false}: {temporary?: boolean}) {
  useEffect(() => { initTheme(); }, []);
  return (
    <main style={{
      minHeight: '100dvh',
      boxSizing: 'border-box',
      display: 'grid',
      placeItems: 'center',
      background: 'var(--color-bg-app)',
      color: 'var(--color-text-primary)',
      padding: 'max(1.5rem, env(safe-area-inset-top)) max(1rem, env(safe-area-inset-right)) max(1.5rem, env(safe-area-inset-bottom)) max(1rem, env(safe-area-inset-left))',
    }}>
      <div role={temporary ? 'alert' : undefined} style={{
        maxWidth: '32rem', minWidth: 0, overflowWrap: 'anywhere', textAlign: 'center',
      }}>
        <h1 lang="zh-CN" style={{fontSize: '1.25rem', fontWeight: 600, lineHeight: 1.5, margin: 0}}>
          {temporary ? '分享内容暂时无法读取，请稍后重试。' : '此链接已失效或无法访问'}
        </h1>
        <p lang="en" style={{margin: '.75rem 0 0', color: 'var(--color-text-secondary)', lineHeight: 1.6}}>
          {temporary ? 'Shared content is temporarily unavailable. Please try again later.' : 'This share link is unavailable.'}
        </p>
      </div>
    </main>
  );
}
