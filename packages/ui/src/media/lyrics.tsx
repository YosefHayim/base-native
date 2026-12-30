import { StyleSheet, View } from 'react-native'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Icon, type IconName } from '../icons/icon'
import { Text } from '../words-and-labels/text'
import { type LyricsProps, LyricsScroll } from './lyrics-parts'

export type { LyricsLine } from './lyrics-lines'
export type { LyricsSize } from './lyrics-row'
export type { LyricsWords } from './lyrics-words'

export function Lyrics(settings: LyricsProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.frame, settings.style]}>
      <LyricsScroll
        {...settings}
        followPlaceStyle={styles.followPlace}
        FollowSign={FollowSign}
        followStyle={styles.follow}
        pressedFollowStyle={styles.pressedFollow}
        scrollStyle={SOFT_EDGES}
        unmeasuredStyle={styles.unmeasured}
      />
    </View>
  )
}

// What the button back to the song shows.
function FollowSign({ arrow, label }: { arrow: IconName; label: string }) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <>
      <Icon color={design.background} name={arrow} strokeWidth={2} width={16} />
      <Text style={styles.followWords}>{label}</Text>
    </>
  )
}

// Only a browser can fade the edges themselves. On a phone the lines grow
// quieter toward them.
const SOFT_EDGES = {
  flex: 1,
  maskImage:
    'linear-gradient(to bottom, transparent, black 18%, black 82%, transparent)',
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      height: 320,
      overflow: 'hidden',
    },
    unmeasured: {
      opacity: 0,
    },
    followPlace: {
      position: 'absolute',
      start: 0,
      end: 0,
      bottom: 12,
      alignItems: 'center',
    },
    follow: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 16,
      borderRadius: 22,
      backgroundColor: design.foreground,
      boxShadow: design.panelShadow,
      userSelect: 'none',
    },
    pressedFollow: {
      transform: [{ scale: 0.96 }],
    },
    followWords: {
      color: design.background,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
