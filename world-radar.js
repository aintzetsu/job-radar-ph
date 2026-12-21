import { isRemoteJob } from './jobs.js';
import { worldCities, worldCountries } from './world-radar-geography.js';
import { bindMapCamera, frameForPoints, mapHeight, mapWidth } from './world-radar-camera.js';
import { layoutMapLabels, makeMapArtwork, startMapSweep, svgElement } from './world-radar-visuals.js';
import { bindMapFullscreen } from './world-radar-fullscreen.js';

const regions = [
  ['apac', 'APAC', /\b(?:apac|asia[\s-]+pacific)\b/i, [65, -49, 180, 55]],
  ['southeast-asia', 'Southeast Asia', /\b(?:south[\s-]*east asia|asean)\b/i, [91, -13, 143, 29]],
  ['asia', 'Asia', /^asia$/i, [50, -12, 180, 73]],
  ['europe', 'Europe', /^europe(?:an union)?$|^eu$/i, [-26, 35, 58, 72]],
  ['emea', 'EMEA', /\bemea\b/i, [-27, -37, 64, 73]],
  ['latam', 'Latin America', /\b(?:latam|latin america)\b/i, [-118, -57, -33, 34]],
  ['north-america', 'North America', /\bnorth america\b/i, [-170, 13, -48, 76]],
  ['south-america', 'South America', /\bsouth america\b/i, [-83, -57, -33, 14]],
  ['africa', 'Africa', /^africa$/i, [-26, -37, 53, 38]],
  ['oceania', 'Oceania', /^(?:oceania|australasia)$/i, [110, -51, 180, 3]],
];
const worldwide = /\b(?:worldwide|globally|global|anywhere in the world|anywhere worldwide)\b/i;
const normalize = value => String(value || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, ' ').trim();
const countryCodes = new Map();
const countryNames = new Map();
const countryById = new Map();
const citiesByName = new Map();

for (const [id, code, name, lon, lat, ...aliases] of worldCountries) {
  const country = { id, name, lon, lat, kind: 'country' };
  if (code) countryCodes.set(code, country);
  countryById.set(id, country);
  for (const alias of [name, id, ...aliases]) countryNames.set(normalize(alias), country);
}
for (const [alias, id] of Object.entries({
  us: 'USA', usa: 'USA', 'u s': 'USA', 'u s a': 'USA', 'united states': 'USA',
  uk: 'GBR', 'u k': 'GBR', 'great britain': 'GBR', england: 'GBR',
  ph: 'PHL', uae: 'ARE', 'south korea': 'KOR',
  'viet nam': 'VNM', 'czech republic': 'CZE',
})) {
  if (countryById.has(id)) countryNames.set(alias, countryById.get(id));
}
for (const [name, countryId, lon, lat, ...aliases] of worldCities) {
  const city = { id: `${countryId}:${name}`, name, countryId, lon, lat, kind: 'city' };
  for (const alias of new Set([name, ...aliases].map(normalize))) {
    if (!citiesByName.has(alias)) citiesByName.set(alias, []);
    citiesByName.get(alias).push(city);
  }
}
// City and Metro Manila reference points from GeoNames (CC BY 4.0); see map credits.
for (const [name, lon, lat, kind, ...aliases] of [
  ['Metro Manila', 121.046, 14.578, 'metro', 'NCR', 'National Capital Region'],
  ['Makati', 121.033, 14.550, 'city'],
  ['Taguig', 121.079, 14.524, 'city'],
  ['Quezon City', 121.051, 14.649, 'city'],
  ['Pasig', 121.061, 14.587, 'city'],
  ['Mandaluyong', 121.041, 14.583, 'city'],
  ['Pasay', 121.001, 14.537, 'city'],
  ['Parañaque', 121.017, 14.482, 'city'],
  ['Muntinlupa', 121.048, 14.390, 'city', 'Alabang'],
  ['Caloocan', 120.968, 14.650, 'city'],
]) {
  const place = { id: `PHL:${name}`, name, countryId: 'PHL', lon, lat, kind };
  for (const alias of [name, `City of ${name}`, `${name} City`, ...aliases]) citiesByName.set(normalize(alias), [place]);
}
if (citiesByName.has('cebu')) citiesByName.set('cebu city', citiesByName.get('cebu'));

function namedCountry(value) {
  return countryNames.get(normalize(value).replace(/^the /, ''));
}

function findCity(value, country) {
  const cities = citiesByName.get(normalize(value)) ?? [];
  if (country) return cities.find(city => city.countryId === country.id);
  return cities.length === 1 ? cities[0] : undefined;
}

