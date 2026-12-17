/**
 * Xuất logo và hình minh hoạ từ design/art.mjs ra PNG bằng Chrome/Edge chạy ẩn.
 *   npm run assets
 * Nếu không tìm thấy trình duyệt, đặt biến môi trường CHROME_PATH.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as art from '../design/art.mjs';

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

function render(svg, w, h, out, { opaque = false } = {}) {
  const html = join(work, 'page.html');
  writeFileSync(
    html,
    `<!doctype html><html><body style="margin:0;background:${opaque ? '#1B365D' : 'transparent'}">` +
      svg.replace('<svg ', `<svg style="display:block;width:${w}px;height:${h}px" `) +
      '</body></html>',
  );
  const target = join(root, out);
  mkdirSync(dirname(target), { recursive: true });
  execFileSync(chrome, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    `--user-data-dir=${join(work, 'profile')}`,
    '--default-background-color=00000000',
    `--window-size=${w},${h}`,
    `--screenshot=${target}`,
    pathToFileURL(html).href,
  ], { stdio: 'ignore' });
  console.log('✓', out);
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
};
for (const [name, [svg, w, h]] of Object.entries(IMAGES)) {
  for (const scale of [1, 2, 3]) {
    const suffix = scale === 1 ? '' : `@${scale}x`;
    render(svg, w * scale, h * scale, `src/assets/images/${name}${suffix}.png`);
  }
}

// Bản lớn để xem trước / dùng cho báo cáo.
render(art.iconRounded, 1024, 1024, 'design/logo-1024.png');
writeFileSync(join(root, 'design/logo.svg'), art.iconRounded);

rmSync(work, { recursive: true, force: true });
