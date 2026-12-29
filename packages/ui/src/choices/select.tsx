import {
  Children,
  createContext,
  isValidElement,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  type AccessibilityRole,
  type KeyDownEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { nameWithChoice } from '../design/spoken-name'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useOwnValue } from '../hooks/use-own-value'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { CheckMark } from '../icons/check-mark'
import { ChevronDownMark, ChevronUpMark } from '../icons/marks'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { FloatingPanel } from '../overlays/floating-panel'
import {
  type PanelAlign,
  readScrollToRow,
} from '../overlays/floating-panel-rules'
import { opensPanel } from '../overlays/panel-keys'
import { describePanelLooks } from '../overlays/panel-looks'
import { PanelRow, PanelWords } from '../overlays/panel-row'
import { Text } from '../words-and-labels/text'

export type SelectPosition = 'item-aligned' | 'popper'
export type SelectTriggerSize = 'sm' | 'md'

type ScrollEdge = 'up' | 'down'

// The chosen row, and how far down the visible list it stands.
interface ChosenRow {
  topInList: number
  height: number
}

interface SelectShared {
  changeOpen: (nextOpen: boolean) => void
  chooseOption: (choice: string, label: string | null) => void
  isOpen: boolean
  isSelectDisabled: boolean
  label: string | undefined
  listNode: RefObject<ScrollViewInstance | null>
  nameSelect: (label: string | undefined) => void
  rememberChosenRow: (row: ViewInstance | null) => void
  // Answers where the chosen row then stands, or null without one.
  scrollToChosenRow: () => ChosenRow | null
  rememberLabel: (choice: string, label: string) => void
  selectedChoice: string | null
  selectedLabel: string | null
  triggerRef: RefObject<ViewInstance | null>
}

interface SelectScrolling {
  claimEdge: (edge: ScrollEdge) => () => void
}

interface SelectProps {
  value?: string
  defaultValue?: string
  onValueChange?: (selected: string) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  children: ReactNode
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface SelectGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SelectValueProps {
  placeholder?: string
  style?: StyleProp<TextStyle>
}

interface SelectTriggerProps {
  children: ReactNode
  // What a screen reader says before the choice. Nothing is shown.
  label?: string
  size?: SelectTriggerSize
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface SelectContentProps {
  children: ReactNode
  position?: SelectPosition
  align?: PanelAlign
  style?: StyleProp<ViewStyle>
}

interface ScrollEdgeButtonProps {
  edge: ScrollEdge
  onPress: () => void
}

interface SelectLabelProps {
  children: ReactNode
  style?: StyleProp<TextStyle>
}

interface SelectItemProps {
  value: string
  children: ReactNode
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

interface LabelSearchProps {
  value?: string
  children?: ReactNode
}

interface SelectSeparatorProps {
  style?: StyleProp<ViewStyle>
}

interface SelectScrollUpButtonProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

interface SelectScrollDownButtonProps {
  children?: ReactNode
  style?: StyleProp<ViewStyle>
}

export function Select({
  value: passedChoice,
  defaultValue,
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  children,
  style,
  entrance,
}: SelectProps) {
  const [selectedChoice, changeSelectedChoice] = useOwnValue(
    passedChoice,
    defaultValue ?? null,
    onValueChange,
  )
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )
  const [choiceLabels, setChoiceLabels] = useState<
    Readonly<Record<string, string>>
  >({})
  const [label, setLabel] = useState<string>()
  const triggerRef = useRef<ViewInstance | null>(null)
  const listNode = useRef<ScrollViewInstance | null>(null)
  const chosenRowNode = useRef<ViewInstance | null>(null)
  let selectedLabel: string | null = null

  if (selectedChoice != null) {
    // The words of an item can change while it stays chosen, so the ones it has
    // now win over the ones it had when it was pressed.
    selectedLabel = findItemLabel(children, selectedChoice)

    if (selectedLabel == null) {
      selectedLabel = choiceLabels[selectedChoice] ?? null
    }
  }

  function rememberLabel(choice: string, choiceLabel: string) {
    setChoiceLabels(function keepKnownLabel(knownLabels) {
      if (knownLabels[choice] == choiceLabel) {
        return knownLabels
      }

      return { ...knownLabels, [choice]: choiceLabel }
    })
  }

