import { StyleSheet } from 'react-native'
import { TOUCH_SIDE } from '../design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { neverScrolls, scrollsUpAndDown } from '../device/web-touches'
import { Icon } from '../icons/icon'
import { HEADING_TOP } from './story-viewer-face'
import {
  type StoryButtonsState,
  StoryFaceButton,
  StoryShell,
  StoryStage,
  StoryStepButton,
  type StoryStepState,
  type StoryViewerProps,
  useStoryViewer,
} from './story-viewer-parts'

export type { StoryViewerStage } from './story-viewer-parts'
export { StoryRings, type StoryRingsSize } from './story-viewer-rings'
export type { StoryViewerWords } from './story-viewer-words'

export function StoryViewer(settings: StoryViewerProps) {
  const viewer = useStoryViewer(settings)
  const styles = useStyles(createStyles)

  if (viewer == null) {
    return null
  }

  function showButtons(buttons: StoryButtonsState) {
    return <StoryButtons {...buttons} />
  }

  function showStepButton(step: StoryStepState) {
    return <StepButton key={step.step} {...step} />
  }

  return (
    <StoryShell
      label={viewer.shownStory.name}
      onClose={viewer.onClose}
      stage={viewer.stage}
    >
      <StoryStage
        {...viewer}
        backdropInkStyle={styles.backdropInk}
        backdropStyle={styles.backdrop}
        buttonsStyle={styles.buttons}
        cardStyle={styles.card}
        frameStyle={styles.frame}
        looseCardStyle={styles.looseCard}
        picturesStyle={styles.touch}
        renderButtons={showButtons}
        renderStep={showStepButton}
        screenStyle={styles.screen}
        spokenStyle={styles.spoken}
        wholeScreenPicturesStyle={styles.wholeTouch}
      />
    </StoryShell>
  )
}

// Pause and close, in the top corner of the card.
function StoryButtons({
  words,
  canPause,
  isPaused,
  togglePaused,
  close,
}: StoryButtonsState) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  let pauseIcon: 'play' | 'pause' = 'pause'
  let pauseLabel = words.pause

  if (isPaused) {
    pauseIcon = 'play'
    pauseLabel = words.play
  }

  return (
    <>
      {canPause && (
        <StoryFaceButton
          label={pauseLabel}
          onPress={togglePaused}
          pressedStyle={styles.pressed}
          style={styles.faceButton}
        >
          <Icon
            color={design.viewerInk}
            height={20}
            name={pauseIcon}
            width={20}
          />
        </StoryFaceButton>
      )}

      <StoryFaceButton
        label={words.close}
        onPress={close}
        pressedStyle={styles.pressed}
        style={styles.faceButton}
      >
        <Icon color={design.viewerInk} height={20} name="close" width={20} />
      </StoryFaceButton>
    </>
  )
}

// Beside a free card these are round buttons. On a phone a finger presses the
// picture itself, so they only serve the keyboard and the screen reader.
function StepButton({
  step,
  label,
  isBeside,
  isRightToLeft,
  onPress,
}: StoryStepState) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isEarlier = step == 'earlier'

  function pickLook(pressed: boolean) {
    if (isBeside) {
      return [
        styles.stepBeside,
        isEarlier && styles.earlierBeside,
        isEarlier == false && styles.laterBeside,
        pressed && styles.pressed,
      ]
    }

    return [
      styles.stepOnCard,
      isEarlier && styles.earlierOnCard,
      isEarlier == false && styles.laterOnCard,
    ]
  }

  function pickArrow() {
    if (isEarlier == isRightToLeft) {
      return 'chevron-right'
    }

    return 'chevron-left'
  }

  return (
    <StoryStepButton label={label} onPress={onPress} style={pickLook}>
      {isBeside && (
        <Icon
          color={design.viewerInk}
          height={22}
          name={pickArrow()}
          width={22}
        />
      )}
    </StoryStepButton>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    screen: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    frame: {
      width: '100%',
      aspectRatio: 9 / 16,
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
    },
    backdrop: {
      ...StyleSheet.absoluteFill,
    },
    backdropInk: {
      flex: 1,
      backgroundColor: design.viewerBackground,
    },
    card: {
      width: '100%',
      height: '100%',
    },
    looseCard: {
      borderRadius: design.radiusExtraLarge,
    },
    touch: {
      flex: 1,
      overflow: 'hidden',
      borderRadius: 'inherit',
      cursor: 'pointer',
      ...scrollsUpAndDown,
      userSelect: 'none',
      backgroundColor: design.viewerBackground,
    },
    wholeTouch: neverScrolls,
    buttons: {
      position: 'absolute',
      top: HEADING_TOP,
      end: 0,
      flexDirection: 'row',
    },
    faceButton: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: TOUCH_SIDE / 2,
    },
    pressed: {
      opacity: 0.6,
    },
    stepOnCard: {
      position: 'absolute',
      top: '20%',
      bottom: '20%',
      pointerEvents: 'none',
    },
    earlierOnCard: {
      start: 0,
      width: '33%',
    },
    laterOnCard: {
      end: 0,
      width: '67%',
    },
    stepBeside: {
      outlineColor: design.viewerInk,
      position: 'absolute',
      top: '50%',
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      marginTop: -TOUCH_SIDE / 2,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: TOUCH_SIDE / 2,
      backgroundColor: design.viewerControl,
    },
    earlierBeside: {
      start: -TOUCH_SIDE - 20,
    },
    laterBeside: {
      end: -TOUCH_SIDE - 20,
    },
    spoken: {
      position: 'absolute',
      width: 1,
      height: 1,
      overflow: 'hidden',
      color: design.transparent,
      pointerEvents: 'none',
    },
  })

  return styles
}

prepareStyles(createStyles)
