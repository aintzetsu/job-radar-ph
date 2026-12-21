import { worldLandPath } from './world-radar-geography.js';
import { mapHeight, mapWidth } from './world-radar-camera.js';

const svgNS = 'http://www.w3.org/2000/svg';
let chartSequence = 0;

export function svgElement(tag, attrs = {}) {
  const node = document.createElementNS(svgNS, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  return node;
}

export function makeMapArtwork(map) {
  const id = `world-chart-${++chartSequence}`;
  const geometry = id + '-land';
  const defs = svgElement('defs');
  defs.append(svgElement('path', { id: geometry, d: worldLandPath, 'fill-rule': 'evenodd' }));
  const terrain = svgElement('linearGradient', { id: id + '-terrain', x1: '0%', y1: '0%', x2: '92%', y2: '100%' });
  for (const [offset, color] of [['0%', '#1d4054'], ['40%', '#14364d'], ['100%', '#0c263d']]) {
    terrain.append(svgElement('stop', { offset, 'stop-color': color }));
  }
  const contours = svgElement('pattern', { id: id + '-contours', width: 26, height: 16, patternUnits: 'userSpaceOnUse' });
  contours.append(svgElement('path', {
    d: 'M-4 2 Q4 7 13 2 T30 2 M-4 7 Q4 12 13 7 T30 7 M-4 12 Q4 17 13 12 T30 12',
    fill: 'none', stroke: '#a7daec', 'stroke-opacity': '.14', 'stroke-width': '.48',
  }));
  const relief = svgElement('clipPath', { id: id + '-relief' });
  relief.append(svgElement('use', { href: `#${geometry}` }));
  const spot = svgElement('radialGradient', { id: id + '-spot', gradientUnits: 'userSpaceOnUse', cx: 0, cy: 0, r: 1 });
  for (const [offset, color] of [['0%', 'white'], ['51%', 'white'], ['100%', 'black']]) {
    spot.append(svgElement('stop', { offset, 'stop-color': color }));
  }
  const mask = svgElement('mask', { id: id + '-focus', maskUnits: 'userSpaceOnUse', x: 0, y: 0, width: mapWidth, height: mapHeight });
  mask.append(svgElement('rect', { width: mapWidth, height: mapHeight, fill: `url(#${id}-spot)` }));
  defs.append(terrain, contours, relief, spot, mask);
  const land = svgElement('use', { href: `#${geometry}`, class: 'world-radar-land', fill: `url(#${id}-terrain)` });
  const reliefLayer = svgElement('g', { 'clip-path': `url(#${id}-relief)`, class: 'world-radar-relief' });
  const ridgeGlow = svgElement('g', { class: 'world-radar-relief-ridges' });
  // Broad relief accents stay at world scale. The map uses city reference points.
  for (const [cx, cy, rx, ry, angle] of [[137, 99, 18, 66, -12], [211, 216, 13, 81, -8], [543, 108, 43, 18, -11], [379, 80, 25, 10, -17], [425, 170, 12, 29, -10]]) {
    ridgeGlow.append(svgElement('ellipse', { cx, cy, rx, ry, transform: `rotate(${angle} ${cx} ${cy})` }));
  }
  reliefLayer.append(ridgeGlow, svgElement('rect', { width: mapWidth, height: mapHeight, fill: `url(#${id}-contours)` }));
  const focusedLand = svgElement('use', { href: `#${geometry}`, class: 'world-radar-focused-land', mask: `url(#${id}-focus)` });
  map.append(defs, land, reliefLayer, focusedLand);

  const mini = svgElement('svg', { viewBox: `0 0 ${mapWidth} ${mapHeight}`, class: 'world-radar-minimap', 'aria-hidden': 'true' });
  mini.append(svgElement('use', { href: `#${geometry}` }));
  const currentArea = svgElement('rect');
  mini.append(currentArea);

  return {
    mini,
    focus(point, radius) {
      map.dataset.focused = String(Boolean(point));
      if (!point) return;
      spot.setAttribute('cx', point.x);
      spot.setAttribute('cy', point.y);
      spot.setAttribute('r', radius);
    },
    setFrame({ x, y, scale }) {
      mini.style.visibility = scale > 1 ? 'visible' : 'hidden';
      currentArea.setAttribute('x', -x / scale);
      currentArea.setAttribute('y', -y / scale);
      currentArea.setAttribute('width', mapWidth / scale);
      currentArea.setAttribute('height', mapHeight / scale);
    },
  };
}

export function layoutMapLabels(items, width, height, zoomed) {
  const occupied = [];
  const named = new Set();
  const limit = zoomed ? 8 : 5;
  const ordered = [...items].sort((a, b) => Number(b.priority) - Number(a.priority));
  for (const { label, position, name } of ordered) {
    delete label.dataset.placement;
    if (!position || !name || occupied.length >= limit || (!zoomed && named.has(name))) continue;
    const w = Math.min(126, name.length * 6.1 + 8);
    const h = 18;
    const { x, y } = position;
    const candidates = [
      ['right', x + 14, y - h / 2], ['left', x - w - 14, y - h / 2],
      ['above', x - w / 2, y - h - 13], ['below', x - w / 2, y + 14],
    ];
    for (const [direction, l, t] of candidates) {
      if (l < 4 || t < 4 || l + w > width - 4 || t + h > height - 4) continue;
      if (occupied.some(rect => l < rect.l + rect.w + 4 && l + w + 4 > rect.l && t < rect.t + h + 3 && t + h + 3 > rect.t)) continue;
      if (items.some(other => other.position && other.label !== label
        && other.position.x > l - 10 && other.position.x < l + w + 10 && other.position.y > t - 10 && other.position.y < t + h + 10)) continue;
      occupied.push({ l, t, w });
      named.add(name);
      if (label.textContent !== name) label.textContent = name;
      label.dataset.placement = direction;
      break;
    }
  }
}

export function startMapSweep(chart, scan, pins) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let animation;
  let request = 0;
  const duration = 7200;
  const sweepWidth = .28;

  function tick() {
    const time = Number(animation.currentTime ?? 0);
    const pass = Math.floor(time / duration);
    const head = (time % duration) / duration * (1 + sweepWidth);
    for (const marker of pins) {
      if (marker.screenX === null || marker.screenX > head || head - marker.screenX > .08 || marker.sweepPass === pass) continue;
      marker.sweepPass = pass;
      marker.highlight.animate([{ opacity: .88 }, { opacity: 0 }], { duration: 620, easing: 'ease-out' });
    }
    request = requestAnimationFrame(tick);
  }

  function reconcile() {
    const enabled = visible && !motion.matches && document.documentElement.dataset.fx !== 'calm';
    scan.hidden = !enabled;
    if (!enabled) {
      animation?.cancel();
      animation = undefined;
      cancelAnimationFrame(request);
      for (const marker of pins) {
        marker.sweepPass = undefined;
        for (const effect of marker.highlight.getAnimations()) effect.cancel();
      }
    } else if (!animation) {
      animation = scan.animate([{ transform: 'translateX(-100%)' }, { transform: `translateX(${100 / sweepWidth}%)` }], { duration, iterations: Infinity });
      request = requestAnimationFrame(tick);
    }
  }

  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    reconcile();
  });
  const fx = new MutationObserver(reconcile);
  scan.hidden = true;
  observer.observe(chart);
  fx.observe(document.documentElement, { attributes: true, attributeFilter: ['data-fx'] });
  motion.addEventListener('change', reconcile);
  return () => {
    observer.disconnect();
    fx.disconnect();
    motion.removeEventListener('change', reconcile);
    visible = false;
    reconcile();
  };
}
