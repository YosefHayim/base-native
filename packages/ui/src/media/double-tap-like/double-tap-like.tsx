import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  type GestureResponderEvent,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { drawInsideRing } from '../../design/inside-ring'
import type { SomeWords } from '../../design/language'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useOwnValue } from '../../hooks/use-own-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useWords } from '../../hooks/use-words'
import { HeartIcon } from '../../icons/single/heart-glyph'
import { Entrance, type EntrancePreset } from '../../motion/entrance/entrance'
import { FlyingHeart, HEART_RED, HeartPicture } from './heart'
import { useTappedHearts } from './touches'

export type DoubleTapLikeSize = 'sm' | 'md' | 'lg'
export type LikeButtonPlace = 'corner' | 'none'

interface DoubleTapLikeProps {
  // The picture.
  children: ReactNode
  // What the picture shows, for a screen reader.
  label: string
  liked?: boolean
  defaultLiked?: boolean
  onLikedChange?: (isLiked: boolean) => void
  onPress?: () => void
  button?: LikeButtonPlace
  size?: DoubleTapLikeSize
  color?: string
  disabled?: boolean
  words?: SomeWords<DoubleTapLikeWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface LikeButtonProps {
  isFilled: boolean
  isLiked: boolean
  isAlwaysSeen: boolean
  color: string
  label: string
  onPress: () => void
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    doubleTapLike: DoubleTapLikeWords
  }
}

interface DoubleTapLikeWords {
  like: string
  unlike: string
}

const englishWords = {
  // Only heard, with a screen reader.
  like: 'Like',
  unlike: 'Unlike',
}

export function DoubleTapLike({
  children,
  label,
  liked,
  defaultLiked = false,
  onLikedChange,
  onPress,
  button = 'corner',
  size = 'md',
  color = HEART_RED,
  disabled = false,
  words: passedWords,
  style,
  entrance,
}: DoubleTapLikeProps) {
  const words = useWords('doubleTapLike', englishWords, passedWords)
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const [isLiked, setIsLiked] = useOwnValue(liked, defaultLiked, onLikedChange)
  const [isHeartOnItsWay, setIsHeartOnItsWay] = useState(false)
  const frameSize = useRef({ width: 0, height: 0 })

  const opens = onPress != null && disabled == false
  const hasCornerButton = button == 'corner'

  const { hearts, touches, removeHeart } = useTappedHearts({
    disabled,
    readGoal,
    onSingleTap: open,
    onDoubleTap: likeWithHeart,
  })

  function changeLiked(nextLiked: boolean) {
    if (disabled || nextLiked == isLiked) {
      return
    }

    setIsLiked(nextLiked)
  }

  function toggleLiked() {
    setIsHeartOnItsWay(false)
    changeLiked(isLiked == false)
  }

  // The button fills when the first heart reaches it.
  function likeWithHeart() {
    if (hasCornerButton && isLiked == false) {
      setIsHeartOnItsWay(true)
    }

    changeLiked(true)
  }

  function open() {
    if (disabled == false) {
      onPress?.()
    }
  }

  function readGoal() {
    const { width, height } = frameSize.current
    const inset = BUTTON_INSET + BUTTON_SIDE / 2

    if (hasCornerButton == false) {
      return null
    }

    if (isRightToLeft) {
      return { x: inset, y: height - inset }
    }

    return { x: width - inset, y: height - inset }
  }

  function fillButton() {
    setIsHeartOnItsWay(false)
  }

  function rememberFrameSize(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    frameSize.current = { width, height }
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key } = event.nativeEvent

    if (key != 'Enter' && key != ' ') {
      return
    }

    // The space bar would also scroll the page.
    event.preventDefault()
    open()
  }

  // A click without a finger or a mouse comes from a screen reader.
  function handleWebClick(event: GestureResponderEvent) {
    if (isScreenReaderClick(event.nativeEvent)) {
      open()
    }
  }

  function handleAccessibilityAction(event: AccessibilityActionEvent) {
    if (event.nativeEvent.actionName == 'activate') {
      open()
      return
    }

    toggleLiked()
  }

  const likeWords = pickLikeWords()

  function pickLikeWords() {
    if (isLiked) {
      return words.unlike
    }

    return words.like
  }

  function pickRole() {
    if (opens) {
      return 'button'
    }

    return 'image'
  }

  function pickTabIndex() {
    if (opens) {
      return 0
    }

    return -1
  }

  const webClick = { onClick: handleWebClick }

  return (
    <Entrance preset={entrance} style={[styles.frame, style]}>
      <View
        aria-hidden={true}
        importantForAccessibility="no-hide-descendants"
        style={styles.picture}
      >
        {children}
      </View>

      <View
        accessibilityActions={[
          { name: 'activate' },
          { name: 'like', label: likeWords },
        ]}
        accessibilityLabel={label}
        accessibilityRole={pickRole()}
        accessible={true}
        onAccessibilityAction={handleAccessibilityAction}
        onKeyDown={handleKeyDown}
        onLayout={rememberFrameSize}
        style={[styles.touch, opens && styles.pointer]}
        tabIndex={pickTabIndex()}
        {...touches}
        {...(Platform.OS == 'web' && webClick)}
      />

      <LikeButton
        color={color}
        isAlwaysSeen={hasCornerButton}
        isFilled={isLiked && isHeartOnItsWay == false}
        isLiked={isLiked}
        label={likeWords}
        onPress={toggleLiked}
      />

      <View aria-hidden={true} style={styles.hearts}>
        {hearts.map(function showHeart(heart) {
          return (
            <FlyingHeart
              color={color}
              heart={heart}
              key={heart.id}
              onGone={removeHeart}
              onLanded={fillButton}
              side={HEART_SIDES[size]}
            />
          )
        })}
      </View>
    </Entrance>
  )
}

