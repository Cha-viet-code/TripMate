/**
 * Nguồn SVG của logo, ảnh bìa, hình minh hoạ và icon TripMate.
 * Bảng màu "hoàng hôn nhiệt đới", khớp src/theme.ts.
 * Xuất PNG bằng: npm run assets (xem scripts/render-assets.mjs).
 */

const INK = '#0E2E33';
const TEAL = '#00796F';
const AQUA = '#2EC4B6';
const MIST = '#BFF0E4';
const SOFT = '#E0F7F0';
const CORAL = '#FF6B4A';
const MANGO = '#FFB81C';
const PINK = '#E8408F';
const VIOLET = '#7443DB';

/** Phần hình trên nền 1024×1024: đường bay nét đứt, máy bay giấy, ghim địa điểm. */
const mark = `
  <path d="M170 800 C 170 560 360 330 640 300" fill="none" stroke="#FFE3A3" stroke-width="22"
        stroke-linecap="round" stroke-dasharray="2 54"/>
  <g transform="translate(700 278) rotate(-18)">
    <path d="M-70 10 L 110 -60 L 30 90 L 10 30 Z" fill="#FFFFFF"/>
    <path d="M10 30 L 110 -60 L 30 90 Z" fill="${MANGO}"/>
  </g>
  <path d="M512 232 C 392 232 300 324 300 444 C 300 598 512 800 512 800 C 512 800 724 598 724 444
           C 724 324 632 232 512 232 Z" fill="#FFFFFF"/>
  <circle cx="512" cy="444" r="96" fill="${MANGO}"/>
  <circle cx="512" cy="444" r="44" fill="${TEAL}"/>`;

const gradient = `
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${CORAL}"/>
      <stop offset="1" stop-color="${PINK}"/>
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
  <path d="M135 240 C 170 200 200 230 230 190 S 290 150 310 140" fill="none" stroke="${AQUA}" stroke-width="6" stroke-linecap="round" stroke-dasharray="2 16"/>
  <path d="M312 78 C 286 78 266 98 266 124 C 266 158 312 200 312 200 C 312 200 358 158 358 124 C 358 98 338 78 312 78 Z" fill="${CORAL}"/>
  <circle cx="312" cy="124" r="16" fill="#FFFFFF"/>
  <rect x="84" y="220" width="86" height="96" rx="14" fill="${VIOLET}"/>
  <rect x="108" y="204" width="38" height="22" rx="8" fill="none" stroke="${INK}" stroke-width="7"/>
  <rect x="84" y="250" width="86" height="12" fill="${MANGO}"/>
  <circle cx="100" cy="318" r="6" fill="${INK}"/><circle cx="154" cy="318" r="6" fill="${INK}"/>`);

/** Lịch trình trống: tờ lịch, đồng hồ, máy bay giấy. */
export const emptySchedule = svg(480, 360, `${blob}${ground}
  <rect x="120" y="80" width="220" height="230" rx="20" fill="#FFFFFF" stroke="${MIST}" stroke-width="4"/>
  <path d="M120 100 A 20 20 0 0 1 140 80 L 320 80 A 20 20 0 0 1 340 100 L 340 136 L 120 136 Z" fill="${PINK}"/>
  <rect x="160" y="62" width="14" height="40" rx="7" fill="${INK}"/>
  <rect x="286" y="62" width="14" height="40" rx="7" fill="${INK}"/>
  ${[0, 1, 2, 3].map(c => [0, 1, 2].map(r =>
    `<rect x="${146 + c * 46}" y="${158 + r * 44}" width="30" height="28" rx="6" fill="${c === 1 && r === 1 ? MANGO : SOFT}"/>`).join('')).join('')}
  <circle cx="340" cy="280" r="44" fill="${INK}"/>
  <circle cx="340" cy="280" r="34" fill="#FFFFFF"/>
  <path d="M340 258 L 340 282 L 356 292" stroke="${INK}" stroke-width="6" stroke-linecap="round" fill="none"/>
  <g transform="translate(372 96) rotate(-18)">
    <path d="M-34 5 L 54 -30 L 15 44 L 5 15 Z" fill="${CORAL}"/>
    <path d="M5 15 L 54 -30 L 15 44 Z" fill="${MANGO}"/>
  </g>`);

