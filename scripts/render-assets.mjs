/**
 * Xuất logo và hình minh hoạ từ design/art.mjs ra PNG bằng Chrome/Edge chạy ẩn.
 *   npm run assets                 xuất tất cả
 *   npm run assets -- images/icon-  chỉ xuất các tệp có đường dẫn chứa một trong các chuỗi này
 * Nếu không tìm thấy trình duyệt, đặt biến môi trường CHROME_PATH.
 */
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { promisify } from 'node:util';
import * as art from '../design/art.mjs';

const run = promisify(execFile);
const only = process.argv.slice(2);
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const CANDIDATES = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].filter(Boolean);
const chrome = CANDIDATES.find(p => existsSync(p));
if (!chrome) {
  console.error('Không tìm thấy Chrome/Edge. Đặt CHROME_PATH rồi chạy lại.');
  process.exit(1);
}

const work = mkdtempSync(join(tmpdir(), 'tripmate-assets-'));

const jobs = [];
function render(svg, w, h, out, options) {
  if (only.length === 0 || only.some(k => out.includes(k))) {
    jobs.push({ svg, w, h, out, options });
  }
}

/**
 * Vẽ mọi ảnh lên canvas trong một lần mở trình duyệt rồi đọc lại PNG (base64) từ DOM.
 * Nhanh hơn nhiều so với mở trình duyệt riêng cho từng ảnh.
 */
async function renderAll() {
  const page = join(work, 'page.html');
  const data = JSON.stringify(jobs.map(({ svg, w, h, options }) => ({ svg, w, h, opaque: !!options?.opaque })));
  writeFileSync(
    page,
    `<!doctype html><meta charset="utf-8"><body><script>
      const jobs = ${data.replace(/</g, '\\u003c')};
      Promise.all(jobs.map(async j => {
        const img = new Image();
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(j.svg);
        await img.decode();
        const c = document.createElement('canvas');
        c.width = j.w; c.height = j.h;
        const g = c.getContext('2d');
        g.imageSmoothingQuality = 'high';
        if (j.opaque) { g.fillStyle = '#E8408F'; g.fillRect(0, 0, j.w, j.h); }
        g.drawImage(img, 0, 0, j.w, j.h);
        return c.toDataURL('image/png').split(',')[1];
      })).then(r => { document.body.textContent = 'PNG[' + r.join(',') + ']PNG'; });
    </script>`,
  );
  const { stdout } = await run(chrome, [
    '--headless=new',
    '--disable-gpu',
    `--user-data-dir=${join(work, 'profile')}`,
    '--virtual-time-budget=30000',
    '--dump-dom',
    pathToFileURL(page).href,
  ], { maxBuffer: 256 * 1024 * 1024 });
  const images = /PNG\[([^\]]*)\]PNG/.exec(stdout.slice(stdout.lastIndexOf('PNG[')))?.[1].split(',') ?? [];
  if (images.length !== jobs.length) {
    throw new Error(`Trình duyệt chỉ trả về ${images.length}/${jobs.length} ảnh.`);
  }
  jobs.forEach(({ out }, i) => {
    const target = join(root, out);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, Buffer.from(images[i], 'base64'));
    console.log('✓', out);
  });
}

// Android: mipmap theo mật độ màn hình.
const ANDROID = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
for (const [dpi, px] of Object.entries(ANDROID)) {
  render(art.iconRounded, px, px, `android/app/src/main/res/mipmap-${dpi}/ic_launcher.png`);
  render(art.iconRound, px, px, `android/app/src/main/res/mipmap-${dpi}/ic_launcher_round.png`);
}

// iOS: tên tệp phải khớp ios/.../AppIcon.appiconset/Contents.json.
const IOS = [
  ['20x20', 2], ['20x20', 3], ['29x29', 2], ['29x29', 3],
  ['40x40', 2], ['40x40', 3], ['60x60', 2], ['60x60', 3], ['1024x1024', 1],
];
for (const [s, scale] of IOS) {
  const px = Number(s.split('x')[0]) * scale;
  render(art.iconSquare, px, px, `ios/TripMate/Images.xcassets/AppIcon.appiconset/icon-${s}@${scale}x.png`, { opaque: true });
}

// Ảnh trong app: @1x, @2x, @3x để React Native tự chọn theo màn hình.
const IMAGES = {
  logo: [art.logo, 72, 72],
  'empty-trips': [art.emptyTrips, 240, 180],
  'empty-schedule': [art.emptySchedule, 240, 180],
  'empty-expenses': [art.emptyExpenses, 240, 180],
  'auth-hero': [art.authHero, 360, 150],
  'cover-sea': [art.coverSea, 360, 220],
  'cover-mountain': [art.coverMountain, 360, 220],
  'cover-city': [art.coverCity, 360, 220],
  'cover-danang': [art.coverDaNang, 360, 220],
  'cover-dalat': [art.coverDaLat, 360, 220],
  'cover-hue': [art.coverHue, 360, 220],
  'cover-hero': [art.coverHero, 360, 220],
  'sprite-cloud': [art.spriteCloud, 120, 44],
  'sprite-balloon': [art.spriteBalloon, 96, 132],
  'sprite-plane': [art.spritePlane, 120, 60],
};
for (const [name, [svg, w, h]] of Object.entries(IMAGES)) {
  for (const scale of [1, 2, 3]) {
    const suffix = scale === 1 ? '' : `@${scale}x`;
    render(svg, w * scale, h * scale, `src/assets/images/${name}${suffix}.png`);
  }
}

for (const [name, svg] of Object.entries(art.icons)) {
  for (const scale of [1, 2, 3]) {
    const suffix = scale === 1 ? '' : `@${scale}x`;
    render(svg, 24 * scale, 24 * scale, `src/assets/images/icon-${name}${suffix}.png`);
  }
}

// Bản lớn để xem trước / dùng cho báo cáo.
render(art.iconRounded, 1024, 1024, 'design/logo-1024.png');
writeFileSync(join(root, 'design/logo.svg'), art.iconRounded);

if (jobs.length > 0) {
  await renderAll();
}

rmSync(work, { recursive: true, force: true });
