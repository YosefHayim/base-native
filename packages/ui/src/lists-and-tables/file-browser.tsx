import { type ReactNode, useRef, useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { Button } from '../buttons/button'
import { SelectionBar } from '../buttons/selection-bar'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { Text } from '../design/text'
import { Announcement } from '../device/announcement'
import { Skeleton } from '../feedback/skeleton'
import { useWords } from '../hooks/use-words'
import type { IconName } from '../icons/icon'
import { readByteLabel } from '../media/file-upload'
import { CrossFade } from '../motion/cross-fade'
import { OrderBar, PathBar } from './file-browser-bars'
import {
  type EntryAnswers,
  EntryView,
  type FileLayout,
  type PressKind,
} from './file-browser-entry'
import { FolderPicture } from './file-browser-folder'
import {
  type BrowserEntry,
  type FileOrder,
  groupByFolder,
  isFolder,
  keepShownIds,
  listRange,
  orderEntries,
  readPath,
} from './file-browser-rules'
import {
  englishFileBrowserWords,
  type FileBrowserAllWords,
} from './file-browser-words'

export type { FileLayout } from './file-browser-entry'
export type { BrowserEntry, FileOrder } from './file-browser-rules'
export type { FileBrowserAllWords } from './file-browser-words'

export interface FileAction {
  id: string
  label: string
  icon: IconName
  variant?: 'default' | 'destructive'
  onPress: (entryIds: readonly string[]) => void
}

interface FileBrowserProps {
  // All of them in one list. Each says which folder it lies in.
  entries: readonly BrowserEntry[]
  onOpenFile?: (file: BrowserEntry) => void
  // What can be done with the chosen files.
  actions?: readonly FileAction[]
  onUpload?: (folderId: string | null) => void
  onUploadRetry?: (entryId: string) => void
  onUploadCancel?: (entryId: string) => void
  folderId?: string | null
  defaultFolderId?: string | null
  onFolderChange?: (folderId: string | null) => void
  layout?: FileLayout
  defaultLayout?: FileLayout
  onLayoutChange?: (layout: FileLayout) => void
  order?: FileOrder
  defaultOrder?: FileOrder
  onOrderChange?: (order: FileOrder) => void
  // How the open folder itself is doing.
  status?: 'ready' | 'loading' | 'failed'
  onRetry?: () => void
  words?: SomeWords<FileBrowserAllWords>
  style?: StyleProp<ViewStyle>
}

const NO_ACTIONS: readonly FileAction[] = []

export function FileBrowser({
  entries,
  onOpenFile,
  actions = NO_ACTIONS,
  onUpload,
  onUploadRetry,
  onUploadCancel,
  folderId: givenFolderId,
  defaultFolderId = null,
  onFolderChange,
  layout: givenLayout,
  defaultLayout = 'list',
  onLayoutChange,
  order: givenOrder,
  defaultOrder = 'name',
  onOrderChange,
  status = 'ready',
  onRetry,
  words: ownWords,
  style,
}: FileBrowserProps) {
  const looks = useLooks(describeLooks)
  const kitWords = useWords('fileBrowser', englishFileBrowserWords, ownWords)
  const formatBytes = ownWords?.formatBytes ?? readByteLabel
  const words = { ...kitWords, formatBytes }

  const [ownFolderId, setOwnFolderId] = useState(defaultFolderId)
  const [ownLayout, setOwnLayout] = useState(defaultLayout)
  const [ownOrder, setOwnOrder] = useState(defaultOrder)
  const [isChoosing, setIsChoosing] = useState(false)
  const [chosenIds, setChosenIds] = useState<readonly string[]>([])
  const [leftFolderId, setLeftFolderId] = useState<string | null>(null)
  const [mostShown, setMostShown] = useState(ENTRIES_AT_ONCE)
  const [columnCount, setColumnCount] = useState(3)
  const lastChosenId = useRef<string | null>(null)

  const layout = givenLayout ?? ownLayout
  const order = givenOrder ?? ownOrder
  let askedFolderId = ownFolderId

  // Null is the top, so only a missing one leaves the choice to the browser.
  if (givenFolderId !== undefined) {
    askedFolderId = givenFolderId
  }

  const path = readPath(entries, askedFolderId)
  // A folder that was deleted meanwhile leads back to the top.
  const folderId = path.at(-1)?.id ?? null
  const entriesByFolder = groupByFolder(entries)
  const inFolder = entriesByFolder.get(folderId) ?? []
  const orderedEntries = orderEntries(inFolder, order, entriesByFolder)
  const shownEntries = orderedEntries.slice(0, mostShown)
  const shownIds = keepShownIds(
    shownEntries.map(function readId(entry) {
      return entry.id
    }),
    shownEntries,
  )
  const keptIds = keepShownIds(chosenIds, orderedEntries)
  const canChoose = actions.length > 0

  function changeFolder(nextFolderId: string | null) {
    const pathIds = [null, ...path].map(function readId(folder) {
      return folder?.id ?? null
    })
    const placeInPath = pathIds.indexOf(nextFolderId)
    let nextLeftId: string | null = null

    // On the way back, the folder somebody was in is easy to find again.
    if (placeInPath >= 0) {
      nextLeftId = pathIds[placeInPath + 1] ?? null
    }

    setOwnFolderId(nextFolderId)
    setLeftFolderId(nextLeftId)
    setMostShown(ENTRIES_AT_ONCE)
    stopChoosing()
    onFolderChange?.(nextFolderId)
  }

  function changeLayout(nextLayout: FileLayout) {
    setOwnLayout(nextLayout)
    setLeftFolderId(null)
    onLayoutChange?.(nextLayout)
  }

  function changeOrder(nextOrder: FileOrder) {
    setOwnOrder(nextOrder)
    setLeftFolderId(null)
    onOrderChange?.(nextOrder)
  }

  function stopChoosing() {
    lastChosenId.current = null
    setChosenIds([])
    setIsChoosing(false)
  }

  function changeChoosing(isNowChoosing: boolean) {
    setLeftFolderId(null)

    if (isNowChoosing) {
      setIsChoosing(true)
      return
    }

    stopChoosing()
  }

  function chooseEntry(entry: BrowserEntry, pressKind: PressKind) {
    const rangeStart = lastChosenId.current

    lastChosenId.current = entry.id
    setIsChoosing(true)

    if (pressKind == 'range') {
      const rangeIds = listRange(shownIds, rangeStart, entry.id)

      setChosenIds([...new Set([...keptIds, ...rangeIds])])
      return
    }

    if (keptIds.includes(entry.id)) {
      setChosenIds(
        keptIds.filter(function isOther(chosenId) {
          return chosenId != entry.id
        }),
      )
      return
    }

    setChosenIds([...keptIds, entry.id])
  }

  function pressEntry(entry: BrowserEntry, pressKind: PressKind) {
    if (canChoose && (isChoosing || pressKind != 'plain')) {
      chooseEntry(entry, pressKind)
      return
    }

    if (isFolder(entry)) {
      changeFolder(entry.id)
      return
    }

    onOpenFile?.(entry)
  }

  function holdEntry(entry: BrowserEntry) {
    if (canChoose && isChoosing == false) {
      chooseEntry(entry, 'more')
    }
  }

  function uploadHere() {
    onUpload?.(folderId)
  }

  function showMore() {
    setMostShown(mostShown + ENTRIES_AT_ONCE)
  }

  function fitColumns(event: LayoutChangeEvent) {
    const { width } = event.nativeEvent.layout
    const fittingColumns = Math.floor(width / LEAST_TILE_WIDTH)

    setColumnCount(Math.max(fittingColumns, 2))
  }

  const answers: EntryAnswers = {
    onPress: pressEntry,
    onHold: holdEntry,
    onRetry: onUploadRetry,
    onCancel: onUploadCancel,
  }

  const barActions = actions.map(function toBarAction(action) {
    function runWithChosen() {
      action.onPress(keptIds)
      stopChoosing()
    }

    return { ...action, onPress: runWithChosen }
  })

  const openFolderName = path.at(-1)?.name ?? words.top
  const tileWidth = { width: `${100 / columnCount}%` } as const
  let view = `${folderId}-${layout}`
  let spokenFolder = `${openFolderName}, ${words.formatItems(inFolder.length)}`
  let uploadAnswer: (() => void) | undefined
  let choosingAnswer: ((isNowChoosing: boolean) => void) | null = null

  if (status != 'ready') {
    view = status
    spokenFolder = words.loading
  }

  if (status == 'failed') {
    spokenFolder = words.failedTitle
  }

  if (onUpload != null) {
    uploadAnswer = uploadHere
  }

  if (canChoose) {
    choosingAnswer = changeChoosing
  }

  return (
    <View style={[looks.browser, style]}>
      <Announcement words={spokenFolder} />

      <PathBar
        words={words}
        onFolderChange={changeFolder}
        onUpload={uploadAnswer}
        path={path}
      />

      <OrderBar
        choosing={isChoosing}
        words={words}
        layout={layout}
        onChoosingChange={choosingAnswer}
        onLayoutChange={changeLayout}
        onOrderChange={changeOrder}
        order={order}
      />

      <View onLayout={fitColumns}>
        <CrossFade name={view}>
          {status == 'loading' && <LoadingRows label={words.loading} />}

          {status == 'failed' && (
            <FolderNote title={words.failedTitle}>
              {onRetry != null && (
                <Button
                  entrance="none"
                  label={words.tryAgain}
                  onPress={onRetry}
                  size="sm"
                  variant="outline"
                />
              )}
            </FolderNote>
          )}

          {status == 'ready' && inFolder.length == 0 && (
            <FolderNote note={words.emptyNote} title={words.emptyTitle}>
              {onUpload != null && (
                <Button
                  entrance="none"
                  label={words.upload}
                  onPress={uploadHere}
                  size="sm"
                  variant="outline"
                />
              )}
            </FolderNote>
          )}

          {status == 'ready' && inFolder.length > 0 && (
            <View
              accessibilityRole="list"
              style={[looks.entries, layout == 'grid' && looks.grid]}
            >
              {shownEntries.map(function showEntry(entry) {
                return (
                  <View
                    key={entry.id}
                    role="listitem"
                    style={layout == 'grid' && tileWidth}
                  >
                    <EntryView
                      answers={answers}
                      choosing={isChoosing}
                      chosen={keptIds.includes(entry.id)}
                      entriesByFolder={entriesByFolder}
                      entry={entry}
                      justLeft={entry.id == leftFolderId}
                      words={words}
                      layout={layout}
                    />
                  </View>
                )
              })}
            </View>
          )}

          {status == 'ready' && orderedEntries.length > mostShown && (
            <View style={looks.more}>
              <Button
                entrance="none"
                label={words.more}
                onPress={showMore}
                size="sm"
                variant="ghost"
              />
            </View>
          )}
        </CrossFade>
      </View>

      {canChoose && (
        <SelectionBar
          actions={barActions}
          count={keptIds.length}
          words={{ selected: words.formatChosen }}
          onClear={stopChoosing}
          style={looks.selectionBar}
        />
      )}
    </View>
  )
}

interface FolderNoteProps {
  title: string
  note?: string
  children: ReactNode
}

function FolderNote({ title, note, children }: FolderNoteProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.note}>
      <FolderPicture papers={[]} width={72} />
      <View style={looks.noteWords}>
        <Text style={looks.noteTitle}>{title}</Text>
        {note != null && <Text style={looks.noteLine}>{note}</Text>}
      </View>
      {children}
    </View>
  )
}

