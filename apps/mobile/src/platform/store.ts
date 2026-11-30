import { Capacitor, registerPlugin } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import type { KeyValueStore, StorageChange } from '@memotic/core/platform';

// Local data in @capacitor/preferences (Android SharedPreferences, app
// private, excluded from backups). Values are JSON. No secret is stored
// here: the SOMAS session stays in MemoticSession's Keystore vault.

/**
 * On the phone, writes go through MemoticStore (native, commit(): on disk before
 * they count as done, whole or not at all), same file as Preferences. The
 * web build keeps Preferences.
 *
 * iOS reads through MemoticStore too: there Preferences is UserDefaults, a
 * plain plist that goes into iCloud backups, so MemoticStore keeps the whole
 * store in its own files, excluded from backups (ios/App/App/Memotic/FileStore.swift).
 */
interface Writer {
  set(o: { key: string; value: string }): Promise<void>;
  remove(o: { key: string }): Promise<void>;
}
interface Reader {
  get(o: { key: string }): Promise<{ value: string | null }>;
  keys(): Promise<{ keys: string[] }>;
}
const MemoticStore = registerPlugin<Writer & Reader>('MemoticStore');
const writer = (): Writer => (Capacitor.isNativePlatform() ? MemoticStore : Preferences);
const reader = (): Reader => (Capacitor.getPlatform() === 'ios' ? MemoticStore : Preferences);

type Listener = (changes: Record<string, StorageChange>) => void;

export function createPreferencesStore(prefix = 'memotic:'): KeyValueStore {
  const listeners = new Set<Listener>();
  const emit = (changes: Record<string, StorageChange>) => listeners.forEach((l) => l(changes));
  const read = async <T>(key: string): Promise<T | undefined> => {
    const { value } = await reader().get({ key: prefix + key });
    if (value === null) return undefined;
    try {
      return JSON.parse(value) as T;
    } catch {
      return undefined;
    }
  };
  return {
    get: read,
    async set<T>(key: string, value: T) {
      const oldValue = await read(key);
      await writer().set({ key: prefix + key, value: JSON.stringify(value) });
      emit({ [key]: { oldValue, newValue: value } });
    },
    async remove(keys: string | string[]) {
      const list = Array.isArray(keys) ? keys : [keys];
      const changes: Record<string, StorageChange> = {};
      for (const key of list) {
        changes[key] = { oldValue: await read(key) };
        await writer().remove({ key: prefix + key });
      }
      emit(changes);
    },
    async keys(start: string) {
      const { keys } = await reader().keys();
      return keys.filter((k) => k.startsWith(prefix + start)).map((k) => k.slice(prefix.length));
    },
    watch(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
