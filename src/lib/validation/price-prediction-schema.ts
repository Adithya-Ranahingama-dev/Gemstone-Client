import { z } from "zod";

const positiveNumberFromInput = (message: string) =>
  z
    .string()
    .trim()
    .min(1, message)
    .refine((value) => {
      const parsed = Number(value);
      return Number.isFinite(parsed) && parsed > 0;
    }, message)
    .transform((value) => Number(value));

const optionalPositiveNumberFromInput = (message: string) =>
  z
    .string()
    .trim()
    .transform((value) => (value === "" ? undefined : value))
    .refine((value) => {
      if (value === undefined) {
        return true;
      }

      const parsed = Number(value);
      return Number.isFinite(parsed) && parsed > 0;
    }, message)
    .transform((value) => (value === undefined ? undefined : Number(value)));

export const pricePredictionSchema = z
  .object({
    gemType: z.string().trim().min(1, "Please provide gem type."),
    color: z.string().trim().min(1, "Please provide color."),
    clarity: z.string().trim().min(1, "Please provide clarity."),
    origin: z.string().trim().min(1, "Please provide origin."),
    shape: z.string().trim().min(1, "Please provide the gemstone shape."),
    enhancements: z
      .string()
      .trim()
      .min(1, "Please provide enhancements information."),
    lengthMm: positiveNumberFromInput("Please provide a valid length in mm."),
    widthMm: positiveNumberFromInput("Please provide a valid width in mm."),
    heightMm: optionalPositiveNumberFromInput(
      "Please provide a valid height in mm.",
    ),
    weightCt: positiveNumberFromInput(
      "Please provide a valid weight in carats.",
    ),
    isHeightMissing: z.boolean(),
  })
  .superRefine((values, context) => {
    if (!values.isHeightMissing && values.heightMm === undefined) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["heightMm"],
        message: "Please provide a valid height in mm.",
      });
    }
  });

export type PricePredictionFormValues = z.infer<typeof pricePredictionSchema>;
