import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  ActivityIndicator,
  Animated,
  Easing,
  type KeyDownEvent,
  type LayoutChangeEvent,
  Pressable,
  ScrollView,
  type StyleProp,
  StyleSheet,
  type TextInputKeyPressEvent,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { type Design, drawFocusRing } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { useDirection } from '../design/direction'
import type { SharedWords } from '../design/language'
import { Text, TextInput } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useRowHeight } from '../hooks/use-row-height'
import { useWords } from '../hooks/use-words'
import { describePanelLooks } from '../overlays/panel-looks'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../overlays/sheet'
import {
  type CascadeOption,
  findOpenStep,
  findPath,
  type LoadedChildren,
  listChildren,
  opensNextStep,
  searchTree,
} from './cascade-picker-tree'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    cascadePicker: CascadePickerWords
  }
}

interface CascadePickerWords
  extends Pick<SharedWords, 'search' | 'loading' | 'tryAgain'> {
  choose: string
  nothingChosen: string
  nothingFound: string
  listFailed: string
}

const englishWords = {
  choose: 'Choose',
  nothingChosen: 'Nothing chosen yet',
  nothingFound: 'Nothing found',
  listFailed: 'This list did not load',
}

export type { CascadeOption }

export type CascadePickerLayout = 'inline' | 'sheet'

interface CascadePickerProps {
  options: CascadeOption[]
  value?: string[]
  defaultValue?: string[]
  onValueChange?: (value: string[]) => void
  onLoadChildren?: (option: CascadeOption) => Promise<CascadeOption[]>
  layout?: CascadePickerLayout
  search?: boolean
  label?: string
  placeholder?: string
  searchLabel?: string
  emptyLabel?: string
  loadingLabel?: string
  failedLabel?: string
  retryLabel?: string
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
}

interface ChevronProps {
  ink: string
}

// Three columns of readable words need about this much room.
const SIDE_BY_SIDE_WIDTH = 520
const SLIDE_DISTANCE = 40
const SLIDE_MILLISECONDS = 260

