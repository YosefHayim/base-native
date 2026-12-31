import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import { movingIcons } from './moving-icon-list'

const ICON_LOOK = { size: 32 }

// Every icon that can move. A press moves only the one that was pressed.
export function MovingIconBoard() {
  return (
    <View style={styles.board}>
      {movingIcons.map(function showIcon(icon) {
        return <MovingIconButton icon={icon} key={icon.name} />
      })}
    </View>
  )
}

interface MovingIconButtonProps {
  icon: (typeof movingIcons)[number]
}

function MovingIconButton({ icon }: MovingIconButtonProps) {
  const [presses, setPresses] = useState(0)
  const [isHovered, setIsHovered] = useState(false)

  function handlePress() {
    setPresses(presses + 1)
  }

  function handleHoverIn() {
    setIsHovered(true)
  }

  function handleHoverOut() {
    setIsHovered(false)
  }

  return (
    <Pressable
      accessibilityRole="button"
      style={[styles.icon, isHovered && styles.hoveredIcon]}
      onHoverIn={handleHoverIn}
      onHoverOut={handleHoverOut}
      onPress={handlePress}
    >
      {icon.draw({ isChanged: presses % 2 == 1, look: ICON_LOOK, presses })}

      <Text numberOfLines={1} style={styles.name}>
        {icon.name}
      </Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  board: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  icon: {
    width: 88,
    alignItems: 'center',
    gap: 10,
    paddingVertical: 16,
    borderRadius: 12,
    borderCurve: 'continuous',
  },
  hoveredIcon: {
    backgroundColor: design.secondary,
  },
  name: {
    color: design.mutedForeground,
    fontSize: 12,
    lineHeight: 16,
  },
})
