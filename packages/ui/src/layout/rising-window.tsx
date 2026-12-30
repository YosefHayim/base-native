import { type ReactNode, useState } from 'react'
import { type LayoutChangeEvent, StyleSheet, View } from 'react-native'
import { useSpring } from '../hooks/use-spring'

interface RisingWindowProps {
  isOpen: boolean
  children: ReactNode
  // A list that loses rows glides to its new height as well.
  followsContent?: boolean
}

// Rises to the height of what is in it and sinks to nothing again. What stands
// above it gives way at the same pace.
export function RisingWindow({
  isOpen,
  children,
  followsContent = false,
}: RisingWindowProps) {
  const [contentHeight, setContentHeight] = useState(0)
  const [wasOpen, setWasOpen] = useState(isOpen)
  // At rest it has no height of its own, so nothing in it is ever cut off.
  const [isAtRest, setIsAtRest] = useState(isOpen)

  const goal = contentHeight * Number(isOpen)
  const height = useSpring(goal, 'back')
  const isThere = contentHeight > 0 && Math.abs(height - goal) < 0.5
  const isUnseen = isOpen == false && height < 0.5

  if (wasOpen != isOpen) {
    setWasOpen(isOpen)
    setIsAtRest(false)
  }

  if (isOpen && isThere && isAtRest == false && followsContent == false) {
    setIsAtRest(true)
  }

  function rememberHeight(event: LayoutChangeEvent) {
    setContentHeight(event.nativeEvent.layout.height)
  }

  if (isUnseen) {
    return null
  }

  return (
    <View
      aria-hidden={isOpen == false}
      inert={isOpen == false}
      style={[
        isAtRest == false && styles.moving,
        isAtRest == false && { height },
        followsContent && styles.fromBelow,
      ]}
    >
      <View onLayout={rememberHeight} style={styles.content}>
        {children}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  moving: {
    overflow: 'hidden',
  },
  fromBelow: {
    justifyContent: 'flex-end',
  },
  content: {
    flexShrink: 0,
  },
})
