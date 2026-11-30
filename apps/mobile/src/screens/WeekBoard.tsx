// The week board on Kalender (29 Nov 2026): the Content Calendar layout the
// owner picked — a time gutter, seven day columns of rounded slot tiles, a now
// line on today, and one detail panel under the grid — rebuilt for a phone and
// filled with what a student actually has: the units they added themselves
// (prefs.timetable) and SOMAS deadlines, including their times.
//
// The design's seven columns do not fit 412 px at a readable width, so the
// columns keep their size and the grid scrolls sideways, opening on today.
// Every slot is a tile even when empty, as in the design, and a slot holding
// more than one block grows instead of hiding one.

import { useEffect, useMemo, useRef, useState } from 'react';
import { addDays } from '@memotic/core/calendar/dates';
import { boardCounts, nowFraction, weekBoard, weekOf, type BoardBlock, type BoardTask, type ClassSlot } from '@memotic/core/calendar/timetable';
import { formatDateKey } from '@memotic/core/calendar/countdown';
import { mobileDash } from '@memotic/core/i18n/mobile';
import { localParts } from '@memotic/core/reminders/zoned';
import { useI18n } from '@memotic/ui/i18n';
import { Card, IconTile } from '@memotic/ui/mobile/cards';
import { IconButton, PillButton } from '@memotic/ui/mobile/controls';
import { ChevronLeftIcon, ChevronRightIcon } from '@memotic/ui/icons';
import { BookIcon, CalendarIcon, ClockIcon, PlusIcon } from '@memotic/ui/dashboard-icons';
import { courseTint, initials, tintBg, tintIcon } from '@memotic/ui/mobile/tint';
import { timeZone, useMobileData } from '../shell/data';
import type { TaskForCalendar } from '@memotic/core/calendar/groups';

/** The design's 48 px row, grown for a phone: two or three block lines fit. */
const ROW = 68;
const GAP = 6;
const COL = 92;
const HOURS = [7, 10, 13, 16, 19];

