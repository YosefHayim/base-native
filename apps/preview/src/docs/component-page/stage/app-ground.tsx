import type { ReactNode } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'

import type { Playground } from '@/docs/playground-section/playground'
import { ShownPiece } from './shown-piece'
import { ScreenGroundContext, type StageState } from './stage-state'

interface AppGroundProps {
  showcase: ReactNode
  playground: Playground | null
  stageState: StageState
}

// The component as the only thing in an app, which fills its window.
export function AppGround({
  showcase,
  playground,
  stageState,
}: AppGroundProps) {
  const piece = (
    <ShownPiece
      playground={playground}
      showcase={showcase}
      stageState={stageState}
    />
  )

  // A phone shows app screens without a window, so this is the tablet.
  if (playground?.isScreen == true) {
    return (
      <ScreenGroundContext
        value={{
          kind: 'window',
          device: 'tablet',
          onNoteChange: stageState.onNoteChange,
        }}
      >
        <View style={styles.ground}>{piece}</View>
      </ScreenGroundContext>
    )
  }

  return (
    <ScrollView contentContainerStyle={styles.app} style={styles.ground}>
      {piece}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  ground: {
    flex: 1,
    backgroundColor: design.background,
  },
  app: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
})
