import { useEffect, useRef } from 'react'
import {
  Animated,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from 'touchmade/design'
import { useDesign, useStyles } from 'touchmade/design-provider'
import { Icon } from 'touchmade/icon'
import { MovingNumber } from 'touchmade/parts/moving-number'
import { canUseNativeDriver } from 'touchmade/parts/native-driver'
import { useAnimatedValue } from 'touchmade/parts/use-animated-value'
import { useReducedMotion } from 'touchmade/use-reduced-motion'

import { shopWords } from './shop-data'

interface CartButtonProps {
  count: number
  onPress: () => void
}

// The way to the cart from every screen of the shop. Its number answers when
// something is added.
export function CartButton({ count, onPress }: CartButtonProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const size = useAnswerToMore(count)
  let label = shopWords.openCart.replace('{count}', String(count))

  if (count == 1) {
    label = shopWords.openCartWithOne
  }

  if (count == 0) {
    label = shopWords.openEmptyCart
  }

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [styles.button, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={pickLook}
      onPress={onPress}
    >
      <Icon color={design.foreground} height={24} name="cart" width={24} />

      {count > 0 && (
        <Animated.View style={[styles.plate, { transform: [{ scale: size }] }]}>
          <View>
            <MovingNumber style={styles.count}>{String(count)}</MovingNumber>
          </View>
        </Animated.View>
      )}
    </Pressable>
  )
}

const LARGEST = 1.28

function useAnswerToMore(count: number) {
  const isMotionReduced = useReducedMotion()
  const countBefore = useRef(count)
  const size = useAnimatedValue(1)

  useEffect(
    function answer() {
      const hasMore = count > countBefore.current

      countBefore.current = count

      if (hasMore == false || isMotionReduced) {
        return
      }

      Animated.sequence([
        Animated.timing(size, {
          toValue: LARGEST,
          duration: 120,
          useNativeDriver: canUseNativeDriver(),
        }),
        Animated.spring(size, {
          toValue: 1,
          speed: 14,
          bounciness: 9,
          useNativeDriver: canUseNativeDriver(),
        }),
      ]).start()
    },
    [count, isMotionReduced, size],
  )

  return size
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    button: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 22,
    },
    pressed: {
      opacity: 0.5,
    },
    plate: {
      position: 'absolute',
      top: 2,
      end: 0,
      minWidth: 19,
      height: 19,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 5,
      borderRadius: 10,
      backgroundColor: design.primary,
    },
    count: {
      color: design.primaryForeground,
      fontSize: 12,
      fontVariant: ['tabular-nums'],
      fontWeight: '700',
      lineHeight: 16,
    },
  })

  return styles
}