/** Chi tiêu trống: ví, đồng xu, hoá đơn. */
export const emptyExpenses = svg(480, 360, `${blob}${ground}
  <path d="M250 70 L 340 70 L 340 210 L 328 200 L 316 210 L 304 200 L 292 210 L 280 200 L 268 210 L 256 200 L 250 205 Z" fill="#FFFFFF" stroke="${MIST}" stroke-width="4"/>
  <rect x="266" y="96" width="58" height="8" rx="4" fill="${MIST}"/>
  <rect x="266" y="120" width="44" height="8" rx="4" fill="${MIST}"/>
  <rect x="266" y="144" width="52" height="8" rx="4" fill="${PINK}"/>
  <rect x="110" y="150" width="230" height="160" rx="24" fill="${TEAL}"/>
  <rect x="110" y="150" width="230" height="42" rx="21" fill="${INK}"/>
  <rect x="270" y="210" width="90" height="56" rx="18" fill="${INK}"/>
  <circle cx="300" cy="238" r="12" fill="${MIST}"/>
  <circle cx="380" cy="292" r="26" fill="${MANGO}"/><circle cx="380" cy="292" r="16" fill="none" stroke="#FFFFFF" stroke-width="4"/>
  <circle cx="414" cy="262" r="20" fill="${CORAL}"/><circle cx="414" cy="262" r="11" fill="none" stroke="#FFFFFF" stroke-width="4"/>`);

/** Màn đăng nhập: núi, biển, mặt trời, máy bay; đặt trên nền navy. */
export const authHero = svg(480, 200, `
  <circle cx="380" cy="70" r="34" fill="${MANGO}"/>
  <path d="M0 160 L 90 80 L 150 130 L 230 50 L 330 150 L 380 120 L 480 170 L 480 200 L 0 200 Z" fill="${TEAL}"/>
  <path d="M230 50 L 262 82 L 246 78 L 230 92 L 214 80 L 200 84 Z" fill="${MIST}" opacity="0.9"/>
  <path d="M0 170 C 80 150 160 190 240 172 S 400 150 480 172 L 480 200 L 0 200 Z" fill="${AQUA}" opacity="0.55"/>
  <path d="M60 70 C 120 40 180 50 230 42" fill="none" stroke="${MIST}" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/>
  <g transform="translate(250 40) rotate(-12)">
    <path d="M-20 3 L 32 -18 L 9 26 L 3 9 Z" fill="#FFFFFF"/>
    <path d="M3 9 L 32 -18 L 9 26 Z" fill="${MIST}"/>
  </g>`);

// ---------- Ảnh bìa điểm đến 720×440, phủ kín nền ----------
// Mỗi điểm đến một tông trời riêng. Chi tiết chính nằm giữa (x 190–530) vì thẻ nhỏ cắt hai bên.
// Phần dưới tối dần sang màu đậm cùng tông để chữ trắng luôn đọc được.

/** Khung chung: trời chuyển màu, cảnh, rồi lớp tối ở mép trên và nửa dưới. */
const scene = (stops, dark, body, fadeFrom = 200) => svg(720, 440, `
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      ${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('')}
    </linearGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${dark}" stop-opacity="0"/>
      <stop offset="0.42" stop-color="${dark}" stop-opacity="0.66"/>
      <stop offset="1" stop-color="${dark}" stop-opacity="0.92"/>
    </linearGradient>
    <linearGradient id="top" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${dark}" stop-opacity="0.5"/><stop offset="1" stop-color="${dark}" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="720" height="440" fill="url(#sky)"/>
  ${body}
  <rect width="720" height="100" fill="url(#top)"/>
  <rect y="${fadeFrom}" width="720" height="${440 - fadeFrom}" fill="url(#fade)"/>`);

const sun = (x, y, r, c = '#FFF1B8') => [2.1, 1.5, 1].map((k, i) =>
  `<circle cx="${x}" cy="${y}" r="${r * k}" fill="${c}" opacity="${[0.18, 0.3, 1][i]}"/>`).join('');
