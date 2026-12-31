import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import {
  ExpandingCardBox,
  ExpandingCardDescription,
  ExpandingCardPicture,
  type ExpandingCardProps,
  ExpandingCardTitle,
} from './expanding-card-parts'

export type { ExpandingCardLayout } from './expanding-card-parts'

export function ExpandingCard({
  layout = 'column',
  ratio = PICTURE_RATIO,
  ...settings
}: ExpandingCardProps) {
  const styles = useStyles(createStyles)
  const { title, description, picture } = settings
  const isRow = layout == 'row'

  return (
    <ExpandingCardBox
      {...settings}
      outsideStyle={styles.outside}
      cardStyle={[styles.card, isRow && styles.rowCard]}
      pressedStyle={styles.pressedCard}
      face={
        <>
          <ExpandingCardPicture
            style={[
              styles.picture,
              isRow && styles.rowPicture,
              isRow == false && { aspectRatio: ratio },
            ]}
          >
            <View style={styles.pictureFill}>{picture}</View>
          </ExpandingCardPicture>

          <View style={[styles.words, isRow && styles.rowWords]}>
            <ExpandingCardTitle style={styles.wordBox}>
              <Text style={styles.title}>{title}</Text>
            </ExpandingCardTitle>

            {description != null && (
              <ExpandingCardDescription style={styles.wordBox}>
                <Text style={styles.description}>{description}</Text>
              </ExpandingCardDescription>
            )}
          </View>

          <View style={styles.edge} />
        </>
      }
    />
  )
}

// Width divided by height, while the picture is above the words.
const PICTURE_RATIO = 1.5
const ROW_PICTURE_WIDTH = 104

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    outside: {
      alignSelf: 'stretch',
    },
    card: {
      flexGrow: 1,
      overflow: 'hidden',
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    rowCard: {
      flexDirection: 'row',
    },
    pressedCard: {
      opacity: 0.88,
    },
    picture: {
      width: '100%',
      overflow: 'hidden',
    },
    rowPicture: {
      width: ROW_PICTURE_WIDTH,
      minHeight: ROW_PICTURE_WIDTH,
    },
    pictureFill: {
      ...StyleSheet.absoluteFill,
    },
    words: {
      gap: 3,
      padding: design.dialogGap,
    },
    rowWords: {
      flex: 1,
      justifyContent: 'center',
    },
    // As wide as its longest line: that decides how far the words can grow.
    wordBox: {
      maxWidth: '100%',
      alignSelf: 'flex-start',
    },
    title: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
      letterSpacing: -0.3,
      lineHeight: design.titleSize * 1.25,
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: design.labelSize * 1.4,
    },
    // Lies on the picture too, so the border takes no room from it.
    edge: {
      ...StyleSheet.absoluteFill,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      pointerEvents: 'none',
    },
  })

  return styles
}

prepareStyles(createStyles)
