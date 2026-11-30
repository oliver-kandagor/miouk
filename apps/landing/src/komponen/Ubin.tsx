// The live visuals inside the bento tiles: the apps' own parts, filled from
// the same sample data as every screen on the page, by the same core
// functions the apps use. The next deadlines (a short list of pending tasks),
// the phone's "7 hari ke depan" (WeekCard, weekBars) and the academic calendar
// card (AcademicCard). Decorative: each tile says what it shows in words too.
import { weekBars } from '@memotic/core/dashboard/week-bars';
import { buildTaskItems } from '@memotic/core/dashboard/tasks';
import { messagesFor } from '@memotic/core/i18n';
import { dashFor } from '@memotic/core/i18n/dashboard';
import { mobileWords } from '@memotic/core/i18n/mobile';
import type { DashboardData } from '@memotic/core/view/dashboard-data';
import { AcademicCard } from '@memotic/ui/dashboard/OverviewParts';
import { I18nProvider } from '@memotic/ui/i18n';
import { courseTint, tintVar } from '@memotic/ui/mobile/tint';
import { WeekCard } from '../../../mobile/src/screens/WeekCard';
import { ZONA } from '../layar/contoh';
import type { Bahasa } from '../teks';

export type JenisUbin = 'kabar' | 'beban' | 'kalender';

const noop = () => undefined;

function Isi({ data, bahasa, jenis }: { data: DashboardData; bahasa: Bahasa; jenis: JenisUbin }) {
  if (jenis === 'kabar') {
    // The next deadlines, as the phone lists them: the task, its unit, none of it invented here.
    // The tile is two rows tall, so the list spreads to fill it rather than leaving a blank panel.
    const next = buildTaskItems(data.user!)
      .filter((i) => i.status === 'pending' && i.task.dueAt !== null)
      .slice(0, 8);
    return (
      <ul className="m-0 flex h-full list-none flex-col justify-between gap-2 rounded-xl border border-border bg-surface p-3">
        {next.map((i) => (
          <li key={i.task.eventId} className="flex items-center gap-2 border-b border-border pb-2 last:border-0 last:pb-0">
            <span className="size-1.5 shrink-0 rounded-full" style={{ background: tintVar(courseTint(i.courseColor)) }} />
            <span className="min-w-0 flex-1 truncate text-m12">{i.task.name}</span>
            <span className="shrink-0 truncate text-m11 text-muted-foreground">{i.courseName}</span>
          </li>
        ))}
      </ul>
    );
  }
  if (jenis === 'beban') {
    const w = mobileWords(bahasa);
    const pending = buildTaskItems(data.user!).filter((i) => i.status === 'pending');
    const bars = weekBars(
      pending.map((i) => i.task),
      data.calendar.kegiatan,
      data.now,
      ZONA,
    );
    return <WeekCard bars={bars} intl={messagesFor(bahasa).intl} words={{ title: w.app.week7, empty: w.app.week7Empty, day: w.app.week7Day }} onOpen={noop} />;
  }
  return <AcademicCard calendar={data.calendar} today={data.today} d={dashFor(bahasa)} />;
}

export function Ubin(props: { data: DashboardData; bahasa: Bahasa; jenis: JenisUbin }) {
  return (
    <I18nProvider locale={props.bahasa}>
      <Isi {...props} />
    </I18nProvider>
  );
}
