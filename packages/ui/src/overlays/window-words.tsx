import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  type LayoutChangeEvent,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

interface WindowWordsProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
  contentStyle?: StyleProp<ViewStyle>
}

const SharedIsScrolling = createContext(false)

// The words of a window. They are as tall as they need to be, and scroll when
// the screen has no more room, so the buttons of the window stay on the screen.
// Every box between them and the window needs giveWay.
export function WindowWords({
  children,
  style,
  contentStyle,
}: WindowWordsProps) {
  const isInsideOthers = useContext(SharedIsScrolling)
  const [shownHeight, setShownHeight] = useState(0)
  const [wordsHeight, setWordsHeight] = useState(0)

  if (isInsideOthers) {
    return children
  }

  function measureShownPart(event: LayoutChangeEvent) {
    setShownHeight(event.nativeEvent.layout.height)
  }

  function measureWords(event: LayoutChangeEvent) {
    setWordsHeight(event.nativeEvent.layout.height)
  }

  // While there is more to read, a finger on the words moves the words, and not
  // the sheet around them.
  function takesFinger() {
    return wordsHeight - shownHeight >= 1
  }

  return (
    <SharedIsScrolling value={true}>
      <ScrollView
        alwaysBounceVertical={false}
        contentContainerStyle={contentStyle}
        keyboardShouldPersistTaps="handled"
        style={[styles.words, style]}
        onLayout={measureShownPart}
      >
        <View onLayout={measureWords} onStartShouldSetResponder={takesFinger}>
          {children}
        </View>
      </ScrollView>
    </SharedIsScrolling>
  )
}

// For the card around the words, and for its title. Next to a title the words get
// shorter first, and the title only when nothing is left of them.
export const giveWay: ViewStyle = { flexShrink: 1 }
export const giveWayFirst: ViewStyle = { flexShrink: 1_000_000 }

const styles = StyleSheet.create({
  words: {
    ...giveWayFirst,
    flexGrow: 0,
  },
})
