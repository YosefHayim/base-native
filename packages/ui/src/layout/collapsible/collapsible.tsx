import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import {
  CollapsibleBox,
  CollapsibleButton,
  type CollapsibleContentProps,
  CollapsiblePanel,
  type CollapsibleProps,
  type CollapsibleTriggerProps,
} from './collapsible-parts'

export function Collapsible({ style, ...settings }: CollapsibleProps) {
  const styles = useStyles(createStyles)

  return <CollapsibleBox {...settings} style={[styles.root, style]} />
}

export function CollapsibleTrigger(settings: CollapsibleTriggerProps) {
  const styles = useStyles(createStyles)

  return (
    <CollapsibleButton
      {...settings}
      buttonStyle={styles.trigger}
      disabledStyle={styles.disabled}
      pressedStyle={styles.pressed}
    />
  )
}

export function CollapsibleContent(settings: CollapsibleContentProps) {
  return <CollapsiblePanel {...settings} />
}

const PRESSED_OPACITY = 0.6

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    root: {
      alignItems: 'stretch',
      gap: design.captionGap,
    },
    trigger: {
      alignSelf: 'flex-start',
      justifyContent: 'center',
      minHeight: design.controlHeight,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    pressed: {
      opacity: PRESSED_OPACITY,
    },
  })

  return styles
}

prepareStyles(createStyles)
