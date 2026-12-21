import { cp, mkdir, rm } from "node:fs/promises";

await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });
await cp("index.html", "dist/index.html");
await cp("_worker.js", "dist/_worker.js");
console.log("Built dist/index.html + dist/_worker.js");
