import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Avatar, AvatarGroup, AvatarImage } from '../people/avatar'
import { Text } from '../words-and-labels/text'
import {
  MovingDots,
  TypingDotsBox,
  type TypingDotsProps,
  type TypingPerson,
} from './typing-dots-parts'

export type { TypingDotsLayout, TypingPerson } from './typing-dots-parts'

export function TypingDots({
  people,
  layout = 'bubble',
  avatars: hasAvatars = true,
  words,
  style,
}: TypingDotsProps) {
  const styles = useStyles(createStyles)

  return (
    <TypingDotsBox
      people={people}
      rowStyle={styles.row}
      style={[styles.outside, style]}
      words={words}
    >
      {function showWriting({ isWriting, drawnPeople, sentence }) {
        const dots = (
          <MovingDots
            dotStyle={styles.dot}
            isMoving={isWriting}
            rise={DOT_RISE}
            style={styles.dots}
          />
        )

        return (
          <>
            {hasAvatars && <Writers people={drawnPeople} />}

            {layout == 'bubble' && <View style={styles.bubble}>{dots}</View>}

            {layout == 'line' && (
              <>
                <Text numberOfLines={1} style={styles.words}>
                  {sentence}
                </Text>
                {dots}
              </>
            )}
          </>
        )
      }}
    </TypingDotsBox>
  )
}

interface WritersProps {
  people: readonly TypingPerson[]
}

function Writers({ people }: WritersProps) {
  const styles = useStyles(createStyles)
  const shownPeople = people.slice(0, MOST_AVATARS)

  return (
    <AvatarGroup style={styles.writers}>
      {shownPeople.map(function showWriter(person) {
        return (
          <Avatar
            blinks={false}
            entrance="pop"
            key={person.name}
            name={person.name}
            person={person.person}
            size="sm"
          >
            {person.photo != null && <AvatarImage src={person.photo} />}
          </Avatar>
        )
      })}
    </AvatarGroup>
  )
}

const DOT_SIZE = 7
const DOT_RISE = 5
const MOST_AVATARS = 3

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      alignSelf: 'stretch',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    writers: {
      flexShrink: 0,
    },
    bubble: {
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: design.fieldPaddingHorizontal + 2,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    words: {
      flexShrink: 1,
      minWidth: 0,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 20,
    },
    dots: {
      flexShrink: 0,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
      paddingVertical: 4,
    },
    dot: {
      width: DOT_SIZE,
      height: DOT_SIZE,
      borderRadius: DOT_SIZE / 2,
      backgroundColor: design.mutedForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)
