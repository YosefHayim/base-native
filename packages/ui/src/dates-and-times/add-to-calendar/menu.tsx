import type { RefObject } from 'react'
import { StyleSheet, View, type ViewInstance } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { BrandIcon } from '../../icons/brand-icon/brand-icon'
import { CalendarIcon } from '../../icons/single/calendar-glyph'
import { FloatingPanel } from '../../overlays/floating-panel/floating-panel'
import { describePanelLooks } from '../../overlays/panel-looks'
import { PanelRow } from '../../overlays/panel-row'
import { Text } from '../../words-and-labels/text/text'
import type { CalendarLogo, ShownCalendar } from './choices'

interface CalendarMenuProps {
  calendars: readonly ShownCalendar[]
  anchorRef: RefObject<ViewInstance | null>
  label: string
  isOpen: boolean
  onClose: () => void
  onChoose: (calendar: ShownCalendar) => void
}

export function CalendarMenu({
  calendars,
  anchorRef,
  label,
  isOpen,
  onClose,
  onChoose,
}: CalendarMenuProps) {
  const panel = useStyles(describePanelLooks)
  const styles = useStyles(createStyles)

  function showCalendar(calendar: ShownCalendar) {
    function handlePress() {
      onClose()
      onChoose(calendar)
    }

    return (
      <PanelRow key={calendar.choice} role="menuitem" onPress={handlePress}>
        <Logo logo={calendar.logo} />

        <View style={styles.words}>
          <Text style={[panel.words, panel.wordsChosen]}>{calendar.name}</Text>
          <Text style={styles.note}>{calendar.note}</Text>
        </View>
      </PanelRow>
    )
  }

  return (
    <FloatingPanel
      canShrink
      isAsWideAsAnchor
      scrolls
      align="start"
      anchorRef={anchorRef}
      isOpen={isOpen}
      keys="menu"
      label={label}
      leastWidth={MENU_WIDTH}
      role="menu"
      style={panel.rows}
      onClose={onClose}
    >
      {calendars.map(showCalendar)}
    </FloatingPanel>
  )
}

function Logo({ logo }: { logo: CalendarLogo }) {
  if (logo == 'none') {
    return <CalendarIcon height={LOGO_SIDE} width={LOGO_SIDE} />
  }

  return <BrandIcon height={LOGO_SIDE} name={logo} width={LOGO_SIDE} />
}

const LOGO_SIDE = 20
const MENU_WIDTH = 240

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    words: {
      flex: 1,
      alignItems: 'flex-start',
    },
    note: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      lineHeight: 18,
    },
  })

  return styles
}

prepareStyles(createStyles)
