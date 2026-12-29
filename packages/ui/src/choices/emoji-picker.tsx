import { useEffect, useLayoutEffect, useRef, useState } from 'react'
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
  StyleSheet,
  type TextInputInstance,
  type TextInputKeyPressEvent,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { type Design, drawFocusRing } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { useDirection } from '../design/direction'
import { Text, TextInput } from '../design/text'
import { canUseNativeDriver } from '../device/native-driver'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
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
import { englishEmojiPickerWords } from './emoji-picker-words'

export type { EmojiGroup, EmojiSkinTone }

type SectionId = EmojiGroup | 'recent'

interface EmojiPickerProps {
  onValueChange?: (emoji: string) => void
  recent?: string[]
  skinTone?: EmojiSkinTone
  onSkinToneChange?: (skinTone: EmojiSkinTone) => void
  groupLabels?: Partial<Record<SectionId, string>>
  searchLabel?: string
  emptyLabel?: string
  skinToneLabel?: string
  skinToneLabels?: Partial<Record<EmojiSkinTone, string>>
  style?: StyleProp<ViewStyle>
}

interface GroupTabsProps {
  sections: SectionMark[]
  currentId: string | undefined
  onPress: (id: string) => void
}

interface SectionMark {
  id: string
  title: string
  picture: string
}

interface ToneChoicesProps {
  emoji: string
  chosenTone: EmojiSkinTone
  labels: Record<EmojiSkinTone, string>
  onPress: (tone: EmojiSkinTone) => void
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

// A title, five rows and a clear peek of the sixth.
const GRID_HEIGHT = 276
const FOCUS_ROOM = 4
const ARROW_KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']

export function EmojiPicker({
  onValueChange,
  recent,
  skinTone,
  onSkinToneChange,
  groupLabels,
  searchLabel,
  emptyLabel,
  skinToneLabel,
  skinToneLabels,
  style,
}: EmojiPickerProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)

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
  const words = useWords('emojiPicker', englishEmojiPickerWords, {
    searchEmoji: searchLabel,
    noEmojiFound: emptyLabel,
    skinTone: skinToneLabel,
    recent: groupLabels?.recent,
    smileys: groupLabels?.smileys,
    people: groupLabels?.people,
    animals: groupLabels?.animals,
    food: groupLabels?.food,
    activities: groupLabels?.activities,
    travel: groupLabels?.travel,
    objects: groupLabels?.objects,
    symbols: groupLabels?.symbols,
    defaultTone: skinToneLabels?.none,
    lightTone: skinToneLabels?.light,
    mediumLightTone: skinToneLabels?.mediumLight,
    mediumTone: skinToneLabels?.medium,
    mediumDarkTone: skinToneLabels?.mediumDark,
    darkTone: skinToneLabels?.dark,
  })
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
  const nearRows = findNearRows(rows, { scrollTop, height: GRID_HEIGHT })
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
    const lowestTop = row.top + row.height + FOCUS_ROOM - GRID_HEIGHT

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

