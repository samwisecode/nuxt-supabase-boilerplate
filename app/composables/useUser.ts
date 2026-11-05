/**
 * Returns the shared state for the signed-in user, or `null` if signed out.
 *
 * The auth route middleware keeps this in sync with the server. Use it to display
 * user details. Server routes must still check `event.context.user`.
 *
 * @returns A ref holding the current user.
 *
 * @example
 * ```vue
 * <script setup lang="ts">
 * const user = useUser()
 * </script>
 *
 * <template>
 *   <p v-if="user">Signed in as {{ user.email }}</p>
 * </template>
 * ```
 */
export const useUser = () => useState<AuthUser | null>('user', () => null)
