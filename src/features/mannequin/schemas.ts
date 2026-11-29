import { z } from "zod";

export const mannequinBuilds = ["slim", "lean", "average", "athletic", "solid", "full"] as const;
export const mannequinSexes = ["female", "male"] as const;

const optionalMeasurement = z.coerce.number().finite().min(45).max(200).optional();

export const mannequinInputSchema = z.object({
  sex: z.enum(mannequinSexes),
  heightCm: z.coerce.number().finite().min(130, "Рост должен быть от 130 до 230 см.").max(230, "Рост должен быть от 130 до 230 см."),
  weightKg: z.coerce.number().finite().min(35, "Вес должен быть от 35 до 250 кг.").max(250, "Вес должен быть от 35 до 250 кг."),
  build: z.enum(mannequinBuilds),
  bodyFatPercent: z.coerce.number().finite().min(3, "Укажите значение от 3 до 60%.").max(60, "Укажите значение от 3 до 60%.").optional(),
  chestCm: optionalMeasurement,
  waistCm: optionalMeasurement,
  hipsCm: optionalMeasurement,
  shouldersCm: z.coerce.number().finite().min(25).max(80).optional(),
});

export type MannequinInput = z.infer<typeof mannequinInputSchema>;
export type MannequinBuild = (typeof mannequinBuilds)[number];
export type MannequinSex = (typeof mannequinSexes)[number];
