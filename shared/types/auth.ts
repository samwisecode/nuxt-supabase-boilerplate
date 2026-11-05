/** The only user data sent to the browser. Never add tokens here. */
export interface AuthUser {
  id: string
  email: string | null
}
