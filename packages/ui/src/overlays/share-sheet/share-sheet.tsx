import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native'

import { CopyButton } from '../../buttons/copy-button/copy-button'
import { drawInsideRing } from '../../design/inside-ring'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { useControlledOpen } from '../../hooks/use-controlled-open'
import { Icon } from '../../icons/icon/icon'
import { CheckIcon } from '../../icons/single/check-glyph'
import { PersonDrawing } from '../../people/person-drawing'
import { Text } from '../../words-and-labels/text/text'
import { Sheet, SheetContent } from '../sheet/sheet'
import {
  type SendState,
  ShareButton,
  type SharePanelProps,
  type SharePerson,
  ShareRowButton,
  type ShareSheetProps,
  ShareTileRow,
  useShareSending,
} from './parts'
import { readInitials, TILE_WIDTH } from './rules'

export type {
  ShareAction,
  SharePerson,
  ShareTarget,
} from './parts'

export function ShareSheet({
  open,
  defaultOpen = false,
  onOpenChange,
  style,
  ...panel
}: ShareSheetProps) {
  const styles = useStyles(createStyles)
  const window = useWindowDimensions()
  const { isOpen, changeOpen } = useControlledOpen(
    open,
    defaultOpen,
    onOpenChange,
  )

  const roomLook = { maxHeight: window.height * TALLEST_SHARE }

  return (
    <Sheet entrance="none" onOpenChange={changeOpen} open={isOpen}>
      <SheetContent label={panel.title} side="bottom" style={styles.sheet}>
        <ScrollView style={[styles.scroll, roomLook]}>
          <SharePanel {...panel} style={[styles.inSheet, style]} />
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
  words: passedWords,
  style,
}: SharePanelProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const sharing = useShareSending(passedWords)
  const { words, sendStates, sendOnce, readWords } = sharing

  function showPeople(tileWidth: number) {
    return people.map(function toTile(person) {
      const key = `person ${person.id}`

      function handlePress() {
        sendOnce({ key, name: person.name, send: person.onPress })
      }

      return (
        <Tile
          key={person.id}
          name={person.name}
          onPress={handlePress}
          picture={<Face person={person} />}
          state={sendStates[key]}
          stateWords={readWords(key, words.sent)}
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
          stateWords={readWords(key, words.sent)}
          width={tileWidth}
        />
      )
    })
  }

  const actionRows = actions.map(function toRow(action, position) {
    const key = `action ${action.id}`
    let iconInk = design.foreground

    // Only the icon is red: small red words are hard to read on a dark row.
    if (action.variant == 'destructive') {
      iconInk = design.destructiveInk
    }

    function handlePress() {
      sendOnce({ key, name: action.label, send: action.onPress })
    }

    return (
      <ShareRowButton
        key={action.id}
        onPress={handlePress}
        style={styles.action}
        pressedStyle={styles.pressed}
      >
        {position > 0 && <View style={styles.actionLine} />}
        <Text numberOfLines={1} style={styles.actionLabel}>
          {action.label}
        </Text>
        <Text style={styles.quiet}>{readWords(key, words.finished)}</Text>
        <Icon color={iconInk} height={18} name={action.icon} width={18} />
      </ShareRowButton>
    )
  })

  return (
    <View style={[styles.panel, style]}>
      <View style={styles.header}>
        {picture != null && <View style={styles.picture}>{picture}</View>}

        <View style={styles.titles}>
          <Text
            accessibilityRole="header"
            numberOfLines={2}
            style={styles.title}
          >
            {title}
          </Text>

          {description != null && (
            <Text numberOfLines={1} style={styles.quiet}>
              {description}
            </Text>
          )}
        </View>
      </View>

      {url != null && (
        <View style={styles.address}>
          <Text numberOfLines={1} style={styles.url}>
            {url.split('://').pop()}
          </Text>
          <CopyButton
            words={{ copied: words.copied }}
            entrance="none"
            label={words.copy}
            size="sm"
            text={url}
          />
        </View>
      )}

      {people.length > 0 && (
        <ShareTileRow
          tileCount={people.length}
          linesStyle={styles.lines}
          rowStyle={styles.row}
          tilesStyle={styles.tiles}
        >
          {showPeople}
        </ShareTileRow>
      )}

      {targets.length > 0 && (
        <ShareTileRow
          tileCount={targets.length}
          linesStyle={styles.lines}
          rowStyle={styles.row}
          tilesStyle={styles.tiles}
        >
          {showTargets}
        </ShareTileRow>
      )}

      {actions.length > 0 && <View style={styles.actions}>{actionRows}</View>}

      {sharing.announcement}
    </View>
  )
}

// Their picture, else their drawn face, else their initials.
function Face({ person }: { person: SharePerson }) {
  const styles = useStyles(createStyles)

  if (person.picture != null) {
    return person.picture
  }

  if (person.person != null) {
    return (
      <PersonDrawing
        name={person.name}
        person={person.person}
        size={FACE_SIDE}
      />
    )
  }

  return <Text style={styles.initials}>{readInitials(person.name)}</Text>
}

interface TileProps {
  name: string
  state: SendState | undefined
  stateWords: string
  width: number
  picture: React.ReactNode
  onPress: () => void
}

function Tile({ name, state, stateWords, width, picture, onPress }: TileProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isSent = state == 'sent'
  let face = picture

  if (state == 'sending') {
    face = <ActivityIndicator color={design.primaryInk} />
  }

  if (isSent) {
    face = <CheckIcon color={design.primaryForeground} height={24} width={24} />
  }

  return (
    <ShareButton
      name={name}
      state={state}
      stateWords={stateWords}
      width={width}
      onPress={onPress}
      style={styles.tile}
      pressedStyle={styles.pressedTile}
    >
      <View style={[styles.face, isSent && styles.sentFace]}>{face}</View>
      <Text numberOfLines={1} style={styles.name}>
        {name}
      </Text>
      <Text numberOfLines={1} style={styles.state}>
        {stateWords}
      </Text>
    </ShareButton>
  )
}

const TALLEST_SHARE = 0.85
const FACE_SIDE = 52
// The room beside a face, so that the first face starts where the words do.
const TILE_SIDE_ROOM = (TILE_WIDTH - FACE_SIDE) / 2

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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
      minHeight: 14,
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

  return styles
}

prepareStyles(createStyles)
