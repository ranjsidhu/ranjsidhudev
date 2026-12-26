type Page = Readonly<{
  /** Where the top of each section is, in order. */
  tops: number[];
  /** How tall the window is. */
  view: number;
  /** As far as the page scrolls. */
  end: number;
}>;

/** Close enough to count as being there. */
const NEAR = 2;
/** Too little left over to be worth scrolling by hand. */
const SLIVER = 0.25;

/**
 * Where one push of the wheel should land. It's null when there's more of a
 * tall section to read first, or nowhere left to go, and the page should just
 * scroll the way it always does.
 */
const nextStop = (y: number, way: 1 | -1, { tops, view, end }: Page) => {
  const stops = tops.map((top) => Math.min(top, end));
  const here = stops.findLastIndex((top) => top <= y + NEAR);
  if (here < 0) return null;
  const top = stops[here];
  const next = stops[here + 1];
  // The last place to stand where this section still fills the window.
  const foot = Math.max(top, (next ?? end + view) - view);

  if (way > 0) {
    if (y >= end - NEAR) return null;
    if (next === undefined) return end - y < view ? end : null;
    if (y >= foot - NEAR) return next;
    return foot - y < view * SLIVER ? foot : null;
  }
  if (y > foot + NEAR) return foot;
  if (y > top + NEAR) return y - top < view * SLIVER ? top : null;
  if (here === 0) return null;
  return Math.max(stops[here - 1], top - view);
};

export type { Page };
export { nextStop };
