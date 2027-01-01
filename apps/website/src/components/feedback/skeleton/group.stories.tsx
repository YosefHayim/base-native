import type { Meta, StoryObj } from '@storybook/react-native'
import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { expect, waitFor } from 'storybook/test'
import { Skeleton } from 'touchmade/skeleton'

import { SkeletonGroup } from '../../../../../../packages/ui/src/feedback/skeleton-group'

const ROWS = ['first', 'second', 'third']

interface LoadingListProps {
  // How long the answer takes. Without it, it never comes.
  answerAfter?: number
}

function LoadingList({ answerAfter }: LoadingListProps) {
  const [isBusy, setIsBusy] = useState(true)

  useEffect(
    function answerLater() {
      if (answerAfter == null) {
        return
      }

      const answer = setTimeout(function arrive() {
        setIsBusy(false)
      }, answerAfter)

      return function forget() {
        clearTimeout(answer)
      }
    },
    [answerAfter],
  )

  const plates = ROWS.map(function showPlates(row) {
    return (
      <View key={row} style={styles.row}>
        <Skeleton style={styles.picture} />
        <Skeleton style={styles.line} />
      </View>
    )
  })

  return (
    <SkeletonGroup
      arrivedLabel="The list is here"
      busy={isBusy}
      label="The list is loading"
      plates={plates}
      style={styles.list}
    >
      {ROWS.map(function showRow(row) {
        return (
          <View key={row} style={styles.row}>
            <Text>{`The ${row} row`}</Text>
          </View>
        )
      })}
    </SkeletonGroup>
  )
}

const styles = StyleSheet.create({
  list: {
    width: 280,
    margin: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 64,
  },
  picture: {
    width: 48,
    height: 48,
  },
  line: {
    height: 16,
    flex: 1,
  },
})

const meta = {
  title: 'Skeleton/Group',
  component: LoadingList,
} satisfies Meta<typeof LoadingList>

export default meta

type Story = StoryObj<typeof meta>

export const StillLoading: Story = {}

export const PlatesThenContent: Story = {
  args: { answerAfter: 600 },
  async play({ canvas }) {
    await waitFor(function loadingIsSaid() {
      expect(canvas.getByText('The list is loading')).toBeInTheDocument()
    })

    await waitFor(
      function contentIsHere() {
        expect(canvas.getByText('The first row')).toBeVisible()
      },
      { timeout: 3000 },
    )

    await expect(canvas.getByText('The list is here')).toBeInTheDocument()
  },
}

export const FastAnswerSaysNothing: Story = {
  args: { answerAfter: 100 },
  async play({ canvas }) {
    await waitFor(function contentIsHere() {
      expect(canvas.getByText('The first row')).toBeVisible()
    })

    await expect(canvas.queryByText('The list is loading')).toBeNull()
    await expect(canvas.queryByText('The list is here')).toBeNull()
  },
}