  function chooseOption(choice: string, choiceLabel: string | null) {
    if (disabled) {
      return
    }

    if (choiceLabel != null) {
      rememberLabel(choice, choiceLabel)
    }

    changeSelectedChoice(choice)
    changeOpen(false)
  }

  function rememberChosenRow(row: ViewInstance | null) {
    chosenRowNode.current = row
  }

  function scrollToChosenRow() {
    const list = listNode.current?.getBoundingClientRect()
    const row = chosenRowNode.current?.getBoundingClientRect()
    const content = measureContent(listNode.current)

    // A phone draws the list a moment later than it opens.
    if (list == null || row == null || content == null || list.height == 0) {
      return null
    }

    const rowTop = row.top - content.top
    const scrollTop = readScrollToRow({
      rowTop,
      rowHeight: row.height,
      listHeight: list.height,
      contentHeight: content.height,
    })

    listNode.current?.scrollTo({ y: scrollTop, animated: false })

    return { topInList: rowTop - scrollTop, height: row.height }
  }

  const shared: SelectShared = {
    changeOpen,
    chooseOption,
    isOpen,
    isSelectDisabled: disabled,
    label,
    listNode,
    nameSelect: setLabel,
    rememberChosenRow,
    rememberLabel,
    scrollToChosenRow,
    selectedChoice,
    selectedLabel,
    triggerRef,
  }

