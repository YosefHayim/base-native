import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen, waitFor, within } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import { PhoneField } from 'touchmade/phone-field'

import copy from '@/copy/phone-field.json'
import { PhoneFieldShowcase } from '@/examples/fields/phone-field-showcase'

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

// The list closes first, and then the number gets the focus.
async function expectNumberIsNext({ canvas }: PlayStep, label: string) {
  await waitFor(async function typesNext() {
    await expect(canvas.getByRole('textbox', { name: label })).toHaveFocus()
  })
}

async function searchForACountry(step: PlayStep) {
  const { canvas, userEvent } = step

  await userEvent.click(
    canvas.getByRole('button', { name: 'Country: United States, +1' }),
  )

  const search = await screen.findByRole('textbox', {
    name: 'Search countries',
  })

  await userEvent.type(search, 'isra{Enter}')

  const mobile = canvas.getByRole('textbox', { name: copy.showcaseLabel })

  await expectNumberIsNext(step, copy.showcaseLabel)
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

  await expectNumberIsNext(step, copy.showcaseLabel)
}

const hebrewNames = {
  IL: 'ישראל',
  IT: 'איטליה',
  IN: 'הודו',
  US: 'ארצות הברית',
}

function HebrewPhoneField() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <PhoneField
        words={{
          closeList: 'סגירה',
          country: 'מדינה',
          noCountryFound: 'לא נמצאה מדינה',
          searchCountries: 'חיפוש מדינה',
        }}
        countries={Object.keys(hebrewNames)}
        countryNames={hebrewNames}
        defaultCountry="IL"
        entrance="none"
        label="טלפון"
      />
    </DirectionProvider>
  )
}

async function readsFromTheRight(step: PlayStep) {
  const { canvas, userEvent } = step

  await userEvent.click(
    canvas.getByRole('button', { name: 'מדינה: ישראל, +972' }),
  )

  const search = await screen.findByRole('textbox', { name: 'חיפוש מדינה' })

  await waitFor(function startsInTheSearch() {
    expect(search).toHaveFocus()
  })

  // The code stands at the end of the row, so on the left.
  const row = screen.getByRole('button', { name: 'ישראל, +972' })
  const name = within(row).getByText('ישראל').getBoundingClientRect()
  const code = within(row).getByText('+972').getBoundingClientRect()

  expect(code.right).toBeLessThan(name.left)

  await userEvent.type(search, 'איט{Enter}')
  await expect(
    await canvas.findByRole('button', { name: 'מדינה: איטליה, +39' }),
  ).toBeVisible()
  await expectNumberIsNext(step, 'טלפון')
}

async function goesBackToTheButton(step: PlayStep) {
  const search = await openCountries(step)

  await step.userEvent.type(search, 'is{Escape}')

  const button = step.canvas.getByRole('button', {
    name: 'Country: United States, +1',
  })

  await waitFor(function hasTheKeyboard() {
    expect(button).toHaveFocus()
    expect(
      screen.queryByRole('textbox', { name: 'Search countries' }),
    ).toBeNull()
  })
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

export const EscapeGoesBackToTheButton: Story = {
  play: goesBackToTheButton,
}

export const CountriesFromRightToLeft: Story = {
  render: function showHebrew() {
    return <HebrewPhoneField />
  },
  play: readsFromTheRight,
}
