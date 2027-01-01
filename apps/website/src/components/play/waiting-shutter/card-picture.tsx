import { StyleSheet } from 'react-native'
import { WaitingShutter } from 'touchmade/waiting-shutter'
import { LoopsFeed } from './loops-feed'
import copy from './words.json'

export function WaitingShutterCardPicture() {
  return (
    <WaitingShutter
      name={copy.showcase.name}
      seconds={8}
      style={styles.shutter}
    >
      <LoopsFeed />
    </WaitingShutter>
  )
}

const styles = StyleSheet.create({
  shutter: {
    width: 260,
    alignSelf: 'center',
  },
})
