import { describe, expect, it } from 'vitest';
import { feedUrl, FEED_IDS } from '@miouk/core/calendar/feeds';
import { appleUrl, googleSubscribeUrl, outlookSubscribeUrl, toWebcal } from '@miouk/core/calendar/subscribe-links';

const BASE = 'https://ikrar06.github.io/__MIOUKDATA__/calendar/';
const FILES = { 'inti-s1': 'miouk-inti-s1.ics', wisuda: 'miouk-wisuda.ics', 'libur-nasional': 'miouk-libur-nasional.ics' } as const;

describe('subscription links for the three feeds', () => {
  for (const id of FEED_IDS) {
    const url = `${BASE}${FILES[id]}`;
    const webcal = `webcal://ikrar06.github.io/__MIOUKDATA__/calendar/${FILES[id]}`;
    it(`${FILES[id]}`, () => {
      expect(feedUrl(id)).toBe(url);
      expect(toWebcal(url)).toBe(webcal);
      expect(googleSubscribeUrl(url)).toBe(`https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`);
      expect(outlookSubscribeUrl(url, 'Miouk Inti S1')).toBe(
        `https://outlook.office.com/calendar/0/addfromweb?url=${encodeURIComponent(webcal)}&name=Miouk%20Inti%20S1`,
      );
      expect(appleUrl(url)).toBe(webcal);
    });
  }
  it('only rewrites the scheme at the start', () => {
    expect(toWebcal('https://a.test/https://b')).toBe('webcal://a.test/https://b');
  });
});
