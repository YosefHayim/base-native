import { type Href, Link } from 'expo-router'
import { type ReactNode, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'

import { usePreparationOnRest } from './page-preparation'

interface HoverLinkProps {
  href: Href
  style: StyleProp<ViewStyle>
  // The rows of the list share one highlight instead.
  hoveredStyle?: StyleProp<ViewStyle>
  children: ReactNode
  accessibilityLabel?: string
  // Leads to the page that is open.
  isCurrent?: boolean
}

// Slot copies the style object, and a stylesheet id does not spread.
export function HoverLink({
  href,
  style,
  hoveredStyle,
  children,
  accessibilityLabel,
  isCurrent = false,
}: HoverLinkProps) {
  const [isHovered, setIsHovered] = useState(false)
  const { startResting, stopResting } = usePreparationOnRest(href)

  function handleHoverIn() {
    setIsHovered(true)
    startResting()
  }

  function handleHoverOut() {
    setIsHovered(false)
    stopResting()
  }

  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityLabel={accessibilityLabel}
        style={StyleSheet.flatten([style, isHovered && hoveredStyle])}
        onBlur={stopResting}
        onFocus={startResting}
        onHoverIn={handleHoverIn}
        onHoverOut={handleHoverOut}
        {...(isCurrent && { 'aria-current': 'page' })}
      >
        {children}
      </Pressable>
    </Link>
  )
}
