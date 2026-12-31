// What the parts of a Select know of each other: the choice, its words, and where
// its row stands in the list.
import {
  createContext,
  type RefObject,
  useContext,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import type { ScrollViewInstance, ViewInstance } from 'react-native'
import { useControlledOpen } from '../../hooks/use-controlled-open'
import { useOwnValue } from '../../hooks/use-own-value'
import { readScrollToRow } from '../../overlays/floating-panel/rules'

// The chosen row, and how far down the visible list it stands.
interface ChosenRow {
  topInList: number
  height: number
}

export interface SelectState {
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

interface SelectOptions {
  value: string | undefined
  defaultValue: string | undefined
  onValueChange: ((selected: string) => void) | undefined
  open: boolean | undefined
  defaultOpen: boolean
  onOpenChange: ((open: boolean) => void) | undefined
  disabled: boolean
  // The words of this choice in the rows as they are now.
  findLabel: (choice: string) => string | null
}

export function useSelectState(options: SelectOptions): SelectState {
  const [selectedChoice, changeSelectedChoice] = useOwnValue(
    options.value,
    options.defaultValue ?? null,
    options.onValueChange,
  )
  const { isOpen, changeOpen } = useControlledOpen(
    options.open,
    options.defaultOpen,
    options.onOpenChange,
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
    selectedLabel = options.findLabel(selectedChoice)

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
    if (options.disabled) {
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

  return {
    changeOpen,
    chooseOption,
    isOpen,
    isSelectDisabled: options.disabled,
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

export const SharedSelect = createContext<SelectState | null>(null)

// A missing parent is a bug, so the parts throw instead of guessing a flag.
export function useSelect(): SelectState {
  const select = useContext(SharedSelect)

  if (select == null) {
    throw new Error('Select parts must sit inside Select')
  }

  return select
}

// What a screen reader calls the list is said on the trigger.
export function useSelectName(label: string | undefined) {
  const select = useSelect()
  const nameSelect = useEffectEvent(select.nameSelect)

  useEffect(
    function nameTheList() {
      nameSelect(label)
    },
    [label],
  )
}

// One row of the list. The chosen one is in sight as soon as the list opens.
export function useSelectRow(choice: string, label: string | null) {
  const select = useSelect()
  const rowRef = useRef<ViewInstance | null>(null)
  const isChosen = select.selectedChoice == choice
  const { rememberLabel, rememberChosenRow, scrollToChosenRow } = select

  useEffect(function recordChoiceLabel() {
    if (label != null) {
      rememberLabel(choice, label)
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

  function chooseRow() {
    select.chooseOption(choice, label)
  }

  return {
    chooseRow,
    isChosen,
    isSelectDisabled: select.isSelectDisabled,
    rowRef,
  }
}
