import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'

import copy from '@/copy/video-player.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { FilmPlayer } from '@/sound/film-player'
import { films } from '@/sound/films'

export function VideoPlayerShowcase() {
  return (
    <ShowcaseSheet>
      <View style={styles.picture}>
        <FilmPlayer film={films.marble} />
      </View>

      <View style={styles.words}>
        <Text style={styles.title}>{copy.showcaseLesson}</Text>
        <Text style={styles.line}>{copy.showcaseLessonLine}</Text>
      </View>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  picture: {
    overflow: 'hidden',
    borderRadius: design.radiusMedium,
  },
  words: {
    gap: 4,
  },
  title: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
})
