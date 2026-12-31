import { StyleSheet, View } from 'react-native'

import { Button } from '../buttons/button'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Announcement } from '../device/announcement'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  type DownloadListProps,
  DownloadRows,
  useDownloadList,
} from './download-list-parts'
import { DownloadSpaceBar } from './download-list-space'

export type { Download, DownloadState } from './download-list-rules'

export function DownloadList(settings: DownloadListProps) {
  const { downloads, freeBytes, style, entrance } = settings
  const styles = useStyles(createStyles)
  const list = useDownloadList(settings)

  return (
    <Entrance preset={entrance} style={[styles.frame, style]}>
      <Announcement words={list.spokenWords} />

      <View style={styles.heading}>
        <View style={styles.headlines}>
          <Text style={styles.headline}>{list.headline}</Text>
          {list.secondHeadline != '' && (
            <Text style={styles.secondHeadline}>{list.secondHeadline}</Text>
          )}
          {list.isEmpty && (
            <Text style={styles.note}>{list.words.emptyNote}</Text>
          )}
        </View>

        {list.hasButtonForAll && (
          <Button
            disabled={list.isAllAsked}
            entrance="none"
            label={list.labelForAll}
            size="sm"
            variant="secondary"
            onPress={list.askForAll}
          />
        )}
      </View>

      {downloads.length > 0 && (
        <DownloadSpaceBar
          downloads={downloads}
          freeBytes={freeBytes}
          words={list.words}
        />
      )}

      {downloads.length > 0 && <DownloadRows list={list} />}

      {list.hasMore && (
        <Button
          entrance="none"
          label={list.words.showMore}
          size="sm"
          variant="ghost"
          onPress={list.showMore}
        />
      )}
    </Entrance>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'stretch',
      gap: 14,
    },
    heading: {
      minHeight: design.controlHeightSmall,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
    },
    headlines: {
      flexShrink: 1,
    },
    headline: {
      color: design.foreground,
      fontSize: design.titleSize,
      lineHeight: design.titleSize + 7,
      fontWeight: '600',
      letterSpacing: -0.3,
    },
    secondHeadline: {
      color: design.destructiveInk,
      fontSize: 13,
      lineHeight: 18,
    },
    note: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
    },
  })

  return styles
}

prepareStyles(createStyles)
