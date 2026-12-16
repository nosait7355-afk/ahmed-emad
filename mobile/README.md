# Android app

Capacitor shell that loads the live site (`server.url` in `capacitor.config.json`)
and opens on `/login`. The WebView adds `AhmedEmadApp/<version>` to its user agent;
the middleware (`src/lib/auth/auth.config.ts`) uses it to hide marketing pages and
send signed-in users straight to their dashboard. Every website change ships to
the app with no new APK.

    cd mobile
    npm install
    npm run build:debug      # android/app/build/outputs/apk/debug/app-debug.apk
    npm run open             # open in Android Studio

Icons and splash: replace `assets/logo.png`, then
`npx @capacitor/assets generate --android --iconBackgroundColor "#050505" --splashBackgroundColor "#050505"`.

## Native features

Installed plugins: App (back button), PushNotifications (FCM), LocalNotifications
(rest-timer reminder), Haptics. The website reaches them through `window.Capacitor`
(`src/lib/native/capacitor.ts`, `src/components/providers/native-app-bridge.tsx`).
After changing plugins run `npm run sync`.

### Push notifications setup (once)

1. Create a Firebase project and add an Android app with package `com.ahmedemad.app`.
2. Download `google-services.json` into `android/app/` (git-ignored via `mobile/.gitignore`).
3. In Firebase → Project settings → Service accounts → Generate new private key, and put the
   JSON in the server env var `FIREBASE_SERVICE_ACCOUNT` on Vercel.
4. Rebuild the app. On first sign-in the app asks for notification permission and registers
   its token at `/api/push/native`; signing out retires it.

`SCHEDULE_EXACT_ALARM` is removed in `AndroidManifest.xml` on purpose (Google Play restricts it).

## Release build and Google Play

See [PLAY_STORE.md](PLAY_STORE.md): upload key, `npm run build:release`, reviewer accounts,
store listing text, and the Data safety / App content answers.
