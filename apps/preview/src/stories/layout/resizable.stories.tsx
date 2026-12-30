import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { expect, fireEvent, waitFor } from 'storybook/test'
import { DirectionProvider } from 'touchmade/direction'
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from 'touchmade/resizable'

import copy from '@/copy/resizable.json'
import { ResizableExamples } from '@/examples/layout/resizable-examples'

const meta = {
  title: 'Resizable',
  component: ResizableExamples,
} satisfies Meta<typeof ResizableExamples>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

const EXTRA_PANEL = 'Extra'
const TOGGLE = 'Toggle the extra panel'
const LEADING_ID = 'leading-panel'

function LatePanel() {
  const [isExtraShown, setIsExtraShown] = useState(false)

  function toggleExtraPanel() {
    setIsExtraShown(isExtraShown == false)
  }

  return (
    <View>
      <Pressable accessibilityRole="button" onPress={toggleExtraPanel}>
        <Text>{TOGGLE}</Text>
      </Pressable>

      <ResizablePanelGroup entrance="none" style={styles.frame}>
        <ResizablePanel defaultSize={50}>
          <View testID={LEADING_ID}>
            <Text>{copy.leadingPanel}</Text>
          </View>
        </ResizablePanel>

        <ResizableHandle />

        <ResizablePanel defaultSize={50}>
          <Text>{copy.trailingPanel}</Text>
        </ResizablePanel>

        {isExtraShown && (
          <ResizablePanel>
            <Text>{EXTRA_PANEL}</Text>
          </ResizablePanel>
        )}
      </ResizablePanelGroup>
    </View>
  )
}

function readPanelWidth(panelChild: HTMLElement) {
  const panel = panelChild.parentElement

  if (panel == null) {
    return 0
  }

  return Math.round(panel.getBoundingClientRect().width)
}

async function showAndHideAPanel({ canvas, userEvent }: PlayStep) {
  const toggle = canvas.getByRole('button', { name: TOGGLE })
  const leading = canvas.getByTestId(LEADING_ID)
  const widthBefore = readPanelWidth(leading)

  await userEvent.click(toggle)

  await expect(canvas.getByText(EXTRA_PANEL)).toBeVisible()
  // A third panel without a size of its own takes a third of the row.
  await expect(readPanelWidth(leading)).toBeLessThan(widthBefore)
  await expect(readPanelWidth(leading)).toBeGreaterThan(widthBefore / 2)

  await userEvent.click(toggle)

  await expect(canvas.queryByText(EXTRA_PANEL)).toBeNull()
  await expect(readPanelWidth(leading)).toBe(widthBefore)
}

function RightToLeftSplit() {
  return (
    <DirectionProvider direction="rtl" entrance="none">
      <ResizablePanelGroup entrance="none" style={styles.frame}>
        <ResizablePanel>
          <View testID={LEADING_ID}>
            <Text>{copy.leadingPanel}</Text>
          </View>
        </ResizablePanel>

        <ResizableHandle style={styles.handle} />

        <ResizablePanel>
          <Text>{copy.trailingPanel}</Text>
        </ResizablePanel>
      </ResizablePanelGroup>
    </DirectionProvider>
  )
}

const DRAGGED_PIXELS = 40

async function dragTheSplitLeft({ canvas, canvasElement }: PlayStep) {
  const leading = canvas.getByTestId(LEADING_ID)
  const panel = leading.parentElement
  const handle = panel?.nextElementSibling

  if (handle == null) {
    throw new Error('The split has no handle', { cause: canvasElement })
  }

  const widthBefore = readPanelWidth(leading)
  const box = handle.getBoundingClientRect()
  const start = { clientX: box.x, clientY: box.y + box.height / 2 }
  const end = { ...start, clientX: start.clientX - DRAGGED_PIXELS }

  await fireEvent.mouseDown(handle, { button: 0, buttons: 1, ...start })

  // The first panel stands on the right, so it grows as the split goes left.
  // The group measures itself late, so the mouse goes on until it is followed.
  await waitFor(async function splitFollowsTheMouse() {
    await fireEvent.mouseMove(handle, { buttons: 1, ...end })
    await expect(readPanelWidth(leading) - widthBefore).toBeGreaterThan(30)
  })

  await fireEvent.mouseUp(handle, end)
}

const SPLIT_NAME = 'Width of the notes'

