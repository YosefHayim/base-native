import { type ReactNode, useRef, useState } from 'react'
import {
  ActivityIndicator,
  type LayoutChangeEvent,
  Platform,
  Pressable,
  type PressableStateCallbackType,
  ScrollView,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import { CopyButton } from '../buttons/copy-button'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import type { SharedWords } from '../design/language'
import { Text } from '../design/text'
import { Announcement } from '../device/announcement'
import { useControlledOpen } from '../hooks/use-controlled-open'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { type DrawnPerson, PersonDrawing } from '../people/person-drawing'
import { pickTileWidth, readInitials, TILE_WIDTH } from './share-sheet-rules'
import { Sheet, SheetContent } from './sheet'

export interface SharePerson {
  id: string
  name: string
  picture?: ReactNode
  // Draws their face, as in Avatar, in place of the initials.
  person?: Partial<DrawnPerson> | undefined
  onPress?: () => unknown
}

export interface ShareTarget {
  id: string
  label: string
  icon: IconName
  onPress?: () => unknown
}

export interface ShareAction {
  id: string
  label: string
  icon: IconName
  variant?: 'default' | 'destructive'
  onPress?: () => unknown
}

interface ShareSheetWords
  extends Pick<SharedWords, 'copy' | 'copied' | 'tryAgain'> {
  sending: string
  sent: string
  finished: string
  sentTo: (name: string) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    shareSheet: ShareSheetWords
  }
}

const englishWords = {
  sending: 'Sending',
  sent: 'Sent',
  finished: 'Done',
  // Only heard, with a screen reader.
  sentTo(name: string) {
    return `Sent to ${name}`
  },
}

interface SharePanelProps {
  title: string
  url?: string
  description?: string
  picture?: ReactNode
  people?: readonly SharePerson[]
  targets?: readonly ShareTarget[]
  actions?: readonly ShareAction[]
  sendingLabel?: string
  sentLabel?: string
  doneLabel?: string
  failedLabel?: string
  copyLabel?: string
  copiedLabel?: string
  formatSent?: (name: string) => string
  style?: StyleProp<ViewStyle>
}

interface ShareSheetProps extends SharePanelProps {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}

type SendState = 'sending' | 'sent' | 'failed'

interface Sending {
  key: string
  name: string
  send: (() => unknown) | undefined
}

interface TileProps {
  name: string
  state: SendState | undefined
  stateWords: string
  width: number
  picture: ReactNode
  onPress: () => void
}

interface TileRowProps {
  tileCount: number
  children: (tileWidth: number) => ReactNode
}

export function ShareSheet({
  open,
  defaultOpen = false,
  onOpenChange,
  style,
  ...panel
}: ShareSheetProps) {
  const looks = useLooks(describeLooks)
  const window = useWindowDimensions()
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  const roomLook = { maxHeight: window.height * TALLEST_SHARE }

  return (
    <Sheet entrance="none" onOpenChange={changeOpen} open={isOpen}>
      <SheetContent label={panel.title} side="bottom" style={looks.sheet}>
        <ScrollView style={[looks.scroll, roomLook]}>
          <SharePanel {...panel} style={[looks.inSheet, style]} />
        </ScrollView>
      </SheetContent>
    </Sheet>
  )
}

// New content starts fresh: nothing shows as sent that the person didn't send.
export function SharePanel(props: SharePanelProps) {
  return <PanelBody key={`${props.title} ${props.url}`} {...props} />
}

