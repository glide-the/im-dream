// [Input] Visible subject, source revision and a Markdown formatter for the current item.
// [Output] One copy action with local success and retry feedback.
// [Pos] Shared control for story assets and storyboard shots.
// [Sync] 2027-01-03: Share the shot copy action with character and scene details.

import { useCopy } from '../../hooks/useCopy';
import CopyFeedback from '../chat/CopyFeedback';
import { IconCheck, IconCopy } from '../chat/Icons';

export function StoryWorkspaceMarkdownCopyButton({
  subject,
  revision,
  getMarkdown,
}: {
  readonly subject: string;
  readonly revision: string | number | null;
  readonly getMarkdown: () => string;
}) {
  const { copy, copied, failed } = useCopy(undefined, undefined, revision ?? undefined);
  const label = `复制${subject} 为 Markdown`;
  return (
    <>
      <button
        aria-label={label}
        className="story-workspace-markdown-copy"
        onClick={() => void copy(getMarkdown())}
        title={label}
        type="button"
      >
        {copied ? <IconCheck /> : <IconCopy />}
      </button>
      {copied || failed ? <CopyFeedback copied={copied} failed={failed} /> : null}
    </>
  );
}
