import { StyleSheet, View } from 'react-native'
import { Icon, type IconName } from 'touchmade/icon'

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

export function IconCardPicture() {
  return (
    <View style={styles.grid}>
      {sampleNames.map(function showIcon(name) {
        return <Icon key={name} name={name} />
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  grid: {
    width: 168,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 24,
  },
})
