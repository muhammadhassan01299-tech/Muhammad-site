// Checks that the files in public/ match what the website says about them.
// Run with:  npm run verify      (uses only built-in Node modules, no installs)
import { createHash } from "node:crypto";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const content = readFileSync(join(root, "src/data/content.ts"), "utf8");
const seed = existsSync(join(root, "supabase/seed.sql")) ? readFileSync(join(root, "supabase/seed.sql"), "utf8") : "";
let failures = 0;

function report(ok, message) {
  console.log(`${ok ? "PASS" : "FAIL"}  ${message}`);
  if (!ok) failures += 1;
}

function sha256(path) {
  return createHash("sha256").update(readFileSync(path)).digest("hex").toUpperCase();
}

const appPattern = /file_path:\s*"(\/apks\/[^"]+)"[\s\S]*?file_bytes:\s*(\d+),\s*sha256:\s*"([A-Fa-f0-9]{64})"/g;
const seedPattern = /"file_path":"(\/apks\/[^"]+)"[\s\S]*?"file_bytes":(\d+),"sha256":"([A-Fa-f0-9]{64})"/g;

function checkApps(label, text, pattern) {
  let count = 0;
  for (const match of text.matchAll(pattern)) {
    count += 1;
    const [, publicPath, bytes, hash] = match;
    const file = join(root, "public", publicPath);
    if (!existsSync(file)) { report(false, `${label}: ${publicPath} is missing`); continue; }
    report(statSync(file).size === Number(bytes), `${label}: ${publicPath} size is ${statSync(file).size} (recorded ${bytes})`);
    report(sha256(file) === hash.toUpperCase(), `${label}: ${publicPath} SHA-256 matches the recorded value`);
  }
  report(count > 0, `${label}: found ${count} APK record(s)`);
}

checkApps("content.ts", content, appPattern);
if (seed) checkApps("seed.sql", seed, seedPattern);

for (const match of content.matchAll(/(?:icon_path|file_path):\s*"(\/(?:images|cv)\/[^"]+)"/g)) {
  report(existsSync(join(root, "public", match[1])), `public${match[1]} exists`);
}
for (const match of content.matchAll(/publicUrl\("([^"]+)"\)/g)) {
  report(existsSync(join(root, "public", match[1])), `public/${match[1]} exists`);
}

const sources = ["src/pages/HomePage.tsx", "src/pages/AboutPage.tsx", "src/pages/CVPage.tsx", "src/components/SiteShell.tsx", "src/components/IntroOverlay.tsx"];
for (const source of sources) {
  const text = readFileSync(join(root, source), "utf8");
  for (const match of text.matchAll(/publicUrl\("([^"]+)"\)/g)) {
    report(existsSync(join(root, "public", match[1])), `${source}: public/${match[1]} exists`);
  }
}

console.log(failures === 0 ? "\nAll checks passed." : `\n${failures} check(s) FAILED.`);
process.exit(failures === 0 ? 0 : 1);
