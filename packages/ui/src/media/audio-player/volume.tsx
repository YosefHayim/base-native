import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { Icon, type IconName } from '../../icons/icon/icon'
import { Slider } from '../../sliders/slider/slider'
import { BUTTON_SIDE, SIDE_REACH } from './rules'

interface AudioPlayerVolumeProps {
  // From 0, muted, to 1.
  volume: number
  label: string
  muteLabel: string
  unmuteLabel: string
  disabled: boolean
  onVolumeChange: (volume: number) => void
}

export function AudioPlayerVolume({
  volume,
  label,
  muteLabel,
  unmuteLabel,
  disabled,
  onVolumeChange,
}: AudioPlayerVolumeProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const [volumeBeforeMute, setVolumeBeforeMute] = useState(1)

  const isMuted = volume == 0
  let sign: IconName = 'volume'
  let buttonWords = muteLabel

  if (isMuted) {
    sign = 'mute'
    buttonWords = unmuteLabel
  }

  function toggleSound() {
    if (isMuted) {
      onVolumeChange(volumeBeforeMute)
      return
    }

    setVolumeBeforeMute(volume)
    onVolumeChange(0)
  }

  function changeVolume([percent]: readonly number[]) {
    if (percent != null) {
      onVolumeChange(percent / 100)
    }
  }

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityLabel={buttonWords}
        accessibilityRole="button"
        disabled={disabled}
        onPress={toggleSound}
        style={function pickLook({ pressed }) {
          return [styles.button, pressed && styles.pressed]
        }}
      >
        <Icon color={design.foreground} name={sign} width={20} />
      </Pressable>

      <View style={styles.line}>
        <Slider
          disabled={disabled}
          entrance="none"
          label={label}
          onValueChange={changeVolume}
          step={5}
          value={[Math.round(volume * 100)]}
        />
      </View>
    </View>
  )
}

function createStyles(_design: Design) {
  const styles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      marginTop: 4,
    },
    // It reaches past the edge, so its drawing lines up with the wave.
    button: {
      width: BUTTON_SIDE,
      height: BUTTON_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      marginStart: -SIDE_REACH - 6,
    },
    pressed: {
      opacity: 0.55,
    },
    // The round handle ends where the wave above it ends.
    line: {
      flex: 1,
      paddingEnd: 8,
    },
  })

  return styles
}

prepareStyles(createStyles)
