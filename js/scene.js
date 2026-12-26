// ============ HERO SKY: changes with the current prayer ============
const SKIES = {
  fajr:    { top: '#1c2350', mid: '#6b4a7e', low: '#eb9a78', far: '#5d4775', near: '#171a38', body: '#ffe3c2' },
  sunrise: { top: '#0d4f6b', mid: '#3c8d97', low: '#f6d79a', far: '#3d8086', near: '#0a3533', body: '#fff1c4' },
  dhuhr:   { top: '#0a4f7c', mid: '#3c8fb3', low: '#b9e0dd', far: '#4a919d', near: '#0b3d2e', body: '#fffbe6' },
  asr:     { top: '#6a3d10', mid: '#b8721f', low: '#f7cd78', far: '#a4651f', near: '#39220c', body: '#fff0b8' },
  maghrib: { top: '#33133f', mid: '#97304f', low: '#fb8a4a', far: '#7a2949', near: '#1d0b23', body: '#ffd08a' },
  isha:    { top: '#04111d', mid: '#0a2a35', low: '#1c5a55', far: '#0e3a40', near: '#020c0f', body: '#fdf3cf' }
};

function dome(x, w, h, base) {
  const r = w / 2, body = h * 0.3, t = base - h;
  return `M${x - r} ${base}V${base - body}C${x - r * 1.28} ${base - h * .62} ${x - r * .45} ${base - h * .74} ${x} ${t}C${x + r * .45} ${base - h * .74} ${x + r * 1.28} ${base - h * .62} ${x + r} ${base - body}V${base}Z`
    + `M${x - .8} ${t + 2}v-11h1.600v11z`;
}
function minaret(x, w, h, base) {
  const t = base - h, r = w / 2;
  return `M${x - r} ${base}V${t + 18}H${x - r - 2.500}v-4H${x - r}V${t + 6}Q${x - r} ${t} ${x} ${t - 10}Q${x + r} ${t} ${x + r} ${t + 6}V${t + 14}h2.500v4H${x + r}V${base}Z`
    + `M${x - r - 2} ${t + h * .5}h${w + 4}v4h-${w + 4}z`;
}
function moonGlyph(x, y, s, c) {
  return `<path transform="translate(${x} ${y}) scale(${s})" fill="${c}" d="M5 -9.500A10 10 0 1 0 9.500 4 8.200 8.200 0 0 1 5 -9.500z"/>`;
}

// frac: 0-1 position of sun (day) or moon (night) along its arc
function heroScene(key, frac) {
  const s = SKIES[key], night = key === 'isha' || key === 'fajr';
  const f = Math.min(.96, Math.max(.04, frac));
  const x = 30 + 340 * f, y = 262 - 118 * Math.sin(Math.PI * f);
  let stars = '';
  if (key === 'isha' || key === 'fajr' || key === 'maghrib') {
    let n = 7;
    const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < (key === 'isha' ? 60 : 22); i++) {
      const sx = rnd() * 400, sy = rnd() * 190, r = .4 + rnd() * .9, o = .25 + rnd() * .6;
      if (sx > 85 && sx < 315 && sy < 125) continue; // keep the text clear
      stars += `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${r.toFixed(2)}" fill="#fff" opacity="${o.toFixed(2)}"/>`;
    }
  }
  const far = [[24, 30, 34], [66, 22, 26], [330, 34, 40], [376, 24, 30]].map(d => dome(d[0], d[1], d[2], 300)).join('')
    + minaret(46, 5, 70, 300) + minaret(352, 5, 78, 300) + minaret(300, 5, 58, 300) + 'M0 280h400v20H0z';
  const near = dome(200, 74, 82, 292) + dome(146, 36, 44, 292) + dome(254, 36, 44, 292)
    + minaret(108, 9, 132, 300) + minaret(292, 9, 132, 300) + 'M122 268h156v32H122zM0 291h400v9H0z';
  const arches = [146, 173, 227, 254].map(a => `<path d="M${a - 6} 292v-9q0-5 6-9 6 4 6 9v9z"/>`).join('') + '<path d="M189 292v-14q0-7 11-13 11 6 11 13v14z"/>';
  return `<svg class="hero-sky" viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.top}"/><stop offset=".55" stop-color="${s.mid}"/><stop offset="1" stop-color="${s.low}"/></linearGradient>
    <radialGradient id="glow"><stop offset="0" stop-color="${s.body}" stop-opacity=".55"/><stop offset="1" stop-color="${s.body}" stop-opacity="0"/></radialGradient></defs>
    <rect width="400" height="300" fill="url(#sky)"/>${stars}
    <path d="M30 262Q200 26 370 262" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="1" stroke-dasharray="2 5"/>
    <circle cx="${x}" cy="${y}" r="52" fill="url(#glow)"/>
    ${night ? moonGlyph(x, y, 1.250, s.body) : `<circle cx="${x}" cy="${y}" r="13" fill="${s.body}"/>`}
    <path d="${far}" fill="${s.far}"/><path d="${near}" fill="${s.near}"/>
    <g fill="${s.low}" opacity=".85">${arches}</g>
  </svg>`;
}
