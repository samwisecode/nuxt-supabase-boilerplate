import { provideSSRWidth } from '@vueuse/core'

/**
 * Gives VueUse a default viewport width of 1024px during server rendering, which
 * helps avoid hydration errors in components that depend on screen size.
 *
 * @param nuxtApp - The Nuxt app instance.
 *
 * @example
 * ```ts
 * // Runs automatically. `useMediaQuery` can now resolve during server rendering.
 * import { useMediaQuery } from '@vueuse/core'
 *
 * const isDesktop = useMediaQuery('(min-width: 768px)')
 * ```
 */
export default defineNuxtPlugin((nuxtApp) => {
  provideSSRWidth(1024, nuxtApp.vueApp)
})
