export const IMAGE_ACCEPT = "image/jpeg,image/png";
export const IMAGE_MIME_TYPES = ["image/jpeg", "image/png"] as const;
export const IMAGE_EXTENSIONS = [".jpg", ".jpeg", ".png"] as const;
export const POST_IMAGE_MAX_BYTES = 10 * 1024 * 1024;
export const AVATAR_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const MAX_POST_IMAGES = 10;

type ImageValidationOptions = { maxBytes: number };

export async function validateImageFile(file: File, { maxBytes }: ImageValidationOptions): Promise<string | null> {
  if (!IMAGE_MIME_TYPES.includes(file.type as (typeof IMAGE_MIME_TYPES)[number])) return "Поддерживаются только JPG и PNG.";
  if (file.size === 0 || file.size > maxBytes) return `Размер изображения не должен превышать ${Math.round(maxBytes / 1024 / 1024)} МБ.`;
  const header = new Uint8Array(await readHeader(file));
  const isJpeg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
  const isPng = header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4e && header[3] === 0x47 && header[4] === 0x0d && header[5] === 0x0a && header[6] === 0x1a && header[7] === 0x0a;
  if (!isJpeg && !isPng) return "Файл не похож на корректное JPG или PNG изображение.";
  return null;
}

function readHeader(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = () => reject(reader.error ?? new Error("Не удалось прочитать файл."));
    reader.readAsArrayBuffer(file.slice(0, 12));
  });
}
