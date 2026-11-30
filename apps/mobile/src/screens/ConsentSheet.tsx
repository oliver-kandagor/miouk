// The privacy notice as a sheet, opened by the sign-in tap (consent-gate.ts)
// and not by anything else. What Memotic reads, what it never touches, the policy
// in full, and an explicit button: Play asks for the disclosure to be prominent
// and the agreement to be affirmative, so the sheet is short and the buttons
// are the only way out.

import { useEffect, useState } from 'react';
import { PRIVACY_URL } from '@memotic/core/links';
import type { MobileWords } from '@memotic/core/i18n/mobile';
import type { Platform } from '@memotic/core/platform';
import { ShieldIcon } from '@memotic/ui/dashboard-icons';
import { KeyIcon } from '@memotic/ui/icons';
import { PillButton } from '@memotic/ui/mobile/controls';
import { Sheet } from '@memotic/ui/mobile/sheet';
import { answerConsent, consentPending, subscribeConsent } from '../consent-gate';

export function ConsentSheet({ platform, w }: { platform: Platform; w: MobileWords }) {
  const [open, setOpen] = useState(consentPending);
  useEffect(() => subscribeConsent(() => setOpen(consentPending())), []);
  const c = w.consent;

  const answer = (ok: boolean) => {
    void answerConsent(platform, ok);
    // "Not now" leaves the sheet: the login does not start, and nothing is read.
    if (!ok) setOpen(false);
  };

  return (
    <Sheet open={open} onOpenChange={(next) => !next && answer(false)} title={c.title}>
      <p className="text-m15 text-muted-foreground">{c.lead}</p>

      <h3 className="mt-6 text-m15 font-semibold">{c.readsTitle}</h3>
      <ul className="mt-2 space-y-2 text-m15">
        {c.reads.map((line) => (
          <li key={line} className="flex gap-2">
            <ShieldIcon className="mt-1 size-4 shrink-0 text-muted-foreground" />
            <span>{line}</span>
          </li>
        ))}
      </ul>

      <h3 className="mt-6 text-m15 font-semibold">{c.doesNotTitle}</h3>
      <ul className="mt-2 space-y-2 text-m15">
        {c.doesNot.map((line) => (
          <li key={line} className="flex gap-2">
            <KeyIcon className="mt-1 size-4 shrink-0 text-muted-foreground" />
            <span>{line}</span>
          </li>
        ))}
      </ul>

      <p className="mt-6 rounded-m-card bg-m-inset p-3 text-m13 text-muted-foreground">{c.unofficial}</p>

      <div className="mt-6 flex flex-col gap-2">
        <PillButton kind="primary" full onPress={() => answer(true)}>
          {c.accept}
        </PillButton>
        <PillButton full href={PRIVACY_URL}>
          {c.readPolicy}
        </PillButton>
        <PillButton full onPress={() => answer(false)}>
          {c.later}
        </PillButton>
        <p className="mt-1 text-center text-m12 text-muted-foreground">{c.laterNote}</p>
      </div>
    </Sheet>
  );
}
