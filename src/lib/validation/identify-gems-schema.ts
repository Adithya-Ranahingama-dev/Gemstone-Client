import { z } from "zod";

const acceptedImageTypes = [
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
] as const;

export const identifyGemsSchema = z.object({
  file: z
    .instanceof(File, { message: "Please choose an image before identifying." })
    .refine(
      (file) =>
        acceptedImageTypes.includes(
          file.type as (typeof acceptedImageTypes)[number],
        ),
      "Please upload a JPG, JPEG, PNG, or WEBP image.",
    ),
  topk: z
    .number()
    .int("Top matches must be a whole number.")
    .min(1, "Top matches must be at least 1.")
    .max(10, "Top matches cannot be greater than 10."),
});

export type IdentifyGemsFormValues = z.infer<typeof identifyGemsSchema>;
