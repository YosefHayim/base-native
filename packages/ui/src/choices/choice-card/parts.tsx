// How choice cards work. How they look is in choice-card.tsx.
import {
  type ComponentRef,
  createContext,
  type ElementType,
  type ReactNode,
  useContext,
  useEffect,
  useRef,
} from 'react'
import {
  Animated,
  type NativeSyntheticEvent,
  Pressable,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { useVibration } from '../../design/design-provider'
import { useDirection } from '../../design/direction'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useOwnValue } from '../../hooks/use-own-value'
import { useReducedMotion, useTimeScale } from '../../hooks/use-reduced-motion'
import { readNeighborId, toggleChoice } from './order'

export interface Choice {
  id: string
  title: string
  description?: string
  // A price or a short fact at the end of the card.
  detail?: string
  detailNote?: string
  // An icon or a picture above the words.
  media?: ReactNode
  disabled?: boolean
  disabledReason?: string
}

interface SharedGroupProps {
  choices: readonly Choice[]
  label: string
  layout?: 'rows' | 'grid'
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface SingleGroupProps extends SharedGroupProps {
  type?: 'single'
  value?: string
  defaultValue?: string
  onValueChange?: (chosenId: string) => void
}

interface MultipleGroupProps extends SharedGroupProps {
  type: 'multiple'
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (chosenIds: string[]) => void
}

export type ChoiceCardGroupProps = SingleGroupProps | MultipleGroupProps

type CardElement = ComponentRef<typeof Pressable>

export interface ChoiceCardProps {
  choice: Choice
  layout: 'rows' | 'grid'
  isChosen: boolean
  isDisabled: boolean
  isSingle: boolean
  isTabStop: boolean
  onChoose: (chosenId: string) => void
  onKeep: (choiceId: string, card: CardElement | null) => void
  onMove: (fromId: string, direction: 1 | -1) => void
}

type ChoiceCardListProps = ChoiceCardGroupProps & {
  // The card of choice-card.tsx.
  card: ElementType<ChoiceCardProps>
}

interface ChoiceCardBoxProps extends ChoiceCardProps {
  placeStyle: StyleProp<ViewStyle>
  style: StyleProp<ViewStyle>
  children: ReactNode
}

interface ChoiceCardEdgeProps {
  style: StyleProp<ViewStyle>
}

interface ChoiceCardMarkProps {
  boxStyle: StyleProp<ViewStyle>
  fillStyle: StyleProp<ViewStyle>
  penStyle: StyleProp<ViewStyle>
  checkColor: string
  size: number
}

// How far the card is chosen, from 0 to 1.
const SharedProgress = createContext<Animated.Value | null>(null)

export function ChoiceCardList(props: ChoiceCardListProps) {
  const {
    choices,
    label,
    layout = 'rows',
    disabled = false,
    style,
    card: Card,
  } = props
  const vibrate = useVibration()
  const cards = useRef(new Map<string, CardElement>())
  const [choice, setChoice] = useOwnValue(props.value, props.defaultValue)
  const chosenIds = listIds(choice)

  const openChoices = choices.filter(function isOpen(choice) {
    return !choice.disabled
  })
  const chosenOpenChoice = openChoices.find(function isChosen(choice) {
    return chosenIds.includes(choice.id)
  })
  // With one choice only, Tab stops once: on the chosen card or the first.
  let tabStop = chosenOpenChoice

  if (tabStop == null) {
    tabStop = openChoices[0]
  }

  function choose(chosenId: string) {
    if (props.type == 'multiple') {
      const nextIds = toggleChoice({ choices, chosenIds, pressedId: chosenId })

      vibrate('tick')
      setChoice(nextIds)
      props.onValueChange?.(nextIds)
      return
    }

    if (chosenIds.includes(chosenId)) {
      return
    }

    vibrate('tick')
    setChoice(chosenId)
    props.onValueChange?.(chosenId)
  }

  function moveFrom(fromId: string, direction: 1 | -1) {
    const nextId = readNeighborId({ choices, fromId, direction })

    if (nextId == null) {
      return
    }

    choose(nextId)
    cards.current.get(nextId)?.focus()
  }

  function keepCard(choiceId: string, card: CardElement | null) {
    if (card == null) {
      cards.current.delete(choiceId)
      return
    }

    cards.current.set(choiceId, card)
  }

  const isSingle = props.type != 'multiple'
  let groupRole: 'radiogroup' | 'group' = 'group'

  if (isSingle) {
    groupRole = 'radiogroup'
  }

  return (
    <View accessibilityLabel={label} role={groupRole} style={style}>
      {choices.map(function drawCard(choice) {
        return (
          <Card
            choice={choice}
            isChosen={chosenIds.includes(choice.id)}
            isDisabled={disabled || choice.disabled == true}
            isSingle={isSingle}
            isTabStop={!isSingle || choice.id == tabStop?.id}
            key={choice.id}
            layout={layout}
            onChoose={choose}
            onKeep={keepCard}
            onMove={moveFrom}
          />
        )
      })}
    </View>
  )
}

export function ChoiceCardBox({
  choice,
  isChosen,
  isDisabled,
  isSingle,
  isTabStop,
  onChoose,
  onKeep,
  onMove,
  placeStyle,
  style,
  children,
}: ChoiceCardBoxProps) {
  const isRightToLeft = useDirection() == 'rtl'
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const progress = useAnimatedValue(Number(isChosen))
  const pressedScale = useAnimatedValue(1)

  useEffect(
    function drawOrEraseTheMark() {
      const drawing = Animated.timing(progress, {
        toValue: Number(isChosen),
        duration: 220 * timeScale,
        useNativeDriver: false,
      })

      drawing.start()

      return function stopDrawing() {
        drawing.stop()
      }
    },
    [isChosen, progress, timeScale],
  )

  function pressTo(scale: number) {
    if (isMotionReduced) {
      return
    }

    Animated.spring(pressedScale, {
      toValue: scale,
      speed: 40,
      bounciness: 4,
      useNativeDriver: canUseNativeDriver(),
    }).start()
  }

  function sink() {
    pressTo(0.98)
  }

  function rise() {
    pressTo(1)
  }

  function handlePress() {
    onChoose(choice.id)
  }

  function handleKeyDown(event: NativeSyntheticEvent<{ key: string }>) {
    if (!isSingle) {
      return
    }

    const key = event.nativeEvent.key
    let onKey = 'ArrowRight'
    let backKey = 'ArrowLeft'

    if (isRightToLeft) {
      onKey = 'ArrowLeft'
      backKey = 'ArrowRight'
    }

    if (key == 'ArrowDown' || key == onKey) {
      event.preventDefault()
      onMove(choice.id, 1)
    }

    if (key == 'ArrowUp' || key == backKey) {
      event.preventDefault()
      onMove(choice.id, -1)
    }
  }

  function keep(card: CardElement | null) {
    onKeep(choice.id, card)
  }

  const spokenParts = [
    choice.title,
    choice.description,
    choice.detail,
    choice.detailNote,
  ]

  if (isDisabled) {
    spokenParts.push(choice.disabledReason)
  }

  let role: 'radio' | 'checkbox' = 'checkbox'
  let tabIndex: 0 | -1 = -1

  if (isSingle) {
    role = 'radio'
  }

  if (isTabStop) {
    tabIndex = 0
  }

  const scaled = { transform: [{ scale: pressedScale }] }

  return (
    <Animated.View style={[placeStyle, scaled]}>
      <Pressable
        accessibilityLabel={spokenParts.filter(Boolean).join(', ')}
        accessibilityRole={role}
        aria-disabled={isDisabled}
        aria-checked={isChosen}
        disabled={isDisabled}
        ref={keep}
        style={style}
        tabIndex={tabIndex}
        onKeyDown={handleKeyDown}
        onPress={handlePress}
        onPressIn={sink}
        onPressOut={rise}
      >
        <SharedProgress value={progress}>{children}</SharedProgress>
      </Pressable>
    </Animated.View>
  )
}

// Fades in over the edge of the card, so choosing moves nothing.
export function ChoiceCardEdge({ style }: ChoiceCardEdgeProps) {
  const progress = useContext(SharedProgress)

  return (
    <Animated.View
      pointerEvents="none"
      style={[style, { opacity: progress ?? 0 }]}
    />
  )
}

// The box fills, and the check is drawn like a pen.
export function ChoiceCardMark({
  boxStyle,
  fillStyle,
  penStyle,
  checkColor,
  size,
}: ChoiceCardMarkProps) {
  const progress = useContext(SharedProgress)
  const drawnWidth = progress?.interpolate({
    inputRange: [0, 1],
    outputRange: [0, size],
  })

  return (
    <View style={boxStyle}>
      <Animated.View style={[fillStyle, { opacity: progress ?? 0 }]} />
      {/* Widens from the start. */}
      <Animated.View style={[penStyle, { width: drawnWidth }]}>
        <Svg fill="none" height={size} viewBox="0 0 20 20" width={size}>
          <Path
            d="M5.5 10.4l3 3 6-6.4"
            stroke={checkColor}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.8}
          />
        </Svg>
      </Animated.View>
    </View>
  )
}

function listIds(chosen: string | string[] | undefined) {
  if (chosen == null) {
    return []
  }

  if (typeof chosen == 'string') {
    return [chosen]
  }

  return chosen
}
