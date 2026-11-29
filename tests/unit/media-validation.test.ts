import { describe, expect, it } from "vitest";
import { validateImageFile } from "@/lib/media/validation";

describe("media validation", () => {
  it("accepts a JPEG with a valid signature", async () => {
    const file = new File([new Uint8Array([0xff, 0xd8, 0xff, 0xe0])], "look.jpg", { type: "image/jpeg" });
    await expect(validateImageFile(file, { maxBytes: 1024 })).resolves.toBeNull();
  });

  it("rejects WebP even when its MIME type is supplied", async () => {
    const file = new File([new Uint8Array([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50])], "look.webp", { type: "image/webp" });
    await expect(validateImageFile(file, { maxBytes: 1024 })).resolves.toContain("JPG и PNG");
  });

  it("rejects a spoofed JPEG MIME type", async () => {
    const file = new File([new Uint8Array([0x52, 0x49, 0x46, 0x46])], "look.jpg", { type: "image/jpeg" });
    await expect(validateImageFile(file, { maxBytes: 1024 })).resolves.toContain("корректное");
  });
});
