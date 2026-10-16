import { chromium } from "@playwright/test";
import { createServer } from "node:http";
import { copyFile, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const threeRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.resolve("three"))),
  "..",
);
const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, "http://127.0.0.1");
    if (url.pathname === "/") {
      response.setHeader("Content-Type", "text/html");
      response.end(
        '<!doctype html><script type="importmap">{"imports":{"three":"/three/build/three.module.js"}}</script>',
      );
      return;
    }
    if (!url.pathname.startsWith("/three/")) {
      response.writeHead(404).end();
      return;
    }
    const file = path.resolve(
      threeRoot,
      decodeURIComponent(url.pathname.slice(7)),
    );
    if (!file.startsWith(`${threeRoot}${path.sep}`) || !file.endsWith(".js")) {
      response.writeHead(403).end();
      return;
    }
    response.setHeader("Content-Type", "text/javascript");
    response.end(await readFile(file));
  } catch (error) {
    console.error("Lighting bake module request failed.", error);
    response.writeHead(500).end();
  }
});
await new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(0, "127.0.0.1", resolve);
});
let browser;
try {
  browser = await chromium.launch({
    args: process.platform === "win32" ? ["--use-angle=d3d11"] : [],
  });
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${server.address().port}`);
  const baked = await page.evaluate(async () => {
    const THREE = await import("/three/build/three.module.js");
    const { RoomEnvironment } =
      await import("/three/examples/jsm/environments/RoomEnvironment.js");
    const { EXRExporter } =
      await import("/three/examples/jsm/exporters/EXRExporter.js");
    const { EXRLoader } =
      await import("/three/examples/jsm/loaders/EXRLoader.js");
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    const environment = new RoomEnvironment();
    const generator = new THREE.PMREMGenerator(renderer);
    const target = generator.fromScene(environment, 0.025);
    try {
      const source = new Uint16Array(target.width * target.height * 4);
      await renderer.readRenderTargetPixelsAsync(
        target,
        0,
        0,
        target.width,
        target.height,
        source,
      );
      const bytes = await new EXRExporter().parse(renderer, target);
      const decoded = new EXRLoader().parse(bytes.buffer);
      let mismatches = 0;
      for (let i = 0; i < source.length; i++)
        if (source[i] !== decoded.data[i]) mismatches++;
      if (mismatches)
        throw new Error(
          `The exported studio light differs in ${mismatches} half-float channels.`,
        );
      const gl = renderer.getContext();
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      return {
        width: target.width,
        height: target.height,
        mismatches,
        renderer: info
          ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL)
          : "unknown",
        bytes: Array.from(bytes),
      };
    } finally {
      environment.dispose();
      generator.dispose();
      target.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    }
  });
  const destination = "public/studio/studio-environment.exr";
  await writeFile(destination, Uint8Array.from(baked.bytes));
  await copyFile(
    path.join(threeRoot, "LICENSE"),
    "public/studio/studio-environment.LICENSE.txt",
  );
  console.log(
    JSON.stringify({ ...baked, bytes: baked.bytes.length, destination }),
  );
} finally {
  await browser?.close();
  await new Promise((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
}
