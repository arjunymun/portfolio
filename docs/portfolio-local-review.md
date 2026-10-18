# Portfolio Local Review

Updated October 18, 2026, UTC. Preview: http://127.0.0.1:3100/.

## Current Delivery

Open Systems is an original, graphics-led software exhibition. Seven real-time
Three.js chapters cover the identity, Sideout, DraftLens, architecture, engineering
proof, writing and contact. Models are original geometry; project displays use
authentic screenshots. Lusion and Dennis Snellenberg inform the motion and
material direction, not copied models, layouts or brand assets.

The hero, project galleries, case studies, writing, resume, theme controls and
contact links remain accessible without requiring the 3D runtime. Phones below
768px, reduced-motion visitors and renderer/module failures receive static art.
All seven chapters have wide and compact posters exported from the real scene.

Previous October 15 checkpoint: 67 tests passed on native and software rendering;
lint, standalone TypeScript, Motion Studio checks and the 11-page production build
passed. That mobile Lighthouse baseline was 93 with 3.179s LCP and zero CLS.
It is not a new measurement of the palette update below. The 2.5s LCP target
remains open; the goal is not being marked complete from test counts alone.

The renderer caps DPR at 1.5 and rendering at 40fps. This is a cap, not a measured
frame-rate guarantee. It stops offscreen, in hidden tabs and behind open dialogs.
Distant scenes release GPU contexts explicitly; shared geometry is batched and
repeated identity fins are instanced. A persistent header control pauses motion.

## Neutral Palette

The owner's October 18 feedback rejected the green page backgrounds. Dark mode
now uses graphite, light mode uses porcelain, and Sideout's surrounding section
uses charcoal rather than forest green. Its gallery and 3D scene sit on silver-grey.
Proof and writing grounds are neutral too. Coral contact and cool-paper DraftLens
remain distinct; real project interfaces and the emerald court are not recoloured.

Six wide/compact posters were exported from the updated native-rendered scenes.
Original captures remain intact under `test-results/spatial-exhibition/`; new
captures are under `test-results/neutral-palette-oct18/`. Selective exports avoid
changing unaffected chapters. The export helper now avoids enlarging native
frames and uses Lanczos2 reduction: the previous resize path shifted boundary
pixels, while native canvas pixels were correct. Live/poster corner colours are
checked within five channel levels to allow WebP compression, not a green tint.

The new checks cover both themes at 375 and 1440px, exact neutral surface colours,
five text/surface contrast pairs at >=4.5:1, all six static poster grounds and the
three changed live scene backgrounds. Existing strict colour expectations now
name the new palette; no original deadline, interaction or lifecycle assertion
is removed. Geometry, animation, framing and product content are unchanged.

October 18 verification: all 73 native-GPU tests passed in 2.5 minutes. A focused
23-test software-renderer run passed in 52.3 seconds, covering palette pixels,
shared loading/theme behaviour and 200% text reflow. This is not a fresh full-suite
software run. Root ESLint, standalone TypeScript, scoped Prettier and the 11-page
production build also passed. Desktop dark and phone light captures were visually
reviewed, and the owner's browser was refreshed to the neutral production build.
No new mobile performance result is claimed for this colour-only update.

Evidence: `test-results/palette-red-oct18/`,
`test-results/palette-final-green-oct18/` and
`test-results/browser-neutral-native-final-oct18/`, plus
`test-results/palette-software-oct18/`. The first complete native attempt retained
one old green RGB expectation in the storage-unavailable theme test (72 passed,
one failed); that exact colour expectation was updated before the clean full run.

## Verification

- October 15 root ESLint and production build passed; the build generated all
  11 pages and completed TypeScript checking.
- October 15 Motion Studio ESLint/TypeScript check passed.
- A fresh standalone TypeScript check, scoped Prettier check and root ESLint
  check passed after adding the separate native-GPU verification profile.
- October 14 complete Playwright run: 47 passed in 9.3 minutes using the default
  headless software renderer. Evidence: `test-results/browser-spatial-batched-oct14/`.
- The October 15 default software-renderer rerun exceeded both the 45-second
  context-disposal deadline and the 180-second six-scene pixel-test deadline.
  It was stopped after those two failures, not counted as a passing full run.
  Original traces remain under `test-results/browser-spatial-commits-oct15/`.
