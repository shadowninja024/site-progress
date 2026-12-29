// GET    /api/file?p=site-progress/images/<id>.jpg -> streams the private blob
// DELETE /api/file?p=...                            -> deletes it (cleanup on photo/activity delete)
// Pathname is strictly guarded so nothing outside site-progress/images/ is reachable.
import { del, get } from "@vercel/blob";
import { IMAGE_PATH_RE, json, notConfigured, serverError, storageConfigured } from "./_lib.js";

export default {
  async fetch(request) {
    if (!storageConfigured()) return notConfigured();
    const p = new URL(request.url).searchParams.get("p") || "";
    if (!IMAGE_PATH_RE.test(p)) return json({ error: "invalid-path" }, 400);
    try {
      if (request.method === "GET") {
        let result = null;
        try {
          result = await get(p, { access: "private" });
        } catch (e) {
          if (e && /not.?found/i.test(e.name + " " + e.message)) result = null;
          else throw e;
        }
        if (!result || !result.stream) return json({ error: "not-found" }, 404);
        return new Response(result.stream, {
          status: 200,
          headers: {
            "Content-Type": (result.blob && result.blob.contentType) || "image/jpeg",
            "Cache-Control": "public, max-age=31536000, immutable",
            "X-Content-Type-Options": "nosniff",
          },
        });
      }
      if (request.method === "DELETE") {
        await del(p);
        return json({ ok: true });
      }
      return json({ error: "method-not-allowed" }, 405);
    } catch (e) {
      return serverError(e);
    }
  },
};