function locationParts(value) {
  return String(value || '').replace(/\(\s*(?:except|excluding)\b[^)]*\)/gi, '')
    .split(/\s*(?:[·|;\n]|\s(?:\/|or|and|&)\s)\s*/i)
    .map(part => part.trim().replace(/\b(?:except|excluding)\b.*$/i, '')
      .replace(/^(?:remote(?: work)?|wfh|work from home)\b[\s:–—,-]*/i, '')
      .replace(/^\(([^()]+)\)\s*$/, '$1')
      .replace(/\s*(?:[-–—:,]\s*|\(\s*)(?:remote(?: work)?|wfh|work from home|hybrid|on[ -]?site)\)?\s*$/i, '')
      .replace(/^(?:anywhere in|based in)\s+/i, '').replace(/\s+only\s*$/i, '').trim())
    .filter(part => part && !/^(?:location not listed|remote|wfh|hybrid|onsite|on-site|office)$/i.test(part));
}

function placeFromLocation(value, countryHint) {
  const parts = value.split(/\s*,\s*/);
  const last = parts.at(-1);
  const nameHint = namedCountry(last);
  const codeHint = parts.length > 1 && /^[A-Z]{2}$/.test(last) ? countryCodes.get(last) : undefined;
  const first = parts[0].replace(/\s+(?:city|office)$/i, '');
  const city = findCity(parts[0], nameHint || countryHint || codeHint)
    || findCity(first, nameHint || countryHint || codeHint);
  if (city) return city;
  if (!nameHint && (!codeHint || parts.length === 2)) {
    const cityWithoutCode = findCity(parts[0]);
    if (cityWithoutCode) return cityWithoutCode;
  }
  return nameHint || countryHint || codeHint || namedCountry(value);
}

function remotePlaces(value) {
  const parts = value.split(/\s*,\s*/);
  const scopes = parts.map(part => regions.find(([, , pattern]) => pattern.test(part)));
  const countries = parts.map(part => namedCountry(part.trim().replace(/\s+(?:time\s*zones?|only)$/i, '')));
  if (scopes.some(Boolean)) {
    const areas = scopes.filter(Boolean).map(([id, name, , bounds]) => ({ id, name, bounds, kind: 'region' }));
    return [...areas, ...countries.filter(Boolean)];
  }
  if (parts.length > 1 && countries.filter(Boolean).length > 1) return countries.filter(Boolean);
  const place = placeFromLocation(value);
  return place ? [place] : [];
}

const residenceVerb = String.raw`(?:be\s+(?:based|located|residing)|are\s+(?:based|located|residing)|live|reside)`;
const residencyRequirements = [
  new RegExp(String.raw`\b(?:must|need to|are required to)\s+(?:currently\s+)?${residenceVerb}\s+(?:in|within)\s+([^\r\n;]{2,150})`, 'i'),
  new RegExp(String.raw`\b(?:remote(?:ly)?|work(?:ing)?\s+from\s+home)\b[^.!?\r\n]{0,80}\b(?:if|provided that)\s+(?:you|applicants|candidates)\s+${residenceVerb}\s+(?:in|within)\s+([^\r\n;]{2,150})`, 'i'),
  /\b(?:open|available|limited|restricted)\s+(?:(?:only|exclusively)\s+)?to\s+(?:candidates|applicants|residents)\s+(?:(?:based|located|residing)\s+)?(?:in|within|of)\s+([^\r\n;]{2,150})/i,
  /\b(?:open|available|limited|restricted)\s+to\s+([^\r\n;]{2,65}?)\s+(?:residents|applicants|candidates)\s+only\b/i,
];

export function getWorldRadarRestriction(job) {
  const description = String(job.description || '');
  if (!isRemoteJob(job)) return null;
  let clause;
  for (const pattern of residencyRequirements) {
    clause = description.match(pattern)?.[1];
    if (clause) break;
  }
  if (!clause) return null;

  const places = new Map();
  const [requirement] = clause.split(/[!?]|\.\s+(?=[A-Z][a-z])/);
  const options = requirement.replace(/^(?:one of )?the following (?:countries|locations|regions)\s*:\s*/i, '').split(/,|\s+(?:and|or)\s+/i);
  for (const option of options) {
    if (/\btime\s*zones?\b/i.test(option)) continue;
    const words = normalize(option).replace(/^the /, '').split(' ');
    for (let count = Math.min(words.length, 7); count > 0; count--) {
      const label = words.slice(0, count).join(' ');
      const regionName = label === 'asia pacific' ? 'apac' : label;
      const area = regions.find(([id, name]) => normalize(id) === regionName || normalize(name) === regionName);
      const place = namedCountry(label) || findCity(label) || (area && { id: area[0], name: area[1], bounds: area[3], kind: 'region' });
      if (!place) continue;
      places.set(place.id, place);
      break;
    }
  }
  return [...places.values()];
}

