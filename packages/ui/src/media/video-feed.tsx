import { StyleSheet, View } from 'react-native'
import { drawInsideRing } from '../design/inside-ring'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Icon, type IconName } from '../icons/icon'
import { Entrance } from '../motion/entrance'
import type { FeedClip } from './video-feed-clip'
import {
  ClipPages,
  FeedArrowButton,
  type FeedArrowsState,
  type VideoFeedProps,
} from './video-feed-parts'

export type { FeedAction, FeedClip } from './video-feed-clip'
export type { ClipState } from './video-feed-parts'
export type { VideoFeedWords } from './video-feed-words'

interface ArrowButtonProps {
  icon: IconName
  label: string
  disabled: boolean
  onPress: () => void
}

export function VideoFeed<Clip extends FeedClip>(
  settings: VideoFeedProps<Clip>,
) {
  const { height, style, entrance } = settings
  const styles = useStyles(createStyles)

  function showArrows(arrows: FeedArrowsState) {
    return (
      <View style={styles.arrows}>
        <ArrowButton
          disabled={arrows.isFirstClip}
          icon="chevron-up"
          label={arrows.beforeLabel}
          onPress={arrows.goEarlier}
        />
        <ArrowButton
          disabled={arrows.isLastClip}
          icon="chevron-down"
          label={arrows.nextLabel}
          onPress={arrows.goLater}
        />
      </View>
    )
  }

  return (
    <Entrance
      preset={entrance}
      style={[styles.outside, height == null && styles.filling, style]}
    >
      <ClipPages
        {...settings}
        frameStyle={[
          styles.frame,
          height == null && styles.filling,
          height != null && { height },
        ]}
        renderArrows={showArrows}
        scrollerStyle={styles.scroller}
      />
    </Entrance>
  )
}

function ArrowButton({ icon, label, disabled, onPress }: ArrowButtonProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  return (
    <FeedArrowButton
      disabled={disabled}
      disabledStyle={styles.disabledArrow}
      label={label}
      onPress={onPress}
      pressedStyle={styles.pressedArrow}
      style={styles.arrow}
    >
      <Icon color={design.viewerInk} height={18} name={icon} width={18} />
    </FeedArrowButton>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      width: '100%',
    },
    filling: {
      flex: 1,
    },
    frame: {
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.viewerBackground,
    },
    scroller: {
      flex: 1,
    },
    arrows: {
      position: 'absolute',
      top: 12,
      end: 12,
      overflow: 'hidden',
      borderRadius: 20,
      backgroundColor: ARROW_SHADE,
    },
    arrow: {
      outlineColor: design.viewerInk,
      width: 40,
      height: 38,
      alignItems: 'center',
      justifyContent: 'center',
      ...drawInsideRing(19),
    },
    pressedArrow: {
      backgroundColor: ARROW_SHADE,
    },
    disabledArrow: {
      opacity: 0.35,
    },
  })

  return styles
}

const ARROW_SHADE = 'rgba(0, 0, 0, 0.3)'

prepareStyles(createStyles)
