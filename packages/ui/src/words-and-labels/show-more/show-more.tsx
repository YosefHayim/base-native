import { StyleSheet } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import {
  ShowMoreBox,
  ShowMoreButton,
  type ShowMoreProps,
  ShowMoreWindow,
} from './show-more-parts'

export { isContentCut, readShortHeight } from './show-more-parts'

export function ShowMore({ children, fadeColor, ...settings }: ShowMoreProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <ShowMoreBox
      {...settings}
      lineHeight={readLineHeight(design)}
      slideMilliseconds={SLIDE_MILLISECONDS}
    >
      <ShowMoreWindow
        wordsStyle={styles.words}
        fadeStyle={styles.fade}
        fadeColor={fadeColor ?? design.background}
        tallestFade={TALLEST_FADE}
      >
        {children}
      </ShowMoreWindow>

      <ShowMoreButton
        style={styles.button}
        pressedStyle={styles.buttonPressed}
        labelStyle={styles.buttonLabel}
      >
        <ChevronDownIcon color={design.primaryInk} width={16} />
      </ShowMoreButton>
    </ShowMoreBox>
  )
}

const SLIDE_MILLISECONDS = 260
const TALLEST_FADE = 48
const LINE_SPACING = 1.5

function readLineHeight(design: Design): number {
  return Math.round(design.bodySize * LINE_SPACING)
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    words: {
      color: design.foreground,
      fontSize: design.bodySize,
      lineHeight: readLineHeight(design),
    },
    fade: {
      position: 'absolute',
      bottom: 0,
      start: 0,
      end: 0,
    },
    button: {
      alignSelf: 'flex-start',
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.captionGap,
      height: design.controlHeightSmall,
      marginTop: design.captionGap,
    },
    buttonPressed: {
      opacity: 0.6,
    },
    buttonLabel: {
      color: design.primaryInk,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return styles
}

prepareStyles(createStyles)
