// Drawings for Family Dinner Wars: top-down dishes and the six family faces. Each returns an SVG string.
(function (root) {
  const at = (pts, f) => pts.map((p, i) => f(p[0], p[1], i)).join('');
  const P7 = [[50, 33], [35, 42], [64, 42], [50, 50], [36, 60], [63, 60], [50, 68]];
  const FOOD = [
    // smashed cucumber
    () => at(P7, (x, y, i) => `<g transform="rotate(${i * 47} ${x} ${y})"><rect x="${x - 10}" y="${y - 6}" width="20" height="12" rx="5" fill="#3f8f3a"/><rect x="${x - 8}" y="${y - 3}" width="16" height="7" rx="3" fill="#cfe89a"/></g>`) + at([[44, 45], [58, 54], [47, 62], [56, 37]], (x, y) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#d8321f"/>`),
    // water spinach
    () => at(P7, (x, y, i) => `<g transform="rotate(${i * 62} 50 50)"><path d="M50 50q12-16 26-8q-10 12-26 8" fill="${i % 2 ? '#1f6b34' : '#2f8a3f'}"/><path d="M34 52q16-7 34-3" stroke="#7cc06a" stroke-width="3" fill="none"/></g>`) + at([[45, 42], [57, 58], [41, 58], [60, 44]], (x, y) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.6" fill="#fff3cf"/>`),
    // steamed fish
    () => `<path d="M20 50q24-24 50-4l12-10q-3 14 0 28l-12-10q-26 20-50-4" fill="#9fb4bd"/><path d="M24 50q22-16 44 0q-22 12-44 0" fill="#dfe9ec"/><circle cx="31" cy="47" r="2.6" fill="#222"/>` + at([[43, 44], [51, 47], [59, 45], [47, 53], [56, 54]], (x, y, i) => `<path d="M${x - 7} ${y + 4}l14-${6 + i}" stroke="${i % 2 ? '#4fa13f' : '#f3d27a'}" stroke-width="2.6" stroke-linecap="round"/>`),
    // three-cup chicken
    () => at(P7, (x, y, i) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="8.5" transform="rotate(${i * 33} ${x} ${y})" fill="${i % 2 ? '#8a4215' : '#a65419'}"/><path d="M${x - 6} ${y - 3}q5-4 10-1" stroke="#e9a04a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`) + at([[43, 50], [58, 52]], (x, y) => `<path d="M${x} ${y}q6-9 12-3q-4 8-12 3" fill="#2f8a3f"/>`),
    // red-braised pork
    () => at([[38, 38], [60, 37], [49, 52], [33, 58], [66, 58], [50, 69]], (x, y, i) => `<g transform="rotate(${i * 17 - 20} ${x} ${y})"><rect x="${x - 9}" y="${y - 9}" width="18" height="18" rx="3" fill="#7d2412"/><rect x="${x - 9}" y="${y - 4}" width="18" height="5" fill="#f0b48a"/><rect x="${x - 9}" y="${y - 9}" width="18" height="4" rx="2" fill="#b8391c"/></g>`),
    // fried rice
    () => `<circle cx="50" cy="51" r="25" fill="#f2cf6b"/><circle cx="47" cy="47" r="18" fill="#f9e097"/>` + at([[40, 38], [57, 40], [48, 50], [62, 55], [36, 54], [46, 65], [58, 66]], (x, y, i) => `<rect x="${x - 3}" y="${y - 3}" width="6" height="6" rx="1.6" transform="rotate(${i * 29} ${x} ${y})" fill="${['#e8632a', '#4fa13f', '#f7f1dd'][i % 3]}"/>`),
    // scallion pancake
    () => `<circle cx="50" cy="50" r="26" fill="#d99a3d"/><circle cx="50" cy="50" r="22" fill="#f0c469"/><path d="M50 24v52M27 37l46 26M27 63l46-26" stroke="#b97a28" stroke-width="2.4"/>` + at([[43, 36], [60, 39], [36, 50], [64, 53], [44, 64], [57, 66]], (x, y, i) => `<path d="M${x - 3} ${y}l6-${i % 2 ? 3 : -3}" stroke="#3f8f3a" stroke-width="3.4" stroke-linecap="round"/>`),
    // mango pudding
    () => `<path d="M29 50a21 21 0 1 1 42 0a21 21 0 1 1-42 0" fill="#f59a1b"/><circle cx="50" cy="48" r="16" fill="#ffc247"/><path d="M41 42q7-7 15-3" stroke="#fff0bd" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M52 50q8-12 17-5q-5 11-17 5" fill="#3f8f3a"/>`,
  ];
  const dish = (d, left) => `<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="53" cy="56" rx="45" ry="44" fill="#0003"/><circle cx="50" cy="50" r="45" fill="#fff"/><circle cx="50" cy="50" r="41" fill="none" stroke="#2c62a8" stroke-width="3"/><circle cx="50" cy="50" r="34" fill="#e9eef3"/>${left ? FOOD[d]() : '<path d="M38 56q10 7 24-2" stroke="#b98b5d" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="58" cy="42" r="2" fill="#b98b5d"/>'}</svg>`;

  // A rice bowl seen from above with everything that is in it.
  const bowl = L => `<svg viewBox="0 0 100 100" aria-hidden="true"><ellipse cx="53" cy="57" rx="46" ry="44" fill="#0003"/><circle cx="50" cy="50" r="46" fill="#1f5fa8"/><circle cx="50" cy="50" r="40" fill="#fff"/><circle cx="50" cy="50" r="35" fill="#dfe8f0"/>${L.slice(0, 4).map((d, i) => { const [x, y, z] = L.length === 1 ? [0, 0, 1] : L.length === 2 ? [[4, 22, .64], [32, 14, .64]][i] : [[2, 8, .58], [40, 8, .58], [21, 38, .58], [21, 18, .5]][i]; return `<g transform="translate(${x} ${y}) scale(${z})">${FOOD[d]()}</g>`; }).join('')}</svg>`;

  const head = (skin, shade) => `<circle cx="28" cy="54" r="6" fill="${shade}"/><circle cx="72" cy="54" r="6" fill="${shade}"/><path d="M28 46a22 24 0 0 1 44 0v10a22 23 0 0 1-44 0z" fill="${skin}"/>`;
  const eyes = (y = 54) => `<circle cx="41" cy="${y}" r="2.8" fill="#2a1712"/><circle cx="59" cy="${y}" r="2.8" fill="#2a1712"/>`;
  const body = c => `<path d="M12 104q3-25 38-25t38 25z" fill="${c}"/>`;
  const smile = '<path d="M42 66q8 7 16 0" stroke="#8b2a1c" stroke-width="3" fill="none" stroke-linecap="round"/>';
  const FACE = {
    Kid: ['#ffcf3f', body('#2f7fd1') + head('#f9d2ad', '#eab98f') + `<path d="M25 50q-3-30 25-30t25 30q-4-8-9-9h-32q-5 1-9 9" fill="#2a1712"/>` + eyes() + `<circle cx="35" cy="62" r="4" fill="#f59c86"/><circle cx="65" cy="62" r="4" fill="#f59c86"/><path d="M41 64q9 12 18 0z" fill="#8b2a1c"/>`],
    Grandma: ['#f4a9b8', body('#8a4f9e') + `<circle cx="50" cy="17" r="11" fill="#d9d9de"/>` + head('#f3cba6', '#dfb188') + `<path d="M25 50q-1-28 25-28t25 28q-8-16-25-17q-17 1-25 17" fill="#e6e6ea"/>` + eyes() + `<g fill="none" stroke="#b3201f" stroke-width="2.6"><circle cx="41" cy="54" r="7.5"/><circle cx="59" cy="54" r="7.5"/><path d="M48 53h4"/></g>` + smile],
    Teenager: ['#8fd3e8', body('#39404d') + head('#eec39a', '#d7a77b') + `<path d="M24 52q-4-34 28-33q28 2 24 32q-4-8-8-11q-16 4-28-3q-10 5-16 15" fill="#1d1a22"/>` + `<path d="M36 50h10M54 50h10" stroke="#1d1a22" stroke-width="3" stroke-linecap="round"/>` + eyes(55) + `<path d="M43 68h14" stroke="#8b2a1c" stroke-width="3" stroke-linecap="round"/><path d="M26 46a24 26 0 0 1 48 0" fill="none" stroke="#e0382b" stroke-width="5"/><rect x="20" y="46" width="10" height="17" rx="5" fill="#e0382b"/><rect x="70" y="46" width="10" height="17" rx="5" fill="#e0382b"/>`],
    Parent: ['#b8dca0', body('#f4f4f0') + `<path d="M44 80l6 8l6-8l-3 20h-6z" fill="#1c5fa8"/>` + head('#f0c79f', '#d9aa80') + `<path d="M26 46q-1-26 26-26q24 1 22 26q-4-10-12-12q-14 4-28 0q-6 3-8 12" fill="#43281c"/>` + eyes() + `<path d="M36 60q5 3 9 0M55 60q5 3 9 0" stroke="#c48d68" stroke-width="2.2" fill="none"/><path d="M34 46l11 3M66 46l-11 3" stroke="#43281c" stroke-width="3" stroke-linecap="round"/><path d="M42 69q8-4 16 0" stroke="#8b2a1c" stroke-width="3" fill="none" stroke-linecap="round"/>`],
    Auntie: ['#ffb26b', body('#c9265e') + at([[27, 38], [24, 54], [30, 68], [73, 38], [76, 54], [70, 68], [38, 25], [62, 25], [50, 21]], (x, y) => `<circle cx="${x}" cy="${y}" r="12" fill="#5a2415"/>`) + head('#f6cfab', '#e3b48c') + `<path d="M28 46q4-20 22-20t22 20q-10-9-22-9t-22 9" fill="#5a2415"/>` + eyes() + `<path d="M35 48q6-4 11 0M54 48q6-4 11 0" stroke="#5a2415" stroke-width="2.4" fill="none"/><path d="M42 65q8 9 16 0q-8-4-16 0" fill="#d21f45"/><circle cx="28" cy="66" r="4" fill="#ffd54a"/><circle cx="72" cy="66" r="4" fill="#ffd54a"/>`],
    Grandpa: ['#c9c2e6', body('#4a6b3c') + head('#eec29a', '#d8a67c') + `<path d="M27 50q-5-8 1-15M73 50q5-8-1-15" stroke="#eeeef0" stroke-width="7" stroke-linecap="round" fill="none"/>` + eyes() + `<path d="M34 47q7-5 12 0M54 47q7-5 12 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M50 62q-12-3-16 7q10 3 16-3q6 6 16 3q-4-10-16-7" fill="#fff"/><path d="M45 72q5 5 10 0" fill="#8b2a1c"/>`],
  };
  const face = n => `<svg class="face" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="${FACE[n][0]}"/>${FACE[n][1]}</svg>`;
  // One picture and one colour per action, the same whoever plays it.
  const ACT = {
    more: ['#2c7a3f', '<path d="M3 12h18a9 8 0 0 1-18 0z" fill="#fff"/><path d="M12 1.5v8M8 5.5h8"/>'],
    no: ['#b3201f', '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>'],
    you: ['#a84a00', '<path d="M3 12h16M13 5.5l6.5 6.5-6.5 6.5"/>'],
    wed: ['#b0246e', '<path d="M8 8.5a4.2 4.2 0 1 1 6.2 3.7q-2.2 1.2-2.2 3.3"/><path d="M12 20.3v.2"/>'],
    spin: ['#1c5fa8', '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M18.5 1.8v5h-5"/>'],
    phone: ['#0b6f73', '<path d="M12 2.5l8 3v6q0 7-8 10.3q-8-3.3-8-10.300v-6z" fill="#fff"/>'],
    age: ['#6a3fa0', '<path d="M3.5 9.500h4l6-5v15l-6-5h-4z" fill="#fff"/><path d="M17.5 8q3 4 0 8"/>'],
    bill: ['#7d5a00', '<path d="M5 2.500h14v19l-2.8-2-2.1 2-2.1-2-2.1 2-2.1-2-2.8 2z"/><path d="M9 8h6M9 12.500h6"/>'],
    pack: ['#6b4a35', '<path d="M4 9h16l-2 12h-12z" fill="#fff"/><path d="M8 9q0-6 4-6t4 6"/>'],
  };
  const act = c => `<svg class="ai" viewBox="0 0 24 24" aria-hidden="true" style="background:${ACT[c][0]}" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><g transform="translate(3.6 3.6) scale(.7)">${ACT[c][1]}</g></svg>`;
  root.ART = { dish, bowl, face, act, tint: c => ACT[c][0] };
})(window);
