// Sets the version and the signing key on the Android project that "npx cap add android" made.
// Every build is signed with the same key, so each update installs over the old app and keeps its data.
import { readFileSync, writeFileSync } from 'node:fs';

const build = Number(process.env.BUILD_NUMBER || 0);
const b64 = process.env.KEYSTORE_BASE64 || '';
const pass = process.env.KEYSTORE_PASSWORD || '';
if (!b64 || !pass) {
  console.error('Missing signing key. Add the KEYSTORE_BASE64 and KEYSTORE_PASSWORD secrets under Settings > Secrets and variables > Actions.');
  process.exit(1);
}
writeFileSync('android/app/release.keystore', Buffer.from(b64.replace(/\s+/g, ''), 'base64'));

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
