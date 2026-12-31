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

import type { AppKit } from '@/app-kit/kit-address'
import { KitPhone } from '@/app-kit/kit-phone'
import type { PhoneStart } from '@/app-kit/use-kit-picks'
import kitCopy from '@/copy/app-kit.json'
import copy from '@/copy/design-editor.json'
import { docsColors, readStageColor } from '@/docs/theme/docs-colors'
import { PHONE_HEIGHT, PHONE_WIDTH } from '@/home/phone-device'

import { CodeView } from './code-view'
import { SettingsBoard } from './settings-board'
import { SettingsWall } from './settings-wall'
import { TextTabs } from './text-tabs'

export type StageView = 'app' | 'controls' | 'wall' | 'code'

interface StageProps {
  kit: AppKit
  phoneStart: PhoneStart
  shownView: StageView
  isWide: boolean
  // Random, the sets and the way back.
  start: ReactNode
  // False where the stage has no room for it.
  pickedList: ReactNode
  onChooseView: (view: StageView) => void
}

// What is being designed. It is always in view, whatever is chosen beside it.
export function Stage({
  kit,
  phoneStart,
  shownView,
  isWide,
  start,
  pickedList,
  onChooseView,
}: StageProps) {
  const styles = useStyles(createStyles)
  const [stageHeight, setStageHeight] = useState(0)
  const [wasBoardOpened, setBoardOpened] = useState(false)

  if (shownView == 'controls' && wasBoardOpened == false) {
    setBoardOpened(true)
  }

  function handleLayout(event: LayoutChangeEvent) {
    setStageHeight(event.nativeEvent.layout.height)
  }

  const phoneHeight = stageHeight - measureRoomAroundPhone(isWide)
  const phoneWidth = (phoneHeight / PHONE_HEIGHT) * PHONE_WIDTH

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
          {pickedList != false && (
            <View style={styles.pickedRoom}>
              <Text style={styles.pickedTitle}>{kitCopy.pickedTitle}</Text>
              <ScrollView
                showsVerticalScrollIndicator={false}
                style={styles.scroller}
              >
                {pickedList}
              </ScrollView>
            </View>
          )}
        </View>
        <View style={styles.phonePlace}>
          {stageHeight > 0 && (
            <KitPhone
              kit={kit}
              pickedName={phoneStart.pickedName}
              startCount={phoneStart.count}
              width={phoneWidth}
            />
          )}
        </View>
      </View>

      {wasBoardOpened && (
        <ScrollView
          style={[
            styles.scroller,
            styles.wholeView,
            shownView != 'controls' && styles.hidden,
          ]}
        >
          <SettingsBoard settings={kit.settings} />
        </ScrollView>
      )}

      {shownView == 'wall' && (
        <ScrollView style={[styles.scroller, styles.wholeView]}>
          <SettingsWall settings={kit.settings} />
        </ScrollView>
      )}

      {shownView == 'code' && (
        <ScrollView style={[styles.scroller, styles.wholeView]}>
          <CodeView settings={kit.settings} />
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

const TOP_HEIGHT = 48
const PHONE_SHADOW_ROOM = 24

// On a wide stage the phone stands beside the tabs and gets the whole height.
function measureRoomAroundPhone(isWide: boolean) {
  if (isWide) {
    return PHONE_SHADOW_ROOM * 2
  }

  return TOP_HEIGHT + PHONE_SHADOW_ROOM
}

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
      height: TOP_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
    },
    appView: {
      flex: 1,
      minHeight: 0,
      flexDirection: 'row',
      gap: 16,
      paddingHorizontal: 16,
      paddingBottom: 16,
    },
    tools: {
      flex: 1,
      minWidth: 0,
    },
    wideTools: {
      flexGrow: 0,
      flexShrink: 0,
      flexBasis: 216,
      gap: 20,
    },
    pickedRoom: {
      flex: 1,
      minHeight: 0,
      gap: 6,
    },
    pickedTitle: {
      color: design.foreground,
      fontSize: 13,
      fontWeight: '600',
    },
    scroller: {
      flex: 1,
      minHeight: 0,
    },
    phonePlace: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'flex-end',
      paddingBottom: 8,
    },
    wholeView: {
      paddingHorizontal: 12,
    },
    hidden: {
      display: 'none',
    },
  })

  return styles
}

prepareStyles(createStyles)
