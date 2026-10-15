# Portfolio Local Review

Updated October 15, 2026, America/Denver. Preview: http://127.0.0.1:3100/.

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

The renderer caps DPR at 1.5 and rendering at 40fps. This is a cap, not a measured
frame-rate guarantee. It stops offscreen, in hidden tabs and behind open dialogs.
Distant scenes release GPU contexts explicitly; shared geometry is batched and
repeated identity fins are instanced. A persistent header control pauses motion.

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
  checks passed before each commit. The app implementation commit is `42a9e8f`.

## Latest Mobile Lab Result

Lighthouse 13.5.0 against the production localhost server, October 15 at 22:28 UTC,
default simulated mobile throttling. These are lab measurements, not field data.

| Metric              |  Result |
| ------------------- | ------: |
| Performance         |      84 |
| Accessibility       |     100 |
| Best practices      |     100 |
| SEO                 |     100 |
| LCP                 |  3.659s |
| FCP                 |  1.587s |
| Total blocking time | 260.5ms |
| CLS                 |       0 |
| Host CPU benchmark  |     856 |

The >=90 performance and <=2.5s LCP targets are not met. The previous iteration's
94 score is not a measurement of this version. Do not attribute differences to
the visual changes alone: host benchmark and run conditions differ. Report:
`test-results/lighthouse-spatial-final-oct15.json`, with trace/network evidence.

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

## Active Goal And Follow-Up

The graphics-led portfolio goal is active. The thread heartbeat
`resume-graphics-led-portfolio` checks every three hours and inspects account
usage before resuming unfinished approved work. It does not bypass usage limits,
invent daily Git activity, push or deploy. Notifications are limited to meaningful
completion, material failure or a decision requiring the owner.

Next work: diagnose the latest software-renderer timeout and initial mobile
rendering cost from retained traces. Keep the functioning 3D experience and
accessible fallbacks; do not disable checks or claim the performance gate is met.
The owner's visual assessment remains separate from automated test scores.

Native verification command (Windows only):

```powershell
$env:PLAYWRIGHT_BASE_URL='http://127.0.0.1:3100'
npx.cmd playwright test --config=playwright.native.config.ts
```

The default `playwright.config.ts` remains the software-renderer baseline. Native
success does not establish that the latest software-renderer failure is fixed.
