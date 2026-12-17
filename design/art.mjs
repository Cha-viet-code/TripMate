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
