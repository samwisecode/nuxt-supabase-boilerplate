import type { EmailOtpType } from '@supabase/supabase-js'

/**
 * `GET /auth/confirm`: exchanges an email confirmation link for a session.
 *
 * Accepts either `code`, or `token_hash` with `type`, in the query string.
 * Redirects to `/dashboard` on success, or to
 * `/login?error=confirmation_failed` if the link is invalid.
 *
 * @param event - The current request event.
 * @returns A redirect response.
 *
 * @example
 * ```text
 * GET /auth/confirm?code=abc123
 * GET /auth/confirm?token_hash=abc123&type=email
 * ```
 */
export default defineEventHandler(async (event) => {
  const { code, token_hash: tokenHash, type } = getQuery(event)
  const { auth } = useSupabase(event)

  let failed = true
  if (typeof code === 'string') {
    failed = Boolean((await auth.exchangeCodeForSession(code)).error)
  }
  else if (typeof tokenHash === 'string' && typeof type === 'string') {
    const result = await auth.verifyOtp({ token_hash: tokenHash, type: type as EmailOtpType })
    failed = Boolean(result.error)
  }

  return sendRedirect(event, failed ? '/login?error=confirmation_failed' : '/dashboard')
})
