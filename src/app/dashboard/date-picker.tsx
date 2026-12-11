"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { format, parseISO, startOfToday } from "date-fns";
import { CalendarIcon, Loader2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const toHref = (date: Date) => `/dashboard?date=${format(date, "yyyy-MM-dd")}`;

export function DatePicker({ date }: { date?: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const selected = date ? parseISO(date) : undefined;

  // No date in the URL: default to today in the user's timezone.
  useEffect(() => {
    if (!date) router.replace(toHref(startOfToday()));
  }, [date, router]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={<Button variant="outline" className="w-48 justify-start" />}
      >
        {isPending ? <Loader2Icon className="animate-spin" /> : <CalendarIcon />}
        {isPending
          ? "Loading…"
          : selected
            ? format(selected, "do MMM yyyy")
            : "Pick a date"}
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          key={date}
          mode="single"
          required
          selected={selected}
          defaultMonth={selected}
          onSelect={(value) => {
            setOpen(false);
            startTransition(() => router.push(toHref(value)));
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
