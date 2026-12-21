import { readFileSync, writeFileSync } from 'node:fs';

const load = name => JSON.parse(readFileSync(new URL(name, import.meta.url), 'utf8')).features;
const countries = load('ne_110m_admin_0_countries.geojson');
const places = load('ne_50m_populated_places_simple.geojson');
const project = ([lon, lat]) => [Math.round((lon + 180) * 2), Math.round((85 - lat) * 2)];

function ringPath(ring) {
  const points = [];
  for (const position of ring) {
    const [x, y] = project(position);
    const last = points.at(-1);
    if (last && last[0] === x && last[1] === y) continue;
    points.push([x, y]);
  }
  if (points.length < 4) return '';
  return `M${points.map(pair => pair.join(',')).join(' ')}Z`;
}

const map = countries.filter(({ properties }) => properties.ADM0_A3 !== 'ATA').map(({ geometry }) => {
  const polygons = geometry.type === 'MultiPolygon' ? geometry.coordinates : [geometry.coordinates];
  return polygons.map(polygon => polygon.map(ringPath).join('')).join('');
}).join('');

const coords = n => Number(n.toFixed(3));
const regions = countries.map(({ properties: p }) => [
  p.ADM0_A3, p.ISO_A2_EH === '-99' ? '' : p.ISO_A2_EH, p.NAME, coords(p.LABEL_X), coords(p.LABEL_Y),
  ...new Set([p.NAME_LONG, p.ADMIN, p.ISO_A3].filter(name => name && name !== p.NAME && name !== '-99')),
]);
const cities = places.map(({ properties: p, geometry }) => [
  p.name, p.adm0_a3, ...geometry.coordinates.map(coords),
  ...(p.nameascii && p.nameascii !== p.name ? [p.nameascii] : []),
]);
writeFileSync(new URL('world-radar-geography.js', import.meta.url), [
  '// Natural Earth 5.1.2, public domain. Admin 0 1:110m and populated places 1:50m.',
  '// Coordinates are [longitude, latitude]. Geometry is projected to a 720 × 300 viewBox.',
  `export const worldLandPath = ${JSON.stringify(map)};`,
  'export const worldCountries = [',
  ...regions.map(row => `  ${JSON.stringify(row)},`),
  '];',
  'export const worldCities = [',
  ...cities.map(row => `  ${JSON.stringify(row)},`),
  '];',
  '',
].join('\n'));
