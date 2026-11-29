"use client";

import { useActionState, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { AVATAR_IMAGE_MAX_BYTES, IMAGE_ACCEPT, validateImageFile } from "@/lib/media/validation";
import { Button } from "@/components/ui/button";
import { type ProfileFormState, updateProfile } from "../actions";
import { useLocale } from "@/features/i18n/provider";

type Profile = { id: string; username: string; display_name: string | null; bio: string | null; website_url: string | null; location: string | null; avatar_path: string | null };
const initialState: ProfileFormState = {};

export function ProfileForm({ profile }: { profile: Profile }) {
  const { locale } = useLocale();
  const t = locale === "en" ? { publicPhoto: "Public profile photo", changePhoto: "Change photo", main: "Basic information", public: "Public", name: "Name", namePlaceholder: "What should we call you", about: "About you", aboutPlaceholder: "Tell us about your style", contacts: "Contact", optional: "Optional", site: "Website", siteHint: "Add a portfolio or shop link", city: "City", cityPlaceholder: "For example, Moscow", save: "Save changes", saving: "Saving...", avatarLoaded: "Avatar uploaded", avatarEmpty: "No avatar uploaded" } : { publicPhoto: "Публичная фотография профиля", changePhoto: "Изменить фото", main: "Основная информация", public: "Публично", name: "Имя", namePlaceholder: "Как вас называть", about: "О себе", aboutPlaceholder: "Расскажите о своём стиле", contacts: "Контакты", optional: "Необязательно", site: "Сайт", siteHint: "Добавьте ссылку на портфолио или магазин", city: "Город", cityPlaceholder: "Например, Москва", save: "Сохранить изменения", saving: "Сохраняем...", avatarLoaded: "Аватар загружен", avatarEmpty: "Аватар не загружен" };
  const [state, formAction, pending] = useActionState(updateProfile, initialState);
  const [avatarPath, setAvatarPath] = useState(profile.avatar_path);
  const [uploadState, setUploadState] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function uploadAvatar(file: File) {
    const validationError = await validateImageFile(file, { maxBytes: AVATAR_IMAGE_MAX_BYTES });
    if (validationError) { setUploadState(validationError); return; }
    setUploadState("Загружаем изображение...");
    const supabase = createClient();
    const path = `users/${profile.id}/profile/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "")}`;
    const { error: uploadError } = await supabase.storage.from("private-media").upload(path, file, { contentType: file.type, upsert: false });
    if (uploadError) { setUploadState("Не удалось загрузить изображение."); return; }
    const { error: assetError } = await supabase.from("media_assets").insert({ owner_id: profile.id, bucket_id: "private-media", object_path: path, kind: "image", is_private: true, processing_status: "ready" });
    if (assetError) { await supabase.storage.from("private-media").remove([path]); setUploadState("Изображение загружено, но не зарегистрировано."); return; }
    const { error: profileError } = await supabase.from("profiles").update({ avatar_path: path }).eq("id", profile.id);
    if (profileError) { await supabase.from("media_assets").delete().eq("object_path", path); await supabase.storage.from("private-media").remove([path]); setUploadState("Не удалось обновить профиль."); return; }
    setAvatarPath(path);
    setUploadState("Аватар обновлён.");
  }

  return <div className="profile-form">
    <div className="profile-form__identity">
      <div className="profile-form__avatar" title={avatarPath ? t.avatarLoaded : t.avatarEmpty}>{profile.username.slice(0, 1).toUpperCase()}</div>
      <div className="min-w-0"><p className="text-sm font-semibold text-ink">@{profile.username}</p><p className="mt-1 text-xs text-muted-ink">{t.publicPhoto}</p><button type="button" className="mt-3 inline-flex min-h-9 items-center rounded-full border border-line bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:border-accent hover:text-accent" onClick={() => fileRef.current?.click()}>{t.changePhoto}</button><input ref={fileRef} className="hidden" type="file" accept={IMAGE_ACCEPT} onChange={(event) => { const file = event.target.files?.[0]; if (file) void uploadAvatar(file); }} /></div>
    </div>
    {uploadState ? <p role="status" className="text-sm text-muted-ink">{uploadState}</p> : null}
    <form action={formAction} className="profile-form__fields">
      <div className="profile-form__section-label"><span>{t.main}</span><span>{t.public}</span></div>
      <Field label={t.name} name="displayName" defaultValue={profile.display_name ?? ""} placeholder={t.namePlaceholder} hint="До 80 символов" />
      <Field label={t.about} name="bio" defaultValue={profile.bio ?? ""} placeholder={t.aboutPlaceholder} hint="До 500 символов" multiline />
      <div className="profile-form__section-label profile-form__section-label--spaced"><span>{t.contacts}</span><span>{t.optional}</span></div>
      <Field label={t.site} name="websiteUrl" type="url" defaultValue={profile.website_url ?? ""} placeholder="https://example.com" hint={t.siteHint} />
      <Field label={t.city} name="location" defaultValue={profile.location ?? ""} placeholder={t.cityPlaceholder} />
      {state.error ? <p role="alert" className="text-sm text-danger">{state.error}</p> : null}
      {state.success ? <p role="status" className="text-sm text-accent">{state.success}</p> : null}
      <Button className="mt-2 rounded-xl" type="submit" disabled={pending}>{pending ? t.saving : t.save}</Button>
    </form>
  </div>;
}

function Field({ label, name, defaultValue, type = "text", multiline = false, placeholder, hint }: { label: string; name: string; defaultValue: string; type?: string; multiline?: boolean; placeholder?: string; hint?: string }) {
  const className = "profile-form__input mt-2 block w-full rounded-xl border border-line bg-input-background px-4 py-3 text-sm font-normal text-ink outline-none transition-all placeholder:text-muted-ink focus:border-focus-ring focus:ring-4 focus:ring-focus-ring/10";
  return <label className="profile-form__field block text-sm font-semibold text-ink"><span>{label}</span>{multiline ? <textarea className={`${className} min-h-32 resize-y`} name={name} defaultValue={defaultValue} placeholder={placeholder} maxLength={500} /> : <input className={`${className} h-12`} name={name} type={type} defaultValue={defaultValue} placeholder={placeholder} maxLength={name === "displayName" ? 80 : 120} />}{hint ? <span className="mt-1.5 block text-xs font-normal text-muted-ink">{hint}</span> : null}</label>;
}
