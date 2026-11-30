import { readFile, writeFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";

// Keep the complete evidence catalogs in Git; publish plain JSON for direct browser reads.
for (const name of ["weights", "tensor-shapes"]) {
  const packed = new URL(`../catalogs/${name}.json.gz`, import.meta.url);
  const output = new URL(`../public/flash-data/${name}.json`, import.meta.url);
  await writeFile(output, gunzipSync(await readFile(packed)));
}
