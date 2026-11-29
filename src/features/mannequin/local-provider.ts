import type { MannequinInput } from "./schemas";

/**
 * Stable, provider-neutral shape coefficients for the interactive local preview.
 * The same interface will be used by the server-side GLB worker when it is added.
 */
export type LocalMannequinShape = {
  height: number;
  mass: number;
  shoulderWidth: number;
  chestWidth: number;
  waistWidth: number;
  hipWidth: number;
  limbWidth: number;
  sex: MannequinInput["sex"];
};

const buildScale = {
  slim: { mass: -0.22, shoulder: -0.03, waist: -0.09, hip: -0.05 },
  lean: { mass: -0.1, shoulder: -0.015, waist: -0.045, hip: -0.02 },
  average: { mass: 0, shoulder: 0, waist: 0, hip: 0 },
  athletic: { mass: 0.05, shoulder: 0.09, waist: -0.035, hip: 0.015 },
  solid: { mass: 0.14, shoulder: 0.04, waist: 0.075, hip: 0.06 },
  full: { mass: 0.28, shoulder: 0.02, waist: 0.16, hip: 0.13 },
} as const;

function normalise(measurement: number | undefined, baseline: number, range: number) {
  return measurement === undefined ? 0 : Math.max(-0.22, Math.min(0.22, (measurement - baseline) / range));
}

export function toLocalMannequinShape(input: MannequinInput): LocalMannequinShape {
  const build = buildScale[input.build];
  const sexBase = input.sex === "female" ? { chest: 0.97, hip: 1.12, shoulder: 0.92 } : { chest: 1.05, hip: 0.96, shoulder: 1.06 };
  const height = input.heightCm / 175;
  const bmi = input.weightKg / Math.pow(input.heightCm / 100, 2);
  const bmiMass = Math.max(-0.18, Math.min(0.2, (bmi - 22) / 48));
  const fatMass = input.bodyFatPercent === undefined ? 0 : Math.max(-0.08, Math.min(0.15, (input.bodyFatPercent - 18) / 100));
  const mass = build.mass + bmiMass + fatMass;

  return {
    height,
    mass,
    shoulderWidth: sexBase.shoulder * (1 + build.shoulder + normalise(input.shouldersCm, 43, 78)),
    chestWidth: sexBase.chest * (1 + mass * 0.42 + normalise(input.chestCm, input.sex === "female" ? 91 : 100, 210)),
    waistWidth: 1 + mass * 0.57 + build.waist + normalise(input.waistCm, input.sex === "female" ? 74 : 86, 180),
    hipWidth: sexBase.hip * (1 + mass * 0.4 + build.hip + normalise(input.hipsCm, input.sex === "female" ? 100 : 98, 205)),
    limbWidth: 1 + mass * 0.42,
    sex: input.sex,
  };
}
