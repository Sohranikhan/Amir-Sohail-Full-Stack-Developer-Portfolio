import { supabase } from "@/integrations/supabase/client";

export const MEDIA_BUCKET = "portfolio-media";
export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
export const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml", "application/pdf"];

const cache = new Map<string, string>();

/** Storage paths are stored in the DB; convert to a usable URL (signed, private bucket). */
export async function resolveMediaUrl(pathOrUrl: string | null | undefined): Promise<string | null> {
  if (!pathOrUrl) return null;
  if (/^https?:\/\//i.test(pathOrUrl) || pathOrUrl.startsWith("data:")) return pathOrUrl;
  const hit = cache.get(pathOrUrl);
  if (hit) return hit;
  const { data } = await supabase.storage.from(MEDIA_BUCKET).createSignedUrl(pathOrUrl, 60 * 60 * 24);
  if (!data?.signedUrl) return null;
  cache.set(pathOrUrl, data.signedUrl);
  return data.signedUrl;
}

export async function resolveMany(paths: (string | null | undefined)[]) {
  const out = await Promise.all(paths.map(resolveMediaUrl));
  return out;
}

export function cleanFileName(name: string) {
  const dot = name.lastIndexOf(".");
  const ext = dot > -1 ? name.slice(dot).toLowerCase() : "";
  const base = (dot > -1 ? name.slice(0, dot) : name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 48);
  return `${base || "file"}-${Date.now().toString(36)}${ext}`;
}

export async function uploadMedia(folder: "projects" | "profile" | "screenshots", file: File) {
  if (!ALLOWED_TYPES.includes(file.type)) throw new Error("Unsupported file type");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("File is larger than 10 MB");
  const path = `${folder}/${cleanFileName(file.name)}`;
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, {
    cacheControl: "3600",
    contentType: file.type,
  });
  if (error) throw error;
  return path;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
