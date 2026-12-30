import type { Meta, StoryObj } from '@storybook/react-native'
import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { useDesign } from 'touchmade/design-provider'

import { MovingBell } from '../../../../../packages/ui/src/icons/moving/bell-moving'
import { MovingCheck } from '../../../../../packages/ui/src/icons/moving/check-moving'
import { MovingClose } from '../../../../../packages/ui/src/icons/moving/close-moving'
import { MovingCopy } from '../../../../../packages/ui/src/icons/moving/copy-moving'
import { MovingDelete } from '../../../../../packages/ui/src/icons/moving/delete-moving'
import { MovingDownload } from '../../../../../packages/ui/src/icons/moving/download-moving'
import { MovingHeart } from '../../../../../packages/ui/src/icons/moving/heart-moving'
import { MovingLock } from '../../../../../packages/ui/src/icons/moving/lock-moving'
import { MovingPlay } from '../../../../../packages/ui/src/icons/moving/play-moving'

const ICON_SIZES = [16, 24, 48]

function MovingIconRows() {
  const design = useDesign()
  const [presses, setPresses] = useState(0)

  function handlePress() {
    setPresses(presses + 1)
  }

  const isOn = presses % 2 == 1

  return (
    <View style={styles.page}>
      <Pressable accessibilityRole="button" onPress={handlePress}>
        <Text style={{ color: design.foreground }}>Move the icons</Text>
      </Pressable>
      {ICON_SIZES.map(function drawRow(size) {
        return (
          <View key={size} style={styles.row} testID={`row-${size}`}>
            <MovingBell moveOn={presses} size={size} />
            <MovingHeart isLiked={isOn} size={size} />
            <MovingCheck moveOn={presses} size={size} />
            <MovingClose moveOn={presses} size={size} />
            <MovingDelete moveOn={presses} size={size} />
            <MovingCopy moveOn={presses} size={size} />
            <MovingDownload moveOn={presses} size={size} />
            <MovingLock isLocked={isOn == false} size={size} />
            <MovingPlay isPlaying={isOn} size={size} />
          </View>
        )
      })}
    </View>
  )
}

const meta = {
  title: 'Moving icons',
  component: MovingIconRows,
} satisfies Meta<typeof MovingIconRows>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function readShapes(row: Element) {
  return row.querySelectorAll('path, rect, circle')
}

function readPaths(row: Element) {
  return [...row.querySelectorAll('path')].map(function readPath(path) {
    return path.getAttribute('d')
  })
}

async function movesOnAPressAndChangesPairs({ canvas, userEvent }: PlayStep) {
  const row = canvas.getByTestId('row-24')
  const pathsBefore = readPaths(row)

  await userEvent.click(canvas.getByRole('button', { name: 'Move the icons' }))

  // The lock opens and play turns into two boxes.
  await waitFor(async function hasNewDrawings() {
    await expect(readPaths(row)).not.toEqual(pathsBefore)
  })
  await expect(readShapes(row).length).toBeGreaterThan(pathsBefore.length)
}

export const Default: Story = {
  play: movesOnAPressAndChangesPairs,
}

const styles = StyleSheet.create({
  page: {
    gap: 16,
    padding: 16,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
})
