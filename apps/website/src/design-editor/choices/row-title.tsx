import { useState } from 'react'
import { Animated, StyleSheet, Text, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { Icon, type IconName } from 'touchmade/icon'

import { useReplay } from './use-replay'

interface RowTitleProps {
  title: string
  icon: IconName
  chosenId: string
}

// The icon answers when its setting changes.
export function RowTitle({ title, icon, chosenId }: RowTitleProps) {
  const styles = useStyles(createStyles)
  const [lastChosen, setLastChosen] = useState({ id: chosenId, changes: 0 })

  if (lastChosen.id != chosenId) {
    setLastChosen({ id: chosenId, changes: lastChosen.changes + 1 })
  }

  const progress = useReplay(lastChosen.changes, 520)
  const rotate = progress.interpolate({
    inputRange: [0, 0.35, 0.7, 1],
    outputRange: ['0deg', '-16deg', '10deg', '0deg'],
  })
  const scale = progress.interpolate({
    inputRange: [0, 0.35, 1],
    outputRange: [1, 1.25, 1],
  })

  return (
    <View style={styles.title}>
      <Animated.View style={{ transform: [{ rotate }, { scale }] }}>
        <Icon name={icon} width={16} />
      </Animated.View>
      <Text numberOfLines={1} style={styles.words}>
        {title}
      </Text>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    title: {
      width: 96,
      height: 52,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    words: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: 13,
      fontWeight: '500',
    },
  })

  return styles
}

prepareStyles(createStyles)
