import type { ScreenProblem } from 'touchmade/parts/use-screen-send'

import en from '@/en.json'

// Long enough to see the button wait, as on a real network.
const NETWORK_MILLISECONDS = 900

// Stands in for the app behind a screen: every way a server can answer.
export const exampleApp = {
  async saysYes() {
    await waitLikeANetwork()
  },

  async neverAnswers() {
    await new Promise(function wait() {})
  },

  async losesConnection() {
    await waitLikeANetwork()

    throw new Error('Network request failed')
  },

  saysNo(problem: ScreenProblem) {
    return async function answerNo() {
      await waitLikeANetwork()

      return problem
    }
  },

  opensAnotherScreen() {},
}

// The answers to try in a playground, by name.
export function listAnswers(
  answerWrong: ReturnType<typeof exampleApp.saysNo>,
): Record<string, unknown> {
  return {
    [en.answerWorks]: exampleApp.saysYes,
    [en.answerWrong]: answerWrong,
    [en.answerWaits]: exampleApp.neverAnswers,
    [en.answerFails]: exampleApp.losesConnection,
  }
}

export async function waitLikeANetwork() {
  await new Promise(function wait(finish) {
    setTimeout(finish, NETWORK_MILLISECONDS)
  })
}
