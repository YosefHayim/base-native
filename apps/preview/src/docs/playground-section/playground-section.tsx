import type { Design } from 'base-native/design'
import { prepareLooks, useLooks } from 'base-native/design-provider'
import { useState } from 'react'
import { StyleSheet, useWindowDimensions, View } from 'react-native'

import en from '@/en.json'

import { CodeText } from '../code-box'
import { CopyCodeButton } from '../copy-code-button'
import { docsColors } from '../docs-colors'
import { ScreenPhone } from '../screen-phone'
import { writeCodeSample } from './code-sample'
import {
  connectControls,
  drawWithSettings,
  listPanelSettings,
  readStartValues,
} from './drawing'
import type { Playground } from './playground'
import { isEntrance, type SettingValues, writeMountKey } from './settings'
import { SettingsPanel } from './settings-panel'
import { RoundedFrame, StickyDrawing } from './stage-boxes'

const NARROWEST_WINDOW_WITH_SIDE_PANEL = 768

interface PlaygroundSectionProps {
  playground: Playground
}

export function PlaygroundSection({ playground }: PlaygroundSectionProps) {
  const [changedValues, setChangedValues] = useState<SettingValues>({})
  const [startCount, setStartCount] = useState(0)

  const looks = useLooks(describeLooks)
  const viewport = useWindowDimensions()

  const isNarrow = viewport.width < NARROWEST_WINDOW_WITH_SIDE_PANEL
  const isWide = playground.isWide == true && isNarrow == false
  const settings = listPanelSettings(playground)
  const startValues = readStartValues(playground)
  const shownValues = { ...startValues, ...changedValues }
  const drawing = drawWithSettings(playground, changedValues)
  const codeSample = writeCodeSample(playground, drawing)

  function handleChange(settingId: string, nextValue: unknown) {
    const isChosenAgain = shownValues[settingId] == nextValue
    const changedSetting = settings.find(function hasId(setting) {
      return setting.id == settingId
    })

    if (isChosenAgain && changedSetting != null && isEntrance(changedSetting)) {
      setStartCount(startCount + 1)

      return
    }

    setChangedValues(function keepOtherChanges(currentValues) {
      return { ...currentValues, [settingId]: nextValue }
    })
  }

  function handleReset() {
    setChangedValues({})
    setStartCount(startCount + 1)
  }

  const mountKey = writeMountKey({ settings, values: shownValues, startCount })

  const panelLayout = pickPanelLayout(isNarrow, isWide)

  let drawnControl = (
    <View
      key={mountKey}
      style={[looks.drawing, playground.isWide == true && looks.wideDrawing]}
    >
      {connectControls(playground, drawing, handleChange)}
    </View>
  )

  if (playground.isScreen == true) {
    drawnControl = (
      <ScreenPhone>
        <View key={mountKey} style={looks.wholeScreen}>
          {connectControls(playground, drawing, handleChange)}
        </View>
      </ScreenPhone>
    )
  }

  return (
    <RoundedFrame>
      <View style={looks.frame}>
        <View
          style={[
            looks.stageAndPanel,
            isNarrow && looks.stackedPanel,
            isWide && looks.panelOnTop,
          ]}
        >
          <View
            style={[
              looks.stage,
              panelLayout == 'beside' && looks.stageBesidePanel,
              isNarrow && looks.narrowStage,
              isWide && looks.wideStage,
            ]}
          >
            {panelLayout == 'beside' && (
              <StickyDrawing>{drawnControl}</StickyDrawing>
            )}
            {panelLayout != 'beside' && drawnControl}
          </View>

          <SettingsPanel
            layout={panelLayout}
            settings={settings}
            shownValues={shownValues}
            onChange={handleChange}
            onReset={handleReset}
          />
        </View>

        <View style={looks.code}>
          <View style={looks.codeText}>
            <CodeText sample={codeSample} />
          </View>
          <CopyCodeButton
            copiedLabel={en.copiedCode}
            label={en.copyCode}
            sample={codeSample}
          />
        </View>
      </View>
    </RoundedFrame>
  )
}

function pickPanelLayout(isNarrow: boolean, isWide: boolean) {
  if (isNarrow) {
    return 'below'
  }

  if (isWide) {
    return 'above'
  }

  return 'beside'
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      borderWidth: 1,
      borderColor: docsColors.hairline,
      borderRadius: 16,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    stageAndPanel: {
      flexDirection: 'row',
    },
    stackedPanel: {
      flexDirection: 'column',
    },
    // The panel stays where it is when the drawing gets taller or shorter.
    panelOnTop: {
      flexDirection: 'column-reverse',
    },
    stage: {
      flexBasis: 0,
      flexGrow: 1,
      minWidth: 0,
      minHeight: 320,
      alignItems: 'center',
      justifyContent: 'center',
      padding: 32,
      backgroundColor: docsColors.stage,
    },
    stageBesidePanel: {
      justifyContent: 'flex-start',
    },
    narrowStage: {
      flexBasis: 'auto',
      minHeight: 240,
      paddingHorizontal: 16,
    },
    wideStage: {
      flexBasis: 'auto',
      alignItems: 'stretch',
      padding: 24,
    },
    drawing: {
      maxWidth: '100%',
    },
    wholeScreen: {
      flex: 1,
    },
    wideDrawing: {
      alignSelf: 'stretch',
    },
    code: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
      borderTopWidth: 1,
      borderTopColor: docsColors.hairline,
      paddingStart: 20,
      paddingEnd: 12,
      paddingVertical: 14,
    },
    codeText: {
      flex: 1,
      minWidth: 0,
      paddingVertical: 5,
    },
  })

  return looks
}

prepareLooks(describeLooks)
