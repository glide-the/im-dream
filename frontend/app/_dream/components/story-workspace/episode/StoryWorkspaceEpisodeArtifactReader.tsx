/* eslint-disable react-refresh/only-export-components -- The reader exports a pure keyboard seam for deterministic accessibility tests. */
// [Input] Actor-scoped Episode documents, manifest facts, storyboard projection and controlled selection.
// [Output] Safe Markdown reading tabs, storyboard properties and per-shot Markdown copies.
// [Pos] Story Workspace storyboard focus layer; canonical files remain read-only truth owners.
// [Sync] 2027-01-02: Copy the adjacent shot's displayed fields without changing the reader selection.

import type { KeyboardEvent } from 'react';
import ReactMarkdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';

import type {
  StoryWorkspaceEpisodeArtifactDocument,
  StoryWorkspaceEpisodeArtifactManifestEntry,
  StoryWorkspaceEpisodeStoryboardShot,
} from '../../../hooks/story-workspace/contracts';
import { useCopy } from '../../../hooks/useCopy';
import CopyFeedback from '../../chat/CopyFeedback';
import { IconCheck, IconCopy } from '../../chat/Icons';

export type StoryWorkspaceEpisodeReadableArtifact =
  | 'episode-outline.md'
  | 'script.md'
  | 'storyboard.yaml'
  | 'review-report.md';

export interface StoryWorkspaceEpisodeArtifactReaderProps {
  readonly episodeCode: string;
  readonly activeArtifact: StoryWorkspaceEpisodeReadableArtifact;
  readonly artifacts: readonly StoryWorkspaceEpisodeArtifactManifestEntry[];
  readonly documents: readonly StoryWorkspaceEpisodeArtifactDocument[];
  readonly shots: readonly StoryWorkspaceEpisodeStoryboardShot[];
  readonly selectedShotId: string | null;
  readonly onArtifactSelection: (artifact: StoryWorkspaceEpisodeReadableArtifact) => void;
  readonly onShotSelection: (shotId: string) => void;
}

export function storyWorkspaceEpisodeArtifactTabId(
  artifact: StoryWorkspaceEpisodeReadableArtifact,
): string {
  return `story-workspace-episode-artifact-tab-${artifact.replaceAll('.', '-')}`;
}

const ARTIFACT_TABS: readonly {
  readonly key: StoryWorkspaceEpisodeReadableArtifact;
  readonly label: string;
}[] = [
  { key: 'episode-outline.md', label: '分集大纲' },
  { key: 'script.md', label: '剧本' },
  { key: 'storyboard.yaml', label: '分镜' },
  { key: 'review-report.md', label: '审阅' },
];

const AVAILABILITY_LABELS = {
  available: '已生成',
  not_generated: '尚未生成',
  invalid: '来源无效',
  unavailable: '当前不可用',
} as const;

export function storyWorkspaceEpisodeArtifactTabTarget(
  activeArtifact: StoryWorkspaceEpisodeReadableArtifact,
  key: string,
): StoryWorkspaceEpisodeReadableArtifact | null {
  const index = ARTIFACT_TABS.findIndex((tab) => tab.key === activeArtifact);
  if (index < 0) return null;
  if (key === 'Home') return ARTIFACT_TABS[0].key;
  if (key === 'End') return ARTIFACT_TABS[ARTIFACT_TABS.length - 1].key;
  if (key !== 'ArrowLeft' && key !== 'ArrowRight') return null;
  const offset = key === 'ArrowRight' ? 1 : -1;
  return ARTIFACT_TABS[(index + offset + ARTIFACT_TABS.length) % ARTIFACT_TABS.length].key;
}

const MARKDOWN_COMPONENTS: Components = {
  a({ children, href }) {
    if (href === undefined) return <span>{children}</span>;
    return <a href={href} rel="noreferrer" target="_blank">{children}</a>;
  },
  img({ alt }) {
    return <span role="img" aria-label={alt ?? '文档图片'}>[图片：{alt ?? '未命名'}]</span>;
  },
};

function artifactFact(
  artifacts: readonly StoryWorkspaceEpisodeArtifactManifestEntry[],
  key: StoryWorkspaceEpisodeReadableArtifact,
): StoryWorkspaceEpisodeArtifactManifestEntry | null {
  return artifacts.find((artifact) => artifact.relativeKey === key) ?? null;
}

function availabilityText(
  artifacts: readonly StoryWorkspaceEpisodeArtifactManifestEntry[],
  key: StoryWorkspaceEpisodeReadableArtifact,
): string {
  const fact = artifactFact(artifacts, key);
  return fact === null ? '尚未生成' : AVAILABILITY_LABELS[fact.availability];
}

