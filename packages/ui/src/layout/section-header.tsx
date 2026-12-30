import { useId, useLayoutEffect, useRef, useState } from 'react'
import {
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type PressableInstance,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  type TextInputInstance,
  type TextInputKeyPressEvent,
  View,
  type ViewStyle,
} from 'react-native'
import { Button, readButtonHeight } from '../buttons/button'
import { type Design, drawFocusRing } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SharedWords, SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { FirstFrameRules } from '../device/first-frame-rules'
import { isCancelKey } from '../fields/search-bar'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useFieldFocus } from '../hooks/use-field-focus'
import { useOwnValue } from '../hooks/use-own-value'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useShare } from '../hooks/use-spring'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { CloseIcon } from '../icons/single/close-glyph'
import { SearchIcon } from '../icons/single/search-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { MovingNumber } from '../motion/moving-number'
import { Text, TextInput } from '../words-and-labels/text'
import {
  fadeEarly,
  fadeLate,
  findLensLeft,
  mix,
  placeOpenSearch,
  type SearchPlace,
} from './section-header-places'

interface SectionHeaderWords extends Pick<SharedWords, 'search'> {
  found: (found: number, total: number) => string
  closeSearch: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    sectionHeader: SectionHeaderWords
  }
}

export const englishWords = {
  // In place of the count, while somebody searches.
  found(found: number, total: number) {
    return `${found} of ${total}`
  },
  // Only heard, with a screen reader.
  closeSearch: 'Close search',
}

export interface SectionHeaderAction {
  label: string
  icon?: IconName
  onPress?: () => void
}

interface SectionHeaderProps {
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

interface HeaderActionProps {
  action: SectionHeaderAction
  rowId: string
  // 0 until it is measured.
  rowWidth: number
}

interface SearchFieldProps {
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

// The title never leaves. It steps back into one small line, above the search or
// at the top of the list, and what comes takes its place.
export function SectionHeader({
  title,
  description,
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
  style,
  entrance,
}: SectionHeaderProps) {
  const words = useWords('sectionHeader', englishWords, passedWords)
  const design = useDesign()
  const styles = useStyles(createStyles)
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
  const foldedHeight = fieldHeight + FOLDED_ROOM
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
    const titleSize = styles.title.fontSize
    const titleCenter = (row.height - wordsHeight + titleHeight) / 2
    const centerAboveField = (row.height - fieldHeight - LABEL_GAP) / 2

    const foldedScale = mix(1, FOLDED_TITLE_SIZE / titleSize, foldShare)
    let foldedMove = (foldedHeight / 2 - titleCenter) * foldShare

    // Beside the field it stands alone, so it takes the middle.
    if (place.coversTitle == false) {
      foldedMove += (row.height / 2 - titleCenter) * openBack
    }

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
        { scale: mix(foldedScale, LABEL_SIZE / titleSize, coverShare) },
      ],
    }
  }

  const countWords = readCountWords()
  const toolsMove = {
    transform: [{ translateY: (foldedHeight - row.height) * 0.5 * foldShare }],
  }
  const quietOpacity = fadeEarly(Math.max(openBack, foldShare))
  const isActionCovered = isOpen && place.coversTitle
  let spokenFound = ''

  if (isOpen && text != '' && countWords != null) {
    spokenFound = countWords
  }

  function pickLensLook({ pressed }: PressableStateCallbackType) {
    return [
      styles.lens,
      { width: fieldHeight, height: fieldHeight },
      pressed && styles.lensPressed,
      isMoving && styles.unseen,
    ]
  }

  return (
    <Entrance pointerEvents="box-none" preset={entrance} style={styles.fill}>
      <View pointerEvents="box-none" style={[styles.header, style]}>
        {(folded == true || plateShare > 0) && (
          <View pointerEvents="none" style={styles.plateWindow}>
            <View
              style={[
                styles.plate,
                {
                  transform: [
                    { translateY: (foldedHeight - row.height) * foldShare },
                  ],
                },
              ]}
            >
              <View style={[styles.plateEdge, { opacity: plateShare }]} />
            </View>
          </View>
        )}

        <View
          id={rowId}
          onLayout={rememberRow}
          pointerEvents="box-none"
          style={[styles.row, { minHeight: fieldHeight + LABEL_ROOM }]}
        >
          <View
            onLayout={rememberWords}
            pointerEvents="none"
            style={styles.words}
          >
            <View onLayout={rememberTitle} style={styles.titlePlace}>
              <View style={[styles.titleLine, describeTitleStep()]}>
                <Text
                  accessibilityRole="header"
                  numberOfLines={1}
                  style={styles.title}
                >
                  {title}
                </Text>

                {countWords != null && (
                  <MovingNumber style={styles.count} usualEffect="slide">
                    {countWords}
                  </MovingNumber>
                )}
              </View>
            </View>

            {description != null && (
              <Text style={[styles.description, { opacity: quietOpacity }]}>
                {description}
              </Text>
            )}
          </View>

          {hasSearch && (
            <View aria-hidden={isOpen} style={toolsMove}>
              <Pressable
                accessibilityLabel={words.search}
                accessibilityRole="button"
                aria-expanded={isOpen}
                disabled={isOpen}
                hitSlop={TOUCH_MARGIN}
                onPress={openSearch}
                ref={lensRef}
                style={pickLensLook}
              >
                <SearchIcon height={LENS_SIZE} width={LENS_SIZE} />
              </Pressable>
            </View>
          )}

          {action != null && (
            <View
              aria-hidden={isActionCovered}
              inert={isActionCovered}
              onLayout={rememberAction}
              style={[toolsMove, { opacity: fadeEarly(coverShare) }]}
            >
              <HeaderAction
                action={action}
                rowId={rowId}
                rowWidth={row.width}
              />
            </View>
          )}

          {isMoving && (
            <View
              pointerEvents="none"
              style={[
                styles.fieldPlate,
                {
                  top: mix(
                    (row.height - fieldHeight) / 2,
                    place.top,
                    openFront,
                  ),
                  height: fieldHeight,
                  ...describeSides({
                    left: mix(lensLeft, place.left, leftShare),
                    right: mix(lensLeft + fieldHeight, place.right, rightShare),
                    rowWidth: row.width,
                    isRightToLeft,
                  }),
                },
              ]}
            />
          )}

          {isOpen && isMeasured && (
            <SearchField
              hint={words.search}
              onChangeText={typeText}
              onClose={closeSearch}
              onLeaveEmpty={leaveEmptySearch}
              opacity={fadeLate(openBack)}
              place={place}
              rowWidth={row.width}
              startsFocused={startsFocused}
              text={text}
            />
          )}
        </View>

        {hasSearch && <Announcement words={spokenFound} />}
      </View>
    </Entrance>
  )
}

