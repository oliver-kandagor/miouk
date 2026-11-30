# Moodle API inventory for Memotic

What `somas.ouk.ac.ke` exposes, and what Memotic could use next. Probed 28 Nov 2026
without signing in; every probe below is a plain GET that any visitor may make.

## 1. What the site answered

| Probe (public, unauthenticated) | Answer | What it proves |
| --- | --- | --- |
| `GET /login/token.php` with `service=moodle_mobile_app` | `invalidlogin` | The mobile app service exists: a student's own sign-in could mint a session for it |
| `GET /webservice/rest/server.php` | `invalidtoken` | REST endpoint enabled — XML by default, JSON with `moodlewsrestformat=json` |
| `GET /webservice/upload.php` | `missingparam` | File upload endpoint enabled (only relevant if Memotic ever submits) |
| `GET /webservice/pluginfile.php` | `missingparam` | Authenticated file download endpoint enabled — PDFs, slides, submissions |
| `GET /lib/upgrade.txt` · `GET /UPGRADING.md` | 4.4 last · 4.5.1+ first | Moodle **4.5 or later**; theme **Fordson** |
| `GET /admin/webservice/documentation.php` | 303 → sign-in | The site's own API docs page exists for admins |

## 2. The two ways to reach the data

**Today — the session Memotic already holds.** The student signs in inside Memotic's
own WebView; the cookie never reaches JavaScript, and the native layer calls the
five functions allowlisted in `packages/core/src/moodle/calls.ts` plus five
allowlisted HTML pages. Any function added to `ALLOWED_FUNCTIONS` works with that
same session: no admin action, no second sign-in.

**Alternative — the mobile service.** The site would issue a per-student session
for `moodle_mobile_app`, and then any function in that service is callable over
HTTPS with `wsfunction` and `moodlewsrestformat=json`. The trade-off: Memotic would
handle the student's password (or keep the issued session value), and single
sign-on accounts cannot mint one at all. The cookie path stays the safer default;
the mobile service is what unlocks calls when reading a page is too heavy.

## 3. The inventory

Legend — **Access**: `in Memotic` = already called, `mobile service` = in the stock
Moodle mobile service (confirm on the site), `ask admin` = the site admin must add
it to a service or the plugin must be installed. **Kind**: read or write.

### Session and identity

| Function | What it gives Memotic | Access | Kind |
| --- | --- | --- | --- |
| `core_webservice_get_site_info` | user id, name, avatar, site release, callable functions | mobile service | read |
| `core_session_time_remaining` | seconds left in the session — the keeper's heartbeat | in Memotic | read |
| `core_user_get_user_preferences` | the student's SOMAS preferences | mobile service | read |
| `core_user_get_course_user_profiles` | name, picture, profile fields of participants | mobile service | read |
| `core_user_get_users_by_field` | resolve a user by id, email or username | mobile service | read |
| `auth_email_get_signup_settings` | sign-up rules, no session needed | mobile service | read |

### Courses and content

| Function | What it gives Memotic | Access | Kind |
| --- | --- | --- | --- |
| `core_course_get_contents` | every section, activity and file URL of a course | mobile service | read |
| `core_course_get_enrolled_courses_by_timeline_classification` | courses by timeline — the course list today | in Memotic | read |
| `core_enrol_get_users_courses` | enrolled courses with progress and dates | mobile service | read |
| `core_course_get_courses_by_field` | course records by id, shortname, idnumber | mobile service | read |
| `core_course_search_courses` | search the catalogue | mobile service | read |
| `core_course_get_recent_courses` | recently opened courses | mobile service | read |
| `core_course_get_updates_since` | only what changed after a timestamp | mobile service | read |
| `core_course_check_updates` | update flags for modules since a timestamp | mobile service | read |
| `core_course_get_course_module` | one activity's metadata | mobile service | read |
| `core_course_get_course_module_by_instance` | activity metadata from an instance id | mobile service | read |
| `core_course_get_categories` | faculty and department tree | mobile service | read |
| `core_courseformat_get_state` | course page state: sections, visibility | in Memotic | read |
| `core_enrol_get_course_enrolment_methods` | enrolment methods a course offers | mobile service | read |
| `core_group_get_course_groups` | the course's groups | mobile service | read |
| `core_enrol_get_enrolled_users` | classmates and lecturers | mobile service | read |
| `core_get_component_strings` | module names in the app's language | mobile service | read |

### Assignments

| Function | What it gives Memotic | Access | Kind |
| --- | --- | --- | --- |
| `mod_assign_get_assignments` | all assignments: due, cut-off, description, types, max grade | mobile service | read |
| `mod_assign_get_submission_status` | submission, files, grade, rubric, marker feedback | mobile service | read |
| `mod_assign_get_user_flags` | personal flags on assignments | mobile service | read |
| `mod_assign_get_grades` | grades for a list of assignments | mobile service | read |
| `mod_assign_get_submissions` | submissions of one assignment | mobile service | read |
| `mod_assign_get_user_mappings` | submission plugin user mappings | mobile service | read |
| `mod_assign_save_submission` | save or upload a submission | ask admin | write |
| `mod_assign_submit_for_grading` | finalise a submission | ask admin | write |

