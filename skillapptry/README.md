# SkillEra Mobile App (Android Wrapper)

This directory contains the separate, native Android wrapper for SkillEra built using **Capacitor**. 

It wraps your web app running on `https://www.skillera.sbs` into a native webview, ensuring:
- **No maintenance required**: All deployments you make to Vercel are instantly live in the app without users needing to reinstall or update an APK!
- **Smooth Authentication**: Uses a customized User-Agent to prevent Google OAuth from blocking in-app sign-in.
- **Purely isolated**: It does not touch or affect the codebase of your web application.

---

## 🛠️ Requirements
To compile the project and generate your `.apk` or `.aab` (Google Play bundle), you need:
1. **Android Studio** installed on your machine.
2. **Java JDK 17** (standard for modern Android Studio).

---

## 🚀 How to Build and Run the App

1. **Open the project in Android Studio:**
   - Launch **Android Studio**.
   - Select **Open an existing project**.
   - Navigate to this folder and choose the `android` directory (e.g. `skillapptry/android`).

2. **Generate a Debug APK (For testing):**
   - In Android Studio, go to the top menu: **Build > Build Bundle(s) / APK(s) > Build APK(s)**.
   - Once compilation completes, click **Locate** in the bottom-right bubble to find `app-debug.apk`.

3. **Generate a Release APK (For distribution):**
   - Go to **Build > Generate Signed Bundle / APK...**
   - Select **APK** or **Android App Bundle** (for Play Store).
   - Create or choose a keystore file to sign your application.
   - Build the release variant.

---

## 🔑 Firebase Integration (CRITICAL FOR GOOGLE SIGN-IN)

Since the app uses Google Authentication, Firebase checks the digital signature of the app (SHA-1) to ensure the request is coming from your authorized APK.

1. **Get your App's SHA-1 Fingerprint:**
   - Open the project in Android Studio.
   - Click the **Gradle** tab on the right side pane.
   - Expand `app > Tasks > android` and double-click **signingReport**.
   - Look at the run console at the bottom to find the **SHA-1** fingerprint for both `debug` and your release keystores.

2. **Register it in Firebase:**
   - Go to the [Firebase Console](https://console.firebase.google.com/).
   - Open your project settings.
   - Under **Your Apps**, click on your Android application (or click **Add app** and register package name `online.skillera.app`).
   - Paste the SHA-1 fingerprints into the **SHA certificate fingerprints** section.
   - Re-download the `google-services.json` file if needed (Capacitor handles web OAuth automatically, so as long as the SHA-1 is added, Google Login will start working immediately in the app!).