  return (
    <Entrance preset={entrance} style={style}>
      <SharedSelect value={shared}>{children}</SharedSelect>
    </Entrance>
  )
}

export function SelectGroup({ children, style }: SelectGroupProps) {
  return (
    <View role="group" style={style}>
      {children}
    </View>
  )
}

export function SelectValue({ placeholder, style }: SelectValueProps) {
  const looks = useLooks(describeLooks)
  const { selectedLabel } = useSelect()

  if (selectedLabel == null) {
    return (
      <Text
        numberOfLines={1}
        style={[looks.selectedWords, looks.placeholderWords, style]}
      >
        {placeholder}
      </Text>
    )
  }

  return (
    <Text numberOfLines={1} style={[looks.selectedWords, style]}>
      {selectedLabel}
    </Text>
  )
}

export function SelectTrigger({
  children,
  label,
  size = 'md',
  disabled = false,
  style,
}: SelectTriggerProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()
  const { isOpen, isSelectDisabled, changeOpen, triggerRef, ...select } =
    useSelect()
  const isBlocked = isSelectDisabled || disabled
  const nameSelect = useEffectEvent(select.nameSelect)

  useEffect(
    function nameTheList() {
      nameSelect(label)
    },
    [label],
  )

  function openWithKeys(event: KeyDownEvent) {
    const { key } = event.nativeEvent

    if (opensPanel(key) || key == ' ') {
      event.preventDefault()
      changeOpen(true)
    }
  }

  return (
    <View collapsable={false} ref={triggerRef} style={looks.anchor}>
      <Pressable
        accessibilityLabel={nameWithChoice(label, select.selectedLabel)}
        accessibilityRole={pickTriggerRole(label)}
        aria-disabled={isBlocked}
        aria-expanded={isOpen}
        aria-haspopup={pickListPopup()}
        disabled={isBlocked}
        onKeyDown={openWithKeys}
        onPress={function toggleList() {
          changeOpen(isOpen == false)
        }}
        style={[
          looks.trigger,
          size == 'sm' && looks.triggerSmall,
          isBlocked && looks.disabled,
          style,
        ]}
      >
        {children}
        <ChevronDownMark color={design.mutedForeground} />
      </Pressable>
    </View>
  )
}

// Browsers read the words in a button aloud, but not those in a combobox.
function pickTriggerRole(label: string | undefined): AccessibilityRole {
  if (Platform.OS == 'web' && label != null) {
    return 'combobox'
  }

  return 'button'
}

function pickListPopup() {
  if (Platform.OS == 'web') {
    return 'listbox'
  }

  return undefined
}

export function SelectContent({
  children,
  position = 'popper',
  align = 'start',
  style,
}: SelectContentProps) {
  const looks = useLooks(describeLooks)
  const { rows } = useLooks(describePanelLooks)
  const isMotionReduced = useReducedMotion()
  const { isOpen, changeOpen, label, listNode, scrollToChosenRow, triggerRef } =
    useSelect()
  const listTop = useRef(0)
  const [contentHeight, setContentHeight] = useState(0)
  const [viewportHeight, setViewportHeight] = useState(0)
  const [claimedEdges, setClaimedEdges] = useState<readonly ScrollEdge[]>([])
  const listOverflows = contentHeight > viewportHeight

  function scrollListBy(distance: number) {
    listTop.current = Math.max(listTop.current + distance, 0)
    listNode.current?.scrollTo({
      y: listTop.current,
      animated: isMotionReduced == false,
    })
  }

  function claimEdge(edge: ScrollEdge) {
    setClaimedEdges(function addEdge(edges) {
      return [...edges, edge]
    })

    return function releaseEdge() {
      setClaimedEdges(function dropEdge(edges) {
        return edges.filter(function isOther(claimedEdge) {
          return claimedEdge != edge
        })
      })
    }
  }

  // The chosen row lies over the trigger, middle on middle.
  function readCoveredTop(panelTop: number) {
    const list = listNode.current?.getBoundingClientRect()
    const trigger = triggerRef.current?.getBoundingClientRect()
    const chosenRow = scrollToChosenRow()

    if (list == null || trigger == null || chosenRow == null) {
      return null
    }

    const { topInList, height } = chosenRow

    return list.top - panelTop + topInList - (trigger.height - height) / 2
  }

  let coverTrigger: typeof readCoveredTop | undefined

  if (position == 'item-aligned') {
    coverTrigger = readCoveredTop
  }

  return (
    <FloatingPanel
      align={align}
      anchorRef={triggerRef}
      canShrink
      isAsWideAsAnchor
      isOpen={isOpen}
      keys="list"
      label={label}
      onClose={function closeList() {
        changeOpen(false)
      }}
      readCoveredTop={coverTrigger}
      role="listbox"
      style={[rows, style]}
    >
      {listOverflows && claimedEdges.includes('up') && (
        <ScrollEdgeButton
          edge="up"
          onPress={function scrollUp() {
            scrollListBy(-LIST_SCROLL_STEP)
          }}
        />
      )}

      <ScrollView
        onContentSizeChange={function rememberContent(_width, height) {
          setContentHeight(height)
          scrollToChosenRow()
        }}
        onLayout={function rememberViewport({ nativeEvent }) {
          setViewportHeight(nativeEvent.layout.height)
          scrollToChosenRow()
        }}
        onScroll={function rememberTop({
          nativeEvent,
        }: NativeSyntheticEvent<NativeScrollEvent>) {
          listTop.current = nativeEvent.contentOffset.y
        }}
        ref={listNode}
        scrollEventThrottle={16}
        style={looks.scroller}
      >
        <SharedScrolling value={{ claimEdge }}>{children}</SharedScrolling>
      </ScrollView>

      {listOverflows && claimedEdges.includes('down') && (
        <ScrollEdgeButton
          edge="down"
          onPress={function scrollDown() {
            scrollListBy(LIST_SCROLL_STEP)
          }}
        />
      )}
    </FloatingPanel>
  )
}

// The keys scroll the list on their own, so these are only for the mouse.
function ScrollEdgeButton({ edge, onPress }: ScrollEdgeButtonProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  return (
    <Pressable
      accessible={false}
      aria-hidden
      focusable={false}
      onPress={onPress}
      style={looks.scrollButton}
    >
      {edge == 'up' && <ChevronUpMark color={design.mutedForeground} />}
      {edge == 'down' && <ChevronDownMark color={design.mutedForeground} />}
    </Pressable>
  )
}

export function SelectLabel({ children, style }: SelectLabelProps) {
  const { label } = useLooks(describePanelLooks)
  const looks = useLooks(describeLooks)

  return <Text style={[label, looks.groupLabel, style]}>{children}</Text>
}

export function SelectItem({
  value: choice,
  children,
  disabled = false,
  style,
}: SelectItemProps) {
  const { markSlot, wordsChosen } = useLooks(describePanelLooks)
  const select = useSelect()
  const rowRef = useRef<ViewInstance | null>(null)
  const isChosen = select.selectedChoice == choice
  const { rememberLabel, rememberChosenRow, scrollToChosenRow } = select

  useEffect(function recordChoiceLabel() {
    if (typeof children == 'string') {
      rememberLabel(choice, children)
    }
  })

  const showThisRow = useEffectEvent(function showThisRow() {
    rememberChosenRow(rowRef.current)
    scrollToChosenRow()
  })

  const forgetRow = useEffectEvent(function forgetRow() {
    rememberChosenRow(null)
  })

  // Before the panel is placed, so the chosen row is in sight from the start.
  useLayoutEffect(
    function startAtChosenRow() {
      if (isChosen == false) {
        return
      }

      showThisRow()

      return function forgetChosenRow() {
        forgetRow()
      }
    },
    [isChosen],
  )

  function chooseThis() {
    let label: string | null = null

    if (typeof children == 'string') {
      label = children
    }

    select.chooseOption(choice, label)
  }

  return (
    <PanelRow
      disabled={select.isSelectDisabled || disabled}
      isChosen={isChosen}
      onPress={chooseThis}
      role="option"
      rowRef={rowRef}
      style={style}
    >
      <View style={markSlot}>{isChosen && <CheckMark />}</View>
      <PanelWords style={isChosen && wordsChosen}>{children}</PanelWords>
    </PanelRow>
  )
}

function measureContent(list: ScrollViewInstance | null) {
  const content: unknown = list?.getInnerViewRef()

  if (isMeasured(content)) {
    return content.getBoundingClientRect()
  }

  return null
}

function isMeasured(content: unknown): content is ViewInstance {
  return (
    typeof content == 'object' &&
    content != null &&
    'getBoundingClientRect' in content
  )
}

export function SelectSeparator({ style }: SelectSeparatorProps) {
  const { separator } = useLooks(describePanelLooks)

  return <View style={[separator, style]} />
}

export function SelectScrollUpButton({
  children: _children,
  style: _style,
}: SelectScrollUpButtonProps) {
  useClaimedEdge('up')

  return null
}

export function SelectScrollDownButton({
  children: _children,
  style: _style,
}: SelectScrollDownButtonProps) {
  useClaimedEdge('down')

  return null
}

function useClaimedEdge(edge: ScrollEdge) {
  const scrolling = useContext(SharedScrolling)
  const claim = useEffectEvent(function claim() {
    return scrolling?.claimEdge(edge)
  })

  useLayoutEffect(function claimEdge() {
    return claim()
  }, [])
}

const LIST_SCROLL_STEP = 40

// A ScrollView only scrolls when its height is bounded.
const SHOWN_ROWS = 7.5

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    anchor: {
      alignSelf: 'flex-start',
    },
    trigger: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: design.actionGap,
      height: design.controlHeight,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      paddingHorizontal: design.fieldPaddingHorizontal,
      backgroundColor: design.background,
    },
    triggerSmall: {
      height: design.controlHeightSmall,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    selectedWords: {
      color: design.foreground,
      flexShrink: 1,
      fontSize: design.labelSize,
    },
    placeholderWords: {
      color: design.mutedForeground,
    },
    scroller: {
      flexGrow: 0,
      flexShrink: 1,
      maxHeight: design.controlHeight * SHOWN_ROWS,
    },
    groupLabel: {
      // Starts where the rows' words start: past their padding, mark and gap.
      paddingStart: design.actionGap + design.switchThumb + design.actionGap,
    },
    scrollButton: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: design.captionGap,
    },
  })

  return looks
}

// The rows are not mounted until the list opens, so a value that was set
// from the start finds its words in the elements themselves.
export function findItemLabel(
  children: ReactNode,
  choice: string | null,
): string | null {
  for (const child of Children.toArray(children)) {
    if (isValidElement<LabelSearchProps>(child) == false) {
      continue
    }

    if (child.type == SelectItem && child.props.value == choice) {
      return readChoiceLabel(child.props.children)
    }

    const nestedLabel = findItemLabel(child.props.children, choice)

    if (nestedLabel != null) {
      return nestedLabel
    }
  }

  return null
}

function readChoiceLabel(children: ReactNode): string | null {
  if (typeof children == 'string') {
    return children
  }

  return null
}

function useSelect(): SelectShared {
  const select = useContext(SharedSelect)

  if (select == null) {
    throw new Error('Select parts must sit inside Select')
  }

  return select
}

// A missing parent is a bug, so the parts throw instead of guessing a flag.
const SharedSelect = createContext<SelectShared | null>(null)
const SharedScrolling = createContext<SelectScrolling | null>(null)

prepareLooks(describeLooks)