function PanelBody({
  title,
  url,
  description,
  picture,
  people = [],
  targets = [],
  actions = [],
  sendingLabel,
  sentLabel,
  doneLabel,
  failedLabel,
  copyLabel,
  copiedLabel,
  formatSent,
  style,
}: SharePanelProps) {
  const words = useWords('shareSheet', englishWords, {
    sending: sendingLabel,
    sent: sentLabel,
    finished: doneLabel,
    tryAgain: failedLabel,
    copy: copyLabel,
    copied: copiedLabel,
    sentTo: formatSent,
  })
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const [sendStates, setSendStates] = useState<Record<string, SendState>>({})
  const [spokenWords, setSpokenWords] = useState('')
  const startedKeys = useRef(new Set<string>())

  function rememberState(key: string, state: SendState) {
    setSendStates(function addState(states) {
      return { ...states, [key]: state }
    })
  }

  async function sendOnce({ key, name, send }: Sending) {
    if (startedKeys.current.has(key)) {
      return
    }

    startedKeys.current.add(key)
    rememberState(key, 'sending')

    try {
      await send?.()
    } catch {
      startedKeys.current.delete(key)
      rememberState(key, 'failed')
      setSpokenWords(`${name}: ${words.tryAgain}`)
      return
    }

    rememberState(key, 'sent')
    setSpokenWords(words.sentTo(name))
  }

  function readWords(state: SendState | undefined, finishedLabel: string) {
    switch (state) {
      case 'sending':
        return words.sending

      case 'sent':
        return finishedLabel

      case 'failed':
        return words.tryAgain

      case undefined:
        return ''
    }
  }

  function showPeople(tileWidth: number) {
    return people.map(function toTile(person) {
      const key = `person ${person.id}`

      function handlePress() {
        sendOnce({ key, name: person.name, send: person.onPress })
      }

      let face = person.picture

      if (face == null) {
        face = <Text style={looks.initials}>{readInitials(person.name)}</Text>
      }

      if (person.picture == null && person.person != null) {
        face = (
          <PersonDrawing
            name={person.name}
            person={person.person}
            size={FACE_SIDE}
          />
        )
      }

      return (
        <Tile
          key={person.id}
          name={person.name}
          onPress={handlePress}
          picture={face}
          state={sendStates[key]}
          stateWords={readWords(sendStates[key], words.sent)}
          width={tileWidth}
        />
      )
    })
  }

  function showTargets(tileWidth: number) {
    return targets.map(function toTile(target) {
      const key = `target ${target.id}`

      function handlePress() {
        sendOnce({ key, name: target.label, send: target.onPress })
      }

      return (
        <Tile
          key={target.id}
          name={target.label}
          onPress={handlePress}
          picture={
            <Icon
              color={design.foreground}
              height={22}
              name={target.icon}
              width={22}
            />
          }
          state={sendStates[key]}
          stateWords={readWords(sendStates[key], words.sent)}
          width={tileWidth}
        />
      )
    })
  }

  const actionRows = actions.map(function toRow(action, position) {
    const key = `action ${action.id}`
    const stateWords = readWords(sendStates[key], words.finished)
    let iconInk = design.foreground

    // Only the icon is red: small red words are hard to read on a dark row.
    if (action.variant == 'destructive') {
      iconInk = design.destructiveInk
    }

    function handlePress() {
      sendOnce({ key, name: action.label, send: action.onPress })
    }

    function pickRowLook({ pressed }: PressableStateCallbackType) {
      return [looks.action, pressed && looks.pressed]
    }

    return (
      <Pressable
        accessibilityRole="button"
        key={action.id}
        onPress={handlePress}
        style={pickRowLook}
      >
        {position > 0 && <View style={looks.actionLine} />}
        <Text numberOfLines={1} style={looks.actionLabel}>
          {action.label}
        </Text>
        <Text style={looks.quiet}>{stateWords}</Text>
        <Icon color={iconInk} height={18} name={action.icon} width={18} />
      </Pressable>
    )
  })

  return (
    <View style={[looks.panel, style]}>
      <View style={looks.header}>
        {picture != null && <View style={looks.picture}>{picture}</View>}

        <View style={looks.titles}>
          <Text
            accessibilityRole="header"
            numberOfLines={2}
            style={looks.title}
          >
            {title}
          </Text>

          {description != null && (
            <Text numberOfLines={1} style={looks.quiet}>
              {description}
            </Text>
          )}
        </View>
      </View>

      {url != null && (
        <View style={looks.address}>
          <Text numberOfLines={1} style={looks.url}>
            {url.split('://').pop()}
          </Text>
          <CopyButton
            copiedLabel={words.copied}
            entrance="none"
            label={words.copy}
            size="sm"
            text={url}
          />
        </View>
      )}

      {people.length > 0 && (
        <TileRow tileCount={people.length}>{showPeople}</TileRow>
      )}

      {targets.length > 0 && (
        <TileRow tileCount={targets.length}>{showTargets}</TileRow>
      )}

      {actions.length > 0 && <View style={looks.actions}>{actionRows}</View>}

      <Announcement words={spokenWords} />
    </View>
  )
}

function TileRow({ tileCount, children }: TileRowProps) {
  const looks = useLooks(describeLooks)
  const [rowWidth, setRowWidth] = useState(0)
  const tileWidth = pickTileWidth({ rowWidth, tileCount })

  function rememberWidth(event: LayoutChangeEvent) {
    setRowWidth(event.nativeEvent.layout.width)
  }

  // A mouse can't swipe a row, so on the web the tiles go on in a second line.
  if (Platform.OS == 'web') {
    return <View style={looks.lines}>{children(TILE_WIDTH)}</View>
  }

  return (
    <ScrollView
      contentContainerStyle={looks.tiles}
      horizontal
      onLayout={rememberWidth}
      showsHorizontalScrollIndicator={false}
      style={looks.row}
    >
      {children(tileWidth)}
    </ScrollView>
  )
}

