// How a section header works. How it looks is in section-header.tsx.
import { type ReactNode, useId, useLayoutEffect, useRef, useState } from 'react'
import {
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type PressableInstance,
  type StyleProp,
  type TextInputInstance,
  type TextInputKeyPressEvent,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { readButtonHeight } from '../../buttons/button/button'
import { useDesign } from '../../design/design-provider'
import type { SomeWords } from '../../design/language'
import { FirstFrameRules } from '../../device/first-frame-rules'
import { isCancelKey } from '../../fields/search-bar/search-bar'
import { useControlledOpen } from '../../hooks/use-controlled-open'
import { useFieldFocus } from '../../hooks/use-field-focus'
import { useOwnValue } from '../../hooks/use-own-value'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useShare } from '../../hooks/use-spring'
import { useWords } from '../../hooks/use-words'
import type { IconName } from '../../icons/icon/icon'
import type { EntrancePreset } from '../../motion/entrance/entrance'
import { TextInput } from '../../words-and-labels/text/text'
import {
  fadeEarly,
  fadeLate,
  findLensLeft,
  mix,
  placeOpenSearch,
  type SearchPlace,
} from './places'
import { englishWords, type SectionHeaderWords } from './words'

export interface SectionHeaderAction {
  label: string
  icon?: IconName
  onPress?: () => void
}

