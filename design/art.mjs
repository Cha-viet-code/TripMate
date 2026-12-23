/**
 * Nguồn SVG của logo và hình minh hoạ TripMate.
 * Bảng màu: navy #1B365D · primary #005A9C · sky #60C1E5 · mist #A0E0EF.
 * Xuất PNG bằng: npm run assets (xem scripts/render-assets.mjs).
 */

const NAVY = '#1B365D';
const PRIMARY = '#005A9C';
const SKY = '#60C1E5';
const MIST = '#A0E0EF';
const SOFT = '#E6F6FB';

/** Phần hình trên nền 1024×1024: đường bay nét đứt, máy bay giấy, ghim địa điểm. */
const mark = `
  <path d="M170 800 C 170 560 360 330 640 300" fill="none" stroke="${SKY}" stroke-width="22"
        stroke-linecap="round" stroke-dasharray="2 54"/>
  <g transform="translate(700 278) rotate(-18)">
    <path d="M-70 10 L 110 -60 L 30 90 L 10 30 Z" fill="${MIST}"/>
    <path d="M10 30 L 110 -60 L 30 90 Z" fill="${SKY}"/>
  </g>
  <path d="M512 232 C 392 232 300 324 300 444 C 300 598 512 800 512 800 C 512 800 724 598 724 444
           C 724 324 632 232 512 232 Z" fill="#FFFFFF"/>
  <circle cx="512" cy="444" r="96" fill="${SKY}"/>
  <circle cx="512" cy="444" r="44" fill="${NAVY}"/>`;

const gradient = `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${PRIMARY}"/>
      <stop offset="1" stop-color="${NAVY}"/>
    </linearGradient>
  </defs>`;