export function getWorldRadarPlaces(job) {
  const title = /(?:\(remote\)|\[remote\]|[-–—]\s*remote\s*$)/i.test(job.title) ? 'Remote' : '';
  const remote = isRemoteJob({ ...job, title });
  const restriction = remote ? getWorldRadarRestriction(job) : null;
  if (restriction?.length) return restriction.map(place => ({ ...place, remote, restricted: true }));
  const parts = locationParts(job.location);
  const countryHint = countryCodes.get(String(job.country || '').toUpperCase()) || namedCountry(job.country);
  const points = new Map();
  for (const part of parts) {
    if (worldwide.test(part)) continue;
    const matches = remote ? remotePlaces(part) : [placeFromLocation(part, countryHint)];
    for (const place of matches.filter(Boolean)) points.set(place.id, { ...place, remote });
  }
  if (points.size) return [...points.values()];
  if (remote && parts.some(part => worldwide.test(part))) return [{ id: 'global', name: 'Global gates', kind: 'global', remote }];
  if (remote) return [{ id: 'eligibility', name: 'Check eligibility', kind: 'eligibility', remote }];
  if (countryHint) return [{ ...countryHint, remote }];
  return [{ id: 'unmapped', name: 'Office location unclear', kind: 'unmapped', remote }];
}

export function getWorldRadarEligibility(job, places = getWorldRadarPlaces(job)) {
  const location = String(job.location || '');
  const description = String(job.description || '');
  const excludesPhilippines = /\b(?:excluding|except(?: for)?|anywhere but) (?:the )?(?:philippines|ph)\b|\b(?:philippines|ph) (?:excluded|ineligible)\b/i;
  if (excludesPhilippines.test(location) || (places.some(place => place.remote) && excludesPhilippines.test(description))) return 'outside';
  if (places.some(place => place.remote && !place.restricted) && getWorldRadarRestriction(job)?.length === 0) return 'unclear';
  if (places.some(place => place.id === 'PHL' || place.countryId === 'PHL')) return 'listed';
  if (places.some(place => place.kind === 'eligibility' || place.kind === 'unmapped')) return 'unclear';
  if (places.some(place => place.kind === 'global' || ['apac', 'asia', 'southeast-asia'].includes(place.id))) {
    if (places.some(place => place.restricted)) return 'listed';
    // Broad labels can coexist with a narrower requirement in the posting.
    const hasSpecificRestriction = /\b(?:must|need to|are required to)\s+(?:currently\s+)?(?:be\s+(?:based|located|residing)|live|reside)\s+in\b/i;
    const locationConflict = /\bonly\b/i.test(location) && places.some(place => ['city', 'country', 'metro'].includes(place.kind));
    return locationConflict || hasSpecificRestriction.test(description) ? 'unclear' : 'listed';
  }
  return 'outside';
}

function project(lon, lat) {
  return { x: (lon + 180) * 2, y: (85 - lat) * 2 };
}

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function button(className, text) {
  const node = element('button', className, text);
  node.type = 'button';
  return node;
}

function makeGroups(entries) {
  const groups = new Map();
  const mapGroups = [];
  for (const entry of entries) {
    for (const place of entry.places ?? getWorldRadarPlaces(entry.job)) {
      const isPoint = ['city', 'metro', 'country'].includes(place.kind);
      const point = isPoint ? project(place.lon, place.lat) : null;
      const key = place.id;
      let group = groups.get(key);
      if (!group) {
        group = { ...place, key, point, members: new Map(), locations: new Set(), children: new Map() };
        if (point) {
          group = mapGroups.find(existing => Math.hypot(existing.point.x - point.x, existing.point.y - point.y) < 21) ?? group;
          if (group.key === key) mapGroups.push(group);
        }
        groups.set(key, group);
      }
      group.members.set(entry.job.id, { ...entry, place });
      group.locations.add(place.name);
      group.remote = group.remote && place.remote;
      if (point) {
        if (!group.children.has(key)) group.children.set(key, {
          ...place, key, point, members: new Map(), locations: new Set([place.name]),
        });
        const child = group.children.get(key);
        child.members.set(entry.job.id, { ...entry, place });
        child.remote = child.remote && place.remote;
      }
    }
  }
  return [...new Set(groups.values())];
}

function groupName(group) {
  const names = [...group.locations];
  if (names.length === 1 && group.kind === 'country') return group.remote ? `Remote · ${group.name}` : `${group.name} · City unspecified`;
  if (names.length === 1 && group.kind === 'region') return `Remote · ${group.name}`;
  return names.length > 2 ? `${names[0]} · +${names.length - 1} nearby` : names.join(' · ');
}

