import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const destination = path.resolve("public/studio");
await mkdir(destination, { recursive: true });

// Frame the actual interface, not the empty space in full-page captures.
const previews = [
  ["sideout-customer-dashboard", "sideout-customer", 1280, 850],
  ["sideout-wallet", "sideout-wallet", 1280, 850],
  ["sideout-admin-dashboard", "sideout-operator", 1280, 950],
  ["draftlens-dashboard", "draftlens-dashboard", 1440, 1000],
  ["draftlens-report", "draftlens-report", 1440, 1000],
];

for (const [source, name, width, height] of previews) {
  await sharp(path.resolve(`public/projects/${source}.png`))
    .extract({ left: 0, top: 0, width, height })
    .resize({ width: 1280, withoutEnlargement: true })
    .webp({ quality: 88 })
    .toFile(path.join(destination, `${name}.webp`));
  for (const previewWidth of [480, 800]) {
    await sharp(path.join(destination, `${name}.webp`))
      .resize({ width: previewWidth })
      .webp({ quality: 88 })
      .toFile(path.join(destination, `${name}-${previewWidth}.webp`));
  }
}
console.log(
  `Prepared ${previews.length} studio previews; originals unchanged.`,
);

const details = [
  ["sideout-customer-dashboard", "sideout-booking-rules", 735, 451, 470, 130],
  ["sideout-wallet", "sideout-wallet-value", 78, 696, 578, 146],
  ["sideout-admin-dashboard", "sideout-approvals", 707, 330, 496, 316],
  ["draftlens-dashboard", "draftlens-upload", 170, 285, 1070, 245],
  ["draftlens-report", "draftlens-confidence", 550, 1720, 320, 230],
];
for (const [source, name, left, top, width, height] of details) {
  await sharp(path.resolve(`public/projects/${source}.png`))
    .extract({ left, top, width, height })
    .resize({ width: 560 })
    .webp({ quality: 90 })
    .toFile(path.join(destination, `${name}.webp`));
}
console.log(
  `Prepared ${details.length} detail enlargements from real screenshots.`,
);
