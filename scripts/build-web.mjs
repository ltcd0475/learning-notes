import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");

const ITEMS = [
  "index.html",
  "boot.js",
  "v2-engines.js",
  "styles.css",
  "app.js",
  "manifest.webmanifest",
  "assets",
  "vendor",
];

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

for (const item of ITEMS) {
  const src = path.join(root, item);
  const dst = path.join(dist, item);
  if (fs.existsSync(src)) {
    fs.cpSync(src, dst, { recursive: true });
  }
}

console.log(`Prepared Tauri frontend bundle in ${dist}`);
