# Bhumi Sathi

[Website](https://bhumi-sathi.pages.dev/) · [Download the Android APK](https://bhumi-sathi.pages.dev/Bhumi-Sathi.apk)

Independent, bilingual guide to West Bengal land services. Includes 12 searchable guides, checklists, bookmarks and a land area and equal-share calculator. Preferences and checklist ticks stay on each device. The three-step district, block, mouza and plot or khatian worksheet stays in memory until cleared or reloaded. Users copy details manually to the official portal. The calculator uses conventional West Bengal units and does not establish property rights.

## Official services

The Pages function at /api/portal reads only public navigation links from the official Banglarbhumi homepage and caches them for 15 minutes. When there is no verified match the guide links to the official homepage. No private land-record API is connected. Official services require internet access. Authentication, OTPs, CAPTCHA, payments and applications stay on the government site in the user's browser. Bhumi Sathi is not affiliated with the government.

## Web and Android

The web directory is the source for both builds. Install dependencies with npm ci and run npm test. Run npm run build and npm run preview for local Pages testing. Update the cache version in web/sw.js with asset changes. The website supports browser installation and offline guides.

Android uses the app module with the original application ID in.bhumisathi.app. Use JDK 17, Android SDK 34 and Gradle 8.6. Run gradle assembleDebug to build a test APK. The GitHub workflow does this directly from the repository. Use an up-to-date Android System WebView. The app opens government links in an external browser. Earlier debug installations signed by another key cannot be upgraded in place.

For release, build and sign the Android APK with the existing release key. Verify it with apksigner, put it at Bhumi-Sathi.apk in the repository root locally, run npm run build, then npm run deploy with Pages access. Never commit the keystore, passwords or generated packages. Keep a secure private backup of the key for updates.
