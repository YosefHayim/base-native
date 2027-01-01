import { StyleSheet, View } from 'react-native'

import copy from '@/copy/video-player.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { FilmPlayer } from '@/sound/film-player'
import { films } from '@/sound/films'

interface PlayerExample {
  name: string
  api: string
  size: 'sm' | 'md' | 'lg'
}

const PLAYER_EXAMPLES: readonly PlayerExample[] = [
  { name: copy.small, api: copy.smallApi, size: 'sm' },
  { name: copy.medium, api: copy.mediumApi, size: 'md' },
  { name: copy.large, api: copy.largeApi, size: 'lg' },
]

function showPlayerExample(example: PlayerExample) {
  return (
    <ExampleCase
      key={example.size}
      api={example.api}
      name={example.name}
      span="half"
    >
      <View style={styles.player}>
        <FilmPlayer
          film={films.marble}
          showThumbnailOverlay
          size={example.size}
        />
      </View>
    </ExampleCase>
  )
}

export function VideoPlayerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        {PLAYER_EXAMPLES.map(showPlayerExample)}
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  player: {
    alignSelf: 'stretch',
    width: '100%',
  },
})
