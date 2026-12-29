// GET  /api/data -> {version, updatedAt, activities, deleted}
// PUT  /api/data {baseVersion, activities, deleted} -> {version}
//      409 {error:"version-conflict", ...current} if someone else saved first.
// No PIN/login by design — shared with Sagar's site people.
import { put } from "@vercel/blob";
import { DATA_PATH, json, notConfigured, readData, serverError, storageConfigured } from "./_lib.js";

const MAX_BODY = 2 * 1024 * 1024; // 2 MB — images live in separate blobs, this is just JSON
const MAX_ACTIVITIES = 200;
const MAX_DELETED = 500;

export default {
  async fetch(request) {
    if (!storageConfigured()) return notConfigured();
    try {
      if (request.method === "GET") {
        return json(await readData());
      }
      if (request.method === "PUT") {
        const text = await request.text();
        if (text.length > MAX_BODY) return json({ error: "too-large" }, 413);
        let body;
        try {
          body = JSON.parse(text);
        } catch {
          return json({ error: "invalid-json" }, 400);
        }
        if (!body || !Array.isArray(body.activities)) {
          return json({ error: "activities must be an array" }, 400);
        }
        if (body.activities.length > MAX_ACTIVITIES) {
          return json({ error: "too-many-activities" }, 400);
        }
        const deleted = Array.isArray(body.deleted) ? body.deleted.slice(0, MAX_DELETED) : [];
        for (const a of body.activities) {
          if (!a || typeof a.id !== "string" || typeof a.name !== "string") {
            return json({ error: "invalid-activity" }, 400);
          }
        }
        const current = await readData();
        if (body.baseVersion !== current.version) {
          return json({ error: "version-conflict", ...current }, 409);
        }
        const next = {
          version: current.version + 1,
          updatedAt: Date.now(),
          activities: body.activities,
          deleted,
        };
        await put(DATA_PATH, JSON.stringify(next), {
          access: "private",
          allowOverwrite: true,
          addRandomSuffix: false,
          contentType: "application/json",
          cacheControlMaxAge: 0,
        });
        return json({ version: next.version, updatedAt: next.updatedAt });
      }
      return json({ error: "method-not-allowed" }, 405);
    } catch (e) {
      return serverError(e);
    }
  },
};
