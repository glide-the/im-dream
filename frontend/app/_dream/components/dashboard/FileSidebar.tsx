// [Input] Active Thread, browser session headers and the original Workspace file API.
// [Output] Session-scoped directory, upload queue, retry, download and delete controls.
// [Pos] Web Workspace sidebar shared by ChatView and AppLayout.
// [Sync] 2026-12-18: remove confirmed deletions before attempting the authoritative directory refresh.
// [Sync] 2026-12-18: isolate late responses, retain folder selection on each open and separate failed and empty reads.
// [Sync] 2026-10-28: reuse original Workspace tree/API helpers and issue DELETE with original session headers.
import {useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import {IconChevronRight, IconDownload, IconFile, IconFolder, IconLoader, IconPlus, IconTrash, IconX} from '../chat/Icons';
import {failureFromStatus} from '../chat/workspaceFileAccess';
import {useMobile} from '../../utils/mobileDetect';
import {browserRequestHeaders} from '../../lib/browserSession';
import {API_BASE} from '../../lib/apiBase';
import {
  formatFileSize, normalizePath, buildWorkspaceDownloadUrl, flattenVisible, readWorkspaceFileTree,
  deleteWorkspaceFile, WorkspaceFilesHttpError, type FileInfo,
} from '../../api/workspaceFilesApi';
import './FileSidebar.css';

export type {FileInfo} from '../../api/workspaceFilesApi';

interface FileSidebarProps {
  sessionId: string;
  open: boolean;
  onClose: () => void;
  title?: string;
}

interface UploadQueueItem {
  id: string;
  relativePath: string;
  size: number;
  status: 'queued' | 'uploading' | 'uploadedItem' | 'uploadFailed';
  error?: string;
}

function withoutDeletedPath(nodes: FileInfo[], path: string): FileInfo[] {
  return nodes
    .filter(node => node.path !== path && !node.path.startsWith(path + '/'))
    .map(node => node.children && path.startsWith(node.path + '/')
      ? {...node, children: withoutDeletedPath(node.children, path)}
      : node);
}

async function requireSuccess(response: Response, fallback: string) {
  if (response.ok) return;
  const payload = await response.json().catch(() => null);
  throw new WorkspaceFilesHttpError(response.status, typeof payload?.error === 'string' ? payload.error : fallback);
}

export default function FileSidebar(props: FileSidebarProps) {
  // Closing the sidebar retains the path and queue. A new Thread starts with neither.
  return <SessionFiles key={props.sessionId} {...props}/>;
}

function SessionFiles({sessionId, open, onClose, title}: FileSidebarProps) {
  const {t} = useTranslation();
  const mobile = useMobile();
  const [fileTree, setFileTree] = useState<FileInfo[] | null>(null);
  const [currentPath, setCurrentPath] = useState('');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [deleting, setDeleting] = useState<ReadonlySet<string>>(new Set());
  const [directoryError, setDirectoryError] = useState('');
  const [notice, setNotice] = useState<{message: string; failed?: boolean} | null>(null);
  const [uploadQueue, setUploadQueue] = useState<UploadQueueItem[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const request = useRef<AbortController | null>(null);
  const generation = useRef(0);
  const visible = useRef(false);
  const origin = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => () => {generation.current++;}, []);
  useLayoutEffect(() => {
    visible.current = open;
    if (open) {
      origin.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      closeRef.current?.focus({preventScroll: true});
    } else {
      setDragOver(false);
      if (origin.current?.isConnected && document.activeElement === document.body) origin.current.focus({preventScroll: true});
      origin.current = null;
    }
    return () => {visible.current = false; request.current?.abort();};
  }, [open]);

  // Access changes invalidate both the snapshot and outstanding action receipts.
  const inaccessible = useCallback((error: unknown) => {
    if (!(error instanceof WorkspaceFilesHttpError)) return false;
    const failure = failureFromStatus(error.status);
    if (failure !== 'access' && failure !== 'disabled' && failure !== 'missing') return false;
    generation.current++;
    request.current?.abort();
    setFileTree(null);
    setCurrentPath('');
    setNotice(null);
    setUploadQueue([]);
    setDeleting(new Set());
    setUploading(false);
    setLoading(false);
    setDirectoryError(t(`chat.workspaceFile.${failure}`));
    return true;
  }, [t]);

  const loadDirectoryData = useCallback(async () => {
    if (!sessionId || !visible.current) return;
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setLoading(true);
    setDirectoryError('');
    try {
      const tree = await readWorkspaceFileTree(sessionId, {signal: controller.signal});
      if (!controller.signal.aborted) setFileTree(tree);
    } catch (error) {
      if (!controller.signal.aborted && !inaccessible(error)) {
        setDirectoryError(error instanceof Error ? error.message : t('chat.workspaceFile.readFailed'));
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, [inaccessible, sessionId, t]);

  useEffect(() => {
    if (!open || !sessionId) return;
    void loadDirectoryData();
    const timer = window.setInterval(() => void loadDirectoryData(), 60000);
    return () => window.clearInterval(timer);
  }, [loadDirectoryData, open, sessionId]);

  const uploadFiles = async (files: FileList | null) => {
    if (!files?.length || !sessionId || uploading || !fileTree) return;
    const owner = generation.current;
    const selection = Array.from(files);
    const batch = selection.map(file => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      relativePath: normalizePath(file.webkitRelativePath || file.name),
      size: file.size, status: 'queued' as const,
    }));
    const ids = new Set(batch.map(item => item.id));
    const mark = (status: UploadQueueItem['status'], error?: string) => setUploadQueue(current =>
      current.map(item => ids.has(item.id) ? {...item, status, error} : item));
    setUploadQueue(current => [...current, ...batch]);
    setUploading(true);
    setNotice(null);
    try {
      const formData = new FormData();
      formData.set('sessionId', sessionId);
      if (currentPath) formData.set('path', currentPath);
      selection.forEach((file, index) => {
        formData.append('file', file);
        formData.append('relativePath', batch[index].relativePath);
      });
      mark('uploading');
      const response = await fetch(`${API_BASE}/api/workspace/files`, {method: 'POST', headers: browserRequestHeaders(), body: formData});
      await requireSuccess(response, t('chat.workspaceFile.uploadFailed'));
      if (owner !== generation.current) return;
      mark('uploadedItem');
      setNotice({message: t('chat.workspaceFile.uploaded', {count: batch.length})});
      await loadDirectoryData();
    } catch (error) {
      if (owner !== generation.current || inaccessible(error)) return;
      const message = error instanceof Error ? error.message : t('chat.workspaceFile.uploadFailed');
      mark('uploadFailed', message);
      setNotice({message, failed: true});
    } finally {
      if (owner === generation.current) setUploading(false);
    }
  };

  const handleDelete = async (filePath: string) => {
    if (deleting.has(filePath)) return;
    const owner = generation.current;
    setDeleting(previous => new Set(previous).add(filePath));
    setNotice(null);
    try {
      await deleteWorkspaceFile(sessionId, filePath);
      if (owner !== generation.current) return;
      // A list started before this receipt may still contain the deleted subtree.
      request.current?.abort();
      setFileTree(tree => tree && withoutDeletedPath(tree, filePath));
      setCurrentPath(path => path === filePath || path.startsWith(filePath + '/')
        ? filePath.split('/').slice(0, -1).join('/')
        : path);
      await loadDirectoryData();
    } catch (error) {
      if (owner !== generation.current || inaccessible(error)) return;
      setNotice({failed: true, message: error instanceof Error ? error.message : t('chat.workspaceFile.deleteFailed')});
    } finally {
      if (owner === generation.current) setDeleting(previous => {
        const next = new Set(previous);
        next.delete(filePath);
        return next;
      });
    }
  };

  const handleDownload = async (file: FileInfo) => {
    const owner = generation.current;
    setNotice(null);
    try {
      const response = await fetch(buildWorkspaceDownloadUrl(sessionId, file.path), {headers: browserRequestHeaders()});
      await requireSuccess(response, t('chat.workspaceFile.downloadFailed'));
      const blob = await response.blob();
      if (owner !== generation.current) return;
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = file.isDirectory ? `${file.name}.zip` : file.name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setNotice({message: t('chat.workspaceFile.downloadStarted')});
    } catch (error) {
      if (owner !== generation.current || inaccessible(error)) return;
      setNotice({failed: true, message: error instanceof Error ? error.message : t('chat.workspaceFile.downloadFailed')});
    }
  };

  const visibleFiles = useMemo(() => flattenVisible(fileTree ?? [], currentPath), [currentPath, fileTree]);
  const breadcrumbs = ['workspace', ...currentPath.split('/').filter(Boolean)];
  if (!open) return null;
  const label = title ?? t('chat.workspaceFile.sidebarTitle');
  return (
    <aside className="workspace-files" aria-label={label} role={mobile ? 'dialog' : undefined}
      aria-modal={mobile || undefined} data-overlay={mobile}
      onKeyDown={event => {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          onClose();
        } else if (mobile && event.key === 'Tab') {
          const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)');
          const first = buttons[0], last = buttons[buttons.length - 1];
          if (event.shiftKey && event.target === first) {event.preventDefault(); last?.focus();}
          if (!event.shiftKey && event.target === last) {event.preventDefault(); first?.focus();}
        }
      }}>
      <div className="workspace-files__header">
        <strong>{label}</strong>
        <div className="workspace-files__actions">
          <button type="button" aria-label={t('chat.workspaceFile.refresh')} disabled={loading || !sessionId} onClick={() => void loadDirectoryData()}>
            {loading ? <IconLoader aria-hidden="true"/> : '↻'}
          </button>
          <button type="button" aria-label={t('chat.workspaceFile.uploadFiles')} disabled={uploading || !fileTree} onClick={() => fileInputRef.current?.click()}><IconPlus aria-hidden="true"/></button>
          <button type="button" aria-label={t('chat.workspaceFile.uploadFolder')} disabled={uploading || !fileTree} onClick={() => folderInputRef.current?.click()}><IconFolder aria-hidden="true"/></button>
          <button ref={closeRef} type="button" aria-label={t('chat.workspaceFile.closeSidebar')} onClick={onClose}><IconX aria-hidden="true"/></button>
        </div>
      </div>
      <input ref={fileInputRef} type="file" multiple hidden onChange={event => {void uploadFiles(event.target.files); event.target.value = '';}}/>
      <input ref={node => {folderInputRef.current = node; node?.setAttribute('webkitdirectory', '');}}
        type="file" multiple hidden onChange={event => {void uploadFiles(event.target.files); event.target.value = '';}}/>
      <div className="workspace-files__scroll" data-over={dragOver}
        onDragOver={event => {event.preventDefault(); setDragOver(true);}}
        onDragLeave={event => {event.preventDefault(); setDragOver(false);}}
        onDrop={event => {event.preventDefault(); setDragOver(false); void uploadFiles(event.dataTransfer.files);}}>
        <div className="workspace-files__path">
          {breadcrumbs.map((part, index) => (
            <span key={index}>
              {index > 0 && ' / '}
              <button type="button" aria-current={index === breadcrumbs.length - 1 ? 'location' : undefined}
                onClick={() => setCurrentPath(breadcrumbs.slice(1, index + 1).join('/'))}>{part}</button>
            </span>
          ))}
        </div>
        {!sessionId ? <p role="status">{t('chat.workspaceFile.missing')}</p> : null}
        {loading && !fileTree ? <p role="status">{t('chat.workspaceFile.loading')}</p> : null}
        {directoryError ? <div role="alert">{directoryError} <button type="button" onClick={() => void loadDirectoryData()}>{t('chat.workspaceFile.retry')}</button></div> : null}
        {fileTree && !directoryError && !loading && !visibleFiles.length ? <p>{t('chat.workspaceFile.empty')}</p> : null}
        {visibleFiles.map(node => (
          <div className="workspace-files__row" key={node.path}>
            {node.isDirectory ? (
              <button className="workspace-files__entry" type="button" disabled={deleting.has(node.path)} aria-label={t('chat.workspaceFile.openFolder', {name: node.name})} onClick={() => setCurrentPath(node.path)}>
                <IconChevronRight aria-hidden="true"/><IconFolder aria-hidden="true"/><span>{node.name}</span>
              </button>
            ) : (
              <div className="workspace-files__entry"><IconFile aria-hidden="true"/><span>{node.name}<small>{formatFileSize(node.size)}</small></span></div>
            )}
            <button type="button" disabled={deleting.has(node.path)} onClick={() => void handleDownload(node)} aria-label={t(node.isDirectory ? 'chat.workspaceFile.downloadZip' : 'chat.workspaceFile.downloadNamed', {name: node.name})}>
              <IconDownload aria-hidden="true"/>
            </button>
            <button type="button" className="workspace-files__danger" disabled={deleting.has(node.path)} aria-label={t('chat.workspaceFile.deleteNamed', {name: node.name})} onClick={() => void handleDelete(node.path)}>
              <IconTrash aria-hidden="true"/>
            </button>
          </div>
        ))}
        {fileTree ? <p>{t('chat.workspaceFile.dropHint')}</p> : null}
        {notice ? <p role={notice.failed ? 'alert' : 'status'}>{notice.message}</p> : null}
        {uploadQueue.map(item => (
          <div key={item.id} className="workspace-files__item">
            {item.relativePath}
            <small className={item.error ? 'workspace-files__danger' : undefined}>
              {t(`chat.workspaceFile.${item.status}`)} · {formatFileSize(item.size)}{item.error ? ` · ${item.error}` : ''}
            </small>
          </div>
        ))}
      </div>
    </aside>
  );
}
