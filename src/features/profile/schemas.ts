import { z } from "zod";

export const profileUpdateSchema = z.object({
  displayName: z.string().trim().max(80, "Имя слишком длинное.").optional().or(z.literal("")),
  bio: z.string().trim().max(500, "Описание слишком длинное.").optional().or(z.literal("")),
  websiteUrl: z.union([z.url("Введите корректную ссылку."), z.literal("")]).optional(),
  location: z.string().trim().max(120, "Локация слишком длинная.").optional().or(z.literal("")),
});

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;
