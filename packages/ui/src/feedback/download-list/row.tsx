import type { ReactNode } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { useLocale } from '../../design/locale'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { FileIcon } from '../../icons/file-icon/file-icon'
import { Icon, type IconName } from '../../icons/icon/icon'
import { CloseIcon } from '../../icons/single/close-glyph'
import { EndlessMove } from '../../motion/endless-move/endless-move'
import type { MoveStop } from '../../motion/endless-move/stops'
import { Text } from '../../words-and-labels/text/text'
import { Progress } from '../progress/progress'
import {
  type Download,
  type DownloadAction,
  goesOn,
  readDownloadPercent,
} from './rules'
import {
  type DownloadListAllWords,
  writeActionLabel,
  writeAmount,
  writeReason,
} from './words'

interface DownloadRowProps {
  download: Download
  words: DownloadListAllWords
  // Null when there is nothing to do, or when your app doesn't offer it.
  action: DownloadAction | null
  // Whether a file on its way keeps the place of the button free, so that all
  // the lines in the list end below each other.
  hasActionPlace: boolean
  // Your app has heard the press and hasn't answered yet.
  isAsked: boolean
  isFirst: boolean
  onAction: (download: Download, action: DownloadAction) => void
  onOpen: ((downloadId: string) => void) | undefined
  onRemove: ((downloadId: string) => void) | undefined
}

export function DownloadRow({
  download,
  words,
  action,
  hasActionPlace,
  isAsked,
  isFirst,
  onAction,
  onOpen,
  onRemove,
}: DownloadRowProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <View
      role="listitem"
      style={[styles.row, isFirst == false && styles.later]}
    >
      <OpenArea download={download} words={words} onOpen={onOpen}>
        {download.kind != null && (
          <View aria-hidden>
            <FileIcon entrance="none" kind={download.kind} />
          </View>
        )}
        <DownloadWords download={download} words={words} />
      </OpenArea>

      {action != null && (
        <Pressable
          accessibilityLabel={`${writeActionLabel(action, words)}, ${download.title}`}
          accessibilityRole="button"
          aria-disabled={isAsked}
          disabled={isAsked}
          style={styles.press}
          onPress={function askForAction() {
            onAction(download, action)
          }}
        >
          {function drawPlate({ pressed }: PressableStateCallbackType) {
            return (
              <View
                style={[
                  styles.plate,
                  pressed && styles.pressedPlate,
                  isAsked && styles.asked,
                ]}
              >
                <Icon
                  color="foreground"
                  name={pickActionIcon(download, action)}
                  width={ACTION_ICON_SIDE}
                />
              </View>
            )
          }}
        </Pressable>
      )}

      {action == null && hasActionPlace && goesOn(download) && (
        <View style={styles.press} />
      )}

      {onRemove != null && (
        <Pressable
          accessibilityLabel={`${words.remove}, ${download.title}`}
          accessibilityRole="button"
          style={function pickRemoveLook({ pressed }) {
            return [styles.press, styles.remove, pressed && styles.asked]
          }}
          onPress={function removeDownload() {
            onRemove(download.id)
          }}
        >
          <CloseIcon color={design.mutedForeground} width={16} />
        </Pressable>
      )}
    </View>
  )
}

interface OpenAreaProps {
  download: Download
  words: DownloadListAllWords
  onOpen: ((downloadId: string) => void) | undefined
  children: ReactNode
}

// Only a file that is here can be opened.
function OpenArea({ download, words, onOpen, children }: OpenAreaProps) {
  const styles = useStyles(createStyles)
  const locale = useLocale()

  if (onOpen == null || download.state != 'done') {
    return <View style={styles.open}>{children}</View>
  }

  // The label takes the place of the words inside, so it says the size as well.
  const amount = writeAmount(download, words, locale)

  return (
    <Pressable
      accessibilityLabel={`${words.open}, ${download.title}, ${amount}`}
      accessibilityRole="button"
      style={function pickOpenLook({ pressed }) {
        return [styles.open, pressed && styles.asked]
      }}
      onPress={function openFile() {
        onOpen(download.id)
      }}
    >
      {children}
    </Pressable>
  )
}

