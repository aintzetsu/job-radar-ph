export const mapWidth = 720;
export const mapHeight = 300;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const overview = { scale: 1, x: 0, y: 0 };
const mapCenter = { x: mapWidth / 2, y: mapHeight / 2 };

export function constrainFrame(scale, x, y) {
  return { scale, x: clamp(x, mapWidth * (1 - scale), 0), y: clamp(y, mapHeight * (1 - scale), 0) };
}

export function frameForPoints(points, maxScale = 3.2, padding = { x: 96, y: 44 }) {
  const xs = points.map(point => point.x);
  const ys = points.map(point => point.y);
  const [left, right] = [Math.min(...xs), Math.max(...xs)];
  const [top, bottom] = [Math.min(...ys), Math.max(...ys)];
  const scale = clamp(Math.min(mapWidth / (right - left + padding.x), mapHeight / (bottom - top + padding.y)), 1, maxScale);
  return constrainFrame(scale, mapCenter.x - (left + right) * scale / 2, mapCenter.y - (top + bottom) * scale / 2);
}

function zoomAround(frame, nextScale, from, to = from) {
  const scale = clamp(nextScale, 1, 14);
  const ratio = scale / frame.scale;
  return constrainFrame(scale, to.x - (from.x - frame.x) * ratio, to.y - (from.y - frame.y) * ratio);
}

export function bindMapCamera(chart, onFrame) {
  let frame = overview;
  let gesture;
  let suppressClick = false;
  const pointers = new Map();

  function setFrame(next = overview, immediate = false) {
    frame = next;
    chart.dataset.zoomed = String(frame.scale > 1);
    chart.classList.toggle('is-moving', immediate);
    onFrame(frame);
  }

  function chartPoint(point) {
    const bounds = chart.getBoundingClientRect();
    return { x: (point.clientX - bounds.left) * mapWidth / bounds.width, y: (point.clientY - bounds.top) * mapHeight / bounds.height };
  }

  function touchGeometry() {
    const [a, b] = pointers.values();
    if (!b) return { center: chartPoint(a), distance: 0 };
    const center = chartPoint({ clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2 });
    return { center, distance: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) };
  }

  chart.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    if (!pointers.size) suppressClick = false;
    if (event.pointerType !== 'touch' && frame.scale === 1) return;
    pointers.set(event.pointerId, event);
    gesture = { ...touchGeometry(), frame };
    if (pointers.size > 1) {
      suppressClick = true;
      for (const id of pointers.keys()) chart.setPointerCapture(id);
    }
  });
  chart.addEventListener('pointermove', event => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, event);
    const { center, distance } = touchGeometry();
    if (pointers.size === 1 && frame.scale === 1) return;
    if (!suppressClick) {
      if (Math.hypot(center.x - gesture.center.x, center.y - gesture.center.y) < 6) return;
      suppressClick = true;
      chart.setPointerCapture(event.pointerId);
    }
    const scale = gesture.distance ? gesture.frame.scale * distance / gesture.distance : gesture.frame.scale;
    setFrame(zoomAround(gesture.frame, scale, gesture.center, center), true);
  });
  function endPointer(event) {
    if (!pointers.delete(event.pointerId)) return;
    if (pointers.size) gesture = { ...touchGeometry(), frame };
    else chart.classList.remove('is-moving');
  }
  chart.addEventListener('pointerup', endPointer);
  chart.addEventListener('pointercancel', endPointer);
  chart.addEventListener('pointerleave', event => {
    if (!chart.hasPointerCapture(event.pointerId)) endPointer(event);
  });
  chart.addEventListener('click', event => {
    if (!suppressClick || event.detail === 0) return;
    suppressClick = false;
    event.stopPropagation();
  }, true);
  chart.addEventListener('wheel', event => {
    if (!event.ctrlKey) return;
    event.preventDefault();
    setFrame(zoomAround(frame, frame.scale * Math.exp(-event.deltaY / 250), chartPoint(event)));
  }, { passive: false });
  return {
    set: setFrame,
    zoom(factor) { setFrame(zoomAround(frame, frame.scale * factor, mapCenter)); },
  };
}
