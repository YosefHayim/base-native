import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, waitFor } from 'storybook/test'
import { LanguagePicker } from 'touchmade/language-picker'

import { LanguagePickerShowcase } from '@/examples/choices/language-picker-showcase'

const meta = {
  title: 'Language picker',
  component: LanguagePickerShowcase,
} satisfies Meta<typeof LanguagePickerShowcase>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function seeTheLanguageBeforeGoingOn({ canvas, userEvent }: PlayStep) {
  const [firstRow] = canvas.getAllByRole('radio')

  await expect(firstRow).toHaveAccessibleName('Deutsch, German')
  await expect(firstRow).toBeChecked()
  await expect(canvas.getByRole('button', { name: 'Weiter' })).toBeVisible()

  await userEvent.type(canvas.getByRole('searchbox'), 'hebr')
  await userEvent.click(
    canvas.getByRole('radio', {
      name: 'עברית, Hebrew, Written from right to left',
    }),
  )

  await expect(canvas.getByText('Written from right to left')).toBeVisible()
  await userEvent.click(canvas.getByRole('button', { name: 'המשך' }))

  await expect(await canvas.findByText('ברוכים הבאים')).toBeInTheDocument()
}

async function searchForNothing({ canvas, userEvent }: PlayStep) {
  await userEvent.type(canvas.getByRole('searchbox'), 'klingon')

  await expect(
    canvas.getByText('No language found for “klingon”'),
  ).toBeVisible()
  await expect(canvas.queryAllByRole('radio')).toHaveLength(0)
}

const fewLanguages = ['en', 'fr', 'he']

function showList() {
  return (
    <LanguagePicker
      defaultValue="en"
      languages={fewLanguages}
      phoneLanguage="fr-BE"
    />
  )
}

async function walkWithArrows({ canvas, userEvent }: PlayStep) {
  await expect(canvas.queryByRole('searchbox')).toBeNull()
  canvas.getByRole('radio', { name: 'English' }).focus()
  await userEvent.keyboard('{ArrowUp}')

  const french = canvas.getByRole('radio', { name: 'Français, French' })

  await waitFor(function isChosen() {
    return expect(french).toBeChecked()
  })
  await expect(french).toHaveFocus()
}

export const SeenBeforeItIsChosen: Story = {
  play: seeTheLanguageBeforeGoingOn,
}

export const NothingFound: Story = { play: searchForNothing }

export const ArrowKeys: Story = { render: showList, play: walkWithArrows }
