import sharp from "sharp";
import { stat } from "node:fs/promises";

// Use the native scene captures, not a second lossy export of the WebP fallback.
for (const [suffix, width] of [
  ["", 1600],
  ["-compact", 720],
]) {
  const input = `test-results/spatial-exhibition/identity${suffix}-render.png`;
  const output = `public/studio/spatial-identity${suffix}.avif`;
  await sharp(input)
    .resize({ width })
    .avif({ quality: 60, effort: 6, chromaSubsampling: "4:4:4" })
    .toFile(output);
  console.log(`${output}: ${(await stat(output)).size} bytes`);
}
