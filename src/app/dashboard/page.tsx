import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { format, isValid, parseISO } from "date-fns";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getWorkoutsByDate } from "@/data/workouts";
import { DatePicker } from "./date-picker";

async function DashboardContent({
  searchParams,
}: {
  searchParams: PageProps<"/dashboard">["searchParams"];
}) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { date: raw } = await searchParams;
  const date =
    typeof raw === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(raw) &&
    isValid(parseISO(raw))
      ? raw
      : undefined;

  // Without a valid date the picker redirects to today.
  if (!date) return <DatePicker />;

  const workouts = await getWorkoutsByDate(date);

  return (
    <>
      <DatePicker date={date} />
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">
          Workouts for {format(parseISO(date), "do MMM yyyy")}
        </h2>
        {workouts.length === 0 && (
          <Card>
            <CardContent className="text-muted-foreground">
              No workouts logged on this date.
            </CardContent>
          </Card>
        )}
        {workouts.map((workout) => (
          <Card key={workout.id}>
            <CardHeader>
              <CardTitle>{workout.name}</CardTitle>
              <CardDescription>
                Exercises: {workout.workoutExercises.length}
              </CardDescription>
              <CardAction>
                <Button
                  variant="outline"
                  size="sm"
                  nativeButton={false}
                  render={<Link href={`/dashboard/workout/${workout.id}`} />}
                >
                  Edit
                </Button>
              </CardAction>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {workout.workoutExercises.map((workoutExercise) => (
                <div key={workoutExercise.id}>
                  <h3 className="font-medium">
                    {workoutExercise.exercise?.name}
                  </h3>
                  <p className="text-muted-foreground">
                    {workoutExercise.sets
                      .map(
                        (set) =>
                          `${set.weight === null ? "–" : Number(set.weight)} kg × ${set.reps ?? "–"}`,
                      )
                      .join(", ")}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </section>
    </>
  );
}

export default function DashboardPage({
  searchParams,
}: PageProps<"/dashboard">) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
        <DashboardContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