function LikeButton({
  isFilled,
  isLiked,
  isAlwaysSeen,
  color,
  label,
  onPress,
}: LikeButtonProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const [isFocused, setIsFocused] = useState(false)
  const fill = useAnimatedValue(Number(isFilled))

  useEffect(
    function fillOrEmpty() {
      if (isMotionReduced) {
        fill.setValue(Number(isFilled))
        return
      }

      const filling = Animated.spring(fill, {
        toValue: Number(isFilled),
        damping: 10,
        mass: 0.6,
        overshootClamping: isFilled == false,
        stiffness: 360,
        useNativeDriver: canUseNativeDriver(),
      })

      filling.start()

      return function stopFilling() {
        filling.stop()
      }
    },
    [fill, isFilled, isMotionReduced],
  )

  function rememberFocus() {
    setIsFocused(true)
  }

  function forgetFocus() {
    setIsFocused(false)
  }

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [
      styles.button,
      pressed && styles.pressed,
      isAlwaysSeen == false && isFocused == false && styles.unseen,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-pressed={isLiked}
      onBlur={forgetFocus}
      onFocus={rememberFocus}
      onPress={onPress}
      style={pickLook}
    >
      <HeartIcon color={design.viewerInk} height={22} width={22} />

      <Animated.View style={[styles.fill, { transform: [{ scale: fill }] }]}>
        <HeartPicture color={color} side={27} />
      </Animated.View>
    </Pressable>
  )
}

function isScreenReaderClick(click: object): boolean {
  if ('pointerType' in click == false || 'detail' in click == false) {
    return false
  }

  return click.pointerType == '' && click.detail == 0
}

const HEART_SIDES = { sm: 64, md: 92, lg: 128 }
const BUTTON_SIDE = 44
const BUTTON_INSET = 12

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    picture: {
      flexGrow: 1,
    },
    touch: {
      ...StyleSheet.absoluteFill,
      userSelect: 'none',
      outlineColor: design.viewerInk,
      ...drawInsideRing(12),
      // A thin line is lost on a photo.
      outlineWidth: 2,
    },
    pointer: {
      cursor: 'pointer',
    },
    hearts: {
      ...StyleSheet.absoluteFill,
      pointerEvents: 'none',
    },
    button: {
      position: 'absolute',
      end: BUTTON_INSET,
      bottom: BUTTON_INSET,
      width: BUTTON_SIDE,
      height: BUTTON_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: BUTTON_SIDE / 2,
      backgroundColor: BUTTON_SHADE,
    },
    fill: {
      position: 'absolute',
    },
    pressed: {
      transform: [{ scale: 0.92 }],
    },
    unseen: {
      opacity: 0,
      pointerEvents: 'none',
    },
  })

  return styles
}

// Dark enough for a white line on the lightest picture.
const BUTTON_SHADE = 'rgba(0, 0, 0, 0.38)'

prepareStyles(createStyles)
