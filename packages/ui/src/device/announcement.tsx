import { useEffect } from 'react'
import { AccessibilityInfo, Platform, StyleSheet } from 'react-native'
import { Text } from '../words-and-labels/text/text'

interface AnnouncementProps {
  words: string
}

// Says new words to a screen reader. Nothing is drawn.
export function Announcement({ words }: AnnouncementProps) {
  useEffect(
    function sayWordsOnPhone() {
      if (Platform.OS == 'web' || words == '') {
        return
      }

      AccessibilityInfo.announceForAccessibility(words)
    },
    [words],
  )

  if (Platform.OS != 'web') {
    return null
  }

  return (
    <Text aria-live="polite" style={styles.unseen}>
      {words}
    </Text>
  )
}

const styles = StyleSheet.create({
  unseen: {
    position: 'absolute',
    width: 1,
    height: 1,
    overflow: 'hidden',
    opacity: 0,
  },
})
