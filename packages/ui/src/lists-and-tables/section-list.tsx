import {
  type ReactNode,
  type Ref,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  Animated,
  FlatList,
  type FlatListInstance,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Spinner } from '../feedback/spinner'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { IndexBarRail, RAIL_WIDTH } from '../navigation/index-bar-rail'
import { Text } from '../words-and-labels/text'
import {
  describeSectionPlaces,
  findSectionAt,
  keepSectionsWithRows,
  type ListEntry,
  type ListRow,
  type ListSection,
  listStickyChildren,
  readHeaderPush,
  readSectionLetter,
} from './section-list-places'

export type { ListRow, ListSection } from './section-list-places'

interface SectionListWords {
  letters: string
  refreshing: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    sectionList: SectionListWords
  }
}

const englishWords = {
  // Only heard, with a screen reader.
  letters: 'Letters',
  refreshing: 'Refreshing',
}

export interface SectionListControls {
  scrollToSection: (id: string) => void
}

interface SectionListProps<Row extends ListRow> {
  sections: readonly ListSection<Row>[]
  renderRow?: (row: Row) => ReactNode
  onRowPress?: (row: Row) => void
  rowHeight?: number
  indexLetters?: readonly string[]
  words?: SomeWords<SectionListWords>
  onSectionChange?: (id: string) => void
  onRefresh?: () => void
  refreshing?: boolean
  header?: ReactNode
  footer?: ReactNode
  empty?: ReactNode
  onScroll?: (event: NativeSyntheticEvent<NativeScrollEvent>) => void
  onLayout?: (event: LayoutChangeEvent) => void
  onContentSizeChange?: (width: number, height: number) => void
  ref?: Ref<SectionListControls>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface SectionHeaderProps {
  title: string
  height: number
}

interface EntryToDraw<Row extends ListRow> {
  item: ListEntry<Row>
}

interface RowFrameProps {
  children: ReactNode
  height: number
  hasLineBelow: boolean
  // Kept free at the end of the row, so no word goes under the letters.
  roomForLetters: number
  onPress: (() => void) | undefined
}

interface RowWordsProps {
  row: ListRow
}

const ROW_HEIGHT = 56
const HEADER_HEIGHT = 30

export function SectionList<Row extends ListRow = ListRow>({
  sections,
  renderRow,
  onRowPress,
  rowHeight = ROW_HEIGHT,
  indexLetters,
  words: passedWords,
  onSectionChange,
  onRefresh,
  refreshing = false,
  header,
  footer,
  empty,
  onScroll,
  onLayout,
  onContentSizeChange,
  ref,
  style,
  entrance,
}: SectionListProps<Row>) {
  const styles = useStyles(createStyles)
  const words = useWords('sectionList', englishWords, passedWords)
  const isMotionReduced = useReducedMotion()
  const { fontScale } = useWindowDimensions()
  const list = useRef<FlatListInstance>(null)
  const [headerAboveHeight, setHeaderAboveHeight] = useState(0)
  const [sectionIndex, setSectionIndex] = useState<number | null>(null)
  const [jumpedLetter, setJumpedLetter] = useState<string | null>(null)
  const scrollAfterJump = useRef<number | null>(null)
  const push = useAnimatedValue(0)

  // Someone with larger letters on the phone gets rows with room for them.
  const textScale = Math.max(fontScale, 1)
  const scaledRowHeight = Math.round(rowHeight * textScale)
  const headerHeight = Math.round(HEADER_HEIGHT * textScale)

  const shownSections = useMemo(
    function dropEmptySections() {
      return keepSectionsWithRows(sections)
    },
    [sections],
  )

  const places = useMemo(
    function addUpPlaces() {
      return describeSectionPlaces(shownSections, {
        rowHeight: scaledRowHeight,
        headerHeight,
      })
    },
    [shownSections, scaledRowHeight, headerHeight],
  )

  const currentSection = shownSections[sectionIndex ?? 0]
  const roomForLetters = readRoomForLetters(indexLetters != null)

  function followScroll(scrolledDown: number) {
    const scrolledInSections = scrolledDown - headerAboveHeight
    const nextIndex = findSectionAt(places.sectionTops, scrolledInSections)

    if (nextIndex != null) {
      const nextPush = readHeaderPush({
        sectionTops: places.sectionTops,
        sectionIndex: nextIndex,
        scrolledDown: scrolledInSections,
        headerHeight,
      })

      push.setValue(nextPush)
    }

    if (nextIndex == sectionIndex) {
      return
    }

    setSectionIndex(nextIndex)

    const nextSection = shownSections[nextIndex ?? 0]

    if (nextSection != null && nextSection.id != currentSection?.id) {
      onSectionChange?.(nextSection.id)
    }
  }

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    followScroll(event.nativeEvent.contentOffset.y)
    forgetLetterAfterScrolling(event.nativeEvent.contentOffset.y)
    onScroll?.(event)
  }

