// "Tambah kelas" and "Ubah kelas ini" (29 Nov 2026): the weekly classes the
// board on Kalender reads. SOMAS has no timetable and OUK publishes none, so
// the student enters the unit, its day and its clock once; Memotic keeps it in
// prefs.timetable (local, never sent anywhere) and draws it every week.
//
// Like OwnTaskSheet, this writes nothing itself: Kalender saves through core.

import { useEffect, useId, useState } from 'react';
import { mobileDash } from '@memotic/core/i18n/mobile';
import { CLASS_NAME_MAX, MAX_CLASSES, ROOM_MAX, WEEKDAYS, minutesOf, type ClassSlot } from '@memotic/core/calendar/timetable';
import { useI18n } from '@memotic/ui/i18n';
import { Chip } from '@memotic/ui/mobile/cards';
import { PillButton } from '@memotic/ui/mobile/controls';
import { Sheet } from '@memotic/ui/mobile/sheet';
import { Input } from '@memotic/ui/ui/input';

export interface ClassDraft {
  name: string;
  day: number;
  start: string;
  end: string;
  room: string;
}

export function ClassSheet({
  open,
  onOpenChange,
  editing,
  count,
  onSave,
  onRemove,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The class being changed; null to add one. */
  editing: ClassSlot | null;
  /** How many classes are already kept: the limit is MAX_CLASSES. */
  count: number;
  onSave: (draft: ClassDraft) => void;
  onRemove?: () => void;
}) {
  const { locale } = useI18n();
  const b = mobileDash(locale).kalender.board;
  const f = b.form;
  const ids = { name: useId(), start: useId(), end: useId(), room: useId() };
  const [name, setName] = useState('');
  const [day, setDay] = useState(0);
  const [start, setStart] = useState('08:00');
  const [end, setEnd] = useState('10:00');
  const [room, setRoom] = useState('');
  const [confirming, setConfirming] = useState(false);

  // Each opening starts from the class being changed, or a weekday morning.
  useEffect(() => {
    if (!open) return;
    setName(editing?.name ?? '');
    setDay(editing?.day ?? 0);
    setStart(editing?.start ?? '08:00');
    setEnd(editing?.end ?? '10:00');
    setRoom(editing?.room ?? '');
    setConfirming(false);
  }, [open, editing]);

  const full = editing === null && count >= MAX_CLASSES;
  const ordered = minutesOf(end) > minutesOf(start);
  const ready = name.trim().length > 0 && ordered && !full;
  const save = () => {
    if (!ready) return;
    onSave({ name: name.trim(), day, start, end, room: room.trim() });
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={editing ? f.editTitle : f.addTitle}>
      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
      >
        <div className="space-y-1">
          <label htmlFor={ids.name} className="block text-m13 font-semibold">
            {f.name}
          </label>
          <Input id={ids.name} value={name} maxLength={CLASS_NAME_MAX} placeholder={f.namePlaceholder} enterKeyHint="next" onChange={(e) => setName(e.target.value)} />
          <p className="text-m12 text-muted-foreground">{f.nameHelp}</p>
        </div>

        <div className="space-y-1">
          <p className="text-m13 font-semibold">{f.day}</p>
          <div role="radiogroup" aria-label={f.day} className="flex flex-wrap gap-2">
            {WEEKDAYS.map((w, index) => (
              <Chip key={w} selected={day === index} onPress={() => setDay(index)}>
                {b.days[w]}
              </Chip>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label htmlFor={ids.start} className="block text-m13 font-semibold">
              {f.start}
            </label>
            <Input id={ids.start} type="time" value={start} onChange={(e) => setStart(e.target.value)} />
          </div>
          <div className="space-y-1">
            <label htmlFor={ids.end} className="block text-m13 font-semibold">
              {f.end}
            </label>
            <Input id={ids.end} type="time" value={end} onChange={(e) => setEnd(e.target.value)} />
          </div>
        </div>
        {!ordered ? <p className="text-m12 text-[var(--urgency-overdue)]">{f.endBefore}</p> : null}

        <div className="space-y-1">
          <label htmlFor={ids.room} className="block text-m13 font-semibold">
            {f.room}
          </label>
          <Input id={ids.room} value={room} maxLength={ROOM_MAX} placeholder={f.roomPlaceholder} enterKeyHint="done" onChange={(e) => setRoom(e.target.value)} />
        </div>

        {full ? <p className="text-m12 text-[var(--urgency-overdue)]">{f.full}</p> : null}

        <div className="flex flex-col gap-2 pt-1">
          <PillButton kind="primary" full disabled={!ready} onPress={save}>
            {f.save}
          </PillButton>
          {editing && onRemove ? (
            <PillButton full onPress={() => (confirming ? onRemove() : setConfirming(true))}>
              {confirming ? f.removeAsk : f.remove}
            </PillButton>
          ) : null}
        </div>
      </form>
    </Sheet>
  );
}
