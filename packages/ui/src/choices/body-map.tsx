import { useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  Platform,
  type PointerEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { Text } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import {
  BODY_AREAS,
  type BodyArea,
  type BodyAreaId,
  findBodyArea,
} from './body-map-areas'
import { type BodySide, FIGURE_BOX } from './body-map-drawing'
import { BodyMapFigure } from './body-map-figure'
import {
  type BodyMapLevels,
  type BodyMapValue,
  listLevelNames,
  raiseLevel,
  readLevel,
} from './body-map-levels'
import { englishBodyMapWords as englishWords } from './body-map-words'

export type { BodyAreaId } from './body-map-areas'
export type { BodySide } from './body-map-drawing'
export type { BodyMapLevels, BodyMapValue } from './body-map-levels'

export type BodyMapSize = 'sm' | 'md' | 'lg'

interface BodyMapProps {
  value?: BodyMapValue
  defaultValue?: BodyMapValue
  onValueChange?: (value: BodyMapValue) => void
  levels?: BodyMapLevels
  side?: BodySide
  defaultSide?: BodySide
  onSideChange?: (side: BodySide) => void
  size?: BodyMapSize
  disabled?: boolean
  label?: string
  areaLabels?: Partial<Record<BodyAreaId, string>>
  levelLabels?: readonly string[]
  showBackLabel?: string
  showFrontLabel?: string
  leftLabel?: string
  rightLabel?: string
  style?: StyleProp<ViewStyle>
}

interface AreaButtonProps {
  area: BodyArea
  height: number
  label: string
  isDisabled: boolean
  onPress: (areaId: BodyAreaId) => void
  onFocusChange: (areaId: BodyAreaId | undefined) => void
}

interface TurnRowProps {
  side: BodySide
  turnLabel: string
  leftLabel: string
  rightLabel: string
  onTurn: () => void
}

export function BodyMap({
  value,
  defaultValue = NOTHING_MARKED,
  onValueChange,
  levels = 3,
  side,
  defaultSide = 'front',
  onSideChange,
  size = 'md',
  disabled: isDisabled = false,
  label,
  areaLabels = NO_LABELS,
  levelLabels: ownLevelLabels,
  showBackLabel: ownShowBackLabel,
  showFrontLabel: ownShowFrontLabel,
  leftLabel: ownLeftLabel,
  rightLabel: ownRightLabel,
  style,
}: BodyMapProps) {
  const words = useWords('bodyMap', englishWords, {
    mapName: label,
    showBack: ownShowBackLabel,
    showFront: ownShowFrontLabel,
    leftLetter: ownLeftLabel,
    rightLetter: ownRightLabel,
  })
  const showBackLabel = words.showBack
  const showFrontLabel = words.showFront
  const leftLabel = words.leftLetter
  const rightLabel = words.rightLetter
  const levelLabels = ownLevelLabels ?? listLevelNames(levels, words)
  const looks = useLooks(describeLooks)
  const [ownValue, setOwnValue] = useState(defaultValue)
  const [ownSide, setOwnSide] = useState(defaultSide)
  const [touchedAreaId, setTouchedAreaId] = useState<BodyAreaId>()
  const [focusedAreaId, setFocusedAreaId] = useState<BodyAreaId>()
  const shownValue = value ?? ownValue
  const shownSide = side ?? ownSide
  const turn = useTurn(shownSide)
  const height = FIGURE_HEIGHTS[size]
  const figureSize = { height, width: height * WIDTH_PER_HEIGHT }

  function markArea(areaId: BodyAreaId) {
    const nextValue = raiseLevel({ value: shownValue, areaId, levels })

    setOwnValue(nextValue)

    if (onValueChange != null) {
      onValueChange(nextValue)
    }
  }

  function turnBody() {
    const nextSide = pickOtherSide(shownSide)

    setFocusedAreaId(undefined)
    setOwnSide(nextSide)

    if (onSideChange != null) {
      onSideChange(nextSide)
    }
  }

  function findTouchedArea(event: GestureResponderEvent) {
    const { locationX, locationY } = event.nativeEvent

    return findAreaAt({ side: shownSide, height, locationX, locationY })
  }

  function showTouch(event: GestureResponderEvent) {
    setTouchedAreaId(findTouchedArea(event))
  }

  function finishTouch(event: GestureResponderEvent) {
    const areaId = findTouchedArea(event)

    hideTouch()

    // A finger that slid to another area before lifting didn't mean either.
    if (areaId != null && areaId == touchedAreaId) {
      markArea(areaId)
    }
  }

  function hideTouch() {
    setTouchedAreaId(undefined)
  }

  function followMouse(event: PointerEvent) {
    const { offsetX, offsetY, pointerType, buttons } = event.nativeEvent

    if (pointerType != 'mouse' || buttons != 0) {
      return
    }

    const areaId = findAreaAt({
      side: shownSide,
      height,
      locationX: offsetX,
      locationY: offsetY,
    })

    setTouchedAreaId(areaId)
  }

  function describeAreaState(areaId: BodyAreaId) {
    const areaLabel = areaLabels[areaId] ?? words.areaName(areaId)
    const level = readLevel({ value: shownValue, areaId, levels })
    const levelLabel = levelLabels[level] ?? String(level)

    return `${areaLabel}, ${levelLabel}`
  }

  function renderFigure(figureSide: BodySide) {
    return (
      <BodyMapFigure
        focusedAreaId={focusedAreaId}
        levels={levels}
        side={figureSide}
        touchedAreaId={touchedAreaId}
        value={shownValue}
      />
    )
  }

  return (
    <View
      accessibilityLabel={words.mapName}
      role="group"
      style={[looks.frame, style]}
    >
      <View dir="ltr" style={[figureSize, PHONE_DIRECTION]}>
        {BODY_AREAS[shownSide].map(function renderAreaButton(area) {
          return (
            <AreaButton
              area={area}
              height={height}
              isDisabled={isDisabled}
              key={area.id}
              label={describeAreaState(area.id)}
              onFocusChange={setFocusedAreaId}
              onPress={markArea}
            />
          )
        })}

        <View
          aria-hidden
          importantForAccessibility="no-hide-descendants"
          pointerEvents="none"
          style={looks.cover}
        >
          <Animated.View style={[looks.cover, describeFrontTurn(turn)]}>
            {renderFigure('front')}
          </Animated.View>
          <Animated.View style={[looks.cover, describeBackTurn(turn)]}>
            {renderFigure('back')}
          </Animated.View>
        </View>

        {isDisabled == false && (
          <View
            aria-hidden
            importantForAccessibility="no"
            onPointerLeave={hideTouch}
            onPointerMove={followMouse}
            onResponderGrant={showTouch}
            onResponderRelease={finishTouch}
            onResponderTerminate={hideTouch}
            onStartShouldSetResponder={acceptTouch}
            style={[looks.cover, looks.touchPlace]}
          />
        )}
      </View>

      <TurnRow
        leftLabel={leftLabel}
        onTurn={turnBody}
        rightLabel={rightLabel}
        side={shownSide}
        turnLabel={pickTurnLabel({
          side: shownSide,
          showBackLabel,
          showFrontLabel,
        })}
      />
    </View>
  )
}

// The keyboard and the screen reader get a real button in each area. Fingers and the mouse are read from the drawing's own contours, which no box follows.
function AreaButton({
  area,
  height,
  label,
  isDisabled,
  onPress,
  onFocusChange,
}: AreaButtonProps) {
  const looks = useLooks(describeLooks)
  const scale = height / FIGURE_BOX.height
  const [across, down] = area.middle
  const place = {
    left: (across - FIGURE_BOX.left) * scale - BUTTON_SIDE / 2,
    top: (down - FIGURE_BOX.top) * scale - BUTTON_SIDE / 2,
  }

  function handlePress() {
    onPress(area.id)
  }

  function handleFocus() {
    onFocusChange(area.id)
  }

  function handleBlur() {
    onFocusChange(undefined)
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      disabled={isDisabled}
      onBlur={handleBlur}
      onFocus={handleFocus}
      onPress={handlePress}
      style={[looks.areaButton, place]}
    />
  )
}

function TurnRow({
  side,
  turnLabel,
  leftLabel,
  rightLabel,
  onTurn,
}: TurnRowProps) {
  const looks = useLooks(describeLooks)
  const isFront = side == 'front'

  return (
    <View dir="ltr" style={[looks.turnRow, PHONE_DIRECTION]}>
      <Text style={looks.sideMark}>
        {pickMark(isFront, rightLabel, leftLabel)}
      </Text>

      <Pressable
        accessibilityLabel={turnLabel}
        accessibilityRole="button"
        hitSlop={8}
        onPress={onTurn}
        style={looks.turnButton}
      >
        <Icon color="foreground" height={15} name="refresh" width={15} />
        <Text style={looks.turnLabel}>{turnLabel}</Text>
      </Pressable>

      <Text style={looks.sideMark}>
        {pickMark(isFront, leftLabel, rightLabel)}
      </Text>
    </View>
  )
}

const NOTHING_MARKED: BodyMapValue = {}
const NO_LABELS = {}
const PHONE_DIRECTION = pickPhoneDirection()

const FIGURE_HEIGHTS = { sm: 320, md: 440, lg: 580 }
const WIDTH_PER_HEIGHT = FIGURE_BOX.width / FIGURE_BOX.height
const BUTTON_SIDE = 24
const TURN_MILLISECONDS = 620
const EYE_DISTANCE = 1400

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      alignItems: 'center',
      gap: 16,
    },
    cover: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
    },
    touchPlace: {
      cursor: 'pointer',
    },
    // The focus is drawn on the body instead. At opacity 0 phones would skip
    // the button.
    areaButton: {
      position: 'absolute',
      width: BUTTON_SIDE,
      height: BUTTON_SIDE,
      opacity: 0.02,
    },
    turnRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
    },
    turnButton: {
      minHeight: design.controlHeightSmall,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      paddingHorizontal: design.buttonPaddingSmall,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: 999,
      backgroundColor: design.background,
    },
    turnLabel: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    sideMark: {
      minWidth: 16,
      color: design.mutedForeground,
      fontSize: 12,
      fontWeight: '600',
      textAlign: 'center',
    },
  })

  return looks
}

