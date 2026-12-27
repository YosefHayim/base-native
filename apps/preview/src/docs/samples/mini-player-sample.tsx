import { design } from 'base-native/design'
import { MiniPlayer } from 'base-native/mini-player'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/mini-player.json'
import { Cover } from '@/pages/mini-player-covers'

const song = copy.showcaseSongs[1]

function stayStill() {}

export function MiniPlayerSample() {
  return (
    <View
      accessibilityLabel={copy.sampleLabel}
      role="group"
      style={looks.screen}
    >
      <View style={looks.row} />
      <View style={looks.row} />

      <MiniPlayer
        cover={<Cover art="ferry" />}
        description={copy.showcaseBand}
        onPlayingChange={stayStill}
        playing={true}
        position={74}
        seconds={178}
        title={song?.title ?? ''}
      >
        {null}
      </MiniPlayer>
    </View>
  )
}

const looks = StyleSheet.create({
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
