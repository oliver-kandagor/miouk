// Course progress (formerly attendance). OUK's SOMAS no longer runs an
// attendance activity in the courses the student follows; what it does
// report is course completion, and that is the number the course list
// already carries (Moodle's `progress` / `hasprogress` fields).
//
// The screen reads only what is stored: opening it contacts SOMAS for
// nothing. The app bar's Perbarui refreshes the course list alone, so the
// completion figures are fresh without a full sync.

import { useEffect, useMemo, useRef, useState } from 'react';
import { activeCourseIds } from '@memotic/core/courses/active-score';
import { assignCourseColors } from '@memotic/core/courses/colors';
import { courseAlias } from '@memotic/core/courses/display-name';
import { COURSE_CONTENTS_TTL_SEC, unitProgress } from '@memotic/core/courses/contents';
import { formatDateKey } from '@memotic/core/calendar/countdown';
import { assessmentItems, type AssessmentItem } from '@memotic/core/attendance/cards';
import { formatAgo } from '@memotic/core/format/time';
import { SIKOLA_ORIGIN } from '@memotic/core/moodle/limits';
import { mobileDash, mobileWords } from '@memotic/core/i18n/mobile';
import { localParts } from '@memotic/core/reminders/zoned';
import { gradedCmIds } from '@memotic/core/tasks/grade-view';
import type { CourseContents, CourseRecord } from '@memotic/core/types';
import { useI18n } from '@memotic/ui/i18n';
import { ExternalIcon } from '@memotic/ui/icons';
import { MemoticMascot } from '@memotic/ui/mascot/MemoticMascot';
import { AnimatedNumber } from '@memotic/ui/mobile/animated-number';
import { Card, Chip, EmptyCard, Tile } from '@memotic/ui/mobile/cards';
import { PillButton } from '@memotic/ui/mobile/controls';
import { HalfGauge } from '@memotic/ui/mobile/gauge';
import { ProgressRing } from '@memotic/ui/mobile/ring';
import { courseTint, initials, tintVar } from '@memotic/ui/mobile/tint';
import { Private, usePrivacy } from '@memotic/ui/private';
import { timeZone, useMobileData } from '../shell/data';
import type { Screen } from '../shell/nav';
import { useScreenRefresh } from '../shell/screen-refresh';
import { refreshCourseUnits, refreshProgress } from '../sync';

const pct = (v: number, locale: string) => v.toLocaleString(locale === 'en' ? 'en-US' : 'id-ID', { maximumFractionDigits: 0 });

/** A course's completion, when SOMAS reports one. */
const progressOf = (course: CourseRecord): number | null =>
  typeof course.progress === 'number' ? Math.max(0, Math.min(100, course.progress)) : null;

/** "BEB 105" -> "BEB", for the row of course rings. */
const shortCode = (course: CourseRecord) => course.shortname.replace(/\s+/g, '') || initials(courseAlias(course));

