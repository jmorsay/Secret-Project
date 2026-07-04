import { createHash, randomUUID } from "crypto";
import { FileKind } from "@prisma/client";
import { ApiError } from "@/lib/errors";

export const allowedUploads: Record<FileKind, string[]> = {
  PROFILE_PHOTO: ["image/png", "image/jpeg", "image/webp"],
  RESUME: ["application/pdf"],
  COMPANY_LOGO: ["image/png", "image/jpeg", "image/webp"]
};

export function maxUploadBytes() {
  return Number(process.env.MAX_UPLOAD_BYTES ?? 5 * 1024 * 1024);
}

export async function validateUpload(file: File, kind: FileKind) {
  if (!allowedUploads[kind].includes(file.type)) {
    throw new ApiError(415, `Unsupported file type for ${kind}`, "unsupported_file_type");
  }
  if (file.size > maxUploadBytes()) {
    throw new ApiError(413, "File is too large", "file_too_large");
  }
  const bytes = Buffer.from(await file.arrayBuffer());
  return {
    bytes,
    checksum: createHash("sha256").update(bytes).digest("hex"),
    key: `${kind.toLowerCase()}/${randomUUID()}`,
    originalName: file.name,
    contentType: file.type,
    sizeBytes: file.size
  };
}
