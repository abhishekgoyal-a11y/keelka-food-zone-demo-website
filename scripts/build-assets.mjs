// Regenerates everything in vendor/ and assets/photos/ from npm packages and
// the photos in assets/originals/. Needs `npm install` and `cwebp` on the PATH.
import { execFile } from "node:child_process";
import { copyFile, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { promisify } from "node:util";
import { build } from "esbuild";

const run = promisify(execFile);
const root = new URL("..", import.meta.url);
process.chdir(root.pathname.replaceAll("%20", " "));

const ICONS = [
  "arrow-up-right", "chevron-left", "chevron-right", "clock", "map-pin", "navigation",
  "indian-rupee", "moon", "pause", "phone", "play", "plus", "search", "star", "train-front", "utensils", "x",
];
const WIDTHS = [640, 1080, 1600];

await mkdir("vendor", { recursive: true });
await mkdir("assets/photos", { recursive: true });

await build({
  stdin: { contents: 'export { animate, scroll, inView, stagger } from "motion";', resolveDir: "." },
  bundle: true, minify: true, format: "esm", outfile: "vendor/motion.js",
});

await copyFile(
  "node_modules/@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2",
  "vendor/hanken-grotesk.woff2"
);
for (const script of ["latin", "devanagari"]) {
  await copyFile(
    `node_modules/@fontsource-variable/baloo-2/files/baloo-2-${script}-wght-normal.woff2`,
    `vendor/baloo-2-${script}.woff2`
  );
}

const symbols = await Promise.all(
  ICONS.map(async (name) => {
    const svg = await readFile(`node_modules/lucide-static/icons/${name}.svg`, "utf8");
    const body = svg.slice(svg.indexOf(">", svg.indexOf("<svg")) + 1, svg.lastIndexOf("</svg>"));
    return `<symbol id="${name}" viewBox="0 0 24 24">${body.replace(/\s+/g, " ").trim()}</symbol>`;
  })
);
await writeFile("vendor/icons.svg", `<svg xmlns="http://www.w3.org/2000/svg">${symbols.join("\n")}</svg>\n`);

const photos = (await readdir("assets/originals")).filter((f) => f.endsWith(".jpg"));
const jobs = photos.flatMap((file) => WIDTHS.map((width) => ({ file, width })));
async function worker() {
  for (let job; (job = jobs.pop()); ) {
    await run("cwebp", [
      "-quiet", "-q", "78", "-resize_mode", "down_only", "-resize", String(job.width), "0",
      `assets/originals/${job.file}`, "-o", `assets/photos/${job.file.replace(".jpg", "")}-${job.width}.webp`,
    ]);
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
