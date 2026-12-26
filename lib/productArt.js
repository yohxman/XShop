// Original, generated product artwork (SVG data-URIs).
// These are illustrations created for the demo - NOT official product photos.

const PALETTES = {
  desert: { body: '#c9ad92', edge: '#a98d72', lens: '#2a2623', bgA: '#f3e9ff', bgB: '#d9c2ff' },
  natural: { body: '#b9b6b0', edge: '#8f8c86', lens: '#262626', bgA: '#efe9ff', bgB: '#c9b2ff' },
  black: { body: '#3a3a3f', edge: '#202024', lens: '#0f0f12', bgA: '#e8defc', bgB: '#b99cf5' },
  white: { body: '#e9e7e3', edge: '#c9c6c0', lens: '#2c2c2e', bgA: '#f7f1ff', bgB: '#dccaff' },
};

function toUri(svg) {
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

function camera(x, y, p) {
  // triple-lens camera module
  return `
    <rect x="${x}" y="${y}" width="150" height="150" rx="38" fill="${p.edge}" opacity=".55"/>
    <rect x="${x + 4}" y="${y + 4}" width="142" height="142" rx="35" fill="${p.body}"/>
    ${[
      [x + 40, y + 42],
      [x + 40, y + 108],
      [x + 104, y + 75],
    ]
      .map(
        ([cx, cy]) => `
      <circle cx="${cx}" cy="${cy}" r="27" fill="#d7d3cd" opacity=".9"/>
      <circle cx="${cx}" cy="${cy}" r="22" fill="${p.lens}"/>
      <circle cx="${cx}" cy="${cy}" r="13" fill="#1a1a2e"/>
      <circle cx="${cx - 5}" cy="${cy - 6}" r="4" fill="#7a6cff" opacity=".6"/>`
      )
      .join('')}
    <circle cx="${x + 104}" cy="${y + 28}" r="9" fill="#f6e7b5"/>
    <circle cx="${x + 104}" cy="${y + 122}" r="6" fill="#222"/>`;
}

function backPhone(x, y, w, h, p, rot = 0) {
  return `
  <g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})">
    <rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="64" fill="${p.edge}"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="58" fill="${p.body}"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="58" fill="url(#shine)"/>
    ${camera(x + 26, y + 26, p)}
    <circle cx="${x + w / 2}" cy="${y + h * 0.62}" r="22" fill="#000" opacity=".08"/>
    <rect x="${x + w + 4}" y="${y + 150}" width="5" height="70" rx="2.5" fill="${p.edge}"/>
    <rect x="${x - 9}" y="${y + 120}" width="5" height="40" rx="2.5" fill="${p.edge}"/>
    <rect x="${x - 9}" y="${y + 175}" width="5" height="40" rx="2.5" fill="${p.edge}"/>
  </g>`;
}

function frontPhone(x, y, w, h, p, wall = ['#7a3fe0', '#f5a02a'], rot = 0) {
  return `
  <g transform="rotate(${rot} ${x + w / 2} ${y + h / 2})">
    <rect x="${x - 6}" y="${y - 6}" width="${w + 12}" height="${h + 12}" rx="64" fill="${p.edge}"/>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="58" fill="#0b0b10"/>
    <rect x="${x + 10}" y="${y + 10}" width="${w - 20}" height="${h - 20}" rx="48" fill="url(#wall)"/>
    <circle cx="${x + w * 0.72}" cy="${y + h * 0.3}" r="${w * 0.22}" fill="#fff" opacity=".12"/>
    <circle cx="${x + w * 0.25}" cy="${y + h * 0.72}" r="${w * 0.3}" fill="#fff" opacity=".08"/>
    <rect x="${x + w / 2 - 38}" y="${y + 24}" width="76" height="22" rx="11" fill="#000"/>
    <text x="${x + w / 2}" y="${y + 130}" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="30" font-weight="600" fill="#fff" opacity=".95">Tuesday, 20 December</text>
    <text x="${x + w / 2}" y="${y + 205}" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="82" font-weight="700" fill="#fff">9:41</text>
    <rect x="${x + w / 2 - 55}" y="${y + h - 30}" width="110" height="5" rx="2.5" fill="#fff" opacity=".7"/>
  </g>`;
}

function defs(p, wall) {
  return `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${p.bgA}"/><stop offset="1" stop-color="${p.bgB}"/>
    </linearGradient>
    <linearGradient id="shine" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".35"/>
      <stop offset=".5" stop-color="#fff" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity=".12"/>
    </linearGradient>
    <linearGradient id="wall" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${wall[0]}"/><stop offset="1" stop-color="${wall[1]}"/>
    </linearGradient>
    <radialGradient id="glow" cx=".5" cy=".5" r=".5">
      <stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
  </defs>`;
}

function frame(inner, p, wall) {
  return toUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
    ${defs(p, wall)}
    <rect width="800" height="800" fill="url(#bg)"/>
    <circle cx="400" cy="400" r="300" fill="url(#glow)"/>
    <ellipse cx="400" cy="735" rx="230" ry="18" fill="#2a1054" opacity=".16"/>
    ${inner}
  </svg>`);
}

/**
 * view: 'back' | 'front' | 'duo' | 'tilt'
 * tone: 'desert' | 'natural' | 'black' | 'white'
 */
export function phoneArt(view = 'duo', tone = 'desert') {
  const p = PALETTES[tone] || PALETTES.desert;
  const wall = tone === 'black' ? ['#2a1054', '#9a68f0'] : tone === 'white' ? ['#f5a02a', '#e2136e'] : ['#6429c4', '#f5a02a'];
  let inner = '';
  if (view === 'back') inner = backPhone(250, 90, 300, 620, p);
  else if (view === 'front') inner = frontPhone(250, 90, 300, 620, p, wall);
  else if (view === 'tilt') inner = backPhone(270, 110, 280, 580, p, -12) ;
  else
    inner =
      backPhone(130, 130, 280, 580, p, -7) +
      frontPhone(400, 110, 280, 580, p, wall, 6);
  return frame(inner, p, wall);
}

export const DEFAULT_PRODUCT_IMAGES = [
  phoneArt('duo', 'desert'),
  phoneArt('front', 'desert'),
  phoneArt('back', 'natural'),
  phoneArt('tilt', 'black'),
];

// Tiny abstract illustration used as the "payment screenshot" in seeded demo data
export function receiptArt(label = 'Payment receipt') {
  return toUri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 640">
    <rect width="360" height="640" fill="#f6f1ff"/>
    <rect x="0" y="0" width="360" height="150" fill="#6429c4"/>
    <circle cx="180" cy="92" r="34" fill="#fff"/>
    <path d="m164 92 12 12 22-26" stroke="#16a34a" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <text x="180" y="200" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="22" font-weight="700" fill="#2a1054">${label}</text>
    <text x="180" y="228" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-size="13" fill="#6b7280">DEMO SCREENSHOT</text>
    ${[270, 320, 370, 420]
      .map(
        (y) => `<rect x="40" y="${y}" width="120" height="10" rx="5" fill="#d8c4ff"/><rect x="200" y="${y}" width="120" height="10" rx="5" fill="#bb98fb"/>`
      )
      .join('')}
    <rect x="40" y="500" width="280" height="56" rx="16" fill="#f5a02a"/>
  </svg>`);
}