function NamedSplit() {
  return (
    <ResizablePanelGroup entrance="none" style={styles.frame}>
      <ResizablePanel defaultSize={50} minSize={25}>
        <View testID={LEADING_ID}>
          <Text>{copy.leadingPanel}</Text>
        </View>
      </ResizablePanel>

      <ResizableHandle label={SPLIT_NAME} withHandle />

      <ResizablePanel defaultSize={50} minSize={35}>
        <Text>{copy.trailingPanel}</Text>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}

function showNamedSplit() {
  return <NamedSplit />
}

async function moveTheSplitWithKeys({ canvas, userEvent }: PlayStep) {
  const split = canvas.getByRole('separator', { name: SPLIT_NAME })
  const leading = canvas.getByTestId(LEADING_ID)
  const widthBefore = readPanelWidth(leading)

  await expect(split).toHaveAttribute('aria-orientation', 'vertical')
  await expect(split).toHaveAttribute('aria-valuemin', '25')
  await expect(split).toHaveAttribute('aria-valuemax', '65')

  await userEvent.tab()
  await expect(split).toHaveFocus()

  await userEvent.keyboard('{ArrowRight}')
  await expect(split).toHaveAttribute('aria-valuenow', '60')
  await expect(readPanelWidth(leading)).toBeGreaterThan(widthBefore)

  await userEvent.keyboard('{ArrowRight}')
  await expect(split).toHaveAttribute('aria-valuenow', '65')

  await userEvent.keyboard('{Home}')
  await expect(split).toHaveAttribute('aria-valuenow', '25')

  await userEvent.keyboard('{End}{ArrowLeft}')
  await expect(split).toHaveAttribute('aria-valuenow', '55')

  await userEvent.keyboard('{Enter}')
  await expect(split).toHaveAttribute('aria-valuenow', '25')
  await userEvent.keyboard('{Enter}')
  await expect(split).toHaveAttribute('aria-valuenow', '55')
}

// The first panel stops at 65, because the other one keeps at least 35.
async function moveTheSplitWithPresses({ canvas, userEvent }: PlayStep) {
  const split = canvas.getByRole('separator', { name: SPLIT_NAME })

  await userEvent.click(split)
  await expect(split).toHaveAttribute('aria-valuenow', '60')

  await userEvent.click(split)
  await expect(split).toHaveAttribute('aria-valuenow', '65')

  // After the largest size it starts again at the smallest.
  await userEvent.click(split)
  await expect(split).toHaveAttribute('aria-valuenow', '25')
}

// Alt and an arrow go back a page, Cmd and an arrow go to the end of the page.
async function leaveShortcutsToTheBrowser({ canvas }: PlayStep) {
  const split = canvas.getByRole('separator', { name: SPLIT_NAME })

  for (const held of [{ altKey: true }, { ctrlKey: true }, { metaKey: true }]) {
    const isLeftToTheBrowser = fireEvent.keyDown(split, {
      key: 'ArrowRight',
      ...held,
    })

    await expect(isLeftToTheBrowser).toBe(true)
    await expect(split).toHaveAttribute('aria-valuenow', '50')
  }
}

async function dragTheSplitThereAndBack({ canvas }: PlayStep) {
  const split = canvas.getByRole('separator', { name: SPLIT_NAME })
  const box = split.getBoundingClientRect()
  const start = { clientX: box.x, clientY: box.y + 4 }
  const end = { ...start, clientX: start.clientX + DRAGGED_PIXELS }

  await fireEvent.mouseDown(split, { button: 0, buttons: 1, ...start })
  await waitFor(async function splitFollowsTheMouse() {
    await fireEvent.mouseMove(split, { buttons: 1, ...end })
    await expect(split).toHaveAttribute('aria-valuenow', '60')
  })
  await waitFor(async function splitIsBack() {
    await fireEvent.mouseMove(split, { buttons: 1, ...start })
    await expect(split).toHaveAttribute('aria-valuenow', '50')
  })
  await fireEvent.mouseUp(split, start)

  // A drag that ends where it began is not a press.
  await expect(split).toHaveAttribute('aria-valuenow', '50')
}

export const Horizontal: Story = {}

export const MovedWithTheKeyboard: Story = {
  render: showNamedSplit,
  play: moveTheSplitWithKeys,
}

export const MovedWithPresses: Story = {
  render: showNamedSplit,
  play: moveTheSplitWithPresses,
}

export const ShortcutsOfTheBrowser: Story = {
  render: showNamedSplit,
  play: leaveShortcutsToTheBrowser,
}

export const DraggedThereAndBack: Story = {
  render: showNamedSplit,
  play: dragTheSplitThereAndBack,
}

export const PanelShownLater: Story = {
  render: function showLatePanel() {
    return <LatePanel />
  },
  play: showAndHideAPanel,
}

export const RightToLeft: Story = {
  render: function showRightToLeftSplit() {
    return <RightToLeftSplit />
  },
  play: dragTheSplitLeft,
}

const styles = StyleSheet.create({
  frame: { width: 400, height: 120 },
  handle: { width: 8 },
})
