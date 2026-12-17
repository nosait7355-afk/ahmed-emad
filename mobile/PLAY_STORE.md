# Google Play — release checklist and Play Console answers

Everything Play Console asks for, in the order you'll meet it. Answers match the
code as of 2026-12-16; if a feature changes (new data collected, ads, payments),
update the Data safety section **before** the next release.

---

## 0. Ready-made files

| Play Console field | File |
|---|---|
| App bundle | `android/app/build/outputs/bundle/release/app-release.aab` (signed, versionCode 2) |
| App icon 512×512 | `store-assets/icon-512.png` |
| Feature graphic 1024×500 | `store-assets/feature-graphic.png` |
| Phone screenshots | take them yourself — see section 4b |

Rebuild the graphics with `npx tsx scripts/build-store-assets.mts` (repo root).

## 1. Upload key (already created — keep it forever)

Created on 2026-12-16: `mobile/upload-key.jks` (alias `upload`) with a random
password stored in `mobile/android/keystore.properties`. Both are git-ignored.
Certificate SHA-256: `46:3B:E5:22:2A:60:FB:57:98:F0:34:17:04:FE:BB:69:14:BD:27:6F:A3:D8:46:58:3A:5E:8B:4B:66:40:0E:8C`

To make a new one instead (e.g. on another machine), from `mobile/`:

```powershell
keytool -genkeypair -v -keystore upload-key.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

then copy `android/keystore.properties.example` to `android/keystore.properties`
and fill in the passwords.

**Back up `upload-key.jks` AND `android/keystore.properties` together, somewhere
safe outside this PC (not in git).**
With Play App Signing (on by default) Google holds the real signing key, so a lost
upload key can be reset through Play support — but it takes days.

## 2. Build the release bundle

```powershell
npm run build:release
```

Output: `android/app/build/outputs/bundle/release/app-release.aab`.
Before every new upload, raise `versionCode` in `android/app/build.gradle` by 1.

## 3. Reviewer accounts (App content → App access)

```powershell
npx tsx scripts/play-review-accounts.mts
```

Run from the repo root. It creates (or re-passwords) a **separate demo coach**
and a demo client with a program and nutrition plan, so reviewers never see real
client data. Paste the printed usernames/passwords into App access, with:

> All functionality requires an account. Accounts are created by the coach (no
> public sign-up in the app). Use the client account to see workouts, nutrition,
> progress, check-ins and messages; use the coach account to see the coach
> dashboard. Account deletion: Profile → Delete account (client).

Re-running the script changes the passwords — update Play Console if you do.

---

## 4. Store listing

**App name:** أحمد عماد — تدريب أونلاين  /  Ahmed Emad Coaching

**Short description (≤ 80):**
- AR: تابع برنامج تمارينك وخطة تغذيتك وتقدّمك مع كابتن أحمد عماد.
- EN: Your workouts, nutrition plan and progress with coach Ahmed Emad.

**Full description (AR):**
> تطبيق عملاء كابتن أحمد عماد للتدريب الشخصي أونلاين.
>
> • برنامج تمارينك يوم بيوم مع فيديو لكل تمرين، وتسجيل الأوزان والعدّات، وتايمر راحة بينبّهك حتى لو الشاشة مقفولة.
> • خطة التغذية بتاعتك بالوجبات والسعرات، وتعلّم على كل وجبة خلصتها.
> • تابع وزنك وقياساتك وصور تقدّمك.
> • المتابعة الأسبوعية والرسائل المباشرة مع الكابتن.
> • إشعارات بكل جديد في برنامجك.
>
> التطبيق للعملاء المشتركين؛ الحساب بيعمله الكابتن. المحتوى إرشادات لياقة عامة وليس استشارة طبية.

**Full description (EN):**
> The client app for coach Ahmed Emad's online personal training.
>
> • Your day-by-day workout program with a video for every exercise, weight and rep logging, and a rest timer that alerts you even with the screen off.
> • Your nutrition plan with meals and calories — tick off each meal as you go.
> • Track your weight, measurements and progress photos.
> • Weekly check-ins and direct messages with your coach.
> • Notifications for everything new in your plan.
>
> For subscribed clients; your coach creates your account. Content is general fitness guidance, not medical advice.

**Category:** Health & Fitness · **Contact email:** (same as `NEXT_PUBLIC_SUPPORT_EMAIL`)
**Privacy policy URL:** `https://ahmed-emad-one.vercel.app/privacy`

**Graphics:** `store-assets/icon-512.png`, `store-assets/feature-graphic.png`.

### 4b. Phone screenshots (2–8, required)

Take them on an Android phone running the release build, signed in with the
**demo client** from step 3 (never a real client — their name and body data would
be public). Play accepts 9:16 PNG/JPEG, each side 320–3840 px; a normal phone
screenshot fits. Suggested set, in this order:

