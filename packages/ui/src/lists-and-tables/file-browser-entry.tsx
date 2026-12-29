import { useEffect, useRef, useState } from 'react'
import {
  type GestureResponderEvent,
  Platform,
  Pressable,
  type PressableInstance,
  type PressableStateCallbackType,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Progress } from '../feedback/progress'
import { CheckMark } from '../icons/check-mark'
import { Icon } from '../icons/icon'
import { Text } from '../words-and-labels/text'
import { FilePicture, FolderPicture } from './file-browser-folder'
import {
  type BrowserEntry,
  type EntriesByFolder,
  isFolder,
  pickPeekingFiles,
} from './file-browser-rules'
import type { FileBrowserAllWords } from './file-browser-words'

export type FileLayout = 'list' | 'grid'

// Shift chooses everything between, Control or Command one more.
export type PressKind = 'plain' | 'range' | 'more'

export interface EntryAnswers {
  onPress: (entry: BrowserEntry, pressKind: PressKind) => void
  onHold: (entry: BrowserEntry) => void
  onRetry: ((entryId: string) => void) | undefined
  onCancel: ((entryId: string) => void) | undefined
}

interface EntryViewProps {
  entry: BrowserEntry
  entriesByFolder: EntriesByFolder
  layout: FileLayout
  words: FileBrowserAllWords
  chosen: boolean
  // Whether a press chooses instead of opening.
  choosing: boolean
  // The folder somebody just came back from.
  justLeft: boolean
  answers: EntryAnswers
}

export function EntryView({
  entry,
  entriesByFolder,
  layout,
  words,
  chosen,
  choosing,
  justLeft,
  answers,
}: EntryViewProps) {
  const looks = useLooks(describeLooks)
  const pressRef = useRef<PressableInstance | null>(null)
  const [isTouched, setIsTouched] = useState(false)
  const isUploaded = entry.status == null
  const isGrid = layout == 'grid'
  const canBeChosen = choosing && isUploaded

  // Somebody with a keyboard goes on where they left off.
  useEffect(
    function returnFocus() {
      if (justLeft && Platform.OS == 'web') {
        pressRef.current?.focus()
      }
    },
    [justLeft],
  )

  function handlePress(event: GestureResponderEvent) {
    if (isUploaded) {
      answers.onPress(entry, readPressKind(event.nativeEvent))
    }
  }

  function handleHold() {
    if (isUploaded) {
      answers.onHold(entry)
    }
  }

  function startTouch() {
    setIsTouched(true)
  }

  function endTouch() {
    setIsTouched(false)
  }

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [
      looks.press,
      isGrid && looks.tile,
      isGrid == false && looks.row,
      (justLeft || pressed) && looks.marked,
      chosen && looks.chosen,
    ]
  }

  const facts = listFacts({ entry, entriesByFolder, words })
  const allFacts = facts.join(' · ')
  let shownFacts: string | undefined = allFacts
  let pictureWidth = 40
  let nameLines = 1
  let wordsLook: ViewStyle = looks.rowWords

  // Under a picture there is room for one. A screen reader still hears all.
  if (isGrid) {
    shownFacts = facts[0]
    wordsLook = looks.tileWords
    pictureWidth = TILE_PICTURE
  }

  // The line of an upload takes the room of a second line of words.
  if (isGrid && isUploaded) {
    nameLines = 2
  }

  const picture = (
    <View style={isUploaded == false && looks.waiting}>
      {isFolder(entry) && (
        <FolderPicture
          lifted={isTouched}
          papers={pickPeekingFiles(entry, entriesByFolder)}
          width={pictureWidth}
        />
      )}
      {isFolder(entry) == false && (
        <FilePicture file={entry} width={pictureWidth} />
      )}
    </View>
  )

  return (
    <View style={isGrid == false && looks.rowFrame}>
      <Pressable
        accessibilityLabel={`${entry.name}, ${allFacts}`}
        accessibilityRole={pickRole(canBeChosen)}
        accessibilityState={{ checked: canBeChosen && chosen }}
        aria-checked={readChecked(canBeChosen, chosen)}
        delayLongPress={320}
        onHoverIn={startTouch}
        onHoverOut={endTouch}
        onLongPress={handleHold}
        onPress={handlePress}
        onPressIn={startTouch}
        onPressOut={endTouch}
        ref={pressRef}
        style={pickLook}
      >
        {picture}

        <View style={wordsLook}>
          <Text
            numberOfLines={nameLines}
            style={[looks.name, isGrid && looks.centered]}
          >
            {entry.name}
          </Text>
          <Text
            numberOfLines={1}
            style={[looks.description, isGrid && looks.centered]}
          >
            {shownFacts}
          </Text>

          {entry.status == 'uploading' && (
            <Progress
              entrance="none"
              style={looks.progress}
              value={entry.progress ?? 0}
            />
          )}
        </View>

        {canBeChosen && (
          <View style={isGrid && looks.tileCheck}>
            <ChosenCheck chosen={chosen} />
          </View>
        )}
      </Pressable>

      {isUploaded == false && (
        <UploadButtons
          answers={answers}
          entry={entry}
          isGrid={isGrid}
          words={words}
        />
      )}
    </View>
  )
}

interface UploadButtonsProps {
  entry: BrowserEntry
  words: FileBrowserAllWords
  isGrid: boolean
  answers: EntryAnswers
}

