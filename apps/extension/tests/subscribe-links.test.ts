import { describe, expect, it } from 'vitest';
import { feedUrl, FEED_IDS } from '@memotic/core/calendar/feeds';
import { appleUrl, googleSubscribeUrl, outlookSubscribeUrl, toWebcal } from '@memotic/core/calendar/subscribe-links';

const BASE = 'https://ikrar06.github.io/sulo-data/calendar/';
const FILES = { 'inti-s1': 'memotic-inti-s1.ics', wisuda: 'memotic-wisuda.ics', 'libur-nasional': 'memotic-libur-nasional.ics' } as const;

describe('subscription links for the three feeds', () => {
  for (const id of FEED_IDS) {
    const url = `${BASE}${FILES[id]}`;
    const webcal = `webcal://ikrar06.github.io/sulo-data/calendar/${FILES[id]}`;
    it(`${FILES[id]}`, () => {
      expect(feedUrl(id)).toBe(url);
      expect(toWebcal(url)).toBe(webcal);
      expect(googleSubscribeUrl(url)).toBe(`https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`);
      expect(outlookSubscribeUrl(url, 'Memotic Inti S1')).toBe(
        `https://outlook.office.com/calendar/0/addfromweb?url=${encodeURIComponent(webcal)}&name=Memotic%20Inti%20S1`,
      );
      expect(appleUrl(url)).toBe(webcal);
    });
  }
  it('only rewrites the scheme at the start', () => {
    expect(toWebcal('https://a.test/https://b')).toBe('webcal://a.test/https://b');
  });
});
