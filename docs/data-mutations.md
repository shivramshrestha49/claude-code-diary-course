# Data Mutations Standards

These standards apply to all data mutations (create, update, delete) in this project. **They are mandatory.**

## 1. Mutations go through helpers in `src/data/`

- **Every database mutation MUST be a helper function in the `src/data/` directory.**
- Helpers MUST wrap `db` calls using **Drizzle ORM** (`db` from `@/db`).
- **DO NOT USE RAW SQL.** This includes `db.execute()`, the `sql` template tag and the Neon client's own query functions.
- Server actions never import `db` or write to it directly. They call `src/data/` helpers.
- Helpers get the user ID from Clerk's `auth()` themselves and filter every write by it, as described in `docs/data-fetching.md` and `docs/auth.md`. Never accept a user ID as an argument.

## 2. Mutations are done via server actions in `actions.ts`

- **ALL data mutations MUST be done via server actions.**
- Server actions MUST live in a **colocated file named `actions.ts`**, next to the route or component that uses them (e.g. `src/app/dashboard/actions.ts`).
- Every `actions.ts` file starts with the `"use server"` directive.
- Do NOT mutate data from route handlers (`route.ts`), client components, `src/proxy.ts`, or anywhere else.

## 3. Server action parameters are typed, never `FormData`

- **All server action parameters MUST be explicitly typed.**
- **Do NOT use the `FormData` type** for parameters. Pass plain typed objects or values instead, and call the action from a client component event handler or `useTransition`.
- Do not use `any`. Derive the parameter type from the zod schema (`z.infer`).

## 4. Validate every argument with zod

- **ALL server actions MUST validate their arguments with [zod](https://zod.dev) before doing anything else.**
- Define a zod schema for each action's input and `parse` / `safeParse` the arguments at the top of the action. TypeScript types alone are not validation, because server actions are public endpoints and can be called with anything.
- Only pass validated data on to the `src/data/` helpers.
- IDs and dates are untrusted input too. Validate their format (e.g. `z.string().uuid()`, a date regex).

## 5. Auth

- Server actions MUST verify the user (see `docs/auth.md`). The `src/data/` helper does this through `auth()`, and the action should surface an error when the user is not signed in.
- Never trust the client to say who the user is.

## 6. No `redirect()` in server actions

- **Do NOT call `redirect()` (from `next/navigation`) inside a server action.**
- Redirects MUST be done **client side**, after the call to the server action resolves, e.g. with `router.push()` from `useRouter()`.
- If the client needs something to build the destination (e.g. a date or a new record ID), the action returns it.

## 7. Revalidation

- After a successful mutation, refresh the affected data (e.g. `revalidatePath` / `revalidateTag`). Read the relevant guide in `node_modules/next/dist/docs/` first, since this project has `cacheComponents` enabled.

## Example

```ts
// src/data/workouts.ts
import { auth } from "@clerk/nextjs/server";
import { db } from "@/db";
import { workouts } from "@/db/schema";

export async function createWorkout(input: { name: string; date: string }) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const [workout] = await db
    .insert(workouts)
    .values({ ...input, userId }) // userId always comes from auth()
    .returning();
  return workout;
}
```

```ts
// src/app/dashboard/actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createWorkout } from "@/data/workouts";

const createWorkoutSchema = z.object({
  name: z.string().min(1).max(100),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export async function createWorkoutAction(
  params: z.infer<typeof createWorkoutSchema>,
) {
  const input = createWorkoutSchema.parse(params);
  const workout = await createWorkout(input);
  revalidatePath("/dashboard");
  return workout; // the client redirects after this resolves
}
```

```tsx
// In a client component
const workout = await createWorkoutAction({ name, date });
router.push(`/dashboard?date=${date}`);
```
