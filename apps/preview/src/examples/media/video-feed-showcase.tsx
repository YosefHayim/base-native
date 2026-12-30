import { StyleSheet, View } from 'react-native'

import { docsColors } from '@/docs/theme/docs-colors'

import { FilmFeed } from './video-feed-player'

// The feed is the whole screen, so here it is the whole phone.
export function VideoFeedShowcase() {
  return (
    <View style={styles.phone}>
      <FilmFeed height={580} />
    </View>
  )
}

const styles = StyleSheet.create({
  phone: {
    width: '100%',
    maxWidth: 330,
    borderRadius: 16,
    boxShadow: docsColors.sheetShadow,
  },
})