function groupCountry(group) {
  const places = group.children?.size ? [...group.children.values()] : [group];
  const countries = new Set(places.map(place => place.countryId ?? (place.kind === 'country' ? place.id : '')));
  return countries.size === 1 ? countryById.get(countries.values().next().value)?.name : '';
}

function getZoomFrame(group) {
  if (group.members.size < 2) return null;

  let points = [...(group.children?.values() ?? [])].map(place => place.point);
  if (group.bounds) {
    const [west, south, east, north] = group.bounds;
    points = [project(west, north), project(east, south)];
  }
  if (points.length > 1 && group.point) return frameForPoints(points, 9, { x: 38, y: 22 });
  return points.length ? frameForPoints(points) : null;
}

function placeLabel(place, job) {
  if (place.kind === 'global') return 'Remote · Worldwide';
  if (place.kind === 'eligibility') return 'Remote · Check eligibility';
  if (place.kind === 'unmapped') return place.name;
  const office = place.kind === 'country' ? `${place.name} · City unspecified` : `${place.name} · ${place.kind === 'metro' ? 'Metro area' : 'City area'}`;
  if (place.remote) return `Remote · ${place.name}${place.kind === 'city' ? ' · City area' : ''}`;
  const setup = String(job.workplace || '').trim();
  const setupLabel = /^(?:hybrid|on[ -]?site)$/i.test(setup) ? setup[0].toUpperCase() + setup.slice(1).toLowerCase() : setup;
  return setupLabel ? `${setupLabel} · ${office}` : office;
}

function spreadMarker(anchor, placed, width, height) {
  const fits = p => p.x >= 14 && p.x <= width - 14 && p.y >= 14 && p.y <= height - 14
    && placed.every(other => Math.hypot(p.x - other.x, p.y - other.y) >= 30);
  if (fits(anchor)) return anchor;
  for (const radius of [34, 60, 88, 116, 144]) {
    for (let i = 0; i < 12; i++) {
      const angle = i * Math.PI / 6;
      const p = { x: anchor.x + radius * Math.cos(angle), y: anchor.y + radius * Math.sin(angle) };
      if (fits(p)) return p;
    }
  }
  return anchor;
}

