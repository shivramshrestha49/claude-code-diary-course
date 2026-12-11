import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { format } from "date-fns";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getWorkout } from "@/data/workouts";
import { EditWorkoutForm } from "./edit-workout-form";

// startedAt is stored as UTC midnight; shift so local formatting shows that day.
const utcDay = (date: Date) =>
  new Date(date.getTime() + date.getTimezoneOffset() * 60_000);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function EditWorkoutContent({
  params,
}: {
  params: PageProps<"/dashboard/workout/[workoutId]">["params"];
}) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { workoutId } = await params;
  if (!UUID.test(workoutId)) notFound();

  const workout = await getWorkout(workoutId);
  if (!workout) notFound();

  return (
    <EditWorkoutForm
      workoutId={workout.id}
      initialName={workout.name}
      initialDate={format(utcDay(workout.startedAt), "yyyy-MM-dd")}
    />
  );
}

export default function EditWorkoutPage({
  params,
}: PageProps<"/dashboard/workout/[workoutId]">) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <Card>
        <CardHeader>
          <CardTitle>Edit workout</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
            <EditWorkoutContent params={params} />
          </Suspense>
        </CardContent>
      </Card>
    </main>
  );
}
