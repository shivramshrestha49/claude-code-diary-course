# Auth Standards

These standards apply to everything to do with authentication and authorization in this project. **They are mandatory.**

## 1. Clerk is the ONLY auth provider

**This app uses [Clerk](https://clerk.com) (`@clerk/nextjs`) for all authentication.**

- Do NOT build custom auth: no hand-rolled sessions, JWTs, cookies, password handling, or login forms that bypass Clerk.
- Do NOT add another auth library (NextAuth/Auth.js, Better Auth, Neon Auth, Supabase Auth, etc.).
- Do NOT store passwords or credentials in our own database.
- Use Clerk's prebuilt components (`<SignIn>`, `<SignUp>`, `<SignInButton>`, `<SignUpButton>`, `<UserButton>`) rather than writing our own UI for these.
- Before writing Clerk code, check the Clerk docs / `clerk` skills for the current `@clerk/nextjs` API. Do not rely on memory of older versions.

## 2. Setup (already in place, do not duplicate)

- **`src/proxy.ts`** exports `clerkMiddleware()`. This Next.js version uses `proxy.ts`, not `middleware.ts`. Do not create a `middleware.ts`.
- **`src/app/layout.tsx`** wraps the app in `<ClerkProvider>` and renders the header sign-in / sign-up / user buttons using `<Show when="signed-in">` and `<Show when="signed-out">`.
- **`src/app/sign-in/[[...sign-in]]/page.tsx`** and **`src/app/sign-up/[[...sign-up]]/page.tsx`** render Clerk's `<SignIn>` and `<SignUp>`.
- Keys live in `.env.local` (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`). **Never commit them**, never hard-code them, and never expose the secret key to client code.

## 3. Getting the current user

- **Server code** (server components, `src/data/` helpers): `const { userId } = await auth()` from `@clerk/nextjs/server`. `auth()` is async, so always `await` it.
- **Client components** (only when truly needed for UI): Clerk hooks such as `useUser()` from `@clerk/nextjs`. Never use client-side auth state to make a security decision.
- The Clerk `userId` is the one and only user identifier in this app. Database `user_id` columns store it as-is.

## 4. Protecting routes and data

**Authorization is enforced where the data is read, not only at the route.**

- Every page that needs a signed-in user MUST check `auth()` and `redirect("/sign-in")` when there is no `userId`.
- Every `src/data/` helper that touches user data MUST call `auth()` itself and throw if there is no `userId`, then filter every query by that `userId`. See `docs/data-fetching.md`.
- `clerkMiddleware()` on its own does NOT protect routes. Do not rely on it as the only guard.
- Never accept a user ID from the URL, search params, props, or form data. Always take it from `auth()`.
- Server actions that mutate data MUST also call `auth()` and verify the user. Never trust the client.

## 5. Do and don't

| Do | Don't |
| --- | --- |
| `await auth()` in server code | Read the user from cookies or headers yourself |
| Redirect unauthenticated users to `/sign-in` | Render user data and hide it with CSS or client logic |
| Use `<Show when="signed-in">` / `<Show when="signed-out">` for conditional UI | Treat UI visibility as security |
| Keep secrets in `.env.local` | Commit or log keys, tokens, or session data |

## Example

```tsx
// A protected server component
import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";

export default async function Page() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  // ...call src/data/ helpers, which re-check auth() themselves
}
```
