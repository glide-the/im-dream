// [Input] Current story asset detail, its displayed metadata and literal text fields.
// [Output] Markdown for a single asset and escaping for both assets and shots.
// [Pos] Read-only formatting at the Story Workspace clipboard boundary.
// [Sync] 2027-01-03: Preserve displayed metadata, Markdown prose, source blocks and summary fallbacks.

import type { RootContent } from 'mdast';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { gfmFromMarkdown } from 'mdast-util-gfm';
import { gfm } from 'micromark-extension-gfm';
import type { StoryWorkspaceAssetDocumentViewModel } from './assetDocumentViewModel';
import type { StoryWorkspaceExecutionEntry } from './executionViewModel';

export function escapeMarkdownText(value: string, indent = '') {
  return value
    .replace(/[\\`*_[\]<>~&|]/g, '\\$&')
    .replace(/^([ \t]*)([#=+-])/gm, '$1\\$2')
    .replace(/^([ \t]*\d+)([.)])(?=\s)/gm, '$1\\$2')
    .replace(/\r\n?|\n/g, `  \n${indent}`);
}

function sourceBlock(source: string) {
  // A literal fence in the source must stay inside the copied code block.
  const longest = source.match(/`+/g)?.reduce((max, run) => Math.max(max, run.length), 0) ?? 0;
  const fence = '`'.repeat(Math.max(3, longest + 1));
  return `${fence}\n${source}\n${fence}`;
}

export function assetSummary(entry: StoryWorkspaceExecutionEntry) {
  return entry.summary || 'Agent 尚未写入摘要。';
}

function assetBody(source: string, title: string) {
  const body = source.replace(/^# +([^\n]+)(?:\n+|$)/, (heading, text: string) =>
    text.trim() === title ? '' : heading);
  if (!body.includes('<') && !body.includes('[')) return body;

  // Mirror skipHtml and the reader's image labels without rewriting prose, tables or code.
  const tree = fromMarkdown(body, { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] });
  const references = new Set<string>();
  const replacements: RootContent[] = [];
  function visit(node: RootContent) {
    if (node.type === 'linkReference') references.add(node.identifier);
    if (node.type === 'html' || node.type === 'definition'
      || node.type === 'image' || node.type === 'imageReference') {
      replacements.push(node);
    } else if ('children' in node) node.children.forEach(visit);
  }
  tree.children.forEach(visit);

  let offset = 0;
  let result = '';
  for (const node of replacements) {
    if (node.type === 'definition' && references.has(node.identifier)) continue;
    const start = node.position?.start.offset;
    const end = node.position?.end.offset;
    if (start === undefined || end === undefined) continue;
    result += body.slice(offset, start);
    if (node.type === 'image' || node.type === 'imageReference') {
      result += escapeMarkdownText(`[图片：${node.alt ?? '未命名'}]`);
    }
    offset = end;
  }
  return result + body.slice(offset);
}

export function assetMarkdown(
  entry: StoryWorkspaceExecutionEntry,
  document: StoryWorkspaceAssetDocumentViewModel | null,
) {
  const parts = [
    `# ${escapeMarkdownText(entry.title)}`,
    `${entry.stageLabel} · r${entry.revision}`,
  ];
  if (entry.relations.length) {
    parts.push(`关联：${escapeMarkdownText(entry.relations.join('、'))}`);
  }
  if (!entry.content) {
    parts.push('## 主要信息', escapeMarkdownText(assetSummary(entry)));
  } else if (!document) {
    parts.push('## 完整资产资料', sourceBlock(entry.content));
  } else {
    parts.push('## 完整资产资料');
    if (document.metadata.length) {
      parts.push(document.metadata.map(({ label, value }) =>
        `- ${escapeMarkdownText(label, '  ')}：${escapeMarkdownText(value, '  ')}`).join('\n'));
    }
    if (document.metadataFallback !== null) parts.push(sourceBlock(document.metadataFallback));
    const body = assetBody(document.body, entry.title);
    if (body) parts.push(body);
  }
  return parts.join('\n\n');
}