function useTurn(side: BodySide) {
  const timeScale = useTimeScale()
  const isBack = side == 'back'
  const [turn] = useState(function createTurn() {
    return new Animated.Value(Number(isBack))
  })

  useEffect(
    function turnFigure() {
      const turning = Animated.timing(turn, {
        toValue: Number(isBack),
        duration: TURN_MILLISECONDS * timeScale,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      turning.start()
    },
    [isBack, turn, timeScale],
  )

  return turn
}

// Each side goes out of sight at the moment the body stands on its edge.
function describeFrontTurn(turn: Animated.Value) {
  const opacity = turn.interpolate({
    inputRange: [0, 0.5, 0.5001, 1],
    outputRange: [1, 1, 0, 0],
  })

  const rotateY = turn.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  })

  return { opacity, transform: [{ perspective: EYE_DISTANCE }, { rotateY }] }
}

function describeBackTurn(turn: Animated.Value) {
  const opacity = turn.interpolate({
    inputRange: [0, 0.5, 0.5001, 1],
    outputRange: [0, 0, 1, 1],
  })

  const rotateY = turn.interpolate({
    inputRange: [0, 1],
    outputRange: ['-180deg', '0deg'],
  })

  return { opacity, transform: [{ perspective: EYE_DISTANCE }, { rotateY }] }
}

interface TouchPlace {
  side: BodySide
  height: number
  locationX: number
  locationY: number
}

function findAreaAt({ side, height, locationX, locationY }: TouchPlace) {
  const scale = height / FIGURE_BOX.height
  const across = locationX / scale + FIGURE_BOX.left
  const down = locationY / scale + FIGURE_BOX.top

  return findBodyArea(side, [across, down])
}

// Left and right of a body never swap, in no language. A phone reads this from
// the style, a browser from dir.
function pickPhoneDirection(): ViewStyle | null {
  if (Platform.OS == 'web') {
    return null
  }

  return { direction: 'ltr' }
}

function acceptTouch() {
  return true
}

function pickOtherSide(side: BodySide): BodySide {
  if (side == 'front') {
    return 'back'
  }

  return 'front'
}

interface TurnLabels {
  side: BodySide
  showBackLabel: string
  showFrontLabel: string
}

function pickTurnLabel({ side, showBackLabel, showFrontLabel }: TurnLabels) {
  if (side == 'front') {
    return showBackLabel
  }

  return showFrontLabel
}

function pickMark(isFront: boolean, frontMark: string, backMark: string) {
  if (isFront) {
    return frontMark
  }

  return backMark
}

prepareLooks(describeLooks)
