// Sets the version and the signing key on the Android project that "npx cap add android" made.
// Every build is signed with the same key, so each update installs over the old app and keeps its data.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const build = Number(process.env.BUILD_NUMBER || 0);
const b64 = process.env.KEYSTORE_BASE64 || '';
const pass = process.env.KEYSTORE_PASSWORD || '';
if (!b64 || !pass) {
  console.error('Missing signing key. Add the KEYSTORE_BASE64 and KEYSTORE_PASSWORD secrets under Settings > Secrets and variables > Actions.');
  process.exit(1);
}
// Fingerprint of the real signing key (a hash only; it reveals nothing about the key).
const EXPECTED = '90519ea072338cff';
const fp = (buf) => createHash('sha256').update(buf).digest('hex').slice(0, 16);
const clean = b64.replace(/[^A-Za-z0-9+/=]/g, '');
// A pasted secret can pick up a few stray characters at the start or end; find the real key inside it.
let key = null;
for (let i = 0; i <= 12 && !key; i++) {
  for (let j = 0; j <= 12 && !key; j++) {
    const part = clean.slice(i, clean.length - j);
    const buf = Buffer.from(part, 'base64');
    if (fp(buf) === EXPECTED) key = buf;
  }
}
console.log(`Signing key secret: ${clean.length} base64 characters; real key ${key ? 'found' : 'NOT found'}.`);
if (!key) {
  console.error(`KEYSTORE_BASE64 does not hold the Banner Shoot signing key (fingerprint ${EXPECTED}). Paste the whole value again.`);
  process.exit(1);
}
writeFileSync('android/app/release.keystore', key);

const file = 'android/app/build.gradle';
let g = readFileSync(file, 'utf8');
const before = g;
g = g.replace(/versionCode\s+\d+/, `versionCode ${100 + build}`)
     .replace(/versionName\s+"[^"]*"/, `versionName "1.${build}"`);
g = g.replace(/buildTypes\s*\{/, `signingConfigs {
        release {
            storeFile file('release.keystore')
            storePassword System.getenv('KEYSTORE_PASSWORD')
            keyAlias 'tongaa'
            keyPassword System.getenv('KEYSTORE_PASSWORD')
        }
    }
    buildTypes {`);
g = g.replace(/(buildTypes\s*\{\s*release\s*\{)/, `$1\n            signingConfig signingConfigs.release`);
if (g === before || !g.includes('signingConfig signingConfigs.release') || !g.includes(`versionCode ${100 + build}`)) {
  console.error('Could not update android/app/build.gradle; the Capacitor template may have changed.');
  process.exit(1);
}
writeFileSync(file, g);
console.log(`Android build ${build}: versionCode ${100 + build}, versionName 1.${build}, signed.`);
