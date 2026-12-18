// [Sync] 2026-12-18: Use theme paper and wrapping metadata for both roles while retaining authenticated downloads.
// [Sync] 2026-11-19: private media and download elements consume Bearer-fetched bytes.
import { AuthenticatedImage, AuthenticatedLink } from './AuthenticatedResource';
// [Sync] 2026-10-30: share original file labels/URL helpers with Native; DOM markup remains unchanged.
// [Input] Original file message part and role.
// [Output] Original image/attachment DOM.
// [Pos] Web attachment presentation.
import { memo } from 'react';
import type { FileUIPart } from 'ai';
import {formatFileSize,resolveFileUrl} from './fileMessagePresentation';
import { IconDownload, IconFile } from './Icons';

interface FileMessagePartProps {
  part: FileUIPart;
  isUserMessage: boolean;
}


export const FileMessagePart = memo(function FileMessagePart({ part, isUserMessage }: FileMessagePartProps) {
  const isImage = part.mediaType?.startsWith('image/');
  const fileExtension = (part.filename?.includes('.') && part.filename.split('.').pop()?.toUpperCase()) || part.mediaType?.split('/').pop()?.toUpperCase() || 'FILE';
  const fileUrl = resolveFileUrl(part.url);
  const filename = part.filename || part.url?.split('/').pop() || 'Attachment';
  const fileSize = (part as FileUIPart & { size?: number }).size;
  const secondaryLabel = part.mediaType && part.mediaType !== 'application/octet-stream' ? part.mediaType : undefined;

  if (isImage && fileUrl) {
    return (
      <div style={{ maxWidth: 'min(100%, 28rem)', boxSizing: 'border-box', overflowWrap: 'anywhere', overflow: 'hidden', borderRadius: '14px', border: '1px solid var(--color-border-paper)', marginLeft: isUserMessage ? 'auto' : undefined, marginRight: isUserMessage ? undefined : 'auto', background: 'var(--color-bg-paper)' }}>
        <AuthenticatedImage src={fileUrl} alt={part.filename || 'Uploaded image'} loading="lazy" style={{ display: 'block', width: '100%', height: 'auto' }} />
        {part.filename ? <div style={{ padding: '0.625rem 0.875rem', fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>{part.filename}</div> : null}
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 'min(100%, 28rem)', boxSizing: 'border-box', overflowWrap: 'anywhere', borderRadius: '18px', border: '1px solid var(--color-border-paper)', padding: '0.75rem', boxShadow: '0 1px 4px var(--color-shadow-soft)', background: 'var(--color-bg-paper)', color: 'var(--color-text-primary)', marginLeft: isUserMessage ? 'auto' : undefined, marginRight: isUserMessage ? undefined : 'auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <div style={{ flexShrink: 0, borderRadius: '10px', padding: '0.25rem', background: 'var(--color-bg-surface)' }}>
          <IconFile style={{ width: '1.5rem', height: '1.5rem', color: 'var(--color-text-muted)' }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p title={filename} style={{ margin: 0, fontSize: '0.92rem', fontWeight: 600 }}>{filename}</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem', marginTop: '0.4rem', fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
            <span style={{ boxSizing: 'border-box', maxWidth: '100%', padding: '0.15rem 0.45rem', borderRadius: '999px', border: '1px solid var(--color-border-paper)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{fileExtension}</span>
            {fileSize ? <span>{formatFileSize(fileSize)}</span> : null}
            {secondaryLabel ? <span title={secondaryLabel} style={{ maxWidth: '100%' }}>{secondaryLabel}</span> : null}
          </div>
        </div>
        {fileUrl ? (
          <AuthenticatedLink href={fileUrl} download={part.filename ?? filename} aria-label={`Download ${filename}`} title={`Download ${filename}`} style={{ flexShrink: 0, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 44, height: 44, borderRadius: '999px', color: 'var(--color-text-secondary)', textDecoration: 'none' }}>
            <IconDownload style={{ width: '1.25rem', height: '1.25rem' }} />
          </AuthenticatedLink>
        ) : null}
      </div>
    </div>
  );
});

export default FileMessagePart;
