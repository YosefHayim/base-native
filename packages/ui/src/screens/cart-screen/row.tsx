import type { ReactNode } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { TOUCH_SIDE } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { Icon, type IconName } from '../../icons/icon/icon'
import { CrossFade } from '../../motion/cross-fade'
import { MovingNumber } from '../../motion/moving-number/moving-number'
import { Text } from '../../words-and-labels/text/text'
import { type CartItem, isSoldOut, readBuyableQuantity } from '../cart-items'
import type { CartWords } from './words'

export interface CartRowActions {
  onQuantityChange: (item: CartItem, quantity: number) => void
  onRemove: (item: CartItem) => void
  onUndo: (item: CartItem) => void
  onSavedChange: (item: CartItem, isSavedForLater: boolean) => void
  onOpenItem: ((itemId: string) => void) | undefined
}

interface CartRowProps extends CartRowActions {
  item: CartItem
  isRemoved: boolean
  words: CartWords
  writeAmount: (cents: number) => string
}

export function CartRow({ isRemoved, ...rowProps }: CartRowProps) {
  let shownName = 'thing'

  if (isRemoved) {
    shownName = 'removed'
  }

  return (
    <CrossFade name={shownName}>
      {isRemoved && <RemovedThing {...rowProps} />}
      {isRemoved == false && <Thing {...rowProps} />}
    </CrossFade>
  )
}

type ThingProps = Omit<CartRowProps, 'isRemoved'>

function RemovedThing({ item, words, onUndo }: ThingProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.row, styles.removedRow]}>
      <Text numberOfLines={2} style={styles.removedWords}>
        {words.removed.replace('{title}', item.title)}
      </Text>
      <WordButton
        endsAtEdge={true}
        label={words.undo}
        spokenLabel={words.undoNamed.replace('{title}', item.title)}
        onPress={function undo() {
          onUndo(item)
        }}
      />
    </View>
  )
}

function Thing({
  item,
  words,
  writeAmount,
  onQuantityChange,
  onRemove,
  onSavedChange,
  onOpenItem,
}: ThingProps) {
  const styles = useStyles(createStyles)
  const { id, title, description, price, picture } = item
  const isGone = isSoldOut(item)
  const isSaved = item.savedForLater == true
  const quantity = readBuyableQuantity(item)
  const hasAmount = isGone == false && isSaved == false
  let shownPrice = writeAmount(price * quantity)

  if (isSaved) {
    shownPrice = writeAmount(price)
  }

  return (
    <View style={styles.row}>
      {picture != null && (
        <PictureButton
          label={title}
          onPress={
            onOpenItem &&
            function openItem() {
              onOpenItem(id)
            }
          }
        >
          <View style={[styles.picture, isGone && styles.faded]}>
            {picture}
          </View>
        </PictureButton>
      )}

      <View style={styles.words}>
        <View style={styles.heading}>
          <Text style={[styles.title, isGone && styles.quietTitle]}>
            {title}
          </Text>

          {isGone && <Text style={styles.soldOut}>{words.soldOut}</Text>}
          {isGone == false && (
            <MovingNumber style={styles.price}>{shownPrice}</MovingNumber>
          )}
        </View>

        {description != null && (
          <Text style={styles.description}>{description}</Text>
        )}

        <ThingNote item={item} words={words} writeAmount={writeAmount} />

        <View style={styles.actions}>
          {hasAmount && (
            <AmountControl
              item={item}
              quantity={quantity}
              words={words}
              onQuantityChange={onQuantityChange}
              onRemove={onRemove}
            />
          )}

          {isSaved && isGone == false && (
            <WordButton
              label={words.moveToCart}
              spokenLabel={words.moveNamed.replace('{title}', title)}
              onPress={function moveToCart() {
                onSavedChange(item, false)
              }}
            />
          )}

          {isSaved == false && (
            <WordButton
              label={words.saveForLater}
              spokenLabel={words.saveNamed.replace('{title}', title)}
              onPress={function saveForLater() {
                onSavedChange(item, true)
              }}
            />
          )}

          {hasAmount == false && (
            <WordButton
              label={words.remove}
              spokenLabel={words.removeNamed.replace('{title}', title)}
              onPress={function remove() {
                onRemove(item)
              }}
            />
          )}
        </View>
      </View>
    </View>
  )
}

interface ThingNoteProps {
  item: CartItem
  words: CartWords
  writeAmount: (cents: number) => string
}

// What the shop changed since somebody put it in. Quiet when nothing did.
function ThingNote({ item, words, writeAmount }: ThingNoteProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const note = writeNote({ item, words, writeAmount })

  if (note == null) {
    return null
  }

  return (
    <View style={styles.note}>
      <Icon
        color={design.foreground}
        height={15}
        name={note.sign}
        strokeWidth={1.8}
        width={15}
      />
      <Text style={styles.noteWords}>{note.line}</Text>
    </View>
  )
}

interface Note {
  sign: IconName
  line: string
}

