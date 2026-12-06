# dsh-ui-beautify (`dsh-UI美化`)

> **Language:** **English** | [简体中文](README.zh-CN.md)

**UI & UX appearance plugin for DeepSeek Harness (DSH)** — bringing customizable glass/liquid-glass surfaces, floating task & Artifact cards, built-in Artifact preview, custom message bubbles, full-bleed backgrounds, interactive particle effects, focus mode, and smooth conversation motion.

- **Latest Release:** `v0.6.8` ([Release Notes](docs/RELEASE-0.6.8.md) · [Download `.tgz`](https://github.com/AumiSatori/dsh-ui-beautify/releases/latest/download/dsh-ui-beautify.tgz))
- **Compatibility:** DSH `>=0.2.1-rc.2 <0.3.0-0` · Node.js `22.13+` · **0** external runtime dependencies (uses host React & services)
- **License:** MIT (code) · CC BY-NC-SA 4.0 (optional Whale-chan mascot assets, see [License & Notices](THIRD_PARTY_NOTICES.md))

![Home background and glass composer](assets/screenshots/home-046.png)

**Documentation:** [0.6.8 Release Notes](docs/RELEASE-0.6.8.md) · [Feature Guide](docs/FEATURES.md) · [Delivery & Compatibility](docs/DELIVERY.md) · [Changelog](CHANGELOG.md) · [Third-Party Notices](THIRD_PARTY_NOTICES.md) · [简体中文文档](README.zh-CN.md)

---

## Features at a Glance

Open plugin preferences via **Settings → dsh-UI美化** (with built-in **Native-like / 接近原生** and **Lightweight Glass / 轻量玻璃** quick modes under **Global Config**).

| Category | Highlights |
| --- | --- |
| **Task Panel & Artifact Preview** | Top-right status pill (`Running` / `View Output` / `Idle`) with hover preview or pinned panel (`280–480px`), current-turn or all-turn browsing, configurable modules (Progress / Output Files / Tools), and an inline right-side overlay Artifact reader supporting text, Markdown, JSON, CSV (up to 500 preview rows + full copy), HTML (sandboxed), images, and OS "Open with" / file clipboard actions. See [Artifact Screenshot](assets/screenshots/artifact.png). |
| **Composer & Materials** | Independent material selection per region (`milk` default, `clear` refractive liquid glass, `css` lightweight glass, `glass` frosted blur), optional mini-button Lens optical edge effect, chat-underlay extension behind the composer, and pull-up `@` / command menu opacity slider. |
| **Sidebar & Workspace Layout** | Independent sidebar material & transition motion, overlay or side-by-side desktop layout, smooth bottom glass fade, collapsed-sidebar attention badges for completed/pending/failed sessions, separate width memory for normal vs. fullscreen/maximized windows, and macOS top-right toolbar sorting & Finder menu integration. |
| **Fullscreen & In-Chat Search** | `F11` fullscreen mode ([details](docs/FULLSCREEN.md)), `Ctrl+F` / `⌘F` in-conversation search with keyword highlighting, hit counter, next/prev navigation, and file-path context menus directly on inline citations. |
| **Full-Bleed Backgrounds & Focus Mode** | Separate day/night configurations for local images, videos (with audio toggle), and interactive HTML backgrounds (up to 4 MB, including built-in *Mirror Sea / Deep Aurora*). **Background-Only Focus Mode** hides chat UI to showcase your background & particles ([details](docs/BACKGROUND-ONLY.md)). |
| **Particles & Custom Splash** | 500–20,000 interactive particles supporting the DeepSeek Logo, Whale-chan, custom images, or SVGs—driven manually or by live context-window usage. Includes customizable splash/opening screens (media or isolated JS / gesture unlock patterns, [details](docs/CUSTOM-OPENING.md)). |
| **Thinking Animations & Chat Motion** | 51 built-in Whale-chan thinking actions plus ZIP/folder animation pack import ([guide](docs/RUNNING-ANIMATION-PACKS.md)), custom thinking phrases (`{time}`), customizable user message bubbles (QQ Blue, Sticky Note, Glass, custom color picker, or per-theme `.bubble` CSS), turn dividers, stream text reveal ([details](docs/STREAM-REVEAL.md)), and editable JSON entry animations (`user` / `assistant` / `process`). |
| **Presets, Backup & Preset Market** | Save/switch named local presets, one-click reset to plugin defaults with undo ([details](docs/SETTINGS-RESET.md)), export/import lightweight JSON or full-media backups ([details](docs/SETTINGS-TRANSFER.md)), and browse or submit curated presets in **Global Config → Preset Market** ([details](docs/PRESET-MARKET.md)). |
| **Accessibility & Performance** | Respects `prefers-reduced-motion` and `forced-colors`, supports keyboard navigation and `>=44px` touch targets, pauses offscreen animations, and detects host capabilities dynamically without breaking unsupported host versions. |

### Screenshots

![Independent settings and task card](assets/screenshots/settings.png)

![Stream text reveal settings and preview](assets/screenshots/stream-reveal.png)

![User message bubble examples](assets/screenshots/message-bubbles.png)

---

## Surface Materials & Overhead

Task panel, composer, and sidebar select their materials independently and remember preferences separately:

| Material | Visual Effect | Relative Overhead |
| --- | --- | --- |
| **Default (`milk`)** | Restores the host's native or baseline surface | Low |
| **Clear Glass (`clear`)** | Transparent surface with edge refraction, specular highlights, and cursor-tracking light | Higher (depends on surface area and dynamic backdrop) |
| **Lightweight Glass (`css`)** | CSS crisp edge highlight and subtle backdrop blur | Low-Moderate |
| **Frosted Glass (`glass`)** | Clean frosted backdrop (`22px` blur, smoke-tinted in dark mode) with soft elevation shadow | Scene-dependent |

> [!TIP]
> To minimize GPU/battery usage, prefer **Default** or **Lightweight Glass**, disable **Particle Background** and **Mini-Button Lens**, and use minimal turn dividers.

---

## Installation & Updates

### Standard Installation (Recommended)

1. Search for **dsh-UI美化** (`AumiSatori`) in the DSH Plugin Marketplace, **or**
2. Paste the latest release package URL into the DSH Plugins page:
   ```text
   https://github.com/AumiSatori/dsh-ui-beautify/releases/latest/download/dsh-ui-beautify.tgz
   ```
3. For a Web profile via CLI:
   ```sh
   dsh plugin --profile web add https://github.com/AumiSatori/dsh-ui-beautify/releases/latest/download/dsh-ui-beautify.tgz
   ```

The release tarball includes the prebuilt client bundle—no build step or companion plugins are required on end-user machines.

### Developer Source-Link Installation

```sh
git clone https://github.com/AumiSatori/dsh-ui-beautify.git
cd dsh-ui-beautify
node scripts/profile.mjs install --profile desktop
node scripts/profile.mjs check --profile desktop
```

- Default DSH home directory is `~/.dsh` (override via `DSH_HOME`).
- Choose either the Marketplace/tarball package or a source link (`link:`), not both.
- After editing `src/`, run `npm run build:lens` to rebuild `client.js`, then reload the DSH window (`Ctrl+R` / `⌘R`).

---

## Local Storage & Privacy

- **Preferences & Tab State:** Stored locally per browser origin in `localStorage` (`dsh-ui-beautify:settings:v1` and `dsh-ui-beautify:settings-tab:v1`).
- **Imported Media:** Backgrounds, splash media, divider graphics, and particle images/SVGs are stored locally in the origin's `IndexedDB`.
- **Zero Telemetry / Uploads:** Nothing is uploaded to external servers and no chat history copies are stored. Profile install backups are written under `$DSH_HOME/data/dsh-ui-beautify/install-backups/`.

---

## Companion Plugins

| Plugin | Scope |
| --- | --- |
| [dsh-settings-groups](https://github.com/AumiSatori/dsh-settings-groups) | Settings navigation grouping, drag-to-reorder, hiding, search, and window resize/position memory. |
| [dsh-cursor-skin](https://github.com/AumiSatori/dsh-client-patches/tree/main/patches/dsh-cursor-skin) | Custom Whale-chan drag/grab, image zoom, and resize cursors. |
| `dsh-claude-slider` | Model and reasoning-effort selector (optional mini-button material adaptation supported by this plugin). |

---

## Development & Verification

Requires **Node.js 22.13+** and a local Chrome/Playwright-compatible browser for UI tests.

```sh
npm install
npm run build:lens
node --check client.js
node --check index.js
npm run check:lens
npm run check:release
npm test
npm run test:release
```

`package.json` also provides targeted Playwright browser regression suites (`npm run test:settings`, `npm run test:materials`, `npm run test:sidebar`, `npm run test:artifact`, `npm run test:conversation-search`, `npm run test:macos-compat`, etc.). See [package.json](package.json) for the full test script list and [docs/FEATURES.md](docs/FEATURES.md) for output directory options (`DSH_ASAR`, `DSH_CLAUDE_OUTPUT_DIR`, `PLAYWRIGHT_CHANNEL`).

---

## Uninstall

```sh
node scripts/profile.mjs uninstall --profile desktop
```

This removes the source link, lockfile entry, and bundle registration while leaving your source directory and other plugins intact.

---

## License

- **Code:** [MIT License](LICENSE)
- **Optional Whale-chan Mascot Assets:** CC BY-NC-SA 4.0 — see [CONTEXT-WHALE-LICENSE.md](assets/CONTEXT-WHALE-LICENSE.md)
- **Third-Party Components:** See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and [vendor/lens/LICENSE](vendor/lens/LICENSE)
