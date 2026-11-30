// Course progress (formerly attendance). OUK's SOMAS no longer runs an
// attendance activity in the courses the student follows; what it does
// report is course completion, and that is the number the course list
// already carries (Moodle's `progress` / `hasprogress` fields).
//
// The screen reads only what is stored: opening it contacts SOMAS for
// nothing. The app bar's Perbarui refreshes the course list alone, so the
// completion figures are fresh without a full sync.

import { useMemo, useState } from 'react';
import { activeCourseIds } from '@memotic/core/courses/active-score';
import { assignCourseColors } from '@memotic/core/courses/colors';
import { courseAlias } from '@memotic/core/courses/display-name';
import { formatDateKey } from '@memotic/core/calendar/countdown';
import { assessmentItems, countPercent, type AssessmentItem, type Count } from '@memotic/core/attendance/cards';
import { formatAgo } from '@memotic/core/format/time';
import { mobileDash, mobileWords } from '@memotic/core/i18n/mobile';
import { localParts } from '@memotic/core/reminders/zoned';
import { gradedCmIds } from '@memotic/core/tasks/grade-view';
import type { CourseRecord } from '@memotic/core/types';
import { useI18n } from '@memotic/ui/i18n';
import { MemoticMascot } from '@memotic/ui/mascot/MemoticMascot';
import { Card, Chip, EmptyCard, Tile } from '@memotic/ui/mobile/cards';
import { PillButton } from '@memotic/ui/mobile/controls';
import { HalfGauge } from '@memotic/ui/mobile/gauge';
import { ProgressRing } from '@memotic/ui/mobile/ring';
import { courseTint, initials } from '@memotic/ui/mobile/tint';
import { Private, usePrivacy } from '@memotic/ui/private';
import { timeZone, useMobileData } from '../shell/data';
import type { Screen } from '../shell/nav';
import { useScreenRefresh } from '../shell/screen-refresh';
import { refreshProgress } from '../sync';

const pct = (v: number, locale: string) => v.toLocaleString(locale === 'en' ? 'en-US' : 'id-ID', { maximumFractionDigits: 0 });

/** A course's completion, when SOMAS reports one. */
const progressOf = (course: CourseRecord): number | null =>
  typeof course.progress === 'number' ? Math.max(0, Math.min(100, course.progress)) : null;

