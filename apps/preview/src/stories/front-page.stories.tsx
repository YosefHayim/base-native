import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, spyOn, waitFor } from 'storybook/test'

import copy from '@/copy/home.json'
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

async function showsTheChosenGroup({ canvas, userEvent }: PlayStep) {
  await expect(
    await canvas.findByRole('link', { name: 'Text field' }),
  ).toBeVisible()

  const overlaysButton = canvas.getByRole('button', {
    name: function isOverlaysGroup(spokenName) {
      return spokenName.startsWith('Overlays, ')
    },
  })

  await userEvent.click(overlaysButton)

  await expect(overlaysButton).toHaveAttribute('aria-pressed', 'true')
  await expect(canvas.getByRole('link', { name: 'Dialog' })).toBeVisible()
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

export const ThemeBarRestylesTheComponents: Story = {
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
