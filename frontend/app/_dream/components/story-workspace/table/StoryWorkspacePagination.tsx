// [Input] Server pagination and the review list's current page callback.
// [Output] Item and page counts with previous and next controls.
// [Pos] Shared by the story, character and scene review lists.
// [Sync] 2026-12-20: Keep previous-page navigation when a removed last page has no displayable range.
export interface StoryWorkspacePaginationProps {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function StoryWorkspacePagination({
  page,
  perPage,
  total,
  totalPages,
  onPageChange,
}: StoryWorkspacePaginationProps) {
  const safeTotalPages = Math.max(totalPages, total > 0 ? 1 : 0);
  const missingPage = total > 0 && page > safeTotalPages;
  const firstItem = total === 0 ? 0 : (page - 1) * perPage + 1;
  const lastItem = Math.min(page * perPage, total);
  const pageLabel = missingPage ? `共 ${safeTotalPages} 页` : `${page} / ${safeTotalPages}`;

  return (
    <nav aria-label="Story Workspace 分页" className="story-workspace-pagination">
      <span className="story-workspace-pagination__summary">
        {total === 0 || missingPage ? `共 ${total} 条` : `显示 ${firstItem}–${lastItem}，共 ${total} 条`}
      </span>
      <button disabled={page <= 1} onClick={() => onPageChange(page - 1)} type="button">
        上一页
      </button>
      <span>{safeTotalPages === 0 ? '0 / 0' : pageLabel}</span>
      <button
        disabled={safeTotalPages === 0 || page >= safeTotalPages}
        onClick={() => onPageChange(page + 1)}
        type="button"
      >
        下一页
      </button>
    </nav>
  );
}
