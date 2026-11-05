import { createServerClient } from '@supabase/ssr'
import type { SupabaseClient, User } from '@supabase/supabase-js'
import type { H3Event } from 'h3'

/**
 * Checks whether the Supabase URL and key are both set in private runtime config.
 *
 * @param event - The current request event.
 * @returns `true` if both values are set, otherwise `false`.
 *
 * @example
 * ```ts
 * export default defineEventHandler((event) => ({
 *   supabase: isSupabaseConfigured(event) ? 'configured' : 'missing',
 * }))
 * ```
 */
export function isSupabaseConfigured(event: H3Event) {
  const { supabaseUrl, supabaseKey } = useRuntimeConfig(event)
  return Boolean(supabaseUrl && supabaseKey)
}

/**
 * Returns the Supabase client for the current request. This is the single entry
 * point to Supabase and must only be used on the server.
 *
 * The client is cached on the event, so a refreshed session is not used twice.
 * It acts as the signed-in user, so Row Level Security policies still apply.
 *
 * @param event - The current request event.
 * @returns The Supabase client for this request.
 * @throws A 503 error if Supabase is not configured.
 *
 * @example
 * ```ts
 * export default defineEventHandler(async (event) => {
 *   const { data, error } = await useSupabase(event).from('notes').select()
 *   if (error) throw createError({ statusCode: 500, message: 'Could not load notes.' })
 *   return data
 * })
 * ```
 */
export function useSupabase(event: H3Event): SupabaseClient {
  if (event.context.supabase) return event.context.supabase

  if (!isSupabaseConfigured(event)) {
    throw createError({ statusCode: 503, message: 'Supabase is not configured.' })
  }

  const { supabaseUrl, supabaseKey } = useRuntimeConfig(event)
  const client = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll: () =>
        Object.entries(parseCookies(event)).map(([name, value]) => ({ name, value })),
      setAll: (cookies, headers) => {
        for (const { name, value, options } of cookies) {
          // HttpOnly keeps session tokens out of reach of browser scripts.
          setCookie(event, name, value, {
            ...options,
            httpOnly: true,
            secure: !import.meta.dev,
          })
        }
        setHeaders(event, headers)
      },
    },
  })

  event.context.supabase = client
  return client
}

/**
 * Reduces a Supabase user to the fields that are safe to send to the browser.
 *
 * @param user - The full user returned by Supabase.
 * @returns The user's `id` and `email`, with `email` set to `null` if absent.
 *
 * @example
 * ```ts
 * const { data } = await useSupabase(event).auth.getUser()
 * if (data.user) event.context.user = toAuthUser(data.user)
 * ```
 */
export function toAuthUser(user: User): AuthUser {
  return { id: user.id, email: user.email ?? null }
}

/**
 * Converts a Supabase auth error into an HTTP error to throw from a route.
 *
 * 4xx errors, such as bad credentials, keep their status and message. Anything
 * else becomes a generic 502, so upstream details are not exposed to the browser.
 *
 * @param error - The error returned by a Supabase auth call.
 * @returns An error for the route to throw.
 *
 * @example
 * ```ts
 * const { error } = await useSupabase(event).auth.signOut()
 * if (error) throw supabaseError(error)
 * ```
 */
export function supabaseError(error: { status?: number, message: string }) {
  const status = error.status ?? 0
  return status >= 400 && status < 500
    ? createError({ statusCode: status, message: error.message })
    : createError({ statusCode: 502, message: 'Could not reach the auth service.' })
}

/**
 * Reads and validates an email and password from the JSON request body.
 *
 * @param event - The current request event.
 * @returns The non-empty `email` and `password` strings.
 * @throws A 400 error if either value is missing, empty, or not a string.
 *
 * @example
 * ```ts
 * export default defineEventHandler(async (event) => {
 *   const credentials = await readCredentials(event)
 *   const { data, error } = await useSupabase(event).auth.signInWithPassword(credentials)
 *   if (error) throw supabaseError(error)
 *   return { user: toAuthUser(data.user) }
 * })
 * ```
 */
export async function readCredentials(event: H3Event) {
  const body = await readBody(event)
  const email = body?.email
  const password = body?.password
  if (typeof email !== 'string' || !email || typeof password !== 'string' || !password) {
    throw createError({ statusCode: 400, message: 'Email and password are required.' })
  }
  return { email, password }
}
