import { type ComponentRef, useEffect, useRef } from 'react'
import {
  type GestureResponderEvent,
  Pressable,
  StyleSheet,
  type View,
} from 'react-native'
import Svg, { Path, Rect } from 'react-native-svg'

import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'

export type VoiceNoteSign =
  'mic' | 'play' | 'pause' | 'stop' | 'send' | 'bin' | 'lock'

interface VoiceNoteButtonProps {
  sign: VoiceNoteSign
  label: string
  onPress: (event: GestureResponderEvent) => void
  look?: 'solid' | 'soft' | 'bare'
  disabled?: boolean
  takesFocus?: boolean
}

interface LineLooks {
  stroke: string
  strokeWidth: number
  strokeLinecap: 'round'
  strokeLinejoin: 'round'
}

interface VoiceNoteMarkProps {
  sign: VoiceNoteSign
  ink: string
  side?: number
}

export function VoiceNoteButton({
  sign,
  label,
  onPress,
  look = 'bare',
  disabled = false,
  takesFocus = false,
}: VoiceNoteButtonProps) {
  const design = useDesign()
  const button = useRef<ComponentRef<typeof View>>(null)

  useEffect(
    function takeFocus() {
      if (takesFocus && button.current != null) {
        button.current.focus()
      }
    },
    [takesFocus],
  )

  const styles = useStyles(createStyles)
  const inks = {
    solid: design.primaryForeground,
    soft: design.foreground,
    bare: design.mutedForeground,
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      ref={button}
      style={[
        styles.button,
        look == 'solid' && styles.solid,
        look == 'soft' && styles.soft,
      ]}
    >
      <VoiceNoteMark ink={inks[look]} sign={sign} />
    </Pressable>
  )
}

export function VoiceNoteMark({ sign, ink, side = 20 }: VoiceNoteMarkProps) {
  const line: LineLooks = {
    stroke: ink,
    strokeWidth: 1.5,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  }

  return (
    <Svg fill="none" height={side} viewBox="0 0 24 24" width={side}>
      {sign == 'mic' && (
        <>
          <Rect height={12} rx={3.5} width={7} x={8.5} y={3} {...line} />
          <Path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" {...line} />
        </>
      )}
      {sign == 'play' && <Path d="M8 5.5v13l11-6.5z" fill={ink} {...line} />}
      {sign == 'pause' && <Path d="M9 6v12M15 6v12" {...line} />}
      {sign == 'stop' && (
        <Rect fill={ink} height={11} rx={2.5} width={11} x={6.5} y={6.5} />
      )}
      {sign == 'send' && <Path d="M12 19V5M6 11l6-6 6 6" {...line} />}
      {sign == 'bin' && (
        <Path d="M4.5 7h15M10 4h4M6.5 7l1 13h9l1-13" {...line} />
      )}
      {sign == 'lock' && (
        <>
          <Rect height={9} rx={2} width={12} x={6} y={11} {...line} />
          <Path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" {...line} />
        </>
      )}
    </Svg>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    button: {
      width: 44,
      height: 44,
      borderRadius: 22,
      alignItems: 'center',
      justifyContent: 'center',
    },
    solid: {
      backgroundColor: design.primary,
    },
    soft: {
      backgroundColor: design.secondary,
    },
  })

  return styles
}

prepareStyles(createStyles)
