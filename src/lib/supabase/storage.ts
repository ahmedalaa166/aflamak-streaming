import fs from "fs";
import path from "path";
import { getSupabaseServerClient } from "./server";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function uploadMediaFile(file: File, folder = "posters"): Promise<{ url: string }> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error("نوع الملف غير مدعوم. يُسمح فقط بصور JPG, PNG, WebP, AVIF.");
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    throw new Error("حجم الصورة يتجاوز الحد الأقصى (5 ميجابايت).");
  }

  const ext = file.type.split("/")[1]?.replace("jpeg", "jpg") || "jpg";
  const safeName = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const supabase = getSupabaseServerClient();
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || "aflamak-media";

  if (supabase) {
    const { error } = await supabase.storage
      .from(bucket)
      .upload(safeName, buffer, { contentType: file.type, upsert: false });
    if (!error) {
      const { data } = supabase.storage.from(bucket).getPublicUrl(safeName);
      return { url: data.publicUrl };
    }
  }

  // Safe local upload fallback for development without Supabase Storage bucket
  const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
  fs.mkdirSync(uploadDir, { recursive: true });
  const fileName = path.basename(safeName);
  fs.writeFileSync(path.join(uploadDir, fileName), buffer);
  return { url: `/uploads/${folder}/${fileName}` };
}
