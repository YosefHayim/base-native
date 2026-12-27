import type { Meta, StoryObj } from '@storybook/react-native'
import { Button } from 'base-native/button'
import { useState } from 'react'
import { View } from 'react-native'
import { expect, screen, waitFor, within } from 'storybook/test'
import copy from '@/copy/design-editor.json'
import studio from '@/copy/pottery-studio.json'
import { type DesignAddress, readDesignAddress } from '@/design-editor/address'
import { DesignEditor } from '@/design-editor/editor'
import { storeThemeMode } from '@/docs/theme-document'

interface SharedEditorProps {
  address: DesignAddress
}

const docsButton = 'A button of the docs'

function SharedEditor({ address }: SharedEditorProps) {
  const [settings, setSettings] = useState(function readFirstSettings() {
    return readDesignAddress(address)
  })

  return (
    <View>
      <Button entrance="none" label={docsButton} />
      <DesignEditor settings={settings} onSettingsChange={setSettings} />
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

  await expect(book).toHaveStyle({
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
  await expect(await findBookButton(canvas)).toHaveStyle({
    backgroundColor: WINE,
    borderTopLeftRadius: '14px',
    height: '32px',
  })
}

async function showsTheDefaultDesign({ canvas }: PlayStep) {
  await expect(await findBookButton(canvas)).toHaveStyle({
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
  await expect(await findBookButton(canvas)).toHaveStyle({
    backgroundColor: WINE,
  })
  await expect(canvas.getByRole('button', { name: docsButton })).toHaveStyle({
    backgroundColor: BLACK,
    height: '36px',
  })

  await userEvent.click(await findBookButton(canvas))

  await expect(
    await screen.findByRole('button', { name: studio.bookDialogConfirm }),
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
  await expect(book).toHaveStyle({ backgroundColor: BLACK })

  await userEvent.clear(ownColor)
  await userEvent.type(ownColor, '2563EB')
  await expect(canvas.queryByText(copy.ownColorProblem)).toBeNull()
  await expect(book).toHaveStyle({ backgroundColor: BLUE })
}

async function goesBackToTheDefault(step: PlayStep) {
  const { canvas, userEvent } = step
  const settings = within(canvas.getByRole('group', { name: copy.settings }))

  await userEvent.click(settings.getByRole('button', { name: copy.reset }))
  await showsTheDefaultDesign(step)
}

export const ChangesEveryControl: Story = {
  play: repaintsEveryControl,
}

export const SharedAddress: Story = {
  args: {
    address: { brand: '9f1239', corners: 'round', density: 'compact' },
  },
  play: showsTheSharedDesign,
}

export const WrongAddress: Story = {
  args: {
    address: { brand: 'nope', corners: 'bananas', density: 'huge' },
  },
  play: showsTheDefaultDesign,
}

export const DarkSite: Story = {
  play: followsTheSite,
}

export const DocsKeepTheirColors: Story = {
  args: { address: { brand: '9f1239', density: 'roomy' } },
  play: leavesTheDocsAlone,
}

export const CodeOfTheDesign: Story = {
  args: { address: { brand: '9f1239', corners: 'round' } },
  play: writesTheCodeOfTheDesign,
}

export const OwnColor: Story = {
  play: waitsForAFullColor,
}

export const Reset: Story = {
  args: { address: { brand: '9f1239', corners: 'round', mode: 'dark' } },
  play: goesBackToTheDefault,
}