function MarkdownDocument({
  artifact,
  artifacts,
  documents,
}: {
  readonly artifact: Exclude<StoryWorkspaceEpisodeReadableArtifact, 'storyboard.yaml'>;
  readonly artifacts: readonly StoryWorkspaceEpisodeArtifactManifestEntry[];
  readonly documents: readonly StoryWorkspaceEpisodeArtifactDocument[];
}) {
  const document = documents.find((item) => item.relativeKey === artifact) ?? null;
  const fact = artifactFact(artifacts, artifact);
  if (document === null) {
    return (
      <section aria-label="文件内容" role="status">
        <p>{availabilityText(artifacts, artifact)}，当前没有可阅读正文。</p>
      </section>
    );
  }
  return (
    <article aria-label={`${ARTIFACT_TABS.find((item) => item.key === artifact)?.label}文件内容`}>
      {fact?.availability === 'available' ? null : (
        <p role="status">当前显示最近一次有效正文；最新来源状态为{availabilityText(artifacts, artifact)}。</p>
      )}
      <div className="story-workspace-episode-artifact-reader__markdown">
        <ReactMarkdown
          components={MARKDOWN_COMPONENTS}
          remarkPlugins={[remarkGfm]}
          skipHtml
        >
          {document.markdown}
        </ReactMarkdown>
      </div>
      <footer aria-label="文件来源信息">
        来源：{artifact} · Revision：{document.sourceRevision}
      </footer>
    </article>
  );
}

function pending(value: string | null): string {
  return value || '尚未生成';
}

function shotParameters({ shotType, camera, timing }: StoryWorkspaceEpisodeStoryboardShot) {
  return [
    ['景别', shotType],
    ['角度', camera.angle],
    ['高度', camera.height],
    ['运动', camera.movement],
    ['镜头', camera.lens],
    ['时长', timing.durationSec === null ? null : `${timing.durationSec} 秒`],
    ['入场转场', timing.transitionIn],
    ['出场转场', timing.transitionOut],
  ] as const;
}

