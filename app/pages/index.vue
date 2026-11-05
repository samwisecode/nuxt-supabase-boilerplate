<script setup lang="ts">
const user = useUser()
</script>

<template>
  <main class="flex min-h-svh items-center justify-center p-4">
    <Card class="w-full max-w-md">
      <CardHeader>
        <CardTitle>Nuxt 4 + shadcn-vue + Supabase</CardTitle>
        <CardDescription>
          {{ user ? `Signed in as ${user.email}` : 'You are not signed in.' }}
        </CardDescription>
      </CardHeader>
      <CardFooter>
        <Button as-child>
          <NuxtLink :to="user ? '/dashboard' : '/login'">
            {{ user ? 'Go to dashboard' : 'Sign in' }}
          </NuxtLink>
        </Button>
      </CardFooter>
    </Card>
  </main>
</template>
