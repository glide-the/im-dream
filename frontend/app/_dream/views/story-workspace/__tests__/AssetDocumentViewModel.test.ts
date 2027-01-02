// [Input] Representative Hook-published asset Markdown with nested YAML frontmatter.
// [Output] Regression proof that metadata and prose are separate presentation surfaces.
// [Pos] Story Workspace Execution asset-document view-model contract.
// [Sync] 2027-01-03: Verify copied Markdown follows visible asset details, including source fallbacks.

import { expect, test } from '@playwright/test';
import { storyWorkspaceBuildAssetDocumentViewModel } from '../assetDocumentViewModel';
import type { StoryWorkspaceExecutionEntry } from '../executionViewModel';
import { assetMarkdown } from '../workspaceMarkdown';

test('separates nested asset metadata from Markdown body without losing fields', () => {
  const document = storyWorkspaceBuildAssetDocumentViewModel(`---
char_id: ext-01
char_name: 老板娘
appears_in: ["ep-01"]
appearance:
  height: "158cm"
  build: "微胖"
  default_outfit: "围裙 + 棉衣"
---

# 老板娘

阿青的舅妈。`);

  expect(document.body).toBe('# 老板娘\n\n阿青的舅妈。');
  expect(document.metadataFallback).toBeNull();
  expect(document.metadata).toEqual([
    { key: 'char_id', label: 'char_id', value: 'ext-01' },
    { key: 'char_name', label: 'char_name', value: '老板娘' },
    { key: 'appears_in', label: 'appears_in', value: 'ep-01' },
    { key: 'appearance.height', label: 'appearance / height', value: '158cm' },
    { key: 'appearance.build', label: 'appearance / build', value: '微胖' },
    {
      key: 'appearance.default_outfit',
      label: 'appearance / default_outfit',
      value: '围裙 + 棉衣',
    },
  ]);
});

test('keeps ordinary Markdown and an unclosed separator untouched', () => {
  const markdown = '---\n这是一条普通分隔线，没有闭合 frontmatter。';
  expect(storyWorkspaceBuildAssetDocumentViewModel(markdown)).toEqual({
    body: markdown,
    metadata: [],
    metadataFallback: null,
  });
});

test('falls back to compact source metadata when YAML cannot be parsed', () => {
  const document = storyWorkspaceBuildAssetDocumentViewModel('---\nbroken: [\n---\n# 正文');
  expect(document.body).toBe('# 正文');
  expect(document.metadata).toEqual([]);
  expect(document.metadataFallback).toBe('broken: [');
});

const scene: StoryWorkspaceExecutionEntry = {
  key: 'scenes:station', stage: 'scenes', stageLabel: '场景', module: 'Assets',
  entityId: 'station', title: '候车室', summary: null, content: null,
  relations: [], sourceFile: 'assets/scenes/station.md', revision: 2,
};

test('copies visible Markdown with image labels, explicit links and literal code', () => {
  const content = [
    '# 候车室', '', '站台的**钟表**。', '<!-- hidden -->', '',
    '![挂钟][clock] 和 [人物][person]', '',
    '[clock]: hidden.png', '[person]: https://example.test/people', '',
    '```html', '<!-- literal -->', '```',
  ].join('\n');
  const copy = assetMarkdown({ ...scene, content }, storyWorkspaceBuildAssetDocumentViewModel(content));
  expect(copy.match(/# 候车室/g)).toHaveLength(1);
  expect(copy).toContain('站台的**钟表**。');
  expect(copy).toContain('\\[图片：挂钟\\] 和 [人物][person]');
  expect(copy).toContain('[person]: https://example.test/people');
  expect(copy).toContain('```html\n<!-- literal -->\n```');
  expect(copy).not.toContain('hidden');
  expect(copy).not.toContain(scene.sourceFile);
});

test('keeps invalid frontmatter and non-Markdown sources inside intact code blocks', () => {
  const content = '---\nbroken: [\n---\n## 灯光';
  const copy = assetMarkdown({ ...scene, content }, storyWorkspaceBuildAssetDocumentViewModel(content));
  expect(copy).toContain('```\nbroken: [\n```\n\n## 灯光');
  const raw = 'name: 候车室\nnote: |\n  ```';
  expect(assetMarkdown({ ...scene, sourceFile: 'station.yaml', content: raw }, null))
    .toContain(['````', raw, '````'].join('\n'));
});

test('escapes plain summaries and uses the displayed message when an asset has no content', () => {
  expect(assetMarkdown(scene, null)).toBe('# 候车室\n\n场景 · r2\n\n## 主要信息\n\nAgent 尚未写入摘要。');
  expect(assetMarkdown({ ...scene, summary: '大雨\n# 末班车 *晚点*' }, null))
    .toContain('大雨  \n\\# 末班车 \\*晚点\\*');
});
