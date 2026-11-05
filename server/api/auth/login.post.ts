/**
 * `POST /api/auth/login`: signs in with an email and password, and sets the
 * session cookies on the response.
 *
 * @param event - The current request event, with `email` and `password` in the JSON body.
 * @returns The signed-in user.
 * @throws A 400 error if the fields are invalid, Supabase's own 4xx error if it
 * rejects the sign-in, or a 502 error if Supabase fails.
 *
 * @example
 * ```ts
 * const { user } = await $fetch('/api/auth/login', {
 *   method: 'POST',
 *   body: { email: 'ada@example.com', password: 'correct-horse-battery' },
 * })
 * ```
 */
export default defineEventHandler(async (event): Promise<{ user: AuthUser }> => {
  const credentials = await readCredentials(event)
  const { data, error } = await useSupabase(event).auth.signInWithPassword(credentials)
  if (error) throw supabaseError(error)
  return { user: toAuthUser(data.user) }
})
