// The privacy notice, shown once before Miouk reads anything, and again if the
// notice changes (privacy/consent.ts holds the record).
//
// Play's policy asks for this to be shown prominently and for the person to
// agree before the app touches their account, so nothing here is hidden behind
// a scroll: what Miouk reads, what it never touches, the policy in full, and an
// explicit button. Choosing "Not now" leaves the app closed rather than open
// with quiet reading behind it.

import { PRIVACY_URL } from '@miouk/core/links';
import type { MobileWords } from '@miouk/core/i18n/mobile';
import { ShieldIcon } from '@miouk/ui/dashboard-icons';
import { KeyIcon } from '@miouk/ui/icons';
import { IconTile } from '@miouk/ui/mobile/cards';
import { PillButton } from '@miouk/ui/mobile/controls';

const page = 'mx-auto flex min-h-full max-w-md flex-col px-4 pt-8 pb-[calc(24px+env(safe-area-inset-bottom))]'; // lint-ui-allow: 24 over the gesture bar

export function ConsentScreen({
  w,
  onAccept,
  onOpenPolicy,
  onDecline,
}: {
  w: MobileWords;
  onAccept: () => void;
  onOpenPolicy: () => void;
  onDecline: () => void;
}) {
  const c = w.consent;
  return (
    <main className={page}>
      <div className="flex-1">
        <IconTile color="neutral" icon={ShieldIcon} size={64} />
        <h1 className="mt-4 text-m26 font-semibold">{c.title}</h1>
        <p className="mt-2 text-m15 text-muted-foreground">{c.lead}</p>

        <h2 className="mt-6 text-m15 font-semibold">{c.readsTitle}</h2>
        <ul className="mt-2 space-y-2 text-m15">
          {c.reads.map((line) => (
            <li key={line} className="flex gap-2">
              <ShieldIcon className="mt-1 size-4 shrink-0 text-muted-foreground" />
              <span>{line}</span>
            </li>
          ))}
        </ul>

        <h2 className="mt-6 text-m15 font-semibold">{c.doesNotTitle}</h2>
        <ul className="mt-2 space-y-2 text-m15">
          {c.doesNot.map((line) => (
            <li key={line} className="flex gap-2">
              <KeyIcon className="mt-1 size-4 shrink-0 text-muted-foreground" />
              <span>{line}</span>
            </li>
          ))}
        </ul>

        <p className="mt-6 rounded-m-card bg-m-inset p-3 text-m13 text-muted-foreground">{c.unofficial}</p>
      </div>

      <div className="mt-8 flex flex-col gap-2">
        <PillButton kind="primary" full onPress={onAccept}>
          {c.accept}
        </PillButton>
        <PillButton full onPress={onOpenPolicy}>
          {c.readPolicy}
        </PillButton>
        <PillButton full onPress={onDecline}>
          {c.later}
        </PillButton>
        <p className="mt-1 text-center text-m12 text-muted-foreground">{c.laterNote}</p>
      </div>
    </main>
  );
}

/** Where the policy lives: the same public page the store listing names. */
export const policyUrl = PRIVACY_URL;
