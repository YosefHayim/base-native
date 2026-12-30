import { useState, useSyncExternalStore } from 'react'
import {
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native'
import { listPanelSettings } from '@/docs/playground-section/drawing'
import type { Playground } from '@/docs/playground-section/playground'
import type { SettingValues } from '@/docs/playground-section/settings'
import { SettingsPanel } from '@/docs/playground-section/settings-panel'
import { docsColors, readStageColor } from '@/docs/theme/docs-colors'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import {
  narrowestWindowWithTopLinks,
  pageSide,
} from '@/docs/window/window-widths'
import en from '@/en.json'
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
      style={styles.place}
      windowLooks={placeLooks}
    >
      <WindowBox
        accessibilityLabel={en.playgroundSettings}
        id="stage-settings"
        role="complementary"
        style={styles.drawer}
        tabIndex={-1}
        windowLooks={drawerLooks}
      >
        <View
          id={hasMoreBelow ? 'stage-settings-with-more' : 'stage-settings-end'}
          style={styles.edge}
        >
          <ScrollView
            id="stage-settings-list"
            scrollEventThrottle={32}
            style={styles.list}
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

const styles = StyleSheet.create({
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