- A separate native-GPU profile imports the unchanged default configuration and
  changes only Chromium's ANGLE backend to D3D11. It retains all assertions,
  timeouts and single-worker execution. Its complete October 15 run passed all
  47 tests in 2.7 minutes. Evidence: `test-results/browser-native-commits-oct15/`.
- Native snapshot exports used ANGLE / AMD Radeon Graphics / Direct3D11. Every
  scene passed the nonblank-pixel check. Hero captures at 375, 935, 1440 and
  1920px reported zero horizontal overflow. The final hero and all six supporting
  scenes were visually inspected. Evidence: `test-results/spatial-exhibition/`.
- The suite covers both themes, 200% root text size, keyboard navigation, galleries,
  film playback and failures, context loss, resource release, global pause,
  static/no-JavaScript paths and lazy-module recovery. Live canvas-pixel checks
  are separate from stable, paused full-page layout captures.
- Staging the historical milestones preserved all 109 checked working-file
  fingerprints; the review document was intentionally updated. Git whitespace
  checks passed before each commit. The exhibition integration commit is `42a9e8f`.

### Performance Follow-Up

- The studio lighting was being convolved on the GPU for every new chapter.
  The same 256px PMREM atlas is now baked once with Three.js's EXR exporter and
  retained as a 425,288-byte lossless runtime asset. All 3,145,728 half-float
  channels compare equal after export/decode. Geometry, lighting resolution,
  materials and animation remain unchanged. The companion Three.js MIT license
  is retained with the generated asset.
- Immutable decoded pixels are cached once per page. Each renderer clones its
  own texture, disposes it on unmount and explicitly releases its context.
  The initial phone path requests neither the lighting asset nor the 3D runtime.
- Rendering waits for lighting and project textures before its first frame,
  avoiding a dark first frame and redundant shader compilation. Asset failures
  retain the real static posters and working screenshot controls.
- The critical hero poster uses synchronous decoding and a viewport-specific
  React resource preload. The phone regression proves that it does not download
  the wide poster in addition to the compact one.
- Both new mechanisms were reproduced in failing regression tests before their
  implementation. All three new checks pass. The previously timed-out default
  software-renderer disposal and six-scene pixel tests now both pass in 2.7 minutes
  with unchanged deadlines. The complete 50-test native run passed in 2.2 minutes.
  The corresponding software run passed 49 tests but timed out in the hero
  pointer/context-loss test after slow canvas readbacks; its trace is retained.
- An adaptive drawing-buffer budget addresses sustained frame pressure without
  changing geometry, materials, shadow-map resolution, textures or HTML sizing.
  It ignores two warm-up samples and isolated long frames, lowers pixel ratio
  no further than 0.6 and recovers gradually after 120 stable samples. Visibility
  gaps reset calibration, not scene content. Native fast rendering retains its
  display cap; this is not a blanket software-driver detection or static fallback.
- Four controller tests pass. A controlled slow-frame integration test failed
  before the renderer used the budget and passed after integration. It checks
  drawing-buffer dimensions, unchanged CSS dimensions and continuing live frames.
  The unchanged software hero pointer/context-loss test now passes in 26.8 seconds
  against its original 45-second deadline. The complete 55-test software run now
  passes in 6.5 minutes, including the original hero test in 30.1 seconds. The
  complete 55-test native run passes in 2.2 minutes. These totals include four
  pure controller checks and 51 browser cases. No original timeout or assertion
  was relaxed. A subsequent fractional-DPR rounding guard adds a fifth controller
  test; all nine controller/delivery checks pass on the latest production build.
  The later current-suite evidence below includes that narrow guard.
- Evidence: `test-results/performance-lighting-red-oct15/`,
  `test-results/performance-lighting-green-oct15/`,
  `test-results/performance-preload-red-oct15/`,
  `test-results/performance-preload-green-oct15/`, and
  `test-results/performance-software-lighting-oct15/`.
- Additional evidence: `test-results/browser-native-lighting-oct15/`,
  `test-results/browser-software-lighting-oct15/`,
  `test-results/render-budget-integration-red-oct15/`,
  `test-results/render-budget-integration-green-oct15/`, and
  `test-results/render-budget-software-green-oct15/`.
