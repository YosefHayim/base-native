import type { ScreenAnswer } from 'touchmade/parts/use-screen-send'

const SAMPLE_CODE = '123456'

let emailOfNewAccount = 'noa@example.com'

export function rememberEmail(email: string) {
  emailOfNewAccount = email
}

export function readEmail() {
  return emailOfNewAccount
}

// A sample that takes one code. Ask your own server here. Give back nothing
// when the code is right, or the problem to show on the screen.
export async function checkEmailCode(code: string): Promise<ScreenAnswer> {
  if (code != SAMPLE_CODE) {
    return { message: `This sample only takes ${SAMPLE_CODE}.` }
  }
}

// Send the email here.
export async function sendNewCode() {}
