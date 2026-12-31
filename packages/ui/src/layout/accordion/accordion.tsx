import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { ChevronRightIcon } from '../icons/single/chevron-right-glyph'
import { Text } from '../words-and-labels/text'
import {
  AccordionBox,
  AccordionButton,
  type AccordionContentProps,
  type AccordionItemProps,
  AccordionPanel,
  type AccordionProps,
  AccordionSectionBox,
  type AccordionTriggerProps,
  AccordionTurn,
} from './accordion-parts'

export { pickChevronTurn, pickNextAccordionValue } from './accordion-parts'

export function Accordion(settings: AccordionProps) {
  const styles = useStyles(createStyles)

  return <AccordionBox {...settings} boxStyle={styles.root} />
}

export function AccordionItem({ style, ...settings }: AccordionItemProps) {
  const styles = useStyles(createStyles)

  return <AccordionSectionBox {...settings} style={[styles.section, style]} />
}

export function AccordionTrigger({
  children,
  ...settings
}: AccordionTriggerProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <AccordionButton
      {...settings}
      buttonStyle={styles.trigger}
      blockedStyle={styles.disabled}
      pressedStyle={styles.pressed}
    >
      <Text style={styles.triggerLabel}>{children}</Text>
      <AccordionTurn>
        <ChevronRightIcon color={design.mutedForeground} width={CHEVRON_SIZE} />
      </AccordionTurn>
    </AccordionButton>
  )
}

export function AccordionContent(settings: AccordionContentProps) {
  const styles = useStyles(createStyles)

  return (
    <AccordionPanel
      {...settings}
      panelStyle={styles.panel}
      closedStyle={styles.closed}
      textStyle={styles.panelText}
    />
  )
}

const CHEVRON_SIZE = 16
const PRESSED_OPACITY = 0.6
const PANEL_LINE_HEIGHT = 21

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    root: {
      width: '100%',
    },
    section: {
      borderBottomColor: design.border,
      borderBottomWidth: 1,
    },
    trigger: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: design.actionGap,
      justifyContent: 'space-between',
      paddingVertical: design.buttonPaddingSmall,
      // The ring of the keys follows it.
      borderRadius: design.radiusMedium,
    },
    triggerLabel: {
      color: design.foreground,
      flexShrink: 1,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    pressed: {
      opacity: PRESSED_OPACITY,
    },
    panel: {
      paddingBottom: design.buttonPaddingSmall,
    },
    // With a height of 0 a keyboard and a screen reader still get into it.
    closed: {
      display: 'none',
    },
    // A View does not pass color down to its text.
    panelText: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: PANEL_LINE_HEIGHT,
    },
  })

  return styles
}

prepareStyles(createStyles)
