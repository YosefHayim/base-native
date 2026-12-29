import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fn, waitFor } from 'storybook/test'
import { PromptSuggestions } from 'touchmade/prompt-suggestions'

import copy from '@/copy/prompt-suggestions.json'
import { quickQuestions } from '@/examples/ai/prompt-suggestions-questions'
import { PromptSuggestionsShowcase } from '@/examples/ai/prompt-suggestions-showcase'

const meta = {
  title: 'Prompt suggestions',
  component: PromptSuggestionsShowcase,
} satisfies Meta<typeof PromptSuggestionsShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const patience = { timeout: 8000 }
const handleSuggestionPress = fn()

async function askTwice({ canvas, canvasElement, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', {
      name: `${copy.dinner.title} ${copy.dinner.description}`,
    }),
  )

  const nextQuestion = await canvas.findByRole(
    'button',
    { name: 'What will it cost?' },
    patience,
  )

  await expect(canvasElement).toHaveTextContent(copy.answers.dinner)
  await userEvent.click(nextQuestion)

  await waitFor(async function hasNextAnswer() {
    await expect(canvasElement).toHaveTextContent(copy.answers.cost)
  }, patience)
}

async function pressTwiceQuickly({ canvas, userEvent }: PlayStep) {
  handleSuggestionPress.mockClear()

  await userEvent.dblClick(canvas.getByRole('button', { name: copy.gift }))

  await expect(handleSuggestionPress).toHaveBeenCalledTimes(1)
  await expect(handleSuggestionPress).toHaveBeenCalledWith(
    expect.objectContaining({ id: 'gift' }),
  )
}

function showChips() {
  return (
    <PromptSuggestions
      onSuggestionPress={handleSuggestionPress}
      suggestions={quickQuestions}
    />
  )
}

export const TwoQuestions: Story = {
  play: askTwice,
}

export const QuickDoublePress: Story = {
  render: showChips,
  play: pressTwiceQuickly,
}
