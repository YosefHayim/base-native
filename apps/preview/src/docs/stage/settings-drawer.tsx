import { useState, useSyncExternalStore } from 'react'
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native'

import en from '@/en.json'

import { docsColors, readStageColor } from '../docs-colors'
import { listPanelSettings } from '../playground-section/drawing'
import type { Playground } from '../playground-section/playground'
import type { SettingValues } from '../playground-section/settings'
import { SettingsPanel } from '../playground-section/settings-panel'
import { WindowBox } from '../window-box'
import type { WindowLook } from '../window-look'
import { narrowestWindowWithTopLinks, pageSide } from '../window-widths'
import { readExampleValues } from './example-values'
import type { ShownControl } from './first-control'
import { SETTINGS_WIDTH } from './settings-room'

export interface SettingsDrawerProps {
  playground: Playground
  changedValues: SettingValues
  shownControl: ShownControl
  onChange: (settingId: string, nextValue: unknown) => void
  onReset: () => void
}

// The settings lie over free room of the stage. More below shows as a soft edge.
export function SettingsDrawer({
  playground,
  changedValues,
  shownControl,
  onChange,
  onReset,
}: SettingsDrawerProps) {
  const [scrolledTo, setScrolledTo] = useState(0)
  const [seenHeight, setSeenHeight] = useState(0)
  const [wholeHeight, setWholeHeight] = useState(0)

  const control = useSyncExternalStore(
    shownControl.follow,
    shownControl.read,
    shownControl.read,
  )

  const hasMoreBelow = scrolledTo + seenHeight < wholeHeight - 4

  function rememberPlace(event: NativeSyntheticEvent<NativeScrollEvent>) {
    setScrolledTo(event.nativeEvent.contentOffset.y)
  }

  return (
    <WindowBox
      id="stage-settings-place"
      style={looks.place}
      windowLooks={placeLooks}
    >
      <WindowBox
        accessibilityLabel={en.playgroundSettings}
        id="stage-settings"
        role="complementary"
        style={looks.drawer}
        tabIndex={-1}
        windowLooks={drawerLooks}
      >
        <View
          id={hasMoreBelow ? 'stage-settings-with-more' : 'stage-settings-end'}
          style={looks.edge}
        >
          <ScrollView
            id="stage-settings-list"
            scrollEventThrottle={32}
            style={looks.list}
            onContentSizeChange={function readWholeHeight(_width, height) {
              setWholeHeight(height)
            }}
            onLayout={function readSeenHeight({ nativeEvent }) {
              setSeenHeight(nativeEvent.layout.height)
            }}
            onScroll={rememberPlace}
          >
            <SettingsPanel
              layout="below"
              settings={listPanelSettings(playground)}
              shownValues={{
                ...readExampleValues(playground, control),
                ...changedValues,
              }}
              onChange={onChange}
              onReset={onReset}
            />
          </ScrollView>
        </View>
      </WindowBox>
    </WindowBox>
  )
}

const looks = StyleSheet.create({
  place: {
    position: 'absolute',
    end: pageSide,
    bottom: 96,
    zIndex: 2,
    width: SETTINGS_WIDTH,
    pointerEvents: 'box-none',
  },
  drawer: {
    maxHeight: 560,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 20,
    borderCurve: 'continuous',
    backgroundColor: readStageColor('seeThroughSurface'),
    boxShadow: `0px 30px 60px -34px ${readStageColor('stageShade')}`,
  },
  edge: {
    flexShrink: 1,
    minHeight: 0,
  },
  list: {
    flexGrow: 0,
    flexShrink: 1,
  },
})

const placeLooks: WindowLook[] = [
  {
    below: narrowestWindowWithTopLinks,
    look: { position: 'relative', end: 0, bottom: 0, width: 'auto' },
  },
]

const drawerLooks: WindowLook[] = [
  { below: narrowestWindowWithTopLinks, look: { maxHeight: 340 } },
]