interface DownloadWordsProps {
  download: Download
  words: DownloadListAllWords
}

function DownloadWords({ download, words }: DownloadWordsProps) {
  const styles = useStyles(createStyles)
  const locale = useLocale()
  const reason = writeReason(download, words)
  const amount = writeAmount(download, words, locale)
  const hasFailed = download.state == 'failed'

  return (
    <View style={styles.words}>
      <Text numberOfLines={2} style={styles.title}>
        {download.title}
      </Text>

      <View style={styles.status}>
        {reason != '' && (
          <Text style={[styles.detail, hasFailed && styles.failed]}>
            {reason}
          </Text>
        )}
        {amount != '' && <Text style={styles.detail}>{amount}</Text>}
      </View>

      {goesOn(download) && <DownloadProgress download={download} />}
    </View>
  )
}

function DownloadProgress({ download }: { download: Download }) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const isRightToLeft = useRightToLeft()
  const percent = readDownloadPercent(download)
  let wander = wanderToTheRight

  if (isRightToLeft) {
    wander = wanderToTheLeft
  }

  if (percent != null) {
    return (
      <Progress
        entrance="none"
        label={download.title}
        style={styles.progress}
        value={percent}
      />
    )
  }

  // A sliver that wanders says "going on" without claiming how far. Standing
  // still it would look like a third of the file, so then it isn't there.
  return (
    <View
      accessibilityLabel={download.title}
      accessibilityRole="progressbar"
      style={[styles.progress, styles.unknownTrack]}
    >
      {download.state == 'downloading' && isMotionReduced == false && (
        <EndlessMove stops={wander} style={styles.sliver} />
      )}
    </View>
  )
}

// In shares of the sliver, which is a third of the track.
const wanderToTheRight: MoveStop[] = [
  { translateXPercent: 0 },
  { translateXPercent: 200, milliseconds: 1100, curve: 'easeInOut' },
  { translateXPercent: 0, milliseconds: 1100, curve: 'easeInOut' },
]

const wanderToTheLeft: MoveStop[] = [
  { translateXPercent: 0 },
  { translateXPercent: -200, milliseconds: 1100, curve: 'easeInOut' },
  { translateXPercent: 0, milliseconds: 1100, curve: 'easeInOut' },
]

function pickActionIcon(download: Download, action: DownloadAction): IconName {
  if (download.state == 'missing') {
    return 'download'
  }

  switch (action) {
    case 'pause':
      return 'pause'

    case 'continue':
      return 'play'

    case 'retry':
      return 'refresh'
  }
}

const PLATE_SIDE = 34
const ACTION_ICON_SIDE = 16

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: 68,
      paddingVertical: 10,
    },
    later: {
      borderTopWidth: 1,
      borderColor: design.border,
    },
    open: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      minHeight: TOUCH_SIDE,
      paddingEnd: 8,
    },
    words: {
      flex: 1,
      minWidth: 0,
      gap: 2,
    },
    title: {
      color: design.foreground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize + 6,
      fontWeight: '500',
    },
    status: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: 8,
    },
    detail: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
      fontVariant: ['tabular-nums'],
    },
    failed: {
      color: design.destructiveInk,
    },
    progress: {
      height: 4,
      marginTop: 6,
    },
    unknownTrack: {
      overflow: 'hidden',
      alignItems: 'flex-start',
      borderRadius: 2,
      backgroundColor: design.secondary,
    },
    sliver: {
      width: '33.3%',
      height: '100%',
      borderRadius: 2,
      backgroundColor: design.primary,
    },
    press: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    plate: {
      width: PLATE_SIDE,
      height: PLATE_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: PLATE_SIDE / 2,
      backgroundColor: design.secondary,
    },
    pressedPlate: {
      backgroundColor: design.secondaryPressed,
    },
    asked: {
      opacity: design.disabledOpacity,
    },
    // The cross stands at the edge of the list, and its press area beyond it.
    remove: {
      marginEnd: -14,
    },
  })

  return styles
}

prepareStyles(createStyles)