export function CascadePicker({
  options,
  value,
  defaultValue = [],
  onValueChange,
  onLoadChildren,
  layout = 'inline',
  search = false,
  label: ownLabel,
  placeholder: ownPlaceholder,
  searchLabel: ownSearchLabel,
  emptyLabel: ownEmptyLabel,
  loadingLabel: ownLoadingLabel,
  failedLabel: ownFailedLabel,
  retryLabel: ownRetryLabel,
  disabled = false,
  style,
}: CascadePickerProps) {
  const words = useWords('cascadePicker', englishWords, {
    choose: ownLabel,
    nothingChosen: ownPlaceholder,
    search: ownSearchLabel,
    nothingFound: ownEmptyLabel,
    loading: ownLoadingLabel,
    listFailed: ownFailedLabel,
    tryAgain: ownRetryLabel,
  })
  const label = words.choose
  const placeholder = words.nothingChosen
  const searchLabel = words.search
  const emptyLabel = words.nothingFound
  const loadingLabel = words.loading
  const failedLabel = words.listFailed
  const retryLabel = words.tryAgain
  const design = useDesign()
  const rowHeight = useRowHeight()
  const looks = useLooks(describeLooks)

  const [storedValue, setStoredValue] = useState(defaultValue)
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

  const chosenIds = value || storedValue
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

    setStoredValue(ids)
    setHasChosen(true)
    setBrowsedStep(undefined)
    setQuery('')
    onValueChange?.(ids)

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

  function renderColumn(step: number) {
    const choices = listChoices(step)

    if (choices == null && path[step - 1]?.id == failedId) {
      return (
        <View style={looks.notice}>
          <Text role="alert" style={looks.quiet}>
            {failedLabel}
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={retry}
            style={looks.retryButton}
          >
            <Text style={looks.retry}>{retryLabel}</Text>
          </Pressable>
        </View>
      )
    }

    if (choices == null) {
      return (
        <View style={looks.notice}>
          <ActivityIndicator color={design.mutedForeground} />
          <Text style={looks.quiet}>{loadingLabel}</Text>
        </View>
      )
    }

    if (choices.length == 0) {
      return (
        <View style={looks.notice}>
          <Text style={looks.quiet}>{emptyLabel}</Text>
        </View>
      )
    }

    function goBack() {
      showStep(Math.max(step - 1, 0))
    }

    return (
      <ScrollView keyboardShouldPersistTaps="handled" style={looks.scroll}>
        <View accessibilityLabel={label} role="radiogroup">
          {choices.map(function renderOption(option, place) {
            const isChosen = path[step]?.id == option.id

            return (
              <OptionRow
                detail={option.description}
                disabled={disabled}
                isChosen={isChosen}
                key={option.id}
                onKeep={keepRow}
                onMoveDown={function focusBelow() {
                  focusChoice(choices[place + 1])
                }}
                onMoveUp={function focusAbove() {
                  focusChoice(choices[place - 1])
                }}
                onPress={function chooseOption() {
                  // Going on by the same choice keeps what was chosen after it.
                  if (isChosen && opensNextStep(option)) {
                    showStep(step + 1)
                    return
                  }

                  choose([...path.slice(0, step), option])
                }}
                onStepBack={goBack}
                option={option}
              />
            )
          })}
        </View>
      </ScrollView>
    )
  }

  function renderResults() {
    if (results.length == 0) {
      return (
        <View style={looks.notice}>
          <Text style={looks.quiet}>{emptyLabel}</Text>
        </View>
      )
    }

    return (
      <ScrollView keyboardShouldPersistTaps="handled" style={looks.scroll}>
        {results.map(function renderResult(found, place) {
          const option = found.at(-1)

          if (option == null) {
            return null
          }

          const above = found.slice(0, -1).map(function toLabel(step) {
            return step.label
          })

          return (
            <OptionRow
              detail={above.join(', ')}
              disabled={disabled}
              isChosen={false}
              key={option.id}
              onKeep={keepRow}
              onMoveDown={function focusBelow() {
                focusChoice(results[place + 1]?.at(-1))
              }}
              onMoveUp={function focusAbove() {
                focusChoice(results[place - 1]?.at(-1))
              }}
              onPress={function chooseResult() {
                choose(found)
              }}
              option={option}
            />
          )
        })}
      </ScrollView>
    )
  }

  function renderChoices() {
    const fiveRows = { height: rowHeight * SHOWN_ROWS + design.captionGap * 2 }

    if (isSearching) {
      return <View style={[looks.body, fiveRows]}>{renderResults()}</View>
    }

    if (isSideBySide) {
      const steps = Array.from(Array(openStep + 1).keys())

      return (
        <View style={[looks.body, fiveRows, looks.columns]}>
          {steps.map(function renderStep(step) {
            // A column that appears after a choice slides in as well.
            let fromStep = step

            if (step > 0 && hasChosen) {
              fromStep = step - 1
            }

            return (
              <SlidingColumn
                fromStep={fromStep}
                key={path[step - 1]?.id || ''}
                step={step}
                style={[looks.column, step > 0 && looks.columnLine]}
              >
                {renderColumn(step)}
              </SlidingColumn>
            )
          })}
        </View>
      )
    }

    return (
      <View style={[looks.body, fiveRows]}>
        <SlidingColumn step={shownStep} style={looks.column}>
          {renderColumn(shownStep)}
        </SlidingColumn>
      </View>
    )
  }

  // A step without a choice yet has no crumb, so the last one stays strong.
  const shownCrumb = Math.min(shownStep, path.length - 1)

  const trail = (
    <View style={looks.trail}>
      {path.length == 0 && <Text style={looks.placeholder}>{placeholder}</Text>}

      {path.map(function renderCrumb(option, step) {
        return (
          <View key={option.id} style={looks.crumb}>
            {step > 0 && <Chevron ink={design.mutedForeground} />}

            <Pressable
              accessibilityRole="button"
              disabled={disabled}
              hitSlop={8}
              onPress={function openThisStep() {
                showStep(step)
                setIsOpen(true)
              }}
            >
              <Text
                style={[
                  looks.crumbWords,
                  (isSideBySide || step == shownCrumb) && looks.crumbShown,
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          </View>
        )
      })}
    </View>
  )

  const picker = (
    <View onLayout={measure}>
      {search && (
        <TextInput
          accessibilityLabel={searchLabel}
          editable={!disabled}
          onChangeText={changeQuery}
          onKeyPress={enterTheList}
          placeholder={searchLabel}
          placeholderTextColor={design.mutedForeground}
          focusedLook={looks.searchFocused}
          style={looks.search}
          value={query}
        />
      )}

      {renderChoices()}
    </View>
  )

  if (layout == 'sheet') {
    return (
      <View style={[looks.frame, disabled && looks.disabled, style]}>
        <View style={[looks.head, looks.headAlone]}>
          {trail}

          <Pressable
            accessibilityRole="button"
            disabled={disabled}
            onPress={function openSheet() {
              setIsOpen(true)
            }}
            style={looks.openButton}
          >
            <Text style={looks.openWords}>{label}</Text>
          </Pressable>
        </View>

        <Sheet onOpenChange={setIsOpen} open={isOpen}>
          <SheetContent side="bottom">
            <SheetHeader>
              <SheetTitle>{label}</SheetTitle>
            </SheetHeader>
            {trail}
            {picker}
          </SheetContent>
        </Sheet>
      </View>
    )
  }

  return (
    <View style={[looks.frame, disabled && looks.disabled, style]}>
      <View style={looks.head}>{trail}</View>
      {picker}
    </View>
  )
}

interface SlidingColumnProps {
  step: number
  fromStep?: number
  style: StyleProp<ViewStyle>
  children: ReactNode
}

// Comes in from the side the person is heading to: ahead when going deeper.
function SlidingColumn({
  step,
  fromStep = step,
  style,
  children,
}: SlidingColumnProps) {
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const isRightToLeft = useDirection() == 'rtl'
  const [shift] = useState(function createShift() {
    return new Animated.Value(0)
  })
  const [opacity] = useState(function createOpacity() {
    return new Animated.Value(1)
  })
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

function OptionRow({
  option,
  detail,
  isChosen,
  disabled,
  onKeep,
  onPress,
  onMoveUp,
  onMoveDown,
  onStepBack,
}: OptionRowProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const panelLooks = useLooks(describePanelLooks)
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

        return [
          panelLooks.row,
          { minHeight: rowHeight },
          isMarked && panelLooks.rowPointed,
        ]
      }}
    >
      <Text
        numberOfLines={1}
        style={[
          panelLooks.words,
          looks.name,
          isChosen && panelLooks.wordsChosen,
        ]}
      >
        {option.label}
      </Text>

      {detail != null && (
        <Text numberOfLines={1} style={looks.detail}>
          {detail}
        </Text>
      )}

      <View style={looks.mark}>
        {leadsOn && <Chevron ink={design.mutedForeground} />}

        {!leadsOn && isChosen && (
          <Svg fill="none" height={18} viewBox="0 0 24 24" width={18}>
            <Path
              d="M5 12.5l4.5 4.5L19 7.5"
              stroke={design.primaryInk}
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

function Chevron({ ink }: ChevronProps) {
  const looks = useLooks(describeLooks)
  const isRightToLeft = useDirection() == 'rtl'

  return (
    <View style={isRightToLeft && looks.mirrored}>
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

const SHOWN_ROWS = 5

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderCurve: 'continuous',
      borderRadius: design.radiusPanel,
      backgroundColor: design.background,
    },
    disabled: { opacity: design.disabledOpacity },
    head: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      minHeight: 56,
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderBottomWidth: 1,
      borderColor: design.border,
    },
    trail: {
      flex: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: 6,
      rowGap: 4,
      minHeight: 24,
    },
    crumb: { flexDirection: 'row', alignItems: 'center', gap: 6 },
    crumbWords: {
      color: design.mutedForeground,
      fontSize: design.bodySize,
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    crumbShown: { color: design.foreground },
    placeholder: {
      color: design.mutedForeground,
      fontSize: design.bodySize,
    },
    searchFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    search: {
      height: design.controlHeightLarge,
      marginHorizontal: 8,
      marginTop: 8,
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderRadius: design.radiusLarge,
      borderWidth: 1,
      borderColor: design.transparent,
      backgroundColor: design.secondary,
      color: design.foreground,
      // Phones zoom into a field with smaller words than this.
      fontSize: 16,
    },
    headAlone: { borderBottomWidth: 0 },
    body: { overflow: 'hidden' },
    columns: { flexDirection: 'row' },
    column: { flex: 1, height: '100%' },
    columnLine: { borderStartWidth: 1, borderColor: design.border },
    scroll: { flex: 1, padding: design.captionGap },
    name: { flex: 1 },
    detail: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
    },
    mark: { width: 18, alignItems: 'center' },
    notice: {
      flex: 1,
      minHeight: 120,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 10,
    },
    quiet: { color: design.mutedForeground, fontSize: design.labelSize },
    retryButton: {
      height: design.controlHeightSmall,
      justifyContent: 'center',
      paddingHorizontal: design.buttonPaddingSmall,
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
    },
    retry: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    openButton: {
      height: design.controlHeightSmall,
      justifyContent: 'center',
      paddingHorizontal: design.buttonPaddingSmall,
      borderRadius: design.radiusMedium,
      backgroundColor: design.primary,
    },
    openWords: {
      color: design.primaryForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    mirrored: { transform: [{ scaleX: -1 }] },
  })

  return looks
}

prepareLooks(describeLooks)
