<script setup lang="ts">
const user = useUser()

/**
 * Ends the session on the server, clears the local user, and redirects to `/login`.
 *
 * @example
 * ```ts
 * await signOut()
 * ```
 */
async function signOut() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  user.value = null
  await navigateTo('/login')
}
</script>

<template>
  <main class="flex min-h-svh items-center justify-center p-4">
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Dashboard</CardTitle>
        <CardDescription>
          This route is protected. Signed in as {{ user?.email }}.
        </CardDescription>
      </CardHeader>
      <CardFooter>
        <Button variant="outline" @click="signOut">Sign out</Button>
      </CardFooter>
    </Card>
  </main>
</template>
