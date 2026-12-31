import { type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { ScrollFade } from 'touchmade/scroll-fade'

import type { AppKit } from '@/app-kit/kit-address'
import { KitPhone } from '@/app-kit/kit-phone'
import type { PhoneStart } from '@/app-kit/use-kit-picks'
import kitCopy from '@/copy/app-kit.json'
import copy from '@/copy/design-editor.json'
import { docsColors, readStageColor } from '@/docs/theme/docs-colors'

import { LatePart } from './late-part'
import { LateCodeView, LateSettingsBoard, LateSettingsWall } from './late-views'
import { measurePhoneWidth, STAGE_GAP, TOOLS_WIDTH } from './stage-room'
import { TextTabs } from './text-tabs'

export type StageView = 'app' | 'controls' | 'wall' | 'code'

interface StageProps {
  kit: AppKit
  phoneStart: PhoneStart
  shownView: StageView
  isWide: boolean
  // Random, the sets and the way back.
  start: ReactNode
  // Only a wide stage has room for it.
  pickedShelf: ReactNode
  onChooseView: (view: StageView) => void
}

const NOT_MEASURED = { width: 0, height: 0 }

// What is being designed. It is always in view, whatever is chosen beside it.
export function Stage({
  kit,
  phoneStart,
  shownView,
  isWide,
  start,
  pickedShelf,
  onChooseView,
}: StageProps) {
  const styles = useStyles(createStyles)
  const [stageSize, setStageSize] = useState(NOT_MEASURED)
  const [wasBoardOpened, setBoardOpened] = useState(false)

  if (shownView == 'controls' && wasBoardOpened == false) {
    setBoardOpened(true)
  }

  function handleLayout(event: LayoutChangeEvent) {
    setStageSize(event.nativeEvent.layout)
  }

  return (
    <View
      id="design-result"
      style={[styles.stage, isWide == false && styles.narrowStage]}
      onLayout={handleLayout}
    >
      <View style={styles.top}>
        <TextTabs
          chosenName={shownView}
          tabs={stageViews}
          onChoose={onChooseView}
        />
      </View>

      {/* These two only hide, so what was typed or locked is still there. */}
      <View style={[styles.appView, shownView != 'app' && styles.hidden]}>
        <View style={[styles.tools, isWide && styles.wideTools]}>
          {start}
          {isWide && (
            <View style={styles.pickedRoom}>
              <Text style={styles.pickedTitle}>{kitCopy.pickedTitle}</Text>
              <ScrollFade
                fadeColor={readStageColor('exampleWall')}
                style={styles.pickedScroller}
              >
                {pickedShelf}
              </ScrollFade>
            </View>
          )}
        </View>
        <View style={styles.phonePlace}>
          {stageSize.height > 0 && (
            <KitPhone
              kit={kit}
              pickedName={phoneStart.pickedName}
              startCount={phoneStart.count}
              width={measurePhoneWidth(stageSize, isWide)}
            />
          )}
        </View>
      </View>

      {wasBoardOpened && (
        <ScrollView
          style={[styles.wholeView, shownView != 'controls' && styles.hidden]}
        >
          <LatePart>
            <LateSettingsBoard settings={kit.settings} />
          </LatePart>
        </ScrollView>
      )}

      {shownView == 'wall' && (
        <ScrollView style={styles.wholeView}>
          <LatePart>
            <LateSettingsWall settings={kit.settings} />
          </LatePart>
        </ScrollView>
      )}

      {shownView == 'code' && (
        <ScrollView style={styles.wholeView}>
          <LatePart>
            <LateCodeView settings={kit.settings} />
          </LatePart>
        </ScrollView>
      )}
    </View>
  )
}

const stageViews: readonly { name: StageView; title: string }[] = [
  { name: 'app', title: kitCopy.tab },
  { name: 'controls', title: copy.controlsTab },
  { name: 'wall', title: copy.wallTab },
  { name: 'code', title: copy.codeTab },
]

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    stage: {
      flex: 1,
      minWidth: 0,
      height: '100%',
      overflow: 'hidden',
      borderRadius: 20,
      borderCurve: 'continuous',
      backgroundColor: readStageColor('exampleWall'),
    },
    // It reaches both edges of a phone, and the choices go under it.
    narrowStage: {
      marginHorizontal: -16,
      borderRadius: 0,
      borderBottomWidth: 1,
      borderBottomColor: docsColors.hairline,
    },
    top: {
      height: 48,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
    },
    appView: {
      flex: 1,
      minHeight: 0,
      flexDirection: 'row',
      justifyContent: 'center',
      gap: STAGE_GAP,
      paddingHorizontal: STAGE_GAP,
    },
    tools: {
      flex: 1,
      minWidth: 0,
      maxWidth: 260,
    },
    wideTools: {
      flexGrow: 0,
      flexShrink: 0,
      flexBasis: TOOLS_WIDTH,
      gap: 20,
    },
    pickedRoom: {
      flex: 1,
      minHeight: 0,
      gap: 10,
    },
    pickedTitle: {
      color: design.foreground,
      fontSize: 13,
      fontWeight: '600',
    },
    pickedScroller: {
      flex: 1,
      minHeight: 0,
    },
    phonePlace: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'flex-end',
      paddingBottom: 24,
    },
    wholeView: {
      flex: 1,
      minHeight: 0,
      paddingHorizontal: 12,
    },
    hidden: {
      display: 'none',
    },
  })

  return styles
}

prepareStyles(createStyles)
