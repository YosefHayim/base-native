import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

// Every part is found by its spoken name.
export type ScreenStep =
  | { typeInto: string; words: string }
  | { press: string }
  // Some fields only judge what was typed once the cursor is gone.
  | { leave: string }

export interface PlayedScreenProps {
  steps: readonly ScreenStep[]
  children: ReactNode
}

// The docs stand on the web, where the steps are played. A phone shows the start.
export function PlayedScreen({ children }: PlayedScreenProps) {
  return (
    <View pointerEvents="none" style={styles.screen}>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
})
