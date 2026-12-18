import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const projectRoot = resolve(fileURLToPath(new URL("..", import.meta.url)));
const workerPath = resolve(projectRoot, "dist/server/index.js");
const manifestPath = resolve(projectRoot, "dist/.openai/hosting.json");
const publicIndexPath = resolve(projectRoot, "public/index.html");

const [source, manifest, publicIndex] = await Promise.all([
  readFile(workerPath, "utf8"),
  readFile(manifestPath, "utf8"),
  readFile(publicIndexPath, "utf8"),
]);
JSON.parse(manifest);

// A data URL forces ESM parsing even though the generated output has no package.json.
const moduleUrl = `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`;
const workerModule = await import(moduleUrl);
assert.equal(
  typeof workerModule.default?.fetch,
  "function",
  `${pathToFileURL(workerPath)} must export default.fetch`,
);

const revision = publicIndex.match(/\/release-([a-f0-9]{12})\/style\.css/)?.[1];
assert.ok(revision, "Static output must reference a revisioned stylesheet");
assert.doesNotMatch(publicIndex, /__FC_ASSET_REVISION__/);
await Promise.all([
  readFile(resolve(projectRoot, `public/release-${revision}/style.css`)),
  readFile(resolve(projectRoot, `public/release-${revision}/crops.js`)),
  readFile(resolve(projectRoot, "public/assets/hero.webp")),
]);

console.log("Worker artifact and Vercel static output are valid");
