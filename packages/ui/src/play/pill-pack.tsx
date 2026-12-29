import { type ComponentRef, useEffect, useRef, useState } from 'react'
import {
  I18nManager,
  type KeyDownEvent,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { useDirection } from '../design/direction'
import { Text } from '../design/text'
import { Announcement } from '../device/announcement'
import { useWords } from '../hooks/use-words'
import { Blister, DOME_GAP } from './pill-pack-blister'
import { FoilSurface } from './pill-pack-drawing'
import {
  canTakeDose,
  listPackRows,
  type PillDose,
  putDoseBack,
  readDoseLook,
  walkPack,
} from './pill-pack-rules'

export type { PillDose, PillDoseState, PillShape } from './pill-pack-rules'
export type PillPackSize = 'sm' | 'md' | 'lg'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    pillPack: PillPackWords
  }
}

interface PillPackWords {
  dueNow: string
  missed: string
  notYetDue: string
  taken: string
  putBack: string
}

const englishWords = {
  taken: 'taken',
  putBack: 'Put back',
  // Only heard, with a screen reader.
  dueNow: 'due now, not taken',
  missed: 'missed, not taken',
  notYetDue: 'not yet due',
}

interface PillPackProps {
  doses: readonly PillDose[]
  label: string
  value?: readonly string[]
  defaultValue?: readonly string[]
  onValueChange?: (takenIds: string[]) => void
  columns?: number
  size?: PillPackSize
  lockWaiting?: boolean
  undoSeconds?: number
  disabled?: boolean
  dueLabel?: string
  missedLabel?: string
  waitingLabel?: string
  takenLabel?: string
  putBackLabel?: string
  style?: StyleProp<ViewStyle>
}

const NOTHING_TAKEN: readonly string[] = []
const PACK_PADDING = 8
const DOME_WIDTHS = { sm: 36, md: 46, lg: 58 }

