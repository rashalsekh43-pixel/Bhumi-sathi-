# Bhumi Sathi — Android companion app

A bilingual (English/Bengali) Android UI that helps people navigate the official West Bengal BanglarBhumi portal.

## Important product boundary

Bhumi Sathi is an independent companion interface, not a Government of West Bengal app and not an official BanglarBhumi client. It does not scrape records, automate CAPTCHA, store land records, collect government passwords, submit applications independently, or make decisions. Government transactions and authoritative data remain on `https://banglarbhumi.gov.in/`.

## Technology

- Native Android Java + Android Views (no third-party UI libraries)
- Android Gradle Plugin 8.4.1
- Gradle 8.6
- JDK 17
- compileSdk 34, targetSdk 34, minSdk 23
- WebView for the official portal, with browser fallback for external domains
- Local SharedPreferences for the language preference only

## Project structure

```text
BhumiSathi/
├── settings.gradle
├── build.gradle
├── gradle.properties
├── README.md
└── app/
    ├── build.gradle
    └── src/main/
        ├── AndroidManifest.xml
        ├── java/in/bhumisathi/app/
        │   ├── MainActivity.java       # Dashboard, services, help, settings, language
        │   └── PortalActivity.java     # Official portal WebView + safe external links
        └── res/
            ├── drawable/ic_app.xml
            └── values/styles.xml
```

## Open in Android Studio

1. Install/use JDK 17 and Android SDK Platform 34 (or adjust `compileSdk` and `targetSdk` to an installed SDK).
2. Open the `BhumiSathi` folder in Android Studio.
3. Let Android Studio sync the Gradle project. If prompted, use Gradle 8.6 and JDK 17.
4. Connect an Android phone with USB debugging enabled, or create an emulator.
5. Press **Run**.

This source bundle intentionally does not include a Gradle wrapper JAR or a prebuilt APK. Android Studio can sync the project with a configured Gradle installation; use **File → Sync Project with Gradle Files**.

## Current implementation

- Home dashboard with quick actions
- Service directory
- Help / FAQ page
- English and Bengali UI labels, saved locally
- Official BanglarBhumi WebView
- External domains open in the device browser
- SSL errors are cancelled (never bypassed)
- WebView file picker support for official upload forms
- Back navigation and retry state

## Next development steps

1. Test the official portal on real devices and confirm which pages permit WebView use.
2. Add a proper Bengali font asset if the device's default Bengali glyph rendering is inconsistent.
3. Add accessibility labels, TalkBack testing and larger-text testing.
4. Add privacy policy and app-store disclosures before public release.
5. Only add direct API integration if the department publishes and authorizes a suitable API.

## Build an APK using your phone (GitHub Actions)

This project includes `.github/workflows/android-apk.yml` to build a debug APK in GitHub's cloud. No computer or Android Studio is required on your side.

1. Sign in to GitHub in your phone browser and create a **new public repository** named `bhumi-sathi` (public is needed only if you are using GitHub's free Actions allowance; you can use a private repository if your account has Actions minutes).
2. Upload the **contents** of this project folder to the repository root. Make sure `.github/workflows/android-apk.yml` is included. If the mobile upload page hides dot-folders, create `.github/workflows` in GitHub's web editor and add `android-apk.yml` with the contents from this project.
3. Open the repository's **Actions** tab. Select **Build Bhumi Sathi APK** and tap **Run workflow** (or wait for the first push build to finish).
4. Open the completed workflow run, scroll to **Artifacts**, and download `Bhumi-Sathi-debug-APK`.
5. Extract the downloaded artifact ZIP on your phone. Tap `app-debug.apk` and follow Android's installation prompt. You may need to allow your browser or file manager to install apps from that source.

This creates an unsigned-for-release **debug APK** for testing. It is not a Play Store release. The APK has not yet been built or device-tested; the workflow will report any compilation errors. The app uses the official BanglarBhumi portal and is not an official government app.
