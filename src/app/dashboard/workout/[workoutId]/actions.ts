"use server";

import { isValid, parseISO } from "date-fns";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { updateWorkout } from "@/data/workouts";

const updateWorkoutSchema = z.object({
  workoutId: z.string().uuid(),
  name: z.string().trim().min(1).max(100),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((value) => isValid(parseISO(value))),
});

export async function updateWorkoutAction(
  params: z.infer<typeof updateWorkoutSchema>,
) {
  const { workoutId, ...input } = updateWorkoutSchema.parse(params);
  const workout = await updateWorkout(workoutId, input);
  if (!workout) throw new Error("Workout not found");

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/workout/${workoutId}`);
  return { date: input.date };
}