// Inspector fields are plain text. Keep author punctuation and line breaks literal in Markdown.
function markdownText(value: string | null, indent = '') {
  return pending(value)
    .replace(/[\\`*_[\]<>~&|]/g, '\\$&')
    .replace(/^([ \t]*)([#=+-])/gm, '$1\\$2')
    .replace(/^([ \t]*\d+)([.)])(?=\s)/gm, '$1\\$2')
    .replace(/\r\n?|\n/g, `  \n${indent}`);
}

function shotMarkdown(shot: StoryWorkspaceEpisodeStoryboardShot) {
  const bulletText = (value: string | null) => markdownText(value, '  ');
  const characters = shot.characters.map(({ displayName, ref, action, emotion }) =>
    `- **${bulletText(displayName ?? ref)}** · ${bulletText(action)} · ${bulletText(emotion)}`);
  const dialogue = shot.dialogue.map(({ speaker, line, type }, index) => {
    const prefix = `${index + 1}. `;
    const indent = ' '.repeat(prefix.length);
    return `${prefix}**${markdownText(speaker, indent)}**：${markdownText(line, indent)} · ${type}`;
  });
  return [
    `# 详细分镜 · ${markdownText(shot.shotId)}`,
    '## 镜头意图',
    markdownText(shot.visual),
    '## 镜头参数',
    shotParameters(shot).map(([label, value]) => `- ${label}：${bulletText(value)}`).join('\n'),
    '## 角色',
    characters.join('\n') || '尚未生成',
    '## 对白',
    dialogue.join('\n') || '尚未生成',
    '## 来源与关联',
    [
      `- 来源：storyboard.yaml · Revision：${markdownText(shot.sourceRevision)}`,
      `- script_scene_ref → ${bulletText(shot.declaredScriptSceneRef)}`,
      `- narrative_beat_ref → ${bulletText(shot.declaredNarrativeBeatRef)}`,
    ].join('\n'),
  ].join('\n\n');
}

function ShotCopyButton({ shot }: { readonly shot: StoryWorkspaceEpisodeStoryboardShot }) {
  const { copy, copied, failed } = useCopy(undefined, undefined, shot.sourceRevision ?? undefined);
  const label = `复制分镜 ${shot.shotId} 为 Markdown`;
  return (
    <>
      <button
        aria-label={label}
        className="story-workspace-episode-artifact-reader__copy-shot"
        onClick={() => void copy(shotMarkdown(shot))}
        title={label}
        type="button"
      >
        {copied ? <IconCheck /> : <IconCopy />}
      </button>
      {copied || failed ? <CopyFeedback copied={copied} failed={failed} /> : null}
    </>
  );
}

function StoryboardInspector({
  artifacts,
  shots,
  selectedShotId,
  onShotSelection,
}: {
  readonly artifacts: readonly StoryWorkspaceEpisodeArtifactManifestEntry[];
  readonly shots: readonly StoryWorkspaceEpisodeStoryboardShot[];
  readonly selectedShotId: string | null;
  readonly onShotSelection: (shotId: string) => void;
}) {
  const fact = artifactFact(artifacts, 'storyboard.yaml');
  if (fact?.availability !== 'available') {
    return <section role="status">{availabilityText(artifacts, 'storyboard.yaml')}，尚无分镜属性。</section>;
  }
  const selected = shots.find((shot) => shot.id === selectedShotId) ?? shots[0] ?? null;
  if (selected === null) return <section role="status">分镜文件已生成，但尚未投影出有效镜头。</section>;
  return (
    <div className="story-workspace-episode-artifact-reader__storyboard">
      <nav aria-label="分镜镜头导航">
        <ol>
          {shots.map((shot) => (
            <li key={shot.id}>
              <button
                aria-current={shot.id === selected.id ? 'true' : undefined}
                onClick={() => onShotSelection(shot.id)}
                type="button"
              >
                {shot.shotId}
              </button>
              <ShotCopyButton shot={shot} />
            </li>
          ))}
        </ol>
      </nav>
      <article aria-label="分镜 YAML 属性">
        <p>详细分镜</p>
        <h3>{selected.shotId}</h3>
        <section>
          <h4>镜头意图</h4>
          <p>{pending(selected.visual)}</p>
        </section>
        <section>
          <h4>镜头参数</h4>
          <dl>
            {shotParameters(selected).map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{pending(value)}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <h4>角色</h4>
          {selected.characters.length === 0 ? <p>尚未生成</p> : (
            <ul>
              {selected.characters.map((character) => (
                <li key={character.ref}>
                  <strong>{character.displayName ?? character.ref}</strong>
                  {' · '}{pending(character.action)}{' · '}{pending(character.emotion)}
                </li>
              ))}
            </ul>
          )}
        </section>
        <section>
          <h4>对白</h4>
          {selected.dialogue.length === 0 ? <p>尚未生成</p> : (
            <ol>
              {selected.dialogue.map((line) => (
                <li key={`${line.speaker}:${line.type}:${line.line}`}>
                  <strong>{line.speaker}</strong>：{line.line} · {line.type}
                </li>
              ))}
            </ol>
          )}
        </section>
        <footer aria-label="分镜来源与关联">
          <p>
            来源：storyboard.yaml · Revision：{selected.sourceRevision ?? '尚未生成'}
          </p>
          <p>
            script_scene_ref → {pending(selected.declaredScriptSceneRef)} ·{' '}
            narrative_beat_ref → {pending(selected.declaredNarrativeBeatRef)}
          </p>
        </footer>
      </article>
    </div>
  );
}

export function StoryWorkspaceEpisodeArtifactReader({
  episodeCode,
  activeArtifact,
  artifacts,
  documents,
  shots,
  selectedShotId,
  onArtifactSelection,
  onShotSelection,
}: StoryWorkspaceEpisodeArtifactReaderProps) {
  const handleTabKey = (
    event: KeyboardEvent<HTMLButtonElement>,
    artifact: StoryWorkspaceEpisodeReadableArtifact,
  ) => {
    const target = storyWorkspaceEpisodeArtifactTabTarget(artifact, event.key);
    if (target === null) return;
    event.preventDefault();
    onArtifactSelection(target);
    event.currentTarget.parentElement
      ?.querySelector<HTMLButtonElement>(`#${storyWorkspaceEpisodeArtifactTabId(target)}`)
      ?.focus();
  };
  return (
    <section
      aria-label={`${episodeCode} 文件阅读器`}
      className="story-workspace-episode-artifact-reader"
    >
      <header>
        <div>
          <p>{episodeCode} · Canonical artifacts</p>
          <h3>{episodeCode} 产物查阅</h3>
        </div>
        <nav aria-label={`${episodeCode} 文件导航`} role="tablist">
          {ARTIFACT_TABS.map((tab) => (
            <button
              aria-controls="story-workspace-episode-artifact-content"
              aria-selected={activeArtifact === tab.key}
              id={storyWorkspaceEpisodeArtifactTabId(tab.key)}
              key={tab.key}
              onClick={() => onArtifactSelection(tab.key)}
              onKeyDown={(event) => handleTabKey(event, tab.key)}
              role="tab"
              tabIndex={activeArtifact === tab.key ? 0 : -1}
              type="button"
            >
              <span>{tab.label}</span>
              <small>{availabilityText(artifacts, tab.key)}</small>
            </button>
          ))}
        </nav>
      </header>
      <div
        aria-labelledby={storyWorkspaceEpisodeArtifactTabId(activeArtifact)}
        id="story-workspace-episode-artifact-content"
        role="tabpanel"
      >
        {activeArtifact === 'storyboard.yaml' ? (
          <StoryboardInspector
            artifacts={artifacts}
            onShotSelection={onShotSelection}
            selectedShotId={selectedShotId}
            shots={shots}
          />
        ) : (
          <MarkdownDocument
            artifact={activeArtifact}
            artifacts={artifacts}
            documents={documents}
          />
        )}
      </div>
    </section>
  );
}
