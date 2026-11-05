# nuxt-supabase-boilerplate

Nuxt 4 boilerplate with [shadcn-vue](https://www.shadcn-vue.com), Tailwind CSS 4, and server-side [Supabase](https://supabase.com) email and password auth.

## Rule: Supabase is server only

All Supabase calls go through the server, never directly from the client.

- Call Supabase only from `server/`, using `useSupabase(event)` from `server/utils/supabase.ts`.
- Pages call the app's own `/api` routes with `$fetch`.
- Keep credentials in private `runtimeConfig`, never under `public`.
- Do not import `@supabase/*` anywhere in `app/`.

## Setup

```bash
npm install
npm run dev
```

The app runs at http://localhost:3000. Without Supabase credentials, pages still load, but sign in and sign up return an error.

To connect Supabase:

1. Run `cp .env.example .env`, then add your project URL and publishable key.
2. In the Supabase dashboard, go to Authentication > URL Configuration and add `http://localhost:3000/auth/confirm` to the Redirect URLs. Sign-up confirmation links need it.

## Routes

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Landing page showing auth state |
| `/login` | Public | Email and password sign in and sign up |
| `/dashboard` | Signed in | Example protected page |
| `/auth/confirm` | Server | Exchanges email confirmation links for a session |
| `/api/auth/*` | Server | `login`, `signup`, `logout`, and `user` endpoints |

Pages redirect to `/login` when signed out unless they are listed in `publicRoutes` in `app/middleware/auth.global.ts`. That only guards pages, so API routes must check `event.context.user` themselves.

## Add a data endpoint

```ts
// server/api/notes.get.ts
export default defineEventHandler(async (event) => {
  if (!event.context.user) throw createError({ statusCode: 401, message: 'Sign in required.' })

  const { data, error } = await useSupabase(event).from('notes').select()
  if (error) throw createError({ statusCode: 500, message: 'Could not load notes.' })
  return data
})
```

## Add shadcn-vue components

```bash
npx shadcn-vue@latest add dialog
```

Components are installed to `app/components/ui` and auto-imported.

## Production build

```bash
npm run build
npm run preview
```