1. Today's workout (exercise list)
2. An exercise in progress with its video and set logging
3. The rest timer
4. Nutrition plan
5. Progress (weight chart / measurements)
6. Messages with the coach

Screenshots must show the real app — no mock-ups of features it doesn't have.

### Release notes (first release)

```
<ar-EG>
أول إصدار: برنامج التمارين وخطة التغذية ومتابعة التقدّم والرسائل مع الكابتن، مع إشعارات وتايمر راحة.
</ar-EG>
<en-US>
First release: workout program, nutrition plan, progress tracking and coach messaging, with notifications and a rest timer.
</en-US>
```

---

## 5. App content declarations

| Section | Answer |
|---|---|
| Ads | No ads |
| App access | Restricted — credentials from step 3 |
| Content rating | Questionnaire category "All other app types": no violence, sex, drugs or gambling; answer **yes** to users interacting (coach ↔ client messaging). The rating itself is assigned by the questionnaire |
| Target audience | 13–15, 16–17 and 18+ (no under-13 group, so the Families policy doesn't apply); legal pages say 13+ with guardian consent under 18 |
| News app | No |
| Health apps | Yes — Fitness / Nutrition & weight management. Not a medical device, no Health Connect |
| Financial features | None |
| Government app | No |
| Payments / in-app purchases | None. Subscriptions are arranged with the coach outside the app; the app shows no prices or payment instructions |
| Account deletion URL | `https://ahmed-emad-one.vercel.app/delete-account` |

## 6. Data safety

**Collected:** yes · **Shared with third parties:** no (processors acting on our
behalf — hosting, Cloudinary, Firebase, Gemini — don't count as "sharing") ·
**Encrypted in transit:** yes · **Users can request deletion:** yes (in-app + URL).

| Data type | Collected | Optional? | Purpose |
|---|---|---|---|
| Personal info → Name | Yes | Required | App functionality, Account management |
| Personal info → Email address | Yes | Optional | Account management |
| Personal info → Phone number | Yes | Required | Account management, App functionality |
| Personal info → Other (age, gender) | Yes | Optional | App functionality |
| Health and fitness → Health info (weight, height, measurements) | Yes | Required | App functionality |
| Health and fitness → Fitness info (workouts, meals logged) | Yes | Required | App functionality |
| Photos and videos → Photos (progress photos, chat images) | Yes | Optional | App functionality |
| Messages → Other in-app messages | Yes | Optional | App functionality |
| App info and performance → Crash logs / Diagnostics | Yes | Required | App functionality (fixing errors) |
| Device or other IDs (push token) | Yes | Optional | App functionality (notifications) |

None of it is used for advertising or analytics, and none is sold.

---

## 7. Testing track before production

Personal developer accounts created after 13 Nov 2023 must run a **closed test
with ≥ 12 testers opted in for 14 consecutive days** before production access.
Upload the AAB to a closed testing track, add testers' Gmail addresses (a Google
Group is easiest), share the opt-in link, and keep them opted in for 14 days.
Organization accounts (D-U-N-S) are exempt.

Testers need a Gmail-based Google account and must install from the opt-in link
(not a sideloaded APK). Since accounts are created by the coach, either create a
client account for each tester or give them the demo client login.

Message to send testers (WhatsApp):

```
أهلاً 👋 محتاج مساعدتك 14 يوم بس في تجربة تطبيق كابتن أحمد عماد قبل نزوله على جوجل بلاي.
1) ابعتلي إيميل الجيميل اللي على موبايلك.
2) هبعتلك لينك، افتحه واضغط "Become a tester" وبعدها نزّل التطبيق من جوجل بلاي.
3) سيب التطبيق متسطّب 14 يوم وافتحه كل كام يوم. شكراً جداً ❤️
```

**Status (17 Dec 2026):** closed testing (Alpha) sent for review with AAB 2 (1.1.0):
19 Arab countries (Play has no Syria, Palestine or Mauritania), tester lists
"Testar", "ايميلات المختبرين" and "مختبرين1" (~79 addresses). Store listing AI
disclosure: icon, feature graphic and the login/home screenshots (they show the
AI-made logo and coach photo) are labelled AI-generated; workout and nutrition
screenshots are not. Once approved, copy the opt-in link from Closed testing →
Testers and send it to the testers.

When the 14 days are over: Play Console → Dashboard → "Apply for production",
answer the short questionnaire about the test (what testers did, what you changed),
then create a production release with the same AAB or a newer versionCode.

## 8. Order of work in Play Console

1. Create the developer account (one-time US$25 fee, identity verification).
2. Create app → name, default language Arabic, App, Free.
3. App content (section 5) + Data safety (section 6) + App access (section 3).
4. Main store listing (section 4) with the graphics and screenshots.
5. Testing → Closed testing → create track → upload the AAB → add testers → roll out.
6. After 14 days with ≥ 12 testers → apply for production (section 7).
