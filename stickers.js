'use strict';

// All artwork is in a 100-unit square. The white stroke sits behind the ink
// so the cut edge stays readable over colored cards and the dotted board.
const stickerLibrary = (() => {
  const ink = '#27243e', white = '#ffffff', paper = '#fffbee';
  const yellow = '#ffdb42', amber = '#ff9b35', pink = '#ff7b9f', red = '#ff535c';
  const blue = '#79d8ff', ocean = '#4091f8', green = '#70e5a4', teal = '#14bc95';
  const purple = '#ba99ff', plum = '#9262ed';
  const path = (d, fill = 'none', width = 3.5, stroke = ink) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const paint = (d, fill) => path(d, fill, 0);
  const line = (d, color = ink, width = 3) => path(d, 'none', width, color);
  const oval = (x, y, rx, ry = rx, fill = ink) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
  const cut = d => path(d, white, 11, white);
  const shine = (x, y, size = 1, color = yellow) => {
    const star = 'M0 -9Q1 -1 7 0Q1 1 0 9Q-1 1 -7 0Q-1 -1 0 -9Z';
    return `<g transform="translate(${x} ${y}) scale(${size})">${cut(star)}${path(star, color, 2.6)}</g>`;
  };
  const face = (x, y, scale = 1) => `<g transform="translate(${x} ${y}) scale(${scale})">
    ${oval(-12,0,2.9,4.3)}${oval(12,0,2.9,4.3)}
    ${oval(-17,6,4,2.4,pink)}${oval(17,6,4,2.4,pink)}
    ${line('M-5 5Q0 12 5 5',ink,3.4)}</g>`;
  const art = (name, d, color, details, angle = 0, extras = '') => ({
    name, svg: `<g transform="rotate(${angle} 50 50)">${cut(d)}${path(d,color,0)}${details}${line(d,ink,3.6)}</g>${extras}`
  });

  return {
    smile: art('ยิ้มแฉ่ง', 'M88 50A38 38 0 1 1 12 50A38 38 0 1 1 88 50Z', yellow,
      paint('M14 62A38 38 0 1 0 85 35Q87 64 61 75Q37 84 14 62Z',amber) +
      line('M24 38Q27 29 37 24',paper,5) + oval(40,43,3.8,7) + oval(62,43,3.8,7) +
      oval(30,54,5,3.4,pink) + oval(71,54,5,3.4,pink) +
      path('M36 57Q51 62 66 57C63 77 39 77 36 57Z',ink,2) +
      paint('M42 65Q50 60 60 65Q51 75 42 65Z',red), -9, shine(84,20,.9)),

    heart: art('ถูกใจ', 'M50 87Q7 59 10 35C12 12 39 9 50 29C65 8 91 15 91 38Q91 61 50 87Z', pink,
      paint('M88 25C93 51 57 76 40 80L50 87Q103 54 88 25Z',red) +
      line('M21 36Q21 28 31 26',paper,5) + face(51,48,1.15), 7, shine(13,71,.82)),

    star: art('เยี่ยมมาก', 'M45 15Q50 5 55 15L66 35L86 38Q97 39 89 48L74 63L76 83Q77 93 67 87L50 78L30 86Q21 90 23 80L26 60L11 44Q5 35 16 35L36 33Z', yellow,
      paint('M89 40L65 59L68 77L51 70L24 83Q23 91 34 84L50 78L72 89Q77 89 76 81L74 63L90 47Q94 42 89 40Z',amber) +
      line('M42 35L49 21',paper,4.4) + face(50,52,1.02), -9, shine(75,17,.8,pink)),

    frog: art('พร้อมเรียน', 'M17 45C7 13 39 8 47 27H54C64 7 94 16 84 46C104 82 70 86 50 86S-1 80 17 45Z', '#a4eb68',
      paint('M12 59C19 85 82 83 89 58Q94 86 50 86Q8 86 12 59Z','#5fce75') +
      oval(31,35,10,11,paper) + oval(69,35,10,11,paper) + oval(33,36,4,6) + oval(67,36,4,6) +
      oval(24,57,6,4,pink) + oval(76,57,6,4,pink) +
      line('M34 56Q43 65 50 56Q56 65 66 56',ink,3.7) + oval(47,45,1.4) + oval(54,45,1.4), 6),

    cloud: art('พักสักนิด', 'M26 75C6 75 2 44 24 40C24 12 61 7 68 33Q85 31 85 49C98 56 92 74 77 74Z', paper,
      paint('M10 53Q17 67 31 66H75Q87 67 91 58Q94 74 77 74L26 75Q8 73 10 53Z',blue) +
      line('M31 52Q37 59 43 52M56 52Q62 59 68 52',ink,3.6) + oval(49.5,61,3,4) +
      oval(26,60,4,2.5,pink) + oval(74,60,4,2.5,pink), -5,
      cut('M68 17H80L68 30H80M84 9H91L84 17H91') + line('M68 17H80L68 30H80M84 9H91L84 17H91',plum,3.6)),

    check: art('ถูกต้อง', 'M11 50L22 38Q26 34 30 39L42 52L72 17Q76 11 81 16L91 26Q94 29 90 34L49 83Q43 90 37 83L11 57Q8 54 11 50Z', green,
      paint('M10 53L43 77L90 25Q95 29 88 36L48 84Q43 91 35 81Z',teal) +
      line('M23 48L33 58M54 50L75 26',paper,4), 1, shine(23,21,.78)),

    arrow: art('ดูตรงนี้', 'M11 79C18 45 32 34 58 35L56 16Q56 9 62 14L91 43Q94 47 89 50L56 74Q49 78 51 69L54 56Q32 55 17 82Q9 91 11 79Z', pink,
      paint('M11 82C25 50 45 45 61 48L58 65L90 42Q94 47 89 50L56 74Q49 78 51 69L54 56Q33 54 17 82Q10 89 11 82Z',red) +
      line('M31 49Q39 41 52 41M64 25L72 33',paper,4), 7),

    question: art('มีคำถาม', 'M23 30C25 4 79 2 78 33Q78 48 63 55Q58 57 58 63Q57 68 50 68L41 67Q36 65 37 59Q38 47 51 40C65 29 47 23 42 34Q40 39 35 37L26 35Q22 34 23 30ZM57 82A10 10 0 1 1 37 82A10 10 0 1 1 57 82Z', purple,
      paint('M68 17Q89 42 53 54L50 68Q59 68 59 60Q60 56 69 51Q87 34 68 17ZM38 84Q50 90 57 78Q59 90 48 92Q40 92 38 84Z',plum) +
      line('M33 27Q39 19 50 19',paper,4.4), 9, shine(19,56,.92,blue)),

    alert: art('สำคัญ', 'M29 21Q29 10 39 10H61Q71 11 69 22L58 59Q57 64 51 64H44Q38 64 37 58ZM58 81A11 11 0 1 1 36 81A11 11 0 1 1 58 81Z', '#ff7060',
      paint('M62 11L47 64Q56 66 58 60L69 20Q70 12 62 11ZM36 80Q48 89 57 77Q60 92 47 92Q38 92 36 80Z',red) +
      line('M39 20L42 38',paper,5), 12,
      shine(79,54,.85) + shine(21,37,.69,blue)),

    bolt: art('เต็มพลัง', 'M46 11H76Q81 11 77 17L55 44L78 43Q86 44 80 50L31 90Q24 95 27 86L40 59H20Q14 59 17 53L40 15Q42 11 46 11Z', yellow,
      paint('M30 88L66 49L82 46L81 50L31 90ZM54 44H46L67 11H78ZM16 56L43 53L40 59H20Z',amber) +
      line('M33 40L45 20H55',paper,4), -5, shine(79,73,.95,pink)),

    pencil: art('จดไว้', 'M12 86L18 60L68 11Q73 6 79 12L89 22Q94 28 89 33L39 82L15 89Q11 90 12 86Z', yellow,
      paint('M38 82L88 32L80 24L30 74Z',amber) +
      path('M18 60L28 62L30 71L38 73L39 82L13 89Z','#ffe1b0',3) +
      paint('M15 75L26 86L13 89Z',ink) +
      path('M57 22L68 11Q73 6 79 12L89 22Q94 28 89 33L78 44Z',pink,3) +
      path('M51 28L59 20L80 42L72 50Z',blue,3) +
      line('M69 19L73 15M31 52L49 35',paper,4), 0, shine(23,28,.94,blue) + shine(74,70,.73)),

    books: art('อ่านหนังสือ', 'M20 16H78Q86 16 86 26V36Q86 42 80 43H83Q91 43 91 52V59Q91 67 82 67H77V88H18Q9 88 9 78V73Q9 65 17 65H25V42H20Z', paper,
      paint('M10 72Q10 65 18 65H77V71H25Q14 77 25 83H77V88H17Q9 88 10 72Z',ocean) +
      paint('M20 16H78Q86 16 86 27V36Q86 42 80 43H20V36H70Q79 29 70 23H20Z',red) +
      paint('M25 43H84Q92 45 91 55Q91 67 82 67H25V61H76Q85 55 76 49H25Z',green) +
      line('M20 23H70Q79 29 70 36H20M25 43H80M25 49H76Q85 55 76 61H25M25 66H80M77 71H25Q14 77 25 83H77',ink,2.3) +
      path('M37 29H50V51L43 46L37 51Z',yellow,2.6), -7),

    grade: art('คะแนน A+', 'M23 11H65L83 30V84Q83 90 77 90H23Q17 90 17 84V17Q17 11 23 11Z',paper,
      paint('M18 82H74L83 32V89H19Z','#d8ecff') +
      path('M65 11L83 30H69Q65 30 65 26Z',blue,3) +
      line('M29 58L41 28L52 58M34 47H48M55 42H71M63 34V50',red,5) +
      line('M29 71Q48 65 68 66',red,4), -10, shine(78,76,1.11)),

    idea: art('ไอเดีย', 'M24 41A26 26 0 1 1 76 41Q76 51 67 61Q62 66 62 73V79Q62 85 57 85Q54 94 46 91Q42 90 42 85Q37 85 37 79V72Q37 65 31 58Q24 50 24 41Z', yellow,
      paint('M65 20Q83 50 49 64L47 73H62Q62 66 70 58Q84 37 65 20Z',amber) +
      line('M33 36Q35 28 43 25',paper,4.4) +
      line('M46 72L40 48Q49 54 59 48L54 72',ink,3.2) +
      path('M37 71H62V81L57 85H42L37 81Z',blue,3.2) + line('M38 78H62',ink,2.4), 1,
      cut('M9 39L15 40M16 16L23 22M77 22L84 15M85 40L92 39') +
      line('M9 39L15 40M16 16L23 22M77 22L84 15M85 40L92 39',ink,4)),

    flask: art('ทดลอง', 'M36 11H64Q71 15 65 22H62V41L84 76Q91 89 75 89H25Q9 89 16 76L38 41V22H35Q29 15 36 11Z', '#e6faff',
      path('M16 76L30 53C50 42 52 69 72 56L84 76Q91 89 75 89H25Q9 89 16 76Z',green,3) +
      paint('M15 78Q41 87 79 72L86 82L80 89H24Q15 89 15 78Z',teal) +
      line('M35 22H65M53 32H62M55 41H62',ink,3) +
      oval(44,44,3,3,teal) + oval(52,51,2,2,teal) + oval(31,63,3,3,paper) +
      face(50,70,.88), 8, shine(17,39,.85,purple)),

    plane: art('ส่งต่อ', 'M10 36L87 14Q94 12 91 21L65 86Q62 92 57 86L42 69L28 80Q24 83 24 76L26 53L9 42Q5 39 10 36Z',blue,
      path('M26 53L89 15L35 61L24 78Z',ocean,3) +
      path('M35 61L42 69L24 79Z',purple,3) +
      path('M10 36L88 14L26 53L9 42Q5 39 10 36Z',paper,3) +
      line('M35 61L58 86',ink,3) + line('M49 58L68 42',paper,4), 0),

    rocket: art('ไปต่อ', 'M44 35Q61 11 88 11Q89 38 66 56Q70 77 49 87L44 65L33 67L32 59L10 53Q18 30 44 35Z',paper,
      paint('M39 62Q67 53 88 17Q88 59 39 66Z',blue) +
      path('M63 17Q75 11 88 11Q89 26 82 36Z',red,3) +
      path('M43 35L31 58L10 53Q20 31 43 35ZM66 56L44 65L49 87Q69 76 66 56Z',red,3) +
      path('M67 41A9 9 0 1 1 49 41A9 9 0 1 1 67 41Z',blue,3.4) + oval(55,38,2.4,2.4,white), 0,
      cut('M26 66Q13 68 11 89Q30 88 35 75Z') +
      path('M26 66Q13 68 11 89Q30 88 35 75Z',amber,3.2) + paint('M25 70L18 82L31 75Z',yellow) + shine(24,18,.75)),

    apple: art('แอปเปิล', 'M49 33C13 12 1 60 25 84Q35 94 50 86Q67 94 77 81C99 50 80 14 49 33Z', '#ff6369',
      paint('M17 66Q38 98 71 71Q83 61 81 38Q95 61 74 84Q65 95 50 86Q27 99 17 66Z','#e63e52') +
      line('M25 49Q27 41 34 40',paper,4.3) + face(51,59,1.1), 0,
      cut('M50 34Q54 8 78 9Q75 29 50 29M49 34Q48 21 38 16') +
      path('M50 29Q54 8 78 9Q75 29 50 29Z',green,3.3) + line('M49 34Q48 21 38 16',ink,4.4)),

    trophy: art('สำเร็จแล้ว', 'M25 15H75V22H90Q94 53 70 53Q66 62 56 66V74H65Q71 74 71 80V88H29V80Q29 74 35 74H44V66Q34 62 30 53Q6 53 10 22H25Z',yellow,
      paint('M27 47Q61 70 65 15H75V21H90L86 42L70 53Q66 62 56 66V74H45V65Q33 63 27 47Z',amber) +
      path('M25 29H17Q18 43 28 45ZM75 29H83Q82 43 72 45Z',white,3) +
      path('M29 88V78Q29 74 35 74H65Q71 74 71 80V88Z',purple,3) +
      line('M25 22Q25 44 30 53M75 22Q75 44 70 53',ink,3) +
      path('M50 24L54 34L65 35L57 43L59 53L50 48L41 53L43 43L35 35L46 34Z',paper,3), -6),

    plant: art('เติบโต', 'M48 43C31 49 14 35 16 16Q47 15 48 43M52 38Q52 10 84 10Q84 37 52 38Z',green,
      paint('M16 16Q27 39 48 43Q20 48 16 16ZM52 38Q76 31 84 10Q83 42 52 38Z',teal), 0,
      cut('M50 54V39M21 51H79V62H73L69 84Q68 90 63 90H37Q32 90 31 84L27 62H21Z') +
      line('M31 29L50 44V54M50 41L69 24',ink,3.4) +
      path('M21 51H79V62H73L69 84Q68 90 63 90H37Q32 90 31 84L27 62H21Z','#ff9b73') +
      line('M24 62H77') + face(50,73,.91))
  };
})();

function stickerName(key) {
  return Object.hasOwn(stickerLibrary,key) ? stickerLibrary[key].name : 'สติกเกอร์';
}

function stickerArt(key) {
  const art = stickerLibrary[key]?.svg || stickerLibrary.star.svg;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="sticker-art" width="100%" height="100%" viewBox="0 0 100 100" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${art}</svg>`;
}

function stickerPicker() {
  const choices = Object.keys(stickerLibrary).map(key =>
    `<button type="button" data-sticker="${key}">${stickerArt(key)}<span>${stickerName(key)}</span></button>`
  ).join('');
  const d = modal('สติกเกอร์', `<div class="dialog-body sticker-grid">${choices}</div>`, 'sticker-picker');
  d.addEventListener('click', e => {
    const choice = e.target.closest('button[data-sticker]');
    if (!choice) return;
    d.close();
    addSticker(choice.dataset.sticker);
  });
}
