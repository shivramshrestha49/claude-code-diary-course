# Data Fetching Standards

These standards apply to all data fetching in this project. **They are mandatory.**

## 1. Server components ONLY

**ALL data fetching MUST be done in server components.**

Data must NOT be fetched via:

- Route handlers (`route.ts`)
- Client components (`"use client"`), including `useEffect`, `fetch`, SWR, React Query and the like
- Server actions used to read data
- Proxy (`src/proxy.ts`)
- Any other way

If a client component needs data, a server component fetches it and passes it down as props. If interaction changes what is shown (e.g. picking a date), put that state in the URL (search params) so the server component can read it and fetch again.

This project has `cacheComponents` enabled, so read the relevant guide in `node_modules/next/dist/docs/` before writing data fetching code (e.g. request-time data needs a `<Suspense>` boundary).

## 2. Queries go through helpers in `src/data/`

- **Every database query MUST be a helper function in the `src/data/` directory.**
- Server components call these helpers. They never import `db` or query it directly.
- Helpers MUST use **Drizzle ORM** (`db` from `@/db`).
- **DO NOT USE RAW SQL.** This includes `db.execute()`, the `sql` template tag and the Neon client's own query functions.

## 3. Users can ONLY access their own data

**This is the most important rule. A logged in user MUST NEVER be able to read any other user's data.**

- Every helper that touches user data gets the user ID itself from Clerk's `auth()`.
- **Never** accept a user ID as an argument, or take one from the URL, search params, props or form data.
- If there is no signed in user, the helper must throw or redirect before running any query.
- Every query on user data MUST filter by that user ID, **including lookups by record ID**. A record ID from the URL is untrusted: filter by both the ID and the user ID.
- `workout_exercises` and `sets` have no `user_id` column. Access them only through their parent `workouts` row, filtered by user ID.
- `exercises` is a shared catalog with no owner, so it is the only table that does not need a user filter.

## Example

```ts
// src/data/workouts.ts
import { auth } from "@clerk/nextjs/server";
import { db } from "@/db";

export async function getWorkout(workoutId: string) {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  return db.query.workouts.findFirst({
    where: { id: workoutId, userId }, // always filter by userId
    with: {
      workoutExercises: { with: { exercise: true, sets: true } },
    },
  });
}
```

```tsx
// A server component
const workout = await getWorkout(id);
```
