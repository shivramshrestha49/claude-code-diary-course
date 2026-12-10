import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { workouts } from "@/db/schema";

/**
 * The signed in user's workouts that started on the given day (`yyyy-MM-dd`).
 */
export async function getWorkoutsByDate(date: string) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  // started_at is a timezone-less timestamp stored as UTC: [day, next day).
  const start = new Date(`${date}T00:00:00Z`);
  const end = new Date(start.getTime() + 24 * 60 * 60 * 1000);

  return db.query.workouts.findMany({
    where: { userId, startedAt: { gte: start, lt: end } },
    orderBy: { startedAt: "asc" },
    with: {
      workoutExercises: {
        orderBy: { order: "asc" },
        with: { exercise: true, sets: { orderBy: { setNumber: "asc" } } },
      },
    },
  });
}

/**
 * Creates a workout for the signed in user. `date` is `yyyy-MM-dd`; it is
 * stored as midnight UTC so it matches how `getWorkoutsByDate` reads days.
 */
export async function createWorkout(input: { name: string; date: string }) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const [workout] = await db
    .insert(workouts)
    .values({
      userId,
      name: input.name,
      startedAt: new Date(`${input.date}T00:00:00Z`),
    })
    .returning();
  return workout;
}
