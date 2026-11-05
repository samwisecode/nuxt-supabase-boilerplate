/**
 * `POST /api/auth/signup`: creates an account. The confirmation email links
 * back to `/auth/confirm`.
 *
 * @param event - The current request event, with `email` and `password` in the JSON body.
 * @returns The new user if a session was created, or `null` if the user must
 * confirm their email first.
 * @throws A 400 error if the fields are invalid, Supabase's own 4xx error if it
 * rejects the sign-up, or a 502 error if Supabase fails.
 *
 * @example
 * ```ts
 * const { user } = await $fetch('/api/auth/signup', {
 *   method: 'POST',
 *   body: { email: 'ada@example.com', password: 'correct-horse-battery' },
 * })
 * if (!user) console.log('Check your email to confirm your account.')
 * ```
 */
export default defineEventHandler(async (event): Promise<{ user: AuthUser | null }> => {
  const credentials = await readCredentials(event)
  const { data, error } = await useSupabase(event).auth.signUp({
    ...credentials,
    options: { emailRedirectTo: `${getRequestURL(event).origin}/auth/confirm` },
  })
  if (error) throw supabaseError(error)
  // No session means the user must confirm their email first.
  return { user: data.session && data.user ? toAuthUser(data.user) : null }
})
