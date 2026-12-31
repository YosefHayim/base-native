import { type ReactNode, useState } from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  View,
  type ViewStyle,
} from 'react-native'
import type { SelectionBarAction } from '../../buttons/selection-bar/selection-bar'
import type { SomeWords } from '../../design/language'
import { Announcement } from '../../device/announcement'
import { useOwnValue } from '../../hooks/use-own-value'
import { useWords } from '../../hooks/use-words'
import type { IconName } from '../../icons/icon/icon'
import { readByteLabel } from '../../media/file-upload/file-upload'
import { CrossFade } from '../../motion/cross-fade'
import type { EntryAnswers, FileLayout, PressKind } from './entry'
import {
  type BrowserEntry,
  type EntriesByFolder,
  type FileOrder,
  groupByFolder,
  isFolder,
  keepShownIds,
  listRange,
  orderEntries,
  readPath,
} from './rules'
import { englishFileBrowserWords, type FileBrowserAllWords } from './words'

export interface FileAction {
  id: string
  label: string
  icon: IconName
  variant?: 'default' | 'destructive'
  onPress: (entryIds: readonly string[]) => void
}

export interface FileBrowserProps {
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

// Everything the browser shows, and what a press does with it.
export interface OpenBrowser {
  words: FileBrowserAllWords
  status: 'ready' | 'loading' | 'failed'
  // Changes when another folder or layout is shown, and fades.
  view: string
  path: readonly BrowserEntry[]
  layout: FileLayout
  order: FileOrder
  isEmptyFolder: boolean
  shownEntries: readonly BrowserEntry[]
  entriesByFolder: EntriesByFolder
  hasMore: boolean
  isChoosing: boolean
  chosenIds: readonly string[]
  // The folder somebody just came back from.
  leftFolderId: string | null
  canChoose: boolean
  columnCount: number
  answers: EntryAnswers
  barActions: readonly SelectionBarAction[]
  changeFolder: (folderId: string | null) => void
  changeLayout: (layout: FileLayout) => void
  changeOrder: (order: FileOrder) => void
  changeChoosing: ((isChoosing: boolean) => void) | null
  stopChoosing: () => void
  upload: (() => void) | undefined
  showMore: () => void
  fitColumns: (event: LayoutChangeEvent) => void
}

interface FileBrowserFrameProps extends FileBrowserProps {
  renderBrowser: (browser: OpenBrowser) => ReactNode
}

const NO_ACTIONS: readonly FileAction[] = []
const ENTRIES_AT_ONCE = 60
const LEAST_TILE_WIDTH = 92

export function FileBrowserFrame({
  entries,
  onOpenFile,
  actions = NO_ACTIONS,
  onUpload,
  onUploadRetry,
  onUploadCancel,
  folderId: passedFolderId,
  defaultFolderId = null,
  onFolderChange,
  layout: passedLayout,
  defaultLayout = 'list',
  onLayoutChange,
  order: passedOrder,
  defaultOrder = 'name',
  onOrderChange,
  status = 'ready',
  words: passedWords,
  style,
  renderBrowser,
}: FileBrowserFrameProps) {
  const kitWords = useWords('fileBrowser', englishFileBrowserWords, passedWords)
  const formatBytes = passedWords?.formatBytes ?? readByteLabel
  const words = { ...kitWords, formatBytes }

  const [askedFolderId, changeFolderId] = useOwnValue(
    passedFolderId,
    defaultFolderId,
    onFolderChange,
  )
  const [layout, setLayout] = useOwnValue(
    passedLayout,
    defaultLayout,
    onLayoutChange,
  )
  const [order, setOrder] = useOwnValue(
    passedOrder,
    defaultOrder,
    onOrderChange,
  )
  const [isChoosing, setIsChoosing] = useState(false)
  const [chosenIds, setChosenIds] = useState<readonly string[]>([])
  const [leftFolderId, setLeftFolderId] = useState<string | null>(null)
  const [mostShown, setMostShown] = useState(ENTRIES_AT_ONCE)
  const [columnCount, setColumnCount] = useState(3)
  // Where a range starts when Shift is held.
  const [lastChosenId, setLastChosenId] = useState<string | null>(null)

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

    setLeftFolderId(nextLeftId)
    setMostShown(ENTRIES_AT_ONCE)
    stopChoosing()
    changeFolderId(nextFolderId)
  }

  function changeLayout(nextLayout: FileLayout) {
    setLeftFolderId(null)
    setLayout(nextLayout)
  }

  function changeOrder(nextOrder: FileOrder) {
    setLeftFolderId(null)
    setOrder(nextOrder)
  }

  function stopChoosing() {
    setLastChosenId(null)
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
    const rangeStart = lastChosenId

    setLastChosenId(entry.id)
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

  const browser: OpenBrowser = {
    words,
    status,
    view,
    path,
    layout,
    order,
    isEmptyFolder: inFolder.length == 0,
    shownEntries,
    entriesByFolder,
    hasMore: orderedEntries.length > mostShown,
    isChoosing,
    chosenIds: keptIds,
    leftFolderId,
    canChoose,
    columnCount,
    answers,
    barActions,
    changeFolder,
    changeLayout,
    changeOrder,
    changeChoosing: choosingAnswer,
    stopChoosing,
    upload: uploadAnswer,
    showMore,
    fitColumns,
  }

  return (
    <View style={style}>
      <Announcement words={spokenFolder} />

      {renderBrowser(browser)}
    </View>
  )
}

interface FolderViewProps {
  browser: OpenBrowser
  children: ReactNode
}

// Measures how many tiles fit, and fades from one folder to the next.
export function FolderView({ browser, children }: FolderViewProps) {
  return (
    <View onLayout={browser.fitColumns}>
      <CrossFade name={browser.view}>{children}</CrossFade>
    </View>
  )
}

interface BoxProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function EntryList({ children, style }: BoxProps) {
  return (
    <View accessibilityRole="list" style={style}>
      {children}
    </View>
  )
}

export function EntryListItem({ children, style }: BoxProps) {
  return (
    <View role="listitem" style={style}>
      {children}
    </View>
  )
}

export function LoadingBox({
  label,
  children,
  style,
}: BoxProps & { label: string }) {
  return (
    <View accessibilityLabel={label} role="status" style={style}>
      {children}
    </View>
  )
}
