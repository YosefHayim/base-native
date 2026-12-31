import {
  type ComponentRef,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
} from 'react'
import {
  Animated,
  Image,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { drawInsideRing } from '../../design/inside-ring'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { CheckIcon } from '../../icons/single/check-glyph'
import type { PhotoGridPhoto } from './places'

interface PhotoCellProps<Photo extends PhotoGridPhoto> {
  photo: Photo
  index: number
  left: number
  top: number
  side: number
  isChosen: boolean
  isSelecting: boolean
  // The one photo the Tab key reaches. The arrows move it.
  isTabStop: boolean
  hasFocus: boolean
  renderPhoto: ((photo: Photo) => ReactNode) | undefined
  onPress: (index: number) => void
  onLongPress: (index: number) => void
  onFocus: (index: number) => void
}

export function PhotoCell<Photo extends PhotoGridPhoto>({
  photo,
  index,
  left,
  top,
  side,
  isChosen,
  isSelecting,
  isTabStop,
  hasFocus,
  renderPhoto,
  onPress,
  onLongPress,
  onFocus,
}: PhotoCellProps<Photo>) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const cellRef = useRef<ComponentRef<typeof View>>(null)
  const choice = useAnimatedValue(Number(isChosen))

  // Drawn once, so choosing hundreds of photos never draws a picture again.
  const picture = useMemo(
    function drawPicture() {
      if (renderPhoto != null) {
        return renderPhoto(photo)
      }

      return (
        <Image
          accessibilityIgnoresInvertColors
          alt=""
          source={{ uri: photo.address ?? '' }}
          style={styles.image}
        />
      )
    },
    [photo, renderPhoto, styles],
  )

  const isSmall = side < SMALL_SIDE
  const badgeSide = pickBadgeSide(isSmall)

  useEffect(
    function followChoice() {
      if (isMotionReduced) {
        choice.setValue(Number(isChosen))
        return
      }

      const moving = Animated.spring(choice, {
        toValue: Number(isChosen),
        damping: 16,
        mass: 0.6,
        stiffness: 320,
        useNativeDriver: canUseNativeDriver(),
      })

      moving.start()

      return function stopMoving() {
        moving.stop()
      }
    },
    [choice, isChosen, isMotionReduced],
  )

  useEffect(
    function takeFocus() {
      if (hasFocus) {
        cellRef.current?.focus()
      }
    },
    [hasFocus],
  )

  function press() {
    onPress(index)
  }

  function longPress() {
    onLongPress(index)
  }

  function rememberFocus() {
    onFocus(index)
  }

  // A browser draws a checkbox as another element, and a finger that holds the
  // photo would lose it. There a chosen photo is a pressed button.
  function pickRoleProps() {
    if (isSelecting == false) {
      return { accessibilityRole: 'button' } as const
    }

    if (Platform.OS == 'web') {
      return { accessibilityRole: 'button', 'aria-pressed': isChosen } as const
    }

    return { accessibilityRole: 'checkbox', 'aria-checked': isChosen } as const
  }

  function pickTabIndex() {
    if (isTabStop) {
      return 0
    }

    return -1
  }

  const shrink = choice.interpolate({
    inputRange: [0, 1],
    outputRange: [1, CHOSEN_SCALE],
  })

  return (
    <Pressable
      {...pickRoleProps()}
      accessibilityLabel={photo.label}
      delayLongPress={LONG_PRESS_MILLISECONDS}
      onFocus={rememberFocus}
      onLongPress={longPress}
      onPress={press}
      ref={cellRef}
      style={[
        styles.cell,
        isChosen && styles.chosenCell,
        { start: left, top, width: side, height: side },
      ]}
      tabIndex={pickTabIndex()}
    >
      <Animated.View
        style={[
          styles.photo,
          isChosen && styles.chosenPhoto,
          { transform: [{ scale: shrink }] },
        ]}
      >
        {picture}
      </Animated.View>

      {isSelecting && isSmall == false && <View style={styles.emptyBadge} />}

      <Animated.View
        style={[
          styles.badge,
          isSmall && styles.smallBadge,
          { width: badgeSide, height: badgeSide },
          { opacity: choice, transform: [{ scale: choice }] },
        ]}
      >
        <CheckIcon
          color={design.primaryForeground}
          height={badgeSide * 0.68}
          strokeWidth={2.4}
          width={badgeSide * 0.68}
        />
      </Animated.View>
    </Pressable>
  )
}

function pickBadgeSide(isSmall: boolean) {
  if (isSmall) {
    return 16
  }

  return BADGE_SIDE
}

const SMALL_SIDE = 64
const BADGE_SIDE = 22
const CHOSEN_SCALE = 0.86
const LONG_PRESS_MILLISECONDS = 320

// An empty ring has to be seen on light and on dark photos.
const EMPTY_RING = 'rgba(255, 255, 255, 0.9)'
const EMPTY_SHADE = 'rgba(0, 0, 0, 0.18)'

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    cell: {
      position: 'absolute',
      backgroundColor: design.secondary,
      cursor: 'pointer',
      userSelect: 'none',
      outlineColor: design.viewerInk,
      ...drawInsideRing(design.radiusMedium),
      // A thin line is lost on a photo.
      outlineWidth: 2,
    },
    // A chosen photo is smaller, so its ring lies on the plate around it.
    chosenCell: {
      outlineColor: design.focusRing,
    },
    photo: {
      // Under the ring of the part, which would be hidden otherwise.
      zIndex: -1,
      flex: 1,
      overflow: 'hidden',
      pointerEvents: 'none',
    },
    chosenPhoto: {
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
    },
    image: {
      width: '100%',
      height: '100%',
    },
    emptyBadge: {
      position: 'absolute',
      end: 6,
      bottom: 6,
      width: BADGE_SIDE,
      height: BADGE_SIDE,
      borderWidth: 1.5,
      borderColor: EMPTY_RING,
      borderRadius: BADGE_SIDE / 2,
      backgroundColor: EMPTY_SHADE,
      pointerEvents: 'none',
    },
    badge: {
      position: 'absolute',
      end: 6,
      bottom: 6,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: BADGE_SIDE / 2,
      backgroundColor: design.primary,
      pointerEvents: 'none',
    },
    smallBadge: {
      end: 2,
      bottom: 2,
    },
  })

  return styles
}

prepareStyles(createStyles)
