const publicRoutes = ['/', '/login']

/**
 * Guards every page navigation. Signed-out users are sent from protected pages
 * to `/login`, and signed-in users are sent from `/login` to `/dashboard`.
 *
 * On the server, the user comes from `event.context.user`. In the browser,
 * protected routes recheck the session through `/api/auth/user`. This only guards
 * pages, so API routes must do their own checks.
 *
 * @param to - The route being navigated to.
 * @returns A redirect if the route is not allowed, otherwise nothing.
 *
 * @example
 * ```ts
 * // Runs automatically. To make a page public, add it to `publicRoutes`.
 * const publicRoutes = ['/', '/login', '/pricing']
 * ```
 */
export default defineNuxtRouteMiddleware(async (to) => {
  const nuxtApp = useNuxtApp()
  if (import.meta.client && nuxtApp.isHydrating && nuxtApp.payload.serverRendered) return

  const user = useUser()
  const isPublic = publicRoutes.includes(to.path)

  if (import.meta.server) {
    user.value = useRequestEvent()?.context.user ?? null
  }
  else if (!isPublic) {
    // Recheck with the server, as the session may have ended since page load.
    const result = await $fetch('/api/auth/user').catch(() => null)
    user.value = result?.user ?? null
  }

  if (!user.value && !isPublic) return navigateTo('/login')
  if (user.value && to.path === '/login') return navigateTo('/dashboard')
})
