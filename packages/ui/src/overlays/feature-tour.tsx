import { StyleSheet, View } from 'react-native'

import { Button } from '../buttons/button'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import {
  type FeatureTourProps,
  type TourCardProps,
  TourReadingArea,
  TourWindow,
} from './feature-tour-parts'

export { type FeatureTourStep, placeTourCard } from './feature-tour-parts'

export function FeatureTour(settings: FeatureTourProps) {
  const styles = useStyles(createStyles)

  return (
    <TourWindow
      {...settings}
      Card={TourCard}
      cardStyle={styles.card}
      scrimStyle={styles.scrim}
      spotlightStyle={styles.spotlight}
    />
  )
}

// The card of one step: how far along, the words, then the buttons.
function TourCard({
  title,
  text,
  progress,
  forwardLabel,
  backLabel,
  skipLabel,
  canGoBack,
  canSkip,
  onForward,
  onBack,
  onSkip,
}: TourCardProps) {
  const styles = useStyles(createStyles)

  return (
    <>
      <View style={styles.top}>
        <Text style={styles.progress}>{progress}</Text>
        {canSkip && (
          <Button
            entrance="none"
            label={skipLabel}
            onPress={onSkip}
            size="sm"
            variant="ghost"
          />
        )}
      </View>

      <TourReadingArea scrollStyle={styles.scrolledWords} style={styles.words}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.text}>{text}</Text>
      </TourReadingArea>

      <View style={styles.actions}>
        {canGoBack && (
          <Button
            entrance="none"
            label={backLabel}
            onPress={onBack}
            size="sm"
            variant="outline"
          />
        )}
        <Button
          entrance="none"
          label={forwardLabel}
          onPress={onForward}
          size="sm"
        />
      </View>
    </>
  )
}

// Reaches past the edges of the largest screen.
const SCRIM_REACH = 6000

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    scrim: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.scrim,
    },
    // The frame around the part. Its second shadow is the dark around it.
    spotlight: {
      position: 'absolute',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      boxShadow: `0 0 0 2px ${design.ring}, 0 0 0 ${SCRIM_REACH}px ${design.scrim}`,
    },
    card: {
      position: 'absolute',
      gap: design.actionGap,
      padding: design.dialogGap,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
      boxShadow: design.panelShadow,
    },
    top: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: design.controlHeightSmall,
      // The word Skip, not the room around it, lines up with the text below.
      marginTop: -design.actionGap,
      marginEnd: -design.buttonPaddingSmall,
    },
    progress: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
    },
    // Long words give way first, so the buttons stay on the screen.
    scrolledWords: {
      flexGrow: 0,
      flexShrink: 1,
    },
    words: {
      gap: design.captionGap,
    },
    title: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
      letterSpacing: -0.2,
    },
    text: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 21,
    },
    actions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: design.actionGap,
      paddingTop: design.actionGap,
    },
  })

  return styles
}

prepareStyles(createStyles)
