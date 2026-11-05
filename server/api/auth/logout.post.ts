/**
 * `POST /api/auth/logout`: ends the session and clears the session cookies.
 *
 * @param event - The current request event.
 * @returns `{ ok: true }` on success.
 * @throws Supabase's own 4xx error if it rejects the request, or a 502 error if
 * Supabase fails.
 *
 * @example
 * ```ts
 * await $fetch('/api/auth/logout', { method: 'POST' })
 * ```
 */
export default defineEventHandler(async (event) => {
  const { error } = await useSupabase(event).auth.signOut()
  if (error) throw supabaseError(error)
  return { ok: true }
})
