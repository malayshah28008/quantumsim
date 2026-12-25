// Starts a tiny local web server for the site, runs every test suite, then stops the server.
//   cd tests && npm install && npm test
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..");
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json" };
const server = http.createServer((req, res) => {
  const file = path.join(ROOT, decodeURIComponent(req.url.split(/[?#]/)[0]) || "/");
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
server.listen(8765, async () => {
  let failed = 0;
  for (const suite of ["features.test.js", "behaviour.test.js", "click-everything.test.js"]) {
    console.log(`\n######## ${suite} ########`);
    // Run each suite in its own process; it talks to the server above
    const r = await new Promise((done) => {
      const child = require("child_process").spawn(process.execPath, [path.join(__dirname, suite)], { stdio: "inherit" });
      child.on("exit", (code) => done(code));
    });
    if (r) failed++;
  }
  server.close();
  console.log(failed ? `\n❌ ${failed} suite(s) failed` : "\n✅ All suites passed");
  process.exit(failed ? 1 : 0);
});
