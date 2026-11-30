// Privacy mode on the phone's progress: beside the percent, everything the
// percent could be worked out from is masked too: the ring and the bar draw
// their track only. The course name stays.
import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import type { AssessmentItem } from '@memotic/core/attendance/cards';
import { mobileDash } from '@memotic/core/i18n/mobile';
import type { CourseRecord } from '@memotic/core/types';
import { I18nProvider } from '@memotic/ui/i18n';
import { ProgressRing } from '@memotic/ui/mobile/ring';
import { PrivacyProvider } from '@memotic/ui/private';
import { CourseCard, CourseHeader } from '../src/screens/Attendance';

const course = { id: 401, fullname: 'MEKANIKA FLUIDA B', shortname: 'CE201-Mekanika Fluida B', alias: 'Mekanika Fluida', progress: 78, hasProgress: true } as unknown as CourseRecord;
const MASK = '•••';

const html = (node: ReactNode, privacy: boolean) => renderToStaticMarkup(createElement(I18nProvider, { locale: 'id', children: createElement(PrivacyProvider, { value: privacy, children: node }) }));
const text = (markup: string) => markup.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

describe('privacy mode masks everything the progress percent follows from (phone)', () => {
  const d = mobileDash('id');

  it('a course card: bar filled and percent shown without privacy mode; track only and masked with it', () => {
    const node = createElement(CourseCard, { course, color: 1, items: [] as AssessmentItem[], d, locale: 'id', onOpen: () => undefined });
    const open = html(node, false);
    expect(text(open)).toContain('78%');
    expect(open).toMatch(/style="width:\s*78%"/);
    const masked = html(node, true);
    expect(text(masked)).not.toMatch(/78%/);
    expect(masked).not.toMatch(/style="width:\s*78%"/);
    expect(text(masked)).toContain(MASK);
    expect(text(masked)).toContain('Mekanika Fluida');
  });

  it("a course's header: the ring draws its track only and its label drops the percent", () => {
    const node = createElement(CourseHeader, { course, color: 1, d, locale: 'id', when: '' });
    const open = html(node, false);
    expect(open).toContain('stroke-dasharray');
    expect(open).toContain('aria-label="Mekanika Fluida 78%"');
    const masked = html(node, true);
    expect(masked).not.toContain('stroke-dasharray');
    expect(masked).toContain('aria-label="Mekanika Fluida"');
    expect(masked).not.toMatch(/78%/);
  });

  it('the ring itself: masked, no value arc at all (not even a dot at zero)', () => {
    expect(renderToStaticMarkup(createElement(ProgressRing, { value: 90, label: 'x' }))).toContain('stroke-dasharray');
    expect(renderToStaticMarkup(createElement(ProgressRing, { value: 90, label: 'x', masked: true }))).not.toContain('stroke-dasharray');
  });
});
