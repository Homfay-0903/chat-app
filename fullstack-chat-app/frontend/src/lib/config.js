/**
 * 后端基址（不含路径，无末尾斜杠）。
 * - 设置 `VITE_BACKEND_ORIGIN` 时（如 Electron 连远程）：始终使用该地址。
 * - 未设置且为 Vite 开发模式：默认本机后端。
 * - 未设置且为生产构建：与当前站点同源（相对路径 /api 与 Socket 根路径）。
 */
export function getBackendOrigin() {
  const explicit = import.meta.env.VITE_BACKEND_ORIGIN?.trim();
  if (explicit) return explicit.replace(/\/$/, "");
  if (import.meta.env.DEV) return "http://127.0.0.1:5001";
  return "";
}

export function getApiBaseUrl() {
  const origin = getBackendOrigin();
  if (origin) return `${origin}/api`;
  return "/api";
}

/** Socket.io 连接基址：与 API 同源或独立远程 origin */
export function getSocketUrl() {
  const origin = getBackendOrigin();
  if (origin) return origin;
  return "/";
}
