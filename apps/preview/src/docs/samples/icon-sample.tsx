import { Icon, type IconName } from 'base-native/icon'
import { StyleSheet, View } from 'react-native'

const sampleNames: readonly IconName[] = [
  'home',
  'bell',
  'calendar',
  'person',
  'heart',
  'camera',
  'send',
  'bag',
]

export function IconSample() {
  return (
    <View style={looks.grid}>
      {sampleNames.map(function showIcon(name) {
        return <Icon key={name} name={name} />
      })}
    </View>
  )
}

const looks = StyleSheet.create({
  grid: {
    width: 168,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
  },
})