function UploadButtons({ entry, words, isGrid, answers }: UploadButtonsProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  function retry() {
    answers.onRetry?.(entry.id)
  }

  function cancel() {
    answers.onCancel?.(entry.id)
  }

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [looks.uploadButton, pressed && looks.uploadButtonPressed]
  }

  let iconSide = 18

  if (isGrid) {
    iconSide = 13
  }

  return (
    <View
      pointerEvents="box-none"
      style={[
        isGrid && looks.tileButtons,
        isGrid == false && looks.uploadButtons,
      ]}
    >
      {entry.status == 'failed' && answers.onRetry != null && (
        <View style={isGrid && looks.tileRetry}>
          <Pressable
            accessibilityLabel={`${words.tryAgain}: ${entry.name}`}
            accessibilityRole="button"
            onPress={retry}
            style={pickLook}
          >
            <View style={isGrid && looks.cornerPlate}>
              <Icon
                color={design.foreground}
                height={iconSide}
                name="refresh"
                width={iconSide}
              />
            </View>
          </Pressable>
        </View>
      )}

      {answers.onCancel != null && (
        <View style={isGrid && looks.tileCancel}>
          <Pressable
            accessibilityLabel={`${words.cancel}: ${entry.name}`}
            accessibilityRole="button"
            onPress={cancel}
            style={pickLook}
          >
            <View style={isGrid && looks.cornerPlate}>
              <Icon
                color={design.mutedForeground}
                height={iconSide}
                name="close"
                width={iconSide}
              />
            </View>
          </Pressable>
        </View>
      )}
    </View>
  )
}

interface ChosenCheckProps {
  chosen: boolean
}

function ChosenCheck({ chosen }: ChosenCheckProps) {
  const looks = useLooks(describeLooks)
  const design = useDesign()

  return (
    <View style={[looks.check, chosen && looks.checkChosen]}>
      {chosen && <CheckMark color={design.primaryForeground} />}
    </View>
  )
}

interface EntryFacts {
  entry: BrowserEntry
  entriesByFolder: EntriesByFolder
  words: FileBrowserAllWords
}

function listFacts({ entry, entriesByFolder, words }: EntryFacts) {
  const facts: string[] = []

  if (entry.status == 'failed') {
    return [words.uploadFailed]
  }

  if (entry.status == 'uploading') {
    const progress = Math.round(entry.progress ?? 0)

    return [`${words.uploading} ${progress}%`]
  }

  if (isFolder(entry)) {
    const inside = entriesByFolder.get(entry.id) ?? []

    facts.push(words.formatItems(inside.length))
  }

  if (entry.byteCount != null) {
    facts.push(words.formatBytes(entry.byteCount))
  }

  if (entry.changedLabel != null) {
    facts.push(entry.changedLabel)
  }

  return facts
}

function readPressKind(pressEvent: object): PressKind {
  if ('shiftKey' in pressEvent && pressEvent.shiftKey == true) {
    return 'range'
  }

  const hasControl = 'ctrlKey' in pressEvent && pressEvent.ctrlKey == true
  const hasCommand = 'metaKey' in pressEvent && pressEvent.metaKey == true

  if (hasControl || hasCommand) {
    return 'more'
  }

  return 'plain'
}

function pickRole(canBeChosen: boolean) {
  if (canBeChosen) {
    return 'checkbox'
  }

  return 'button'
}

function readChecked(canBeChosen: boolean, isChosen: boolean) {
  if (canBeChosen) {
    return isChosen
  }

  return undefined
}

const ROW_HEIGHT = 60
const TOUCH_SIDE = 44
const TILE_PICTURE = 76
const TILE_TOP = 12
const CORNER_REACH = 18
const NAME_LINE = 18

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    rowFrame: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    press: {
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      userSelect: 'none',
    },
    row: {
      flex: 1,
      minWidth: 0,
      minHeight: ROW_HEIGHT,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 10,
      paddingVertical: 8,
    },
    tile: {
      alignItems: 'center',
      gap: 8,
      paddingHorizontal: 4,
      paddingTop: TILE_TOP,
      paddingBottom: 6,
    },
    marked: {
      backgroundColor: design.accent,
    },
    chosen: {
      backgroundColor: design.secondary,
    },
    waiting: {
      opacity: 0.55,
    },
    rowWords: {
      flex: 1,
      minWidth: 0,
    },
    // Room for a long name and one fact, so all rows are equally high.
    tileWords: {
      width: '100%',
      minHeight: NAME_LINE * 3,
    },
    centered: {
      textAlign: 'center',
    },
    name: {
      color: design.foreground,
      fontSize: 14,
      fontWeight: '500',
      lineHeight: NAME_LINE,
      letterSpacing: -0.1,
    },
    description: {
      color: design.mutedForeground,
      fontSize: 12,
      lineHeight: 18,
      fontVariant: ['tabular-nums'],
    },
    progress: {
      height: 3,
      marginTop: 4,
    },
    check: {
      width: 22,
      height: 22,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: design.emptyControl,
      borderRadius: 11,
      backgroundColor: design.background,
    },
    checkChosen: {
      borderColor: design.chosenControl,
      backgroundColor: design.primary,
    },
    tileCheck: {
      position: 'absolute',
      top: 6,
      end: 6,
    },
    uploadButtons: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
    },
    // As large as the picture under it, so the buttons sit on its corners.
    tileButtons: {
      position: 'absolute',
      top: TILE_TOP,
      width: TILE_PICTURE,
      alignSelf: 'center',
    },
    tileCancel: {
      position: 'absolute',
      top: -CORNER_REACH,
      end: -CORNER_REACH,
    },
    tileRetry: {
      position: 'absolute',
      top: -CORNER_REACH,
      start: -CORNER_REACH,
    },
    cornerPlate: {
      width: 24,
      height: 24,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: 12,
      backgroundColor: design.background,
    },
    uploadButton: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
    },
    uploadButtonPressed: {
      opacity: 0.55,
    },
  })

  return looks
}

prepareLooks(describeLooks)
