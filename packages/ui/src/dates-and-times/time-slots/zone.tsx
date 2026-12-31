import { useRef, useState } from 'react'
import { Pressable, View, type ViewInstance } from 'react-native'
import { useStyles } from '../../design/design-provider'
import { CheckMark } from '../../icons/check-mark'
import { ChevronDownIcon } from '../../icons/single/chevron-down-glyph'
import { GlobeIcon } from '../../icons/single/globe-glyph'
import { FloatingPanel } from '../../overlays/floating-panel/floating-panel'
import { describePanelLooks } from '../../overlays/panel-looks'
import { PanelRow } from '../../overlays/panel-row'
import { Text } from '../../words-and-labels/text/text'
import { type TimeFormat, writeTime } from '../time-picker/words'
import { useTimeSlotsLooks } from './looks'
import { placeSlots, type TimeSlot } from './rules'
import type { TimeSlotsWords } from './words'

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
  const styles = useTimeSlotsLooks()
  const panel = useStyles(describePanelLooks)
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
        <Text numberOfLines={1} style={[panel.words, styles.zoneName]}>
          {zone.name}
        </Text>
        <Text style={[panel.endNote, styles.zoneTime]}>{time}</Text>
      </PanelRow>
    )
  }

  if (timeZones.length < 2) {
    return (
      <View style={styles.zoneLine}>
        <GlobeIcon color={styles.zoneSign.color} height={16} width={16} />
        <Text style={styles.zoneWords}>{line}</Text>
      </View>
    )
  }

  return (
    <View style={styles.zonePlace}>
      <Pressable
        accessibilityRole="button"
        aria-expanded={isOpen}
        onPress={function open() {
          setIsOpen(isOpen == false)
        }}
        ref={button}
        style={styles.zoneLine}
      >
        <GlobeIcon color={styles.zoneSign.color} height={16} width={16} />
        <Text style={styles.zoneWords}>{line}</Text>
        <ChevronDownIcon color={styles.zoneSign.color} width={14} />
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
