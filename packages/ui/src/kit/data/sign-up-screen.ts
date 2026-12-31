import type { ScreenAnswer } from 'touchmade/parts/use-screen-send'

export interface NewAccount {
  name: string
  email: string
  password: string
}

// A sample that knows one account. Ask your own server here. Give back nothing
// when it worked, or the problem to show on the screen.
export async function signUp({ email }: NewAccount): Promise<ScreenAnswer> {
  if (email == 'noa@example.com') {
    return { field: 'email', message: 'This email already has an account.' }
  }
}
