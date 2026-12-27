import type { Meta, StoryObj } from '@storybook/react-native'
import { HelpScreen } from 'base-native/help-screen'
import { expect, fn } from 'storybook/test'

import copy from '@/copy/help-screen.json'

const meta = {
  title: 'Help screen',
  component: HelpScreen,
  args: {
    questions: copy.questions,
    onContact: fn(),
    onRate: fn(),
  },
} satisfies Meta<typeof HelpScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function readAnAnswer({ canvas, userEvent, args }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'What should I bring?' }),
  )
  await userEvent.click(canvas.getByRole('button', { name: 'Yes' }))
  await expect(canvas.getByText('Good to hear')).toBeVisible()
  await expect(args.onRate).toHaveBeenCalledWith('bring', true)
}

async function writeAfterAnUnhelpfulAnswer({
  canvas,
  userEvent,
  args,
}: PlayStep) {
  const searchField = canvas.getByRole('searchbox')

  await userEvent.type(searchField, copy.search)
  await expect(canvas.getByText('3 answers')).toBeVisible()

  await userEvent.click(
    canvas.getByRole('button', { name: 'How do I cancel a class?' }),
  )
  await userEvent.click(canvas.getByRole('button', { name: 'No' }))
  await userEvent.clear(searchField)
  await userEvent.click(canvas.getByRole('button', { name: 'Write to us' }))
  await expect(args.onContact).toHaveBeenCalledExactlyOnceWith({
    search: copy.search,
    readIds: ['cancel-class'],
    unhelpfulIds: ['cancel-class'],
  })
}

async function searchForSomethingMissing({
  canvas,
  userEvent,
  args,
}: PlayStep) {
  await userEvent.type(canvas.getByRole('searchbox'), copy.searchNothing)
  await expect(canvas.getByText('Nothing about “parking” yet')).toBeVisible()
  await userEvent.click(canvas.getByRole('button', { name: 'Write to us' }))
  await expect(args.onContact).toHaveBeenCalledWith({
    search: copy.searchNothing,
    readIds: [],
    unhelpfulIds: [],
  })
}

export const Reading: Story = {
  play: readAnAnswer,
}

export const NotHelpful: Story = {
  play: writeAfterAnUnhelpfulAnswer,
}

export const NothingFound: Story = {
  play: searchForSomethingMissing,
}

export const OtherWords: Story = {
  args: { defaultSearch: copy.searchInAnswer },
}

export const QuestionsOnly: Story = {
  render: function showQuestionsOnly({ questions }) {
    return <HelpScreen questions={questions} />
  },
}
