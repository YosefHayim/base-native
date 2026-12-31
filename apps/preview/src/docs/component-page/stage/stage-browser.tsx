import { type ReactNode, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { BROWSER_BARS_HEIGHT, BrowserDevice } from '@/devices/browser-device'
import type { WalkNoteWords } from '@/docs/stages/walk-note'

import { TALLEST_SCREEN } from './screen-height'
import { ScreenGroundContext } from './stage-state'
import { useScreenHeight } from './use-screen-height'

interface StageBrowserProps {
  title: string
  width: number
  onNoteChange: (note: WalkNoteWords | null) => void
  children: ReactNode
}

// A whole screen in the window of a browser on the stage. The window is as tall
// as the screen needs, and its back button leads back through the app in it.
export function StageBrowser({
  title,
  width,
  onNoteChange,
  children,
}: StageBrowserProps) {
  const [way, setWay] = useState<{ goBack: (() => void) | null }>({
    goBack: null,
  })
  const { screenHeight, screenRef } = useScreenHeight()

  return (
    <ScreenGroundContext
      value={{
        kind: 'window',
        device: 'web',
        onBackChange(goBack) {
          setWay({ goBack })
        },
        onNoteChange,
      }}
    >
      <BrowserDevice
        height={screenHeight + BROWSER_BARS_HEIGHT}
        title={title}
        width={width}
        onBack={way.goBack}
      >
        {/* A screen longer than the tallest window scrolls, as in a browser. */}
        <View
          ref={screenRef}
          style={[
            styles.screen,
            screenHeight == TALLEST_SCREEN && styles.screenThatScrolls,
          ]}
        >
          {children}
        </View>
      </BrowserDevice>
    </ScreenGroundContext>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    minHeight: 0,
    overflow: 'hidden',
  },
  screenThatScrolls: {
    overflow: 'scroll',
  },
})
