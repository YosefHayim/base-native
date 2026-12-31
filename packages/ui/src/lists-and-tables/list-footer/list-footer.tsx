import { StyleSheet, View } from 'react-native'

import { Button } from '../../buttons/button/button'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { Spinner } from '../../feedback/spinner/spinner'
import { WarningIcon } from '../../icons/single/warning-glyph'
import { Entrance } from '../../motion/entrance/entrance'
import { Text } from '../../words-and-labels/text/text'
import {
  ListFooterAnnouncement,
  type ListFooterProps,
  useListFooterWords,
} from './parts'

export { type ListFooterStatus, useNextPage } from './next-page'
export { createEndReached } from './parts'

export function ListFooter({
  status,
  onLoadMore,
  automatic = false,
  onRetry = onLoadMore,
  words: passedWords,
  style,
  entrance,
}: ListFooterProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const words = useListFooterWords(passedWords)

  return (
    <Entrance preset={entrance} style={[styles.frame, style]}>
      {status == 'idle' && automatic == false && (
        <Button
          entrance="none"
          label={words.loadMore}
          size="sm"
          variant="outline"
          onPress={onLoadMore}
        />
      )}

      {status == 'loading' && (
        <Spinner entrance="none" label={words.loadingMore} />
      )}

      {status == 'error' && (
        <View style={styles.failure}>
          <View style={styles.failureWords}>
            <WarningIcon color={design.destructiveInk} width={16} />
            <Text style={styles.failureMessage}>{words.loadingFailed}</Text>
          </View>

          <Button
            entrance="none"
            label={words.tryAgain}
            size="sm"
            variant="outline"
            onPress={onRetry}
          />
        </View>
      )}

      {status == 'end' && (
        <View style={styles.end}>
          <View style={styles.line} />
          <Text style={styles.endMessage}>{words.endReached}</Text>
          <View style={styles.line} />
        </View>
      )}

      <ListFooterAnnouncement status={status} words={words} />
    </Entrance>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // One height for every status, so the list never jumps at its end.
    frame: {
      width: '100%',
      minHeight: design.controlHeightSmall + design.dialogGap * 2,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: design.dialogGap,
      paddingVertical: design.dialogGap,
    },
    failure: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'center',
      columnGap: design.dialogGap,
      rowGap: design.actionGap,
    },
    failureWords: {
      flexShrink: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
    },
    failureMessage: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
    },
    end: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.dialogGap,
    },
    line: {
      flex: 1,
      height: StyleSheet.hairlineWidth,
      backgroundColor: design.border,
    },
    endMessage: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
