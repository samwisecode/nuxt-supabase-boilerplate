/**
 * Resolves the signed-in user once per request and stores it on
 * `event.context.user`, or `null` if there is no valid session.
 *
 * Running here means a refreshed session's cookies are written to the response
 * the browser actually receives. Build assets are skipped, and Supabase is only
 * called when the request has an `sb-` cookie.
 *
 * @param event - The current request event.
 *
 * @example
 * ```ts
 * // Any later server route can read the result.
 * export default defineEventHandler((event) => {
 *   if (!event.context.user) throw createError({ statusCode: 401, message: 'Sign in required.' })
 *   return { email: event.context.user.email }
 * })
 * ```
 */
export default defineEventHandler(async (event) => {
  event.context.user = null

  if (event.path.startsWith('/_nuxt/') || event.path.startsWith('/__nuxt')) return
  if (!isSupabaseConfigured(event)) return

  const hasSession = Object.keys(parseCookies(event)).some(name => name.startsWith('sb-'))
  if (!hasSession) return

  const { data } = await useSupabase(event).auth.getUser()
  if (data.user) event.context.user = toAuthUser(data.user)
})
