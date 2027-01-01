// The steps that the stories of every talking picture share, such as the voice
// orb and the listener.
import type { StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'

type PlayStep = Parameters<NonNullable<StoryObj['play']>>[0]

interface ConversationWords {
  showcaseStart: string
  showcaseStop: string
  showcaseHint: string
  showcaseListening: string
}

export async function talkUntilTheFirstWords(
  { canvas, userEvent }: PlayStep,
  words: ConversationWords,
  firstWords: string,
) {
  await userEvent.click(
    canvas.getByRole('button', { name: words.showcaseStart }),
  )

  await expect(
    await canvas.findByText(words.showcaseListening),
  ).toBeInTheDocument()

  await waitFor(
    async function hearsTheFirstWords() {
      await expect(canvas.getByText(firstWords)).toBeVisible()
    },
    { timeout: 4000 },
  )
}

export function stopsWithTheKeyboard(words: ConversationWords) {
  return async function stopWithTheKeyboard({ canvas, userEvent }: PlayStep) {
    await userEvent.tab()
    await userEvent.keyboard('{Enter}')

    const stopButton = await canvas.findByRole('button', {
      name: words.showcaseStop,
    })

    await expect(stopButton).toHaveFocus()
    await userEvent.keyboard('{Enter}')

    await expect(
      canvas.getByRole('button', { name: words.showcaseStart }),
    ).toBeVisible()
    await expect(canvas.getByText(words.showcaseHint)).toBeVisible()
  }
}

export async function listenAndRestByItself({ canvas, userEvent }: PlayStep) {
  const listeningCount = canvas.getAllByText('Listening', {
    selector: '[aria-live]',
  }).length

  await userEvent.click(canvas.getByRole('button', { name: 'Tap to talk' }))

  await expect(
    canvas.getAllByText('Listening', { selector: '[aria-live]' }),
  ).toHaveLength(listeningCount + 1)
  await expect(canvas.queryByRole('button', { name: 'Tap to talk' })).toBeNull()
}
