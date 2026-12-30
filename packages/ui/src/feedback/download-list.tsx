import { useRef, useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import { Button } from '../buttons/button'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Announcement } from '../device/announcement'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { DownloadRow } from './download-list-row'
import {
  type Download,
  type DownloadAction,
  readDownloadAction,
  readDownloadsOverview,
  writeBytes,
} from './download-list-rules'
import { DownloadSpaceBar } from './download-list-space'
import {
  type DownloadListAllWords,
  englishDownloadListWords,
  keepSizeTogether,
  writeHeadline,
} from './download-list-words'

export type { Download, DownloadState } from './download-list-rules'

interface DownloadListProps {
  // Your app downloads the files. Pass a new object for each one that changed.
  // "Pause all" calls onPause for each file in one go, so change your list from
  // the latest one: setFiles((files) => …).
  downloads: readonly Download[]
  onPause?: (downloadId: string) => void
  onContinue?: (downloadId: string) => void
  // For one that failed, and for one whose file is gone from the phone.
  onRetry?: (downloadId: string) => void
  // Stops it when it is still running, and deletes its file.
  onRemove?: (downloadId: string) => void
  onOpen?: (downloadId: string) => void
  // Free space on the phone, read again as the files grow. Without it the list
  // can't say what doesn't fit. Undefined while your app still asks the phone.
  freeBytes?: number | undefined
  words?: SomeWords<DownloadListAllWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

const ROWS_AT_ONCE = 30
const DOUBLE_TAP_MILLISECONDS = 400

export function DownloadList({
  downloads,
  onPause,
  onContinue,
  onRetry,
  onRemove,
  onOpen,
  freeBytes,
  words: passedWords,
  style,
  entrance,
}: DownloadListProps) {
  const styles = useStyles(createStyles)
  const kitWords = useWords(
    'downloadList',
    englishDownloadListWords,
    passedWords,
  )
  const isRightToLeft = useRightToLeft()
  const writeSize = passedWords?.formatBytes ?? writeBytes
  const words = {
    ...kitWords,
    formatBytes: function formatWholeSize(
      byteCount: number,
      locale: string | undefined,
    ) {
      return keepSizeTogether(writeSize(byteCount, locale), isRightToLeft)
    },
  }
  const overview = readDownloadsOverview(downloads)
  const headline = writeHeadline(overview, words)
  const [askedDownloads, setAskedDownloads] = useState<readonly Download[]>([])
  const [mostShown, setMostShown] = useState(ROWS_AT_ONCE)
  const shownDownloads = downloads.slice(0, mostShown)

  // Where the last press landed. Buttons change into others under a finger, and
  // rows slide, so the second tap of a double tap would do something else.
  const lastPress = useRef({ place: '', time: 0 })

  function isDoubleTap(place: string) {
    const time = Date.now()
    const isSamePlace = lastPress.current.place == place
    const isSoon = time - lastPress.current.time < DOUBLE_TAP_MILLISECONDS

    if (isSamePlace && isSoon) {
      return true
    }

    lastPress.current = { place, time }

    return false
  }

  const answers = { pause: onPause, continue: onContinue, retry: onRetry }

  // A button without an answer in your app would do nothing, so it isn't there.
  function readOfferedAction(download: Download) {
    const action = readDownloadAction(download)

    if (action == null || answers[action] == null) {
      return null
    }

    return action
  }

  function listOffered(action: DownloadAction) {
    return downloads.filter(function offersIt(download) {
      return readOfferedAction(download) == action
    })
  }

  // Each download is asked for once. The next change your app makes to it is a
  // new object, which can be pressed again.
  function ask(chosen: readonly Download[], action: DownloadAction) {
    const stillAsked = askedDownloads.filter(function isStillHere(download) {
      return downloads.includes(download)
    })
    const notAskedYet = chosen.filter(function isNew(download) {
      return stillAsked.includes(download) == false
    })

    setAskedDownloads([...stillAsked, ...notAskedYet])

    for (const download of notAskedYet) {
      answers[action]?.(download.id)
    }
  }

  let removeOnce: ((downloadId: string) => void) | undefined

  if (onRemove != null) {
    removeOnce = function removeUnlessDoubleTap(downloadId) {
      if (isDoubleTap('remove') == false) {
        onRemove(downloadId)
      }
    }
  }

  // One button for all of them. It offers to go on only when nothing runs.
  const pausable = listOffered('pause')
  const continuable = listOffered('continue')
  let actionForAll: 'pause' | 'continue' = 'pause'
  let labelForAll = words.pauseAll
  let chosenByAll = pausable

  if (pausable.length == 0) {
    actionForAll = 'continue'
    labelForAll = words.continueAll
    chosenByAll = continuable
  }

  const isAllAsked = chosenByAll.every(function isAsked(download) {
    return askedDownloads.includes(download)
  })

  let secondHeadline = ''

  if (overview.problemCount > 0 && overview.status != 'problem') {
    secondHeadline = words.problemCount(overview.problemCount)
  }

  // Spoken when the list as a whole changes, and not for every file of a long
  // queue. Nothing is spoken when the screen opens.
  const moment = `${overview.status} ${overview.problemCount}`
  const [spoken, setSpoken] = useState({ moment, words: '' })

  if (spoken.moment != moment) {
    let spokenWords = headline

    if (secondHeadline != '') {
      spokenWords = `${headline}, ${secondHeadline}`
    }

    setSpoken({ moment, words: spokenWords })
  }

  return (
    <Entrance preset={entrance} style={[styles.frame, style]}>
      <Announcement words={spoken.words} />

      <View style={styles.heading}>
        <View style={styles.headlines}>
          <Text style={styles.headline}>{headline}</Text>
          {secondHeadline != '' && (
            <Text style={styles.secondHeadline}>{secondHeadline}</Text>
          )}
          {overview.status == 'empty' && (
            <Text style={styles.note}>{words.emptyNote}</Text>
          )}
        </View>

        {chosenByAll.length > 1 && (
          <Button
            disabled={isAllAsked}
            entrance="none"
            label={labelForAll}
            size="sm"
            variant="secondary"
            onPress={function askForAll() {
              if (isDoubleTap('all') == false) {
                ask(chosenByAll, actionForAll)
              }
            }}
          />
        )}
      </View>

      {downloads.length > 0 && (
        <DownloadSpaceBar
          downloads={downloads}
          freeBytes={freeBytes}
          words={words}
        />
      )}

      {downloads.length > 0 && (
        <View role="list">
          {shownDownloads.map(function showDownload(download, position) {
            return (
              <DownloadRow
                key={download.id}
                action={readOfferedAction(download)}
                hasActionPlace={onPause != null || onContinue != null}
                download={download}
                isAsked={askedDownloads.includes(download)}
                isFirst={position == 0}
                words={words}
                onAction={function askForOne(asked, action) {
                  if (isDoubleTap(asked.id) == false) {
                    ask([asked], action)
                  }
                }}
                onOpen={onOpen}
                onRemove={removeOnce}
              />
            )
          })}
        </View>
      )}

      {downloads.length > mostShown && (
        <Button
          entrance="none"
          label={words.showMore}
          size="sm"
          variant="ghost"
          onPress={function showMoreRows() {
            setMostShown(mostShown + ROWS_AT_ONCE)
          }}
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
