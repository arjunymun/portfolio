# Portfolio Motion Studio

Local Remotion authoring workspace, scaffolded with `create-video@4.0.534`.
It previews the same Sideout composition used by the portfolio's optional player.
The sequence is nine seconds at 30fps, with authentic Customer, Wallet, and
Operator screenshots. It is silent and contains no invented product interactions.

## Run

From `C:\Users\Arjun\portfolio`:

```powershell
npm.cmd run motion:studio
npm.cmd run motion:check
```

The preview is at http://localhost:3102/SideoutProductFilm. Studio supplies its
own playback, timeline, and editable default props. No video has been exported.

## Shared Source

- Composition: `../components/motion/SideoutFilmComposition.tsx`.
- Website player: `../components/studio/ProductFilmPlayer.tsx`.
- Screenshots: `../public/studio/`; originals stay in `../public/projects/`.
- Registration and editable shot data: `src/Root.tsx`.

`remotion.config.ts` points to the portfolio's public directory and aliases React
and Remotion to the shared runtime. Config paths use `process.cwd()` because
Remotion evaluates its config from the workspace root, not the source file's
`__dirname`. Run commands from this directory or use the root npm scripts.

This workspace has its own TypeScript and ESLint checks. Next.js excludes Studio
infrastructure, but checks the shared composition and website player. Keep all
Remotion packages pinned to the same version when updating.

## License

Remotion has licensing conditions for some commercial use. See the
[official license](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md).
The project imagery is the portfolio's existing material, not Superpower's media.
