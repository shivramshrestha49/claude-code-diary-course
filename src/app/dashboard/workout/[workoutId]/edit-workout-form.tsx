"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateWorkoutAction } from "./actions";

export function EditWorkoutForm({
  workoutId,
  initialName,
  initialDate,
}: {
  workoutId: string;
  initialName: string;
  initialDate: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [date, setDate] = useState(initialDate);
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        setError(undefined);
        startTransition(async () => {
          try {
            const result = await updateWorkoutAction({ workoutId, name, date });
            router.push(`/dashboard?date=${result.date}`);
          } catch {
            setError("Could not update the workout. Check the details and try again.");
          }
        });
      }}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          maxLength={100}
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="date">Date</Label>
        <Input
          id="date"
          type="date"
          value={date}
          onChange={(event) => setDate(event.target.value)}
          required
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={isPending}>
        {isPending && <Loader2Icon className="animate-spin" />}
        Save changes
      </Button>
    </form>
  );
}
