// Tentang: the identity card (the badge, name, tagline, version; seven
// taps on the version open the debug screen in debug builds), "Tentang
// Memotic" (one sentence and three facts with icons), a row to the privacy
// policy, and one 12 px note on outside links.

import { useRef } from 'react';
import { isShownLink, KOFI_URL, REPO_URL } from '@memotic/core/links';
import { mobileDash, mobileWords } from '@memotic/core/i18n/mobile';
import { EyeOffIcon, InfoCircleIcon, ShieldIcon } from '@memotic/ui/dashboard-icons';
import { useI18n } from '@memotic/ui/i18n';
import { ChevronRightIcon } from '@memotic/ui/icons';
import { Card, GroupCard, IconTile } from '@memotic/ui/mobile/cards';
import mark from '../assets/memotic-mark.png';
import kofi from '../assets/kofi.png';
import { DEV_EVENT } from '../events';

const FACT_ICONS = [ShieldIcon, EyeOffIcon, InfoCircleIcon];
const row = 'flex min-h-12 w-full items-center gap-3 py-3 text-left text-m15 outline-none focus-ring:ring-2 focus-ring:ring-focus rounded-[8px] [&:not(:last-child)]:border-b [&:not(:last-child)]:border-m-line';

export function TentangScreen() {
  const { locale } = useI18n();
  const t = mobileDash(locale).tentang;
  const w = mobileWords(locale);
  const taps = useRef(0);
  // Seven taps: the Diagnostik screen (every build; debug builds open the dev screen, which has it too).
  const tap = () => {
    taps.current += 1;
    if (taps.current >= 7) {
      taps.current = 0;
      window.dispatchEvent(new Event(DEV_EVENT));
    }
  };

  return (
    <div className="space-y-3">
      <Card>
        <div className="flex items-center gap-4">
          <img src={mark} alt="" width={56} height={56} className="size-14 shrink-0 object-contain" />
          <div className="min-w-0">
            <h2 className="text-m18 font-semibold">Memotic</h2>
            <p className="text-m13 text-muted-foreground">{t.tagline}</p>
            <button type="button" onClick={tap} className="m-hit mt-1 block rounded text-left text-m12 text-muted-foreground tabular-nums outline-none focus-ring:ring-2 focus-ring:ring-focus">
              {w.about.apkVersion(__MEMOTIC_VERSION__)}
              {/* Debug builds: which commit is installed. */}
              {__MEMOTIC_DEV__ && ` · ${__MEMOTIC_COMMIT__}`}
            </button>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="text-m15 font-semibold">{t.aboutTitle}</h2>
        <p className="mt-1 text-m15r">{t.intro}</p>
        <ul className="mt-3 space-y-2">
          {t.points.map((p, i) => (
            <li key={p} className="flex items-center gap-3">
              <IconTile color="neutral" icon={FACT_ICONS[i] ?? InfoCircleIcon} />
              <span className="min-w-0 text-m15r">{p}</span>
            </li>
          ))}
        </ul>
      </Card>

      <GroupCard>
        <a href="#privasi" className={row}>
          <span className="min-w-0 flex-1">{t.privacy}</span>
          <ChevronRightIcon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        </a>
        {isShownLink(REPO_URL) && (
          <a href={REPO_URL} target="_blank" rel="noopener noreferrer" className={row}>
            <span className="min-w-0 flex-1">{t.license}</span>
            <ChevronRightIcon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
          </a>
        )}
        <a href={KOFI_URL} target="_blank" rel="noopener noreferrer" className={row}>
          <img src={kofi} alt="" width={48} height={25} className="h-6 w-auto shrink-0" />
          <span className="min-w-0 flex-1">{t.support}</span>
          <ChevronRightIcon aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
        </a>
      </GroupCard>

      <p className="px-1 text-m12 text-muted-foreground">{t.externalNote}</p>
    </div>
  );
}
