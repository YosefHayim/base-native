import { type ReactNode, useState } from 'react'
import { StyleSheet } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'

import type { Playground } from '@/docs/playground-section/playground'
import { ExampleWithSettings } from './example-with-settings'
import { createFirstControl } from './first-control'
import type { StageState } from './stage-state'

interface ShownPieceProps {
  // The component in its small app, as its page describes it.
  showcase: ReactNode
  playground: Playground | null
  stageState: StageState
}

// The example of the page. The settings change this one, never a copy of it.
export function ShownPiece({
  showcase,
  playground,
  stageState,
}: ShownPieceProps) {
  const { direction, playCount, changedValues, shownControl } = stageState
  const isScreen = playground?.isScreen == true

  const [firstControl] = useState(function createOnce() {
    return createFirstControl(shownControl.show)
  })

  return (
    <DirectionProvider
      key={playCount}
      direction={direction}
      entrance="none"
      style={[
        looks.piece,
        playground?.isWide == true && looks.widePiece,
        isScreen && looks.screen,
      ]}
    >
      {playground == null && showcase}
      {playground != null && (
        <ExampleWithSettings
          changedValues={changedValues}
          firstControl={firstControl}
          playground={playground}
          onChange={stageState.onChange}
        >
          {showcase}
        </ExampleWithSettings>
      )}
    </DirectionProvider>
  )
}

const looks = StyleSheet.create({
  // The most a showcase gets, however large the window is.
  piece: {
    width: '100%',
    maxWidth: 720,
    alignItems: 'center',
    alignSelf: 'center',
  },
  widePiece: {
    maxWidth: 860,
  },
  screen: {
    maxWidth: '100%',
    flex: 1,
    alignItems: 'center',
    minHeight: 0,
  },
})
