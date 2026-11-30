// Attendance (M8c.1, cards; rebuilt as stat cards 30 Nov 2026). The focal
// point: a hero card with a half gauge of the average, a tick at the goal and
// a split bar of the followed courses (on track, behind, no data), then one
// small card each for the units attended, the assignments, the CATs and the
// exams, then one card per followed course with its own four numbers. A
// course's sessions: a header card with the ring, then one group card per
// month (date tile, session, status pill).
// The same rules as the extension: the recap updates in syncs at most once
// a day and on Perbarui (2-minute cooldown, the header's button or a pull);
// opening a view fetches only a missing or day-old copy; sessions only when
// opened. Every page is checked against the active account (core).

import { useEffect, useMemo, useRef, useState } from 'react';
import { activeCourseIds } from '@memotic/core/courses/active-score';
import { assignCourseColors } from '@memotic/core/courses/colors';
import { courseAlias } from '@memotic/core/courses/display-name';
import { formatDateKey } from '@memotic/core/calendar/countdown';
import { ATTENDANCE_GOAL, buildAttendanceCards, countPercent, type Count, type GaugeBucket } from '@memotic/core/attendance/cards';
import { formatAgo } from '@memotic/core/format/time';
import { mobileDash, mobileWords } from '@memotic/core/i18n/mobile';
import { remarkText, sessionTimeText } from '@memotic/core/presensi/display';
import { courseStatus } from '@memotic/core/presensi/service';
import { EMPTY_PRESENSI, type AttendanceStatus, type RecapRow, type SessionRow } from '@memotic/core/presensi/types';
import { gradedCmIds } from '@memotic/core/tasks/grade-view';
import { localParts } from '@memotic/core/reminders/zoned';
import type { CourseRecord } from '@memotic/core/types';
import { presensiNote } from '@memotic/ui/dashboard/PresensiParts';
import { useI18n } from '@memotic/ui/i18n';
import { MemoticMascot } from '@memotic/ui/mascot/MemoticMascot';
import { Card, Chip, EmptyCard, Tile } from '@memotic/ui/mobile/cards';
import { PillButton } from '@memotic/ui/mobile/controls';
import { HalfGauge } from '@memotic/ui/mobile/gauge';
import { ProgressRing } from '@memotic/ui/mobile/ring';
import { courseTint, initials, type TintColor } from '@memotic/ui/mobile/tint';
import { Private, usePrivacy } from '@memotic/ui/private';
import { timeZone, useMobileData } from '../shell/data';
import type { Screen } from '../shell/nav';
import { useScreenRefresh } from '../shell/screen-refresh';
import { refreshPresensi } from '../sync';

const pct = (v: number, locale: string) => v.toLocaleString(locale === 'en' ? 'en-US' : 'id-ID', { maximumFractionDigits: 1 });

/** Alpa is the one status in the warning color. */
const STATUS_TINT: Record<AttendanceStatus, TintColor | null> = { present: null, late: null, excused: null, unknown: null, absent: 'soon' };