function Tile({ name, state, stateWords, width, picture, onPress }: TileProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const isSent = state == 'sent'
  let face = picture

  if (state == 'sending') {
    face = <ActivityIndicator color={design.primaryInk} />
  }

  if (isSent) {
    face = (
      <Icon
        color={design.primaryForeground}
        height={24}
        name="check"
        width={24}
      />
    )
  }

  function pickTileLook({ pressed }: PressableStateCallbackType) {
    return [looks.tile, { width }, pressed && looks.pressedTile]
  }

  let spokenName = name

  if (stateWords != '') {
    spokenName = `${name}, ${stateWords}`
  }

  return (
    <Pressable
      accessibilityLabel={spokenName}
      accessibilityRole="button"
      accessibilityState={{ busy: state == 'sending', disabled: isSent }}
      onPress={onPress}
      style={pickTileLook}
    >
      <View style={[looks.face, isSent && looks.sentFace]}>{face}</View>
      <Text numberOfLines={1} style={looks.name}>
        {name}
      </Text>
      <Text numberOfLines={1} style={looks.state}>
        {stateWords}
      </Text>
    </Pressable>
  )
}

const TALLEST_SHARE = 0.85
const FACE_SIDE = 52
// The room beside a face, so that the first face starts where the words do.
const TILE_SIDE_ROOM = (TILE_WIDTH - FACE_SIDE) / 2

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    sheet: {
      paddingStart: 0,
      paddingEnd: 0,
    },
    scroll: {
      // The picture's middle lines up with the middle of the sheet's cross.
      marginTop: (design.controlHeightSmall - FACE_SIDE) / 2,
    },
    inSheet: {
      paddingStart: design.dialogPadding,
      paddingEnd: design.dialogPadding,
    },
    panel: {
      gap: design.dialogGap,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      // A title without a picture still stands beside the sheet's cross.
      minHeight: FACE_SIDE,
      gap: 12,
      // Room for the sheet's cross.
      paddingEnd: design.controlHeight,
    },
    picture: {
      width: FACE_SIDE,
      height: FACE_SIDE,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusLarge,
      backgroundColor: design.secondary,
    },
    titles: {
      flex: 1,
      gap: 2,
    },
    title: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
      letterSpacing: -0.3,
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: 13,
    },
    address: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingStart: 12,
      paddingEnd: 4,
      paddingTop: 4,
      paddingBottom: 4,
      borderRadius: design.radiusLarge,
      backgroundColor: design.secondary,
    },
    url: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: 13,
    },
    lines: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      rowGap: 8,
      marginStart: -TILE_SIDE_ROOM,
      marginEnd: -TILE_SIDE_ROOM,
    },
    row: {
      marginStart: -TILE_SIDE_ROOM,
      marginEnd: -design.dialogPadding,
      flexGrow: 0,
    },
    tiles: {
      paddingBottom: 4,
    },
    tile: {
      alignItems: 'center',
      gap: 4,
      paddingTop: 2,
    },
    pressedTile: {
      transform: [{ scale: 0.95 }],
    },
    face: {
      width: FACE_SIDE,
      height: FACE_SIDE,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: FACE_SIDE / 2,
      backgroundColor: design.secondary,
    },
    sentFace: {
      backgroundColor: design.primary,
    },
    initials: {
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
    },
    name: {
      maxWidth: '100%',
      color: design.foreground,
      fontSize: 12,
    },
    state: {
      height: 14,
      color: design.mutedForeground,
      fontSize: 11,
    },
    actions: {
      overflow: 'hidden',
      borderRadius: design.radiusLarge,
      backgroundColor: design.secondary,
    },
    action: {
      minHeight: design.controlHeight + 10,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingStart: 14,
      paddingEnd: 14,
      ...drawInsideRing(design.radiusLarge),
    },
    // Apart from the row, so the round corners of its ring don't bend it.
    actionLine: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      height: 1,
      backgroundColor: design.border,
    },
    pressed: {
      backgroundColor: design.secondaryPressed,
    },
    actionLabel: {
      flex: 1,
      color: design.foreground,
      fontSize: design.bodySize,
    },
  })

  return looks
}

prepareLooks(describeLooks)
