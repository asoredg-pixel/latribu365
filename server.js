const http = require("http");
const fs = require("fs");
const path = require("path");
const os = require("os");

const PORT = 5173;
const ROOT = __dirname;
const STATE = path.join(ROOT, "data", "state.json");
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
};

function lanUrls() {
  const urls = [];
  const nets = os.networkInterfaces();
  Object.keys(nets).forEach(function (name) {
    (nets[name] || []).forEach(function (net) {
      if (net.family === "IPv4" && !net.internal) urls.push("http://" + net.address + ":" + PORT);
    });
  });
  return urls;
}

function ensureState() {
  fs.mkdirSync(path.dirname(STATE), { recursive: true });
  if (!fs.existsSync(STATE)) {
    const seed = require("./js/seed.js");
    fs.writeFileSync(STATE, JSON.stringify({ rev: 1, state: seed }));
  }
}

function readState() {
  ensureState();
  return JSON.parse(fs.readFileSync(STATE, "utf8"));
}

function writeState(data) {
  const tmp = STATE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(data));
  fs.renameSync(tmp, STATE);
}

function send(res, code, body, type) {
  res.writeHead(code, {
    "Content-Type": type || "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(body);
}

function serveFile(res, filePath) {
  fs.readFile(filePath, function (err, buf) {
    if (err) {
      send(res, 404, "No encontrado", "text/plain; charset=utf-8");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { "Content-Type": TYPES[ext] || "application/octet-stream" });
    res.end(buf);
  });
}

ensureState();

const server = http.createServer(function (req, res) {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/api/info" && req.method === "GET") {
    send(res, 200, JSON.stringify({ urls: lanUrls() }));
    return;
  }
  if (url.pathname === "/api/state" && req.method === "GET") {
    send(res, 200, JSON.stringify(readState()));
    return;
  }
  if (url.pathname === "/api/state" && req.method === "PUT") {
    let raw = "";
    req.on("data", function (chunk) {
      raw += chunk;
      if (raw.length > 8e6) req.destroy();
    });
    req.on("end", function () {
      try {
        const body = JSON.parse(raw);
        const current = readState();
        if (body.rev !== current.rev || !body.state) {
          send(res, 409, JSON.stringify(current));
          return;
        }
        const next = { rev: current.rev + 1, state: body.state };
        writeState(next);
        send(res, 200, JSON.stringify({ rev: next.rev }));
      } catch (err) {
        send(res, 400, JSON.stringify({ error: "No pude guardar" }));
      }
    });
    return;
  }

  let rel = decodeURIComponent(url.pathname);
  if (rel === "/") rel = "/index.html";
  const filePath = path.normalize(path.join(ROOT, rel));
  if (!filePath.startsWith(ROOT) || rel.indexOf("..") >= 0) {
    send(res, 403, "No", "text/plain; charset=utf-8");
    return;
  }
  serveFile(res, filePath);
});

server.on("error", function (err) {
  if (err.code === "EADDRINUSE") {
    console.error("El puerto 5173 ya está en uso. Cierra la otra ventana de La Tribu 365 y vuelve a abrir.");
    process.exit(1);
  }
  throw err;
});

server.listen(PORT, "0.0.0.0", function () {
  console.log("La Tribu 365 está lista en http://localhost:" + PORT);
  lanUrls().forEach(function (u) { console.log("En el celular, mismo Wi-Fi: " + u); });
  console.log("Deja esta ventana abierta mientras usen la app.");
});
