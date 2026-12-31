// How an emoji picker works. How it looks is in emoji-picker.tsx.
import {
  createContext,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  Easing,
  type KeyDownEvent,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  type StyleProp,
  type TextInputInstance,
  type TextInputKeyPressEvent,
  type TextStyle,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { useDesign } from '../design/design-provider'
import { useDirection } from '../design/direction'
import type { SomeWords } from '../design/language'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { Text, TextInput } from '../words-and-labels/text'
import { EMOJI_LISTS, type EmojiGroup } from './emoji-picker-data'
import {
  applySkinTone,
  EMOJI_HEIGHT,
  type EmojiEntry,
  type EmojiSkinTone,
  EVERY_EMOJI,
  findCurrentSection,
  findNearRows,
  type GridRow,
  layoutRows,
  movePlace,
  readEntries,
  rememberEmoji,
  removeSkinTone,
  SKIN_TONES,
  searchEmoji,
  takesSkinTone,
} from './emoji-picker-grid'
import {
  type EmojiPickerWords,
  englishEmojiPickerWords,
} from './emoji-picker-words'

export type { EmojiGroup, EmojiSkinTone }

type SectionId = EmojiGroup | 'recent'

export interface EmojiPickerProps {
  onValueChange?: (emoji: string) => void
  recent?: string[]
  skinTone?: EmojiSkinTone
  onSkinToneChange?: (skinTone: EmojiSkinTone) => void
  words?: SomeWords<EmojiPickerWords>
  style?: StyleProp<ViewStyle>
}

interface EmojiPickerBoxProps extends EmojiPickerProps {
  gridHeight: number
  children: ReactNode
}

interface GridLooks {
  rowStyle: StyleProp<ViewStyle>
  titleStyle: StyleProp<TextStyle>
  cellStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  emojiStyle: StyleProp<TextStyle>
}

interface EmojiGridProps extends GridLooks {
  style: StyleProp<ViewStyle>
  emptyStyle: StyleProp<ViewStyle>
}

interface EmojiSearchProps {
  style: StyleProp<TextStyle>
  focusedStyle: StyleProp<TextStyle>
}

interface EmojiToneButtonProps {
  style: StyleProp<ViewStyle>
  emojiStyle: StyleProp<TextStyle>
}

interface EmojiGroupTabsProps {
  style: StyleProp<ViewStyle>
  tabStyle: StyleProp<ViewStyle>
  markStyle: StyleProp<ViewStyle>
  markFillStyle: StyleProp<ViewStyle>
  pictureStyle: StyleProp<TextStyle>
  restingStyle: StyleProp<TextStyle>
}

interface EmojiToneChoicesProps {
  style: StyleProp<ViewStyle>
  toneStyle: StyleProp<ViewStyle>
  chosenStyle: StyleProp<ViewStyle>
  emojiStyle: StyleProp<TextStyle>
}

interface SectionMark {
  id: string
  title: string
  picture: string
}

interface EmojiPickerShare {
  words: EmojiPickerWords
  toneNames: Record<EmojiSkinTone, string>
  tone: EmojiSkinTone
  query: string
  isSearching: boolean
  isEmpty: boolean
  toneTarget: string
  marks: SectionMark[]
  currentId: string | undefined
  nearRows: GridRow[]
  contentHeight: number
  changeQuery: (nextQuery: string) => void
  enterTheGrid: (event: TextInputKeyPressEvent) => void
  toggleTones: () => void
  followScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void
  measure: (event: LayoutChangeEvent) => void
  renderRow: (row: GridRow, looks: GridLooks) => ReactNode
  showSection: (id: string) => void
  chooseTone: (tone: EmojiSkinTone) => void
}

const GROUPS: EmojiGroup[] = [
  'smileys',
  'people',
  'animals',
  'food',
  'activities',
  'travel',
  'objects',
  'symbols',
]

const GROUP_PICTURES: Record<SectionId, string> = {
  recent: '🕘',
  smileys: '😀',
  people: '👋',
  animals: '🐶',
  food: '🍎',
  activities: '⚽',
  travel: '🚗',
  objects: '💡',
  symbols: '❤️',
}

const FOCUS_ROOM = 4
const ARROW_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']

// The elements the picker moves the focus and the scrolling with. They are kept
// apart from the rest, which is read while drawing.
interface EmojiPickerElements {
  searchField: RefObject<TextInputInstance | null>
  toneButton: RefObject<ViewInstance | null>
  scroller: RefObject<ScrollViewInstance | null>
}

const SharedEmojiPicker = createContext<EmojiPickerShare | null>(null)

const SharedEmojiElements = createContext<EmojiPickerElements>({
  searchField: { current: null },
  toneButton: { current: null },
  scroller: { current: null },
})

export function EmojiPickerBox({
  onValueChange,
  recent,
  skinTone,
  onSkinToneChange,
  words: passedWords,
  style,
  gridHeight,
  children,
}: EmojiPickerBoxProps) {
  const [ownRecent, setOwnRecent] = useState<string[]>([])
  const [shownOwnRecent, setShownOwnRecent] = useState<string[]>([])
  const [ownTone, setOwnTone] = useState<EmojiSkinTone>('none')
  const [query, setQuery] = useState('')
  const [width, setWidth] = useState(0)
  const [scrollTop, setScrollTop] = useState(0)
  const [activePlace, setActivePlace] = useState(0)
  const [toneTarget, setToneTarget] = useState('')

  const scroller = useRef<ScrollViewInstance>(null)
  const searchField = useRef<TextInputInstance>(null)
  const cells = useRef(new Map<number, ViewInstance>())
  const wantsFocus = useRef(false)

  const toneButton = useRef<ViewInstance>(null)
  const isRightToLeft = useDirection() == 'rtl'

  const tone = skinTone || ownTone
  const recentEmoji = recent || shownOwnRecent
  const words = useWords('emojiPicker', englishEmojiPickerWords, passedWords)
  const toneNames: Record<EmojiSkinTone, string> = {
    none: words.defaultTone,
    light: words.lightTone,
    mediumLight: words.mediumLightTone,
    medium: words.mediumTone,
    mediumDark: words.mediumDarkTone,
    dark: words.darkTone,
  }
  const columns = pickColumns(width)
  const isSearching = query.trim() != ''
  const sections = listSections()
  const rows = layoutRows(sections, columns)
  const nearRows = findNearRows(rows, { scrollTop, height: gridHeight })
  const currentId = findCurrentSection(rows, scrollTop)
  const lastRow = rows.at(-1)
  const emojiCount = sections.reduce(function addCount(count, section) {
    return count + section.entries.length
  }, 0)
  const reachablePlace = Math.min(activePlace, Math.max(emojiCount - 1, 0))

  // Where the first group starts, under the recently used ones.
  const groupsRow = rows.find(function isFirstGroup(row) {
    return row.key == GROUPS[0]
  })
  const groupsTop = groupsRow?.top ?? 0
  const groupsPlace = groupsRow?.firstPlace ?? 0
  const drawnGroups = useRef({ top: groupsTop, place: groupsPlace })
  const hasJustChosen = useRef(false)

  // A first or a new line of recent emoji pushes the groups down. After a
  // choice the grid scrolls along, so nothing moves under the finger.
  useLayoutEffect(
    function holdTheGridStill() {
      const addedHeight = groupsTop - drawnGroups.current.top
      const addedPlaces = groupsPlace - drawnGroups.current.place

      drawnGroups.current = { top: groupsTop, place: groupsPlace }

      if (hasJustChosen.current == false) {
        return
      }

      hasJustChosen.current = false
      setActivePlace(function moveAlong(place) {
        return place + addedPlaces
      })

      if (addedHeight != 0) {
        setScrollTop(scrollTop + addedHeight)
        scroller.current?.scrollTo({
          y: scrollTop + addedHeight,
          animated: false,
        })
      }
    },
    [groupsTop, groupsPlace, scrollTop],
  )

  useEffect(function focusTheActiveEmoji() {
    if (wantsFocus.current == false) {
      return
    }

    const cell = cells.current.get(reachablePlace)

    if (cell != null) {
      wantsFocus.current = false
      cell.focus()
    }
  })

  function listSections() {
    if (isSearching) {
      const found = searchEmoji(query)

      if (found.length == 0) {
        return []
      }

      return [{ id: 'found', title: words.searchEmoji, entries: found }]
    }

    const groups = GROUPS.map(function toSection(group) {
      return {
        id: group,
        title: words[group],
        entries: readEntries(EMOJI_LISTS[group]),
      }
    })

    if (recentEmoji.length == 0) {
      return groups
    }

    const entries = recentEmoji.map(toRecentEntry)

    return [{ id: 'recent', title: words.recent, entries }, ...groups]
  }

  function scrollGrid(top: number) {
    scroller.current?.scrollTo({ y: top, animated: false })
  }

  function followScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    setScrollTop(event.nativeEvent.contentOffset.y)
  }

  function showSection(id: string) {
    const titleRow = rows.find(function isItsTitle(row) {
      return row.key == id
    })

    if (titleRow == null) {
      return
    }

    hasJustChosen.current = false
    setShownOwnRecent(ownRecent)
    setActivePlace(titleRow.firstPlace)
    setScrollTop(titleRow.top)
    // A jump, as phone keyboards do: a long glide would show blank rows.
    scrollGrid(titleRow.top)
  }

  function changeQuery(nextQuery: string) {
    hasJustChosen.current = false
    setQuery(nextQuery)
    setActivePlace(0)
    setScrollTop(0)
    setToneTarget('')
    setShownOwnRecent(ownRecent)
    scrollGrid(0)
  }

  function send(emoji: string) {
    setOwnRecent(rememberEmoji(ownRecent, emoji))

    // One that is already listed keeps its place until the next search or
    // jump, so the recent ones don't change places under the finger either.
    if (shownOwnRecent.includes(emoji) == false) {
      setShownOwnRecent(rememberEmoji(shownOwnRecent, emoji))
    }

    hasJustChosen.current = true
    setToneTarget('')
    onValueChange?.(emoji)
  }

  function chooseTone(nextTone: EmojiSkinTone) {
    setOwnTone(nextTone)
    onSkinToneChange?.(nextTone)

    // Opened from the button beside the search, only the tone changes.
    if (toneTarget == 'all') {
      setToneTarget('')
      toneButton.current?.focus()
      return
    }

    send(applySkinTone(toneTarget, nextTone))
  }

  function toggleTones() {
    if (toneTarget == '') {
      setToneTarget('all')
      return
    }

    setToneTarget('')
  }

  function moveFocus(event: KeyDownEvent, place: number) {
    const key = event.nativeEvent.key

    if (ARROW_KEYS.includes(key)) {
      event.preventDefault()
      goToPlace(movePlace(rows, { place, key, isRightToLeft }))
      return
    }

    if (key == 'Escape') {
      setToneTarget('')
    }

    if (key == 'Escape' && isSearching) {
      changeQuery('')
      searchField.current?.focus()
    }

    if (key.length == 1 && key != ' ') {
      event.preventDefault()
      searchField.current?.focus()
      changeQuery(query + key)
    }
  }

  function enterTheGrid(event: TextInputKeyPressEvent) {
    if (event.nativeEvent.key == 'ArrowDown') {
      event.preventDefault()
      goToPlace(reachablePlace)
    }
  }

  function goToPlace(place: number) {
    const row = rows.find(function holdsPlace(candidate) {
      return (
        candidate.entries.length > 0 &&
        place < candidate.firstPlace + candidate.entries.length
      )
    })

    if (row == null) {
      return
    }

    const drawnCell = cells.current.get(place)

    // One that isn't drawn yet gets the focus once the grid has moved there.
    if (drawnCell == null) {
      wantsFocus.current = true
    }

    drawnCell?.focus()
    setActivePlace(place)

    // Room for the focus ring above and below the row.
    const highestTop = row.top - FOCUS_ROOM
    const lowestTop = row.top + row.height + FOCUS_ROOM - gridHeight

    if (highestTop < scrollTop) {
      const top = Math.max(highestTop, 0)

      setScrollTop(top)
      scrollGrid(top)
    }

    if (lowestTop > scrollTop) {
      setScrollTop(lowestTop)
      scrollGrid(lowestTop)
    }
  }

  function renderCell(entry: EmojiEntry, place: number, looks: GridLooks) {
    const shownEmoji = applySkinTone(entry.emoji, tone)
    let tabIndex: 0 | -1 = -1

    if (place == reachablePlace) {
      tabIndex = 0
    }

    function openTones() {
      if (takesSkinTone(entry.emoji)) {
        setToneTarget(entry.emoji)
      }
    }

    // Only a hand has something to hold for; others stay a plain press.
    const holdProps: { onLongPress?: () => void } = {}

    if (takesSkinTone(entry.emoji)) {
      holdProps.onLongPress = openTones
    }

    return (
      <Pressable
        accessibilityActions={readActions(entry.emoji)}
        accessibilityLabel={entry.name}
        accessibilityRole="button"
        key={entry.emoji}
        onAccessibilityAction={openTones}
        onKeyDown={function handleKeyDown(event) {
          moveFocus(event, place)
        }}
        {...holdProps}
        onPress={function chooseEmoji() {
          setActivePlace(place)
          send(shownEmoji)
        }}
        ref={function keepCell(cell) {
          if (cell != null) {
            cells.current.set(place, cell)
          }

          return function dropCell() {
            cells.current.delete(place)
          }
        }}
        style={function pickCellLooks({ pressed }) {
          return [
            { height: EMOJI_HEIGHT },
            looks.cellStyle,
            pressed && looks.pressedStyle,
          ]
        }}
        tabIndex={tabIndex}
      >
        <Text style={looks.emojiStyle}>{shownEmoji}</Text>
      </Pressable>
    )
  }

  function readActions(emoji: string) {
    if (takesSkinTone(emoji)) {
      return [{ name: 'longpress', label: words.skinTone }]
    }

    return []
  }

  function renderRow(row: GridRow, looks: GridLooks) {
    const place = { top: row.top, height: row.height }

    if (row.title != null) {
      return (
        <View key={row.key} style={[looks.rowStyle, place]}>
          <Text role="heading" style={looks.titleStyle}>
            {row.title}
          </Text>
        </View>
      )
    }

    const blanks = Array.from(Array(columns - row.entries.length).keys())

    return (
      <View key={row.key} style={[looks.rowStyle, place]}>
        {row.entries.map(function renderEntry(entry, column) {
          return renderCell(entry, row.firstPlace + column, looks)
        })}

        {blanks.map(function renderBlank(blank) {
          return (
            <View
              key={blank}
              style={[{ height: EMOJI_HEIGHT }, looks.cellStyle]}
            />
          )
        })}
      </View>
    )
  }

  function measure(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  let contentHeight = 0

  if (lastRow != null) {
    contentHeight = lastRow.top + lastRow.height
  }

  // Room under the last group, so that its title can reach the top.
  const lastTitle = rows.findLast(function isTitle(row) {
    return row.title != null
  })

  if (lastTitle != null && !isSearching) {
    contentHeight = Math.max(contentHeight, lastTitle.top + gridHeight)
  }

  const marks = sections.map(function toMark(section) {
    return {
      id: section.id,
      title: section.title,
      picture: applySkinTone(GROUP_PICTURES[readSectionId(section.id)], tone),
    }
  })

  const share: EmojiPickerShare = {
    words,
    toneNames,
    tone,
    query,
    isSearching,
    isEmpty: sections.length == 0,
    toneTarget,
    marks,
    currentId,
    nearRows,
    contentHeight,
    changeQuery,
    enterTheGrid,
    toggleTones,
    followScroll,
    measure,
    renderRow,
    showSection,
    chooseTone,
  }

  return (
    <View style={style}>
      <SharedEmojiElements value={{ searchField, toneButton, scroller }}>
        <SharedEmojiPicker value={share}>{children}</SharedEmojiPicker>
      </SharedEmojiElements>
    </View>
  )
}

export function EmojiSearch({ style, focusedStyle }: EmojiSearchProps) {
  const design = useDesign()
  const share = useEmojiPicker()
  const { searchField } = useContext(SharedEmojiElements)

  return (
    <TextInput
      accessibilityLabel={share.words.searchEmoji}
      onChangeText={share.changeQuery}
      onKeyPress={share.enterTheGrid}
      placeholder={share.words.searchEmoji}
      placeholderTextColor={design.mutedForeground}
      ref={searchField}
      focusedLook={focusedStyle}
      style={style}
      value={share.query}
    />
  )
}

export function EmojiToneButton({ style, emojiStyle }: EmojiToneButtonProps) {
  const share = useEmojiPicker()
  const { toneButton } = useContext(SharedEmojiElements)

  return (
    <Pressable
      accessibilityLabel={`${share.words.skinTone}: ${share.toneNames[share.tone]}`}
      accessibilityRole="button"
      aria-expanded={share.toneTarget == 'all'}
      onPress={share.toggleTones}
      ref={toneButton}
      style={style}
    >
      <Text style={emojiStyle}>{applySkinTone('✋', share.tone)}</Text>
    </Pressable>
  )
}

export function EmojiGrid({ style, emptyStyle, ...looks }: EmojiGridProps) {
  const share = useEmojiPicker()
  const { scroller } = useContext(SharedEmojiElements)

  return (
    <View onLayout={share.measure} style={style}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        onScroll={share.followScroll}
        ref={scroller}
        scrollEventThrottle={16}
      >
        <View style={{ height: share.contentHeight }}>
          {share.nearRows.map(function showRow(row) {
            return share.renderRow(row, looks)
          })}
        </View>
      </ScrollView>

      {share.isEmpty && (
        <View style={emptyStyle}>
          <Text style={looks.titleStyle}>{share.words.noEmojiFound}</Text>
        </View>
      )}
    </View>
  )
}

// The row of groups, unless skin tones are being chosen or a search is on.
export function EmojiGroupTabs(looks: EmojiGroupTabsProps) {
  const share = useEmojiPicker()

  if (share.toneTarget != '' || share.isSearching) {
    return null
  }

  return <GroupTabs {...looks} />
}

function GroupTabs({
  style,
  tabStyle,
  markStyle,
  markFillStyle,
  pictureStyle,
  restingStyle,
}: EmojiGroupTabsProps) {
  const { marks, currentId, showSection } = useEmojiPicker()
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const isRightToLeft = useDirection() == 'rtl'
  const [width, setWidth] = useState(0)
  const shift = useAnimatedValue(0)

  const tabWidth = width / marks.length
  const currentPlace = marks.findIndex(function isCurrent(section) {
    return section.id == currentId
  })

  useEffect(
    function followTheCurrentGroup() {
      let target = tabWidth * Math.max(currentPlace, 0)

      if (isRightToLeft) {
        target = -target
      }

      if (isMotionReduced) {
        shift.setValue(target)
        return
      }

      Animated.timing(shift, {
        toValue: target,
        duration: 220 * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [currentPlace, tabWidth, isMotionReduced, isRightToLeft, shift, timeScale],
  )

  const movement = { width: tabWidth, transform: [{ translateX: shift }] }

  return (
    <View
      onLayout={function measureTabs(event) {
        setWidth(event.nativeEvent.layout.width)
      }}
      role="tablist"
      style={style}
    >
      {width > 0 && (
        <Animated.View style={[markStyle, movement]}>
          <View style={markFillStyle} />
        </Animated.View>
      )}

      {marks.map(function renderTab(section) {
        return (
          <Pressable
            accessibilityLabel={section.title}
            aria-selected={section.id == currentId}
            key={section.id}
            onPress={function showGroup() {
              showSection(section.id)
            }}
            role="tab"
            style={tabStyle}
          >
            <Text
              style={[pictureStyle, section.id != currentId && restingStyle]}
            >
              {section.picture}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

export function EmojiToneChoices({
  style,
  toneStyle,
  chosenStyle,
  emojiStyle,
}: EmojiToneChoicesProps) {
  const share = useEmojiPicker()

  if (share.toneTarget == '') {
    return null
  }

  const emoji = pickToneExample(share.toneTarget)

  return (
    <View role="radiogroup" style={style}>
      {SKIN_TONES.map(function renderTone(tone) {
        return (
          <Pressable
            accessibilityLabel={share.toneNames[tone]}
            aria-checked={tone == share.tone}
            key={tone}
            onPress={function chooseThisTone() {
              share.chooseTone(tone)
            }}
            role="radio"
            style={[toneStyle, tone == share.tone && chosenStyle]}
          >
            <Text style={emojiStyle}>{applySkinTone(emoji, tone)}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

function useEmojiPicker() {
  const share = useContext(SharedEmojiPicker)

  if (share == null) {
    throw new Error('emoji picker parts must sit inside EmojiPickerBox')
  }

  return share
}

function toRecentEntry(emoji: string): EmojiEntry {
  const plain = removeSkinTone(emoji)
  const known = EVERY_EMOJI.find(function isSame(entry) {
    return entry.emoji == plain
  })

  return { emoji, name: known?.name || emoji, words: '' }
}

function readSectionId(id: string): SectionId {
  const group = GROUPS.find(function isSame(candidate) {
    return candidate == id
  })

  return group || 'recent'
}

function pickToneExample(target: string) {
  if (target == 'all') {
    return '✋'
  }

  return target
}

// Eight is also what the server draws, before anything is measured.
function pickColumns(width: number) {
  if (width == 0) {
    return 8
  }

  return Math.max(Math.floor((width - 16) / EMOJI_HEIGHT), 5)
}
