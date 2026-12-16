// Copies the web app into www/ for the Android build, downloads the pose photos so the
// app works fully offline, and writes the build number the app uses to check for updates.
import { mkdirSync, copyFileSync, writeFileSync, readFileSync, existsSync } from 'node:fs';

const build = Number(process.env.BUILD_NUMBER || 0);
mkdirSync('www/photos', { recursive: true });
for (const f of ['index.html', 'manifest.json', 'icon.svg']) copyFileSync(f, `www/${f}`);
writeFileSync('www/build.json', JSON.stringify({ build }));

const html = readFileSync('index.html', 'utf8');
const ph = html.match(/const PH=\{([\s\S]*?)\};/);
const ids = [...new Set((ph ? ph[1] : '').match(/\d{4,}/g) || [])];
let ok = 0, failed = [];
for (const id of ids) {
  const out = `www/photos/${id}.jpg`;
  if (existsSync(out)) { ok++; continue; }
  const url = `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=480`;
  try {
    const r = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Linux; Android 10) TongaaBannerShoot-build' } });
    if (!r.ok) throw new Error(String(r.status));
    writeFileSync(out, Buffer.from(await r.arrayBuffer()));
    ok++;
  } catch (e) { failed.push(`${id} (${e.message})`); }
}
console.log(`Build ${build}: ${ok} of ${ids.length} photos saved for offline use.`);
if (failed.length) console.log(`Not saved (the app loads these from the internet instead): ${failed.join(', ')}`);
