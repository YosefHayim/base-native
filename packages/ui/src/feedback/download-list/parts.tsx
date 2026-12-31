// How a download list works. How it looks is in download-list.tsx, and a row and
// the space bar are drawn in download-list-row.tsx and download-list-space.tsx.
import { useRef, useState } from 'react'
import { type StyleProp, View, type ViewStyle } from 'react-native'

import type { SomeWords } from '../design/language'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import { DownloadRow } from './download-list-row'
import {
  type Download,
  type DownloadAction,
  readDownloadAction,
  readDownloadsOverview,
  writeBytes,
} from './download-list-rules'
import {
  type DownloadListAllWords,
  englishDownloadListWords,
  keepSizeTogether,
  writeHeadline,
} from './download-list-words'

export interface DownloadListProps {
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

// Where the last press landed. Buttons change into others under a finger, and
// rows slide, so the second tap of a double tap would do something else.
function useDoubleTapGuard() {
  const lastPress = useRef({ place: '', time: 0 })

  return function isDoubleTap(place: string) {
    const time = Date.now()
    const isSamePlace = lastPress.current.place == place
    const isSoon = time - lastPress.current.time < DOUBLE_TAP_MILLISECONDS

    if (isSamePlace && isSoon) {
      return true
    }

    lastPress.current = { place, time }

    return false
  }
}

export function useDownloadList({
  downloads,
  onPause,
  onContinue,
  onRetry,
  onRemove,
  onOpen,
  words: passedWords,
}: DownloadListProps) {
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

  const isDoubleTap = useDoubleTapGuard()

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

  function askForAll() {
    if (isDoubleTap('all') == false) {
      ask(chosenByAll, actionForAll)
    }
  }

  function askForOne(asked: Download, action: DownloadAction) {
    if (isDoubleTap(asked.id) == false) {
      ask([asked], action)
    }
  }

  function showMore() {
    setMostShown(mostShown + ROWS_AT_ONCE)
  }

  return {
    words,
    headline,
    secondHeadline,
    spokenWords: spoken.words,
    isEmpty: overview.status == 'empty',
    hasButtonForAll: chosenByAll.length > 1,
    labelForAll,
    isAllAsked,
    askForAll,
    hasMore: downloads.length > mostShown,
    showMore,
    rows: shownDownloads.map(function describeRow(download, position) {
      return {
        download,
        words,
        action: readOfferedAction(download),
        hasActionPlace: onPause != null || onContinue != null,
        isAsked: askedDownloads.includes(download),
        isFirst: position == 0,
        onAction: askForOne,
        onOpen,
        onRemove: removeOnce,
      }
    }),
  }
}

export function DownloadRows({
  list,
}: {
  list: ReturnType<typeof useDownloadList>
}) {
  return (
    <View role="list">
      {list.rows.map(function showRow(row) {
        return <DownloadRow key={row.download.id} {...row} />
      })}
    </View>
  )
}
