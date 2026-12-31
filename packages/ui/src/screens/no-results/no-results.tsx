import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { Skeleton } from '../../feedback/skeleton/skeleton'
import { Text } from '../../words-and-labels/text/text'
import { ScreenButton } from '../screen-button'
import { ScreenMoment } from '../screen-moment'
import { ScreenRow, ScreenRowGroup } from '../screen-row'
import { type NoResultsProps, useNoResults } from './parts'

// Says that nothing was found, and offers ways on. Every way was tried before
// it is offered, so none leads to nothing again.
export function NoResults(settings: NoResultsProps) {
  const styles = useStyles(createStyles)
  const noResults = useNoResults(settings)
  const { ways, title, words } = noResults

  if (noResults.hasResults) {
    return null
  }

  // The ways are a list from the top, no ways is a moment in the middle. The
  // title waits until it knows its place, so it never jumps. A screen reader says
  // it at once.
  if (ways == null) {
    return (
      <View
        accessible={true}
        aria-busy={true}
        aria-label={title}
        role="status"
        style={[styles.waitingWays, settings.style]}
      >
        <Skeleton entrance="fade" style={styles.waitingLine} />
        <Skeleton entrance="fade" style={styles.waitingWay} />
      </View>
    )
  }

  let askButton: ReactNode = null

  if (noResults.askButton != null) {
    askButton = <ScreenButton {...noResults.askButton} variant="outline" />
  }

  if (ways.length == 0) {
    return (
      <ScreenMoment
        footer={askButton}
        line={words.noWays}
        size="small"
        title={title}
      />
    )
  }

  return (
    <View style={[styles.noResults, settings.style]}>
      <Text accessibilityRole="header" style={styles.noResultsTitle}>
        {title}
      </Text>

      <ScreenRowGroup style={styles.ways} title={words.waysOn}>
        {ways.map(function showWay({ key, ...way }) {
          return <ScreenRow key={key} {...way} />
        })}
      </ScreenRowGroup>

      {askButton != null && <View style={styles.ask}>{askButton}</View>}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    noResults: {
      paddingTop: 12,
    },
    noResultsTitle: {
      color: design.foreground,
      fontSize: 20,
      fontWeight: '600',
      letterSpacing: -0.3,
      lineHeight: 27,
    },
    ways: {
      marginTop: 20,
    },
    ask: {
      marginTop: 24,
    },
    waitingWays: {
      gap: 14,
      paddingTop: 22,
    },
    waitingLine: {
      width: 92,
      height: 12,
    },
    waitingWay: {
      height: 20,
    },
  })

  return styles
}

prepareStyles(createStyles)
