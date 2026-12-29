// Shared helpers for Site Progress API functions (Vercel Blob, private access).
// No auth by design: Sagar's site people all use the same link.
import { get } from "@vercel/blob";

export const DATA_PATH = "site-progress/data.json";
export const IMAGE_PATH_RE = /^site-progress\/images\/[A-Za-z0-9._-]+$/;

export function storageConfigured() {
  return Boolean(
    process.env.BLOB_READ_WRITE_TOKEN ||
    (process.env.BLOB_STORE_ID && process.env.VERCEL_OIDC_TOKEN)
  );
}

export function json(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}

export function notConfigured() {
  return json({ error: "storage-not-configured" }, 503);
}

// Returns the stored {version, updatedAt, activities, deleted} or a fresh empty doc.
export async function readData() {
  let result = null;
  try {
    result = await get(DATA_PATH, { access: "private", useCache: false });
  } catch (e) {
    if (e && /not.?found/i.test(e.name + " " + e.message)) result = null;
    else throw e;
  }
  if (!result || !result.stream) {
    return { version: 0, updatedAt: 0, activities: [], deleted: [] };
  }
  const text = await new Response(result.stream).text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return { version: 0, updatedAt: 0, activities: [], deleted: [] };
  }
  return {
    version: Number.isInteger(data.version) ? data.version : 0,
    updatedAt: data.updatedAt || 0,
    activities: Array.isArray(data.activities) ? data.activities : [],
    deleted: Array.isArray(data.deleted) ? data.deleted : [],
  };
}

export function serverError(e) {
  console.error(e);
  return json({ error: "server-error", message: String((e && e.message) || e) }, 500);
}