### Grades

| Function | What it gives Memotic | Access | Kind |
| --- | --- | --- | --- |
| `gradereport_user_get_grade_items` | per-item grades, weights, feedback, course total | mobile service | read |
| `gradereport_overview_get_course_grades` | course totals across all courses | mobile service | read |
| `core_grades_get_gradeitems` | grade items and their settings | mobile service | read |
| `core_grades_get_gradable_users` | who can be graded (teacher view) | ask admin | read |
| `core_grades_create_gradecategories` | create categories | ask admin | write |
| `core_grades_update_grades` | change grades | ask admin | write |

### Attendance (`mod_attendance` plugin — install and expose it first)

| Function | What it gives Memotic | Access | Kind |
| --- | --- | --- | --- |
| `mod_attendance_get_courses_with_today_sessions` | courses with a session today, and whether the student is marked | ask admin | read |
| `mod_attendance_get_session` | one session: time, group, description | ask admin | read |
| `mod_attendance_get_sessions` | sessions in a date range | ask admin | read |
| `mod_attendance_update_user_status` | mark attendance (teacher) | ask admin | write |

### Calendar

| Function | What it gives Memotic | Access | Kind |
| --- | --- | --- | --- |
| `core_calendar_get_action_events_by_timesort` | action events in a time window — the task engine today | in Memotic | read |
| `core_calendar_get_action_events_by_courses` | the same events for listed courses | mobile service | read |
| `core_calendar_get_calendar_monthly_view` | a month grid with events | mobile service | read |
| `core_calendar_get_calendar_day_view` | one day, with course colours | mobile service | read |
| `core_calendar_get_calendar_upcoming_view` | the upcoming-events block as data | mobile service | read |
| `core_calendar_get_calendar_events` | site and course events | mobile service | read |
| `core_calendar_get_calendar_export_token` | per-student subscription for Google or Apple | mobile service | read |
| `core_calendar_get_allowed_event_types` | event types the student may create | mobile service | read |
| `core_calendar_create_calendar_events` | add an event | ask admin | write |

### Messages and notifications

| Function | What it gives Memotic | Access | Kind |
| --- | --- | --- | --- |
| `message_popup_get_popup_notifications` | the notification popup feed — used today | in Memotic | read |
| `core_message_get_conversations` | conversations with unread counts | mobile service | read |
| `core_message_get_conversation_messages` | messages in one conversation | mobile service | read |
| `core_message_get_messages` | messages in a time range | mobile service | read |
| `core_message_get_unread_conversation_counts` | unread counts only | mobile service | read |
| `core_message_get_user_notification_preferences` | which notifications the student wants | mobile service | read |
| `core_message_mark_message_read` | mark read | ask admin | write |
| `core_message_send_instant_messages` | send a message | ask admin | write |

### Forums

| Function | What it gives Memotic | Access | Kind |
| --- | --- | --- | --- |
| `mod_forum_get_forums_by_courses` | forums in the student's courses | mobile service | read |
| `mod_forum_get_forum_discussions` | discussions, paginated | mobile service | read |
| `mod_forum_get_discussion_posts` | posts inside a discussion | mobile service | read |
| `mod_forum_get_forum_access_information` | what the student may do there | mobile service | read |
| `mod_forum_add_discussion_post` | reply in a forum | ask admin | write |

### Files

| Function | What it gives Memotic | Access | Kind |
| --- | --- | --- | --- |
| `core_files_get_files` | private files, course files, content-bank items | mobile service | read |
| `GET /webservice/pluginfile.php` | download any file URL another call returned | mobile service | read |
| `core_files_get_unused_draft_itemid` | a draft area id, first step of an upload | ask admin | read |
| `POST /webservice/upload.php` | upload a file into a draft area | ask admin | write |

### Progress and completion

| Function | What it gives Memotic | Access | Kind |
| --- | --- | --- | --- |
| `core_completion_get_activities_completion_status` | activity completion per course | mobile service | read |
| `core_completion_get_course_completion_status` | course completion and criteria | mobile service | read |
| `core_course_get_user_navigation_options` | what the student may open in a course | mobile service | read |
| `core_completion_update_activity_completion_status_manually` | tick an activity complete | ask admin | write |

### Quizzes

| Function | What it gives Memotic | Access | Kind |
| --- | --- | --- | --- |
| `mod_quiz_get_quizzes_by_courses` | quizzes with open and close windows | mobile service | read |
| `mod_quiz_get_quiz_access_information` | whether an attempt is possible now | mobile service | read |
| `mod_quiz_get_user_quiz_attempts` | attempts: state, grade, timestamps | mobile service | read |
| `mod_quiz_get_attempt_review` | the reviewed attempt after it closes | mobile service | read |
| `mod_quiz_start_attempt` | begins an attempt | ask admin | write |