  function scrollToPlace(place: number, isAnimated: boolean) {
    const top = places.sectionTops[place]

    if (top == null) {
      return
    }

    list.current?.scrollToOffset({
      offset: top + headerAboveHeight,
      animated: isAnimated,
    })
  }

  function scrollToSection(id: string) {
    const place = shownSections.findIndex(function hasId(section) {
      return section.id == id
    })

    scrollToPlace(place, isMotionReduced == false)
  }

  function scrollToLetter(letter: string) {
    const place = shownSections.findIndex(function hasLetter(section) {
      return readSectionLetter(section) == letter
    })

    // The last sections can't reach the top, and the list says where it is only
    // later. The letter that was chosen is marked at once.
    scrollAfterJump.current = null
    setJumpedLetter(letter)

    // Without gliding: a finger on the letters is faster than that.
    scrollToPlace(place, false)
  }

  function forgetLetterAfterScrolling(scrolledDown: number) {
    if (jumpedLetter == null) {
      return
    }

    if (scrollAfterJump.current == null) {
      scrollAfterJump.current = scrolledDown
      return
    }

    if (scrolledDown != scrollAfterJump.current) {
      setJumpedLetter(null)
    }
  }

  useImperativeHandle(ref, function describeControls() {
    return { scrollToSection }
  })

  function readEntryPlace(_entries: unknown, index: number) {
    const place = places.entryPlaces[index] ?? { length: 0, offset: 0 }

    return {
      index,
      length: place.length,
      offset: place.offset + headerAboveHeight,
    }
  }

  function showEntry({ item: entry }: EntryToDraw<Row>) {
    if (entry.kind == 'header') {
      const title = shownSections[entry.sectionIndex]?.title ?? ''

      return <SectionHeader height={headerHeight} title={title} />
    }

    const { row } = entry

    function pressRow() {
      onRowPress?.(row)
    }

    return (
      <RowFrame
        hasLineBelow={entry.isLastOfSection == false}
        height={scaledRowHeight}
        roomForLetters={roomForLetters}
        onPress={onRowPress && pressRow}
      >
        {renderRow == null && <RowWords row={row} />}
        {renderRow?.(row)}
      </RowFrame>
    )
  }

  function handleHeaderAboveLayout(event: LayoutChangeEvent) {
    setHeaderAboveHeight(event.nativeEvent.layout.height)
  }

  function showAboveSections() {
    return (
      <View onLayout={handleHeaderAboveLayout}>
        {header}

        {isWeb && refreshing && (
          <View style={styles.refreshing}>
            <Spinner entrance="none" label={words.refreshing} />
          </View>
        )}
      </View>
    )
  }

  // Phones push the headers themselves, outside JavaScript. A browser doesn't,
  // so the standing header is drawn over the list there.
  const isWeb = Platform.OS == 'web'
  const hasStandingHeader =
    isWeb && sectionIndex != null && currentSection != null