const svg = (w, h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`;

/** iOS: hình vuông kín, hệ điều hành tự bo góc. */
export const iconSquare = svg(1024, 1024, `${gradient}<rect width="1024" height="1024" fill="url(#bg)"/>${mark}`);

/** Android ic_launcher: bo góc, nền trong suốt ở góc. */
export const iconRounded = svg(1024, 1024, `${gradient}<rect x="40" y="40" width="944" height="944" rx="220" fill="url(#bg)"/>
  <g transform="translate(40 40) scale(0.921875)">${mark}</g>`);

/** Android ic_launcher_round. */
export const iconRound = svg(1024, 1024, `${gradient}<circle cx="512" cy="512" r="480" fill="url(#bg)"/>
  <g transform="translate(92 92) scale(0.8203)">${mark}</g>`);

/** Logo trong app (màn đăng nhập), nền bo góc. */
export const logo = iconRounded;

// ---------- Hình minh hoạ 480×360, nền trong suốt ----------

const blob = `<ellipse cx="240" cy="200" rx="200" ry="140" fill="${SOFT}"/>`;
const ground = `<ellipse cx="240" cy="318" rx="150" ry="14" fill="${MIST}" opacity="0.6"/>`;

/** Danh sách chuyến trống: bản đồ gấp, ghim, vali. */
export const emptyTrips = svg(480, 360, `${blob}${ground}
  <path d="M110 110 L 190 85 L 270 110 L 350 85 L 350 270 L 270 295 L 190 270 L 110 295 Z" fill="#FFFFFF" stroke="${MIST}" stroke-width="4"/>
  <path d="M190 85 L 190 270 M270 110 L 270 295" stroke="${MIST}" stroke-width="4"/>
  <path d="M135 240 C 170 200 200 230 230 190 S 290 150 310 140" fill="none" stroke="${SKY}" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 16"/>
  <path d="M312 78 C 286 78 266 98 266 124 C 266 158 312 200 312 200 C 312 200 358 158 358 124 C 358 98 338 78 312 78 Z" fill="${PRIMARY}"/>
  <circle cx="312" cy="124" r="16" fill="#FFFFFF"/>
  <rect x="84" y="220" width="86" height="96" rx="14" fill="${NAVY}"/>
  <rect x="108" y="204" width="38" height="22" rx="8" fill="none" stroke="${NAVY}" stroke-width="7"/>
  <rect x="84" y="250" width="86" height="12" fill="${SKY}"/>
  <circle cx="100" cy="318" r="6" fill="${NAVY}"/><circle cx="154" cy="318" r="6" fill="${NAVY}"/>`);

/** Lịch trình trống: tờ lịch, đồng hồ, máy bay giấy. */
export const emptySchedule = svg(480, 360, `${blob}${ground}
  <rect x="120" y="80" width="220" height="230" rx="20" fill="#FFFFFF" stroke="${MIST}" stroke-width="4"/>
  <path d="M120 100 A 20 20 0 0 1 140 80 L 320 80 A 20 20 0 0 1 340 100 L 340 136 L 120 136 Z" fill="${PRIMARY}"/>
  <rect x="160" y="62" width="14" height="40" rx="7" fill="${NAVY}"/>
  <rect x="286" y="62" width="14" height="40" rx="7" fill="${NAVY}"/>
  ${[0, 1, 2, 3].map(c => [0, 1, 2].map(r =>
    `<rect x="${146 + c * 46}" y="${158 + r * 44}" width="30" height="28" rx="6" fill="${c === 1 && r === 1 ? SKY : SOFT}"/>`).join('')).join('')}
  <circle cx="340" cy="280" r="44" fill="${NAVY}"/>
  <circle cx="340" cy="280" r="34" fill="#FFFFFF"/>
  <path d="M340 258 L 340 282 L 356 292" stroke="${NAVY}" stroke-width="6" stroke-linecap="round" fill="none"/>
  <g transform="translate(372 96) rotate(-18)">
    <path d="M-34 5 L 54 -30 L 15 44 L 5 15 Z" fill="${MIST}"/>
    <path d="M5 15 L 54 -30 L 15 44 Z" fill="${SKY}"/>
  </g>`);

/** Chi tiêu trống: ví, đồng xu, hoá đơn. */
export const emptyExpenses = svg(480, 360, `${blob}${ground}
  <path d="M250 70 L 340 70 L 340 210 L 328 200 L 316 210 L 304 200 L 292 210 L 280 200 L 268 210 L 256 200 L 250 205 Z" fill="#FFFFFF" stroke="${MIST}" stroke-width="4"/>
  <rect x="266" y="96" width="58" height="8" rx="4" fill="${MIST}"/>
  <rect x="266" y="120" width="44" height="8" rx="4" fill="${MIST}"/>
  <rect x="266" y="144" width="52" height="8" rx="4" fill="${SKY}"/>
  <rect x="110" y="150" width="230" height="160" rx="24" fill="${PRIMARY}"/>
  <rect x="110" y="150" width="230" height="42" rx="21" fill="${NAVY}"/>
  <rect x="270" y="210" width="90" height="56" rx="18" fill="${NAVY}"/>
  <circle cx="300" cy="238" r="12" fill="${MIST}"/>
  <circle cx="380" cy="292" r="26" fill="${SKY}"/><circle cx="380" cy="292" r="16" fill="none" stroke="#FFFFFF" stroke-width="4"/>
  <circle cx="414" cy="262" r="20" fill="${MIST}"/><circle cx="414" cy="262" r="11" fill="none" stroke="#FFFFFF" stroke-width="4"/>`);

/** Màn đăng nhập: núi, biển, mặt trời, máy bay; đặt trên nền navy. */
export const authHero = svg(480, 200, `
  <circle cx="380" cy="70" r="34" fill="${SKY}" opacity="0.9"/>
  <path d="M0 160 L 90 80 L 150 130 L 230 50 L 330 150 L 380 120 L 480 170 L 480 200 L 0 200 Z" fill="${PRIMARY}"/>
  <path d="M230 50 L 262 82 L 246 78 L 230 92 L 214 80 L 200 84 Z" fill="${MIST}" opacity="0.9"/>
  <path d="M0 170 C 80 150 160 190 240 172 S 400 150 480 172 L 480 200 L 0 200 Z" fill="${SKY}" opacity="0.55"/>
  <path d="M60 70 C 120 40 180 50 230 42" fill="none" stroke="${MIST}" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/>
  <g transform="translate(250 40) rotate(-12)">
    <path d="M-20 3 L 32 -18 L 9 26 L 3 9 Z" fill="#FFFFFF"/>
    <path d="M3 9 L 32 -18 L 9 26 Z" fill="${MIST}"/>
  </g>`);

// ---------- Ảnh bìa điểm đến 720×440, phủ kín nền ----------
// Phần dưới tối dần sang navy để chữ trắng đặt trên ảnh luôn đọc được.

const sky = (id, top, bottom) => `
  <defs>
    <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/>
    </linearGradient>
    <linearGradient id="${id}-fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${NAVY}" stop-opacity="0"/>
      <stop offset="0.55" stop-color="${NAVY}" stop-opacity="0.72"/>
      <stop offset="1" stop-color="${NAVY}" stop-opacity="0.94"/>
    </linearGradient>
    <linearGradient id="${id}-top" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${NAVY}" stop-opacity="0.6"/><stop offset="1" stop-color="${NAVY}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="720" height="440" fill="url(#${id})"/>`;
const fade = id => `<rect y="170" width="720" height="270" fill="url(#${id}-fade)"/>`;
/** Tối nhẹ ở mép trên để giờ và pin màu trắng vẫn rõ khi ảnh tràn lên thanh trạng thái. */
const topShade = id => `<rect width="720" height="110" fill="url(#${id}-top)"/>`;
const cloud = (x, y, s, o = 0.85) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 30 a22 22 0 0 1 24 -22 a30 30 0 0 1 56 -4 a24 24 0 0 1 38 26 z" fill="#FFFFFF" opacity="${o}"/>`;
const plane = (x, y, s) => `<g transform="translate(${x} ${y}) rotate(-12) scale(${s})">
    <path d="M-20 3 L 32 -18 L 9 26 L 3 9 Z" fill="#FFFFFF"/><path d="M3 9 L 32 -18 L 9 26 Z" fill="${MIST}"/></g>`;

/** Biển: mặt trời, đảo, thuyền buồm, hàng dừa. */
export const coverSea = svg(720, 440, `${sky('sea', SKY, SOFT)}
  <circle cx="360" cy="120" r="46" fill="#FFFFFF" opacity="0.92"/>
  <circle cx="360" cy="120" r="70" fill="#FFFFFF" opacity="0.25"/>
  ${cloud(90, 60, 1)}${cloud(530, 84, 0.8, 0.7)}
  <path d="M0 210 C 60 150 120 160 170 200 S 260 190 300 214 L 0 214 Z" fill="${PRIMARY}" opacity="0.55"/>
  <path d="M430 214 C 480 150 540 130 600 170 S 690 180 720 168 L 720 214 Z" fill="${PRIMARY}" opacity="0.7"/>
  <rect y="210" width="720" height="230" fill="${PRIMARY}"/>
  <path d="M0 236 C 90 222 160 250 250 236 S 430 222 520 238 S 660 246 720 232 L 720 290 L 0 290 Z" fill="${SKY}" opacity="0.5"/>
  <path d="M310 222 L 390 222 L 376 238 L 324 238 Z" fill="${NAVY}"/>
  <path d="M348 216 L 348 150 L 306 216 Z" fill="#FFFFFF"/><path d="M354 216 L 354 162 L 388 216 Z" fill="${MIST}"/>
  <path d="M612 300 C 622 230 620 180 604 128" fill="none" stroke="${NAVY}" stroke-width="11" stroke-linecap="round"/>
  <g fill="none" stroke="${NAVY}" stroke-width="13" stroke-linecap="round">
    <path d="M604 128 C 574 98 540 104 520 128"/><path d="M604 128 C 582 126 560 142 552 168"/>
    <path d="M604 128 C 632 94 668 100 688 126"/><path d="M604 128 C 630 124 650 144 656 170"/>
    <path d="M604 128 C 600 100 610 84 626 74"/></g>
  ${topShade('sea')}${fade('sea')}`);

/** Núi: các lớp núi, ruộng bậc thang, thông. */
export const coverMountain = svg(720, 440, `${sky('mount', MIST, SOFT)}
  <circle cx="540" cy="92" r="40" fill="#FFFFFF" opacity="0.9"/>
  ${cloud(70, 70, 1.1)}${cloud(390, 50, 0.7, 0.7)}
  <path d="M0 230 L 110 110 L 190 180 L 330 60 L 470 200 L 580 120 L 720 230 L 720 440 L 0 440 Z" fill="${SKY}"/>
  <path d="M330 60 L 376 106 L 352 100 L 332 120 L 308 104 L 286 98 Z" fill="#FFFFFF" opacity="0.92"/>
  <path d="M110 110 L 136 134 L 112 132 L 92 142 L 86 136 Z" fill="#FFFFFF" opacity="0.92"/>
  <path d="M0 280 L 130 190 L 250 260 L 420 170 L 560 250 L 720 180 L 720 440 L 0 440 Z" fill="${PRIMARY}"/>
  <path d="M0 300 C 120 250 240 280 360 262 S 600 230 720 270 L 720 440 L 0 440 Z" fill="${NAVY}" opacity="0.75"/>
  <g fill="none" stroke="${MIST}" stroke-width="4" opacity="0.6">
    <path d="M0 316 C 120 268 240 298 360 280 S 600 250 720 288"/>
    <path d="M0 336 C 120 290 240 320 360 302 S 600 274 720 310"/></g>
  <g fill="${NAVY}">
    ${[[70, 268, 1], [112, 272, 0.75], [612, 250, 1.05], [660, 258, 0.8]].map(([x, y, s]) =>
      `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -80 L 22 -44 L 12 -44 L 30 -14 L 16 -14 L 34 18 L -34 18 L -16 -14 L -30 -14 L -12 -44 L -22 -44 Z"/>`).join('')}</g>
  ${topShade('mount')}${fade('mount')}`);

/** Thành phố: mái ngói, tháp chùa, nhà cao tầng, đèn lồng. */
export const coverCity = svg(720, 440, `${sky('city', '#8FD3EE', SOFT)}
  <circle cx="170" cy="100" r="40" fill="#FFFFFF" opacity="0.9"/>
  ${cloud(270, 60, 0.9)}${cloud(560, 60, 0.9, 0.75)}
  <g fill="${SKY}"><rect x="30" y="150" width="70" height="200"/><rect x="120" y="180" width="60" height="180"/>
    <rect x="440" y="120" width="64" height="230"/><rect x="600" y="140" width="80" height="220"/></g>
  <g fill="${PRIMARY}"><rect x="76" y="200" width="70" height="200"/><rect x="510" y="90" width="58" height="300"/>
    <rect x="534" y="56" width="10" height="40"/><rect x="640" y="210" width="80" height="200"/></g>
  <g fill="#FFFFFF" opacity="0.55">${[0, 1, 2, 3, 4].map(r => [0, 1].map(c =>
    `<rect x="${522 + c * 20}" y="${108 + r * 28}" width="12" height="14" rx="2"/>`).join('')).join('')}
    ${[0, 1, 2].map(r => [0, 1].map(c => `<rect x="${90 + c * 24}" y="${216 + r * 28}" width="14" height="14" rx="2"/>`).join('')).join('')}</g>
  <g fill="${NAVY}">
    <rect x="316" y="70" width="8" height="34" rx="4"/>
    ${[[0, 58, 100], [1, 76, 146], [2, 94, 192], [3, 112, 238]].map(([, w, y]) =>
      `<path d="M${320 - w} ${y + 16} C ${320 - w * 0.6} ${y + 12} ${320 - w * 0.4} ${y + 6} ${320 - w * 0.3} ${y} L ${320 + w * 0.3} ${y} C ${320 + w * 0.4} ${y + 6} ${320 + w * 0.6} ${y + 12} ${320 + w} ${y + 16} Z"/>
       <rect x="${320 - w * 0.58}" y="${y + 16}" width="${w * 1.16}" height="32" fill="${PRIMARY}"/>`).join('')}</g>
  <path d="M0 322 C 160 300 300 326 440 312 S 640 304 720 318 L 720 440 L 0 440 Z" fill="${NAVY}"/>
  <rect x="255" y="286" width="130" height="40" fill="${NAVY}"/>
  <path d="M0 40 C 110 84 210 74 300 20" fill="none" stroke="${NAVY}" stroke-width="3" opacity="0.6"/>
  ${[[70, 66], [150, 74], [226, 56]].map(([x, y]) =>
    `<ellipse cx="${x}" cy="${y + 20}" rx="17" ry="20" fill="${PRIMARY}"/><rect x="${x - 7}" y="${y - 3}" width="14" height="6" rx="2" fill="${NAVY}"/><rect x="${x - 7}" y="${y + 38}" width="14" height="6" rx="2" fill="${NAVY}"/>`).join('')}
  ${topShade('city')}${fade('city')}`);

/** Ảnh nền đầu trang (đăng nhập, danh sách chuyến): vịnh đá và máy bay. */
export const coverHero = svg(720, 440, `${sky('hero', PRIMARY, SKY)}
  <circle cx="556" cy="120" r="44" fill="#FFFFFF" opacity="0.9"/><circle cx="556" cy="120" r="72" fill="#FFFFFF" opacity="0.18"/>
  ${cloud(420, 60, 0.9, 0.55)}${cloud(60, 110, 0.8, 0.4)}
  <path d="M150 130 C 230 70 330 70 400 104" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-dasharray="2 14" stroke-linecap="round" opacity="0.8"/>
  ${plane(430, 112, 1.3)}
  <path d="M0 280 L 0 200 C 30 170 60 176 76 206 C 92 150 150 140 168 200 L 176 280 Z" fill="${SKY}"/>
  <path d="M520 280 C 524 200 560 170 590 196 C 610 150 660 150 676 196 C 700 180 716 190 720 200 L 720 280 Z" fill="${SKY}"/>
  <path d="M190 290 C 196 220 226 190 256 214 C 270 180 316 184 324 232 L 332 290 Z" fill="${PRIMARY}"/>
  <path d="M590 300 C 598 236 640 220 660 250 C 680 226 712 236 720 260 L 720 300 Z" fill="${PRIMARY}"/>
  <rect y="278" width="720" height="162" fill="${PRIMARY}"/>
  <path d="M0 290 C 100 276 200 304 320 290 S 560 278 720 294 L 720 330 L 0 330 Z" fill="${SKY}" opacity="0.4"/>
  <path d="M408 288 L 484 288 L 472 304 L 420 304 Z" fill="${NAVY}"/>
  <path d="M424 284 C 420 254 426 236 440 222 L 446 284 Z" fill="#FFFFFF"/><path d="M450 284 C 448 252 456 238 470 230 L 474 284 Z" fill="${MIST}"/>
  ${fade('hero')}`);

// ---------- Icon nét 24×24, màu trắng; app đổi màu bằng tintColor ----------

const line = d => svg(24, 24,
  `<g fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</g>`);

export const icons = {
  pin: line('<path d="M12 21.5C8 17.5 5 14 5 10a7 7 0 0 1 14 0c0 4-3 7.500-7 11.500z"/><circle cx="12" cy="10" r="2.500"/>'),
  calendar: line('<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 2.500v4M16 2.500v4"/>'),
  clock: line('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>'),
  users: line('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20c0-3.600 2.900-6 6.500-6s6.500 2.400 6.500 6M16 4.800a3.500 3.500 0 0 1 0 6.400M18.500 14.600c1.900.9 3 2.800 3 5.400"/>'),
  wallet: line('<path d="M18 7V5.500A1.500 1.500 0 0 0 16.500 4H6a2.500 2.500 0 0 0 0 5h12.500A1.500 1.500 0 0 1 20 10.500v8a1.500 1.500 0 0 1-1.500 1.500H6A2.500 2.500 0 0 1 3.500 17.500v-11"/><path d="M16 14.500h.01"/>'),
  sparkle: line('<path d="M11 4l1.800 5.200L18 11l-5.200 1.800L11 18l-1.800-5.200L4 11l5.200-1.800z"/><path d="M19 3v4M17 5h4M19.500 17.500v3M18 19h3"/>'),
  plus: line('<path d="M12 5v14M5 12h14"/>'),
  minus: line('<path d="M5 12h14"/>'),
  close: line('<path d="M6 6l12 12M18 6L6 18"/>'),
  check: line('<path d="M5 12.500l4.500 4.500L19 7.500"/>'),
  back: line('<path d="M15 5l-7 7 7 7"/>'),
  forward: line('<path d="M9 5l7 7-7 7"/>'),
  logout: line('<path d="M10 4H6.500A2.500 2.500 0 0 0 4 6.500v11A2.500 2.500 0 0 0 6.500 20H10M15 8l4 4-4 4M19 12H9.500"/>'),
  bell: line('<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6.500 2 6.500H4S6 15 6 10zM10 20a2.200 2.200 0 0 0 4 0"/>'),
  food: line('<path d="M4 11h16a8 8 0 0 1-5 7.400V20H9v-1.600A8 8 0 0 1 4 11zM9 7.500c0-1.500 1.500-1.500 1.500-3M13.500 7.500c0-1.500 1.500-1.500 1.500-3"/>'),
  car: line('<path d="M5 11l1.600-4.200A2 2 0 0 1 8.500 5.500h7a2 2 0 0 1 1.900 1.300L19 11M3.500 17v-3.500A2.500 2.500 0 0 1 6 11h12a2.500 2.500 0 0 1 2.500 2.500V17zM6 17v2M18 17v2M7 14h.01M17 14h.01"/>'),
  bed: line('<path d="M3 19V6M3 16h18v3M21 16v-2.500A3.500 3.500 0 0 0 17.500 10H11v6"/><circle cx="7" cy="11.500" r="1.800"/>'),
  camera: line('<path d="M4 8h3.500L9 5.500h6L16.500 8H20a1 1 0 0 1 1 1v9.500a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.500" r="3.500"/>'),
  tag: line('<path d="M12.500 3.500H20a.5.5 0 0 1 .5.500v7.500L12 20a2 2 0 0 1-2.800 0L4 14.800A2 2 0 0 1 4 12zM16.200 7.800h.01"/>'),
  suitcase: line('<rect x="4" y="7.500" width="16" height="12.500" rx="2.500"/><path d="M9 7.500V5a1.500 1.500 0 0 1 1.500-1.500h3A1.500 1.500 0 0 1 15 5v2.500M9 11v5.500M15 11v5.500"/>'),
};
