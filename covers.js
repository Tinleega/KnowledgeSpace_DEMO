// Original, self-contained subject plates. Only the definition IDs vary per instance.
window.KSCovers = (() => {
  const palettes = {
    calculus:    ['#eef7ff', '#c8e1ff', '#266cda', '#1356c2'],
    programming: ['#f5f1ff', '#ddd2ff', '#8253ea', '#6232cf'],
    physics:     ['#e9fcf7', '#baefe2', '#039c8b', '#007567'],
    circuits:    ['#fff8ec', '#ffdfb6', '#dd7c22', '#b95018'],
    math:        ['#fff1f5', '#fbd2e0', '#d95080', '#b6285a']
  };
  const repeat = (length, draw) => Array.from({ length }, (_, i) => draw(i)).join('');
  const number = value => Math.round(10 * value) / 10;
  const dot = (x, y, r = 2, fill = 'currentColor') =>
    `<circle cx="${number(x)}" cy="${number(y)}" r="${r}" fill="${fill}"/>`;
  const label = (x, y, text, size = 15) =>
    `<text x="${x}" y="${y}" font-size="${size}" fill="currentColor" font-family="Georgia, Times New Roman, serif" font-style="italic">${text}</text>`;

  // Interpolate a projected curve with cubics to keep the wireframe smooth at any scale.
  function curve(project, subdivisions = 8) {
    const p = Array.from({ length: subdivisions + 3 }, (_, i) => project(2 * (i - 1) / subdivisions - 1));
    let d = 'M' + p[1].map(number);
    for (let i = 1; i <= subdivisions; i++) {
      const start = p[i].map((v, k) => number(v + (p[i + 1][k] - p[i - 1][k]) / 6));
      const end = p[i + 1].map((v, k) => number(v - (p[i + 2][k] - p[i][k]) / 6));
      d += `C${start} ${end} ${p[i + 1].map(number)}`;
    }
    return d;
  }

  function calculus() {
    const surface = (u, v) => [
      224 + 96 * u + 44 * v,
      80 - 17 * u + 31 * v - 39 * Math.sin(3.45 * u + .27 * v - .16) * Math.cos(1.12 * v)
    ];
    const rows = 22, columns = 34;
    const contours = repeat(rows + 1, i => curve(u => surface(u, 2 * i / rows - 1)));
    const meridians = repeat(columns + 1, i => curve(v => surface(2 * i / columns - 1, v)));
    const outline = [
      u => surface(u, -1), v => surface(1, v), u => surface(-u, 1), v => surface(-1, -v)
    ].map(f => curve(f).slice(1)).join('L');
    return `
      <g stroke="currentColor" fill="none" opacity=".6" marker-end="url(#@arrow)">
        <path d="M37 115L384 54"/><path d="M73 0L310 152"/><path d="M204 162V14"/>
      </g>
      <g opacity=".89">${label(370, 48, 'x', 13)}${label(192, 23, 'z', 13)}
        ${label(37, 49, '∫', 30)}${label(53, 30, 'b', 11)}${label(47, 57, 'a', 11)}
        ${label(61, 46, 'f (x) dx', 19)}
      </g>
      <path d="M${outline}Z" fill="url(#@surface)" stroke="currentColor" stroke-width="1.4"/>
      <path d="${contours}" fill="none" stroke="currentColor" stroke-width="1.05"/>
      <path d="${meridians}" fill="none" stroke="currentColor" stroke-width=".85"/>
      <path d="M204 32V150M204 85L99 104M204 85L305 149" stroke-dasharray="3 4" fill="none" stroke="currentColor" opacity=".6"/>
      <g opacity=".52">${label(52, 136, 'y = f (x)', 14)}</g>`;
  }

  function cube(x, y, size) {
    return `<g transform="translate(${x} ${y}) scale(${size / 20})" stroke="currentColor" stroke-width="1.2">
      <path d="M-20 0L0 -10L20 0V22L0 32L-20 22Z" fill="url(#@surface)"/>
      <path d="M0 10L20 0V22L0 32Z" fill="currentColor" fill-opacity=".34"/>
      <path d="M-20 0L0 -10L20 0L0 10Z" fill="#fff" fill-opacity=".73"/>
      <path d="M-20 22L0 12V-10M0 12L20 22" stroke-dasharray="3 3" fill="none" opacity=".45"/>
    </g>`;
  }

  function programming() {
    const tile = 'M-68 -4L-8 -34Q0 -38 8 -34L68 -4Q76 0 68 4L8 34Q0 38 -8 34L-68 4Q-76 0 -68 -4Z';
    return `
      <g stroke="currentColor" stroke-width="1.2" fill="none" opacity=".76">
        <path d="M-8 90L38 67L72 84L111 64L162 90M-8 138L89 89L124 107L194 72M30 13L89 43L131 22L194 54
          M205 91L266 60L313 84L407 37M248 79L324 117L352 103L405 130M216 123L283 90L310 104" />
        <path d="M37 160L142 107L201 137L298 88L363 121L420 92M80 0L202 61L336 -6M64 42V107M312 39V92" stroke-dasharray="4 4" opacity=".68"/>
      </g>
      ${dot(38, 67, 3)}${dot(89, 43, 2.4)}${dot(124, 107, 2.5)}${dot(352, 103, 3)}
      ${dot(324, 117)}${dot(64, 107)}${dot(312, 92)}
      ${cube(64, 38, 17)}${cube(102, 109, 13)}${cube(312, 39, 21)}${cube(349, 99, 11)}
      <g transform="translate(200 53)" stroke="#6e42d3" stroke-linejoin="round">
        <path d="${tile}" transform="translate(0 61)" fill="currentColor" opacity=".13"/>
        ${[2, 1, 0].map(i => `
          <g transform="translate(0 ${i * 22})" stroke-width="1.4" opacity="${1 - i * .1}">
            <path d="M-72 0V8Q-72 10 -68 12L-8 42Q0 46 8 42L68 12Q72 10 72 8V0Z" fill="url(#@edge)"/>
            <path d="${tile}" fill="url(#@surface)"/>
            <path d="${tile}" transform="scale(.93)" stroke="white" fill="none" opacity=".82"/>
          </g>`).join('')}
        <path d="M-15 -9L-30 0L-15 9M9 -14L-9 14M15 -9L30 0L15 9" fill="none" stroke="#6132c9" stroke-width="5" stroke-linecap="round"/>
      </g>`;
  }

  function physics() {
    const orbits = [[92, 30, -28, 12], [92, 30, 28, 187], [65, 42, 76, 16]];
    return `
      <g opacity=".8">
        ${label(27, 51, 'F = k', 17)}${label(71, 41, 'q₁ q₂', 15)}
        <path d="M69 45H108" stroke="currentColor"/>${label(80, 60, 'r²', 15)}
        ${label(305, 123, 'E = hf', 17)}
      </g>
      <g fill="none" stroke="currentColor" opacity=".4">
        <path d="M55 121L357 34M105 25L312 145M200 0V160" stroke-dasharray="4 5"/>
        <circle cx="200" cy="80" r="60" stroke-dasharray="2 6"/>
        <path d="M11 87H389" opacity=".45"/>
      </g>
      <g transform="translate(200 80)">
        ${orbits.map(([rx, ry, rotation]) => `
          <ellipse rx="${rx}" ry="${ry}" transform="rotate(${rotation})" stroke="currentColor" stroke-width="1.5"
            fill="url(#@surface)" fill-opacity=".16"/>`).join('')}
        ${[[-9, -8], [9, -7], [11, 8], [-7, 10], [-1, -1]].map(([x, y], i) => dot(x, y, i === 4 ? 11 : 9, 'url(#@sphere)')).join('')}
        ${orbits.map(([rx, ry, rotation, degree]) => {
          const angle = Math.PI * degree / 180;
          const x = rx * Math.cos(angle), y = ry * Math.sin(angle);
          return `<g transform="rotate(${rotation})">${dot(x, y, 9, '#effffb')}${dot(x, y, 7.5, 'url(#@sphere)')}</g>`;
        }).join('')}
      </g>
      ${dot(55, 121)}${dot(357, 34, 2.7)}${dot(105, 25)}`;
  }

  function circuits() {
    return `
      <g opacity=".82">${label(27, 43, 'V = IR', 18)}${label(306, 132, 'Q = CV', 16)}</g>
      <g stroke="currentColor" fill="none" stroke-width="1.2">
        <path d="M0 128H49V74H96V44H141M96 74H141M62 128H120V114H141M259 44H291V108H405M259 84H368V50H400M259 114H271V129H282"/>
        <path d="M96 44V132M16 82H67M274 24H339V101H400" stroke-dasharray="4 4" opacity=".4"/>
        <g fill="url(#@surface)">
          <rect x="154" y="29" width="92" height="101" rx="8" stroke-width="2"/>
          <rect x="164" y="39" width="72" height="81" rx="5"/>
          ${repeat(8, i => `<path d="M154 ${41 + 10 * i}h-13v6h13Z M246 ${41 + 10 * i}h13v6h-13Z"/>`)}
          ${dot(174, 49, 3)}
          <rect x="39" y="87" width="20" height="26" rx="3"/>
          <rect x="305" y="74" width="47" height="20" rx="3"/>
        </g>
        <path d="M314 75V93M321 75V93M340 75V93M40 92H58M40 97H58M40 108H58" stroke-width="3.5"/>
        <path d="M171 83H180L186 65L194 99L203 65L211 99L219 83H229" stroke-width="3"/>
        ${dot(96, 74, 3)}${dot(291, 84, 3)}${dot(282, 129, 3)}${dot(62, 128, 3)}
      </g>`;
  }

  function math() {
    // Orthographic projection of a regular icosahedron, with hidden edges dashed.
    const vertices = [[262,79], [236,136], [211,117], [167,138], [150,83], [138,81], [164,24], [233,22], [209,47]];
    return `
      <g opacity=".86">${label(26, 50, 'V − E + F = 2', 14)}
        ${label(35, 74, 'A', 13)}${label(368, 74, 'B', 13)}
        ${label(290, 119, 'φ =', 19)}${label(325, 109, '1 + √5', 15)}${label(342, 131, '2', 15)}
        <path d="M324 114H369" stroke="currentColor"/>
      </g>
      <g stroke="currentColor" fill="none">
        <g opacity=".52">
          <circle cx="200" cy="80" r="87" stroke-dasharray="3 4"/>
          <circle cx="200" cy="80" r="66"/>
          <path d="M50 80H365M65 158L337 0M81 0L301 160M200 0V160"/>
          <path d="M113 80Q113 56 126 34" stroke-width="2"/>
        </g>
        <path d="M164 24L233 22L262 79L236 136L167 138L138 81Z" fill="url(#@surface)" stroke-width="1.5"/>
        <path d="M189 43L250 77L191 113ZM189 43L138 81L191 113L167 138M191 113L236 136L250 77L262 79M250 77L233 22L189 43L164 24" stroke-dasharray="4 3" opacity=".57"/>
        <path d="M164 24L150 83L211 117L167 138L150 83L138 81M209 47L262 79L211 117L236 136" fill="currentColor" fill-opacity=".19"/>
        <path d="M211 117L150 83L209 47ZM164 24L209 47L233 22" stroke-width="1.5"/>
        ${vertices.map(([x,y]) => dot(x, y, 2.8)).join('')}
        ${dot(50, 80)}${dot(365, 80)}
      </g>`;
  }

  const plates = { calculus, programming, physics, circuits, math };
  function compose(key) {
    const [paper, tint, ink, shadow] = palettes[key];
    const grid = key === 'programming'
      ? '<pattern id="@grid" width="48" height="24" patternUnits="userSpaceOnUse"><path d="M0 0L48 24M0 24L48 0"'
      : '<pattern id="@grid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M0 18V0H18"';
    return `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" style="display:block;color:${ink}">
      <defs>
        <linearGradient id="@paper" x2="100%" y2="65%"><stop stop-color="${paper}"/><stop offset="1" stop-color="${tint}"/></linearGradient>
        <linearGradient id="@surface" x1="18%" y1="9%" x2="82%" y2="91%">
          <stop stop-color="#fff"/><stop offset=".42" stop-color="${tint}"/><stop offset="1" stop-color="${ink}" stop-opacity=".52"/>
        </linearGradient>
        <linearGradient id="@edge"><stop stop-color="${ink}"/><stop offset=".5" stop-color="${tint}"/><stop offset=".51" stop-color="${ink}"/><stop offset="1" stop-color="${shadow}"/></linearGradient>
        <radialGradient id="@sphere" cx="30%" cy="23%" r="82%">
          <stop stop-color="${tint}"/><stop offset=".48" stop-color="${ink}"/><stop offset="1" stop-color="${shadow}"/>
        </radialGradient>
        <marker id="@arrow" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto">
          <path fill="${shadow}" d="M0 0L7 3L0 6Z"/>
        </marker>
        ${grid} fill="none" stroke="${ink}" opacity=".19"/></pattern>
      </defs>
      <path d="M0 0H400V160H0Z" fill="url(#@paper)"/>
      <path d="M0 0H400V160H0Z" fill="url(#@grid)"/>
      ${plates[key]()}
    </svg>`;
  }

  let instance = 0;
  const cache = new Map();
  function render(key) {
    if (!Object.hasOwn(plates, key)) key = 'calculus';
    if (!cache.has(key)) cache.set(key, compose(key));
    return cache.get(key).replaceAll('@', `ks-plate-${++instance}-`);
  }
  return { render };
})();
