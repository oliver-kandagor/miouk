// The user guide's words by language (the two files are long; this is where they meet).
import type { Bahasa } from '../teks';
import type { KataPakai } from './pakai';
import { pakaiEn } from './pakai-en';

// One language is shipped (BAHASA in ../teks); the Indonesian dictionary is gone.
export const pakai = { en: pakaiEn } as Record<Bahasa, KataPakai>;
