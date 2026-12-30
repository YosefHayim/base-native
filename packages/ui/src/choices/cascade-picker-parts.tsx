// How a cascade picker works. How it looks is in cascade-picker.tsx.
import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  type TextInputKeyPressEvent,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { useDirection } from '../design/direction'
import type { SomeWords } from '../design/language'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useOwnValue } from '../hooks/use-own-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useRowHeight } from '../hooks/use-row-height'
import { useWords } from '../hooks/use-words'
import { Text } from '../words-and-labels/text'
import {
  type CascadeOption,
  findOpenStep,
  findPath,
  type LoadedChildren,
  listChildren,
  opensNextStep,
  searchTree,
} from './cascade-picker-tree'
import {
  type CascadePickerWords,
  englishCascadePickerWords,
} from './cascade-picker-words'

export type CascadePickerLayout = 'inline' | 'sheet'

export interface CascadePickerProps {
  options: CascadeOption[]
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  onLoadChildren?: (option: CascadeOption) => Promise<CascadeOption[]>
  layout?: CascadePickerLayout
  search?: boolean
  label?: string
  placeholder?: string
  words?: SomeWords<CascadePickerWords>
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface OptionRowProps {
  option: CascadeOption
  detail?: string | undefined
  isChosen: boolean
  disabled: boolean
  onKeep: (optionId: string, row: ViewInstance | null) => void
  onPress: () => void
  onMoveUp: () => void
  onMoveDown: () => void
  onStepBack?: () => void
  style: StyleProp<ViewStyle>
  markedStyle: StyleProp<ViewStyle>
  nameStyle: StyleProp<TextStyle>
  chosenNameStyle: StyleProp<TextStyle>
  detailStyle: StyleProp<TextStyle>
  markStyle: StyleProp<ViewStyle>
  chevronInk: string
  checkInk: string
}

interface ChevronProps {
  ink: string
}

interface SlidingColumnProps {
  step: number
  fromStep?: number
  style: StyleProp<ViewStyle>
  children: ReactNode
}

// Three columns of readable words need about this much room.
const SIDE_BY_SIDE_WIDTH = 520
const SLIDE_DISTANCE = 40
const SLIDE_MILLISECONDS = 260

export function useCascadePicker({
  options,
  value,
  defaultValue = [],
  onValueChange,
  onLoadChildren,
  layout = 'inline',
  label,
  placeholder,
  words: passedWords,
}: CascadePickerProps) {
  const words = useWords('cascadePicker', englishCascadePickerWords, {
    ...passedWords,
    choose: label ?? passedWords?.choose,
    nothingChosen: placeholder ?? passedWords?.nothingChosen,
  })

  const [chosenIds, changeChosenIds] = useOwnValue(
    value,
    defaultValue,
    onValueChange,
  )
  const [browsedStep, setBrowsedStep] = useState<number>()
  const [query, setQuery] = useState('')
  const [width, setWidth] = useState(0)
  const [isOpen, setIsOpen] = useState(false)
  const [hasChosen, setHasChosen] = useState(false)
  const [loaded, setLoaded] = useState<LoadedChildren>({})
  const [failedId, setFailedId] = useState('')
  const askedIds = useRef(new Set<string>())
  const rows = useRef(new Map<string, ViewInstance>())
  // The step the person just moved to: its row gets the focus once it is there.
  const stepToFocus = useRef<number | null>(null)

  const tree = { options: options || [], loaded }
  const path = findPath(tree, chosenIds)
  const openStep = findOpenStep(path)
  const wantedStep = browsedStep ?? openStep
  const shownStep = Math.min(wantedStep, openStep)
  const isSideBySide = width >= SIDE_BY_SIDE_WIDTH && layout == 'inline'
  const results = searchTree(tree, query)
  const isSearching = query.trim() != ''
  const last = path.at(-1)
  let waitingFor: CascadeOption | undefined

  if (last != null && opensNextStep(last)) {
    if (listChildren(last, loaded) == null) {
      waitingFor = last
    }
  }

  useEffect(
    function loadTheNextStep() {
      if (waitingFor == null || onLoadChildren == null) {
        return
      }

      const askedId = waitingFor.id

      if (askedId == failedId || askedIds.current.has(askedId)) {
        return
      }

      askedIds.current.add(askedId)

      onLoadChildren(waitingFor).then(
        function keepChildren(children) {
          setLoaded(function addChildren(before) {
            return { ...before, [askedId]: children }
          })
        },
        function rememberFailure() {
          askedIds.current.delete(askedId)
          setFailedId(askedId)
        },
      )
    },
    [waitingFor, onLoadChildren, failedId],
  )

  // The choices of one step, or nothing while they are still to be loaded.
  function listChoices(step: number) {
    const parent = path[step - 1]

    if (parent == null) {
      return tree.options
    }

    return listChildren(parent, loaded)
  }

  useEffect(function focusTheNewStep() {
    const step = stepToFocus.current

    if (step == null || step > openStep) {
      return
    }

    const target = path[step] || listChoices(step)?.[0]

    if (target == null) {
      return
    }

    const row = rows.current.get(target.id)

    if (row != null) {
      stepToFocus.current = null
      row.focus()
    }
  })

  // Loads again, because the effect above skips only the choice that failed.
  function retry() {
    setFailedId('')
  }

  function changeQuery(nextQuery: string) {
    stepToFocus.current = null
    setQuery(nextQuery)
  }

  function showStep(step: number) {
    stepToFocus.current = step
    setBrowsedStep(step)
    setQuery('')
  }

  function keepRow(optionId: string, row: ViewInstance | null) {
    if (row == null) {
      rows.current.delete(optionId)
      return
    }

    rows.current.set(optionId, row)
  }

  function focusChoice(option: CascadeOption | undefined) {
    if (option != null) {
      rows.current.get(option.id)?.focus()
    }
  }

  function enterTheList(event: TextInputKeyPressEvent) {
    if (event.nativeEvent.key != 'ArrowDown') {
      return
    }

    event.preventDefault()

    if (isSearching) {
      focusChoice(results[0]?.at(-1))
      return
    }

    focusChoice(listChoices(shownStep)?.[0])
  }

  function choose(nextPath: CascadeOption[]) {
    const ids = nextPath.map(function toId(option) {
      return option.id
    })

    setHasChosen(true)
    setBrowsedStep(undefined)
    setQuery('')
    changeChosenIds(ids)

    const nextStep = findOpenStep(nextPath)
    stepToFocus.current = nextStep

    // Nothing opens after the last choice, so the sheet has done its job.
    if (nextStep < nextPath.length) {
      setIsOpen(false)
    }
  }

  function measure(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  return {
    words,
    path,
    openStep,
    shownStep,
    failedId,
    isSideBySide,
    isSearching,
    isOpen,
    hasChosen,
    query,
    results,
    listChoices,
    retry,
    changeQuery,
    showStep,
    keepRow,
    focusChoice,
    enterTheList,
    choose,
    measure,
    setIsOpen,
  }
}

// Comes in from the side the person is heading to: ahead when going deeper.
export function SlidingColumn({
  step,
  fromStep = step,
  style,
  children,
}: SlidingColumnProps) {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const isRightToLeft = useDirection() == 'rtl'
  const shift = useAnimatedValue(0)
  const opacity = useAnimatedValue(1)
  const lastStep = useRef(fromStep)

  useEffect(
    function slideIn() {
      if (lastStep.current == step) {
        return
      }

      let heading = 1

      if (step < lastStep.current) {
        heading = -1
      }

      if (isRightToLeft) {
        heading = -heading
      }

      lastStep.current = step

      if (isMotionReduced) {
        return
      }

      shift.setValue(heading * SLIDE_DISTANCE)
      opacity.setValue(0)

      const timing = {
        toValue: 0,
        duration: SLIDE_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      }

      Animated.parallel([
        Animated.timing(shift, timing),
        Animated.timing(opacity, { ...timing, toValue: 1 }),
      ]).start()
    },
    [step, isMotionReduced, isRightToLeft, shift, opacity, timeScale],
  )

  const movement = { opacity, transform: [{ translateX: shift }] }

  return <Animated.View style={[style, movement]}>{children}</Animated.View>
}

export function OptionRow({
  option,
  detail,
  isChosen,
  disabled,
  onKeep,
  onPress,
  onMoveUp,
  onMoveDown,
  onStepBack,
  style,
  markedStyle,
  nameStyle,
  chosenNameStyle,
  detailStyle,
  markStyle,
  chevronInk,
  checkInk,
}: OptionRowProps) {
  const rowHeight = useRowHeight()
  const [isPointed, setIsPointed] = useState(false)
  const isRightToLeft = useDirection() == 'rtl'
  const leadsOn = opensNextStep(option)
  let onwardKey = 'ArrowRight'
  let backKey = 'ArrowLeft'

  if (isRightToLeft) {
    onwardKey = 'ArrowLeft'
    backKey = 'ArrowRight'
  }

  function handleKeyDown(event: KeyDownEvent) {
    const key = event.nativeEvent.key

    if (key == 'ArrowUp') {
      event.preventDefault()
      onMoveUp()
    }

    if (key == 'ArrowDown') {
      event.preventDefault()
      onMoveDown()
    }

    if (key == onwardKey && leadsOn) {
      event.preventDefault()
      onPress()
    }

    if (key == backKey) {
      event.preventDefault()
      onStepBack?.()
    }
  }

  function keep(row: ViewInstance | null) {
    onKeep(option.id, row)
  }

  function point() {
    setIsPointed(true)
  }

  function leave() {
    setIsPointed(false)
  }

  return (
    <Pressable
      ref={keep}
      aria-checked={isChosen}
      disabled={disabled}
      onHoverIn={point}
      onHoverOut={leave}
      onKeyDown={handleKeyDown}
      onPress={onPress}
      role="radio"
      style={function pickRowLooks({ pressed }) {
        const isMarked = pressed || isPointed || isChosen

        return [style, { minHeight: rowHeight }, isMarked && markedStyle]
      }}
    >
      <Text numberOfLines={1} style={[nameStyle, isChosen && chosenNameStyle]}>
        {option.label}
      </Text>

      {detail != null && (
        <Text numberOfLines={1} style={detailStyle}>
          {detail}
        </Text>
      )}

      <View style={markStyle}>
        {leadsOn && <Chevron ink={chevronInk} />}

        {!leadsOn && isChosen && (
          <Svg fill="none" height={18} viewBox="0 0 24 24" width={18}>
            <Path
              d="M5 12.5l4.5 4.5L19 7.5"
              stroke={checkInk}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.25}
            />
          </Svg>
        )}
      </View>
    </Pressable>
  )
}

export function Chevron({ ink }: ChevronProps) {
  const isRightToLeft = useDirection() == 'rtl'
  let scaleX = 1

  if (isRightToLeft) {
    scaleX = -1
  }

  return (
    <View style={{ transform: [{ scaleX }] }}>
      <Svg fill="none" height={14} viewBox="0 0 24 24" width={14}>
        <Path
          d="M9 6l6 6-6 6"
          stroke={ink}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
        />
      </Svg>
    </View>
  )
}
