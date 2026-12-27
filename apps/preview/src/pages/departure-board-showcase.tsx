import { Button } from 'base-native/button'
import { DepartureBoard } from 'base-native/departure-board'
import { design } from 'base-native/design'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/departure-board.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

const boardColumns = [
  { title: copy.timeTitle, cells: 5 },
  { title: copy.toTitle, cells: 7 },
  { title: copy.platformTitle, label: copy.platformLabel, cells: 2 },
  { title: copy.delayTitle, cells: 3, accent: true },
]

export function DepartureBoardShowcase() {
  const [updateIndex, setUpdateIndex] = useState(0)

  const updates = copy.showcaseUpdates
  const shownUpdate = updates[updateIndex]
  const isLastUpdate = updateIndex == updates.length - 1

  if (shownUpdate == null) {
    return null
  }

  function showNextUpdate() {
    if (isLastUpdate) {
      setUpdateIndex(0)
      return
    }

    setUpdateIndex(updateIndex + 1)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <View style={looks.place}>
          <Text style={looks.title}>{copy.showcaseTitle}</Text>
          <Text style={looks.line}>{copy.showcaseDay}</Text>
        </View>
        <Text style={looks.clock}>{shownUpdate.clock}</Text>
      </View>

      <DepartureBoard
        columns={boardColumns}
        label={copy.showcaseBoardLabel}
        rows={shownUpdate.rows}
        size="sm"
        style={looks.board}
      />

      <View style={looks.update}>
        <Text style={looks.news}>{shownUpdate.news}</Text>
        <Button
          entrance="none"
          label={pickButtonLabel(isLastUpdate)}
          onPress={showNextUpdate}
        />
      </View>
    </ShowcaseSheet>
  )
}

function pickButtonLabel(isLastUpdate: boolean) {
  if (isLastUpdate) {
    return copy.showcaseAgain
  }

  return copy.showcaseNext
}

const looks = StyleSheet.create({
  heading: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  place: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  clock: {
    color: design.foreground,
    fontSize: 20,
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.4,
  },
  board: {
    width: '100%',
  },
  update: {
    gap: 16,
  },
  news: {
    color: design.foreground,
    fontSize: 15,
    lineHeight: 21,
  },
})
