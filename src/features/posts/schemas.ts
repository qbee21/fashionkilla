import { z } from "zod";

export const createPostSchema = z.object({
  caption: z.string().trim().max(2200, "Подпись не может быть длиннее 2200 символов."),
  mediaIds: z.array(z.uuid()).min(1, "Добавьте хотя бы одно изображение.").max(10, "В публикации может быть не более 10 изображений."),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;
