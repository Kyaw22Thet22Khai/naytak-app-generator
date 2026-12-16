/**
 * Alignment snapping shared by the image and website canvases.
 *
 * Given a dragged box, the other boxes on the artboard, and the artboard
 * bounds, find the nearest alignment target for each axis — the artboard's
 * edges and center, plus every other box's edges and centers — and, when it
 * is within `tol`, snap to it. Returns the adjusted position and the guide
 * lines to draw. Everything is in one coordinate space (model/canvas units).
 */
export function snapBox(box, others, bounds, tol) {
  let { x, y } = box;
  const { w, h } = box;
  const guides = [];

  const vTargets = [0, bounds.w / 2, bounds.w];
  const hTargets = [0, bounds.h / 2, bounds.h];
  for (const o of others) {
    vTargets.push(o.x, o.x + o.w / 2, o.x + o.w);
    hTargets.push(o.y, o.y + o.h / 2, o.y + o.h);
  }

  // For one axis, test the box's three lines (near edge, center, far edge)
  // against every target and keep the single closest within tolerance.
  const pick = (origin, size, targets) => {
    const lines = [origin, origin + size / 2, origin + size];
    let best = null;
    for (const line of lines) {
      for (const t of targets) {
        const d = t - line;
        if (Math.abs(d) <= tol && (!best || Math.abs(d) < Math.abs(best.d))) {
          best = { d, t };
        }
      }
    }
    return best;
  };

  const bv = pick(x, w, vTargets);
  if (bv) {
    x += bv.d;
    guides.push({ o: "v", p: bv.t });
  }
  const bh = pick(y, h, hTargets);
  if (bh) {
    y += bh.d;
    guides.push({ o: "h", p: bh.t });
  }

  return { x, y, guides };
}