interface LoadingRowsProps {
  label: string
}

function LoadingRows({ label }: LoadingRowsProps) {
  const looks = useLooks(describeLooks)

  return (
    <View accessibilityLabel={label} role="status" style={looks.entries}>
      {LOADING_ROWS.map(function showRow(nameWidth) {
        return (
          <View key={nameWidth} style={looks.loadingRow}>
            <Skeleton entrance="none" style={looks.loadingPicture} />
            <View style={looks.loadingWords}>
              <Skeleton
                entrance="none"
                style={[looks.loadingName, { width: nameWidth }]}
              />
              <Skeleton entrance="none" style={looks.loadingFacts} />
            </View>
          </View>
        )
      })}
    </View>
  )
}

const ENTRIES_AT_ONCE = 60
const LEAST_TILE_WIDTH = 92
const LOADING_ROWS = [148, 112, 170, 96] as const

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    browser: {
      width: '100%',
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    entries: {
      padding: 6,
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
    },
    more: {
      alignItems: 'center',
      paddingBottom: 12,
    },
    selectionBar: {
      minWidth: 0,
    },
    note: {
      minHeight: 220,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 14,
      padding: 24,
    },
    noteWords: {
      alignItems: 'center',
      gap: 4,
    },
    noteTitle: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      textAlign: 'center',
    },
    noteLine: {
      maxWidth: 240,
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 19,
      textAlign: 'center',
    },
    loadingRow: {
      minHeight: 60,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 10,
    },
    loadingPicture: {
      width: 40,
      height: 32,
      borderRadius: 6,
    },
    loadingWords: {
      flex: 1,
      gap: 7,
    },
    loadingName: {
      maxWidth: '100%',
      height: 11,
      borderRadius: 4,
    },
    loadingFacts: {
      width: 72,
      height: 9,
      borderRadius: 4,
    },
  })

  return looks
}

prepareLooks(describeLooks)
