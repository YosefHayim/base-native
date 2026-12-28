import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, spyOn, waitFor, within } from 'storybook/test'
import { createDesign } from 'touchmade/design'

import copy from '@/copy/home.json'
import { firstDesignChoices } from '@/home/design-bar'
import { Facts } from '@/home/facts'
import { HomeScreen } from '@/pages/home-screen'

const meta = {
  title: 'Front page',
  component: HomeScreen,
} satisfies Meta<typeof HomeScreen>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const COBALT = 'rgb(43, 80, 226)'
const FERN = 'rgb(28, 122, 77)'

// Each sample is a script of its own, and a busy computer takes a while.
const SAMPLES_ARE_LOADED = { timeout: 10_000 }

const factsDesign = createDesign(firstDesignChoices)

function showFacts() {
  return <Facts choices={firstDesignChoices} shownDesign={factsDesign} />
}

async function restylesTheComponents({ canvas, userEvent }: PlayStep) {
  const bookStay = await canvas.findByRole('button', { name: copy.book })
  const moveButtons = canvas.getAllByRole('button', {
    name: copy.bankMove,
    hidden: true,
  })
  const browseLink = canvas.getByRole('link', { name: copy.browse })
  const siteColor = getComputedStyle(browseLink).backgroundColor

  await expect(bookStay).toHaveStyle({ backgroundColor: COBALT })

  await userEvent.click(canvas.getByRole('button', { name: 'Fern' }))
  await userEvent.click(
    canvas.getByRole('button', { name: copy.squareCorners }),
  )

  await expect(bookStay).toHaveStyle({
    backgroundColor: FERN,
    borderTopLeftRadius: '0px',
  })

  for (const moveButton of moveButtons) {
    await expect(moveButton).toHaveStyle({ backgroundColor: FERN })
  }

  await expect(browseLink).toHaveStyle({ backgroundColor: siteColor })
}

async function showsTheChosenGroup({ canvas }: PlayStep) {
  await expect(
    await canvas.findByRole('link', { name: 'Text field' }),
  ).toBeVisible()

  const overlaysButton = canvas.getByRole('button', {
    name: function isOverlaysGroup(spokenName) {
      return spokenName.startsWith('Overlays, ')
    },
  })

  // React's test mode around userEvent never finishes a wait for samples.
  overlaysButton.click()

  await waitFor(function isMarked() {
    expect(overlaysButton).toHaveAttribute('aria-pressed', 'true')
  })
  // The last group stays until the samples of this one are loaded.
  await expect(
    await canvas.findByRole('link', { name: 'Dialog' }, SAMPLES_ARE_LOADED),
  ).toBeVisible()
  await expect(canvas.queryByRole('link', { name: 'Text field' })).toBeNull()
}

async function copiesTheCommand({ canvas, userEvent }: PlayStep) {
  const copiedTexts: string[] = []

  // The test browser refuses real clipboard writes.
  spyOn(navigator.clipboard, 'writeText').mockImplementation(
    async function keepText(text) {
      copiedTexts.push(text)
    },
  )

  const copyLabel = copy.copyCommand.replace('{command}', copy.installCommand)
  const copyButtons = await canvas.findAllByRole('button', { name: copyLabel })

  for (const copyButton of copyButtons) {
    await userEvent.click(copyButton)

    await waitFor(function saysCopied() {
      expect(copyButton).toHaveAccessibleName(copy.copied)
    })
  }

  await expect(copiedTexts).toEqual([copy.installCommand, copy.installCommand])
}

async function widensTheSwitchWithItsCode({ canvas, userEvent }: PlayStep) {
  const ownSwitch = await canvas.findByRole('switch', { name: copy.fileSwitch })
  const firstWidth = ownSwitch.offsetWidth

  await userEvent.click(canvas.getByRole('button', { name: '64' }))

  await expect(ownSwitch.offsetWidth).toBeGreaterThan(firstWidth)
  await expect(canvas.getByText('64', { selector: 'span' })).toBeVisible()
}

async function movesMoneyOnEveryDevice({ canvas }: PlayStep) {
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

async function keepsScenesFromScreenReaders({ canvas, userEvent }: PlayStep) {
  const facts = await canvas.findByRole('list')

  await userEvent.tab()
  await expect(facts.contains(document.activeElement)).toBe(false)

  await expect(within(facts).getAllByRole('listitem')).toHaveLength(6)

  for (const role of ['slider', 'switch', 'button']) {
    await expect(within(facts).queryAllByRole(role)).toHaveLength(0)

    const sceneControls = within(facts).getAllByRole(role, { hidden: true })

    for (const sceneControl of sceneControls) {
      sceneControl.focus()
      await expect(sceneControl).not.toHaveFocus()
    }
  }
}

export const AlreadyTakenCareOf: Story = {
  render: showFacts,
  play: keepsScenesFromScreenReaders,
}

export const DesignBarRestylesTheComponents: Story = {
  play: restylesTheComponents,
}

export const ChosenGroupShowsItsComponents: Story = {
  play: showsTheChosenGroup,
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
