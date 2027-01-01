import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { MiniPlayer } from 'touchmade/mini-player'

import copy from '@/copy/mini-player.json'
import { Cover } from '@/examples/media/mini-player-covers'

const song = copy.showcaseSongs.ferry

function stayStill() {}

export function MiniPlayerCardPicture() {
  return (
    <View
      accessibilityLabel={copy.sampleLabel}
      role="group"
      style={styles.screen}
    >
      <View style={styles.row} />
      <View style={styles.row} />

      <MiniPlayer
        cover={<Cover art="ferry" />}
        description={copy.showcaseBand}
        onPlayingChange={stayStill}
        playing={true}
        position={74}
        seconds={178}
        title={song.title}
      >
        {null}
      </MiniPlayer>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    width: 216,
    height: 150,
    overflow: 'hidden',
    alignSelf: 'center',
    gap: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: 22,
    borderCurve: 'continuous',
    backgroundColor: design.background,
  },
  row: {
    height: 22,
    borderRadius: 7,
    backgroundColor: design.secondary,
  },
})