### Other activities

| Function | What it gives Memotic | Access | Kind |
| --- | --- | --- | --- |
| `mod_lesson_get_user_grade` | lesson score | mobile service | read |
| `mod_lesson_get_user_timers` | time spent in a lesson | mobile service | read |
| `mod_choice_get_choice_options` | options and counts of a choice activity | mobile service | read |
| `mod_choice_get_choice_results` | results of a choice activity | mobile service | read |
| `mod_feedback_get_feedback_access_information` | whether an evaluation is open | mobile service | read |
| `mod_workshop_get_user_plan` | workshop phases and tasks | mobile service | read |
| `mod_workshop_get_grades` | workshop grades | mobile service | read |
| `core_notes_get_course_notes` | notes and feedback notes about the student | mobile service | read |
| `core_comment_get_comments` | comments on activities and grades | mobile service | read |
| `core_badges_get_user_badges` | earned badges with images | mobile service | read |
| `core_badges_get_user_badge_by_hash` | one badge, for deep links | mobile service | read |

### Blocks and dashboard

| Function | What it gives Memotic | Access | Kind |
| --- | --- | --- | --- |
| `core_block_get_dashboard_blocks` | dashboard blocks as data | mobile service | read |
| `core_block_get_course_blocks` | course blocks: progress, recent activity | mobile service | read |
| `block_recentlyaccesseditems_get_recent_items` | recently accessed modules | mobile service | read |
| `block_starredcourses_get_starred_courses` | starred courses | mobile service | read |
| `core_block_fetch_addable_blocks` | blocks that could be added | ask admin | read |
| `core_course_set_favourite_courses` | star or unstar a course | ask admin | write |

## 4. Where the wins are, in order

1. **`core_course_get_contents`** — one call per course returns sections,
   activities and a download URL per file. Today a course page is read as HTML
   just to learn a course's name; this replaces that and adds resources, folders,
   links and quizzes. The biggest visible gain for students.
2. **`mod_assign_get_assignments`** — due dates, cut-off dates, descriptions,
   allowed file types and submission state for every assignment, instead of
   calendar action events plus a page read per assignment.
3. **`gradereport_user_get_grade_items`** — per-item grades, weights, feedback
   text and the course total for the signed-in student: one call, no HTML.
4. **`core_course_get_updates_since`** — pass the last sync time and get only what
   moved. That is exactly the background-watching job, at a fraction of the
   150-requests-a-day budget.
5. **`mod_assign_get_submission_status`** — submission files, online text, grade,
   rubric and the marker's comments for one assignment.
6. **`mod_attendance_get_courses_with_today_sessions`** — attendance is a plugin,
   so this is the one place a site admin must act: install or expose its functions.
7. **`core_calendar_get_calendar_export_token`** — students subscribe SOMAS's own
   calendar in Google or Apple instead of Memotic's published copy.
8. **`core_message_get_conversations`** — conversations and unread counts as data
   (reading only; replying breaks the read-only rule).

## 5. What a site admin has to do

- **See the exact enabled set:** Site administration → Server → Web services →
  External services → *Moodle mobile app* → Functions.
- **See every signature:** Site administration → Server → Web services → API
  Documentation (`/admin/webservice/documentation.php`) prints parameters and
  return shapes; worth exporting once for the team.
- **Add a missing function** (attendance, quizzes, workshops) on the same screen.
  Memotic's sign-in does not change.
- **Capabilities decide the rows:** a student reads only their own records;
  `core_enrol_get_enrolled_users` lists classmates only if the site allows it.
- **Nothing to do** for calls made through Memotic's own session: adding the
  function to the allowlist in `packages/core/src/moodle/calls.ts` is enough,
  provided the site enabled that function for the service Memotic uses.

## 6. Deliberately left out

These exist and are reachable, but they write, or they belong to teachers and
administrators — they contradict Memotic's rule that it never changes anything on
SOMAS: `mod_assign_save_submission`, `mod_assign_submit_for_grading`,
`core_calendar_create_calendar_events`, `core_message_send_instant_messages`,
`mod_forum_add_discussion_post`,
`core_completion_update_activity_completion_status_manually`,
`core_user_update_user_preferences`, `core_grades_update_grades`,
`core_enrol_manual_enrol_users`, the whole `mod_quiz_*` attempt flow, and every
`tool_*` or `core_config_*` admin call.

## Sources

- Live probes of `somas.ouk.ac.ke`, 28 Nov 2026.
- Moodle developer docs:
  [Web service API functions](https://docs.moodle.org/dev/Web_service_API_functions),
  [External services (4.5)](https://moodledev.io/docs/4.5/apis/subsystems/external).

Membership of the *Moodle mobile app* service varies per site; confirm on the
admin pages above before relying on a function.
