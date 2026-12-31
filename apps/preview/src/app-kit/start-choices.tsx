import { useState } from 'react'
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/app-kit.json'
import { useReplay } from '@/design-editor/choices/use-replay'
import { docsColors } from '@/docs/theme/docs-colors'

import { startingSets } from './starting-sets'

interface StartChoicesProps {
  picks: readonly string[]
  canUndo: boolean
  // The sets below each other, where three beside each other don't fit.
  isNarrow: boolean
  onRandom: () => void
  onChooseSet: (picks: readonly string[]) => void
  onUndo: () => void
}

// Each of these changes many picks at once, so the way back stands beside them.
export function StartChoices({
  picks,
  canUndo,
  isNarrow,
  onRandom,
  onChooseSet,
  onUndo,
}: StartChoicesProps) {
  const styles = useStyles(createStyles)
  const [rollCount, setRollCount] = useState(0)
  const progress = useReplay(rollCount, 620)
  const rotate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  })

  function handleRandom() {
    setRollCount(rollCount + 1)
    onRandom()
  }

  function handleRemoveAll() {
    onChooseSet([])
  }

  return (
    <View style={styles.start}>
      <Button
        entrance="none"
        icon={
          <Animated.View style={{ transform: [{ rotate }] }}>
            <Icon color="primaryForeground" name="refresh" width={16} />
          </Animated.View>
        }
        label={copy.random}
        onPress={handleRandom}
      />

      <View style={[styles.sets, isNarrow && styles.setsInColumn]}>
        {startingSets.map(function showSet({ title, icon, picks: picksOfSet }) {
          const isChosen = picks.join() == picksOfSet.join()

          function handlePress() {
            onChooseSet(picksOfSet)
          }

          return (
            <Pressable
              accessibilityLabel={title}
              accessibilityRole="button"
              aria-pressed={isChosen}
              key={title}
              style={[
                styles.set,
                isNarrow && styles.wideSet,
                isChosen && styles.chosenSet,
              ]}
              onPress={handlePress}
            >
              <Icon name={icon} width={18} />
              <Text numberOfLines={1} style={styles.setName}>
                {title}
              </Text>
            </Pressable>
          )
        })}
      </View>

      <View style={styles.back}>
        <Button
          disabled={canUndo == false}
          entrance="none"
          icon={<Icon name="undo" width={14} />}
          label={copy.undo}
          size="sm"
          variant="ghost"
          onPress={onUndo}
        />
        <Button
          disabled={picks.length == 0}
          entrance="none"
          icon={<Icon name="delete" width={14} />}
          label={copy.removeAll}
          size="sm"
          variant="ghost"
          onPress={handleRemoveAll}
        />
      </View>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    start: {
      gap: 8,
    },
    sets: {
      flexDirection: 'row',
      gap: 6,
    },
    set: {
      flex: 1,
      minWidth: 0,
      height: 56,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      borderRadius: 10,
      borderCurve: 'continuous',
      backgroundColor: docsColors.surface,
      boxShadow: `inset 0 0 0 1px ${docsColors.hairline}`,
    },
    setsInColumn: {
      flexDirection: 'column',
    },
    wideSet: {
      flexGrow: 0,
      flexShrink: 0,
      flexBasis: 40,
      flexDirection: 'row',
      justifyContent: 'flex-start',
      gap: 10,
      paddingHorizontal: 12,
    },
    chosenSet: {
      boxShadow: `inset 0 0 0 1.5px ${design.foreground}`,
    },
    setName: {
      color: design.foreground,
      fontSize: 11,
      lineHeight: 14,
      fontWeight: '500',
    },
    back: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
    },
  })

  return styles
}

prepareStyles(createStyles)