  return (
    <Entrance preset={entrance} style={[styles.frame, style]}>
      <FlatList
        ref={list}
        data={places.entries}
        getItemLayout={readEntryPlace}
        initialNumToRender={ENTRIES_AT_FIRST}
        keyboardShouldPersistTaps="handled"
        keyExtractor={readEntryKey}
        ListEmptyComponent={<View>{empty}</View>}
        ListFooterComponent={<View>{footer}</View>}
        ListHeaderComponent={showAboveSections()}
        maxToRenderPerBatch={ENTRIES_AT_FIRST}
        refreshing={refreshing}
        renderItem={showEntry}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={indexLetters == null}
        stickyHeaderIndices={pickStickyIndices(isWeb, places.headerIndices)}
        style={styles.list}
        onContentSizeChange={onContentSizeChange}
        onLayout={onLayout}
        onRefresh={onRefresh}
        onScroll={handleScroll}
      />

      {hasStandingHeader && (
        <View aria-hidden={true} style={styles.standingHeader}>
          <Animated.View style={{ transform: [{ translateY: push }] }}>
            <SectionHeader height={headerHeight} title={currentSection.title} />
          </Animated.View>
        </View>
      )}

      {indexLetters != null && (
        <IndexBarRail
          label={words.letters}
          letter={jumpedLetter ?? readLetterOfSection(currentSection)}
          letters={indexLetters}
          style={styles.rail}
          usedLetters={shownSections.map(readSectionLetter)}
          onSelectLetter={scrollToLetter}
        />
      )}
    </Entrance>
  )
}

function SectionHeader({ title, height }: SectionHeaderProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.header, { height }]}>
      <Text accessibilityRole="header" numberOfLines={1} style={styles.title}>
        {title}
      </Text>
    </View>
  )
}

function RowFrame({
  children,
  height,
  hasLineBelow,
  roomForLetters,
  onPress,
}: RowFrameProps) {
  const styles = useStyles(createStyles)
  const line = <View style={[styles.rowLine, { end: roomForLetters }]} />
  const content = <View style={{ marginEnd: roomForLetters }}>{children}</View>

  if (onPress == null) {
    return (
      <View style={[styles.row, { height }]}>
        {content}
        {hasLineBelow && line}
      </View>
    )
  }

  function pickRowLook({ pressed }: PressableStateCallbackType) {
    return [styles.row, { height }, pressed && styles.rowPressed]
  }

  return (
    <Pressable accessibilityRole="button" style={pickRowLook} onPress={onPress}>
      {content}
      {hasLineBelow && line}
    </Pressable>
  )
}

function RowWords({ row }: RowWordsProps) {
  const styles = useStyles(createStyles)

  return (
    <>
      <Text numberOfLines={1} style={styles.rowTitle}>
        {row.title}
      </Text>

      {row.description != null && (
        <Text numberOfLines={1} style={styles.rowDescription}>
          {row.description}
        </Text>
      )}
    </>
  )
}

function readEntryKey<Row extends ListRow>(entry: ListEntry<Row>): string {
  return entry.key
}

function readLetterOfSection(section: ListSection | undefined): string | null {
  if (section == null) {
    return null
  }

  return readSectionLetter(section)
}

function readRoomForLetters(hasLetters: boolean): number {
  if (hasLetters) {
    return RAIL_WIDTH
  }

  return 0
}

function pickStickyIndices(
  isWeb: boolean,
  headerIndices: readonly number[],
): number[] | undefined {
  if (isWeb) {
    return undefined
  }

  return listStickyChildren(headerIndices)
}

const ENTRIES_AT_FIRST = 24

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      flexGrow: 1,
      flexShrink: 1,
      minHeight: 0,
      flexDirection: 'row',
      alignSelf: 'stretch',
      overflow: 'hidden',
      backgroundColor: design.background,
    },
    list: {
      flex: 1,
    },
    row: {
      justifyContent: 'center',
      paddingHorizontal: design.dialogGap,
    },
    rowPressed: {
      backgroundColor: design.accent,
    },
    rowTitle: {
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '500',
    },
    rowDescription: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      marginTop: 2,
    },
    rowLine: {
      position: 'absolute',
      bottom: 0,
      start: design.dialogGap,
      end: 0,
      height: StyleSheet.hairlineWidth,
      backgroundColor: design.border,
    },
    header: {
      justifyContent: 'center',
      paddingHorizontal: design.dialogGap,
      backgroundColor: design.secondary,
    },
    title: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    standingHeader: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      overflow: 'hidden',
      pointerEvents: 'none',
    },
    rail: {
      position: 'absolute',
      end: 0,
    },
    refreshing: {
      alignItems: 'center',
      paddingVertical: design.dialogGap,
    },
  })

  return styles
}

prepareStyles(createStyles)
