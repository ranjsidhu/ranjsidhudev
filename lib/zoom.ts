/** Every scene is drawn on a sheet this size. */
const SHEET = { width: 1600, height: 1000 };

/** Where a scene sits inside the next one out. Its height follows its width. */
type Slot = { x: number; y: number; width: number };

/** Where a scene is on screen, in sheet units, and how enlarged it is. */
type Placement = { x: number; y: number; scale: number };

/** A stretch of the page, in scroll pixels, where the camera holds still. */
type Hold = { from: number; to: number };

/**
 * The view rectangle in the outer scene's units, part way through zooming out
 * from `slot` to the whole sheet. The width grows exponentially, so the zoom
 * feels like a constant speed, and one point stays fixed throughout.
 */
const viewDuring = (slot: Slot, t: number) => {
  const width = slot.width ** (1 - t) * SHEET.width ** t;
  const left = (SHEET.width - width) / (SHEET.width - slot.width);
  return { x: slot.x * left, y: slot.y * left, width };
};

/**
 * Places every scene for a camera position: 0 is the innermost scene filling
 * the view, 1 is the next one out, and so on. `slots[i]` holds scene i inside
 * scene i + 1. Scenes further out than the camera are null.
 */
const placeScenes = (camera: number, slots: Slot[]): (Placement | null)[] => {
  const last = slots.length;
  const at = Math.min(last, Math.max(0, camera));
  const outer = Math.ceil(at);
  const placements: (Placement | null)[] = Array(last + 1).fill(null);
  const view =
    outer === 0
      ? { x: 0, y: 0, width: SHEET.width }
      : viewDuring(slots[outer - 1], at - (outer - 1));
  let scale = SHEET.width / view.width;
  let x = -view.x * scale;
  let y = -view.y * scale;
  placements[outer] = { x, y, scale };
  for (let i = outer - 1; i >= 0; i--) {
    x += slots[i].x * scale;
    y += slots[i].y * scale;
    scale *= slots[i].width / SHEET.width;
    placements[i] = { x, y, scale };
  }
  return placements;
};

/** How many times wider the view is than where the camera started. */
const magnification = (camera: number, slots: Slot[]) =>
  1 / (placeScenes(camera, slots)[0]?.scale ?? 1);

/** Turns a scroll position into a camera position, resting during each hold. */
const cameraAt = (scroll: number, holds: Hold[]) => {
  for (let i = holds.length - 1; i >= 0; i--) {
    if (scroll < holds[i].from) continue;
    const next = holds[i + 1];
    if (!next || scroll <= holds[i].to) return i;
    const t = (scroll - holds[i].to) / (next.from - holds[i].to);
    return i + t * t * (3 - 2 * t);
  }
  return 0;
};

export type { Hold, Placement, Slot };
export { cameraAt, magnification, placeScenes, SHEET };
