# Server Components Standards

These standards apply to all server components (pages, layouts and any other async server component) in this project. **They are mandatory.**

## 1. `params` MUST be awaited

Since Next.js 15, `params` is a **Promise**, not a plain object. This project is on Next.js 15+ (currently 16.x), so this always applies.

- **ALWAYS `await params`** before reading any of its values.
- **NEVER** read properties directly off `params` (e.g. `params.workoutId`). That is the old, removed synchronous API and it will not work.
- The same applies to `searchParams`: it is a Promise and MUST be awaited too.
- Because the value is a Promise, type it as `Promise<...>`, or use the generated `PageProps` / `LayoutProps` helpers, which already do this.

```tsx
// src/app/dashboard/workout/[workoutId]/page.tsx

// Good: typed with the PageProps helper, awaited before use
export default async function Page({
  params,
}: PageProps<"/dashboard/workout/[workoutId]">) {
  const { workoutId } = await params;
  // ...
}

// Good: explicit Promise type
export default async function Page({
  params,
}: {
  params: Promise<{ workoutId: string }>;
}) {
  const { workoutId } = await params;
  // ...
}

// BAD: params is a Promise, so params.workoutId is undefined
export default async function Page({
  params,
}: {
  params: { workoutId: string };
}) {
  const { workoutId } = params;
}
```

## 2. Where to await

This project has `cacheComponents` enabled, so `params` and `searchParams` are request-time data.

- Do not await them in the page component itself. Pass the Promise down as a prop and `await` it in an async child component wrapped in `<Suspense>`, as the existing pages do.
- Type that prop as `PageProps<"/route">["params"]` (or `["searchParams"]`).

```tsx
async function Content({
  params,
}: {
  params: PageProps<"/dashboard/workout/[workoutId]">["params"];
}) {
  const { workoutId } = await params;
  // ...
}

export default function Page({
  params,
}: PageProps<"/dashboard/workout/[workoutId]">) {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <Content params={params} />
    </Suspense>
  );
}
```

## 3. Treat `params` as untrusted input

- Validate the format of every value (e.g. a UUID regex) before using it, and call `notFound()` when it is invalid.
- A record ID from `params` is never proof of access. Fetch through `src/data/` helpers, which filter by the signed in user. See `docs/data-fetching.md`.

## 4. Other rules for server components

- Server components fetch data only through `src/data/` helpers (`docs/data-fetching.md`).
- Pages that need a signed in user check `auth()` and `redirect("/sign-in")` (`docs/auth.md`).
- Do not add `"use client"` to a page or layout. Put interactive UI in a client component and pass it data as props.
- Before writing Next.js code, check the relevant guide in `node_modules/next/dist/docs/`.
