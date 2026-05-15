const { app, BrowserWindow } = require("electron");
const path = require("path");
const http = require("http");
const fs = require("fs");
const { URL } = require("url");

const STATIC_PORT = Number(process.env.ELECTRON_STATIC_PORT || 34115);
const DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL || "http://127.0.0.1:5173";

function mimeType(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const map = {
    ".html": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".svg": "image/svg+xml",
    ".ico": "image/x-icon",
    ".woff2": "font/woff2",
    ".woff": "font/woff",
    ".webp": "image/webp",
  };
  return map[ext] || "application/octet-stream";
}

function startStaticDistServer(distDir, port) {
  const root = path.resolve(distDir);
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      let pathname;
      try {
        const u = new URL(req.url || "/", `http://127.0.0.1:${port}`);
        pathname = decodeURIComponent(u.pathname);
      } catch {
        res.writeHead(400);
        res.end();
        return;
      }

      if (pathname === "/") pathname = "/index.html";
      const rel = pathname.replace(/^\//, "");
      const filePath = path.resolve(root, rel);
      if (!filePath.startsWith(root)) {
        res.writeHead(403);
        res.end();
        return;
      }

      const send = (fp) => {
        fs.stat(fp, (err, st) => {
          if (!err && st.isFile()) {
            res.writeHead(200, { "Content-Type": mimeType(fp) });
            fs.createReadStream(fp).pipe(res);
            return;
          }
          const fallback = path.join(root, "index.html");
          fs.stat(fallback, (e2, st2) => {
            if (e2 || !st2.isFile()) {
              res.writeHead(404);
              res.end("Not found");
              return;
            }
            res.writeHead(200, { "Content-Type": mimeType(fallback) });
            fs.createReadStream(fallback).pipe(res);
          });
        });
      };

      send(filePath);
    });

    server.on("error", reject);
    server.listen(port, "127.0.0.1", () => resolve(server));
  });
}

let staticServer;
let mainWindow;

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 640,
    minHeight: 480,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, "preload.cjs"),
    },
  });

  const isDev = process.env.ELECTRON_DEV === "1";
  if (isDev) {
    await mainWindow.loadURL(DEV_SERVER_URL);
    mainWindow.webContents.openDevTools({ mode: "detach" });
  } else {
    const dist = path.join(__dirname, "..", "frontend", "dist");
    staticServer = await startStaticDistServer(dist, STATIC_PORT);
    await mainWindow.loadURL(`http://127.0.0.1:${STATIC_PORT}`);
  }
}

app.whenReady().then(createWindow);

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

app.on("window-all-closed", () => {
  if (staticServer) {
    staticServer.close();
    staticServer = null;
  }
  if (process.platform !== "darwin") app.quit();
});
