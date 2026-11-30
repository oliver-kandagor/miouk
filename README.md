# Memotic

**An unofficial academic companion for students of the Open University of Kenya (OUK).**

Memotic reads your own SOMAS account (`somas.ouk.ac.ke`) and OUK's published academic calendar, and puts
what a student actually needs in one place: every task and deadline, attendance, the semester's dates,
a weekly timetable you keep yourself, and reminders that arrive before the deadline does.

It never asks for a password, never writes anything to SOMAS, and has no server of its own: what it reads
stays on the device it was read on.

- Website: <https://memotic.vercel.app>
- Download (Android): <https://github.com/oliver-kandagor/miouk/releases/latest>
- Code: <https://github.com/oliver-kandagor/miouk>
- Support the project: <https://ko-fi.com/its_kanda>
- Report a problem: <https://github.com/oliver-kandagor/miouk/issues>
- License: MIT

---

## Why it exists

OUK teaches online, so the whole degree lives in one Moodle site and a PDF of dates. In practice that means
opening SOMAS several times a day to answer the same four questions:

1. What is due, and when?
2. Did I miss something?
3. When does the next session, exam or holiday actually start?
4. When is my next class?

Memotic answers those without a password prompt every time, and without a dashboard full of things a student
cannot act on. It is built by a student, for students, and it is not an official OUK product.

## What it does

| Area | What you get |
| --- | --- |
| **Tasks** | Every assignment and deadline from the courses you follow, soonest first, with the unit, the due time and a link to the task in SOMAS. Tasks you write down yourself sit in the same list. |
| **Grades of a task** | A graded task is marked done by itself, so the list does not fill up with finished work. The number stays hidden until you choose to show it. |
| **Attendance** | Attendance for each unit, read only, never filled in. |
| **Calendar** | OUK's teaching sessions, unit registration, mid-session and end-of-session examinations, and Kenyan public holidays, in East Africa Time. A date OUK has not announced is marked as an estimate, never presented as fact. |
| **Week board** | A weekly timetable (day columns, hour rows, a line at the current hour) built from the units you add once, with SOMAS deadlines in the same grid. |
| **Reminders** | A silent morning summary of what is due today and tomorrow, deadline reminders, and quiet hours from 22:00 to 06:00. |

## What it never does

- It never asks for, reads or stores your SOMAS password. It uses the session you already have.
- It never writes to SOMAS: no submission, no attendance, no edit.
- It sends no data about you anywhere. There is no Memotic server.
- It shows no ads and runs no trackers.

## Where the data comes from

| Source | Read | Notes |
| --- | --- | --- |
| `somas.ouk.ac.ke` | Tasks, deadlines, new material, attendance, task grades | Read only, from your own session, with a daily request ceiling. |
| `ouk.ac.ke/api/calendar` | Teaching sessions, exams, registration windows | Public, no account, no data about you. |
| Kenya's Public Holidays Act | National holidays | Bundled with the app. |

The calendar is generated into `packages/core/src/calendar/data/` by a script, so dates ship inside the app
and never depend on a download at first launch.

## Repository layout

```
apps/
  mobile/       the Android app (Capacitor + React), the release you download
  landing/      the website (Astro): English only, Android only
  extension/    the browser extension from an earlier, university-specific build (not shipped)
packages/
  core/         data model, SOMAS reads, calendar, reminders, i18n, privacy text
  ui/           shared components, design tokens, the week board's pieces
memotic-web/      the calendar dashboard as a standalone web front end (demo data)
API.md          the SOMAS (Moodle) functions Memotic may call, and what each needs
```

`apps/extension/` is kept for its shared code and its test suite; the product is the Android app.

## Get it running

Requirements: **Node 24**, **pnpm**, and for the Android build **JDK 21** and the Android SDK.

```bash
pnpm install

# the Android app in a browser (sample data, no SOMAS account needed)
pnpm --filter @memotic/mobile dev

# a debug APK -> .output/memotic-<version>-android-debug.apk
pnpm mobile:apk:debug

# a signed release APK -> .output/memotic-<version>-android-release.apk
pnpm mobile:apk:release

# the website -> apps/landing/dist
pnpm --filter @memotic/landing build
pnpm --filter @memotic/landing preview
```

The Android build needs `JAVA_HOME` pointing at a JDK 21 and `ANDROID_HOME` at the SDK. On a Mac:

