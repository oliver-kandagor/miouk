// The pile of "tumpuk" (the home page's scrolling section): five notifications
// as a phone really gets them, worded by the apps' own dictionary
// (packages/core/src/i18n, notify.*) from the same sample data as every screen,
// so nothing here invents a sentence Memotic would never send.
import { buildTaskItems } from '@memotic/core/dashboard/tasks';
import { formatClock, formatLeft } from '@memotic/core/format/time';
import { messagesFor } from '@memotic/core/i18n';
import type { DashboardData } from '@memotic/core/view/dashboard-data';
import type { Bahasa } from '../teks';
import { ZONA } from './contoh';
import { pukul, ringkasanPagi, type Notifikasi } from './sehari';

/**
 * The morning summary, then the nearest deadlines one after another, then the
 * evening reminder: the day a student actually gets, before Memotic sorts it.
 * Always five (a task may repeat when the sample has few), never empty.
 */
export function tumpukanNotifikasi(data: DashboardData, bahasa: Bahasa): Notifikasi[] {
  const m = messagesFor(bahasa);
  const at = pukul(data, 12 * 60);
  const pending = buildTaskItems(data.user!)
    .filter((i) => i.status === 'pending' && i.task.dueAt !== null)
    .sort((a, b) => a.task.dueAt! - b.task.dueAt!);
  const satu = (i: number): Notifikasi => {
    const item = pending[i % Math.max(1, pending.length)];
    if (!item) return { judul: m.notify.morningFullTitle, isi: '' };
    return {
      judul: m.notify.taskTitle(item.task.name, formatLeft(item.task.dueAt!, at, ZONA, m)),
      isi: m.notify.taskBody(item.courseName, formatClock(item.task.dueAt!, ZONA, m)),
    };
  };
  const pagi = ringkasanPagi(data, bahasa);
  return [pagi, satu(0), satu(1), satu(2), satu(3)].filter((n) => n.judul !== '');
}