export function PillPack({
  doses,
  label,
  value,
  defaultValue = NOTHING_TAKEN,
  onValueChange,
  columns = 7,
  size = 'md',
  lockWaiting = true,
  undoSeconds = 8,
  disabled = false,
  dueLabel,
  missedLabel,
  waitingLabel,
  takenLabel,
  putBackLabel,
  style,
}: PillPackProps) {
  const looks = useLooks(describeLooks)
  const words = useWords('pillPack', englishWords, {
    dueNow: dueLabel,
    missed: missedLabel,
    notYetDue: waitingLabel,
    taken: takenLabel,
    putBack: putBackLabel,
  })
  const isRightToLeft = useIsRightToLeft()
  const [storedIds, setStoredIds] = useState(defaultValue)
  const [walkedId, setWalkedId] = useState<string>()
  const [justTakenId, setJustTakenId] = useState<string>()
  const [isUndoFocused, setIsUndoFocused] = useState(false)
  const blisterViews = useRef(new Map<string, ComponentRef<typeof View>>())

  const takenIds = value ?? storedIds
  const rows = listPackRows(doses, columns)
  const domeWidth = DOME_WIDTHS[size]
  const packWidth = columns * (domeWidth + DOME_GAP) + PACK_PADDING * 2

  const undoDose = doses.find(function isJustTaken(dose) {
    return dose.id == justTakenId && takenIds.includes(dose.id)
  })
  const walkedDose = doses.find(function isWalked(dose) {
    return dose.id == walkedId
  })
  const dueDose = doses.find(function isDue(dose) {
    return readDoseLook(dose, takenIds) == 'due'
  })
  const tabStopId = (walkedDose ?? dueDose ?? doses[0])?.id

  useEffect(
    function endUndo() {
      // The button never disappears from under a keyboard.
      if (justTakenId == null || isUndoFocused) {
        return
      }

      const undoTimer = setTimeout(function forgetTaken() {
        setJustTakenId(undefined)
      }, undoSeconds * 1000)

      return function stopWaiting() {
        clearTimeout(undoTimer)
      }
    },
    [justTakenId, isUndoFocused, undoSeconds],
  )

  function changeTaken(nextIds: string[]) {
    setStoredIds(nextIds)
    onValueChange?.(nextIds)
  }

  function takeDose(id: string) {
    if (undoSeconds > 0) {
      setJustTakenId(id)
    }

    changeTaken([...takenIds, id])
  }

  function putBack() {
    if (undoDose == null) {
      return
    }

    blisterViews.current.get(undoDose.id)?.focus()
    setIsUndoFocused(false)
    setJustTakenId(undefined)
    changeTaken(putDoseBack(takenIds, undoDose.id))
  }

  function walk(id: string, event: KeyDownEvent) {
    const nextIndex = walkPack({
      key: event.nativeEvent.key,
      index: doses.findIndex(function isPressed(dose) {
        return dose.id == id
      }),
      count: doses.length,
      columns,
      isRightToLeft,
    })

    if (nextIndex == null) {
      return
    }

    event.preventDefault()

    const nextDose = doses[nextIndex]

    if (nextDose != null) {
      blisterViews.current.get(nextDose.id)?.focus()
    }
  }

  function rememberBlister(id: string, view: ComponentRef<typeof View> | null) {
    if (view == null) {
      blisterViews.current.delete(id)
      return
    }

    blisterViews.current.set(id, view)
  }

  function noteUndoFocus() {
    setIsUndoFocused(true)
  }

  function noteUndoBlur() {
    setIsUndoFocused(false)
  }

  function nameDose(dose: PillDose) {
    const stateWords = {
      due: words.dueNow,
      missed: words.missed,
      waiting: words.notYetDue,
      taken: words.taken,
    }
    const look = readDoseLook(dose, takenIds)

    return `${dose.spokenLabel ?? dose.label}, ${stateWords[look]}`
  }

  function showDose(dose: PillDose) {
    const look = readDoseLook(dose, takenIds)

    return (
      <Blister
        domeWidth={domeWidth}
        dose={dose}
        key={dose.id}
        look={look}
        onFocus={setWalkedId}
        onMount={rememberBlister}
        onTake={takeDose}
        onWalk={walk}
        spokenName={nameDose(dose)}
        tabStop={dose.id == tabStopId}
        takeable={canTakeDose({ look, lockWaiting, disabled })}
      />
    )
  }

  let footWords = label
  let status = ''

  if (undoDose != null) {
    status = nameDose(undoDose)
    footWords = status
  }

  return (
    <View
      accessibilityLabel={label}
      role="group"
      style={[
        looks.pack,
        { maxWidth: packWidth },
        disabled && looks.disabled,
        style,
      ]}
    >
      <View style={looks.surface}>
        <FoilSurface />
      </View>

      {rows.map(function showRow(row, rowIndex) {
        const emptyPlaces = columns - row.length
        const emptyRoom = { flex: emptyPlaces }

        return (
          <View
            key={row[0]?.id}
            style={[looks.row, rowIndex > 0 && looks.perforated]}
          >
            {row.map(showDose)}

            {emptyPlaces > 0 && <View style={emptyRoom} />}
          </View>
        )
      })}

      <View style={[looks.foot, looks.perforated]}>
        <Text numberOfLines={2} style={looks.footWords}>
          {footWords}
        </Text>

        {undoDose != null && disabled == false && (
          <Pressable
            accessibilityRole="button"
            hitSlop={8}
            onBlur={noteUndoBlur}
            onFocus={noteUndoFocus}
            onPress={putBack}
            style={looks.undo}
          >
            <Text style={looks.undoWords}>{words.putBack}</Text>
          </Pressable>
        )}
      </View>

      <Announcement words={status} />
    </View>
  )
}

// A phone follows its own language, the web follows the DirectionProvider.
function useIsRightToLeft(): boolean {
  const direction = useDirection()

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    pack: {
      width: '100%',
      paddingTop: PACK_PADDING,
      paddingStart: PACK_PADDING,
      paddingEnd: PACK_PADDING,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
      boxShadow: FOIL_SHADOW,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    surface: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge - 1,
      borderCurve: 'continuous',
      pointerEvents: 'none',
    },
    row: {
      flexDirection: 'row',
      alignItems: 'flex-end',
      paddingTop: 2,
      paddingBottom: 2,
    },
    perforated: {
      borderTopWidth: 1,
      borderStyle: 'dashed',
      borderColor: design.switchTrack,
    },
    foot: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 12,
      paddingStart: 6,
      paddingEnd: 2,
    },
    footWords: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: 12,
      fontWeight: '500',
      lineHeight: 16,
    },
    undo: {
      minHeight: 30,
      justifyContent: 'center',
      paddingStart: 12,
      paddingEnd: 12,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
    },
    undoWords: {
      color: design.foreground,
      fontSize: 12,
      fontWeight: '600',
    },
  })

  return looks
}

// Shade is black in every design.
const FOIL_SHADOW =
  '0 1px 2px rgba(0, 0, 0, 0.1), 0 10px 24px -8px rgba(0, 0, 0, 0.18)'

prepareLooks(describeLooks)
