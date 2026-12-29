import {
  type ComponentRef,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  type NativeSyntheticEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from '../design/design'
import {
  prepareLooks,
  useDesign,
  useLooks,
  useVibration,
} from '../design/design-provider'
import { useDirection } from '../design/direction'
import { Text } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { readNeighborId, toggleChoice } from './choice-card-order'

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

type ChoiceCardGroupProps = SingleGroupProps | MultipleGroupProps

type CardElement = ComponentRef<typeof Pressable>

export function ChoiceCardGroup(props: ChoiceCardGroupProps) {
  const { choices, label, layout = 'rows', disabled = false, style } = props
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const cards = useRef(new Map<string, CardElement>())
  const [ownIds, setOwnIds] = useState(function readStartIds() {
    return listIds(props.defaultValue)
  })

  let chosenIds = ownIds

  if (props.value != null) {
    chosenIds = listIds(props.value)
  }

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
      setOwnIds(nextIds)
      props.onValueChange?.(nextIds)
      return
    }

    if (chosenIds.includes(chosenId)) {
      return
    }

    vibrate('tick')
    setOwnIds([chosenId])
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
    <View
      accessibilityLabel={label}
      role={groupRole}
      style={[looks.group, layout == 'grid' && looks.grid, style]}
    >
      {choices.map(function drawCard(choice) {
        return (
          <ChoiceCard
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

function listIds(chosen: string | string[] | undefined) {
  if (chosen == null) {
    return []
  }

  if (typeof chosen == 'string') {
    return [chosen]
  }

  return chosen
}

interface ChoiceCardProps {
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

function ChoiceCard({
  choice,
  layout,
  isChosen,
  isDisabled,
  isSingle,
  isTabStop,
  onChoose,
  onKeep,
  onMove,
}: ChoiceCardProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const isRightToLeft = useDirection() == 'rtl'
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const [progress] = useState(function startProgress() {
    return new Animated.Value(Number(isChosen))
  })
  const [pressedScale] = useState(function startScale() {
    return new Animated.Value(1)
  })
  const isGrid = layout == 'grid'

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

  const drawnWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 20],
  })
  const scaled = { transform: [{ scale: pressedScale }] }

  return (
    <Animated.View style={[isGrid && looks.gridPlace, scaled]}>
      <Pressable
        accessibilityLabel={spokenParts.filter(Boolean).join(', ')}
        accessibilityRole={role}
        accessibilityState={{ checked: isChosen, disabled: isDisabled }}
        aria-checked={isChosen}
        disabled={isDisabled}
        ref={keep}
        style={[looks.card, isGrid && looks.gridCard]}
        tabIndex={tabIndex}
        onKeyDown={handleKeyDown}
        onPress={handlePress}
        onPressIn={sink}
        onPressOut={rise}
      >
        {/* Lies over the edge, so choosing moves nothing. */}
        <Animated.View
          pointerEvents="none"
          style={[looks.chosenEdge, { opacity: progress }]}
        />

        <View
          style={[
            looks.mark,
            isSingle && looks.roundMark,
            isGrid && looks.gridMark,
            isDisabled && looks.faded,
          ]}
        >
          <Animated.View
            style={[
              looks.markFill,
              isSingle && looks.roundMark,
              { opacity: progress },
            ]}
          />
          {/* Widens from the start, so the check is drawn like a pen. */}
          <Animated.View style={[looks.pen, { width: drawnWidth }]}>
            <Svg fill="none" height={20} viewBox="0 0 20 20" width={20}>
              <Path
                d="M5.5 10.4l3 3 6-6.4"
                stroke={design.primaryForeground}
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
              />
            </Svg>
          </Animated.View>
        </View>

        {choice.media != null && (
          <View style={isDisabled && looks.faded}>{choice.media}</View>
        )}

        <View style={[looks.words, isGrid && looks.gridWords]}>
          <Text style={[looks.title, isDisabled && looks.quiet]}>
            {choice.title}
          </Text>
          {choice.description != null && (
            <Text style={looks.description}>{choice.description}</Text>
          )}
          {isDisabled && choice.disabledReason != null && (
            <Text style={looks.reason}>{choice.disabledReason}</Text>
          )}
        </View>

        {choice.detail != null && (
          <View style={[looks.end, isGrid && looks.gridEnd]}>
            <Text style={[looks.detail, isDisabled && looks.quiet]}>
              {choice.detail}
            </Text>
            {choice.detailNote != null && (
              <Text style={looks.description}>{choice.detailNote}</Text>
            )}
          </View>
        )}
      </Pressable>
    </Animated.View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    group: {
      gap: 10,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    gridPlace: {
      flexGrow: 1,
      flexBasis: 100,
    },
    card: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: 12,
      padding: 14,
      borderRadius: design.radiusPanel,
      borderWidth: 1,
      borderColor: design.border,
      backgroundColor: design.background,
    },
    gridCard: {
      flexGrow: 1,
      flexDirection: 'column',
      gap: 10,
    },
    chosenEdge: {
      position: 'absolute',
      top: -1,
      bottom: -1,
      start: -1,
      end: -1,
      borderRadius: design.radiusPanel,
      borderWidth: 2,
      borderColor: design.chosenControl,
    },
    mark: {
      width: 20,
      height: 20,
      borderRadius: Math.min(6, design.radiusMedium),
      borderWidth: 1,
      borderColor: design.emptyControl,
    },
    roundMark: {
      borderRadius: 10,
    },
    gridMark: {
      position: 'absolute',
      top: 12,
      end: 12,
    },
    markFill: {
      position: 'absolute',
      top: -1,
      start: -1,
      width: 20,
      height: 20,
      borderRadius: Math.min(6, design.radiusMedium),
      backgroundColor: design.primary,
    },
    pen: {
      position: 'absolute',
      top: -1,
      start: -1,
      height: 20,
      overflow: 'hidden',
    },
    words: {
      flex: 1,
      gap: 2,
    },
    gridWords: {
      flex: 0,
      flexGrow: 1,
      flexBasis: 'auto',
    },
    title: {
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: 20,
      fontWeight: '600',
    },
    description: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    reason: {
      marginTop: 4,
      color: design.foreground,
      fontSize: 12,
      fontWeight: '500',
    },
    end: {
      alignItems: 'flex-end',
    },
    gridEnd: {
      alignItems: 'flex-start',
    },
    detail: {
      color: design.foreground,
      fontSize: design.titleSize,
      lineHeight: 20,
      fontWeight: '600',
      letterSpacing: -0.4,
      fontVariant: ['tabular-nums'],
    },
    faded: {
      opacity: design.disabledOpacity,
    },
    quiet: {
      color: design.mutedForeground,
    },
  })

  return looks
}

prepareLooks(describeLooks)
