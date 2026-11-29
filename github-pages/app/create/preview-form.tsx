"use client";

import { ImagePlus, Send } from "lucide-react";
import { useState } from "react";

export function DemoCreateForm() {
  const [caption, setCaption] = useState("");
  const [published, setPublished] = useState(false);
  return (
    <form className="space-y-6" onSubmit={(event) => { event.preventDefault(); setPublished(true); }}>
      <label className="block"><span className="mb-2 block text-sm font-semibold text-ink">Подпись</span><textarea value={caption} onChange={(event) => { setCaption(event.target.value); setPublished(false); }} rows={5} className="w-full rounded-xl border border-line bg-canvas p-4 text-sm text-ink outline-none focus:border-accent" placeholder="Расскажите об образе, находке или идее." /></label>
      <div className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-canvas px-6 text-center"><ImagePlus className="text-accent" size={28} aria-hidden="true" /><p className="mt-3 text-sm font-semibold text-ink">Добавить фото</p><p className="mt-1 text-xs text-muted-ink">В демо публикация сохраняется только визуально</p></div>
      <button type="submit" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-ink px-6 text-sm font-semibold text-inverse-text"><Send size={16} aria-hidden="true" />Опубликовать</button>
      {published ? <p className="text-sm font-semibold text-accent" role="status">Готово — в рабочей версии публикация появится в общей ленте.</p> : null}
    </form>
  );
}
