import { z } from "zod";

export const signInSchema = z.object({
  email: z.email("Введите корректный email."),
  password: z.string().min(8, "Пароль должен содержать не менее 8 символов.").max(128),
});

export const signUpSchema = signInSchema.extend({
  username: z.string().trim().min(3, "Имя пользователя должно содержать не менее 3 символов.").max(30).regex(/^[a-zA-Z0-9_]+$/, "Используйте только латинские буквы, цифры и подчёркивание."),
});

export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
