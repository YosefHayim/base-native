import { Animated, StyleSheet, View } from 'react-native'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  type IndexBarGroup,
  type IndexBarProps,
  IndexLetterButton,
  IndexRailArea,
  useIndexBar,
} from './index-bar-parts'
import { IndexBarRail } from './index-bar-rail'

export {
  type IndexBarGroup,
  placeLetterGroupFirst,
} from './index-bar-parts'

export function IndexBar(settings: IndexBarProps) {
  const { layout = 'list', letters: railLetters, style, entrance } = settings
  const styles = useStyles(createStyles)
  const indexBar = useIndexBar(settings)
  const { letters, shownLetter, orderedGroups, markLetter } = indexBar

  if (layout == 'rail') {
    return (
      <Entrance preset={entrance} style={[styles.railAlone, style]}>
        <IndexBarRail
          label={indexBar.words.letters}
          letter={shownLetter}
          letters={railLetters ?? letters}
          usedLetters={letters}
          onSelectLetter={markLetter}
        />
      </Entrance>
    )
  }

  function showGroup(group: IndexBarGroup, place: number) {
    return (
      <IndexGroupBlock
        key={`${group.letter}-${place}`}
        group={group}
        isLast={place == orderedGroups.length - 1}
        isMarked={group.letter == shownLetter}
      />
    )
  }

  function showRailLetter(letter: string, place: number) {
    return (
      <IndexRailLetter
        key={`${letter}-${place}`}
        isMarked={letter == shownLetter}
        letter={letter}
        onPressLetter={markLetter}
      />
    )
  }

  return (
    <Entrance preset={entrance} style={styles.entrance}>
      <View style={[styles.root, style]}>
        <Animated.View style={[styles.list, { opacity: indexBar.listOpacity }]}>
          {orderedGroups.map(showGroup)}
        </Animated.View>

        <View style={styles.railFrame}>
          <IndexRailArea
            handlers={indexBar.railHandlers}
            onRailLayout={indexBar.handleRailLayout}
            style={styles.rail}
          >
            {letters.map(showRailLetter)}
          </IndexRailArea>
        </View>
      </View>
    </Entrance>
  )
}

interface IndexGroupBlockProps {
  group: IndexBarGroup
  isLast: boolean
  isMarked: boolean
}

function IndexGroupBlock({ group, isLast, isMarked }: IndexGroupBlockProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={isLast == false && styles.groupDivider}>
      <Text style={[styles.heading, isMarked && styles.headingMarked]}>
        {group.letter}
      </Text>

      {group.names.map(showName)}
    </View>
  )

  function showName(name: string, place: number) {
    return (
      <Text key={`${place}-${name}`} style={styles.name}>
        {name}
      </Text>
    )
  }
}

interface IndexRailLetterProps {
  letter: string
  isMarked: boolean
  onPressLetter: (letter: string) => void
}

function IndexRailLetter({
  letter,
  isMarked,
  onPressLetter,
}: IndexRailLetterProps) {
  const styles = useStyles(createStyles)

  return (
    <IndexLetterButton
      letter={letter}
      isMarked={isMarked}
      style={styles.letterHit}
      pressedStyle={styles.letterHitPressed}
      onPressLetter={onPressLetter}
    >
      <View style={[styles.letterPlate, isMarked && styles.letterPlateMarked]}>
        <Text
          style={[styles.letterLabel, isMarked && styles.letterLabelMarked]}
        >
          {letter}
        </Text>
      </View>
    </IndexLetterButton>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    entrance: {
      width: '100%',
    },
    root: {
      alignItems: 'stretch',
      backgroundColor: design.background,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      borderWidth: 1,
      flexDirection: 'row',
      overflow: 'hidden',
      width: '100%',
    },
    list: {
      flexGrow: 1,
      flexShrink: 1,
    },
    groupDivider: {
      borderBottomColor: design.border,
      borderBottomWidth: 1,
    },
    heading: {
      backgroundColor: design.secondary,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: design.captionGap,
    },
    headingMarked: {
      color: design.foreground,
    },
    name: {
      color: design.foreground,
      fontSize: design.labelSize,
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: design.actionGap,
    },
    railFrame: {
      alignSelf: 'stretch',
      borderLeftColor: design.border,
      borderLeftWidth: 1,
      flexShrink: 0,
      width: design.controlHeightSmall,
    },
    rail: {
      flexGrow: 1,
    },
    railAlone: {
      height: '100%',
      justifyContent: 'center',
    },
    letterHit: {
      alignItems: 'center',
      flexGrow: 1,
      justifyContent: 'center',
    },
    letterHitPressed: {
      backgroundColor: design.accent,
    },
    letterPlate: {
      alignItems: 'center',
      height: design.controlHeightExtraSmall,
      justifyContent: 'center',
      width: design.controlHeightExtraSmall,
    },
    letterPlateMarked: {
      backgroundColor: design.primary,
      borderRadius: design.controlHeightExtraSmall / 2,
    },
    letterLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    letterLabelMarked: {
      color: design.primaryForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)
