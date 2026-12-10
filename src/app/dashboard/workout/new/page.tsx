import { redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { NewWorkoutForm } from "./new-workout-form";

async function NewWorkoutContent() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  return <NewWorkoutForm />;
}

export default function NewWorkoutPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <Card>
        <CardHeader>
          <CardTitle>New workout</CardTitle>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<p className="text-muted-foreground">Loading…</p>}>
            <NewWorkoutContent />
          </Suspense>
        </CardContent>
      </Card>
    </main>
  );
}