export function AttendanceScreen({ courseId, go }: { courseId: number | null; go: (s: Screen) => void }) {
  const { m, locale } = useI18n();
  const d = mobileDash(locale);
  const pw = d.presensi;
  const w = mobileWords(locale);
  const { data, platform } = useMobileData();
  const user = data!.user!;
  const presensi = user.presensi ?? EMPTY_PRESENSI;
  const masked = usePrivacy();
  const followed = useMemo(() => {
    const active = activeCourseIds(user.courses);
    return user.courses.filter((c) => active.has(c.id)).sort((a, b) => courseAlias(a).localeCompare(courseAlias(b), 'id'));
  }, [user.courses]);
  const colors = useMemo(() => assignCourseColors(followed), [followed]);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const retry = useRef<number | null>(null);
  const cards = useMemo(
    () =>
      buildAttendanceCards({
        followed: followed.map((c) => c.id),
        tasks: user.tasks,
        taskState: user.taskState,
        rows: presensi.recap?.rows,
        goal: ATTENDANCE_GOAL,
        now: data!.now,
        graded: gradedCmIds(user.changes, user.taskGrades),
      }),
    [followed, user.tasks, user.taskState, user.changes, user.taskGrades, presensi.recap, data],
  );

  const rows = new Map((presensi.recap?.rows ?? []).map((r) => [r.courseId, r]));
  const course = courseId === null ? null : (followed.find((c) => c.id === courseId) ?? null);
  const row = courseId === null ? undefined : rows.get(courseId);
  const detail = row ? presensi.details[String(row.cmid)] : undefined;
  const fetchedAt = course ? (detail?.fetchedAt ?? null) : (presensi.recap?.fetchedAt ?? null);

  const ask = async (force: boolean): Promise<string> => {
    const target = course ? 'detail' : 'recap';
    const hasData = target === 'recap' ? presensi.recap !== null : detail !== undefined;
    setBusy(true);
    const outcome = await refreshPresensi(platform, target, courseId, force).catch(() => null);
    setBusy(false);
    const line = outcome?.status === 'failed' && outcome.reason === 'offline' ? w.app.offline : presensiNote(outcome, target, force, hasData, pw);
    setNote(force ? '' : line);
    // A sync may have used the 2-minute cooldown just before this screen opened. Nothing was written, so without
    // a retry the screen would sit on "Not updated yet" for ever. Come back once, when the cooldown ends.
    if (retry.current !== null) window.clearTimeout(retry.current);
    retry.current = null;
    if (outcome?.status === 'cooldown' && !hasData) {
      const wait = Math.max(1000, (outcome.retryAt - platform.clock.now()) * 1000 + 250);
      retry.current = window.setTimeout(() => {
        retry.current = null;
        void ask(true);
      }, wait);
    }
    return line;
  };
  useScreenRefresh(() => ask(true));
  useEffect(
    () => () => {
      if (retry.current !== null) window.clearTimeout(retry.current);
    },
    [],
  );

  const opened = useRef<string | null>(null);
  useEffect(() => {
    const key = courseId === null ? 'recap' : `detail:${courseId}`;
    if (opened.current === key) return;
    opened.current = key;
    setNote('');
    void ask(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId]);

  const when = fetchedAt !== null ? pw.updated(formatAgo(fetchedAt, data!.now, m)) : busy ? pw.loading : pw.never;
  // What the last attempt (often the sync's own) found, when this open did not say anything: "no attendance
  // anywhere" tells the reader what to do; an empty "Not updated yet" does not.
  const lastNote = (() => {
    const o = presensi.lastOutcome;
    if (!o || o.status === 'ok' || o.status === 'fresh') return '';
    if (o.status === 'no_attendance') return pw.noAttendanceYet;
    if (o.status === 'unknown_shape') return pw.unknownShape;
    if (o.status === 'failed') return pw.failed;
    return '';
  })();
  const line = note || lastNote || when;

  if (course)
    return (
      <div className="space-y-3">
        <CourseHeader course={course} color={colors.get(course.id) ?? null} row={row} d={d} locale={locale} when={line} />
        <Sessions sessions={detail?.sessions ?? null} loading={busy && !detail} d={d} locale={locale} />
      </div>
    );

  const progress = new Map(cards.courses.map((c) => [c.courseId, c]));

  return (
    <div className="space-y-3">
      {cards.percent === null ? (
        <div role="status" className="space-y-2">
          <EmptyCard mascot={<MemoticMascot mood="neutral" size={48} />} text={line} />
          <div className="flex justify-center">
            <PillButton onPress={() => void ask(true)} disabled={busy}>
              {busy ? pw.loading : pw.refresh}
            </PillButton>
          </div>
        </div>
      ) : (
        <GaugeCard percent={cards.percent} buckets={cards.buckets} d={d} locale={locale} masked={masked} note={line} />
      )}

      <section aria-label={pw.cardsLead}>
        <p className="mb-2 text-m13 text-muted-foreground">{pw.cardsLead}</p>
        <div className="grid grid-cols-2 gap-2">
          <StatCard label={pw.unitsLabel} value={cards.units} caption={pw.courseCount(cards.withSessions, followed.length)} />
          <AssessmentCard label={pw.assignments} count={cards.totals.assignments} d={d} />
          <AssessmentCard label={pw.cats} count={cards.totals.cats} d={d} />
          <AssessmentCard label={pw.exams} count={cards.totals.exams} d={d} />
        </div>
      </section>

      {followed.length === 0 ? (
        <EmptyCard text={pw.noneMonitored} />
      ) : (
        <ul className="space-y-2">
          {followed.map((c) => (
            <li key={c.id}>
              <CourseCard
                course={c}
                color={colors.get(c.id) ?? null}
                row={rows.get(c.id)}
                progress={progress.get(c.id) ?? null}
                fetched={presensi.recap !== null}
                d={d}
                w={w}
                locale={locale}
                onOpen={() => go({ name: 'presensi', detail: String(c.id) })}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** The hero: the half gauge, the number under it and the split bar of the followed courses. */
function GaugeCard({ percent, buckets, d, locale, masked, note }: { percent: number; buckets: GaugeBucket[]; d: ReturnType<typeof mobileDash>; locale: 'id' | 'en'; masked: boolean; note: string }) {
  const pw = d.presensi;
  // Panora's trick, made for a phone: a slice of the bar is tapped instead of hovered, so it reads its own share.
  const [shown, setShown] = useState<GaugeBucket['key'] | null>(null);
  const bucket = shown === null ? null : (buckets.find((b) => b.key === shown) ?? null);
  const total = buckets.reduce((sum, b) => sum + b.courses, 0);
  const share = bucket === null || total === 0 ? null : Math.round((bucket.courses / total) * 100);
  const label = masked ? pw.average('') : pw.average(pct(percent, locale));
  return (
    <Card hero>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-m15 font-semibold">{pw.averageTitle}</p>
        <p className="shrink-0 text-m12 text-muted-foreground tabular-nums">{pw.courseCount(buckets[0]!.courses + buckets[1]!.courses, total)}</p>
      </div>

      <div className="relative mt-3">
        <HalfGauge value={percent} goal={ATTENDANCE_GOAL} label={label} masked={masked} />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 text-center leading-none">
          {bucket ? (
            <>
              <p className="text-m22 tabular-nums">
                <Private>{share === null ? '–' : `${share}%`}</Private>
              </p>
              <p className="mt-1 text-m11 text-muted-foreground">{`${pw[bucket.key]} · ${bucket.courses}`}</p>
            </>
          ) : (
            <>
              <p className="text-m26 tabular-nums">
                <Private>{pct(percent, locale)}%</Private>
              </p>
              <p className="mt-1 text-m11 text-muted-foreground">{pw.goal(ATTENDANCE_GOAL)}</p>
            </>
          )}
        </div>
      </div>

      <div className="mt-3 flex gap-1" role="group" aria-label={label}>
        {buckets.map((b, i) => (
          <button key={b.key} type="button" onClick={() => setShown(shown === b.key ? null : b.key)} aria-pressed={shown === b.key} className="min-w-0 text-left" style={{ flex: `${Math.max(b.courses, 1)} 1 0` }}>
            <span
              className={`block h-1.5 rounded-full ${b.key === 'noData' ? 'bg-m-inset' : 'bg-foreground'}`}
              style={{ opacity: b.courses === 0 ? 0.25 : shown === null || shown === b.key ? 1 : 0.35 }}
            />
            <span className={`mt-1 block text-m11 tabular-nums ${shown === b.key ? 'text-foreground' : 'text-muted-foreground'} ${i === buckets.length - 1 ? 'text-right' : ''}`}>
              {total === 0 ? '–' : `${Math.round((b.courses / total) * 100)}%`}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-m12 font-normal text-muted-foreground" role="status">
        {note}
      </p>
    </Card>
  );
}

/** Units attended: a plain number with what it is out of underneath. */
function StatCard({ label, value, caption }: { label: string; value: number; caption: string }) {
  return (
    <Card dense>
      <p className="text-m12 text-muted-foreground">{label}</p>
      <p className="mt-1 text-m22 tabular-nums">
        <Private>{value}</Private>
      </p>
      <p className="text-m11 text-muted-foreground tabular-nums">{caption}</p>
    </Card>
  );
}

/** Assignments, CATs or exams: finished of known, with the bar under it. */
function AssessmentCard({ label, count, d }: { label: string; count: Count; d: ReturnType<typeof mobileDash> }) {
  const pw = d.presensi;
  const masked = usePrivacy();
  const percent = countPercent(count);
  return (
    <Card dense>
      <p className="text-m12 text-muted-foreground">{label}</p>
      <p className="mt-1 text-m22 tabular-nums">
        <Private>{count.done}</Private>
      </p>
      <p className="text-m11 text-muted-foreground tabular-nums">{count.total === 0 ? pw.noneYet : pw.doneOf(count.done, count.total)}</p>
      <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-m-inset" aria-hidden="true">
        {percent !== null && !masked && <span className="m-fill-grow block h-full rounded-full bg-foreground" style={{ width: `${percent}%` }} />}
      </span>
    </Card>
  );
}

/** In privacy mode only the track is drawn: a filled bar gives the percent away as surely as the number. */
function Bar({ percent }: { percent: number }) {
  const masked = usePrivacy();
  return (
    <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-m-inset" aria-hidden="true">
      {!masked && <span className="m-fill-grow block h-full rounded-full bg-foreground" style={{ width: `${Math.max(0, Math.min(100, percent))}%` }} />}
    </span>
  );
}

/** The session count with the points after it; the points are masked in privacy mode (the percent follows from them). */
function Masked({ count, points }: { count: string; points: boolean }) {
  return (
    <>
      {count}
      {points && (
        <>
          {' · '}
          <Private>{null}</Private>
        </>
      )}
    </>
  );
}

/** One followed course: its chip, its four numbers, its attendance percent and the bar at the foot. */
export function CourseCard({
  course,
  color,
  row,
  progress,
  fetched,
  d,
  w,
  locale,
  onOpen,
}: {
  course: CourseRecord;
  color: number | null;
  row: RecapRow | undefined;
  progress: { units: number; assignments: Count; cats: Count; exams: Count } | null;
  fetched: boolean;
  d: ReturnType<typeof mobileDash>;
  w: ReturnType<typeof mobileWords>;
  locale: 'id' | 'en';
  onOpen: () => void;
}) {
  const pw = d.presensi;
  const name = courseAlias(course);
  const masked = usePrivacy();
  const status = courseStatus(row, fetched);
  const line =
    status === 'not_fetched'
      ? pw.notFetched
      : status === 'no_module'
        ? pw.noModule
        : status === 'no_sessions'
          ? pw.noSessions
          : masked
            ? <Masked count={w.app.sessions(row!.taken, null, null)} points={Boolean(row!.points)} />
            : w.app.sessions(row!.taken, row!.points?.got ?? null, row!.points?.max ?? null);
  const counts = progress
    ? [
        pw.units(progress.units),
        `${pw.cats} ${progress.cats.total === 0 ? '–' : `${progress.cats.done}/${progress.cats.total}`}`,
        `${pw.exams} ${progress.exams.total === 0 ? '–' : `${progress.exams.done}/${progress.exams.total}`}`,
      ].join(' · ')
    : null;
  const body = (
    <>
      <div className="flex items-center gap-3">
        {/* The course as the shared tinted chip (Tahap 2, e7): a long name ends in an ellipsis, the percent never does. */}
        <div className="min-w-0 flex-1">
          <span className="flex min-w-0 text-foreground">
            <Chip small color={courseTint(color)}>
              {name}
            </Chip>
          </span>
          <p className="mt-1 text-m13 text-muted-foreground tabular-nums">{line}</p>
          {counts && <p className="text-m12 text-muted-foreground tabular-nums">{counts}</p>}
        </div>
        {row && row.percent !== null && (
          <span className="shrink-0 text-m18 tabular-nums">
            <Private>{pct(row.percent, locale)}%</Private>
          </span>
        )}
      </div>
      {row && row.percent !== null && <Bar percent={row.percent} />}
    </>
  );
  return row ? (
    <Card onPress={onOpen} label={pw.open(name)}>
      {body}
    </Card>
  ) : (
    <Card>{body}</Card>
  );
}

export function CourseHeader({ course, color, row, d, locale, when }: { course: CourseRecord; color: number | null; row: RecapRow | undefined; d: ReturnType<typeof mobileDash>; locale: 'id' | 'en'; when: string }) {
  const pw = d.presensi;
  const name = courseAlias(course);
  const masked = usePrivacy();
  return (
    <Card hero>
      <div className="flex items-center gap-4">
        {row && row.percent !== null ? <ProgressRing value={row.percent} masked={masked} label={masked ? name : `${name} ${pct(row.percent, locale)}%`} /> : <Tile color={courseTint(color)} size={44}>{initials(name)}</Tile>}
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-m18">{name}</p>
          {row && row.percent !== null && (
            <p className="text-m22 tabular-nums">
              <Private>{pct(row.percent, locale)}%</Private>
            </p>
          )}
          {row && (
            <p className="text-m13 text-muted-foreground tabular-nums">
              {row.taken === 0 ? pw.noSessions : masked ? <Masked count={pw.taken(row.taken)} points={Boolean(row.points)} /> : [pw.taken(row.taken), row.points ? pw.points(row.points.got, row.points.max) : null].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>
      </div>
      <p className="mt-3 text-m12 font-normal text-muted-foreground" role="status">
        {when}
      </p>
    </Card>
  );
}

/** Sessions by month, one group card each. */
export function Sessions({ sessions, loading, d, locale }: { sessions: SessionRow[] | null; loading: boolean; d: ReturnType<typeof mobileDash>; locale: 'id' | 'en' }) {
  const { m } = useI18n();
  const pw = d.presensi;
  const masked = usePrivacy();
  if (sessions === null) return loading ? <SessionsSkeleton /> : null;
  if (sessions.length === 0) return <EmptyCard mascot={<MemoticMascot mood="neutral" size={48} />} text={pw.noDetail} />;
  const monthOf = (s: SessionRow) => (s.at !== null ? localParts(s.at, timeZone).dateKey.slice(0, 7) : '');
  const months = [...new Set(sessions.map(monthOf))];
  return (
    <>
      {months.map((month) => (
        <section key={month || 'none'}>
          {month && <h2 className="mt-3 mb-2 text-m13 font-semibold text-muted-foreground">{formatDateKey(`${month}-01`, m.intl, { month: 'long', year: 'numeric' })}</h2>}
          <div className="m-card rounded-card px-4 py-1">
            {sessions
              .filter((s) => monthOf(s) === month)
              .map((s, i) => {
                const day = s.at !== null ? localParts(s.at, timeZone).dateKey : null;
                return (
                  <div key={`${s.dateText}-${i}`} className="flex flex-wrap items-start gap-3 py-3 [&:not(:last-child)]:border-b [&:not(:last-child)]:border-m-line">
                    <Tile color="neutral" size={36}>
                      {day ? <span className="text-m13 leading-none tabular-nums">{Number(day.slice(8))}</span> : '–'}
                    </Tile>
                    {/* The status drops under the text when the text column would get too narrow for the date. */}
                    <div className="min-w-[min(100%,calc(150px*var(--m-zoom)))] flex-1">
                      <p className="text-m15 break-words">{s.description}</p>
                      <p className="text-m13 text-muted-foreground tabular-nums">
                        {/* The date and the time range each stay whole; the line may only break between them. */}
                        <span className="inline-block max-w-full">{s.dateText}</span> · <span className="inline-block max-w-full">{sessionTimeText(s.timeText, locale)}</span>
                      </p>
                      {s.remarks && !masked && (
                        <p className="text-m13 text-muted-foreground">
                          {pw.remarks}: <Private>{remarkText(s.remarks, locale)}</Private>
                        </p>
                      )}
                    </div>
                    <span className="ml-auto flex shrink-0 flex-col items-end gap-1">
                      <span className={s.status === 'absent' ? 'text-urgency-soon' : ''}>
                        <Chip small color={STATUS_TINT[s.status]}>
                          {s.status === 'unknown' ? s.statusText || '-' : pw.status[s.status]}
                        </Chip>
                      </span>
                      {s.points && (
                        <span className="text-m12 font-normal text-muted-foreground tabular-nums">
                          <Private>
                            {s.points.got}/{s.points.max}
                          </Private>
                        </span>
                      )}
                    </span>
                  </div>
                );
              })}
          </div>
        </section>
      ))}
    </>
  );
}

function SessionsSkeleton() {
  return (
    <div className="m-card space-y-4 rounded-card p-4" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="flex items-center gap-3">
          <span className="size-9 rounded-ctl bg-m-inset" />
          <span className="flex-1 space-y-2">
            <span className="block h-3 w-40 rounded-full bg-m-inset" />
            <span className="block h-3 w-24 rounded-full bg-m-inset" />
          </span>
        </div>
      ))}
    </div>
  );
}
