import type { Meta, StoryObj } from '@storybook/react-native'
import { Marquee } from 'base-native/marquee'
import { NoticeBar } from 'base-native/notice-bar'
import { ShimmerText } from 'base-native/shimmer-text'
import { Skeleton } from 'base-native/skeleton'
import { Spinner } from 'base-native/spinner'
import { StyleSheet, Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'

const WATCHED_MILLISECONDS = 500
const WAITING_WORDS = 'Reading the invoices'

const meta = {
  title: 'Endless moves',
  component: EndlessMoves,
} satisfies Meta<typeof EndlessMoves>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

function EndlessMoves() {
  return (
    <View style={looks.place}>
      <View testID="spinner">
        <Spinner entrance="none" />
      </View>
      <View testID="skeleton">
        <Skeleton entrance="none" style={looks.plate} />
      </View>
      <View testID="shimmer text">
        <ShimmerText>{WAITING_WORDS}</ShimmerText>
      </View>
      <View testID="marquee">
        <Marquee>
          <Text>Bread, milk, eggs and butter</Text>
        </Marquee>
      </View>
      <View testID="notice bar">
        <NoticeBar
          entrance="none"
          message="The lobby, the gym and the roof close tonight at ten"
        />
      </View>
    </View>
  )
}

function listEndlessMovements(part: HTMLElement) {
  const movements = part.getAnimations({ subtree: true })

  return movements.filter(function isEndless({ effect, playState }) {
    const { iterations } = effect?.getTiming() ?? {}

    return iterations == Number.POSITIVE_INFINITY && playState == 'running'
  })
}

async function movesWithoutDrawingAgain({ canvas }: PlayStep) {
  const parts = [
    canvas.getByTestId('spinner'),
    canvas.getByTestId('skeleton'),
    canvas.getByTestId('shimmer text'),
    canvas.getByTestId('marquee'),
    canvas.getByTestId('notice bar'),
  ]

  for (const part of parts) {
    await waitFor(function isMoving() {
      expect(listEndlessMovements(part)).not.toHaveLength(0)
    })
  }

  const changedParts: (string | undefined)[] = []

  const watcher = new MutationObserver(function noteChanges() {
    changedParts.push('drawn again')
  })

  for (const part of parts) {
    watcher.observe(part, { attributes: true, subtree: true })
  }

  await new Promise(function waitAMoment(finishWaiting) {
    setTimeout(finishWaiting, WATCHED_MILLISECONDS)
  })

  watcher.disconnect()

  await expect(changedParts).toEqual([])
}

const looks = StyleSheet.create({
  place: {
    width: 240,
    gap: 16,
  },
  plate: {
    height: 40,
  },
})

export const MoveWithoutReact: Story = { play: movesWithoutDrawingAgain }