function HeaderAction({ action, rowId, rowWidth }: HeaderActionProps) {
  const { label, icon, onPress = ignorePress } = action

  if (icon == null) {
    return <Button entrance="none" label={label} onPress={onPress} />
  }

  const drawing = <Icon color="primaryForeground" name={icon} width={16} />
  const isMeasured = rowWidth > 0
  const hasRoomForWords = rowWidth >= LEAST_ROOM_FOR_WORDS

  // A built page has both, and its rules show the one that fits. That one stays
  // once the row is measured, so an early press isn't lost.
  const isBuiltPage = isMeasured == false && Platform.OS == 'web'

  return (
    <>
      {isBuiltPage && <FirstFrameRules rules={writeActionRules(rowId)} />}

      {(isMeasured == false || hasRoomForWords) && (
        <View id={`${rowId}-words`}>
          <Button
            entrance="none"
            icon={drawing}
            label={label}
            onPress={onPress}
          />
        </View>
      )}

      {(isBuiltPage || (isMeasured && hasRoomForWords == false)) && (
        <View id={`${rowId}-sign`}>
          <Button
            entrance="none"
            icon={drawing}
            label={label}
            onPress={onPress}
            size="icon"
          />
        </View>
      )}
    </>
  )
}

function writeActionRules(rowId: string) {
  return [
    `#${rowId}{container-type:inline-size}`,
    `@container (width < ${LEAST_ROOM_FOR_WORDS}px){#${rowId}-words{display:none !important}}`,
    `@container (width >= ${LEAST_ROOM_FOR_WORDS}px){#${rowId}-sign{display:none !important}}`,
  ]
}

