// Tiny static server for local previews: node scripts/serve.mjs [port]
// Serves public/ at /  and theme previews at /previews/
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, normalize, extname } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const PORT = Number(process.argv[2]) || 4173;
const TYPES = { ".html": "text/html; charset=utf-8", ".json": "application/json", ".xml": "application/xml", ".txt": "text/plain" };

createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (path.endsWith("/")) path += "index.html";
  const base = path.startsWith("/previews/") ? ROOT : join(ROOT, "public");
  const file = normalize(join(base, path));
  if (!file.startsWith(ROOT)) return res.writeHead(403).end();
  try {
    const body = await readFile(file);
    res.writeHead(200, { "Content-Type": TYPES[extname(file)] || "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end("Not found");
  }
}).listen(PORT, () => console.log(`Serving on http://localhost:${PORT}  (themes: /previews/<name>.html)`));
