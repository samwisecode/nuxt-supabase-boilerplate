/**
 * `GET /api/auth/user`: returns the signed-in user, or `null` if signed out.
 *
 * @param event - The current request event.
 * @returns The current user, without any tokens.
 *
 * @example
 * ```ts
 * const { user } = await $fetch('/api/auth/user')
 * ```
 */
export default defineEventHandler((event): { user: AuthUser | null } => ({
  user: event.context.user,
}))
