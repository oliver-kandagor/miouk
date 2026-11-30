// The user guide's words in English (/en/panduan/): the same shape and the
// same facts as pakai.ts, with the apps' own English names for their pages
// and buttons (packages/core/src/i18n).
import type { KataPakai } from './pakai';

export const pakaiEn: KataPakai = {
  remah: 'You are here',
  beranda: 'Home',
  panduan: 'Guide',
  kaki: 'User guide',
  isiHalaman: 'On this page',
  dataContoh: "Every screen in this guide is drawn from the app's own code, with sample data.",
  perbesar: 'See it larger',
  lain: 'Other guides',
  belumPasang: 'Not installed yet?',
  caraPasang: 'See how to install',
  arah: {
    judul: 'Want to see how it works?',
    isi: 'Every page is explained one by one, with its screen: tasks, attendance, the calendar, and how to connect SOMAS.',
    mulai: { nama: 'What Memotic is for', isi: 'What it does, where the data comes from, and how to connect SOMAS.' },
  },
  bantuanTitle: 'Still stuck?',
  bantuanIsi: 'Write your question in the feedback form. Do not send your student number, password or grades.',
  kirimMasukan: 'Send feedback',
  indeks: {
    judul: 'The Memotic guide.',
    kenapa: 'What Memotic is for, how it connects to SOMAS, and what you can do on each of its pages.',
    deskripsi: 'The full guide to Memotic: what it is for, how to connect SOMAS, and every feature of the Android app.',
    fungsi: {
      judul: 'What Memotic is for',
      isi: [
        'At OUK, coursework lives in several places: tasks and attendance in SOMAS, session and exam dates in the academic calendar, and your weekly class times in your own notes.',
        'Memotic reads them from your own account and shows them in one place: every task by due date, updates when a material is added or a deadline moves, attendance, and the academic calendar. Before a deadline passes, Memotic reminds you.',
        'Memotic only shows and reminds. Tasks are still handed in on SOMAS.',
      ],
      gambar: [
        { jenis: 'hp', nama: 'ringkasan', ket: 'The phone app: the Overview screen.' },
      ],
    },
    sumber: {
      judul: 'Where the data comes from',
      isi: 'Four sources. Everything is read from your account and kept on your device only.',
      daftar: [
        { nama: 'SOMAS', label: 'Required', isi: 'The core of Memotic. It connects through your SOMAS session, with no password.', dapat: ['Tasks and their due dates', 'New materials, tasks and announcements', 'Changed deadlines', 'Attendance, summed up and by session'] },
        { nama: 'OUK academic calendar', label: 'Automatic', isi: 'From the Open University of Kenya’s own calendar. Nowhere to sign in.', dapat: ['Teaching sessions and unit registration', 'Mid-session and end-of-session examinations', 'Kenyan public holidays', 'Graduation'] },
      ],
    },
    tidak: {
      judul: 'What Memotic does not do',
      daftar: [
        'It never asks for, reads or keeps your SOMAS password.',
        'It changes nothing on SOMAS. Memotic only reads.',
        'It does not hand in tasks, and does not fill in KRS, surveys or attendance.',
        'It sends your data to no server. No ads and no tracking.',
        'It is not an official Open University of Kenya app. For anything that matters, check SOMAS and the university’s own documents.',
      ],
    },
    sikola: {
      judul: 'Connecting to SOMAS',
      isi: "Memotic has no sign-in page. You sign in on SOMAS's real page, and Memotic uses that session.",
      android: {
        nama: 'In the phone app',
        langkah: [
          'Open Memotic and tap Sign in to SOMAS.',
          "SOMAS's sign-in page opens inside the app. Sign in as usual: you type your password on SOMAS's page, not in Memotic.",
          'Choose the courses to follow and whether you want reminders.',
          'Memotic gets your tasks, courses and attendance. Done.',
        ],
      },
      catatan: 'A SOMAS session has a time limit. When Memotic says "Sign in to SOMAS again", sign in the same way. Your latest data stays on screen.',
    },
    pilih: {
      judul: 'Each feature, explained',
      isi: 'The same features, in different layouts. Pick the one you use.',
      android: { nama: 'The Android app', isi: 'Overview, tasks, calendar, attendance, the Week board, watching for new tasks and reminders.' },
    },
  },
  android: {
    nama: 'Android',
    judul: 'The phone app guide.',
    kenapa: "Everything you can do in Memotic's Android app, from Overview to the Week board.",
    deskripsi: "The full guide to Memotic's Android app: overview, tasks, academic calendar, attendance, the Week board, watching for new tasks and reminders.",
    bagian: [
      {
        id: 'ringkasan',
        judul: 'Overview',
        isi: [
          'The first screen when Memotic opens. Five tabs sit at the bottom: Overview, Tasks, Calendar, Attendance and More.',
          'Memotic updates on its own when opened if its data is older than 15 minutes.',
        ],
        bisa: [
          'See the task due soonest and the time left, then tap Open for its details.',
          'Read three numbers: overdue tasks, deadlines this week, and days left until finals.',
          'See the next tasks and what is due in the next 7 days.',
          'See your average attendance and the next academic calendar event.',
          'Pull the screen down to update, at most once every 5 minutes.',
        ],
        gambar: [{ jenis: 'hp', nama: 'ringkasan', ket: "Overview in the phone app: the task due soonest and this week's three numbers." }],
      },
      {
        id: 'tugas',
        judul: 'Tasks',
        isi: ['Every task from the courses you follow, grouped by day. Tap a task to open its details.'],
        bisa: [
          'Filter with the buttons on top: All, Overdue, Today and This week for what is not done yet; Done, Graded and Long past due for the history.',
          'Search for a task or a course.',
          'Tap the circle on the right of a task to mark it as done. A task graded on SOMAS shows Graded in that circle’s place.',
          'Tap Show grades to see the numbers. They are hidden by default.',
          'Tap the + button on top to add your own task, such as a presentation that is not on SOMAS.',
          'In the details: split the task into small steps and write a note.',
          'In the details: set a personal due date for a task SOMAS gives no due date.',
          'From the three-dot button: Open on SOMAS, Add to the phone’s calendar, or Snooze reminder.',
        ],
        gambar: [
          { jenis: 'hp', nama: 'tugas', ket: 'The Tasks tab: filters on top, tasks grouped by day.' },
          { jenis: 'hp', nama: 'tugas-rincian', ket: 'Task details: steps, a note and the Mark as done button.' },
        ],
        catatan: 'Mark as done only marks it in Memotic, so its reminders stop. Handing in the task still happens on SOMAS.',
      },
      {
        id: 'kalender',
        judul: 'The academic calendar',
        isi: ['The OUK academic calendar and your deadlines. The dates come from the official calendar, and each event names its source.'],
        bisa: [
          'See the next event, its countdown, and which lecture week it is.',
          'Switch between the List and Month views.',
          'Tap a category to filter: Academic, Exams, Administration, Holidays and more.',
          'Tap the bell icon to choose which dates remind you: KRS, tuition, midterms, finals and other deadlines.',
          'Add a public calendar to Google Calendar from the "Add to your calendar" section.',
        ],
        gambar: [{ jenis: 'hp', nama: 'kalender', ket: 'The Calendar tab: the countdown to finals and the list of events.' }],
      },
      {
        id: 'presensi',
        judul: 'Attendance',
        isi: ['Your attendance from SOMAS. It updates on its own once a day, and the sessions of a course load when you open it.'],
        bisa: [
          'See your average attendance and the course with the lowest percentage.',
          'See the percentage, sessions and points of each course.',
          'Tap a course to see the status of each session: Present, Late, Excused or Absent.',
        ],
        gambar: [
          { jenis: 'hp', nama: 'presensi', ket: "The Attendance tab: the average and each course's percentage." },
          { jenis: 'hp', nama: 'presensi-rincian', ket: "One course's attendance: the status of each session." },
        ],
        catatan: 'Memotic only reads attendance. Recording your attendance still happens on SOMAS.',
      },
      {
        id: 'lainnya',
        judul: 'More',
        isi: ['The fifth tab holds everything without a tab of its own. At its top you see whether SOMAS is connected and when Memotic last updated.'],
        bisa: [
          'Latest updates: what changed in your courses.',
          'Courses: choose which to follow, change their names and colours.',
          'Settings: reminders, watching, appearance and your data.',
          'Help: frequent questions, with search.',
          'About and Privacy: the app version and what is kept.',
          'The Week board lives in the Calendar tab, with the units you add yourself.',
        ],
        gambar: [{ jenis: 'hp', nama: 'lainnya', ket: 'The More tab: Latest updates, Courses, Settings, Help, About and Privacy.' }],
      },
      {
        id: 'mata-kuliah',
        judul: 'Courses',
        isi: ['Open it from More. Tasks, updates and attendance come only from the courses you follow.'],
        bisa: ['Turn following on or off for each course with the switch on its right.', "Change a course's display name and colour."],
        gambar: [{ jenis: 'hp', nama: 'mata-kuliah', ket: 'Courses: the switch on the right follows a course or stops following it.' }],
      },
      {
        id: 'pantau',
        judul: 'Watch for new tasks',
        isi: [
          'Turn it on under More, Settings, the Notifications section. Memotic then checks SOMAS in the background, about every 20 minutes by day and 110 minutes at night, and tells you about a new task, a moved deadline, a grade, a forum post or a new material.',
          'While it is on, your SOMAS session stays active on this phone, so you are rarely asked to sign in again. That is why Memotic offers the app lock.',
        ],
        bisa: [
          'Turn it on or off anytime. When off, Memotic updates when opened, when you pull the screen down, or when you tap Update.',
          "Allow Memotic to run in the background in the phone's app settings, if your phone often puts it to sleep.",
          'Choose the notification sound for new tasks and updates.',
          "Open SOMAS's preferences to turn on email from SOMAS alongside Memotic.",
        ],
        gambar: [{ jenis: 'hp', nama: 'pengaturan', ket: 'Settings: Watch for new tasks on top, then task reminders.' }],
        catatan: 'Easy on the battery: each check is one small request. Watching pauses on its own when Memotic has not been opened for 7 days.',
      },
      {
        id: 'pengingat',
        judul: 'Deadline reminders',
        isi: ['Notifications on your phone before a deadline. They are scheduled on this phone for the next 7 days, so open Memotic now and then to keep them current.'],
        bisa: [
          'Choose when to be reminded, from 3 days to 1 hour before the deadline.',
          'Set quiet hours. The last reminder before a deadline can still come through.',
          'Turn on the morning summary at the time you choose.',
          'Choose the notification sound, silent included.',
          'Choose which academic calendar dates remind you.',
        ],
        catatan: "If reminders do not show, make sure Memotic's notifications are allowed in the phone's Settings. They can be a few minutes late because Android saves battery.",
      },
      {
        id: 'keamanan',
        judul: 'Lock, privacy and data',
        isi: ['Your SOMAS session is stored encrypted with a key in the Android Keystore, and never leaves this phone.'],
        bisa: [
          "App lock: asks for your fingerprint or the phone's screen lock each time Memotic opens.",
          'Privacy mode: masks names, grades and attendance percentages on screen.',
          'Nickname, due time format, and animation (Automatic, Full or Light).',
          'Sign out and delete data: deletes the session, all data and scheduled reminders on this phone. Nothing on SOMAS is touched.',
          'Copy info for a bug report: the version and technical notes, with no name, student number, session or task contents.',
        ],
      },
      {
        id: 'versi',
        judul: 'Updating the app',
        isi: ['Memotic is not on Google Play yet, so a new version is installed from an APK file. Memotic tells you when there is one, and never downloads it by itself.'],
        bisa: [
          'When "New version available" shows, tap Download. The phone\'s browser opens the download.',
          'Open the downloaded file and choose Update. Your data stays.',
          'Tap Later if now is not a good time. The notice comes back a few days later.',
        ],
        catatan: 'Memotic needs Android 8 or later and Android System WebView 111 or newer. If the screen is blank or shows "Update needed", update Android System WebView in the Play Store.',
      },
      {
        id: 'masalah',
        judul: 'When something looks off',
        isi: ['The full answers are under More, Help. These are asked most.'],
        bisa: [
          'A task is missing: check that its course is followed under More, Courses.',
          'Asked to sign in again while watching is on: your phone held Memotic back for too long. Sign in again, then allow Memotic to run in the background.',
          "Reminders do not show: check Memotic's notification permission and quiet hours.",
          'Memotic says it cannot read SOMAS properly: open More, Settings, Copy info for a bug report, and send the text.',
        ],
      },
    ],
  },
};
