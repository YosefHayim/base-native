import type { ReactNode } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { CheckMark } from '../../icons/check-mark'
import { CrossFade } from '../../motion/cross-fade'
import { Text } from '../../words-and-labels/text/text'
import type { ReturnableItem } from './rules'

interface ItemCardProps {
  item: ReturnableItem
  price: string
  // How long it can go back, or why it can't.
  line: string | null
  hasPicturePlace: boolean
  isChosen: boolean
  isDisabled: boolean
  onPress: () => void
  // The questions about it, while it is chosen.
  children: ReactNode
}

export function ItemCard({
  item,
  price,
  line,
  hasPicturePlace,
  isChosen,
  isDisabled,
  onPress,
  children,
}: ItemCardProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const spokenParts = [item.title, item.description, price, line]
  let sheetName = 'closed'

  if (isChosen) {
    sheetName = 'open'
  }

  function pickHeaderLook({ pressed }: PressableStateCallbackType) {
    return [styles.header, pressed && styles.pressed]
  }

  return (
    <View style={[styles.card, isChosen && styles.cardChosen]}>
      <Pressable
        accessibilityLabel={spokenParts.filter(Boolean).join(', ')}
        accessibilityRole="checkbox"
        aria-checked={isChosen}
        aria-disabled={isDisabled}
        disabled={isDisabled}
        style={pickHeaderLook}
        onPress={onPress}
      >
        <View style={[styles.box, isChosen && styles.boxChosen]}>
          {isChosen && <CheckMark color={design.primaryForeground} />}
        </View>
        <ItemWords
          hasPicturePlace={hasPicturePlace}
          item={item}
          line={line}
          price={price}
        />
      </Pressable>

      <CrossFade name={sheetName}>
        {isChosen && <View style={styles.questions}>{children}</View>}
      </CrossFade>
    </View>
  )
}

interface ItemWordsProps {
  item: ReturnableItem
  price: string
  line: string | null
  // Beside items with a picture, one without keeps the place of it free. So all
  // titles start in one line.
  hasPicturePlace: boolean
}

export function ItemWords({
  item,
  price,
  line,
  hasPicturePlace,
}: ItemWordsProps) {
  const styles = useStyles(createStyles)

  return (
    <>
      {hasPicturePlace && <View style={styles.picture}>{item.picture}</View>}

      <View style={styles.words}>
        <View style={styles.heading}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.price}>{price}</Text>
        </View>
        {item.description != null && (
          <Text style={styles.quiet}>{item.description}</Text>
        )}
        {line != null && <Text style={styles.quiet}>{line}</Text>}
      </View>
    </>
  )
}

// Also the room before an item that has no box.
export const BOX_SIDE = 20
export const CARD_PADDING = 14
export const ROW_GAP = 12
const PICTURE_SIDE = 48

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    card: {
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    cardChosen: {
      borderColor: design.chosenControl,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      gap: ROW_GAP,
      padding: CARD_PADDING,
      borderRadius: design.radiusPanel,
    },
    pressed: {
      opacity: 0.6,
    },
    box: {
      width: BOX_SIDE,
      height: BOX_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: design.emptyControl,
      // Never rounder than this, or it looks like a choice of one.
      borderRadius: Math.min(design.radiusMedium, 6),
    },
    boxChosen: {
      borderColor: design.chosenControl,
      backgroundColor: design.primary,
    },
    questions: {
      gap: 16,
      marginHorizontal: CARD_PADDING,
      paddingVertical: CARD_PADDING,
      borderTopWidth: 1,
      borderColor: design.border,
    },
    picture: {
      width: PICTURE_SIDE,
      height: PICTURE_SIDE,
      overflow: 'hidden',
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    words: {
      flex: 1,
      minWidth: 0,
      gap: 2,
    },
    // A very large amount goes to the next line and stays whole.
    heading: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      columnGap: 12,
    },
    title: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
      lineHeight: 20,
    },
    price: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontVariant: ['tabular-nums'],
      lineHeight: 20,
    },
    quiet: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
  })

  return styles
}

prepareStyles(createStyles)
