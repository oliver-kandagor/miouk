# Play Console checklist

Everything between this repository and a Memotic release on Google Play, in the
order the console asks for it. Tick a box when the console shows it as done, not
when it is written here.

The app it describes: **Memotic**, package `com.kanda.memotic`, `versionName` from
`apps/mobile/package.json`, versionCode = major·10000 + minor·100 + patch
(`build.gradle`), target SDK 36, min SDK 26, signed with the release key in
`~/.memotic/release.properties`.

---

## 1. Before the console

- [ ] A Google Play developer account, identity verified (a person, not a company, is fine).
- [ ] The 25 USD one-time registration paid.
- [ ] A contact email the console can reach: **kandagoroliver2@gmail.com**, or a
      dedicated address if you would rather not publish that one.
- [ ] Two-step verification on the Google account that owns the developer account.
- [ ] The privacy policy live at <https://memotic.vercel.app/privacy/> and reachable
      without signing in (it is `apps/landing/src/pages/privacy.astro`).

## 2. Create the app

- [ ] **App name**: `Memotic`.
- [ ] **Default language**: English (United States).
- [ ] **App or game**: App.
- [ ] **Free or paid**: Free.
- [ ] **Package name**: `com.kanda.memotic`. A package name can never be changed or
      reused after the first upload, so upload only after `applicationId` in
      `apps/mobile/android/app/build.gradle` says exactly this.
- [ ] Declarations: the app is not a game, has no ads, is not a news app, is not
      a government app, is not for children.

## 3. Store listing

- [ ] **App name** `Memotic`, 30 characters or fewer.
- [ ] **Short description**, 80 characters or fewer. Suggested: *Tasks, classes
      and attendance from your own SOMAS account. Unofficial.*
- [ ] **Full description**, 4000 characters or fewer. It must say the app is
      unofficial and not affiliated with the Open University of Kenya, and it must
      match what the app does (Play removes listings that promise more).
- [ ] **App icon**: 512 × 512 PNG, 32-bit, no transparency. Ready at
      `.output/store/icon-512.png` (`pnpm mobile:store`).
- [ ] **Feature graphic**: 1024 × 500 PNG or JPEG, no transparency. Ready at
      `.output/store/feature-graphic.png`.
- [ ] **Phone screenshots**: 2 to 8, 16:9 or 9:16, at least 1080 px on the short
      side, no transparency. Five are ready at `.output/store/screenshots/`
      (1080 × 2400, English names), made by `pnpm mobile:store` from the app's own
      demo account.
- [ ] **Category**: Education. **Tags**: study, university, timetable.
- [ ] **Contact details**: email, and the website `https://memotic.vercel.app`.
- [ ] **Privacy policy URL**: `https://memotic.vercel.app/privacy/`.

## 4. App content (the declarations behind "App content")

- [ ] **Privacy policy**: the URL above, the same one the app opens from the
      notice that appears on the Sign in to SOMAS tap, and from Settings.
- [ ] **App access**: the app needs a SOMAS account, so reviewers cannot see it
      empty. Choose "All or some functionality is restricted" and give:
      - instructions: *Sign in on the SOMAS page that opens inside the app, then
        wait for the first sync;*
      - a test SOMAS account: username and password, in the "Instructions" box,
        valid for the whole review;
      - a note that the test account is a real student account of a test user,
        and that Memotic itself has no login.
- [ ] **Ads**: no ads.
- [ ] **Content rating** (IARC questionnaire): Education, no user-generated
      content, no location sharing, no purchases, no personal information shared
      with third parties, no violence or profanity, no gambling. The result should
      be Everyone / 3+.
- [ ] **Target audience**: 18 and over. The app is for university students; it is
      not designed for children, and it must not be listed in the Families
      programme.
- [ ] **News app**: no.
- [ ] **Data safety**: see section 5 below. This is the form Play reads most
      strictly against the policy.
- [ ] **Government apps**: no.
- [ ] **Financial features**: none.
- [ ] **Health**: none.
- [ ] **Permissions declaration**: Play asks separately only about SMS, call log,
      all-files access and accessibility. Memotic declares none of them: its
      permissions are INTERNET, ACCESS_NETWORK_STATE, POST_NOTIFICATIONS,
      USE_BIOMETRIC, RECEIVE_BOOT_COMPLETED and WAKE_LOCK.
- [ ] **Advertising ID**: the app does not use one (`com.google.android.gms.permission.AD_ID`
      is not declared).
- [ ] **Data deletion**: the app has no Memotic account, so the form's "account
      deletion" question is answered "no account is created"; deletion of the
      data Memotic keeps is described inside the app (Settings, Sign out and delete
      data; Settings, Withdraw consent) and in the policy.

## 5. Data safety answers

Memotic reads a student's own SOMAS data on the phone and sends it nowhere but
back to SOMAS. Nothing reaches the developer, so:

- [ ] **Does your app collect or share any of the required user data types?**
      Answer **No**. If Play's reviewer disagrees, the fallback is "Yes" for
      *Personal info → Name* and *App activity → Other actions*, with the purpose
      "App functionality", processed ephemerally, not shared, and every optional
      box left unticked. The policy has to support whichever answer is given, so
      change it first if the answer changes.
- [ ] **Is all of the user data encrypted in transit?** Yes (HTTPS to SOMAS, TLS
      only, no cleartext permitted).
- [ ] **Do you provide a way for users to request that their data is deleted?**
      Yes: in-app, Settings → Sign out and delete data, and Settings → Withdraw
      consent and delete data.
- [ ] **Data used for tracking or advertising**: none.
- [ ] **Independent security review**: not applicable.

