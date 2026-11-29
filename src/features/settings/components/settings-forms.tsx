"use client";

import { useActionState } from "react";
import { updateNotifications, updatePrivacy, type SettingsFormState } from "../actions";
import { useLocale } from "@/features/i18n/provider";

const initialState: SettingsFormState = {};

export function PrivacySettingsForm({ settings }: { settings: { is_private: boolean; allow_messages_from: string } }) {
  const [state, formAction, pending] = useActionState(updatePrivacy, initialState);
  const { locale } = useLocale();
  const text = locale === "en" ? { privateLabel: "Private profile", privateDescription: "Only approved followers can see your posts.", messages: "Who can message you", everyone: "Everyone", followers: "Followers only", nobody: "Nobody", save: "Save", saving: "Saving..." } : { privateLabel: "Закрытый профиль", privateDescription: "Только одобренные подписчики смогут видеть публикации.", messages: "Кто может отправлять сообщения", everyone: "Все пользователи", followers: "Только подписчики", nobody: "Никто", save: "Сохранить", saving: "Сохраняем..." };
  return <form action={formAction} className="space-y-5">
    <input type="hidden" name="isPrivate" value="false" /><label className="flex items-start justify-between gap-5 rounded-xl border border-line bg-surface-secondary p-4"><span><span className="block text-sm font-semibold text-ink">{text.privateLabel}</span><span className="mt-1 block text-xs leading-5 text-muted-ink">{text.privateDescription}</span></span><input type="checkbox" name="isPrivate" value="true" defaultChecked={settings.is_private} className="mt-1 size-4 accent-accent" /></label>
    <label className="block text-sm font-semibold text-ink">{text.messages}<select name="allowMessagesFrom" defaultValue={settings.allow_messages_from} className="mt-2 block h-11 w-full rounded-lg border border-line bg-input-background px-3 text-sm font-normal text-ink outline-none focus:border-focus-ring"><option value="everyone">{text.everyone}</option><option value="followers">{text.followers}</option><option value="nobody">{text.nobody}</option></select></label>
    {state.error ? <p role="alert" className="text-sm text-danger">{state.error}</p> : null}{state.success ? <p role="status" className="text-sm text-accent">{state.success}</p> : null}
    <button type="submit" disabled={pending} className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent disabled:opacity-60">{pending ? text.saving : text.save}</button>
  </form>;
}

export function NotificationSettingsForm({ settings }: { settings: { notify_likes: boolean; notify_comments: boolean; notify_follows: boolean; notify_messages: boolean; notify_system: boolean } }) {
  const [state, formAction, pending] = useActionState(updateNotifications, initialState);
  const { locale } = useLocale();
  const labels = locale === "en" ? ["Likes", "Comments", "New followers", "Messages", "System notifications"] : ["Лайки", "Комментарии", "Новые подписчики", "Сообщения", "Системные уведомления"];
  const items = [{ name: "notifyLikes", label: labels[0], checked: settings.notify_likes }, { name: "notifyComments", label: labels[1], checked: settings.notify_comments }, { name: "notifyFollows", label: labels[2], checked: settings.notify_follows }, { name: "notifyMessages", label: labels[3], checked: settings.notify_messages }, { name: "notifySystem", label: labels[4], checked: settings.notify_system }];
  return <form action={formAction} className="space-y-3">{items.map((item) => <label key={item.name} className="flex items-center justify-between gap-4 rounded-xl border border-line bg-surface-secondary p-4 text-sm font-semibold text-ink"><span>{item.label}</span><span><input type="hidden" name={item.name} value="off" /><input type="checkbox" name={item.name} value="on" defaultChecked={item.checked} className="size-4 accent-accent" /></span></label>)}{state.error ? <p role="alert" className="pt-2 text-sm text-danger">{state.error}</p> : null}{state.success ? <p role="status" className="pt-2 text-sm text-accent">{state.success}</p> : null}<button type="submit" disabled={pending} className="mt-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent disabled:opacity-60">{pending ? (locale === "en" ? "Saving..." : "Сохраняем...") : (locale === "en" ? "Save" : "Сохранить")}</button></form>;
}
