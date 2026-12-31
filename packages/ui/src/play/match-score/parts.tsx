import { ScrollView, StyleSheet, View } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { Text } from '../words-and-labels/text'
import { LINE_HEIGHT, PartPoints } from './match-score-lines'
import { type Match, type MatchTeam, readShownScore } from './match-score-rules'
import { type MatchScoreWords, readPartLabel } from './match-score-words'

interface MatchPartsProps {
  match: Match
  words: MatchScoreWords
  locale: string | undefined
}

const SIDES = ['home', 'away'] as const

// The sets, quarters or periods. The names stay, and a long row of innings
// scrolls beside them.
export function MatchParts({ match, words, locale }: MatchPartsProps) {
  const styles = useStyles(createStyles)
  const { parts = [] } = match

  if (parts.length == 0 || readShownScore(match) == null) {
    return null
  }

  return (
    <View style={styles.parts}>
      <View style={styles.names}>
        <View style={styles.line} />
        {SIDES.map(function nameLine(side) {
          return (
            <View key={side} style={styles.line}>
              <ShortName team={match[side]} words={words} />
            </View>
          )
        })}
      </View>

      <ScrollView
        contentContainerStyle={styles.columns}
        horizontal={true}
        showsHorizontalScrollIndicator={false}
        style={styles.scroller}
      >
        {parts.map(function drawPart(part, place) {
          const label = readPartLabel(part, place)

          return (
            // biome-ignore lint/suspicious/noArrayIndexKey: a set is its place
            <View key={place} style={styles.column}>
              <View style={styles.line}>
                <Text numberOfLines={1} style={styles.partLabel}>
                  {label}
                </Text>
              </View>
              {SIDES.map(function drawPoints(side) {
                return (
                  <View key={side} style={styles.line}>
                    <PartPoints locale={locale} part={part} side={side} />
                  </View>
                )
              })}
            </View>
          )
        })}
      </ScrollView>
    </View>
  )
}

interface ShortNameProps {
  team: MatchTeam | null
  words: MatchScoreWords
}

function ShortName({ team, words }: ShortNameProps) {
  const styles = useStyles(createStyles)

  return (
    <Text numberOfLines={1} style={styles.name}>
      {team?.shortName ?? team?.name ?? words.unknownTeam}
    </Text>
  )
}

interface ShootoutKicksProps {
  match: Match
  words: MatchScoreWords
}

// Every kick in its order: a full dot went in, an empty ring did not.
export function ShootoutKicks({ match, words }: ShootoutKicksProps) {
  const styles = useStyles(createStyles)
  const { shootout } = match

  if (shootout == null || readShownScore(match) == null) {
    return null
  }

  const { home, away } = shootout

  // A feed can also say only how many went in, which the status already says.
  if (typeof home == 'number' || typeof away == 'number') {
    return null
  }

  const kicksOfSides = [
    { side: 'home', kicks: home },
    { side: 'away', kicks: away },
  ] as const

  return (
    <View style={styles.shootout}>
      {kicksOfSides.map(function drawKicks({ side, kicks }) {
        return (
          <View key={side} style={styles.kicksLine}>
            <View style={styles.names}>
              <ShortName team={match[side]} words={words} />
            </View>
            <View style={styles.kicks}>
              {kicks.map(function drawKick(isIn, place) {
                return (
                  <View
                    // biome-ignore lint/suspicious/noArrayIndexKey: a kick is its place
                    key={place}
                    style={[styles.kick, isIn && styles.kickThatWentIn]}
                  />
                )
              })}
            </View>
          </View>
        )
      })}
    </View>
  )
}

const KICK_SIDE = 12

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    parts: {
      flexDirection: 'row',
      gap: 12,
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: design.border,
    },
    names: {
      width: 96,
    },
    name: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    scroller: {
      flex: 1,
    },
    // The columns end where the card ends, as in any table of numbers.
    columns: {
      flexGrow: 1,
      justifyContent: 'flex-end',
    },
    column: {
      minWidth: 26,
      alignItems: 'center',
    },
    line: {
      minHeight: LINE_HEIGHT,
      justifyContent: 'center',
    },
    partLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 2,
    },
    shootout: {
      gap: 8,
      paddingTop: 14,
      borderTopWidth: 1,
      borderTopColor: design.border,
    },
    kicksLine: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    kicks: {
      flex: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'flex-end',
      gap: 7,
    },
    kick: {
      width: KICK_SIDE,
      height: KICK_SIDE,
      borderWidth: 1.5,
      borderColor: design.emptyControl,
      borderRadius: KICK_SIDE / 2,
    },
    kickThatWentIn: {
      borderColor: design.chosenControl,
      backgroundColor: design.chosenControl,
    },
  })

  return styles
}

prepareStyles(createStyles)
