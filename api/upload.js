// POST /api/upload — raw image body (client sends compressed JPEG).
// Stores it as a private blob, returns {pathname, url} where url is /api/file?p=...
// No PIN/login by design — shared with Sagar's site people. Size/type limits only.
import { put } from "@vercel/blob";
import { json, notConfigured, serverError, storageConfigured } from "./_lib.js";

const MAX_BYTES = 3 * 1024 * 1024; // 3 MB — client compresses to well under this
const TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export default {
  async fetch(request) {
    if (!storageConfigured()) return notConfigured();
    if (request.method !== "POST") return json({ error: "method-not-allowed" }, 405);
    try {
      const contentType = (request.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
      const ext = TYPES[contentType];
      if (!ext) return json({ error: "only jpeg/png/webp images" }, 415);
      const declared = Number(request.headers.get("content-length") || 0);
      if (declared > MAX_BYTES) return json({ error: "too-large" }, 413);
      const buf = await request.arrayBuffer();
      if (!buf.byteLength) return json({ error: "empty-body" }, 400);
      if (buf.byteLength > MAX_BYTES) return json({ error: "too-large" }, 413);

      const id = Date.now().toString(36) + "-" + crypto.randomUUID().replace(/-/g, "");
      const pathname = "site-progress/images/" + id + "." + ext;
      await put(pathname, buf, {
        access: "private",
        allowOverwrite: false,
        addRandomSuffix: false,
        contentType,
        cacheControlMaxAge: 31536000,
      });
      return json({ pathname, url: "/api/file?p=" + encodeURIComponent(pathname) });
    } catch (e) {
      return serverError(e);
    }
  },
};