export function renderWorldRadar(entries, onOpen, { newIds = new Set(), pulseUntil = 0, describeJob, isSaved = () => false, onLocationFilter } = {}) {
  const groups = makeGroups(entries);
  const root = element('div', 'world-radar');
  const chart = element('div', 'world-radar-chart');
  chart.setAttribute('role', 'group');
  chart.setAttribute('aria-label', 'World Radar geographic markers');
  const mapLayer = element('div', 'world-radar-map-layer');
  const map = svgElement('svg', { viewBox: `0 0 ${mapWidth} ${mapHeight}`, 'aria-hidden': 'true' });
  const artwork = makeMapArtwork(map);
  const scan = element('div', 'world-radar-scan');
  scan.setAttribute('aria-hidden', 'true');
  const grid = element('div', 'world-radar-grid');
  grid.setAttribute('aria-hidden', 'true');
  const regionLabel = element('span', 'world-radar-region-label');
  regionLabel.hidden = true;
  const connectorLayer = svgElement('g', { class: 'world-radar-connectors' });
  map.append(connectorLayer);
  mapLayer.append(map);
  chart.append(grid, mapLayer, scan, regionLabel, artwork.mini);
  const chartFrame = element('div', 'world-radar-chart-frame');
  const navigation = element('nav', 'world-radar-navigation');
  navigation.setAttribute('aria-label', 'World Radar breadcrumb');
  const world = button('world-radar-crumb', 'World');
  const regionCrumb = button('world-radar-crumb', '');
  const placeCrumb = element('span', 'world-radar-crumb-current');
  const dividerRegion = element('span', 'world-radar-divider', '›');
  const dividerPlace = element('span', 'world-radar-divider', '›');
  for (const divider of [dividerRegion, dividerPlace]) divider.setAttribute('aria-hidden', 'true');
  navigation.append(world, dividerRegion, regionCrumb, dividerPlace, placeCrumb);
  const tools = element('div', 'world-radar-tools');
  const zoomIn = button('world-radar-reset', '+');
  const zoomOut = button('world-radar-reset', '−');
  zoomIn.setAttribute('aria-label', 'Zoom in on the map');
  zoomOut.setAttribute('aria-label', 'Zoom out on the map');
  const reset = button('world-radar-reset', 'Reset map');
  const fullscreen = button('world-radar-reset world-radar-expand', 'Fullscreen');
  fullscreen.setAttribute('aria-haspopup', 'dialog');
  tools.append(zoomOut, zoomIn, reset, fullscreen);
  const toolbar = element('div', 'world-radar-toolbar');
  toolbar.append(navigation, tools);
  const key = element('div', 'world-radar-key');
  const credits = element('a', 'world-radar-credits', 'GeoNames city data · CC BY 4.0');
  credits.href = 'https://www.geonames.org/';
  credits.target = '_blank';
  credits.rel = 'noopener noreferrer';
  key.append(element('span', '', '● Office'), element('span', '', '○ Remote area'),
    element('span', 'world-radar-cluster-key', 'Cluster'), credits);
  const drillLocations = element('div', 'world-radar-drill-locations');
  drillLocations.setAttribute('role', 'group');
  drillLocations.setAttribute('aria-label', 'Locations in this cluster');
  drillLocations.hidden = true;
  chartFrame.append(toolbar, chart, key, drillLocations);

  const summary = element('div', 'world-radar-summary');
  const controls = element('div', 'world-radar-groups');
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', 'World Radar location groups');
  const panel = element('div', 'world-radar-results');
  const resultHead = element('div', 'world-radar-result-head');
  const heading = element('h4', 'world-radar-heading');
  const jobCount = element('span', 'world-radar-result-count');
  const shiftZonePill = element('span', 'job-tag world-radar-shift-pill');
  const filterListBtn = button('mini-pill world-radar-filter-btn', 'Filter list');
  filterListBtn.hidden = !onLocationFilter;
  filterListBtn.addEventListener('click', () => {
    if (activeGroup && onLocationFilter) onLocationFilter(groupName(activeGroup), activeGroup.id);
  });
  const briefing = element('div', 'world-radar-briefing');
  briefing.hidden = true;
  const list = element('ul', 'world-radar-jobs');
  resultHead.append(heading, jobCount, shiftZonePill, filterListBtn);
  panel.append(resultHead, briefing, list);
  summary.append(controls, panel);
  const compactBar = element('div', 'world-radar-compact-bar');
  const compactLocation = element('span', 'world-radar-compact-location', 'World view');
  const compactToggle = button('world-radar-compact-toggle', 'Collapse map');
  chartFrame.id = 'world-radar-map-panel';
  summary.id = 'world-radar-list-panel';
  compactToggle.setAttribute('aria-controls', `${chartFrame.id} ${summary.id}`);
  compactBar.append(compactLocation, compactToggle);
  root.append(compactBar, chartFrame, summary);
  const theater = bindMapFullscreen(root, chartFrame, summary, fullscreen);
  const compactKey = 'gatework-world-radar-compact';
  let compact = false;
  try { compact = localStorage.getItem(compactKey) === '1'; } catch {}

  function renderCompactMode() {
    root.dataset.compact = String(compact);
    chartFrame.hidden = compact;
    summary.hidden = compact;
    compactToggle.textContent = compact ? 'Expand map' : 'Collapse map';
    compactToggle.setAttribute('aria-expanded', String(!compact));
  }
  compactToggle.addEventListener('click', () => {
    compact = !compact;
    try { localStorage.setItem(compactKey, compact ? '1' : '0'); } catch {}
    renderCompactMode();
  });
  renderCompactMode();

  const groupButtons = [];
  const mapPins = [];
  let activeGroup;
  let drill;
  let currentFrame;
  let selectedId;
  let jobButtons = new Map();
  let zoomTrigger;
  let spotlight = false;
  function markSelectedJob(id) {
    selectedId = id;
    for (const [jobId, node] of jobButtons) node.setAttribute('aria-pressed', String(jobId === id));
  }

  function showBreadcrumb() {
    world.setAttribute('aria-current', drill ? 'false' : 'location');
    regionCrumb.hidden = dividerRegion.hidden = !drill;
    const parentLabel = drill ? groupName(drill) : '';
    regionCrumb.textContent = parentLabel;
    regionCrumb.setAttribute('aria-current', drill && activeGroup === drill ? 'location' : 'false');
    const isChild = Boolean(drill && drill !== activeGroup);
    placeCrumb.hidden = dividerPlace.hidden = !isChild;
    placeCrumb.textContent = isChild ? groupName(activeGroup) : '';
    placeCrumb.setAttribute('aria-current', isChild ? 'location' : 'false');
  }

  function showDrillLocations() {
    drillLocations.replaceChildren();
    drillLocations.hidden = !(drill?.children.size > 1);
    if (drillLocations.hidden) return;
    const all = button('world-radar-group', `All ${drill.members.size} gates`);
    all.setAttribute('aria-pressed', String(activeGroup === drill));
    all.addEventListener('click', () => showDrillGroup(drill));
    drillLocations.append(all);
    for (const child of drill.children.values()) {
      const select = button('world-radar-group', `${groupName(child)} · ${child.members.size}`);
      select.setAttribute('aria-pressed', String(activeGroup === child));
      select.addEventListener('click', () => showDrillGroup(child));
      drillLocations.append(select);
    }
  }

  function showDrillGroup(group) {
    const index = [...drillLocations.children].indexOf(document.activeElement);
    showGroup(group);
    if (index >= 0) drillLocations.children[index]?.focus({ preventScroll: true });
  }

  function refreshSpotlight() {
    const group = activeGroup;
    if (!spotlight || !group) {
      artwork.focus(null);
      return;
    }
    if (group.bounds) {
      const [west, south, east, north] = group.bounds;
      artwork.focus(project((west + east) / 2, (south + north) / 2), Math.max(east - west, north - south) * 1.22);
    } else {
      artwork.focus(group.point, 115 / (currentFrame?.scale ?? 1));
    }
  }

  function setMapFrame(frame) {
    currentFrame = frame;
    const { x, y, scale } = frame;
    if (scale === 1 && drill) {
      const parent = drill;
      drill = undefined;
      spotlight = false;
      chart.classList.remove('is-splitting');
      showGroup(parent);
    }
    mapLayer.style.setProperty('--world-map-x', `${x * 100 / mapWidth}%`);
    mapLayer.style.setProperty('--world-map-y', `${y * 100 / mapHeight}%`);
    mapLayer.style.setProperty('--world-map-scale', scale);
    mapLayer.style.setProperty('--world-pin-scale', 1 / scale);
    zoomOut.disabled = scale === 1;
    zoomIn.disabled = scale >= 14;
    reset.disabled = scale === 1;
    artwork.setFrame(frame);
    refreshSpotlight();
    const width = chart.clientWidth || 1;
    const height = chart.clientHeight || 1;
    const placed = [];
    const labels = [];
    for (const marker of mapPins) {
      const { pin, point, group, parent, leader, label } = marker;
      pin.hidden = parent ? parent !== drill : group === drill && group.children.size > 1;
      const px = x + point.x * scale;
      const py = y + point.y * scale;
      const inView = px >= 0 && px <= mapWidth && py >= 0 && py <= mapHeight;
      const visible = !pin.hidden && inView;
      pin.tabIndex = visible ? 0 : -1;
      let position = visible ? { x: px * width / mapWidth, y: py * height / mapHeight } : null;
      if (leader) {
        if (position) {
          const anchor = position;
          position = spreadMarker(anchor, placed, width, height);
          placed.push(position);
          const target = { x: (position.x * mapWidth / width - x) / scale, y: (position.y * mapHeight / height - y) / scale };
          pin.style.left = `${target.x * 100 / mapWidth}%`;
          pin.style.top = `${target.y * 100 / mapHeight}%`;
          leader.setAttribute('x2', target.x);
          leader.setAttribute('y2', target.y);
          leader.style.display = position === anchor ? 'none' : '';
        } else leader.style.display = 'none';
      }
      marker.screenX = position ? position.x / width : null;
      labels.push({ label, position, name: scale >= 1.65 ? marker.localName : marker.country, priority: group === activeGroup });
    }
    layoutMapLabels(labels, width, height, scale >= 1.65);
  }

  const camera = bindMapCamera(chart, setMapFrame);
  const resize = new ResizeObserver(() => currentFrame && setMapFrame(currentFrame));
  resize.observe(chart);
  zoomIn.addEventListener('click', () => camera.zoom(1.4));
  zoomOut.addEventListener('click', () => camera.zoom(1 / 1.4));
  function returnToWorld() {
    const trigger = zoomTrigger;
    spotlight = false;
    chart.classList.remove('is-splitting');
    camera.set();
    zoomTrigger = undefined;
    return trigger;
  }
  reset.addEventListener('click', () => {
    const trigger = returnToWorld();
    const target = trigger?.isConnected && trigger.getClientRects().length ? trigger : world;
    target.focus({ preventScroll: true });
  });
  world.addEventListener('click', returnToWorld);
  regionCrumb.addEventListener('click', () => drill && pickGroup(drill, regionCrumb));

  function pickGroup(group, trigger) {
    const frame = getZoomFrame(group);
    if (frame) {
      chart.classList.toggle('is-splitting', group !== drill && group.children.size > 1);
      drill = group;
      spotlight = true;
      if (trigger !== regionCrumb) zoomTrigger = trigger;
      showGroup(group);
      camera.set(frame);
      theater.revealJobs();
      if (trigger.hidden) regionCrumb.focus({ preventScroll: true });
      return;
    }
    if (drill && group !== drill) returnToWorld();
    spotlight = Boolean(group.point || group.bounds);
    showGroup(group);
    theater.revealJobs();
  }

  function highlightJob(id) {
    for (const { pin, group } of mapPins) {
      pin.classList.toggle('is-job-highlighted', Boolean(id && group.members.has(id)));
    }
    for (const [group, control] of groupButtons) {
      if (!group.point) control.classList.toggle('is-job-highlighted', Boolean(id && group.members.has(id)));
    }
  }

  function openListing(job) {
    highlightJob();
    theater.exit(false);
    onOpen(job);
  }

  function activateJobCard(control, job) {
    control.addEventListener('click', () => openListing(job));
    control.addEventListener('pointerenter', () => highlightJob(job.id));
    control.addEventListener('pointerleave', () => {
      if (document.activeElement !== control) highlightJob();
    });
    control.addEventListener('focus', () => highlightJob(job.id));
    control.addEventListener('blur', () => {
      if (!control.matches(':hover')) highlightJob();
    });
  }

  function showBriefing(group) {
    const top = [...group.members.values()].reduce((best, entry) =>
      !best || (entry.percent ?? -1) > (best.percent ?? -1) ? entry : best, null);
    const facts = top && describeJob?.(top.job);
    briefing.hidden = !top;
    briefing.replaceChildren();
    if (!top) return;
    const action = button('world-radar-briefing-title', top.job.title);
    activateJobCard(action, top.job);
    const rank = element('span', 'world-radar-job-rank', top.label);
    rank.dataset.rankTier = top.tier;
    const frame = element('div', 'world-radar-briefing-head');
    frame.append(element('span', 'world-radar-briefing-label', top.percent == null ? 'Featured listing' : 'Top match'), rank);
    briefing.append(frame, action);
    if (!facts) return;
    const list = element('dl', 'world-radar-briefing-facts');
    for (const [name, value] of [['Pay', facts.pay], ['Eligibility', facts.eligibility]]) {
      const row = element('div', '');
      row.append(element('dt', '', name), element('dd', '', value));
      list.append(row);
    }
    briefing.append(list);
  }

  function showGroup(group) {
    activeGroup = group;
    highlightJob();
    for (const [entry, control] of groupButtons) control.setAttribute('aria-pressed', String(entry === group));
    heading.textContent = groupName(group);
    compactLocation.textContent = groupName(group);
    const size = group.members.size;
    jobCount.textContent = `${size} ${size === 1 ? 'gate' : 'gates'}`;
    if (shiftZonePill) {
      const gName = groupName(group);
      if (/philippines|manila|apac|asia|australia|singapore|japan|india/i.test(gName)) {
        shiftZonePill.textContent = '☀ PH/APAC Day';
      } else if (/europe|united kingdom|germany|france|netherlands|spain|africa|emea/i.test(gName)) {
        shiftZonePill.textContent = '🌆 EU Mid-Shift PHT';
      } else if (/united states|americas|canada|brazil|mexico|latam/i.test(gName)) {
        shiftZonePill.textContent = '🌙 US Night PHT';
      } else {
        shiftZonePill.textContent = '🌐 Multi-Zone';
      }
    }
    if (filterListBtn && onLocationFilter) {
      filterListBtn.textContent = group.id === 'world' ? 'All locations' : `Filter: ${groupName(group)}`;
    }
    regionLabel.hidden = !group.bounds;
    regionLabel.textContent = group.bounds ? `${group.name} · Remote area` : '';
    refreshSpotlight();
    showBreadcrumb();
    showDrillLocations();
    showBriefing(group);
    list.replaceChildren();
    jobButtons = new Map();
    for (const [id, entry] of group.members) {
      const row = element('li');
      const open = button('world-radar-job');
      open.append(element('strong', '', entry.job.title));
      open.append(element('span', 'world-radar-job-meta', [entry.job.company, placeLabel(entry.place, entry.job)].filter(Boolean).join(' · ')));
      const rank = element('span', 'world-radar-job-rank', entry.label);
      rank.dataset.rankTier = entry.tier;
      open.append(rank);
      if (isSaved(entry.job)) open.append(element('span', 'world-radar-job-saved', 'Saved'));
      activateJobCard(open, entry.job);
      jobButtons.set(id, open);
      row.append(open);
      list.append(row);
    }
    markSelectedJob(selectedId);
  }

  function markFresh(control, group) {
    if (![...group.members.keys()].some(id => newIds.has(id))) return;
    control.classList.add('world-radar-fresh');
    const elapsed = Math.max(0, 7000 - (pulseUntil - Date.now()));
    if (elapsed >= 1900) return;
    control.classList.add('world-radar-fresh-pulse');
    control.style.setProperty('--world-fresh-delay', `-${elapsed}ms`);
  }

  function addPin(group, parent) {
    const size = group.members.size;
    const pin = button('world-radar-pin');
    pin.dataset.rankTier = group.members.values().next().value.tier;
    pin.dataset.remote = String(group.remote);
    pin.dataset.precision = group.locations.size === 1 ? group.kind : 'cluster';
    if (size > 1) {
      const ring = element('span', 'world-radar-cluster-ring');
      ring.setAttribute('aria-hidden', 'true');
      pin.append(ring);
    }
    const highlight = element('span', 'world-radar-pin-light');
    const reticle = element('span', 'world-radar-pin-reticle');
    const label = element('span', 'world-radar-map-label');
    for (const part of [highlight, reticle, label]) part.setAttribute('aria-hidden', 'true');
    pin.append(highlight, reticle, label);
    const saved = [...group.members.values()].some(entry => isSaved(entry.job));
    if (saved) {
      const bookmark = element('span', 'world-radar-pin-bookmark');
      bookmark.setAttribute('aria-hidden', 'true');
      pin.append(bookmark);
    }
    pin.classList.toggle('is-place', Boolean(parent));
    pin.hidden = Boolean(parent);
    pin.style.left = `${group.point.x * 100 / mapWidth}%`;
    pin.style.top = `${group.point.y * 100 / mapHeight}%`;
    if (parent) {
      pin.style.setProperty('--world-parent-left', `${parent.point.x * 100 / mapWidth}%`);
      pin.style.setProperty('--world-parent-top', `${parent.point.y * 100 / mapHeight}%`);
    }
    pin.setAttribute('aria-label', `${groupName(group)} · ${size} ${size === 1 ? 'gate' : 'gates'}${saved ? ' · Saved jobs here' : ''}`);
    pin.title = pin.getAttribute('aria-label');
    markFresh(pin, group);
    pin.addEventListener('click', () => {
      if (parent) {
        showGroup(group);
        theater.revealJobs();
      } else pickGroup(group, pin);
    });
    const leader = parent ? svgElement('line', { x1: group.point.x, y1: group.point.y, pathLength: 1 }) : null;
    if (leader) {
      leader.style.display = 'none';
      connectorLayer.append(leader);
    }
    groupButtons.push([group, pin]);
    mapPins.push({ pin, point: group.point, group, parent, leader, highlight, label, screenX: null,
      country: groupCountry(group), localName: group.locations.size > 1 ? groupCountry(group) : group.name });
    mapLayer.append(pin);
  }

  for (const group of groups) {
    const name = groupName(group);
    const size = group.members.size;
    const summaryButton = button('world-radar-group', `${name} · ${size}`);
    markFresh(summaryButton, group);
    summaryButton.addEventListener('click', () => pickGroup(group, summaryButton));
    groupButtons.push([group, summaryButton]);
    if (group.kind === 'global') {
      const globalGates = element('section', 'world-radar-global');
      globalGates.setAttribute('aria-label', 'Global Gates');
      summaryButton.textContent = `Global Gates · ${size}`;
      globalGates.append(summaryButton, element('span', 'world-radar-global-note', 'Remote worldwide'));
      summary.prepend(globalGates);
    } else if (!group.point) controls.append(summaryButton);
    if (!group.point) continue;
    addPin(group);
    if (group.children.size > 1) for (const child of group.children.values()) addPin(child, group);
  }

  const mapped = groups.filter(group => group.point);
  if (mapped.length) {
    const locations = element('details', 'world-radar-locations');
    const trigger = element('summary', '', 'Browse map locations');
    const items = element('div', 'world-radar-location-list');
    for (const [group, control] of groupButtons) {
      if (group.point && control.classList.contains('world-radar-group')) items.append(control);
    }
    locations.append(trigger, items);
    controls.append(locations);
  }

  if (groups.length) showGroup(mapped[0] ?? groups[0]);
  else {
    heading.textContent = 'No gates match these filters.';
    compactLocation.textContent = 'No matching locations';
    showBreadcrumb();
  }
  camera.set();
  const disposeSweep = startMapSweep(chart, scan, mapPins);
  return {
    root,
    dispose() {
      theater.exit(false);
      disposeSweep();
      resize.disconnect();
    },
    highlight: highlightJob,
    select(id) {
      if (id && !activeGroup?.members.has(id)) {
        const group = groups.find(item => item.members.has(id));
        if (drill && group !== drill) returnToWorld();
        if (group) showGroup(group);
      }
      markSelectedJob(id);
    },
  };
}
