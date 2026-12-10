"use server";

import { isValid, parseISO } from "date-fns";
import { z } from "zod";
import { createWorkout } from "@/data/workouts";

const createWorkoutSchema = z.object({
  name: z.string().trim().min(1).max(100),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((value) => isValid(parseISO(value))),
});

export async function createWorkoutAction(
  params: z.infer<typeof createWorkoutSchema>,
) {
  const input = createWorkoutSchema.parse(params);
  await createWorkout(input);
  return { date: input.date };
}