```bash
export JAVA_HOME=$(/usr/libexec/java_home -v 21)
export ANDROID_HOME="$HOME/Library/Android/sdk"
```

### Tests and checks

```bash
pnpm typecheck                          # every package
pnpm lint
pnpm --filter @memotic/mobile test        # app: week board, reminders, sync, storage
pnpm --filter @memotic/extension test     # core behaviour: SOMAS parsing, calendar, notifications
pnpm --filter @memotic/landing test       # the website's own rules (text, security, motion)
pnpm --filter @memotic/landing check:teks # no separators, text budgets, English only
```

## Contributing

Contributions are welcome, especially from OUK students who know where the app is wrong.

1. **Open an issue first** for anything larger than a typo: what you expected, what happened, the unit
   and the screen. Do not paste your registration number, password, grades or screenshots with personal
   data in them.
2. **Fork, branch, and keep the change small.** One subject per pull request: a bug, a feature, a
   translation fix.
3. **Match the code that is there.** TypeScript strict, no new dependencies without a note in the pull
   request explaining why the existing ones cannot do it, comments that say *why* rather than *what*.
4. **Run `pnpm typecheck` and the tests of the package you touched** before opening the pull request.
5. **Say what you checked.** "Installed the debug APK on a Pixel 6a, opened Kalender, the week board
   shows the units I added" is worth more than "works".

### Rules the project will not bend

- **Read only.** Nothing in Memotic may write to SOMAS, submit a task, or fill in attendance.
- **No credentials.** No password field, no token storage, no scraping behind a login the student did not
  open themselves.
- **No server.** Nothing about a student leaves their device. A feature that needs a backend is out of
  scope for this repository.
- **No invented facts.** A date OUK has not published is marked as an estimate. Do not remove that marking.
- **English in the product.** The website is English only, and new UI copy follows the app's English
  dictionary in `packages/core/src/i18n/`.

### Where things live

| You want to change | Look at |
| --- | --- |
| A screen's layout or wording | `apps/mobile/src/screens/`, words in `packages/core/src/i18n/` |
| Which SOMAS functions are called | `packages/core/src/moodle/calls.ts` (the allowlist) |
| Academic dates | `apps/mobile/scripts/calendar-ouk.ts` + `calendar-ouk-supplement.json` |
| Reminders and quiet hours | `packages/core/src/reminders/` |
| The website's copy | `apps/landing/src/teks/` (English) |
| Colours, type, radii | `packages/ui/src/tokens/palette.css` |

### Refreshing the academic calendar

```bash
pnpm --filter @memotic/mobile run calendar:ouk
```

It reads OUK's public calendar feed, merges the announced sessions and Kenya's public holidays, validates
the result against the schema and writes `packages/core/src/calendar/data/2026-2027.json`.

## How the app talks to SOMAS

Memotic uses Moodle's own web services through the session cookie the student already has, and only the
functions listed in `packages/core/src/moodle/calls.ts`. `API.md` lists every function the site exposes,
which of them Memotic uses, and which need an administrator to enable them.

Request ceilings live in `packages/core/src/moodle/limits.ts` (with a remote override), so the app never
hammers the university's server.

## Privacy, in short

The app shows its privacy notice when you tap Sign in to SOMAS, before the login page opens, and asks again if the
notice changes.
The full policy is at <https://memotic.vercel.app/privacy/>, and inside the app under More, Privacy, and in
Settings, Privacy consent.

Everything Memotic reads is stored on the device, in the app's own storage. Deleting the app, *Sign out and
delete data*, or *Withdraw consent and delete data* in Settings removes all of it. Nothing is uploaded, and the
only outside addresses the app contacts are SOMAS (your account) and the public settings file that carries the
request ceiling and release information.

## Publishing to Play

`docs/play-console.md` is the checklist: the store listing, the declarations the console asks for, the data
safety answers that match this app, and the commands that build the bundle (`pnpm mobile:aab:release`).

## Credits

Built and maintained by Oliver Kandagor, for OUK students. Icons: [Phosphor Icons](https://phosphoricons.com)
(MIT). The brand mark is the project's own.

If Memotic saves you a missed deadline, you can [buy a coffee](https://ko-fi.com/its_kanda). It is optional,
and the app is complete without it.
