import { StyleSheet } from 'react-native'

import { useDesign } from '../design/touchmade'
import { ScrollFadeBox, type ScrollFadeProps } from './scroll-fade-parts'

export {
  type ScrollFadeColors,
  type ScrollFadeEdges,
  type ScrollFadeOrientation,
  type ScrollFadeTrack,
  useScrollFade,
} from './scroll-fade-parts'

const DEFAULT_FADE_SIZE = 40

export function ScrollFade({
  fadeSize = DEFAULT_FADE_SIZE,
  fadeColor,
  style,
  ...settings
}: ScrollFadeProps) {
  const design = useDesign()

  return (
    <ScrollFadeBox
      {...settings}
      fadeSize={fadeSize}
      fadeColor={fadeColor ?? design.background}
      style={[styles.frame, style]}
      scrollerStyle={styles.scroller}
    />
  )
}

const styles = StyleSheet.create({
  frame: {
    alignSelf: 'stretch',
  },
  // As long as its content, and shorter where there is no room.
  scroller: {
    flexGrow: 0,
    flexShrink: 1,
  },
})
