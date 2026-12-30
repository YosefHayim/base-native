import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { View } from 'react-native'
import { expect, screen, waitFor, within } from 'storybook/test'
import { Button } from 'touchmade/button'
import { type KitAddress, readKitAddress } from '@/app-kit/kit-address'
import kitCopy from '@/copy/app-kit.json'
import copy from '@/copy/design-editor.json'
import studio from '@/copy/pottery-studio.json'
import { DesignEditor } from '@/design-editor/editor'
import { storeThemeMode } from '@/docs/theme/theme-document'
import { findPlate } from '@/stories/steps/find-plate'

interface SharedEditorProps {
  address: KitAddress
}

const docsButton = 'A button of the docs'

function SharedEditor({ address }: SharedEditorProps) {
  const [kit, setKit] = useState(function readFirstKit() {
    return readKitAddress(address).kit
  })

  return (
    <View>
      <Button entrance="none" label={docsButton} />
      <DesignEditor kit={kit} onKitChange={setKit} />
    </View>
  )
}

const meta = {
  title: 'Design editor',
  component: SharedEditor,
  args: { address: {} },
} satisfies Meta<typeof SharedEditor>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]
type Canvas = PlayStep['canvas']

const BLACK = 'rgb(0, 0, 0)'
const BLUE = 'rgb(37, 99, 235)'
const WINE = 'rgb(159, 18, 57)'
const PALE = 'rgb(250, 250, 250)'

const SCRIPT_MILLISECONDS = 10_000

async function openSetting({ canvas, userEvent }: PlayStep, title: string) {
  const settingTab = canvas.queryByRole('tab', { name: title })

  // A wide screen shows every setting at once, without tabs.
  if (settingTab != null) {
    await userEvent.click(settingTab)
  }
}

function findBookButton(canvas: Canvas) {
  return canvas.findByRole('button', { name: studio.bookButton })
}

async function repaintsEveryControl(step: PlayStep) {
  const { canvas, userEvent } = step
  const book = await findBookButton(canvas)
  const studentName = canvas.getByPlaceholderText(studio.nameHint)

  await userEvent.type(studentName, 'Noa')

  await openSetting(step, copy.colorTitle)
  await userEvent.click(canvas.getByRole('button', { name: 'Blue' }))
  await openSetting(step, copy.cornersTitle)
  await userEvent.click(
    canvas.getByRole('button', { name: copy.corners.square }),
  )
  await openSetting(step, copy.densityTitle)
  await userEvent.click(
    canvas.getByRole('button', { name: copy.densities.roomy }),
  )
  await openSetting(step, copy.colorModeTitle)
  await userEvent.click(
    canvas.getByRole('button', { name: copy.colorModes.dark }),
  )

  await expect(findPlate(book)).toHaveStyle({
    backgroundColor: BLUE,
    borderTopLeftRadius: '0px',
    height: '44px',
  })
  await expect(canvas.getByText(studio.bookTitle)).toHaveStyle({
    color: PALE,
  })
  await expect(studentName).toHaveValue('Noa')
}

async function showsTheSharedDesign({ canvas }: PlayStep) {
  await expect(findPlate(await findBookButton(canvas))).toHaveStyle({
    backgroundColor: WINE,
    borderTopLeftRadius: '14px',
    height: '32px',
  })
}

async function showsTheDefaultDesign({ canvas }: PlayStep) {
  await expect(findPlate(await findBookButton(canvas))).toHaveStyle({
    backgroundColor: BLACK,
    borderTopLeftRadius: '8px',
    height: '36px',
  })
}

async function followsTheSite({ canvas }: PlayStep) {
  const bookTitle = await canvas.findByText(studio.bookTitle)

  await expect(bookTitle).toHaveStyle({ color: BLACK })

  storeThemeMode('dark')

  await waitFor(async function boardIsDark() {
    await expect(bookTitle).toHaveStyle({ color: PALE })
  })

  storeThemeMode('light')
}

async function leavesTheDocsAlone({ canvas, userEvent }: PlayStep) {
  await expect(findPlate(await findBookButton(canvas))).toHaveStyle({
    backgroundColor: WINE,
  })
  await expect(
    findPlate(canvas.getByRole('button', { name: docsButton })),
  ).toHaveStyle({
    backgroundColor: BLACK,
    height: '36px',
  })

  await userEvent.click(await findBookButton(canvas))

  await expect(
    findPlate(
      await screen.findByRole('button', { name: studio.bookDialogConfirm }),
    ),
  ).toHaveStyle({ backgroundColor: WINE })
}

async function writesTheCodeOfTheDesign({ canvas, userEvent }: PlayStep) {
  await userEvent.click(canvas.getByRole('tab', { name: copy.codeTab }))

  await expect(canvas.getByText("'#9f1239'")).toBeVisible()
  await expect(canvas.getByText("'round'")).toBeVisible()
}

