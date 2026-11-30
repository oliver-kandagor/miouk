# Android launcher icon

The home-screen icon is built by `apps/mobile/scripts/android-icon.mjs` from the
official badge (`apps/mobile/assets/logo/memotic-badge.png`) and the light/dark
colour scheme of the icon exports in `App_Icon/Icon Exports/`:

| Resource | Purpose |
| --- | --- |
| `mipmap-anydpi-v26/ic_launcher.xml`, `ic_launcher_round.xml` | Adaptive icon (Android 8+) with background, foreground and monochrome layers |
| `drawable/ic_launcher_background_gradient.xml` | Light background: `#FFBB6B` → `#F19B39` (Icon-iOS-Default) |
| `drawable-night/ic_launcher_background_gradient.xml` | Dark background: `#323234` → `#17171A` (Icon-iOS-Dark) |
| `drawable-*/ic_launcher_foreground.png` | Chocolate badge, 56 dp wide on the 108 dp canvas |
| `drawable-night-*/ic_launcher_foreground.png` | Same badge, lifted with a gamma curve for dark home screens |
| `drawable-*/ic_launcher_monochrome.png` | Flat white silhouette Android 13+ tints from the wallpaper |
| `mipmap-*/`, `mipmap-night-*/` | Flattened PNG fallback for launchers that ignore adaptive icons |

Regenerate everything after a logo change:

```sh
cd apps/mobile && pnpm android:icon            # or: node scripts/android-icon.mjs
node scripts/android-icon.mjs path/to/badge.png # different source art
```

## How Android picks a variant

1. **Android 13+ with themed icons enabled.** The launcher reads the
   `<monochrome>` layer only and paints it with a wallpaper-derived colour. The
   background and the normal foreground are not used. Both
   `ic_launcher.xml` and `ic_launcher_round.xml` declare the same monochrome
   layer, so every mask shape gets a themed icon.
2. **Themed icons disabled, or Android 8–12.** The launcher uses the adaptive
   background and foreground; the `<monochrome>` tag is ignored on older
   releases. The badge's widest point is 32.8 dp from the centre, inside
   Android's 66 dp safe circle, so circular, squircle, rounded-square and
   teardrop masks never crop the logo.
3. **Launchers that do not understand adaptive icons.** They fall back to
   `mipmap-*/ic_launcher.png` (light) or `mipmap-night-*/ic_launcher.png` (dark).

## Light and dark variants

Android has no iOS-style "dark app icon" switch in the icon API. The closest
native mechanism is a `-night` resource qualifier; the launcher resolves
`@mipmap/ic_launcher` in its own configuration, so when the system switches to
dark mode and the launcher reloads the icon, it gets the night background and
foreground. No permission or runtime code is involved.

## Launcher limitations

- **Pixel Launcher (Android 13–16):** themed icons work from the monochrome
  layer; themed icons must be enabled in *Wallpaper & style*. Dark mode is
  picked up after the launcher reloads (usually on the next home-screen redraw
  or reboot).
- **Samsung One UI:** supports themed icons on recent releases; the toggle lives
  in *Wallpaper and style → Color palette*. Some One UI versions keep the
  previous icon until the launcher restarts.
- **Xiaomi/HyperOS, OPPO/ColorOS, vivo, OnePlus:** themed icons depend on the
  launcher version and region; many only theme icons after a reboot. The
  monochrome layer is still read correctly.
- **Nova, Lawnchair, Niagara and other third-party launchers:** themed icons
  only if the launcher implements Android 13's themed-icon API and the user
  enables it. The dark `-night` variant is shown only if the launcher reloads
  icons on a configuration change; several cache icons indefinitely and keep
  showing the light artwork in dark mode. This is a launcher limitation, not an
  app one.
- **Launchers that ignore adaptive icons entirely** use the flattened PNG
  fallback and never show a themed icon.
- **Widgets, the Recents card and the splash screen** do not use the launcher
  icon and are unaffected.

## Verification

This change was checked statically (resource compile, `aapt2 dump badging`,
`aapt2 dump resources`, `aapt2 dump xmltree`, and pixel checks on every
generated layer). No emulator system image was installed on the build machine
and no phone was attached, so the on-device matrix below is the manual pass to
run before a release.

Static checks (no device):

```sh
aapt2 dump resources app-debug.apk | grep -E 'ic_launcher(_round|_foreground|_monochrome|_background)'
aapt2 dump badging app-debug.apk | grep -E 'application-icon|application:'
```

On a device or emulator:

1. Android 13/14/15/16: enable themed icons and confirm the icon is recoloured.
2. Disable themed icons and confirm the light badge returns.
3. Switch the system theme light ↔ dark (or reboot the launcher) and confirm the
   background/foreground switch when the launcher reloads.
4. Try the circle, squircle and rounded-square mask previews in the launcher's
   icon settings; the badge must not be cropped.
5. On Android 8–12, confirm the adaptive icon renders normally (the monochrome
   layer is simply ignored).
