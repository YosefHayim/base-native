import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { prepareStyles, useStyles } from '../design/touchmade'
import { Announcement } from '../device/announcement'
import type { CopyForApp } from '../device/copy-text'
import { Illustration } from '../illustrations/illustration'
import { ScreenFrame } from './screen-frame'
import type { ScreenInsets } from './screen-insets'
import { SuccessButtons } from './success-buttons'
import { type SuccessFact, SuccessFacts } from './success-facts'
import { useNewsAfterArriving } from './success-screen-parts'
import type { SuccessWords } from './success-screen-words'
import { useScreenHeight } from './use-screen-height'

export type { SuccessFact } from './success-facts'
export type { SuccessWords } from './success-screen-words'

interface SuccessScreenProps {
  // What worked, such as "Your table is booked".
  title: string
  line?: string | undefined
  // What people want to check or keep: the amount, the date, a number.
  facts?: readonly SuccessFact[]
  onDone: () => void
  // A second, quiet way on, such as opening the booking.
  onMore?: (() => void) | undefined
  // A phone has no clipboard without a package, so the app copies.
  onCopy?: CopyForApp | undefined
  words?: Partial<SuccessWords> | undefined
  picture?: ReactNode
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
}

export function SuccessScreen({
  title,
  line,
  facts = [],
  onDone,
  onMore,
  onCopy,
  words,
  picture,
  insets,
  style,
}: SuccessScreenProps) {
  const styles = useStyles(createStyles)
  const spokenWords = useNewsAfterArriving(title, line)
  // The large drawing would push the news out of sight there.
  const { screen, isLow, measure } = useScreenHeight()

  let drawing = <Illustration entrance="none" subject="done" />

  if (isLow) {
    drawing = (
      <Illustration
        entrance="none"
        size="sm"
        style={styles.smallDrawing}
        subject="done"
      />
    )
  }

  // Each area below is its own element. To take one out, delete it.
  return (
    <View ref={screen} style={[styles.screen, style]} onLayout={measure}>
      <ScreenFrame
        footer={
          <SuccessButtons words={words} onDone={onDone} onMore={onMore} />
        }
        insets={insets}
        line={line}
        picture={picture ?? drawing}
        placement="middle"
        title={title}
      >
        {facts.length > 0 && (
          <SuccessFacts facts={facts} words={words} onCopy={onCopy} />
        )}

        <Announcement words={spokenWords} />
      </ScreenFrame>
    </View>
  )
}

function createStyles() {
  const styles = StyleSheet.create({
    // The drawing has empty room above and below it, which a low screen lacks.
    smallDrawing: {
      marginTop: -12,
      marginBottom: -20,
    },
    screen: {
      flex: 1,
    },
  })

  return styles
}

prepareStyles(createStyles)
