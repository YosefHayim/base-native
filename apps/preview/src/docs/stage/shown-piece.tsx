import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { DirectionProvider } from 'touchmade/direction'

import { docsColors, readStageColor } from '../docs-colors'
import {
  connectControls,
  drawWithSettings,
  listPanelSettings,
  readStartValues,
} from '../playground-section/drawing'
import type { Playground } from '../playground-section/playground'
import { writeMountKey } from '../playground-section/settings'
import { ScreenPhone } from '../screen-phone'
import { FittedPiece } from './fitted-piece'
import type { StageState } from './stage-state'

interface ShownPieceProps {
  // The component in its small app, as its page describes it.
  showcase: ReactNode
  playground: Playground | null
  stageState: StageState
  isInDevice?: boolean
}

// The real component: in its small app, or by itself while settings change it.
export function ShownPiece({
  showcase,
  playground,
  stageState,
  isInDevice = false,
}: ShownPieceProps) {
  const { direction, playCount, isTryingSettings } = stageState
  const isDrawnWithSettings = isTryingSettings && playground != null
  const isScreen = playground?.isScreen == true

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
      {isDrawnWithSettings && (
        <PieceWithSettings
          isInDevice={isInDevice}
          playground={playground}
          stageState={stageState}
        />
      )}
      {isDrawnWithSettings == false && showcase}
    </DirectionProvider>
  )
}

interface PieceWithSettingsProps {
  playground: Playground
  stageState: StageState
  isInDevice: boolean
}

function PieceWithSettings({
  playground,
  stageState,
  isInDevice,
}: PieceWithSettingsProps) {
  const { changedValues, playCount, onChange } = stageState
  const isWide = playground.isWide == true
  const drawing = drawWithSettings(playground, changedValues)
  const connectedDrawing = connectControls(playground, drawing, onChange)

  const mountKey = writeMountKey({
    settings: listPanelSettings(playground),
    values: { ...readStartValues(playground), ...changedValues },
    startCount: playCount,
  })

  if (playground.isScreen == true) {
    return (
      <ScreenPhone>
        <View key={mountKey} style={looks.wholeScreen}>
          {connectedDrawing}
        </View>
      </ScreenPhone>
    )
  }

  // A phone has its own screen, so the plate around the component goes.
  if (isInDevice) {
    return (
      <View key={mountKey} style={isWide && looks.wide}>
        {connectedDrawing}
      </View>
    )
  }

  if (isWide) {
    return (
      <View style={[looks.plate, looks.widePlate]}>
        <View key={mountKey}>{connectedDrawing}</View>
      </View>
    )
  }

  return (
    <View style={looks.plate}>
      <FittedPiece mostTimes={1.4} room={{ width: 220, height: 96 }}>
        <View key={mountKey}>{connectedDrawing}</View>
      </FittedPiece>
    </View>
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
  wholeScreen: {
    width: '100%',
    flex: 1,
    minHeight: 0,
  },
  wide: {
    width: '100%',
  },
  plate: {
    width: '100%',
    maxWidth: 400,
    minHeight: 200,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: `0px 30px 60px -28px ${readStageColor('stageShade')}`,
  },
  widePlate: {
    maxWidth: 860,
    alignItems: 'stretch',
    padding: 24,
  },
})
