// Post-build step (pengganti setara build lama): Vite sudah menghasilkan
// dist/ dari src/. Script ini menyalin Pages Function _worker.js ke dist/
// agar API login/D1 yang sudah live tetap ikut ter-deploy apa adanya.
import { cp } from "node:fs/promises";

await cp("_worker.js", "dist/_worker.js");
console.log("Copied _worker.js -> dist/_worker.js");
