import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, fireEvent, spyOn, waitFor, within } from 'storybook/test'

import copy from '@/copy/home.json'
import { Booking } from '@/front-page/booking'
import { FrontPage } from '@/front-page/front-page'
import words from '@/front-page/words.json'
import { findPlate } from '@/stories/steps/find-plate'

const meta = {
  title: 'Front page',
  component: FrontPage,
} satisfies Meta<typeof FrontPage>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const COBALT = 'rgb(43, 80, 226)'
const FERN = 'rgb(20, 122, 75)'

async function restylesTheComponents({ canvas, userEvent }: PlayStep) {
  const start = await canvas.findByRole('button', { name: words.ending.label })
  const browseLink = canvas.getByRole('link', { name: words.browse })
  const siteColor = getComputedStyle(browseLink).backgroundColor

  await expect(findPlate(start)).toHaveStyle({ backgroundColor: COBALT })

  await userEvent.click(canvas.getByRole('button', { name: 'Fern' }))
  await userEvent.click(canvas.getByRole('button', { name: 'Square corners' }))

  await waitFor(function wearsTheNewDesign() {
    expect(findPlate(start)).toHaveStyle({
      backgroundColor: FERN,
      borderTopLeftRadius: '0px',
    })
  })

  await expect(browseLink).toHaveStyle({ backgroundColor: siteColor })
}

async function copiesTheCommand({ canvas, userEvent }: PlayStep) {
  const copiedTexts: string[] = []

  // The test browser refuses real clipboard writes.
  spyOn(navigator.clipboard, 'writeText').mockImplementation(
    async function keepText(text) {
      copiedTexts.push(text)
    },
  )

  const { command } = words.ending
  const copyLabel = copy.copyCommand.replace('{command}', command)
  const copyButtons = await canvas.findAllByRole('button', { name: copyLabel })

  for (const copyButton of copyButtons) {
    await userEvent.click(copyButton)

    await waitFor(function saysCopied() {
      expect(copyButton).toHaveAccessibleName(copy.copied)
    })
  }

  await expect(copiedTexts).toEqual([command, command])
}

async function widensTheSwitchWithItsCode({ canvas }: PlayStep) {
  const ownSwitch = await canvas.findByRole('switch', {
    name: words.code.switchLabel,
  })
  const firstWidth = ownSwitch.offsetWidth
  const slider = canvas.getByRole('slider', { name: words.code.changeLabel })

  // The slider answers once it knows how long it is.
  await waitFor(function moveSlider() {
    fireEvent.keyDown(slider, { key: 'ArrowRight' })
    expect(ownSwitch.offsetWidth).toBeGreaterThan(firstWidth)
  })

  const code = ownSwitch.closest('section')

  await expect(code).toHaveTextContent(
    `const TRACK_WIDTH = ${ownSwitch.offsetWidth}`,
  )

  // It stands on the chosen color, so it is filled with the other one.
  const plate = ownSwitch.closest('#rows-code-switch')
  const fill = ownSwitch.firstElementChild

  if (plate == null || fill == null) {
    throw new Error('The large switch has no plate or no fill')
  }

  const plateColor = getComputedStyle(plate).backgroundColor

  expect(getComputedStyle(fill).backgroundColor).not.toBe(plateColor)
}

async function movesMoneyOnEveryDevice({ canvas }: PlayStep) {
  await canvas.findByText(copy.devicesLine)
  document.getElementById('front-stage')?.scrollIntoView()

  await expect(await canvas.findAllByText('€8,240')).toHaveLength(3)

  const [moveOnLaptop, moveOnIphone] = canvas.getAllByRole('button', {
    name: copy.bankMove,
    hidden: true,
  })

  moveOnLaptop?.click()
  await expect(await canvas.findAllByText('€8,190')).toHaveLength(3)

  moveOnIphone?.click()
  await expect(await canvas.findAllByText('€8,140')).toHaveLength(3)
}

async function correctsAnUnfinishedEmail({ canvas, userEvent }: PlayStep) {
  const field = await canvas.findByRole('textbox', { name: words.news.field })
  const form = field.closest('form')

  if (form == null) {
    throw new Error('The field for the email stands in no form.')
  }

  const answers = within(form)

  await userEvent.type(field, '{Enter}')
  await expect(await answers.findByText(words.news.answers.empty)).toBeVisible()

  await userEvent.type(field, 'maya@example')
  await userEvent.keyboard('{Enter}')
  await expect(
    await answers.findByText(words.news.answers['wrong-email']),
  ).toBeVisible()
  await expect(field).toHaveFocus()
}

async function tellsWhereToLook({ canvas, userEvent }: PlayStep) {
  spyOn(window, 'fetch').mockResolvedValue(new Response('{}', { status: 202 }))

  const field = await canvas.findByRole('textbox', { name: words.news.field })

  await userEvent.type(field, 'maya@example.com{Enter}')

  await expect(
    await canvas.findByText('maya@example.com', { exact: false }),
  ).toBeVisible()
  await expect(
    canvas.queryByText(words.news.answers.failed),
  ).not.toBeInTheDocument()
}

async function saysThatTheListIsFull({ canvas, userEvent }: PlayStep) {
  spyOn(window, 'fetch').mockResolvedValue(new Response('{}', { status: 503 }))

  const field = await canvas.findByRole('textbox', { name: words.news.field })

  await userEvent.type(field, 'maya@example.com{Enter}')

  await expect(
    await canvas.findByText(words.news.answers['full-today']),
  ).toBeVisible()
  await expect(field).toHaveValue('maya@example.com')
}

function showBooking() {
  return <Booking />
}

export const DesignControlRestylesTheComponents: Story = {
  play: restylesTheComponents,
}

export const CopyButtonCopiesTheCommand: Story = {
  play: copiesTheCommand,
}

export const WiderSwitchChangesItsCode: Story = {
  play: widensTheSwitchWithItsCode,
}

export const MovedMoneyShowsOnEveryDevice: Story = {
  play: movesMoneyOnEveryDevice,
}

export const UnfinishedEmailCanBeCorrected: Story = {
  render: showBooking,
  play: correctsAnUnfinishedEmail,
}

export const JoiningTellsToCheckTheInbox: Story = {
  render: showBooking,
  play: tellsWhereToLook,
}

export const FullListKeepsTheTypedEmail: Story = {
  render: showBooking,
  play: saysThatTheListIsFull,
}