  function renderCell(entry: EmojiEntry, place: number) {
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
          return [looks.cell, pressed && looks.cellPressed]
        }}
        tabIndex={tabIndex}
      >
        <Text style={looks.emoji}>{shownEmoji}</Text>
      </Pressable>
    )
  }

  function readActions(emoji: string) {
    if (takesSkinTone(emoji)) {
      return [{ name: 'longpress', label: words.skinTone }]
    }

    return []
  }

  function renderRow(row: GridRow) {
    const place = { top: row.top, height: row.height }

    if (row.title != null) {
      return (
        <View key={row.key} style={[looks.row, place]}>
          <Text role="heading" style={looks.title}>
            {row.title}
          </Text>
        </View>
      )
    }

    const blanks = Array.from(Array(columns - row.entries.length).keys())

    return (
      <View key={row.key} style={[looks.row, place]}>
        {row.entries.map(function renderEntry(entry, column) {
          return renderCell(entry, row.firstPlace + column)
        })}

        {blanks.map(function renderBlank(blank) {
          return <View key={blank} style={looks.cell} />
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
    contentHeight = Math.max(contentHeight, lastTitle.top + GRID_HEIGHT)
  }

  const contentSize = { height: contentHeight }
  const marks = sections.map(function toMark(section) {
    return {
      id: section.id,
      title: section.title,
      picture: applySkinTone(GROUP_PICTURES[readSectionId(section.id)], tone),
    }
  })

  return (
    <View style={[looks.frame, style]}>
      <View style={looks.top}>
        <TextInput
          accessibilityLabel={words.searchEmoji}
          onChangeText={changeQuery}
          onKeyPress={enterTheGrid}
          placeholder={words.searchEmoji}
          placeholderTextColor={design.mutedForeground}
          ref={searchField}
          focusedLook={looks.searchFocused}
          style={looks.search}
          value={query}
        />

        <Pressable
          accessibilityLabel={`${words.skinTone}: ${toneNames[tone]}`}
          accessibilityRole="button"
          aria-expanded={toneTarget == 'all'}
          onPress={function toggleTones() {
            if (toneTarget == '') {
              setToneTarget('all')
              return
            }

            setToneTarget('')
          }}
          ref={toneButton}
          style={looks.toneButton}
        >
          <Text style={looks.emoji}>{applySkinTone('✋', tone)}</Text>
        </Pressable>
      </View>

      <View onLayout={measure} style={looks.grid}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          onScroll={followScroll}
          ref={scroller}
          scrollEventThrottle={16}
        >
          <View style={contentSize}>{nearRows.map(renderRow)}</View>
        </ScrollView>

        {sections.length == 0 && (
          <View style={looks.empty}>
            <Text style={looks.title}>{words.noEmojiFound}</Text>
          </View>
        )}
      </View>

      <View style={looks.bottom}>
        {toneTarget != '' && (
          <ToneChoices
            chosenTone={tone}
            emoji={pickToneExample(toneTarget)}
            labels={toneNames}
            onPress={chooseTone}
          />
        )}

        {toneTarget == '' && !isSearching && (
          <GroupTabs
            currentId={currentId}
            onPress={showSection}
            sections={marks}
          />
        )}
      </View>
    </View>
  )
}

function GroupTabs({ sections, currentId, onPress }: GroupTabsProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const isRightToLeft = useDirection() == 'rtl'
  const [width, setWidth] = useState(0)
  const [shift] = useState(function createShift() {
    return new Animated.Value(0)
  })

  const tabWidth = width / sections.length
  const currentPlace = sections.findIndex(function isCurrent(section) {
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
      style={looks.tabs}
    >
      {width > 0 && (
        <Animated.View style={[looks.tabMark, movement]}>
          <View style={looks.tabMarkFill} />
        </Animated.View>
      )}

      {sections.map(function renderTab(section) {
        return (
          <Pressable
            accessibilityLabel={section.title}
            aria-selected={section.id == currentId}
            key={section.id}
            onPress={function showGroup() {
              onPress(section.id)
            }}
            role="tab"
            style={looks.tab}
          >
            <Text
              style={[
                looks.tabPicture,
                section.id != currentId && looks.tabResting,
              ]}
            >
              {section.picture}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}

function ToneChoices({ emoji, chosenTone, labels, onPress }: ToneChoicesProps) {
  const looks = useLooks(describeLooks)

  return (
    <View role="radiogroup" style={looks.tabs}>
      {SKIN_TONES.map(function renderTone(tone) {
        return (
          <Pressable
            accessibilityLabel={labels[tone]}
            aria-checked={tone == chosenTone}
            key={tone}
            onPress={function chooseThisTone() {
              onPress(tone)
            }}
            role="radio"
            style={[looks.tone, tone == chosenTone && looks.cellPressed]}
          >
            <Text style={looks.emoji}>{applySkinTone(emoji, tone)}</Text>
          </Pressable>
        )
      })}
    </View>
  )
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      backgroundColor: design.card,
    },
    top: { flexDirection: 'row', gap: 8, padding: 8 },
    searchFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    search: {
      flex: 1,
      minWidth: 0,
      height: design.controlHeightLarge,
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderRadius: design.radiusLarge,
      borderWidth: 1,
      borderColor: design.transparent,
      backgroundColor: design.secondary,
      color: design.foreground,
      // Phones zoom into a field with smaller words than this.
      fontSize: 16,
    },
    toneButton: {
      width: design.controlHeightLarge,
      height: design.controlHeightLarge,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
      backgroundColor: design.secondary,
    },
    grid: { height: GRID_HEIGHT },
    row: {
      position: 'absolute',
      start: 8,
      end: 8,
      flexDirection: 'row',
      alignItems: 'center',
    },
    title: {
      paddingHorizontal: 6,
      color: design.mutedForeground,
      fontSize: 12,
      fontWeight: '600',
      letterSpacing: 0.2,
    },
    cell: {
      flex: 1,
      height: EMOJI_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
    },
    cellPressed: { backgroundColor: design.secondary },
    // An emoji is a picture, so it keeps one size at every density.
    emoji: { color: design.foreground, fontSize: 24, lineHeight: 30 },
    empty: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    bottom: {
      height: 49,
      paddingHorizontal: 8,
      justifyContent: 'center',
      borderTopWidth: 1,
      borderColor: design.border,
    },
    tabs: { flexDirection: 'row' },
    tabMark: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tabMarkFill: {
      width: 32,
      height: 32,
      borderRadius: design.radiusLarge,
      backgroundColor: design.secondary,
    },
    tab: {
      flex: 1,
      height: 36,
      alignItems: 'center',
      justifyContent: 'center',
    },
    tabPicture: { color: design.foreground, fontSize: 18 },
    tabResting: { opacity: 0.6 },
    tone: {
      flex: 1,
      height: 40,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
    },
  })

  return looks
}

prepareLooks(describeLooks)
