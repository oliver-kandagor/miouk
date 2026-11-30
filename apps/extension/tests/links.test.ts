import { describe, expect, it } from 'vitest';
import { NEOSIA_HOME, NEOSIA_LOGIN, neosiaUrl, SIKOLA_HOME, SIKOLA_LOGIN, sikolaUrl } from '@memotic/core/links';

describe('"Buka SOMAS" and "Buka NEOSIA"', () => {
  it('SOMAS: the login page only for an expired session or no account yet', () => {
    expect(sikolaUrl('expired')).toBe(SIKOLA_LOGIN);
    expect(sikolaUrl('none')).toBe(SIKOLA_LOGIN);
    expect(sikolaUrl('connected')).toBe(SIKOLA_HOME);
    expect(sikolaUrl('mismatch')).toBe(SIKOLA_HOME);
    expect(SIKOLA_HOME).toBe('https://somas.ouk.ac.ke/my/');
    expect(SIKOLA_LOGIN).toBe('https://somas.ouk.ac.ke/login/index.php');
  });

  it("NEOSIA: always its home; Memotic never knows NEOSIA's login state", () => {
    expect(neosiaUrl()).toBe(NEOSIA_HOME);
    expect(NEOSIA_HOME).toBe('https://neosia.unhas.ac.id/');
    expect(neosiaUrl()).not.toBe(NEOSIA_LOGIN);
  });
});
