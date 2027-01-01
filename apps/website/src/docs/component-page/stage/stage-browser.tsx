import { usePathname } from 'expo-router'
import { type ReactNode, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { BROWSER_BARS_HEIGHT, BrowserDevice } from '@/devices/browser-device'
import type { WalkNoteWords } from '@/docs/stages/walk-note'

import { SHORTEST_SCREEN } from './screen-height'
import screenHeights from './screen-heights.json'
import { ScreenGroundContext } from './stage-state'

// Measured ahead, so that each window is drawn at its height at once.
const writtenHeights: Readonly<Partial<Record<string, number>>> =
  screenHeights.heights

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
  // The page of a screen is named after it: /components/sign-in-screen.
  const pageName = usePathname().split('/').at(-1) ?? ''
  // A new screen has no number yet. The script that writes it needs the page.
  const screenHeight = writtenHeights[pageName] ?? SHORTEST_SCREEN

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
        <View nativeID="stage-window-screen" style={styles.screen}>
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
  },
})
