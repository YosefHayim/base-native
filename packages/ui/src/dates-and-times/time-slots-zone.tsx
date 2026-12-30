import { useRef, useState } from 'react'
import { Pressable, StyleSheet, View, type ViewInstance } from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { CheckMark } from '../icons/check-mark'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { GlobeIcon } from '../icons/single/globe-glyph'
import { FloatingPanel } from '../overlays/floating-panel'
import { describePanelLooks } from '../overlays/panel-looks'
import { PanelRow } from '../overlays/panel-row'
import { Text } from '../words-and-labels/text'
import { type TimeFormat, writeTime } from './time-picker-words'
import { placeSlots, type TimeSlot } from './time-slots-rules'
import type { TimeSlotsWords } from './time-slots-words'

export interface SlotTimeZone {
  // Such as Europe/Lisbon.
  id: string
  // Such as Lisbon.
  name: string
}

interface TimeSlotsZoneProps {
  timeZones: readonly SlotTimeZone[]
  shownZone: SlotTimeZone
  // This one stands behind every place, so the difference is seen at once.
  exampleSlot: TimeSlot | null
  format: TimeFormat
  words: TimeSlotsWords
  onChoose: (id: string) => void
}

// Says where the times are from. With more than one place it opens a list.
export function TimeSlotsZone({
  timeZones,
  shownZone,
  exampleSlot,
  format,
  words,
  onChoose,
}: TimeSlotsZoneProps) {
  const styles = useStyles(createStyles)
  const panel = useStyles(describePanelLooks)
  const design = useDesign()
  const button = useRef<ViewInstance>(null)
  const [isOpen, setIsOpen] = useState(false)
  const line = words.timesIn.replace('{place}', shownZone.name)

  function close() {
    setIsOpen(false)
  }

  function showZone(zone: SlotTimeZone) {
    const isChosen = zone.id == shownZone.id
    let time = ''

    if (exampleSlot != null) {
      const [placed] = placeSlots([exampleSlot], zone.id)

      time = writeTime(placed?.minutes ?? 0, format)
    }

    return (
      <PanelRow
        isChosen={isChosen}
        key={zone.id}
        onPress={function choose() {
          close()
          onChoose(zone.id)
        }}
        role="menuitemradio"
      >
        <View style={panel.markSlot}>{isChosen && <CheckMark />}</View>
        <Text numberOfLines={1} style={[panel.words, styles.name]}>
          {zone.name}
        </Text>
        <Text style={[panel.endNote, styles.time]}>{time}</Text>
      </PanelRow>
    )
  }

  if (timeZones.length < 2) {
    return (
      <View style={styles.line}>
        <GlobeIcon color="mutedForeground" height={16} width={16} />
        <Text style={styles.words}>{line}</Text>
      </View>
    )
  }

  return (
    <View style={styles.place}>
      <Pressable
        accessibilityRole="button"
        aria-expanded={isOpen}
        onPress={function open() {
          setIsOpen(isOpen == false)
        }}
        ref={button}
        style={styles.line}
      >
        <GlobeIcon color="mutedForeground" height={16} width={16} />
        <Text style={styles.words}>{line}</Text>
        <ChevronDownIcon color={design.mutedForeground} width={14} />
      </Pressable>

      <FloatingPanel
        align="start"
        anchorRef={button}
        isOpen={isOpen}
        keys="menu"
        label={line}
        leastWidth={ZONE_LIST_WIDTH}
        onClose={close}
        role="menu"
        side="top"
      >
        <View style={panel.rows}>{timeZones.map(showZone)}</View>
      </FloatingPanel>
    </View>
  )
}

const ZONE_LIST_WIDTH = 220

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    place: {
      alignItems: 'flex-start',
    },
    line: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      borderRadius: design.radiusMedium,
    },
    words: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    name: {
      flex: 1,
    },
    time: {
      fontVariant: ['tabular-nums'],
    },
  })

  return styles
}

prepareStyles(createStyles)
