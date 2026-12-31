import type { ScreenAnswer } from 'touchmade/parts/use-screen-send'

interface TypedSignIn {
  email: string
  password: string
}

// A sample that lets everybody in. Ask your own server here. Give back nothing
// when it worked, or the problem to show on the screen.
export async function signIn({ password }: TypedSignIn): Promise<ScreenAnswer> {
  if (password == 'wrong') {
    return { field: 'password', message: 'This password is not right.' }
  }
}