async function waitsForAFullColor(step: PlayStep) {
  const { canvas, userEvent } = step
  const book = await findBookButton(canvas)
  const ownColor = canvas.getByPlaceholderText(copy.ownColorHint)

  await userEvent.type(ownColor, 'red')
  await expect(canvas.getByText(copy.ownColorProblem)).toBeVisible()
  await expect(findPlate(book)).toHaveStyle({ backgroundColor: BLACK })

  await userEvent.clear(ownColor)
  await userEvent.type(ownColor, '2563EB')
  await expect(canvas.queryByText(copy.ownColorProblem)).toBeNull()
  await expect(findPlate(book)).toHaveStyle({ backgroundColor: BLUE })
}

async function goesBackToTheDefault(step: PlayStep) {
  const { canvas, userEvent } = step
  const settings = within(canvas.getByRole('group', { name: copy.settings }))

  await userEvent.click(settings.getByRole('button', { name: copy.reset }))
  await showsTheDefaultDesign(step)
}

// The page opens with Your app, and these look at the tab beside it.
function inControls(play: (step: PlayStep) => Promise<void>) {
  return async function playInControls(step: PlayStep) {
    const controlsTab = await step.canvas.findByRole('tab', {
      name: copy.controlsTab,
    })

    await step.userEvent.click(controlsTab)
    await play(step)
  }
}

async function takesPicksToTheCommand({ canvas, userEvent }: PlayStep) {
  await canvas.findByRole('button', { name: kitCopy.sets.shop })
  // A first visitor already has the basics.
  await expect(canvas.queryByText(kitCopy.takeEmpty)).toBeNull()

  await userEvent.click(canvas.getByRole('button', { name: kitCopy.removeAll }))
  await expect(await canvas.findByText(kitCopy.takeEmpty)).toBeVisible()

  await userEvent.click(
    await canvas.findByRole('button', { name: kitCopy.sets.shop }),
  )

  await expect(canvas.queryByText(kitCopy.takeEmpty)).toBeNull()

  const phone = within(canvas.getByRole('region', { name: kitCopy.phone }))
  // The app on the phone is a script of its own, which has to arrive first.
  const cartRow = await phone.findByRole(
    'button',
    { name: 'Cart' },
    { timeout: SCRIPT_MILLISECONDS },
  )

  await userEvent.click(cartRow)
  await expect(
    await phone.findByRole('heading', { name: 'Cart' }),
  ).toBeVisible()
}

export const YourApp: Story = {
  play: takesPicksToTheCommand,
}

async function undoesAChangeOfManyPicks({ canvas, userEvent }: PlayStep) {
  const cardChip = await canvas.findByRole('button', { name: 'Card' })
  const undoButton = canvas.getByRole('button', { name: kitCopy.undo })

  await expect(cardChip).toHaveAttribute('aria-pressed', 'true')
  await expect(undoButton).toBeDisabled()

  await userEvent.click(canvas.getByRole('button', { name: kitCopy.removeAll }))
  await expect(cardChip).toHaveAttribute('aria-pressed', 'false')

  await userEvent.click(undoButton)
  await expect(cardChip).toHaveAttribute('aria-pressed', 'true')
  await expect(undoButton).toBeDisabled()
}

export const UndoesAChangeOfManyPicks: Story = {
  play: undoesAChangeOfManyPicks,
}

async function picksOnANarrowScreen({ canvas, userEvent }: PlayStep) {
  const chip = await canvas.findByRole('button', { name: 'Metric' })
  const topBefore = chip.getBoundingClientRect().top

  // Without a pointer, the page only moves if the layout does.
  chip.focus({ preventScroll: true })
  await userEvent.keyboard('{Enter}')

  await expect(chip).toHaveAttribute('aria-pressed', 'true')
  await expect(chip.getBoundingClientRect().top).toBe(topBefore)

  canvas.getByRole('button', { name: 'Remove Card' }).focus()
  await userEvent.keyboard('{Enter}')

  await expect(canvas.queryByRole('button', { name: 'Remove Card' })).toBeNull()
  await expect(
    canvas.getByRole('button', { name: 'Remove Button' }),
  ).toHaveFocus()
}

export const PicksOnANarrowScreen: Story = {
  globals: { viewport: { value: 'mobile1' } },
  play: picksOnANarrowScreen,
}

export const ChangesEveryControl: Story = {
  play: inControls(repaintsEveryControl),
}

export const SharedAddress: Story = {
  args: {
    address: { brand: '9f1239', corners: 'round', density: 'compact' },
  },
  play: inControls(showsTheSharedDesign),
}

export const WrongAddress: Story = {
  args: {
    address: { brand: 'nope', corners: 'bananas', density: 'huge' },
  },
  play: inControls(showsTheDefaultDesign),
}

export const DarkSite: Story = {
  play: inControls(followsTheSite),
}

export const DocsKeepTheirColors: Story = {
  args: { address: { brand: '9f1239', density: 'roomy' } },
  play: inControls(leavesTheDocsAlone),
}

export const CodeOfTheDesign: Story = {
  args: { address: { brand: '9f1239', corners: 'round' } },
  play: writesTheCodeOfTheDesign,
}

export const OwnColor: Story = {
  play: inControls(waitsForAFullColor),
}

export const Reset: Story = {
  args: { address: { brand: '9f1239', corners: 'round', mode: 'dark' } },
  play: inControls(goesBackToTheDefault),
}
