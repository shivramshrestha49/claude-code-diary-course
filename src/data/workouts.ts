import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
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

/**
 * A single workout of the signed in user, or `undefined` when it does not
 * exist or belongs to someone else.
 */
export async function getWorkout(workoutId: string) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  return db.query.workouts.findFirst({
    where: { id: workoutId, userId },
  });
}

/**
 * Updates the name and day (`yyyy-MM-dd`) of one of the signed in user's
 * workouts. Returns `undefined` when no such workout exists for the user.
 */
export async function updateWorkout(
  workoutId: string,
  input: { name: string; date: string },
) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const [workout] = await db
    .update(workouts)
    .set({
      name: input.name,
      startedAt: new Date(`${input.date}T00:00:00Z`),
    })
    .where(and(eq(workouts.id, workoutId), eq(workouts.userId, userId)))
    .returning();
  return workout;
}