export function WeekBoard({ tasks, onAddClass, onEditClass }: { tasks: readonly TaskForCalendar[]; onAddClass: () => void; onEditClass: (slot: ClassSlot) => void }) {
  const { m, locale } = useI18n();
  const d = mobileDash(locale);
  const k = d.kalender;
  const b = k.board;
  const { data } = useMobileData();
  const today = data!.today;
  const classes = data!.prefs.timetable;
  const [weekStart, setWeekStart] = useState(() => weekOf(today)[0]!);
  const [selected, setSelected] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const dates = useMemo(() => weekOf(weekStart), [weekStart]);

  // Deadlines with a time, in the phone's own clock.
  const boardTasks = useMemo<BoardTask[]>(
    () =>
      tasks.map((t) => {
        const at = localParts(t.dueAt, timeZone);
        const hh = String(Math.floor(at.minuteOfDay / 60)).padStart(2, '0');
        const mm = String(at.minuteOfDay % 60).padStart(2, '0');
        return { id: `t${t.eventId}`, title: t.name, courseName: t.courseName, dateKey: at.dateKey, time: `${hh}:${mm}`, color: t.courseColor };
      }),
    [tasks],
  );

  const days = useMemo(() => weekBoard({ dates, classes, tasks: boardTasks }), [dates, classes, boardTasks]);
  const counts = boardCounts(days);
  const units = new Set(classes.map((c) => c.name.trim().toLowerCase())).size;
  const blocks = useMemo(
    () => days.flatMap((day) => day.slots.flatMap((cell) => cell.map((block) => ({ ...block, dateKey: day.dateKey, weekday: day.weekday })))),
    [days],
  );
  const sel = blocks.find((x) => x.id === selected) ?? null;
  const selClass = sel?.kind === 'class' ? classes.find((c) => c.id === sel.id) ?? null : null;

  // The phone opens on today, the way the design highlights the current column.
  useEffect(() => {
    const el = scroller.current;
    const column = el?.querySelector<HTMLElement>('[data-today="1"]');
    if (!el || !column) return;
    el.scrollLeft = Math.max(0, column.offsetLeft - el.clientWidth / 2 + COL / 2);
  }, [weekStart]);

  const nowRow = nowFraction(localParts(data!.now, timeZone).minuteOfDay);
  const step = (weeks: number) => {
    setWeekStart((w) => addDays(w, 7 * weeks));
    setSelected(null);
  };
  const short = (key: string) => formatDateKey(key, m.intl, { day: 'numeric', month: 'short' });

  return (
    <div className="space-y-3">
      <Card className="!p-0">
        {/* The design's header: tinted round icon, title, one line of counts. */}
        <div className="flex items-center gap-3 p-4 pb-2">
          <IconTile color="course-4" icon={CalendarIcon} size={40} />
          <div className="min-w-0 flex-1">
            <p className="text-m15 font-semibold">{b.thisWeek}</p>
            <p className="truncate text-m12 text-muted-foreground">{b.summary(`${short(dates[0]!)} – ${short(dates[6]!)}`, counts.blocks, units)}</p>
          </div>
          <div className="flex shrink-0 items-center">
            <IconButton icon={ChevronLeftIcon} inset label={k.prevMonth} onPress={() => step(-1)} />
            <IconButton icon={ChevronRightIcon} inset label={k.nextMonth} onPress={() => step(1)} />
          </div>
        </div>

        <div ref={scroller} className="overflow-x-auto px-2 pb-2" style={{ scrollbarWidth: 'none' }}>
          <div className="flex" style={{ gap: GAP }}>
            <div className="sticky left-0 z-10 shrink-0 bg-m-card" style={{ width: 40 }}>
              <div style={{ height: 44 }} />
              {HOURS.map((h) => (
                <div key={h} className="flex items-start justify-end pr-2 pt-1 text-m11 tabular-nums text-muted-foreground" style={{ height: ROW + GAP }}>
                  {String(h).padStart(2, '0')}
                </div>
              ))}
            </div>

            {days.map((day) => {
              const isToday = day.dateKey === today;
              return (
                <div key={day.dateKey} className="shrink-0" style={{ width: COL }} data-today={isToday ? '1' : undefined}>
                  <div className="flex flex-col items-center justify-center leading-none" style={{ height: 44 }} aria-current={isToday ? 'date' : undefined}>
                    <span className={`text-m11 ${isToday ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}>{b.days[day.weekday]}</span>
                    <span
                      className={`mt-1 grid size-6 place-items-center rounded-full text-m13 font-semibold tabular-nums ${
                        isToday ? 'bg-primary text-primary-foreground' : 'text-foreground'
                      }`}
                    >
                      {Number(day.dateKey.slice(8, 10))}
                    </span>
                  </div>

                  <div className="relative flex flex-col" style={{ gap: GAP }}>
                    {day.slots.map((cell, slot) => (
                      <div key={slot} className="flex flex-col rounded-[8px] bg-m-inset" style={{ minHeight: ROW, gap: 3, padding: cell.length > 0 ? 3 : 0 }}>
                        {cell.map((block) => (
                          <BoardTile
                            key={block.id}
                            block={block}
                            selected={selected === block.id}
                            onPress={() => setSelected(block.id)}
                          />
                        ))}
                      </div>
                    ))}

                    {isToday && nowRow !== null ? (
                      <div aria-hidden="true" className="pointer-events-none absolute -inset-x-1 flex items-center" style={{ top: nowRow * (ROW + GAP) * HOURS.length }}>
                        <span className="size-2 shrink-0 rounded-full bg-[var(--urgency-overdue)]" />
                        <span className="h-[2px] flex-1 rounded-full bg-[var(--urgency-overdue)]" />
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* The detail panel: icon, title, where and when, a tag, then one line. */}
        <div className="p-4 pt-2">
          {sel ? (
            <div className="flex flex-col gap-2 rounded-[14px] bg-m-inset p-3">
              <div className="flex items-center gap-2">
                <span className="grid size-8 shrink-0 place-items-center rounded-full" style={{ background: tintBg(courseTint(sel.color), 22), color: tintIcon(courseTint(sel.color)) }}>
                  {sel.kind === 'class' ? <BookIcon className="size-4" aria-hidden="true" /> : <ClockIcon className="size-4" aria-hidden="true" />}
                </span>
                <div className="min-w-0 flex-1 leading-tight">
                  <p className="truncate text-m15 font-semibold">{sel.title}</p>
                  <p className="truncate text-m12 text-muted-foreground">
                    {b.dayLong[sel.weekday]} · <span className="tabular-nums">{sel.time}</span>
                  </p>
                </div>
                <span className="shrink-0 rounded-full bg-m-card px-2 py-1 text-m11 font-semibold">{sel.kind === 'class' ? b.classTag : b.taskTag}</span>
              </div>
              <div className="flex items-center gap-2 text-m12 text-muted-foreground">
                {sel.kind === 'class' ? (
                  <>
                    <BookIcon className="size-4 shrink-0" aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate">
                      {b.room}: {sel.detail || b.noRoom}
                    </span>
                    {selClass ? (
                      <button type="button" onClick={() => onEditClass(selClass)} className="shrink-0 rounded-full bg-m-card px-3 py-1 font-semibold text-foreground">
                        {b.form.editTitle}
                      </button>
                    ) : null}
                  </>
                ) : (
                  <>
                    <ClockIcon className="size-4 shrink-0" aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate">
                      {sel.detail ? `${sel.detail} · ` : ''}
                      {b.taskTag} {sel.time}
                    </span>
                  </>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-[14px] bg-m-inset p-3 text-m12 text-muted-foreground">
              <span className="min-w-0 flex-1">{counts.blocks === 0 ? b.empty : b.noBlocks}</span>
              <PillButton small icon={PlusIcon} onPress={onAddClass}>
                {b.addClass}
              </PillButton>
            </div>
          )}
        </div>
      </Card>

      {counts.blocks > 0 ? (
        <PillButton icon={PlusIcon} onPress={onAddClass}>
          {b.addClass}
        </PillButton>
      ) : null}
    </div>
  );
}

/** "Introduction to Statistics" reads IS, "Microeconomics" reads Mi: one word still says something. */
function shortName(name: string): string {
  const two = initials(name);
  return two.length > 1 ? two : name.slice(0, 2);
}

/** One block: a tinted tile with the unit's initials, its clock, and a dot when it is a deadline. */
function BoardTile({ block, selected, onPress }: { block: BoardBlock; selected: boolean; onPress: () => void }) {
  const tint = courseTint(block.color);
  const edge = tintIcon(tint);
  return (
    <button
      type="button"
      onClick={onPress}
      aria-label={`${block.title}, ${block.time}`}
      className="m-press flex min-h-[42px] flex-col justify-between rounded-[6px] p-2 text-left outline-none focus-ring:ring-2 focus-ring:ring-focus"
      style={{ background: tintBg(tint, 20), color: edge, boxShadow: selected ? `inset 0 0 0 1.5px ${edge}` : undefined }}
    >
      <span className="flex items-start justify-between gap-1">
        <span className="truncate text-m11 font-semibold leading-none">{shortName(block.title)}</span>
        <span className={`mt-1 size-1.5 shrink-0 rounded-full ${block.kind === 'task' ? 'bg-current' : 'opacity-0'}`} aria-hidden="true" />
      </span>
      <span className="truncate text-m11 leading-none tabular-nums">{block.time.split('–')[0]}</span>
    </button>
  );
}
