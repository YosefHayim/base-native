import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { expect } from 'storybook/test'
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from 'touchmade/resizable'

import copy from '@/copy/resizable.json'
import { ResizablePreview } from '@/pages/resizable-preview'

const meta = {
  title: 'Resizable',
  component: ResizablePreview,
} satisfies Meta<typeof ResizablePreview>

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

      <ResizablePanelGroup entrance="none" style={looks.frame}>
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

export const Horizontal: Story = {}

export const PanelShownLater: Story = {
  render: function showLatePanel() {
    return <LatePanel />
  },
  play: showAndHideAPanel,
}

const looks = StyleSheet.create({
  frame: { width: 400, height: 120 },
})