export interface SectionHeaderProps {
  title: string
  description?: string
  count?: number
  action?: SectionHeaderAction
  searchText?: string
  onSearchTextChange?: (searchText: string) => void
  words?: SomeWords<SectionHeaderWords>
  foundCount?: number
  searchOpen?: boolean
  defaultSearchOpen?: boolean
  onSearchOpenChange?: (open: boolean) => void
  folded?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

// The sizes that the movement of the title needs to know.
export interface SectionHeaderSizes {
  titleSize: number
  foldedTitleSize: number
  // The size of the title once it stands above the search.
  labelSize: number
  labelGap: number
  foldedRoom: number
}

interface OpenSearch {
  hint: string
  place: SearchPlace
  rowWidth: number
  opacity: number
  startsFocused: boolean
  text: string
  onChangeText: (text: string) => void
  onClose: () => void
  onLeaveEmpty: () => void
}

interface SearchFieldBoxProps {
  search: OpenSearch
  style: StyleProp<ViewStyle>
  focusedStyle: StyleProp<ViewStyle>
  inputStyle: StyleProp<TextStyle>
  rightToLeftStyle: StyleProp<TextStyle>
  closeStyle: StyleProp<ViewStyle>
  placeholderColor: string
  touchMargin: number
  // The sign in front of the words, and the one that closes the search.
  sign: ReactNode
  closeSign: ReactNode
}

interface ActionFitProps {
  hasSign: boolean
  rowId: string
  // 0 until it is measured.
  rowWidth: number
  leastRoomForWords: number
  children: (isSignOnly: boolean) => ReactNode
}

interface FieldSides {
  left: number
  right: number
  rowWidth: number
  isRightToLeft: boolean
}

export function useSectionHeader(
  {
    count,
    action,
    searchText,
    onSearchTextChange,
    words: passedWords,
    foundCount,
    searchOpen,
    defaultSearchOpen = false,
    onSearchOpenChange,
    folded,
  }: SectionHeaderProps,
  sizes: SectionHeaderSizes,
) {
  const words = useWords('sectionHeader', englishWords, passedWords)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const { isOpen: isHeldOpen, changeOpen } = useControlledOpen(
    searchOpen,
    defaultSearchOpen,
    onSearchOpenChange,
  )

  const [text, changeText] = useOwnValue(searchText, '', onSearchTextChange)
  const hasSearch = onSearchTextChange != null
  // A search that hides part of the list never hides itself, also when the app
  // brings it back from the last visit.
  const isOpen = isHeldOpen || (hasSearch && text != '')
  const rowId = `section-header-${useId().replaceAll(':', '')}`
  const [row, setRow] = useState({ width: 0, height: 0 })
  // Only sizes are measured: a browser doesn't tell when something just moves.
  const [wordsHeight, setWordsHeight] = useState(0)
  const [titleHeight, setTitleHeight] = useState(0)
  const [actionWidth, setActionWidth] = useState(0)
  const lensRef = useRef<PressableInstance | null>(null)
  const [startsFocused, setStartsFocused] = useState(false)
  const givesFocusBack = useRef(false)

  const openFront = useShare(isOpen, 'front')
  const openBack = useShare(isOpen, 'back')
  // The search needs the whole header again, and the list is still behind it.
  const foldShare = useShare(folded == true && isOpen == false, 'back')
  const plateShare = useShare(folded == true, 'back')

  const fieldHeight = readButtonHeight(design)
  const foldedHeight = fieldHeight + sizes.foldedRoom
  const isMeasured = row.width > 0
  let actionRoom = 0

  if (action != null) {
    actionRoom = actionWidth + design.actionGap
  }

  const lensLeft = findLensLeft({
    rowWidth: row.width,
    lensWidth: fieldHeight,
    actionRoom,
    isRightToLeft,
  })
  const place = placeOpenSearch({
    rowWidth: row.width,
    rowHeight: row.height,
    fieldHeight,
    lensLeft,
    isRightToLeft,
  })
  const isMoving = openBack > 0.001 && isMeasured
  let coverShare = 0

  if (place.coversTitle) {
    coverShare = openBack
  }

  // The edge that runs ahead is the one that goes towards the title.
  let leftShare = openFront
  let rightShare = openBack

  if (isRightToLeft) {
    leftShare = openBack
    rightShare = openFront
  }

  useLayoutEffect(
    function giveFocusBack() {
      if (isOpen == false && givesFocusBack.current) {
        givesFocusBack.current = false
        lensRef.current?.focus()
      }
    },
    [isOpen],
  )

  // Emptied by hand, the field stays for the next word.
  function typeText(nextText: string) {
    if (isHeldOpen == false) {
      changeOpen(true)
    }

    changeText(nextText)
  }

  function openSearch() {
    setStartsFocused(true)
    givesFocusBack.current = true
    changeOpen(true)
  }

  function closeSearch() {
    if (text != '') {
      changeText('')
    }

    setStartsFocused(false)
    changeOpen(false)
  }

  function leaveEmptySearch() {
    givesFocusBack.current = false
    closeSearch()
  }

  function rememberRow(event: LayoutChangeEvent) {
    const { width, height } = event.nativeEvent.layout

    setRow({ width, height })
  }

  function rememberWords(event: LayoutChangeEvent) {
    setWordsHeight(event.nativeEvent.layout.height)
  }

  function rememberTitle(event: LayoutChangeEvent) {
    setTitleHeight(event.nativeEvent.layout.height)
  }

  function rememberAction(event: LayoutChangeEvent) {
    setActionWidth(event.nativeEvent.layout.width)
  }

  function readCountWords() {
    if (count == null) {
      return null
    }

    if (isOpen && text != '' && foundCount != null) {
      return words.found(foundCount, count)
    }

    return `${count}`
  }

  function describeTitleStep() {
    const titleCenter = (row.height - wordsHeight + titleHeight) / 2
    const centerAboveField = (row.height - fieldHeight - sizes.labelGap) / 2
    const foldedSize = sizes.foldedTitleSize / sizes.titleSize

    const foldedScale = mix(1, foldedSize, foldShare)
    let foldedMove = (foldedHeight / 2 - titleCenter) * foldShare

    // Beside the field it stands alone, so it takes the middle.
    if (place.coversTitle == false) {
      foldedMove += (row.height / 2 - titleCenter) * openBack
    }

    const labelScale = sizes.labelSize / sizes.titleSize

    return {
      transformOrigin: pickOrigin(isRightToLeft),
      transform: [
        {
          translateY: mix(
            foldedMove,
            centerAboveField - titleCenter,
            coverShare,
          ),
        },
        { scale: mix(foldedScale, labelScale, coverShare) },
      ],
    }
  }

  const countWords = readCountWords()
  let spokenFound = ''

  if (isOpen && text != '' && countWords != null) {
    spokenFound = countWords
  }

  const movingFieldStyle = {
    top: mix((row.height - fieldHeight) / 2, place.top, openFront),
    height: fieldHeight,
    ...describeSides({
      left: mix(lensLeft, place.left, leftShare),
      right: mix(lensLeft + fieldHeight, place.right, rightShare),
      rowWidth: row.width,
      isRightToLeft,
    }),
  }

  const openSearchField: OpenSearch = {
    hint: words.search,
    place,
    rowWidth: row.width,
    opacity: fadeLate(openBack),
    startsFocused,
    text,
    onChangeText: typeText,
    onClose: closeSearch,
    onLeaveEmpty: leaveEmptySearch,
  }

  return {
    lensRef,
    rowId,
    rowWidth: row.width,
    fieldHeight,
    hasSearch,
    isOpen,
    isMoving,
    isMeasured,
    searchWords: words.search,
    countWords,
    spokenFound,
    openSearch,
    openSearchField,
    rememberRow,
    rememberWords,
    rememberTitle,
    rememberAction,
    hasPlate: folded == true || plateShare > 0,
    plateStyle: {
      transform: [{ translateY: (foldedHeight - row.height) * foldShare }],
    },
    plateEdgeStyle: { opacity: plateShare },
    titleStyle: describeTitleStep(),
    toolsStyle: {
      transform: [
        { translateY: (foldedHeight - row.height) * 0.5 * foldShare },
      ],
    },
    // What goes quiet while the header folds or the search opens.
    quietStyle: { opacity: fadeEarly(Math.max(openBack, foldShare)) },
    isActionCovered: isOpen && place.coversTitle,
    actionStyle: { opacity: fadeEarly(coverShare) },
    movingFieldStyle,
  }
}

// Words where there is room for them, and only the sign where there is not.
export function ActionFit({
  hasSign,
  rowId,
  rowWidth,
  leastRoomForWords,
  children,
}: ActionFitProps) {
  if (hasSign == false) {
    return children(false)
  }

  const isMeasured = rowWidth > 0
  const hasRoomForWords = rowWidth >= leastRoomForWords

  // A built page has both, and its rules show the one that fits. That one stays
  // once the row is measured, so an early press isn't lost.
  const isBuiltPage = isMeasured == false && Platform.OS == 'web'

  return (
    <>
      {isBuiltPage && (
        <FirstFrameRules rules={writeActionRules(rowId, leastRoomForWords)} />
      )}

      {(isMeasured == false || hasRoomForWords) && (
        <View id={`${rowId}-words`}>{children(false)}</View>
      )}

      {(isBuiltPage || (isMeasured && hasRoomForWords == false)) && (
        <View id={`${rowId}-sign`}>{children(true)}</View>
      )}
    </>
  )
}

export function SearchFieldBox({
  search,
  style,
  focusedStyle,
  inputStyle,
  rightToLeftStyle,
  closeStyle,
  placeholderColor,
  touchMargin,
  sign,
  closeSign,
}: SearchFieldBoxProps) {
  const words = useWords('sectionHeader', englishWords)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const inputRef = useRef<TextInputInstance | null>(null)
  const { isFocused, enterField, leaveField } = useFieldFocus()
  const [focusesAtOnce] = useState(search.startsFocused)
  const fieldHeight = readButtonHeight(design)
  const { place, rowWidth } = search

  useLayoutEffect(
    function typeAtOnce() {
      if (focusesAtOnce) {
        inputRef.current?.focus()
      }
    },
    [focusesAtOnce],
  )

  function closeOnEscape(event: TextInputKeyPressEvent) {
    if (isCancelKey(event.nativeEvent)) {
      search.onClose()
    }
  }

  function leaveSearch() {
    leaveField()

    if (search.text == '') {
      search.onLeaveEmpty()
    }
  }

  return (
    <View
      style={[
        style,
        {
          top: place.top,
          height: fieldHeight,
          opacity: search.opacity,
          ...describeSides({ ...place, rowWidth, isRightToLeft }),
        },
        isFocused && focusedStyle,
      ]}
    >
      {sign}

      <TextInput
        accessibilityLabel={search.hint}
        autoCapitalize="none"
        autoCorrect={false}
        onBlur={leaveSearch}
        onChangeText={search.onChangeText}
        onFocus={enterField}
        onKeyPress={closeOnEscape}
        placeholder={search.hint}
        placeholderTextColor={placeholderColor}
        ref={inputRef}
        returnKeyType="search"
        role="searchbox"
        style={[inputStyle, isRightToLeft && rightToLeftStyle]}
        value={search.text}
      />

      <Pressable
        accessibilityLabel={words.closeSearch}
        accessibilityRole="button"
        hitSlop={touchMargin}
        onPress={search.onClose}
        style={[closeStyle, { width: fieldHeight, height: fieldHeight }]}
      >
        {closeSign}
      </Pressable>
    </View>
  )
}

function writeActionRules(rowId: string, leastRoomForWords: number) {
  return [
    `#${rowId}{container-type:inline-size}`,
    `@container (width < ${leastRoomForWords}px){#${rowId}-words{display:none !important}}`,
    `@container (width >= ${leastRoomForWords}px){#${rowId}-sign{display:none !important}}`,
  ]
}

// Places are measured from the left, and a style starts where reading starts.
function describeSides({ left, right, rowWidth, isRightToLeft }: FieldSides) {
  if (isRightToLeft) {
    return { start: rowWidth - right, end: left }
  }

  return { start: left, end: rowWidth - right }
}

function pickOrigin(isRightToLeft: boolean) {
  if (isRightToLeft) {
    return 'right center'
  }

  return 'left center'
}
