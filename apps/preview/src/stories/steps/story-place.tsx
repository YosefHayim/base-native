import { type ReactNode, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { DRAWN_STORY, MEASURED_STORY } from '@/stories/steps/wait'

interface StoryPlaceProps {
  children: ReactNode
}

// The browser measures everything of a story together, and this place last. So
// once this place knows its size, every control in it knows its own.
export function StoryPlace({ children }: StoryPlaceProps) {
  const [mark, setMark] = useState(DRAWN_STORY)

  function markAsMeasured() {
    setMark(MEASURED_STORY)
  }

  return (
    <View id={mark} onLayout={markAsMeasured} style={styles.pad}>
      {children}
    </View>
  )
}

const styles = StyleSheet.create({
  pad: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
})
