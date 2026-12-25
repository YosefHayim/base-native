import { type Href, Link } from 'expo-router'
import { type ReactNode, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'

interface HoverLinkProps {
  href: Href
  style: StyleProp<ViewStyle>
  hoveredStyle: StyleProp<ViewStyle>
  children: ReactNode
  accessibilityLabel?: string
}

// Slot copies the style object, and a stylesheet id does not spread.
export function HoverLink({
  href,
  style,
  hoveredStyle,
  children,
  accessibilityLabel,
}: HoverLinkProps) {
  const [isHovered, setIsHovered] = useState(false)

  function handleHoverIn() {
    setIsHovered(true)
  }

  function handleHoverOut() {
    setIsHovered(false)
  }

  return (
    <Link href={href} asChild>
      <Pressable
        accessibilityLabel={accessibilityLabel}
        style={StyleSheet.flatten([style, isHovered && hoveredStyle])}
        onHoverIn={handleHoverIn}
        onHoverOut={handleHoverOut}
      >
        {children}
      </Pressable>
    </Link>
  )
}
