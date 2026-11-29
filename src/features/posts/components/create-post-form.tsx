"use client";

import Image from "next/image";
import { useActionState, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { IMAGE_ACCEPT, MAX_POST_IMAGES, POST_IMAGE_MAX_BYTES, validateImageFile } from "@/lib/media/validation";
import { type CreatePostState, createPost } from "../actions";
import { useLocale } from "@/features/i18n/provider";

type Upload = { id: string; preview: string; name: string; path: string; width: number | null; height: number | null };
const initialState: CreatePostState = {};

async function readImageDimensions(file: File): Promise<{ width: number; height: number } | null> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const dimensions = await new Promise<{ width: number; height: number } | null>((resolve) => {
      const image = new window.Image();
      image.onload = () => resolve(image.naturalWidth > 0 && image.naturalHeight > 0 ? { width: image.naturalWidth, height: image.naturalHeight } : null);
      image.onerror = () => resolve(null);
      image.src = objectUrl;
    });
    return dimensions;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function CreatePostForm({ userId }: { userId: string }) {
  const { dictionary } = useLocale();
  const [state, formAction, pending] = useActionState(createPost, initialState);
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  async function addFiles(files: FileList | null) {
    if (!files?.length) return;
    const selected = Array.from(files).slice(0, MAX_POST_IMAGES - uploads.length);
    for (const file of selected) {
      const validationError = await validateImageFile(file, { maxBytes: POST_IMAGE_MAX_BYTES });
      if (validationError) {
        setUploadError(validationError);
        return;
      }
    }
    setUploadError(null);
    const supabase = createClient();
    const complete: Upload[] = [];
    for (const file of selected) {
      const dimensions = await readImageDimensions(file);
      const path = `users/${userId}/posts/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "")}`;
      const { error: uploadError } = await supabase.storage.from("public-media").upload(path, file, { contentType: file.type, upsert: false });
      if (uploadError) {
        setUploadError("Не удалось загрузить одно из изображений.");
        continue;
      }
      const { data: asset, error: assetError } = await supabase.from("media_assets").insert({ owner_id: userId, bucket_id: "public-media", object_path: path, kind: "image", width: dimensions?.width ?? null, height: dimensions?.height ?? null, is_private: false, processing_status: "ready" }).select("id").single();
      if (assetError || !asset) {
        await supabase.storage.from("public-media").remove([path]);
        setUploadError("Не удалось зарегистрировать изображение.");
        continue;
      }
      complete.push({ id: asset.id, preview: URL.createObjectURL(file), name: file.name, path, width: dimensions?.width ?? null, height: dimensions?.height ?? null });
    }
    setUploads((current) => [...current, ...complete]);
  }

  async function removeUpload(upload: Upload) {
    const supabase = createClient();
    await supabase.from("media_assets").delete().eq("id", upload.id);
    await supabase.storage.from("public-media").remove([upload.path]);
    setUploads((current) => current.filter((item) => item.id !== upload.id));
    URL.revokeObjectURL(upload.preview);
  }

  return <form action={formAction} className="create-form" aria-busy={pending}>
    <input type="hidden" name="mediaIds" value={uploads.map((upload) => upload.id).join(",")} />
    <label className="create-form__caption">
      <span className="create-form__label">{dictionary.createForm.caption}</span>
      <textarea className="create-form__textarea" name="caption" maxLength={2200} placeholder={dictionary.createForm.captionPlaceholder} />
    </label>
    <section className="create-form__media-section" aria-labelledby="create-media-heading">
      <div className="create-form__section-heading">
        <div><p id="create-media-heading" className="create-form__label">{dictionary.createForm.images}</p><p className="create-form__hint">{dictionary.createForm.uploadHint}</p></div>
        <span className="create-form__count">{uploads.length} / {MAX_POST_IMAGES}</span>
      </div>
      <div className="create-form__media-grid">
        {uploads.map((upload) => <div key={upload.id} className="create-form__media-card">
          {upload.width && upload.height ? <Image src={upload.preview} alt={dictionary.createForm.previewAlt} width={upload.width} height={upload.height} className="create-form__preview" unoptimized /> : <Image src={upload.preview} alt={dictionary.createForm.previewAlt} fill sizes="(min-width: 640px) 33vw, 100vw" className="create-form__preview create-form__preview--fallback" unoptimized />}
          <button type="button" className="create-form__remove" aria-label={`${dictionary.createForm.removePhoto}: ${upload.name}`} title={dictionary.createForm.removePhoto} onClick={() => void removeUpload(upload)}><X size={16} aria-hidden="true" /></button>
        </div>)}
        {uploads.length < MAX_POST_IMAGES ? <button type="button" className="create-form__add" onClick={() => fileInput.current?.click()}><span className="create-form__add-icon"><ImagePlus size={21} aria-hidden="true" /></span><span>{dictionary.createForm.addPhoto}</span><small>{dictionary.createForm.uploadHint}</small></button> : null}
      </div>
      <input ref={fileInput} className="sr-only" type="file" accept={IMAGE_ACCEPT} multiple onChange={(event) => void addFiles(event.target.files)} />
    </section>
    {uploadError ? <p role="alert" className="create-form__error">{uploadError}</p> : null}
    {state.error ? <p role="alert" className="create-form__error">{state.error}</p> : null}
    <div className="create-form__footer"><p className="create-form__footer-note">{dictionary.createForm.uploadHint}</p><Button type="submit" disabled={pending || uploads.length === 0} className="create-form__submit">{pending ? dictionary.createForm.publishing : dictionary.createForm.publish}</Button></div>
  </form>;
}
