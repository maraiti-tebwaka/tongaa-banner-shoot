// Draws the Android launcher icons from icon.svg into the generated android/ project.
import sharp from 'sharp';
import { readFileSync, rmSync, mkdirSync } from 'node:fs';

const svg = readFileSync('icon.svg');
const res = 'android/app/src/main/res';
const sizes = { mdpi: 48, hdpi: 72, xhdpi: 96, xxhdpi: 144, xxxhdpi: 192 };
// Use plain PNG icons on every Android version (drop the template's adaptive icon).
rmSync(`${res}/mipmap-anydpi-v26`, { recursive: true, force: true });
for (const [d, px] of Object.entries(sizes)) {
  const dir = `${res}/mipmap-${d}`;
  mkdirSync(dir, { recursive: true });
  const square = await sharp(svg, { density: 384 }).resize(px, px).png().toBuffer();
  const mask = Buffer.from(`<svg width="${px}" height="${px}"><circle cx="${px / 2}" cy="${px / 2}" r="${px / 2}"/></svg>`);
  const round = await sharp(square).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  await sharp(square).toFile(`${dir}/ic_launcher.png`);
  await sharp(square).toFile(`${dir}/ic_launcher_foreground.png`);
  await sharp(round).toFile(`${dir}/ic_launcher_round.png`);
}
// Small white icon for the update notification (Android shows notification icons as one colour).
const stat = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><circle cx="48" cy="40" r="22" fill="#fff"/><rect x="10" y="66" width="76" height="8" rx="4" fill="#fff"/><rect x="22" y="80" width="52" height="6" rx="3" fill="#fff"/></svg>');
for (const [d, px] of Object.entries({ mdpi: 24, hdpi: 36, xhdpi: 48, xxhdpi: 72, xxxhdpi: 96 })) {
  mkdirSync(`${res}/drawable-${d}`, { recursive: true });
  await sharp(stat).resize(px, px).png().toFile(`${res}/drawable-${d}/ic_stat_tongaa.png`);
}
console.log('Launcher and notification icons written.');
