# Portfolio: Open Systems

## Direction

The user rejected the small ribbon and mostly static editorial page on October
14, 2026. The approved software-exhibition idea now becomes a graphics-led
experience: full-scale original physical assemblies, with a different motion
story for every chapter. This is a deliberate increase in desktop graphics
ambition, not a claim that heavier downloads automatically mean better design.

## Visual Story

- Identity: an oversized, machined AY monogram separates into 24 metal layers,
  with coral internal structure and authentic product screens in its orbit.
- Sideout: a cutaway pickleball court, net, perforated ball, paddle and product
  screen form a moving spatial composition. It is illustration, not a game.
- DraftLens: fanning documents resolve into the actual report and citation detail.
- Engineering: exploded ceramic, metal and glass circuit layers expose the stack.
- Proof: the assembly moves within a protective metal inspection frame.
- Writing: a bound set of paper studies supports the real article links below.
- Contact: a large extruded chrome arrow separates from its coral counterpart.

All geometry is original. Screenshot textures remain authentic. The generic
paper markings and physical objects are illustrative, not product capabilities,
customer claims, hardware claims, or evidence of implementation internals.

## System

- Neutral graphite dark mode, porcelain light mode, charcoal hero/proof stages,
  silver-grey Sideout and writing grounds, cool paper DraftLens, and coral contact.
  The owner rejected green page backgrounds on October 18, 2026 (UTC). Emerald
  stays in the actual Sideout court and focused product accents, not page washes.
  Silver/ceramic materials and coral internal parts remain. No decorative particles,
  space backdrop, stock laptop, sound, cursor replacement or loading gate.
- Bricolage Grotesque display and DM Sans text; fixed responsive rem sizes, no
  tracking. Display type follows the reader's text-size setting. Enlarged text
  reflows, and the hero grows rather than clipping its actions or covering art.
- Full-bleed, unframed stages with text in separate layout regions. Product
  screenshot tabs, dialogs and case-study links remain usable HTML.
- Original Three.js geometry and physical materials, studio environment,
  dynamic shadows and colour-managed output. Screenshot materials bypass tone
  mapping to preserve interface fidelity. Light is reflected, not a glow overlay.
- The studio environment is prefiltered once, exported losslessly and decoded
  once per page. Every renderer owns its GPU texture and disposes it independently.
  The original 256px lighting resolution and half-float values are preserved.
- Procedural brushed-metal roughness/bump maps and anisotropic highlights carry
  material detail. Thin monogram layers share geometry. Half-resolution glass
  transmission reduces framebuffer work without removing real transmission.
- Animated fins use instancing. Static net bars and fasteners are combined by
  material, retaining their geometry while reducing draw calls. Subpixel pins
  use hard machined edges rather than unnecessarily subdivided bevels.
- Two-second assembly, ongoing object-specific choreography, pointer perspective
  and native-scroll camera/object response. No scroll hijacking.
- Desktop rendering capped at 40fps and DPR 1.5. Chapter renderers mount only near
  the viewport and dispose when distant. Hidden, offscreen and modal-occluded
  rendering stops. Distant contexts are explicitly released.
- Sustained slow frames reduce drawing-buffer resolution, down to DPR 0.6, with
  gradual recovery after stable rendering. Geometry, shadows, lighting resolution,
  textures, camera framing and HTML text do not change. Initial shader warm-up
  and isolated long frames are ignored; hidden/offscreen gaps reset calibration.
- A global pause control, immediate exported stills, phone/reduced-motion/no-JS
  paths and WebGL/asset failure recovery are part of the experience.
- Static posters are rendered from the actual authored scenes. Originals and the
  previous design are preserved in the local review snapshots.
- Hero AVIF exports reduce transfer size while keeping the WebP compatibility
  sources. Format-aware, viewport-specific preloads select just one hero image.

## References and Scope

[Lusion](https://lusion.co/) supplies the benchmark of immersive 3D storytelling;
[Dennis Snellenberg](https://dennissnellenberg.com/) supplies identity and confident
wayfinding. The user's chosen direction remains a product exhibition, not a copy
of either site's assets, models or compositions. Three.js APIs and addons were
checked against the installed package and official documentation.

The earlier research shortlist remains Frontend Design, Impeccable and Silk's
motion catalog. Existing Motion/Three/Next.js remain the stack. No new installer,
backend or framework migration is introduced. Local commits were subsequently
authorized on October 15; pushes and deployment remain unauthorized.

The earlier mobile Lighthouse 94 / LCP 3.11s result describes the preceding
version, not this heavier implementation. Current measurements and remaining
gates are recorded in `docs/portfolio-local-review.md`. A 9/10
visual score is the user's judgment, never an assertion from passing tests.
