import { describe, expect, it } from 'vitest';
import { budgetedTexts, onboardingWords, SUPPORT_MAX, TITLE_MAX } from '@memotic/core/i18n/mobile-onboarding';

describe('onboarding text budget', () => {
  for (const locale of ['id', 'en'] as const) {
    const { titles, supports } = budgetedTexts(onboardingWords(locale));
    it(`${locale}: titles at most ${TITLE_MAX} characters`, () => {
      for (const t of titles) expect(t.length, t).toBeLessThanOrEqual(TITLE_MAX);
    });
    it(`${locale}: supporting lines at most ${SUPPORT_MAX} characters, one sentence or two short ones`, () => {
      for (const t of supports) expect(t.length, t).toBeLessThanOrEqual(SUPPORT_MAX);
    });
  }
  it('the disclosure on the watch switch is kept word for word', () => {
    expect(onboardingWords('id').reminders.watchBody).toBe('Memotic mengecek SOMAS berkala di latar belakang.');
    expect(onboardingWords('id').sheets.watch).toContain('Sesi SOMAS ikut tetap aktif.');
    expect(onboardingWords('en').sheets.watch).toContain('keeps your SOMAS session active');
  });
});
