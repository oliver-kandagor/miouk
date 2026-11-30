#!/usr/bin/env node
// pnpm mobile:apk:release: the same steps as the debug build, but in release
// mode and signed with the release key, so the APK can be put on GitHub and
// installed on a phone that is not tethered to a laptop.
//
// The key is not in the repository. It is read from MIOUK_KEYSTORE_FILE and
// friends, or from ~/.miouk/release.properties (store=, alias=, password=).
// Every version of Miouk that should update the last one must be signed with
// this same key: Android refuses an update signed by a different one.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { ANDROID, MOBILE, ROOT, VERSION, androidEnv, java21, sdkRoot } from './env.mjs';

if (!java21() || !sdkRoot()) {
  console.error('JDK 21 atau Android SDK belum ada. Jalankan pnpm mobile:doctor.');
  process.exit(1);
}

/** Signing details: the environment first, then the key kept outside the repo. */
function signing() {
  const fromEnv = {
    file: process.env.MIOUK_KEYSTORE_FILE,
    alias: process.env.MIOUK_KEY_ALIAS,
    password: process.env.MIOUK_KEYSTORE_PASSWORD,
    keyPassword: process.env.MIOUK_KEY_PASSWORD,
  };
  if (fromEnv.file && fromEnv.password) return fromEnv;

  const propertyFile = join(homedir(), '.miouk', 'release.properties');
  if (!existsSync(propertyFile)) return null;
  const values = Object.fromEntries(
    readFileSync(propertyFile, 'utf8')
      .split('\n')
      .map((line) => line.split('='))
      .filter((pair) => pair.length === 2)
      .map(([k, v]) => [k.trim(), v.trim()]),
  );
  if (!values.store || !values.password) return null;
  return { file: values.store, alias: values.alias ?? 'miouk', password: values.password, keyPassword: values.password };
}

const key = signing();
if (!key) {
  console.error('Kunci rilis tidak ada. Set MIOUK_KEYSTORE_FILE dan MIOUK_KEYSTORE_PASSWORD, atau tulis ~/.miouk/release.properties.');
  process.exit(1);
}

const env = { ...androidEnv(), MIOUK_KEYSTORE_FILE: key.file, MIOUK_KEYSTORE_PASSWORD: key.password };
if (key.alias) env.MIOUK_KEY_ALIAS = key.alias;
if (key.keyPassword) env.MIOUK_KEY_PASSWORD = key.keyPassword;

const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, env, stdio: 'inherit' });
const apk = join(ROOT, '.output', `miouk-${VERSION}-android-release.apk`);

run('pnpm', ['exec', 'vite', 'build'], MOBILE);
run('node', ['scripts/check-hosts.mjs', 'dist'], MOBILE);
run('pnpm', ['exec', 'cap', 'sync', 'android'], MOBILE);
run(join(ANDROID, 'gradlew'), ['--no-daemon', 'testReleaseUnitTest', 'assembleRelease'], ANDROID);
mkdirSync(dirname(apk), { recursive: true });
copyFileSync(join(ANDROID, 'app/build/outputs/apk/release/app-release.apk'), apk);
console.log(`APK rilis: ${apk}`);
