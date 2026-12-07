"use client";

import { useState, useSyncExternalStore } from "react";
import { format, startOfToday } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

// Placeholder data until data fetching is added.
const workouts = [
  {
    id: "1",
    name: "Push Day",
    exercises: [
      { name: "Bench Press", sets: ["60 kg × 10", "70 kg × 8", "80 kg × 6"] },
      { name: "Overhead Press", sets: ["40 kg × 10", "45 kg × 8"] },
    ],
  },
  {
    id: "2",
    name: "Pull Day",
    exercises: [
      { name: "Deadlift", sets: ["100 kg × 5", "120 kg × 5"] },
      { name: "Barbell Row", sets: ["60 kg × 10", "65 kg × 8"] },
    ],
  },
];

const subscribe = () => () => {};

export default function DashboardPage() {
  // "Today" is only known in the browser, so it is null while prerendering.
  const today = useSyncExternalStore(
    subscribe,
    () => startOfToday().getTime(),
    () => null,
  );
  const [selected, setSelected] = useState<Date>();
  const [open, setOpen] = useState(false);
  const date = selected ?? (today === null ? undefined : new Date(today));
  const formattedDate = date ? format(date, "do MMM yyyy") : "";

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={<Button variant="outline" className="w-48 justify-start" />}
        >
          <CalendarIcon />
          {formattedDate || "Pick a date"}
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <Calendar
            mode="single"
            required
            selected={date}
            defaultMonth={date}
            onSelect={(value) => {
              setSelected(value);
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">
          Workouts{formattedDate && ` for ${formattedDate}`}
        </h2>
        {workouts.map((workout) => (
          <Card key={workout.id}>
            <CardHeader>
              <CardTitle>{workout.name}</CardTitle>
              <CardDescription>
                {workout.exercises.length} exercises
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {workout.exercises.map((exercise) => (
                <div key={exercise.name}>
                  <h3 className="font-medium">{exercise.name}</h3>
                  <p className="text-muted-foreground">
                    {exercise.sets.join(", ")}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </section>
    </main>
  );
}
