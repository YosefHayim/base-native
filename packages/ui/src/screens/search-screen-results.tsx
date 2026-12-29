import { useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { Icon } from '../icons/icon'
import { Text } from '../words-and-labels/text'
import { markFoundWords } from './help-search'
import { ScreenRowArrow } from './screen-row'
import type {
  SearchAnswer,
  SearchGroup,
  SearchResult,
} from './search-screen-rules'

interface SearchResultsProps {
  answer: SearchAnswer
  // The words this answer belongs to. They stand out in it.
  text: string
  showAllLabel: (count: number) => string
  onOpen: (resultId: string, groupId: string) => void
}

// With one group nothing competes for the room, so all of it is shown.
const RESULTS_PER_GROUP = 3

export function SearchResults({
  answer,
  text,
  showAllLabel,
  onOpen,
}: SearchResultsProps) {
  const looks = useLooks(describeLooks)
  const filledGroups = answer.groups.filter(function hasResults(group) {
    return group.results.length > 0
  })

  return (
    <View style={looks.groups}>
      {filledGroups.map(function showGroup(group) {
        return (
          <ResultGroup
            group={group}
            isAlone={filledGroups.length == 1}
            // Another search starts with short groups again.
            key={`${text} ${group.id}`}
            showAllLabel={showAllLabel}
            text={text}
            onOpen={onOpen}
          />
        )
      })}
    </View>
  )
}

interface ResultGroupProps {
  group: SearchGroup
  isAlone: boolean
  text: string
  showAllLabel: (count: number) => string
  onOpen: (resultId: string, groupId: string) => void
}

function ResultGroup({
  group,
  isAlone,
  text,
  showAllLabel,
  onOpen,
}: ResultGroupProps) {
  const looks = useLooks(describeLooks)
  const [isWhole, setIsWhole] = useState(false)
  const resultCount = group.results.length
  let shownResults = group.results

  // One hidden result would need the same room as the row that opens it.
  const isShort =
    isAlone == false && isWhole == false && resultCount > RESULTS_PER_GROUP + 1

  if (isShort) {
    shownResults = group.results.slice(0, RESULTS_PER_GROUP)
  }

  return (
    <View>
      <View style={looks.groupHeading}>
        <Text accessibilityRole="header" style={looks.groupTitle}>
          {group.title}
        </Text>
        <Text style={looks.groupCount}>{resultCount}</Text>
      </View>

      <View style={looks.rows}>
        {shownResults.map(function showResult(result) {
          return (
            <ResultRow
              key={result.id}
              result={result}
              text={text}
              onPress={function openResult() {
                onOpen(result.id, group.id)
              }}
            />
          )
        })}

        {isShort && (
          <Pressable
            accessibilityLabel={`${showAllLabel(resultCount)}, ${group.title}`}
            accessibilityRole="button"
            style={pickRowLook}
            onPress={function showWholeGroup() {
              setIsWhole(true)
            }}
          >
            <View style={looks.pictureRoom} />
            <View style={looks.showAll}>
              <Text style={looks.showAllWords}>
                {showAllLabel(resultCount)}
              </Text>
              <ScreenRowArrow open={false} />
            </View>
          </Pressable>
        )}
      </View>
    </View>
  )

  function pickRowLook({ pressed }: PressableStateCallbackType) {
    return [looks.row, looks.shortRow, pressed && looks.pressed]
  }
}

interface ResultRowProps {
  result: SearchResult
  text: string
  onPress: () => void
}

function ResultRow({ result, text, onPress }: ResultRowProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const { title, line, value, picture, icon = 'search' } = result

  // Said as one sentence, because the found words cut the title into pieces.
  const spokenParts = [title, line, value].filter(function isThere(part) {
    return part != null
  })

  function pickRowLook({ pressed }: PressableStateCallbackType) {
    return [looks.row, pressed && looks.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={spokenParts.join(', ')}
      accessibilityRole="button"
      style={pickRowLook}
      onPress={onPress}
    >
      <View style={looks.pictureRoom}>
        {picture != null && <View style={looks.picture}>{picture}</View>}
        {picture == null && (
          <View style={[looks.picture, looks.iconPlate]}>
            <Icon
              color={design.mutedForeground}
              height={20}
              name={icon}
              width={20}
            />
          </View>
        )}
      </View>

      <View style={looks.middle}>
        <View style={looks.words}>
          <FoundTitle text={text} title={title} />
          {line != null && (
            <Text numberOfLines={1} style={looks.line}>
              {line}
            </Text>
          )}
        </View>
        {value != null && <Text style={looks.value}>{value}</Text>}
      </View>
    </Pressable>
  )
}

interface FoundTitleProps {
  title: string
  text: string
}

// The found words are strong, so the eye sees at once why this is here.
function FoundTitle({ title, text }: FoundTitleProps) {
  const looks = useLooks(describeLooks)

  return (
    <Text numberOfLines={2} style={looks.title}>
      {markFoundWords(title, text).map(function showPart(part) {
        return (
          <Text key={part.start} style={part.isFound && looks.found}>
            {part.text}
          </Text>
        )
      })}
    </Text>
  )
}

const PICTURE_SIDE = 48
const TOUCH_SIDE = 44

const RING_ROOM = 12

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    groups: {
      gap: 28,
    },
    groupHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      marginBottom: 6,
    },
    groupTitle: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: 14,
      fontWeight: '500',
      lineHeight: 20,
    },
    groupCount: {
      color: design.mutedForeground,
      fontSize: 14,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
    },
    // Every row draws a line at its top, and the first one is cut off.
    // It also leaves room for the ring beside the words.
    rows: {
      overflow: 'hidden',
      marginHorizontal: -RING_ROOM,
      paddingHorizontal: RING_ROOM,
    },
    row: {
      top: -2,
      marginHorizontal: -RING_ROOM,
      paddingHorizontal: RING_ROOM,
      flexDirection: 'row',
      alignItems: 'stretch',
      gap: 14,
      ...drawInsideRing(design.radiusLarge),
    },
    shortRow: {
      minHeight: TOUCH_SIDE + 4,
    },
    pressed: {
      opacity: 0.55,
    },
    pictureRoom: {
      width: PICTURE_SIDE,
      justifyContent: 'center',
    },
    picture: {
      width: PICTURE_SIDE,
      height: PICTURE_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
    },
    iconPlate: {
      backgroundColor: design.secondary,
    },
    middle: {
      flex: 1,
      minHeight: 68,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 10,
      borderTopWidth: 1,
      borderColor: design.border,
    },
    words: {
      flex: 1,
      gap: 2,
    },
    title: {
      color: design.foreground,
      fontSize: 16,
      lineHeight: 22,
    },
    found: {
      fontWeight: '700',
    },
    line: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 19,
    },
    value: {
      color: design.mutedForeground,
      fontSize: 15,
      fontVariant: ['tabular-nums'],
      lineHeight: 22,
    },
    showAll: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      borderTopWidth: 1,
      borderColor: design.border,
    },
    showAllWords: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: 15,
      fontWeight: '500',
      lineHeight: 21,
    },
  })

  return looks
}

prepareLooks(describeLooks)
