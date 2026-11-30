// Lainnya (M8c.1, cards): a profile card (the mascot, "Terhubung ke
// SOMAS", when it was updated, a small Keluar pill that asks first), a
// two-column grid of tiles for the other pages, and the disclaimer last.

import { useState, type ComponentType, type SVGProps } from 'react';
import { formatAgo } from '@memotic/core/format/time';
import { mobileDash, mobileWords } from '@memotic/core/i18n/mobile';
import { BookIcon, GearIcon, HelpIcon, InfoIcon, ShieldIcon } from '@memotic/ui/dashboard-icons';
import { useI18n } from '@memotic/ui/i18n';
import { MemoticMascot } from '@memotic/ui/mascot/MemoticMascot';
import { Card, IconTile } from '@memotic/ui/mobile/cards';
import { PillButton } from '@memotic/ui/mobile/controls';
import type { TintColor } from '@memotic/ui/mobile/tint';
import { SignOutSheet } from './SignOutSheet';
import { useMobileData } from '../shell/data';
import type { Screen, ScreenName } from '../shell/nav';

const ITEMS: { name: ScreenName; icon: ComponentType<SVGProps<SVGSVGElement>>; tint: TintColor }[] = [
  { name: 'mata-kuliah', icon: BookIcon, tint: 'course-3' },
  { name: 'pengaturan', icon: GearIcon, tint: 'neutral' },
  { name: 'bantuan', icon: HelpIcon, tint: 'course-7' },
  { name: 'tentang', icon: InfoIcon, tint: 'course-2' },
  { name: 'privasi', icon: ShieldIcon, tint: 'course-6' },
];

type Item = (typeof ITEMS)[number];
export function LainnyaScreen({ go, onSignedOut }: { go: (s: Screen) => void; onSignedOut: () => void }) {
  const { m, locale } = useI18n();
  const d = mobileDash(locale);
  const w = mobileWords(locale);
  const { data } = useMobileData();
  const [confirm, setConfirm] = useState(false);
  const label = (name: ScreenName) => (name === 'privasi' ? w.app.privasi : d.nav[name as keyof typeof d.nav]);
  const last = data?.view.lastSyncAt ?? null;

  return (
    <div className="space-y-6">
      <Card hero className="flex flex-wrap items-center gap-4">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-m-inset" aria-hidden="true">
          <MemoticMascot mood="neutral" size={40} />
        </span>
        <div className="min-w-[min(100%,calc(120px*var(--m-zoom)))] flex-1">
          <p className="text-m15 font-semibold break-words">{w.connected.title}</p>
          <p className="truncate text-m13 text-muted-foreground">{last === null ? w.connected.never : w.connected.updated(formatAgo(last, data!.now, m))}</p>
        </div>
        <PillButton small onPress={() => setConfirm(true)}>
          {w.connected.signOut}
        </PillButton>
      </Card>

      <TileGrid items={ITEMS} go={go} label={label} />

      <p className="text-center text-m12 font-normal text-muted-foreground">{w.unofficial}</p>

      <SignOutSheet open={confirm} onOpenChange={setConfirm} onSignedOut={onSignedOut} />
    </div>
  );
}

function TileGrid({ items, go, label }: { items: Item[]; go: (s: Screen) => void; label: (n: ScreenName) => string }) {
  return (
        // Two columns while a tile holds its label, one when not (large text, a narrow screen).
        <ul className="m-cols-2 [--m-col:120px]">
          {items.map(({ name, icon, tint }) => (
            <li key={name}>
              {/* As tall as its icon and label: the whole page, Dukung Memotic and the disclaimer included, sits close. */}
              <Card dense onPress={() => go({ name, detail: null })} label={label(name)} className="h-full">
                <div className="flex items-start justify-between">
                  <IconTile color={tint} icon={icon} size={36} />
                </div>
                <p className="mt-2 text-m15 break-words">{label(name)}</p>
              </Card>
            </li>
          ))}
        </ul>
  );
}
