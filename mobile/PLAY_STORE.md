# Google Play — release checklist and Play Console answers

Everything Play Console asks for, in the order you'll meet it. Answers match the
code as of 2026-12-16; if a feature changes (new data collected, ads, payments),
update the Data safety section **before** the next release.

---

## 1. Create the upload key (once — keep it forever)

Run in PowerShell from `mobile/` (`keytool` ships with Android Studio's JDK):

```powershell
keytool -genkeypair -v -keystore upload-key.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

Then copy `android/keystore.properties.example` to `android/keystore.properties`
and fill in the two passwords you chose. Both files are git-ignored.

**Back up `upload-key.jks` and the passwords somewhere safe (not in git).**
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
**Privacy policy URL:** `https://<your-domain>/privacy`

**Graphics:** icon 512×512 (`public/icon-512.png`), feature graphic 1024×500,
at least 2 phone screenshots (use the demo client account — no real client data).

---

## 5. App content declarations

| Section | Answer |
|---|---|
| Ads | No ads |
| App access | Restricted — credentials from step 3 |
| Content rating | Questionnaire category "All other app types": no violence, sex, drugs or gambling; answer **yes** to users interacting (coach ↔ client messaging). The rating itself is assigned by the questionnaire |
| Target audience | 18 and over only (keeps the app out of the Families policy) |
| News app | No |
| Health apps | Yes — Fitness / Nutrition & weight management. Not a medical device, no Health Connect |
| Financial features | None |
| Government app | No |
| Payments / in-app purchases | None. Subscriptions are arranged with the coach outside the app; the app shows no prices or payment instructions |
| Account deletion URL | `https://<your-domain>/delete-account` |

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