- Full-run evidence: `test-results/browser-adaptive-software-oct15/` and
  `test-results/browser-adaptive-native-oct15/`. Post-guard focused evidence:
  `test-results/performance-delivery-oct15/`.
- Native post-bake desktop/phone hero and Sideout captures were inspected without
  changing art direction. They report no overflow. The bake is deterministic
  and its license copy matches the installed Three.js license exactly. The native
  frame audit retains a 1440px drawing buffer at a 1440px CSS width and DPR 1,
  with 38 draw calls and 19,504 triangles; the adaptive budget does not impose a
  universal resolution reduction. Evidence:
  `test-results/adaptive-native-frame-audit-oct15.json`.

Regenerate the lighting with `node scripts/bake-studio-lighting.mjs`. The helper
uses installed Three.js exporters, verifies exact half-float equality, writes
the runtime asset/license and closes its temporary localhost server and GPU.

### Mobile Delivery And Enlarged Text

- The original native PNG captures now also produce AVIF hero assets: compact
  16,478 bytes versus 25,816 WebP bytes (36% smaller), wide 25,481 versus 51,886
  bytes (51% smaller). Side-by-side bitmap inspection retained the authored
  composition, material edges and real screenshots. Neither WebP nor source PNGs
  were overwritten. Regenerate with `node scripts/prepare-hero-posters.mjs`
  after exporting the native captures with `scripts/capture-exhibition.mjs`.
- AVIF picture sources and type/media-specific preloads avoid double downloads.
  A fresh regression failed before the format was selected and passed afterward.
  A separate compatibility check forces the unsupported-format picture choice
  at phone and desktop sizes and proves the WebP fallback still decodes.
- Twenty fixed-pixel display sizes are now equivalent rem sizes: normal viewing
  is unchanged, but the name, project titles and editorial headings honor text
  enlargement. Long text reflows within its track. The hero's viewport-sized
  minimum remains, but its intrinsic height can grow for enlarged content.
- Five new red cases reproduced headings remaining at their original sizes.
  The new ten-case matrix checks both themes at 375, 768, 935, 1440 and 1920px:
  display type, role and action labels actually double; text stays in bounds;
  header controls, artwork and actions do not overlap; project tabs still work.
  This is a text-size test, not a claim to have simulated browser pinch zoom.
- Fresh root ESLint, standalone TypeScript, Motion Studio ESLint/TypeScript,
  scoped Prettier and the production build pass. All 11 pages are generated.
  The complete current native suite passes 67 tests in 2.4 minutes, including
  all earlier cases, five controller tests and the stronger text-size matrix.
  The complete current software-renderer suite independently passes all 67 tests
  in 6.4 minutes. Its hero pointer/context-loss case takes 26.6 seconds against
  the original 45-second deadline; the chapter journey takes 1.4 minutes against
  the original 180-second deadline. No deadline or original assertion changed.
- New evidence: `test-results/hero-avif-red-oct15/`,
  `test-results/text-resize-red-oct15/`, `test-results/mobile-text-green-oct15/`
  `test-results/browser-text-modern-native-oct15/` and
  `test-results/browser-text-modern-software-oct15/`.
- Two bounded delivery experiments were rejected and removed. Embedding the
  complete phone AVIF in HTML increased the compressed document from 14,407 to
  49,562 bytes and regressed LCP to 3.392s. Next's experimental global CSS
  inlining produced a 56,927-byte document and 3.367s LCP. Neither experiment
  remains in the runtime or configuration; original reports are retained as
  `lighthouse-spatial-inline-oct15.json` and
  `lighthouse-spatial-inline-css-oct15.json` under `test-results/`.

## Mobile Lab Baseline

Lighthouse 13.5.0 against the production localhost server, October 15,
default simulated mobile throttling. These are lab measurements, not field data.

| Metric              | Result |
| ------------------- | -----: |
| Performance         |     93 |
| Accessibility       |    100 |
| Best practices      |    100 |
| SEO                 |    100 |
| LCP                 | 3.179s |
| FCP                 | 1.060s |
| Total blocking time |   49ms |
| CLS                 |      0 |
| Host CPU benchmark  |   2801 |

