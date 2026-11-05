<script setup lang="ts">
const route = useRoute()
const user = useUser()

const email = ref('')
const password = ref('')
const error = ref(
  route.query.error === 'confirmation_failed'
    ? 'That confirmation link is invalid or has expired.'
    : '',
)
const message = ref('')
const loading = ref(false)

/**
 * Sends the form's email and password to a server auth route. Redirects to
 * `/dashboard` if a session is created, and otherwise shows a message or error.
 *
 * @param path - The auth route to call.
 *
 * @example
 * ```ts
 * await submit('/api/auth/login')
 * ```
 */
async function submit(path: '/api/auth/login' | '/api/auth/signup') {
  loading.value = true
  error.value = ''
  message.value = ''
  try {
    const result = await $fetch<{ user: AuthUser | null }>(path, {
      method: 'POST',
      body: { email: email.value, password: password.value },
    })
    user.value = result.user
    if (result.user) await navigateTo('/dashboard')
    else message.value = 'Check your email to confirm your account.'
  }
  catch (e) {
    error.value = (e as { data?: { message?: string } }).data?.message ?? 'Something went wrong.'
  }
  finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="flex min-h-svh items-center justify-center p-4">
    <Card class="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Sign in</CardTitle>
        <CardDescription>Use your email and password.</CardDescription>
      </CardHeader>
      <form @submit.prevent="submit('/api/auth/login')">
        <CardContent class="grid gap-4">
          <div class="grid gap-2">
            <Label for="email">Email</Label>
            <Input id="email" v-model="email" type="email" autocomplete="email" required />
          </div>
          <div class="grid gap-2">
            <Label for="password">Password</Label>
            <Input
              id="password"
              v-model="password"
              type="password"
              autocomplete="current-password"
              required
            />
          </div>
          <p v-if="error" role="alert" class="text-sm text-destructive">{{ error }}</p>
          <p v-if="message" role="status" class="text-sm text-muted-foreground">{{ message }}</p>
        </CardContent>
        <CardFooter class="mt-4 flex gap-2">
          <Button type="submit" :disabled="loading">Sign in</Button>
          <Button
            type="button"
            variant="outline"
            :disabled="loading"
            @click="submit('/api/auth/signup')"
          >
            Sign up
          </Button>
        </CardFooter>
      </form>
    </Card>
  </main>
</template>