const cloudPath = 'M0 30 a22 22 0 0 1 24 -22 a30 30 0 0 1 56 -4 a24 24 0 0 1 38 26 z';
const cloud = (x, y, s, c = '#FFFFFF', o = 0.85) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="${cloudPath}" fill="${c}" opacity="${o}"/>`;
const palm = (x, y, s, flip, c) => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})" fill="none" stroke="${c}" stroke-linecap="round">
    <path d="M0 0 C 12 -70 8 -120 -10 -170" stroke-width="12"/>
    <g stroke-width="13"><path d="M-10 -170 C -40 -200 -74 -194 -94 -170"/><path d="M-10 -170 C -34 -172 -56 -156 -64 -130"/>
    <path d="M-10 -170 C 18 -204 54 -198 74 -172"/><path d="M-10 -170 C 16 -174 36 -154 42 -128"/><path d="M-10 -170 C -14 -198 -4 -214 12 -224"/></g></g>`;
const pine = (x, y, s, c) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -80 L 22 -44 L 12 -44 L 30 -14 L 16 -14 L 34 18 L -34 18 L -16 -14 L -30 -14 L -12 -44 L -22 -44 Z" fill="${c}"/>`;
const lantern = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M0 -16 L 0 0 M0 46 L 0 62" stroke="${MANGO}" stroke-width="3"/><ellipse cy="22" rx="24" ry="22" fill="${c}"/>
    <path d="M-9 2 C -14 14 -14 30 -9 42 M9 2 C 14 14 14 30 9 42" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.5"/>
    <rect x="-10" y="-3" width="20" height="7" rx="3" fill="${MANGO}"/><rect x="-10" y="40" width="20" height="7" rx="3" fill="${MANGO}"/></g>`;
/** Dây đèn võng hai nhịp, mỗi nhịp 360. */
const wireY = x => Math.round(24 + 44 * (1 - (((x % 360) - 180) / 180) ** 2));
/** Mái cong hai đầu, tâm x, đỉnh y, nửa bề ngang w. */
const roof = (x, y, w, c, h = 26) =>
  `<path d="M${x - w} ${y + h - 6} C ${x - w * 0.75} ${y + h} ${x - w * 0.6} ${y + h * 0.5} ${x - w * 0.5} ${y} L ${x + w * 0.5} ${y} C ${x + w * 0.6} ${y + h * 0.5} ${x + w * 0.75} ${y + h} ${x + w} ${y + h - 6} L ${x + w * 0.9} ${y + h + 6} L ${x - w * 0.9} ${y + h + 6} Z" fill="${c}"/>`;

/** Biển (Phú Quốc, Nha Trang…): nước ngọc, thuyền buồm, dừa, ô che nắng. */
export const coverSea = scene([[0, '#0B7FC4'], [0.35, '#3CC4E8'], [0.52, '#C9F4EC']], '#04384F', `
  ${sun(300, 104, 40, '#FFE07A')}${cloud(90, 62, 1)}${cloud(500, 60, 1, '#FFFFFF', 0.75)}
  <path d="M0 214 C 50 150 110 150 160 190 S 230 196 260 214 Z" fill="#1FA37A"/>
  <path d="M440 214 C 500 140 570 130 620 172 S 700 176 720 166 L 720 214 Z" fill="#158A68"/>
  <rect y="210" width="720" height="230" fill="#0AA5B5"/>
  <path d="M0 232 C 90 218 160 246 250 232 S 430 218 520 234 S 660 242 720 228 L 720 262 L 0 262 Z" fill="#5FE0D8" opacity="0.7"/>
  <path d="M0 262 C 120 248 260 280 400 262 S 620 252 720 268 L 720 300 L 0 300 Z" fill="#0A8FB0"/>
  <path d="M330 222 L 420 222 L 404 242 L 346 242 Z" fill="${PINK}"/>
  <path d="M374 214 L 374 128 L 322 214 Z" fill="${CORAL}"/><path d="M381 214 L 381 144 L 420 214 Z" fill="${MANGO}"/>
  <path d="M0 440 L 0 330 C 160 290 340 300 460 330 S 660 360 720 340 L 720 440 Z" fill="#FFD98A"/>
  <path d="M206 330 L 220 262" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>
  <path d="M160 268 C 176 224 252 220 278 262 Z" fill="${CORAL}"/><path d="M198 264 C 204 236 226 232 242 263 Z" fill="#FFFFFF"/>
  ${palm(560, 340, 1.1, false, '#0B5B4B')}${palm(626, 350, 0.8, true, '#0D6B57')}`, 220);

/** Núi (Sa Pa, Hà Giang…): nắng sớm, ruộng bậc thang vàng xanh. */
export const coverMountain = scene([[0, '#1789B8'], [0.3, '#7FD6D8'], [0.5, '#FFE9A3']], '#083B2C', `
  ${sun(470, 116, 38, '#FFD55A')}${cloud(80, 66, 1.1)}${cloud(250, 40, 0.7, '#FFFFFF', 0.7)}
  <path d="M0 240 L 110 120 L 190 186 L 320 66 L 450 200 L 570 126 L 720 236 L 720 440 L 0 440 Z" fill="#4DB6A8"/>
  <path d="M320 66 L 366 113 L 344 106 L 324 126 L 300 108 L 278 104 Z" fill="#FFFFFF"/>
  <path d="M0 280 L 120 196 L 240 256 L 400 160 L 560 250 L 720 186 L 720 440 L 0 440 Z" fill="#1E9464"/>
  ${[['#B7D84B', 246], ['#8CC63F', 266], ['#F4C63D', 288], ['#69B23E', 310], ['#D9D04A', 334], ['#3F9A46', 360]].map(([c, y], i) =>
    `<path d="M0 ${y + 24} C 120 ${y - 18} 250 ${y + 26 - i * 3} 380 ${y + 4} S 610 ${y - 24 + i * 4} 720 ${y + 12} L 720 440 L 0 440 Z" fill="${c}"/>`).join('')}
  <g transform="translate(270 250)"><path d="M-6 0 L 26 -26 L 58 0 Z" fill="#B5472A"/><rect x="2" y="0" width="48" height="24" fill="#FFE3B0"/><rect x="20" y="6" width="12" height="18" fill="#7A3A1E"/></g>
  ${pine(90, 266, 0.9, '#0C5A41')}${pine(130, 274, 0.7, '#0F6B4C')}${pine(600, 256, 1, '#0C5A41')}${pine(648, 266, 0.75, '#0F6B4C')}`, 230);

/** Thành phố (Hà Nội, TP. Hồ Chí Minh…): chiều cam, phố mái ngói, đèn lồng. */
export const coverCity = scene([[0, '#B3266B'], [0.32, '#FF7A4D'], [0.55, '#FFD27A']], '#3A0F3D', `
  ${sun(360, 170, 54, '#FFF0B0')}${cloud(60, 90, 0.9, '#FFC3A0', 0.7)}${cloud(540, 70, 1, '#FFC3A0', 0.6)}
  <g fill="#D9568A"><rect x="20" y="170" width="70" height="200"/><rect x="100" y="140" width="56" height="230"/><rect x="480" y="150" width="60" height="220"/><rect x="560" y="110" width="66" height="260"/><rect x="640" y="180" width="80" height="190"/></g>
  <g fill="#8E2F7A"><rect x="56" y="210" width="70" height="170"/><rect x="146" y="196" width="60" height="180"/><rect x="520" y="200" width="66" height="180"/><rect x="606" y="222" width="70" height="160"/></g>
  <g fill="${MANGO}">${[0, 1, 2].map(r => [68, 92, 158, 182, 532, 558, 618, 646].map((x, i) =>
    (r + i) % 3 ? `<rect x="${x}" y="${222 + r * 24}" width="12" height="13" rx="2"/>` : '').join('')).join('')}</g>
  <g><rect x="306" y="190" width="108" height="40" fill="#FFE3B0"/><rect x="286" y="246" width="148" height="70" fill="#FFD08A"/>
    <rect x="334" y="140" width="52" height="28" fill="#FFE3B0"/>
    ${roof(360, 118, 54, '#7A1E4A', 22)}${roof(360, 164, 84, '#93245A')}${roof(360, 222, 112, '#A82C5F')}
    <circle cx="360" cy="208" r="11" fill="#7A1E4A"/><path d="M344 316 L 344 282 A 16 16 0 0 1 376 282 L 376 316 Z" fill="#7A1E4A"/>
    <rect x="304" y="272" width="22" height="26" rx="4" fill="#7A1E4A"/><rect x="394" y="272" width="22" height="26" rx="4" fill="#7A1E4A"/></g>
  <path d="M0 316 L 720 316 L 720 440 L 0 440 Z" fill="#5A1B52"/>
  <path d="M${Array.from({ length: 37 }, (_, i) => `${i * 20} ${wireY(i * 20)}`).join(' L ')}" fill="none" stroke="#5A1B52" stroke-width="3"/>
  ${[[70, 0.9, '#E3263D'], [160, 1.05, CORAL], [250, 0.85, MANGO], [450, 0.85, MANGO], [540, 1.05, '#E3263D'], [640, 0.95, PINK]].map(([x, k, c]) => lantern(x, wireY(x) + 16 * k, k, c)).join('')}`, 226);

/** Đà Nẵng: cầu Rồng vàng, sông Hàn lúc chạng vạng. */
export const coverDaNang = scene([[0, '#2A2A86'], [0.28, '#8A3FB0'], [0.45, '#FF7F6B'], [0.56, '#FFC96B']], '#1B1550', `
  ${sun(210, 190, 34, '#FFE9A8')}
  <g fill="#FFFFFF" opacity="0.8">${[[120, 50], [260, 34], [400, 58], [520, 30], [620, 74], [330, 88]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.500"/>`).join('')}</g>
  <path d="M0 236 C 90 190 170 200 260 226 S 460 190 560 200 S 690 214 720 206 L 720 250 L 0 250 Z" fill="#5B3FA8"/>
  <g fill="#43308F"><rect x="60" y="176" width="34" height="72"/><rect x="104" y="150" width="28" height="98"/><rect x="560" y="140" width="30" height="108"/><rect x="600" y="170" width="44" height="78"/><rect x="656" y="156" width="28" height="92"/></g>
  <g fill="${MANGO}">${[[70, 190], [82, 206], [112, 166], [112, 190], [570, 156], [570, 182], [612, 186], [628, 204], [664, 172]].map(([x, y]) => `<rect x="${x}" y="${y}" width="7" height="9"/>`).join('')}</g>
  <rect y="246" width="720" height="194" fill="#3E37A6"/>
  <g stroke-linecap="round" stroke-width="5" opacity="0.75">${[[150, 290, MANGO], [230, 312, CORAL], [320, 288, MANGO], [410, 318, PINK], [500, 292, MANGO], [580, 310, CORAL], [90, 322, PINK]].map(([x, y, c]) => `<path d="M${x} ${y} h 46" stroke="${c}"/>`).join('')}</g>
  <g fill="#FFFFFF"><rect x="0" y="236" width="720" height="12"/><rect x="176" y="246" width="16" height="42"/><rect x="336" y="246" width="16" height="42"/><rect x="506" y="246" width="16" height="42"/></g>
  <g transform="translate(52 59) scale(0.75)">
  <path d="M70 236 C 110 150 170 150 214 206 C 250 250 290 160 344 158 C 398 156 426 236 466 206 C 490 186 494 150 520 134" fill="none" stroke="#E08A00" stroke-width="26" stroke-linecap="round"/>
  <path d="M70 236 C 110 150 170 150 214 206 C 250 250 290 160 344 158 C 398 156 426 236 466 206 C 490 186 494 150 520 134" fill="none" stroke="${MANGO}" stroke-width="16" stroke-linecap="round" stroke-dasharray="10 15"/>
  <path d="M500 140 C 498 108 530 92 556 104 L 596 112 L 574 124 L 600 136 L 560 146 C 540 160 510 160 500 140 Z" fill="${MANGO}"/>
  <path d="M516 112 C 504 106 494 96 494 82 M530 102 C 520 96 512 86 514 74" fill="none" stroke="#E08A00" stroke-width="7" stroke-linecap="round"/><circle cx="546" cy="116" r="5" fill="#3A0F3D"/>
  <path d="M600 122 C 626 104 640 124 668 108 C 656 130 670 138 690 136 C 660 154 630 148 604 130 Z" fill="${CORAL}"/></g>`, 236);

/** Đà Lạt: đồi thông, biệt thự nhỏ, luống hoa. */
export const coverDaLat = scene([[0, '#6C55D9'], [0.3, '#C58BEA'], [0.5, '#FFD0DC']], '#2C1657', `
  ${sun(260, 120, 34, '#FFF3C4')}${cloud(70, 70, 1, '#FFFFFF', 0.7)}${cloud(430, 56, 1.1, '#FFFFFF', 0.8)}
  <path d="M0 230 C 120 130 240 150 330 200 S 560 110 720 190 L 720 440 L 0 440 Z" fill="#9B86E0"/>
  <path d="M0 256 C 130 186 260 206 370 232 S 600 170 720 226 L 720 440 L 0 440 Z" fill="#3FA17C"/>
  ${[[60, 250, 0.9], [104, 238, 1.1], [148, 246, 0.8], [520, 226, 1], [566, 218, 1.25], [616, 222, 1.05], [664, 232, 0.85]].map(([x, y, s], i) => pine(x, y, s, i % 2 ? '#0F6650' : '#17795D')).join('')}
  <g><rect x="318" y="196" width="100" height="62" fill="#FFF3D9"/><path d="M302 200 L 340 148 L 396 148 L 434 200 Z" fill="${CORAL}"/><rect x="390" y="136" width="16" height="30" fill="#C9462A"/>
    <rect x="332" y="212" width="22" height="22" fill="#5AC8E8"/><rect x="382" y="212" width="22" height="22" fill="#5AC8E8"/><path d="M358 258 L 358 226 A 10 10 0 0 1 378 226 L 378 258 Z" fill="#8A4B2A"/></g>
  ${[['#F25C9A', 254], ['#7CC95A', 272], ['#FFC93C', 286], ['#4FAE5B', 304], ['#A259E6', 318], ['#3C9A55', 340]].map(([c, y]) =>
    `<path d="M0 ${y + 18} C 160 ${y - 6} 300 ${y - 4} 420 ${y + 6} S 640 ${y + 14} 720 ${y} L 720 440 L 0 440 Z" fill="${c}"/>`).join('')}`, 236);

/** Huế: cửa thành, thuyền rồng trên sông Hương, hoa sen. */
export const coverHue = scene([[0, '#C93A2E'], [0.3, '#FF8F4A'], [0.52, '#FFE08F']], '#4A1024', `
  ${sun(500, 120, 40, '#FFF0B0')}${cloud(70, 74, 1, '#FFD9B0', 0.75)}${cloud(560, 60, 0.8, '#FFD9B0', 0.6)}
  <path d="M0 236 C 120 180 230 206 320 214 S 560 176 720 222 L 720 260 L 0 260 Z" fill="#3E9C74"/>
  <path d="M196 250 L 210 188 L 510 188 L 524 250 Z" fill="#B5472A"/>
  <path d="M206 206 h 308 M202 224 h 316" stroke="#8E3018" stroke-width="3"/>
  ${[270, 360, 450].map(x => `<path d="M${x - 17} 250 L ${x - 17} 222 A 17 17 0 0 1 ${x + 17} 222 L ${x + 17} 250 Z" fill="#5A1020"/>`).join('')}
  <g fill="#D6293A">${[236, 276, 322, 390, 436, 476].map(x => `<rect x="${x}" y="152" width="9" height="36"/>`).join('')}</g>
  ${roof(360, 128, 170, '#E39A12', 24)}<rect x="300" y="102" width="120" height="28" fill="#D6293A"/>${roof(360, 80, 96, MANGO, 22)}
  <path d="M352 80 L 360 64 L 368 80 Z" fill="#D6293A"/>
  <rect y="248" width="720" height="192" fill="#1F9AA0"/>
  <path d="M0 266 C 120 254 240 280 360 266 S 600 254 720 270 L 720 290 L 0 290 Z" fill="#7FE0CF" opacity="0.6"/>
  <g transform="translate(330 262)"><path d="M-70 8 L 78 8 C 92 6 98 -6 96 -18 C 116 -8 112 26 84 30 L -56 30 Z" fill="${MANGO}"/><rect x="-44" y="-16" width="100" height="24" fill="#D6293A"/><path d="M-56 -14 C 0 -34 20 -34 68 -14 Z" fill="#8E1230"/></g>
  ${[[150, 306, 1], [560, 300, 1.1], [610, 326, 0.8], [96, 332, 0.8]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="14" rx="40" ry="10" fill="#1C7A4F"/><path d="M0 10 C -30 4 -30 -14 -24 -20 C -12 -16 -6 -8 0 -30 C 6 -8 12 -16 24 -20 C 30 -14 30 4 0 10 Z" fill="#FF7FB2"/><path d="M0 10 C -12 0 -10 -18 0 -30 C 10 -18 12 0 0 10 Z" fill="#FFC1DA"/></g>`).join('')}`, 232);

/** Nền đầu trang (đăng nhập, danh sách chuyến): hoàng hôn trên vịnh. Mây, máy bay, khinh khí cầu là ảnh rời để chuyển động. */
export const coverHero = scene([[0, '#5B2A86'], [0.18, '#C7357F'], [0.34, '#FF7F50'], [0.5, '#FFC857']], '#2B1050', `<g transform="translate(0 -56)">
  ${sun(430, 214, 52, '#FFF1B8')}
  <path d="M0 280 L 0 190 C 30 160 60 166 76 196 C 92 140 150 130 168 190 L 180 280 Z" fill="#D8527F"/>
  <path d="M520 280 C 524 190 560 160 590 186 C 610 140 660 140 676 186 C 700 170 716 180 720 190 L 720 280 Z" fill="#D8527F"/>
  <path d="M176 284 C 184 214 220 184 250 208 C 264 176 306 180 314 228 L 324 284 Z" fill="#8E2F8A"/>
  <path d="M584 290 C 592 226 636 210 656 240 C 676 216 712 226 720 250 L 720 290 Z" fill="#8E2F8A"/>
  <rect y="272" width="720" height="224" fill="#A53A8C"/>
  <g stroke="#FFD27A" stroke-linecap="round" stroke-width="6" opacity="0.85"><path d="M386 284 h 90"/><path d="M400 300 h 62"/><path d="M376 318 h 104"/><path d="M412 336 h 50"/></g>
  <g transform="translate(70 0)"><path d="M330 280 L 392 280 L 380 298 L 342 298 Z" fill="#3B1460"/>
  <path d="M344 276 C 340 246 346 226 360 212 L 364 276 Z" fill="${CORAL}"/><path d="M368 276 C 366 246 374 230 388 222 L 390 276 Z" fill="${MANGO}"/></g></g>`, 176);

// ---------- Ảnh rời chuyển động trên đầu trang, nền trong suốt ----------

export const spriteCloud = svg(120, 44, `<path transform="translate(1 6)" d="${cloudPath}" fill="#FFFFFF"/>`);

export const spriteBalloon = svg(96, 132, `
  <path d="M34 92 L 40 108 M62 92 L 56 108" stroke="#7A3A1E" stroke-width="2.500"/>
  <path d="M48 4 C 18 4 4 26 4 48 C 4 70 26 84 34 94 L 62 94 C 70 84 92 70 92 48 C 92 26 78 4 48 4 Z" fill="${CORAL}"/>
  <path d="M48 4 C 32 4 22 26 22 48 C 22 70 36 84 40 94 L 56 94 C 60 84 74 70 74 48 C 74 26 64 4 48 4 Z" fill="${MANGO}"/>
  <path d="M48 4 C 42 4 39 26 39 48 C 39 70 44 84 45 94 L 51 94 C 52 84 57 70 57 48 C 57 26 54 4 48 4 Z" fill="#FFF3D9"/>
  <path d="M5 54 C 30 66 66 66 91 54 L 89 62 C 64 74 32 74 7 62 Z" fill="${AQUA}"/>
  <rect x="38" y="108" width="20" height="17" rx="4" fill="#B5652A"/><rect x="36" y="106" width="24" height="6" rx="3" fill="#7A3A1E"/>`);

export const spritePlane = svg(120, 60, `
  <path d="M4 52 C 24 46 40 40 56 34" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-dasharray="1 8" stroke-linecap="round"/>
  <path d="M58 30 L 114 6 L 88 52 L 78 36 Z" fill="#FFFFFF"/><path d="M78 36 L 114 6 L 88 52 Z" fill="#FFD0DC"/>`);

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
