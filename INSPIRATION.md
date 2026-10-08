# Portfolio inspiration & direction

Curated ideas from standout developer and designer portfolios, used to guide this site’s design and motion.

## Current direction: software exhibition (October 2026)

- **Dennis Snellenberg:** clear identity, generous typography, deliberate composition. The name is immediately readable; no marquee or copied layout.
- **Lusion:** material definition and authored motion. Original brushed-aluminium geometry, studio softbox reflections, layered display assembly, and real project textures; no borrowed assets, loading ceremony, sound, or custom cursor.
- **Palette:** charcoal `#17191d`, paper `#f7f8fa`, silver `#a9afb4`, emerald `#236c48`, and amber `#a86d22`. Colour belongs to the projects; supporting sections stay neutral.
- **Type:** retain Syne, DM Sans, and Geist Mono. Fixed responsive sizes, zero letter spacing, and text-safe areas independent of the scene.
- **Motion:** one approximately 1.8-second introduction, then demand-driven rendering with a maximum three-degree response. Project screenshots use spring-smoothed framing, a 680ms masked arrival, a shorter outgoing shot, and a staggered detail close-up. Text and navigation stay stationary.
- **Reviewability:** full-size screenshot dialogs with keyboard navigation and focus restoration. A motion toggle switches to the rendered poster and instant screenshot changes. Phones, reduced-motion users, and WebGL/texture failures receive the same static composition.
- **Delivery:** local only. Preserve routes, resume, themes, contact, project limitations, and original screenshots. Preview assets are separate exports in `public/studio`.

### Fluid motion pass: October 8

[Superpower](https://superpower.com/) adds a useful motion reference: coordinated
product chapters and close-ups paired with cinematic media. Borrow the pacing and
continuity, not its photography, branding, layouts, health content, or footage.

The portfolio keeps its original studio identity. Impeccable's animation guidance
is applied to one authored focal sequence and quieter supporting transitions.
A nine-second Sideout product film moves through authentic Customer, Wallet, and
Operator screens. It is user-initiated, silent, non-looping, lazy-loaded, and
pauses when hidden. Closing it releases the player and restores keyboard focus.
Phone, reduced-motion, paused-motion, and WebGL-fallback paths retain the instant
static gallery without loading the film. A reduced-motion change while the film
is open pauses playback and retains manual still-frame seeking.

The Next.js player and `motion-studio` share the same Remotion composition and
`public/studio` assets. Studio is a separate local authoring tool, not a framework
migration or new backend. No MP4, borrowed media, or export service is required.

### Verification workflow

`npm run lint`, `npm run typecheck`, `npm run build`, and `npm run test:e2e` cover code health, screenshot states, dialogs, focus, motion, offscreen rendering, and fallbacks. `npm run capture:studio` captures the current scene posters and visual evidence at 375, 768, 1440, and 1920px. Performance is measured against a production localhost server, not inferred from compilation or development mode.

`npm run motion:check` checks Studio separately; `npm run motion:studio` opens the
authoring server on port 3102. Browser tests also verify film pixels, playback,
seeking, hidden/reduced-motion behavior, lazy chunk failure, and focus restoration.

The references below document earlier explorations, not the current active treatment.

## References to browse

- **[Killer Portfolio](https://killerportfolio.com/)** – Curated list of strong portfolios (personal, design, development). Filter by “Development” for dev-focused examples.
- **[Typewolf – Portfolio sites](https://www.typewolf.com/portfolio-sites)** – Top 40 focused on typography and layout.
- **Notable examples from research:**
  - **Bruno Simon** – 3D WebGL “drive through” experience (high effort, high impact).
  - **Jackie Zhang** – Interactive scrapbook feel.
  - **Yuki Asakura** – Scroll-as-subway-window narrative.
  - **Fine Thought** – Code-editor style layout.
  - **Ashley Willis / Braydon Coyer** – Clean, conversational, strong case studies.

## What we applied here

1. **Framer Motion** – Scroll-triggered section reveals, staggered hero and lists, hover/tap micro-interactions. Keeps motion subtle and respectful of `prefers-reduced-motion`.
2. **Strong typography** – Outfit for headings, clear hierarchy, gradient accent on the hero name for a bit of “premium” feel without clutter.
3. **Clear structure** – Numbered sections (01–06), obvious CTAs (View work, Get in touch), and a single flow: Hero → About → Skills → Projects → Experience → Contact (+ Blog).
4. **Polish** – Staggered entrances, card lift on hover, and consistent teal accent so the site feels cohesive and intentional.

## If you want to go further

- **Framer (framer.com)** – Design and prototype high-fidelity layouts and interactions, then implement in Next.js (or export where it fits). Good for trying bold layouts before coding.
- **More personality** – Replace placeholder copy in About and `lib/site.ts` with your real story and tone.
- **Case studies** – Add a project detail page per project: problem, approach, tech, outcome, and visuals (like the “best” portfolios).
- **One bold idea** – Consider one signature touch: e.g. a small 3D object, a custom cursor, a horizontal scroll strip, or a code-block style section, without overwhelming the rest of the site.

Your stack (Next.js, Tailwind, Framer Motion) is the same kind used by many top portfolios; the main differentiator is content clarity and one or two memorable design or interaction ideas.
