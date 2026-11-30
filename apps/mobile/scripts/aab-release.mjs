#!/usr/bin/env node
// pnpm mobile:aab:release: the bundle Play publishes, signed with the same key
// the APKs on GitHub use.
//
// Play takes an .aab, not an .apk: it builds the per-device APKs itself and
// keeps the signing key, so a version bought from Play updates only from the
// same key. Every version must carry a higher versionCode; that comes from
// apps/mobile/package.json (build.gradle), never from here.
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
    file: process.env.MEMOTIC_KEYSTORE_FILE,
    alias: process.env.MEMOTIC_KEY_ALIAS,
    password: process.env.MEMOTIC_KEYSTORE_PASSWORD,
    keyPassword: process.env.MEMOTIC_KEY_PASSWORD,
  };
  if (fromEnv.file && fromEnv.password) return fromEnv;

  const propertyFile = join(homedir(), '.memotic', 'release.properties');
  if (!existsSync(propertyFile)) return null;
  const values = Object.fromEntries(
    readFileSync(propertyFile, 'utf8')
      .split('\n')
      .map((line) => line.split('='))
      .filter((pair) => pair.length === 2)
      .map(([k, v]) => [k.trim(), v.trim()]),
  );
  if (!values.store || !values.password) return null;
  return { file: values.store, alias: values.alias ?? 'memotic', password: values.password, keyPassword: values.password };
}

const key = signing();
if (!key) {
  console.error('Kunci rilis tidak ada. Set MEMOTIC_KEYSTORE_FILE dan MEMOTIC_KEYSTORE_PASSWORD, atau tulis ~/.memotic/release.properties.');
  process.exit(1);
}

const env = { ...androidEnv(), MEMOTIC_KEYSTORE_FILE: key.file, MEMOTIC_KEYSTORE_PASSWORD: key.password };
if (key.alias) env.MEMOTIC_KEY_ALIAS = key.alias;
if (key.keyPassword) env.MEMOTIC_KEY_PASSWORD = key.keyPassword;

const run = (cmd, args, cwd) => execFileSync(cmd, args, { cwd, env, stdio: 'inherit' });
const aab = join(ROOT, '.output', `memotic-${VERSION}-android.aab`);

run('pnpm', ['exec', 'vite', 'build'], MOBILE);
run('node', ['scripts/check-hosts.mjs', 'dist'], MOBILE);
run('pnpm', ['exec', 'cap', 'sync', 'android'], MOBILE);
run(join(ANDROID, 'gradlew'), ['--no-daemon', 'bundleRelease'], ANDROID);
mkdirSync(dirname(aab), { recursive: true });
copyFileSync(join(ANDROID, 'app/build/outputs/bundle/release/app-release.aab'), aab);
console.log(`AAB Play: ${aab}`);
