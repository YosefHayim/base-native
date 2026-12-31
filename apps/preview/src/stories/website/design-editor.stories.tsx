import type { Meta, StoryObj } from '@storybook/react-native'
import { expect, screen, waitFor, within } from 'storybook/test'

import copy from '@/copy/design-editor.json'
import studio from '@/copy/pottery-studio.json'
import { storeThemeMode } from '@/docs/theme/theme-document'
import { findPlate } from '@/stories/steps/find-plate'
import {
  docsButton,
  SCRIPT_WAIT,
  SharedEditor,
} from '@/stories/steps/shared-editor'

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

function findBookButton(canvas: Canvas) {
  return canvas.findByRole('button', { name: studio.bookButton }, SCRIPT_WAIT)
}

async function repaintsEveryControl({ canvas, userEvent }: PlayStep) {
  const book = await findBookButton(canvas)
  const studentName = canvas.getByPlaceholderText(studio.nameHint)

  await userEvent.type(studentName, 'Noa')

  await userEvent.click(canvas.getByRole('button', { name: 'Blue' }))
  await userEvent.click(
    canvas.getByRole('radio', { name: copy.corners.square }),
  )
  await userEvent.click(
    canvas.getByRole('radio', { name: copy.densities.roomy }),
  )
  await userEvent.click(
    canvas.getByRole('radio', { name: copy.colorModes.dark }),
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
  const bookTitle = await canvas.findByText(
    studio.bookTitle,
    undefined,
    SCRIPT_WAIT,
  )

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
  await userEvent.click(await canvas.findByRole('tab', { name: copy.codeTab }))

  await expect(
    await canvas.findByText("'#9f1239'", undefined, SCRIPT_WAIT),
  ).toBeVisible()
  await expect(canvas.getByText("'round'")).toBeVisible()
}

async function waitsForAFullColor({ canvas, userEvent }: PlayStep) {
  const book = await findBookButton(canvas)
  const ownColor = canvas.getByPlaceholderText(copy.ownColorHint)

  await userEvent.type(ownColor, 'red')
  await expect(canvas.getByText(copy.ownColorProblem)).toBeVisible()
  await expect(findPlate(book)).toHaveStyle({ backgroundColor: BLACK })

  // Another tab doesn't take away what is only half typed.
  await userEvent.click(canvas.getByRole('tab', { name: copy.movementTab }))
  await userEvent.click(canvas.getByRole('tab', { name: copy.lookTab }))
  await expect(canvas.getByPlaceholderText(copy.ownColorHint)).toHaveValue(
    'red',
  )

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

async function walksWithTheArrows({ canvas, userEvent }: PlayStep) {
  const corners = within(
    await canvas.findByRole('radiogroup', { name: copy.cornersTitle }),
  )
  const soft = corners.getByRole('radio', { name: copy.corners.soft })
  const round = corners.getByRole('radio', { name: copy.corners.round })
  const square = corners.getByRole('radio', { name: copy.corners.square })

  await expect(soft).toBeChecked()
  soft.focus()

  await userEvent.keyboard('{ArrowRight}')
  await expect(round).toBeChecked()
  await expect(round).toHaveFocus()

  await userEvent.keyboard('{ArrowRight}')
  await expect(square).toBeChecked()
  await expect(square).toHaveFocus()

  // With Alt they belong to the browser, which goes back a page.
  await userEvent.keyboard('{Alt>}{ArrowLeft}{/Alt}')
  await expect(square).toBeChecked()

  // One stop for each setting, however many choices it has.
  await userEvent.tab()
  await expect(
    canvas.getByRole('radio', { name: copy.densities.regular }),
  ).toHaveFocus()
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

export const ArrowKeys: Story = {
  play: walksWithTheArrows,
}
