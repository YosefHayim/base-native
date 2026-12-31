import { useLayoutEffect } from 'react'
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { Text } from '../words-and-labels/text/text'

export interface MovedNoticeAction {
  label: string
  onPress: () => void
}

interface MovedNoticeProps {
  title: string
  words: string
  actions: readonly MovedNoticeAction[]
}

// Things are moved by accident easily, so the way back lies right below them.
export function MovedNotice({ title, words, actions }: MovedNoticeProps) {
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const arrival = useAnimatedValue(0)

  useLayoutEffect(
    function comeIn() {
      Animated.timing(arrival, {
        toValue: 1,
        duration: 220 * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [arrival, timeScale],
  )

  const rise = arrival.interpolate({
    inputRange: [0, 1],
    outputRange: [12, 0],
  })

  return (
    <View pointerEvents="box-none" style={styles.place}>
      <Animated.View
        style={[
          styles.line,
          { opacity: arrival, transform: [{ translateY: rise }] },
        ]}
      >
        <View style={styles.words}>
          <Text numberOfLines={1} style={styles.title}>
            {title}
          </Text>
          <Text numberOfLines={2} style={styles.detail}>
            {words}
          </Text>
        </View>

        {actions.map(function drawAction({ label, onPress }) {
          return (
            <Pressable
              accessibilityRole="button"
              key={label}
              onPress={onPress}
              style={styles.button}
            >
              <Text style={styles.label}>{label}</Text>
            </Pressable>
          )
        })}
      </Animated.View>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    place: {
      position: 'absolute',
      bottom: 12,
      start: 0,
      end: 0,
      alignItems: 'center',
      paddingHorizontal: 12,
      zIndex: 5,
    },
    line: {
      maxWidth: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      paddingStart: 14,
      paddingEnd: 4,
      borderRadius: design.radiusNotice,
      borderCurve: 'continuous',
      backgroundColor: design.foreground,
      boxShadow: design.panelShadow,
    },
    words: {
      flexShrink: 1,
      paddingVertical: 8,
      paddingEnd: 6,
    },
    title: {
      color: design.background,
      fontSize: 13,
      fontWeight: '600',
      lineHeight: 17,
    },
    detail: {
      color: design.background,
      fontSize: 12,
      fontVariant: ['tabular-nums'],
      lineHeight: 16,
      opacity: 0.7,
    },
    button: {
      minWidth: 44,
      minHeight: 44,
      justifyContent: 'center',
      paddingHorizontal: 10,
      // The usual ring is as dark as the line.
      outlineColor: design.background,
    },
    label: {
      color: design.background,
      fontSize: 13,
      fontWeight: '600',
      textDecorationLine: 'underline',
    },
  })

  return styles
}

prepareStyles(createStyles)
