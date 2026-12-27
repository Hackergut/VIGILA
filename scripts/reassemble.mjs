import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
// Deployment transport splits files >80KB into .deploy-parts/<n>.partN
// (connector single-argument limit). Reassemble byte-identical before build.
const dir = ".deploy-parts";
if (existsSync(dir)) {
  const manifest = JSON.parse(readFileSync(join(dir, "manifest.json"), "utf8"));
  for (const [target, parts] of Object.entries(manifest)) {
    mkdirSync(dirname(target) || ".", { recursive: true });
    writeFileSync(target, Buffer.concat(parts.map((p) => readFileSync(join(dir, p)))));
    console.log("reassembled", target);
  }
}
