import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen, waitFor } from 'storybook/test'

import copy from '@/copy/phone-field.json'
import { PhoneFieldShowcase } from '@/pages/phone-field-showcase'

const meta = {
  title: 'Phone field',
  component: PhoneFieldShowcase,
} satisfies Meta<typeof PhoneFieldShowcase>

export default meta

type Story = StoryObj<typeof meta>

const LIST_HEIGHT = 340

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pasteAForeignNumber({ canvas, userEvent }: PlayStep) {
  const mobile = canvas.getByRole('textbox', { name: copy.showcaseLabel })

  await userEvent.click(mobile)
  await userEvent.paste('+49 (0)151 12345678')

  await expect(mobile).toHaveValue('1511 2345678')
  await expect(
    canvas.getByRole('button', { name: 'Country: Germany, +49' }),
  ).toBeVisible()

  await userEvent.click(canvas.getByRole('button', { name: copy.showcaseSend }))
  await expect(await canvas.findByText('To +4915112345678')).toBeVisible()
}

async function searchForACountry({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Country: United States, +1' }),
  )

  const search = await screen.findByRole('textbox', {
    name: 'Search countries',
  })

  await userEvent.type(search, 'isra{Enter}')

  const mobile = canvas.getByRole('textbox', { name: copy.showcaseLabel })

  await waitFor(async function typesNext() {
    await expect(mobile).toHaveFocus()
  })
  await userEvent.type(mobile, '0501234567')
  await expect(mobile).toHaveValue('50-123-4567')
}

async function openCountries({ canvas, userEvent }: PlayStep) {
  await userEvent.click(
    canvas.getByRole('button', { name: 'Country: United States, +1' }),
  )

  return screen.findByRole('textbox', { name: 'Search countries' })
}

async function typesAtOnce(step: PlayStep) {
  const search = await openCountries(step)

  await waitFor(function startsInTheSearch() {
    expect(search).toHaveFocus()
  })
}

async function showsWhatWasFound(step: PlayStep) {
  const search = await openCountries(step)

  await step.userEvent.type(search, 'is')

  const israel = await screen.findByRole('button', { name: 'Israel, +972' })

  await waitFor(function standsBelowTheSearch() {
    const distance =
      israel.getBoundingClientRect().top - search.getBoundingClientRect().bottom

    expect(distance).toBeGreaterThanOrEqual(0)
    expect(distance).toBeLessThan(LIST_HEIGHT)
  })
}

async function walksFromTheChosenCountry(step: PlayStep) {
  const search = await openCountries(step)
  const chosen = await screen.findByRole('button', {
    name: 'United States, +1',
  })

  await waitFor(function marksTheChosenCountry() {
    expect(search).toHaveFocus()
    expect(getComputedStyle(chosen).outlineStyle).toBe('solid')
  })
  await step.userEvent.keyboard('{ArrowDown}{Enter}')
  await expect(
    await step.canvas.findByRole('button', {
      name: 'Country: Uruguay, +598',
    }),
  ).toBeVisible()
}

export const PastedNumber: Story = {
  play: pasteAForeignNumber,
}

export const ChosenCountry: Story = {
  play: searchForACountry,
}

export const OpenListStartsInItsSearch: Story = {
  play: typesAtOnce,
}

export const ArrowsStartAtTheChosenCountry: Story = {
  play: walksFromTheChosenCountry,
}

export const FoundCountriesShowAtOnce: Story = {
  play: showsWhatWasFound,
}
