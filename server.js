// Tiny local server with no dependencies: node server.js [port]
const http = require("http");
const fs = require("fs");
const path = require("path");

const port = Number(process.argv[2]) || 3000;
const types = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webmanifest": "application/manifest+json" };

http.createServer((req, res) => {
  let file;
  try { file = path.join(__dirname, decodeURIComponent(new URL(req.url, "http://x").pathname)); }
  catch { res.writeHead(400).end("Bad request"); return; }
  if (file.endsWith(path.sep)) file = path.join(file, "index.html");
  const inside = !path.relative(__dirname, file).startsWith("..");
  const type = types[path.extname(file)];
  if (!inside || !type) { res.writeHead(404).end("Not found"); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404).end("Not found"); return; }
    res.writeHead(200, { "Content-Type": `${type}; charset=utf-8`, "Cache-Control": "no-cache" }).end(data);
  });
}).listen(port, "127.0.0.1", () => console.log(`Backseat is running at http://localhost:${port}`));
