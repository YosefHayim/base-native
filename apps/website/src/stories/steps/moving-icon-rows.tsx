import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useDesign } from 'touchmade/design-provider'
import { Icon, type IconName } from 'touchmade/icon'

import { movingIcons } from '@/components/icons/icon/moving-icon-list'

export const ICON_SIZES = [16, 24, 48]

// What a pair turns into after a press.
export const OTHER_HALVES: Partial<Record<IconName, IconName>> = {
  lock: 'unlock',
  eye: 'eye-off',
  play: 'pause',
  volume: 'mute',
}

// One button moves every icon. The last row has the still ones to compare with.
export function MovingIconRows() {
  const design = useDesign()
  const [presses, setPresses] = useState(0)

  function handlePress() {
    setPresses(presses + 1)
  }

  return (
    <View style={styles.page}>
      <Pressable accessibilityRole="button" onPress={handlePress}>
        <Text style={{ color: design.foreground }}>Move the icons</Text>
      </Pressable>
      {ICON_SIZES.map(function drawRow(size) {
        return (
          <View key={size} style={styles.row}>
            {movingIcons.map(function drawIcon({ draw, name }) {
              return (
                <View key={name} testID={`${name}-${size}`}>
                  {draw({
                    isChanged: presses % 2 == 1,
                    look: { size },
                    presses,
                  })}
                </View>
              )
            })}
          </View>
        )
      })}
      <View style={styles.row}>
        {movingIcons.map(function drawStillIcon({ name }) {
          return (
            <View key={name} testID={`still-${name}`}>
              <Icon name={name} />
            </View>
          )
        })}
        {Object.values(OTHER_HALVES).map(function drawOtherHalf(name) {
          return (
            <View key={name} testID={`still-${name}`}>
              <Icon name={name} />
            </View>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  page: {
    gap: 16,
    padding: 16,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
})