## 6. Build and upload

- [ ] Version bumped in `apps/mobile/package.json` (Play rejects a versionCode it
      has already seen).
- [ ] `pnpm typecheck && pnpm lint` clean.
- [ ] `pnpm --filter @memotic/mobile test` clean.
- [ ] `pnpm mobile:aab:release` writes `.output/memotic-<version>-android.aab`.
- [ ] The bundle carries the release signature:
      `$ANDROID_HOME/build-tools/36.0.0/apksigner verify --print-certs <aab>` if
      the tooling supports bundles, else confirm in the console after upload.
- [ ] **Play App Signing** enrolled (the upload key is the one in
      `~/.memotic/release.properties`; Play keeps the app signing key).
- [ ] The AAB's package is `com.kanda.memotic` and the versionCode rose:
      `$ANDROID_HOME/build-tools/36.0.0/aapt2 dump badging <apk>` on the APK Play
      generates, or the console's bundle explorer.
- [ ] R8's mapping file kept for this version (`apps/mobile/android/app/build/outputs/mapping/release/mapping.txt`)
      in case a crash report needs deobfuscation.

## 6b. How the console scans the app

Everything below happens on upload, with nothing to install or configure:

1. **Create the app** in the console with package `com.kanda.memotic` and upload the
   bundle to *Testing → Internal testing → Create new release*. The upload is what
   puts the app under Google's scanners.
2. **Play Protect scanning** runs on the uploaded bundle within minutes and shows
   as *App bundle → Play Protect* (and on the *Publishing overview* as a warning
   if it finds anything). A clean scan is what lets the app install from a Play
   URL without the "unknown app" warning.
3. **The pre-launch report** starts by itself once the internal track has a
   release: Google installs the app on real and virtual phones, crawls the screens
   it can reach without signing in, and reports crashes, ANRs, accessibility
   findings and screenshots. Read it under *Testing → Pre-launch report*.
   Memotic needs a SOMAS sign-in, so the crawl stops at the notice — supply the test
   account in *App content → App access* so reviewers (not the crawler) can go on.
4. **The bundle explorer** (App bundle → version) lists the resulting APKs, the
   signing certificate and the permissions Google read from the manifest. Compare
   them with the six permissions in section 7b.
5. **Content rating and Data safety** are reviewed by hand after the first upload;
   the app cannot go to production until both are approved.

The pictures the listing needs come from the app itself:

```bash
pnpm mobile:store     # .output/store/icon-512.png, feature-graphic.png, screenshots/
pnpm mobile:aab:release   # .output/memotic-<version>-android.aab
```

## 7. Testing tracks

- [ ] **Internal testing**: upload the first bundle, add your own account as a
      tester, install from the opt-in link, and use it for a day: sign in on
      SOMAS, first sync, a reminder, the lock, withdrawal of consent.
- [ ] **Closed testing**: 12 testers for 14 days is the requirement for new
      personal developer accounts before production; plan for it.
- [ ] **Pre-launch report**: read the crashes and the accessibility findings it
      writes, and fix what is real.
- [ ] **Production**: staged rollout, 20 % first.

## 7b. Play Protect and installing outside Play

Play Protect is Google's scanner on the phone. Two different things get blamed on
it, and only one of them is in our hands.

**In our hands (done, keep it this way):**

- [ ] `targetSdkVersion` stays current (36 now). An app built for an old Android is
      exactly what Play Protect flags first.
- [ ] Signed with v2 and v3 schemes (`build.gradle`, signingConfigs.release), not a
      bare debug key.
- [ ] **Every release signed with the same key.** A different key makes the phone
      treat the update as a new, unknown app: Play Protect blocks it, and the user
      has to uninstall Memotic first. The key lives in `~/.memotic/release.properties`.
- [ ] Only the six ordinary permissions: INTERNET, ACCESS_NETWORK_STATE,
      POST_NOTIFICATIONS, USE_BIOMETRIC, RECEIVE_BOOT_COMPLETED, WAKE_LOCK. No
      SMS, call log, accessibility, overlay or install-packages permission.
- [ ] No dynamic code loading (no DexClassLoader, no downloaded APK or DEX), no
      ad SDK, no self-updater. Those are the behaviours that get an app classified
      as harmful rather than merely unknown.
- [ ] The APK is zipaligned and R8-shrunk by the release build, and its mapping
      file is kept.

**Not in our hands:** a warning on a **sideloaded** install. Play Protect warns
about any app that did not come from Play, and no manifest flag, permission or
signature opts an app out of that. The honest answers are:

1. Publish on Play. Installs from the listing are verified by Play Protect and
   show no warning.
2. For the APK on GitHub, say in the install guide what the warning looks like and
   what to tap: *More details*, then *Install anyway* (some phones: *Install
   unknown app* for the browser, then the same). The policy page already explains
   what the app reads, which is what the warning is really about.
3. Never tell users to turn Play Protect off in Settings. That is the one piece of
   advice that makes a phone less safe, and Play's own policy discourages it.

## 8. After the first release

- [ ] The policy page and the in-app notice say the same thing (a change to one is
      a change to both; `CONSENT_VERSION` in `packages/core/src/privacy/consent.ts`
      goes up when the notice changes).
- [ ] Each release updates: the store listing "What's new", `docs/releases/`, the
      download links in `apps/landing/src/data/rilis.json`, and the GitHub release.
- [ ] Reviews answered within a week, especially anything about SOMAS access.
- [ ] Once a year, re-read the Data safety form against the app: permissions in
      `apps/mobile/android/app/src/main/AndroidManifest.xml` and the servers in
      `packages/core/src/privacy/mobile.ts`.
