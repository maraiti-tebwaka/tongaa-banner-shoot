# Tongaa Banner Shoot

Field guide for Tongaa Graphics banner photoshoots: poses with example photos, Canon 250D settings for each kind of light, banner framing, a gear checklist and questions for the client. Covers birthdays, weddings and graduations.

It comes in two forms from this one repository:

- **Android app**: works fully offline, with all pose photos inside the app. When a new build is out, it tells you the next time the phone has internet.
- **Web version**: https://maraiti-tebwaka.github.io/tongaa-banner-shoot/

## Install the Android app

1. On the phone, open this repository's **Releases** page in the browser.
2. Tap the newest **Banner Shoot build N**, then **BannerShoot-N.apk** to download it.
3. Open the downloaded file. If Android asks, allow installs from your browser, go back and tap **Install**.
4. If Play Protect warns about an unknown developer, tap **More details > Install anyway**. That developer is you.

## How updates reach the phone

1. Change the app (usually `index.html`), and write one line about the change at the top of `release-notes.txt`.
2. Push to `main`. **Actions > Build Android app** builds a new APK in about 10 minutes and publishes it under Releases.
3. On the phone, the app checks for a new build each time it opens, comes back to the screen, or gets internet. When there is one, it shows **Update available** and a notification. Tap **Download update**, open the file and tap **Install**.

Always install **over** the old app. Never uninstall first, or the ticks saved on the phone are lost.

The app only checks while it is open: Android phones without Google services (such as the Huawei Y7a) cannot receive notifications pushed from the internet when the app is closed.

## Signing key (one-time setup)

Every build is signed with the same key, so updates install over the old app. The key is kept in two repository secrets (**Settings > Secrets and variables > Actions**), never in the code, because this repository is public:

- `KEYSTORE_BASE64`: the keystore file in base64
- `KEYSTORE_PASSWORD`: its password

Keep a copy of `tongaa-banner-shoot.keystore` and its password somewhere safe. If the key is lost, the next build cannot install over the old app.

## Files

- `index.html`: the whole app (written to run on older Android web engines too)
- `scripts/prepare-www.mjs`: copies the app and downloads the pose photos for the Android build
- `scripts/make-icons.mjs`, `scripts/patch-android.mjs`: icons, version number and signing for the Android build
- `.github/workflows/android.yml`: the cloud build
- `manifest.json`, `sw.js`, `icon.svg`: web version install and offline support

Example photos are free stock photos from [Pexels](https://www.pexels.com), used for pose reference only.