export function ProgressScreen({ courseId, go }: { courseId: number | null; go: (s: Screen) => void }) {
  const { m, locale } = useI18n();
  const d = mobileDash(locale);
  const pw = d.presensi;
  const w = mobileWords(locale);
  const { data, platform } = useMobileData();
  const user = data!.user!;
  const masked = usePrivacy();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const followed = useMemo(() => {
    const active = activeCourseIds(user.courses);
    return user.courses.filter((c) => active.has(c.id)).sort((a, b) => courseAlias(a).localeCompare(courseAlias(b), 'id'));
  }, [user.courses]);
  const colors = useMemo(() => assignCourseColors(followed), [followed]);
  const itemsByCourse = useMemo(() => {
    const graded = gradedCmIds(user.changes, user.taskGrades);
    return new Map(followed.map((c) => [c.id, assessmentItems({ courseId: c.id, tasks: user.tasks, taskState: user.taskState, graded })] as const));
  }, [followed, user.tasks, user.taskState, user.changes, user.taskGrades]);

  const scored = followed.filter((c) => progressOf(c) !== null);
  const average = scored.length === 0 ? null : Math.round(scored.reduce((sum, c) => sum + (progressOf(c) ?? 0), 0) / scored.length);
  const updatedAt = user.sync.lastCourseListAt;
  const when = updatedAt !== null ? pw.updated(formatAgo(updatedAt, data!.now, m)) : pw.never;

  const ask = async (): Promise<string> => {
    setBusy(true);
    const result = await refreshProgress(platform).catch(() => ({ status: 'failed' as const, reason: 'network' }));
    setBusy(false);
    const line = result.status === 'ok' ? '' : result.reason === 'offline' ? w.app.offline : pw.progressFailed;
    setNote(line);
    return line;
  };
  useScreenRefresh(ask);

  const course = courseId === null ? null : (followed.find((c) => c.id === courseId) ?? null);
  if (course) {
    return (
      <div className="space-y-3">
        <CourseHeader course={course} color={colors.get(course.id) ?? null} d={d} locale={locale} when={note || when} />
        <CourseProgress course={course} items={itemsByCourse.get(course.id) ?? []} d={d} locale={locale} />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {average === null ? (
        <div role="status" className="space-y-2">
          <EmptyCard mascot={<MemoticMascot mood="neutral" size={48} />} text={note || pw.progressNoneAny} />
          <div className="flex justify-center">
            <PillButton onPress={() => void ask()} disabled={busy}>
              {busy ? pw.progressLoading : pw.refresh}
            </PillButton>
          </div>
        </div>
      ) : (
        <Card hero>
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-m15 font-semibold">{pw.progressAverage}</p>
            <p className="shrink-0 text-m12 text-muted-foreground tabular-nums">{pw.progressCourses(scored.length, followed.length)}</p>
          </div>
          <div className="relative mt-3">
            <HalfGauge value={average} label={masked ? pw.progressAverage : pw.progressOf(pct(average, locale))} masked={masked} />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 text-center leading-none">
              <p className="text-m26 tabular-nums">
                <Private>{pct(average, locale)}%</Private>
              </p>
            </div>
          </div>
          <Bar percent={average} />
          <p className="mt-2 text-m12 font-normal text-muted-foreground" role="status">
            {note || when}
          </p>
        </Card>
      )}

      <section aria-label={pw.progressLead}>
        <p className="mb-2 text-m13 text-muted-foreground">{pw.progressLead}</p>
        {followed.length === 0 ? (
          <EmptyCard text={pw.noneMonitored} />
        ) : (
          <ul className="space-y-2">
            {followed.map((c) => (
              <li key={c.id}>
                <CourseCard
                  course={c}
                  color={colors.get(c.id) ?? null}
                  items={itemsByCourse.get(c.id) ?? []}
                  d={d}
                  locale={locale}
                  onOpen={() => go({ name: 'presensi', detail: String(c.id) })}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/** One followed course: completion, assessment counts and the progress bar. */
export function CourseCard({
  course,
  color,
  items,
  d,
  locale,
  onOpen,
}: {
  course: CourseRecord;
  color: number | null;
  items: AssessmentItem[];
  d: ReturnType<typeof mobileDash>;
  locale: 'id' | 'en';
  onOpen: () => void;
}) {
  const pw = d.presensi;
  const name = courseAlias(course);
  const masked = usePrivacy();
  const value = progressOf(course);
  const counts = [
    `${pw.assignments} ${items.filter((i) => i.kind === 'assignment').length === 0 ? '–' : `${items.filter((i) => i.kind === 'assignment' && i.done).length}/${items.filter((i) => i.kind === 'assignment').length}`}`,
    `${pw.cats} ${items.filter((i) => i.kind === 'cat').length === 0 ? '–' : `${items.filter((i) => i.kind === 'cat' && i.done).length}/${items.filter((i) => i.kind === 'cat').length}`}`,
    `${pw.exams} ${items.filter((i) => i.kind === 'exam').length === 0 ? '–' : `${items.filter((i) => i.kind === 'exam' && i.done).length}/${items.filter((i) => i.kind === 'exam').length}`}`,
  ].join(' · ');
  return (
    <Card onPress={onOpen} label={pw.progressOpen(name)}>
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <span className="flex min-w-0 text-foreground">
            <Chip small color={courseTint(color)}>
              {name}
            </Chip>
          </span>
          <p className="mt-1 text-m13 text-muted-foreground tabular-nums">
            {value === null ? pw.progressNone : masked ? pw.progressTitle : pw.progressOf(pct(value, locale))}
          </p>
          <p className="text-m12 text-muted-foreground tabular-nums">{counts}</p>
        </div>
        {value !== null && (
          <span className="shrink-0 text-m18 tabular-nums">
            <Private>{pct(value, locale)}%</Private>
          </span>
        )}
      </div>
      <Bar percent={value ?? 0} />
    </Card>
  );
}

/** The course detail's top: its completion ring and the fetch line. */
export function CourseHeader({ course, color, d, locale, when }: { course: CourseRecord; color: number | null; d: ReturnType<typeof mobileDash>; locale: 'id' | 'en'; when: string }) {
  const pw = d.presensi;
  const name = courseAlias(course);
  const masked = usePrivacy();
  const value = progressOf(course);
  return (
    <Card hero>
      <div className="flex items-center gap-4">
        {value !== null ? <ProgressRing value={value} masked={masked} label={masked ? name : `${name} ${pct(value, locale)}%`} /> : <Tile color={courseTint(color)} size={44}>{initials(name)}</Tile>}
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-m18">{name}</p>
          {value !== null ? (
            <>
              <p className="text-m22 tabular-nums">
                <Private>{pct(value, locale)}%</Private>
              </p>
              <p className="text-m13 text-muted-foreground">{masked ? pw.progressTitle : pw.progressOf(pct(value, locale))}</p>
            </>
          ) : (
            <p className="text-m13 text-muted-foreground">{pw.progressNone}</p>
          )}
        </div>
      </div>
      <p className="mt-3 text-m12 font-normal text-muted-foreground" role="status">
        {when}
      </p>
    </Card>
  );
}

/** The official completion figure, then the assignments, CATs and exams Memotic can see. */
function CourseProgress({ course, items, d, locale }: { course: CourseRecord; items: AssessmentItem[]; d: ReturnType<typeof mobileDash>; locale: 'id' | 'en' }) {
  const pw = d.presensi;
  const { m } = useI18n();
  const value = progressOf(course);
  const count = (kind: AssessmentItem['kind']): Count => ({
    done: items.filter((i) => i.kind === kind && i.done).length,
    total: items.filter((i) => i.kind === kind).length,
  });
  const label = { assignment: pw.assignment, cat: pw.cat, exam: pw.exam } as const;
  const initial = { assignment: 'A', cat: 'C', exam: 'E' } as const;
  return (
    <Card>
      <p className="text-m15 font-semibold">{pw.progressTitle}</p>
      <p className="mt-1 text-m13 text-muted-foreground">{pw.progressDetailLead}</p>
      {value === null ? (
        <p className="mt-3 text-m13 text-muted-foreground">{pw.progressNone}</p>
      ) : (
        <div className="mt-3">
          <p className="text-m26 tabular-nums">
            <Private>{pct(value, locale)}%</Private>
          </p>
          <Bar percent={value} />
        </div>
      )}

      <div className="mt-4 grid grid-cols-3 gap-2">
        <AssessmentCard label={pw.assignments} count={count('assignment')} d={d} />
        <AssessmentCard label={pw.cats} count={count('cat')} d={d} />
        <AssessmentCard label={pw.exams} count={count('exam')} d={d} />
      </div>

      {items.length === 0 ? (
        <p className="mt-3 text-m13 text-muted-foreground">{pw.noAssessments}</p>
      ) : (
        <ul className="mt-2">
          {items.map((item) => (
            <li key={item.eventId} className="flex items-start gap-3 py-2 [&:not(:last-child)]:border-b [&:not(:last-child)]:border-m-line">
              <Tile color={item.done ? 'neutral' : 'accent'} size={32}>
                {initial[item.kind]}
              </Tile>
              <div className="min-w-0 flex-1">
                <p className="text-m13 break-words">{item.name}</p>
                <p className="text-m11 text-muted-foreground">
                  {label[item.kind]}
                  {' · '}
                  {item.dueAt === null ? pw.noDue : pw.due(formatDateKey(localParts(item.dueAt, timeZone).dateKey, m.intl, { day: 'numeric', month: 'short' }))}
                </p>
              </div>
              <Chip small dot color={item.done ? 'neutral' : 'accent'}>
                {item.done ? pw.assessmentDone : pw.assessmentOpen}
              </Chip>
            </li>
          ))}
        </ul>
      )}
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