This run meets the >=90 performance target but not the <=2.5s LCP target. The
earlier 84 / 3.659s result had a host CPU benchmark of 856; the intermediate
synchronous-decoding run scored 93 / 3.253s with a benchmark of 2589. Do not
attribute the entire score change to code when host conditions differ. The
earlier WebP media-specific preload experiment moved simulated resource-load
delay from 544 to 455ms. The pre-AVIF delivery run scored 93 / 3.258s with a
benchmark of 2783, close to this final run's 2801. Original reports and traces
are retained:

- `test-results/lighthouse-spatial-final-oct15.json`: before this follow-up.
- `test-results/lighthouse-spatial-decoding-oct15.json`: baked lighting and decoding.
- `test-results/lighthouse-spatial-preload-oct15.json`: initial preload experiment.
- `test-results/lighthouse-spatial-delivery-oct15.json`: pre-AVIF delivery build.
- `test-results/lighthouse-spatial-avif-oct15.json`: initial AVIF experiment.
- `test-results/lighthouse-spatial-text-modern-final-oct15.json`: final retained
  production build, measured alone after both complete browser runs.

## Deferred Commit Timeline

The owner originally required no commits, then authorized local commits on
October 15 and specifically requested dates reflecting when work was performed.
Historical author dates below come from timestamped work-session entries and
preserved source snapshots. Committer dates remain the actual October 15 commit
times. Existing history is not rewritten. Empty days are not padded with commits.

| Work Day (MDT) | Milestones                                                       | Author-Date Evidence (UTC)  |
| -------------- | ---------------------------------------------------------------- | --------------------------- |
| October 7      | Authentic media preparation; screenshots and studio posters      | October 8, 01:18 and 05:46  |
| October 8      | Runtime/tooling configuration; galleries and Sideout film        | October 8, 10:24 and 10:55  |
| October 12     | Studio shell/loading/theme fixes; regression coverage            | October 12, 07:09 and 17:39 |
| October 14     | Kinetic portfolio iteration; original exhibition renderer        | October 14, 09:24 and 11:21 |
| October 15     | Exhibition integration/native posters; final verification record | Actual commit times         |

The older studio and kinetic stages are reconstructed in Git's index from
`test-results/pre-rebuild-oct14/` and `test-results/pre-spatial-oct14/`; the current
working files are not rolled back. Source and assets are grouped into meaningful
milestones, not claimed as exact original commit boundaries. The native poster
refresh is authored October 15 rather than falsely dated to the October 14 models.
The verified final tree is the delivery target; each historical intermediate
commit has not been independently rebuilt or retested today.

No environment files, local logs, dependency folders, build output or browser
traces belong in the commits. Source-controlled WebP previews are intentional
runtime assets, not build artifacts. Nothing is pushed or deployed.

Follow-up commits use actual October 15 author and committer timestamps:
`bd9d25f` caches studio lighting and adapts frame pressure; `8a33fad` delivers
smaller hero artwork with format-aware fallbacks. Enlarged-text fixes and this
verification record are a separate current-dated milestone, not backdated work.

## Active Goal And Follow-Up

The graphics-led portfolio goal remains unfinished. The thread heartbeat
`resume-graphics-led-portfolio` checks every three hours and inspects account
usage before resuming unfinished approved work. It does not bypass usage limits,
invent daily Git activity, push or deploy. Notifications are limited to meaningful
completion, material failure or a decision requiring the owner.

The owner chose visual review first and then requested the neutral palette above.
Review the updated localhost appearance before another performance-tuning pass.
The remaining LCP target gap is neither resolved nor silently waived by this
visual change. The older 44-second walkthrough shows the pre-palette version.
The former root-font coverage limitation is fixed: the mobile name now enlarges
from 52 to 104px, the desktop name from 104 to 208px, and all display headings
are checked for enlargement and reflow. The earlier audit remains at
`test-results/text-zoom-audit-oct15.json` for provenance, not as the current result.
Keep the functioning 3D experience and accessible fallbacks; do not disable checks
or claim the LCP target is met while its measured result remains above 2.5s.
The owner's visual assessment remains separate from automated test scores.

Native verification command (Windows only):

```powershell
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:3100'
npx.cmd playwright test --config=playwright.native.config.ts
```

The default `playwright.config.ts` remains the software-renderer baseline. Native
success alone does not establish that a software-renderer failure is fixed.
