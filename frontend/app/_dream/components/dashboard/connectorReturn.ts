// [Input] Current Settings scroll ancestors and the target in the next render.
// [Output] One in-memory scroll and keyboard focus restoration for a connector transition.
// [Pos] Web Resources directory and Notion child views, scoped to the mounted Settings page.
// [Sync] 2026-12-18: preserve both the narrow workspace scroll and the Settings content position.

export interface ConnectorReturn {
  serverName: string | null;
  restore: (target: HTMLElement) => void;
}

export function rememberConnectorPosition(source: HTMLElement | null) {
  const surfaces = [
    source?.closest<HTMLElement>('.story-workspace-settings__content'),
    source?.closest<HTMLElement>('.story-workspace-layout__main'),
    document.scrollingElement,
  ];
  const positions = surfaces.flatMap(node => node ? [{ node, top: node.scrollTop }] : []);
  return (target: HTMLElement) => {
    for (const { node, top } of positions) {
      if (node.isConnected) node.scrollTop = top;
    }
    target.focus({ preventScroll: true });
    // If content changed while away, reveal only the part needed to reach the trigger.
    const rect = target.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > window.innerHeight || positions.some(({ node }) => {
      if (node === document.scrollingElement || node.scrollHeight <= node.clientHeight) return false;
      const box = node.getBoundingClientRect();
      return rect.top < box.top || rect.bottom > box.bottom;
    })) target.scrollIntoView({ block: 'nearest' });
  };
}
