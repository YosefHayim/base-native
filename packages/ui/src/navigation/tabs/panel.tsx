// The page of the open tab, fading in.
import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native'

import { canUseNativeDriver } from '../../device/native-driver'
import { useFadeScale } from '../../hooks/use-reduced-motion'
import { Text } from '../../words-and-labels/text/text'
import { writeTabId } from './page-rules'
import { isTriggerSelected, type TabsContentProps, useTabs } from './parts'

const FADE_MILLISECONDS = 180

interface TabPanelProps extends TabsContentProps {
  wordsStyle: StyleProp<TextStyle>
}

export function TabPanel({
  value,
  children,
  style,
  wordsStyle,
}: TabPanelProps) {
  const { selectedTab } = useTabs()

  if (isTriggerSelected(selectedTab, value) == false) {
    return null
  }

  return (
    <OpenPanel style={style} tab={value}>
      {showWords(children, wordsStyle)}
    </OpenPanel>
  )
}

interface OpenPanelProps {
  tab: string
  children: ReactNode
  style: StyleProp<ViewStyle>
}

function OpenPanel({ tab, children, style }: OpenPanelProps) {
  const fadeScale = useFadeScale()
  const { tabsId, hasChangedTab } = useTabs()
  const [opacity] = useState(function createOpacity() {
    if (hasChangedTab) {
      return new Animated.Value(0)
    }

    return new Animated.Value(1)
  })

  useEffect(
    function fadeIn() {
      const fade = Animated.timing(opacity, {
        toValue: 1,
        duration: FADE_MILLISECONDS * fadeScale,
        useNativeDriver: canUseNativeDriver(),
      })

      fade.start()

      return function stopFade() {
        fade.stop()
      }
    },
    [fadeScale, opacity],
  )

  return (
    <Animated.View
      aria-labelledby={writeTabId(tabsId, tab)}
      role="tabpanel"
      style={[style, { opacity }]}
    >
      {children}
    </Animated.View>
  )
}

// A phone only draws words inside a Text.
export function showWords(
  children: ReactNode,
  wordsStyle: StyleProp<TextStyle>,
): ReactNode {
  if (typeof children == 'string') {
    return <Text style={wordsStyle}>{children}</Text>
  }

  return children
}