function SearchField({
  hint,
  place,
  rowWidth,
  opacity,
  startsFocused,
  text,
  onChangeText,
  onClose,
  onLeaveEmpty,
}: SearchFieldProps) {
  const words = useWords('sectionHeader', englishWords)
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const inputRef = useRef<TextInputInstance | null>(null)
  const { isFocused, enterField, leaveField } = useFieldFocus()
  const [focusesAtOnce] = useState(startsFocused)
  const fieldHeight = readButtonHeight(design)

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
      onClose()
    }
  }

  function leaveSearch() {
    leaveField()

    if (text == '') {
      onLeaveEmpty()
    }
  }

  return (
    <View
      style={[
        styles.field,
        {
          top: place.top,
          height: fieldHeight,
          opacity,
          ...describeSides({ ...place, rowWidth, isRightToLeft }),
        },
        isFocused && styles.fieldFocused,
      ]}
    >
      <SearchIcon
        color="mutedForeground"
        height={LENS_SIZE}
        width={LENS_SIZE}
      />

      <TextInput
        accessibilityLabel={hint}
        autoCapitalize="none"
        autoCorrect={false}
        onBlur={leaveSearch}
        onChangeText={onChangeText}
        onFocus={enterField}
        onKeyPress={closeOnEscape}
        placeholder={hint}
        placeholderTextColor={design.mutedForeground}
        ref={inputRef}
        returnKeyType="search"
        role="searchbox"
        style={[styles.input, isRightToLeft && styles.fromTheRight]}
        value={text}
      />

      <Pressable
        accessibilityLabel={words.closeSearch}
        accessibilityRole="button"
        hitSlop={TOUCH_MARGIN}
        onPress={onClose}
        style={[styles.close, { width: fieldHeight, height: fieldHeight }]}
      >
        <CloseIcon color="mutedForeground" height={16} width={16} />
      </Pressable>
    </View>
  )
}

function ignorePress() {}

const LENS_SIZE = 18
const TOUCH_MARGIN = 4
const LABEL_SIZE = 13
const LABEL_GAP = 4
// Above the field, for the title in its small size.
const LABEL_ROOM = 24
const FOLDED_TITLE_SIZE = 17
const FOLDED_ROOM = 12
const LEAST_ROOM_FOR_WORDS = 380

function createStyles(design: Design) {
  const titleSize = design.titleSize + 4

  const styles = StyleSheet.create({
    fill: {
      width: '100%',
    },
    header: {
      alignSelf: 'stretch',
      width: '100%',
    },
    plateWindow: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      overflow: 'hidden',
    },
    plate: {
      flex: 1,
      backgroundColor: design.background,
    },
    plateEdge: {
      position: 'absolute',
      bottom: 0,
      start: 0,
      end: 0,
      height: 1,
      backgroundColor: design.border,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    words: {
      // The title crosses in front of the field that opens.
      zIndex: 1,
      flex: 1,
      minWidth: 0,
      gap: 2,
    },
    // Stands still and is measured, while the title in it moves.
    titlePlace: {
      alignSelf: 'flex-start',
      maxWidth: '100%',
    },
    titleLine: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    title: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: titleSize,
      fontWeight: '600',
      letterSpacing: -0.4,
      lineHeight: titleSize + 6,
    },
    count: {
      color: design.mutedForeground,
      fontSize: titleSize,
      fontVariant: ['tabular-nums'],
      fontWeight: '400',
      letterSpacing: -0.4,
      lineHeight: titleSize + 6,
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
    },
    lens: {
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    lensPressed: {
      backgroundColor: design.secondaryPressed,
    },
    unseen: {
      opacity: 0,
    },
    fieldPlate: {
      position: 'absolute',
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    field: {
      position: 'absolute',
      flexDirection: 'row',
      alignItems: 'center',
      paddingStart: (design.controlHeight - LENS_SIZE) / 2,
      gap: design.actionGap,
      borderWidth: 1,
      borderColor: design.transparent,
      borderRadius: design.radiusMedium,
    },
    fieldFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    input: {
      flex: 1,
      minWidth: 0,
      height: '100%',
      padding: 0,
      color: design.foreground,
      // Below 16 an iPhone zooms the page towards the field.
      fontSize: 16,
      outlineWidth: 0,
    },
    fromTheRight: {
      textAlign: 'right',
    },
    close: {
      alignItems: 'center',
      justifyContent: 'center',
    },
  })

  return styles
}

interface FieldSides {
  left: number
  right: number
  rowWidth: number
  isRightToLeft: boolean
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

prepareStyles(createStyles)