export function ProgressScreen({ courseId, go }: { courseId: number | null; go: (s: Screen) => void }) {
  const { m, locale } = useI18n();
  const d = mobileDash(locale);
  const pw = d.presensi;
  const w = mobileWords(locale);
  const { data, platform, actions } = useMobileData();
  const user = data!.user!;
  const masked = usePrivacy();
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [unitsBusy, setUnitsBusy] = useState(false);
  const [unitsNote, setUnitsNote] = useState('');
  const unitsAsked = useRef<string | null>(null);
  const followed = useMemo(() => {
    const active = activeCourseIds(user.courses);
    return user.courses.filter((c) => active.has(c.id)).sort((a, b) => courseAlias(a).localeCompare(courseAlias(b), 'id'));
  }, [user.courses]);
  const colors = useMemo(() => assignCourseColors(followed), [followed]);
  const itemsByCourse = useMemo(() => {
    const graded = gradedCmIds(user.changes, user.taskGrades);
    return new Map(followed.map((c) => [c.id, assessmentItems({ courseId: c.id, tasks: user.tasks, taskState: user.taskState, graded })] as const));
  }, [followed, user.tasks, user.taskState, user.changes, user.taskGrades]);

  const allItems = useMemo(() => [...itemsByCourse.values()].flat(), [itemsByCourse]);
  const scored = followed.filter((c) => progressOf(c) !== null);
  const average = scored.length === 0 ? null : Math.round(scored.reduce((sum, c) => sum + (progressOf(c) ?? 0), 0) / scored.length);
  const updatedAt = user.sync.lastCourseListAt;
  const when = updatedAt !== null ? pw.updated(formatAgo(updatedAt, data!.now, m)) : pw.never;
  const fresh = updatedAt !== null && data!.now - updatedAt < 300;

  const units = courseId === null ? null : (user.courseContents?.[String(courseId)] ?? null);
  const unitsStale = units === null || data!.now - units.fetchedAt >= COURSE_CONTENTS_TTL_SEC;

  const loadUnits = async (force: boolean, id = courseId) => {
    if (id === null) return;
    setUnitsBusy(true);
    const result = await refreshCourseUnits(platform, id, force).catch(() => ({ status: 'failed' as const, reason: 'network' }));
    setUnitsBusy(false);
    setUnitsNote(result.status === 'failed' ? (result.reason === 'offline' ? w.app.offline : pw.unitsFailed) : '');
  };

  useEffect(() => {
    unitsAsked.current = null;
    setUnitsNote('');
  }, [courseId]);

  useEffect(() => {
    if (courseId === null || !unitsStale || unitsAsked.current === String(courseId)) return;
    unitsAsked.current = String(courseId);
    void loadUnits(false, courseId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId, unitsStale]);

  const ask = async (): Promise<string> => {
    setBusy(true);
    const result = await refreshProgress(platform).catch(() => ({ status: 'failed' as const, reason: 'network' }));
    setBusy(false);
    const line = result.status === 'ok' ? '' : result.reason === 'offline' ? w.app.offline : pw.progressFailed;
    setNote(line);
    if (courseId !== null) void loadUnits(true, courseId);
    return line;
  };
  useScreenRefresh(ask);

  const course = courseId === null ? null : (followed.find((c) => c.id === courseId) ?? null);
  if (course) {
    return (
      <div className="space-y-3">
        <CourseHeader course={course} color={colors.get(course.id) ?? null} d={d} locale={locale} when={note || when} />
        <CourseProgress items={itemsByCourse.get(course.id) ?? []} d={d} />
        <CourseUnits
          course={course}
          contents={units}
          busy={unitsBusy}
          note={unitsNote}
          onRetry={() => void loadUnits(true, course.id)}
          onOpen={(url) => actions.openExternal(url)}
          d={d}
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      {average === null ? (
        <div role="status" className="col-span-2 space-y-2">
          <EmptyCard mascot={<MemoticMascot mood="neutral" size={48} />} text={note || pw.progressNoneAny} />
          <div className="flex justify-center">
            <PillButton onPress={() => void ask()} disabled={busy}>
              {busy ? pw.progressLoading : pw.refresh}
            </PillButton>
          </div>
        </div>
      ) : (
        <Card hero className="col-span-2">
          <div className="flex items-baseline justify-between gap-3">
            <p className="text-m15 font-semibold">{pw.progressAverage}</p>
            <p className="shrink-0 text-m12 text-muted-foreground tabular-nums">{pw.progressCourses(scored.length, followed.length)}</p>
          </div>
          <div className="relative mt-3">
            <HalfGauge value={average} label={masked ? pw.progressAverage : pw.progressOf(pct(average, locale))} masked={masked} />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 text-center leading-none">
              <p className="text-m26 tabular-nums">
                <Private>
                  <AnimatedNumber value={average} format={(n) => pct(n, locale)} />%
                </Private>
              </p>
            </div>
          </div>
          <div className="mt-2 flex gap-1">
            {followed.map((c, i) => {
              const value = progressOf(c);
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => go({ name: 'presensi', detail: String(c.id) })}
                  aria-label={pw.progressOpen(courseAlias(c))}
                  className="flex min-h-11 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl py-1 transition-colors active:bg-m-inset"
                >
                  <ProgressRing
                    value={value ?? 0}
                    size={26}
                    stroke={3.5}
                    delay={i * 70}
                    color={value === null ? 'var(--muted)' : tintVar(courseTint(colors.get(c.id) ?? null))}
                    label={masked ? courseAlias(c) : `${courseAlias(c)} ${pct(value ?? 0, locale)}%`}
                    masked={masked}
                  />
                  <span className="w-full truncate text-center text-m11 text-muted-foreground">{shortCode(c)}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-1 text-m12 font-normal text-muted-foreground" role="status">
            {fresh && !note && <span className="m-live-dot mr-1.5 align-middle" aria-hidden="true" />}
            {note || when}
          </p>
        </Card>
      )}

      {allItems.length > 0 && (
        <div className="col-span-2">
          <AssessmentTotals items={allItems} d={d} />
        </div>
      )}

      <section aria-label={pw.progressLead} className="col-span-2">
        <p className="mb-2 text-m13 text-muted-foreground">{pw.progressLead}</p>
        {followed.length === 0 ? (
          <EmptyCard text={pw.noneMonitored} />
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {followed.map((c) => (
              <CourseCard
                key={c.id}
                course={c}
                color={colors.get(c.id) ?? null}
                items={itemsByCourse.get(c.id) ?? []}
                d={d}
                locale={locale}
                onOpen={() => go({ name: 'presensi', detail: String(c.id) })}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/** All followed courses' assessments, as three rings and their counts. */
function AssessmentTotals({ items, d }: { items: AssessmentItem[]; d: ReturnType<typeof mobileDash> }) {
  const pw = d.presensi;
  const group = (kind: AssessmentItem['kind'], label: string, color: string) => {
    const rows = items.filter((i) => i.kind === kind);
    return { kind, label, color, done: rows.filter((i) => i.done).length, total: rows.length };
  };
  const groups = [
    group('assignment', pw.assignments, 'var(--text)'),
    group('cat', pw.cats, 'var(--brand-orange)'),
    group('exam', pw.exams, 'var(--muted)'),
  ];
  return (
    <Card>
      <p className="text-m15 font-semibold">{pw.assessmentRings}</p>
      <div className="mt-2 flex items-center gap-4">
        <ActivityRings
          label={pw.assessmentRings}
          size={72}
          stroke={5.5}
          rings={groups.map((g) => ({ value: g.total === 0 ? 0 : g.done / g.total, color: g.color }))}
        />
        <div className="min-w-0 flex-1 space-y-1.5">
          {groups.map((g) => (
            <div key={g.kind} className="flex items-center gap-2 text-m12">
              <span className="size-2 shrink-0 rounded-full" style={{ background: g.color }} aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate text-muted-foreground">{g.label}</span>
              <span className="tabular-nums">{g.total === 0 ? '–' : `${g.done}/${g.total}`}</span>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

/** One followed course as a grid tile: its ring, percent, name and three small counts. */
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
  const groups = (['assignment', 'cat', 'exam'] as const).map((kind) => {
    const rows = items.filter((i) => i.kind === kind);
    return {
      kind,
      initial: { assignment: 'A', cat: 'C', exam: 'E' }[kind],
      label: { assignment: pw.assignments, cat: pw.cats, exam: pw.exams }[kind],
      color: { assignment: 'var(--text)', cat: 'var(--brand-orange)', exam: 'var(--muted)' }[kind],
      done: rows.filter((i) => i.done).length,
      total: rows.length,
    };
  });
  return (
    <Card onPress={onOpen} label={pw.progressOpen(name)} className="h-full min-w-0" inner="flex h-full flex-col">
      <div className="flex items-start justify-between gap-2">
        <span className="flex min-w-0 text-foreground">
          <Chip small color={courseTint(color)}>
            {course.shortname}
          </Chip>
        </span>
        <ProgressRing
          value={value ?? 0}
          size={34}
          stroke={3.5}
          color={value === null ? 'var(--muted)' : tintVar(courseTint(color))}
          label={masked ? name : `${name} ${pct(value ?? 0, locale)}%`}
          masked={masked}
        />
      </div>
      <p className="mt-2 text-m22 tabular-nums">
        {value === null ? (
          <span className="text-m18 text-muted-foreground">–</span>
        ) : (
          <Private>
            <AnimatedNumber value={value} format={(n) => pct(n, locale)} />%
          </Private>
        )}
      </p>
      <p className="text-m11 text-muted-foreground">{value === null ? pw.progressNotReported : pw.progressComplete}</p>
      <p className="mt-1 line-clamp-2 text-m12 text-muted-foreground">{name}</p>
      <div className="mt-auto flex items-center justify-between gap-1 pt-2 text-m11 text-muted-foreground">
        {groups.map((g) => (
          <span key={g.kind} className="inline-flex items-center gap-1" aria-label={`${g.label}: ${g.done} of ${g.total}`}>
            <span className="size-1.5 shrink-0 rounded-full" style={{ background: g.color }} aria-hidden="true" />
            <span className="tabular-nums">
              {g.initial} {g.total === 0 ? '–' : `${g.done}/${g.total}`}
            </span>
          </span>
        ))}
      </div>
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
        {value !== null ? <ProgressRing value={value} color={tintVar(courseTint(color))} masked={masked} label={masked ? name : `${name} ${pct(value, locale)}%`} /> : <Tile color={courseTint(color)} size={44}>{initials(name)}</Tile>}
        <div className="min-w-0 flex-1">
          <p className="line-clamp-2 text-m18">{name}</p>
          {value !== null ? (
            <>
              <p className="text-m22 tabular-nums">
                <Private>
                  <AnimatedNumber value={value} format={(n) => pct(n, locale)} />%
                </Private>
              </p>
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

/** The course detail's assessments: three rings, the counts beside them, then the items. */
function CourseProgress({ items, d }: { items: AssessmentItem[]; d: ReturnType<typeof mobileDash> }) {
  const pw = d.presensi;
  const { m } = useI18n();
  const ring = (kind: AssessmentItem['kind'], label: string, color: string) => {
    const rows = items.filter((i) => i.kind === kind);
    return { kind, label, color, done: rows.filter((i) => i.done).length, total: rows.length };
  };
  const rings = [
    ring('assignment', pw.assignments, 'var(--text)'),
    ring('cat', pw.cats, 'var(--brand-orange)'),
    ring('exam', pw.exams, 'var(--muted)'),
  ];
  const label = { assignment: pw.assignment, cat: pw.cat, exam: pw.exam } as const;
  const initial = { assignment: 'A', cat: 'C', exam: 'E' } as const;
  return (
    <Card>
      <p className="text-m15 font-semibold">{pw.progressTitle}</p>
      <p className="mt-0.5 text-m12 text-muted-foreground">{pw.assessmentRings}</p>
      <div className="mt-3 flex items-center gap-4">
        <ActivityRings
          label={pw.assessmentRings}
          rings={rings.map((r) => ({ value: r.total === 0 ? 0 : r.done / r.total, color: r.color }))}
        />
        <div className="min-w-0 flex-1 space-y-2">
          {rings.map((r) => (
            <div key={r.kind} className="flex items-center gap-2 text-m12">
              <span className="size-2 shrink-0 rounded-full" style={{ background: r.color }} aria-hidden="true" />
              <span className="min-w-0 flex-1 truncate text-muted-foreground">{r.label}</span>
              <span className="tabular-nums">{r.total === 0 ? '–' : `${r.done}/${r.total}`}</span>
            </div>
          ))}
        </div>
      </div>
      {items.length === 0 ? (
        <p className="mt-2 text-m13 text-muted-foreground">{pw.noAssessments}</p>
      ) : (
        <ul className="mt-1">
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

/** Three concentric rings, swept in one after another (Panora's activity rings). */
function ActivityRings({ rings, label, size = 88, stroke = 6.5 }: { rings: { value: number; color: string }[]; label: string; size?: number; stroke?: number }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setOn(true);
      return;
    }
    const id = requestAnimationFrame(() => setOn(true));
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} className="shrink-0 -rotate-90">
      {rings.map((ring, i) => {
        const r = (size - stroke) / 2 - i * (stroke + 2.5);
        const c = 2 * Math.PI * r;
        const value = Math.max(0, Math.min(1, ring.value));
        return (
          <g key={i}>
            <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--m-inset)" strokeWidth={stroke} />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={ring.color}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={`${c} ${c}`}
              strokeDashoffset={on ? c * (1 - value) : c}
              style={{ transition: 'stroke-dashoffset 700ms cubic-bezier(0.22, 1, 0.36, 1)', transitionDelay: `${i * 90}ms` }}
            />
          </g>
        );
      })}
    </svg>
  );
}

/** The course's sections and modules, each opening on SOMAS in the browser. */
function CourseUnits({
  course,
  contents,
  busy,
  note,
  onRetry,
  onOpen,
  d,
}: {
  course: CourseRecord;
  contents: CourseContents | null;
  busy: boolean;
  note: string;
  onRetry: () => void;
  onOpen: (url: string) => void;
  d: ReturnType<typeof mobileDash>;
}) {
  const pw = d.presensi;
  const masked = usePrivacy();
  if (!contents) {
    return (
      <Card>
        <p className="text-m15 font-semibold">{pw.unitsTitle}</p>
        <p className="mt-1 text-m13 text-muted-foreground">{busy ? pw.progressLoading : note || pw.unitsFailed}</p>
        {!busy && (
          <div className="mt-3">
            <PillButton small onPress={onRetry}>
              {pw.refresh}
            </PillButton>
          </div>
        )}
      </Card>
    );
  }
  const units = contents.units.filter((unit) => unit.modules.some((m) => m.uservisible));
  if (units.length === 0) {
    return (
      <Card>
        <p className="text-m15 font-semibold">{pw.unitsTitle}</p>
        <p className="mt-1 text-m13 text-muted-foreground">{pw.unitsNone}</p>
      </Card>
    );
  }
  const moduleLabel = (modname: string) => {
    if (modname === 'assign') return pw.assignment;
    if (modname === 'quiz') return 'Quiz';
    return modname.charAt(0).toUpperCase() + modname.slice(1);
  };
  const anyTracked = units.some((unit) => unitProgress(unit).total > 0);
  const sectionUrl = (section: number) => `${SIKOLA_ORIGIN}/course/view.php?id=${course.id}&section=${section}`;
  const absolute = (url: string) => (url.startsWith('http') ? url : `${SIKOLA_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`);
  return (
    <Card>
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-m15 font-semibold">{pw.unitsTitle}</p>
        <p className="text-m12 text-muted-foreground tabular-nums">{pw.unitsCount(units.length)}</p>
      </div>
      <p className="mt-1 flex items-center gap-1 text-m11 text-muted-foreground">
        <ExternalIcon className="size-3 shrink-0" aria-hidden="true" />
        {pw.unitsHint}
      </p>
      {!anyTracked && <p className="mt-1 text-m11 text-muted-foreground">{pw.progressNotReported}</p>}
      <div className="mt-2 space-y-3">
        {units.map((unit) => {
          const progress = unitProgress(unit);
          const modules = unit.modules.filter((m) => m.uservisible);
          const name = unit.name || pw.unitFallback(unit.section + 1);
          return (
            <section key={unit.id}>
              <div className="flex items-center gap-2">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-m13 font-semibold">{name}</p>
                  <p className="text-m11 text-muted-foreground">{progress.total === 0 ? pw.noTracked : pw.doneOf(progress.done, progress.total)}</p>
                </div>
                {progress.percent !== null ? (
                  <ProgressRing
                    value={progress.percent}
                    size={30}
                    stroke={3}
                    color="var(--text)"
                    label={masked ? name : `${name} ${progress.percent}%`}
                    masked={masked}
                  />
                ) : (
                  <span className="text-m12 text-muted-foreground">–</span>
                )}
              </div>
              <div className="mt-1.5 grid grid-cols-2 gap-1.5">
                {modules.map((module) => (
                  <button
                    key={module.cmId}
                    type="button"
                    onClick={() => onOpen(module.url ? absolute(module.url) : sectionUrl(unit.section))}
                    aria-label={pw.openModule(module.name)}
                    className="m-hit flex min-h-11 min-w-0 items-start gap-1.5 rounded-xl bg-m-inset p-2 text-left"
                  >
                    <span
                      className={`mt-1 size-1.5 shrink-0 rounded-full ${
                        module.done ? 'bg-foreground' : module.completion > 0 ? 'bg-muted-foreground/40' : 'bg-transparent ring-1 ring-m-line'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-m11 text-muted-foreground">{moduleLabel(module.modname)}</span>
                      <span className="line-clamp-2 text-m12">{module.name}</span>
                    </span>
                  </button>
                ))}
              </div>
            </section>
          );
        })}
      </div>
      {note && <p className="mt-3 text-m12 text-muted-foreground">{note}</p>}
    </Card>
  );
}
