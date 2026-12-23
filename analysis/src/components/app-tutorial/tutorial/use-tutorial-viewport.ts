export const useTutorialViewport = () => {
  return ({
    rootTargetId,
    target,
    viewportOffset = [0, 0, 0, 0],
  }: {
    rootTargetId?: string;
    target: HTMLElement;
    viewportOffset?: number[];
  }) => {
    if (!target) return false;

    const rect = target.getBoundingClientRect();
    const rootTarget = rootTargetId
      ? document.getElementById(rootTargetId)
      : null;

    if (rootTargetId && !rootTarget) return false;

    const rootRect = rootTarget?.getBoundingClientRect() ?? {
      bottom: window.innerHeight,
      left: 0,
      right: window.innerWidth,
      top: 0,
    };

    return (
      rect.top >= rootRect.top + viewportOffset[0] &&
      rect.left >= rootRect.left + viewportOffset[3] &&
      rect.bottom <= rootRect.bottom - viewportOffset[2] &&
      rect.right <= rootRect.right - viewportOffset[1]
    );
  };
};