function writeNote({ item, words, writeAmount }: ThingNoteProps): Note | null {
  const { price, priceBefore, quantity, inStock } = item

  if (isSoldOut(item)) {
    if (item.savedForLater == true) {
      return null
    }

    return { sign: 'info', line: words.soldOutLine }
  }

  if (item.savedForLater != true && inStock != null && quantity > inStock) {
    const line = words.fewerLeft
      .replace('{count}', String(inStock))
      .replace('{wanted}', String(quantity))

    return { sign: 'info', line }
  }

  // Explains why there is no plus any more.
  if (item.savedForLater != true && quantity == inStock) {
    return { sign: 'info', line: words.allThereAre }
  }

  if (priceBefore != null && price < priceBefore) {
    const saved = writeAmount(priceBefore - price)

    return {
      sign: 'trend-down',
      line: words.cheaperNow.replace('{amount}', saved),
    }
  }

  if (priceBefore != null && price > priceBefore) {
    const added = writeAmount(price - priceBefore)

    return {
      sign: 'trend-up',
      line: words.dearerNow.replace('{amount}', added),
    }
  }

  return null
}

interface AmountControlProps {
  item: CartItem
  quantity: number
  words: CartWords
  onQuantityChange: (item: CartItem, quantity: number) => void
  onRemove: (item: CartItem) => void
}

// At one, less turns into remove. So nobody has to look for another button.
function AmountControl({
  item,
  quantity,
  words,
  onQuantityChange,
  onRemove,
}: AmountControlProps) {
  const styles = useStyles(createStyles)
  const { title, inStock } = item
  const isLastOne = quantity == 1
  const hasNoMore = inStock != null && quantity >= inStock
  let lessSign: IconName = 'minus'
  let lessLabel = words.less

  if (isLastOne) {
    lessSign = 'delete'
    lessLabel = words.removeNamed
  }

  function takeOne() {
    if (isLastOne) {
      onRemove(item)
      return
    }

    onQuantityChange(item, quantity - 1)
  }

  function addOne() {
    onQuantityChange(item, quantity + 1)
  }

  return (
    <View style={styles.amount}>
      <AmountButton
        label={lessLabel.replace('{title}', title)}
        sign={lessSign}
        onPress={takeOne}
      />
      <MovingNumber style={styles.quantity}>{String(quantity)}</MovingNumber>
      <AmountButton
        disabled={hasNoMore}
        label={words.more.replace('{title}', title)}
        sign="plus"
        onPress={addOne}
      />
    </View>
  )
}

interface AmountButtonProps {
  label: string
  sign: IconName
  disabled?: boolean
  onPress: () => void
}

function AmountButton({
  label,
  sign,
  disabled = false,
  onPress,
}: AmountButtonProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [
      styles.amountButton,
      pressed && styles.pressed,
      disabled && styles.closed,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-disabled={disabled}
      disabled={disabled}
      style={pickLook}
      onPress={onPress}
    >
      <Icon
        color={design.foreground}
        height={18}
        name={sign}
        strokeWidth={1.75}
        width={18}
      />
    </Pressable>
  )
}

interface WordButtonProps {
  label: string
  spokenLabel: string
  // Its words stand right below the price, not in the middle of the button.
  endsAtEdge?: boolean
  onPress: () => void
}

function WordButton({
  label,
  spokenLabel,
  endsAtEdge = false,
  onPress,
}: WordButtonProps) {
  const styles = useStyles(createStyles)

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [
      styles.wordButton,
      endsAtEdge && styles.wordsAtEdge,
      pressed && styles.pressed,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={spokenLabel}
      accessibilityRole="button"
      style={pickLook}
      onPress={onPress}
    >
      <Text style={styles.wordButtonWords}>{label}</Text>
    </Pressable>
  )
}

interface PictureButtonProps {
  label: string
  children: ReactNode
  onPress: (() => void) | undefined
}

function PictureButton({ label, children, onPress }: PictureButtonProps) {
  if (onPress == null) {
    return children
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
    >
      {children}
    </Pressable>
  )
}

const PICTURE_SIDE = 84

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      gap: 14,
      paddingVertical: 18,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
    },
    removedRow: {
      minHeight: 56,
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 6,
    },
    removedWords: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
    },
    picture: {
      width: PICTURE_SIDE,
      height: PICTURE_SIDE,
      overflow: 'hidden',
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    faded: {
      opacity: 0.45,
    },
    words: {
      flex: 1,
      gap: 2,
    },
    heading: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 12,
    },
    title: {
      flex: 1,
      color: design.foreground,
      fontSize: 16,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: 22,
    },
    quietTitle: {
      color: design.mutedForeground,
    },
    price: {
      color: design.foreground,
      fontSize: 16,
      fontVariant: ['tabular-nums'],
      lineHeight: 22,
    },
    soldOut: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 22,
    },
    description: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 19,
    },
    note: {
      flexDirection: 'row',
      gap: 6,
      paddingTop: 4,
    },
    noteWords: {
      flex: 1,
      color: design.foreground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
      lineHeight: 17,
    },
    // The buttons are taller than they look, so they start right below the words.
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: 16,
      paddingTop: 8,
    },
    amount: {
      height: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: TOUCH_SIDE / 2,
    },
    amountButton: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    quantity: {
      minWidth: 20,
      color: design.foreground,
      fontSize: 15,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      lineHeight: 20,
      textAlign: 'center',
    },
    pressed: {
      opacity: 0.45,
    },
    closed: {
      opacity: 0.3,
    },
    wordButton: {
      minHeight: TOUCH_SIDE,
      minWidth: TOUCH_SIDE,
      justifyContent: 'center',
    },
    wordsAtEdge: {
      alignItems: 'flex-end',
    },
    wordButtonWords: {
      color: design.foreground,
      fontSize: 14,
      fontWeight: '500',
      lineHeight: 20,
    },
  })

  return styles
}

prepareStyles(createStyles)
