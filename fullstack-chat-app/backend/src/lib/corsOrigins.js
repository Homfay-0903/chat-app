import dotenv from "dotenv";

dotenv.config();

/** 默认包含 Vite 开发与 Electron 内置静态页源（127.0.0.1:34115） */
export function getAllowedOrigins() {
  const defaults = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:34115",
    "http://127.0.0.1:34115",
  ];
  const extra =
    process.env.ALLOWED_ORIGINS?.split(",")
      .map((s) => s.trim())
      .filter(Boolean) ?? [];
  return [...new Set([...defaults, ...extra])];
}

export function corsOriginCallback(origin, callback) {
  if (!origin) return callback(null, true);
  if (getAllowedOrigins().includes(origin)) return callback(null, true);
  callback(new Error("Not allowed by CORS"));
}
