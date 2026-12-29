import { type ReactNode, useRef, useState } from 'react'
import {
  Platform,
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import type { SharedWords } from '../design/language'
import { Text } from '../design/text'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { Icon, type IconName } from '../icons/icon'
import { Entrance } from '../motion/entrance'
import { MovingNumber } from '../motion/moving-number'
import { countMinutesLeft, countWords } from './reading-time'
import type { ScreenInsets } from './screen-frame'
import { ScreenReadingFrame } from './screen-reading-frame'
import { useReadingPlace } from './use-reading-place'

export type ArticlePart =
  | { kind: 'paragraph' | 'heading' | 'quote'; text: string }
  | { kind: 'picture'; picture: ReactNode; line?: string }

export type ArticleLetterSize = 'small' | 'normal' | 'large' | 'huge'

export interface ArticleAuthor {
  name: string
  picture?: ReactNode
}

export interface NextArticle {
  title: string
  line?: string
  picture?: ReactNode
  onOpen: () => void
}

export interface ArticleWords {
  back: string
  minutesLeft: (minutes: number) => string
  finished: string
  letterSize: string
  letterSizes: Record<ArticleLetterSize, string>
  next: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    articleScreen: ArticleListWords
  }
}

interface ArticleListWords extends Pick<SharedWords, 'back'> {
  minutesLeft: (minutes: number) => string
  finished: string
  letterSize: string
  letterSizeSmall: string
  letterSizeNormal: string
  letterSizeLarge: string
  letterSizeHuge: string
  next: string
}

const englishWords = {
  minutesLeft(minutes: number) {
    return `${minutes} min left`
  },
  finished: 'Finished',
  next: 'Read next',
  // Only heard, with a screen reader.
  letterSize: 'Letter size',
  letterSizeSmall: 'Small letters',
  letterSizeNormal: 'Normal letters',
  letterSizeLarge: 'Large letters',
  letterSizeHuge: 'Huge letters',
}

const NO_INSETS: ScreenInsets = { top: 0, bottom: 0 }

const letterSizeOrder = ['small', 'normal', 'large', 'huge'] as const

interface ArticleScreenProps {
  title: string
  line?: string
  picture?: ReactNode
  author?: ArticleAuthor
  // Written the way people read a date, such as 3 December.
  publishedOn?: string
  parts: readonly ArticlePart[]
  next?: NextArticle
  defaultLetterSize?: ArticleLetterSize
  // The part to open at: the one from onPartChange last time.
  firstPart?: number
  words?: Partial<ArticleWords>
  insets?: ScreenInsets
  style?: StyleProp<ViewStyle>
  onLetterSizeChange?: ((letterSize: ArticleLetterSize) => void) | undefined
  onPartChange?: ((partNumber: number) => void) | undefined
  onFinish?: (() => void) | undefined
  onBack?: (() => void) | undefined
}

export function ArticleScreen({
  title,
  line,
  picture,
  author,
  publishedOn,
  parts,
  next,
  defaultLetterSize = 'normal',
  firstPart,
  words: ownWords,
  insets = NO_INSETS,
  style,
  onLetterSizeChange,
  onPartChange,
  onFinish,
  onBack,
}: ArticleScreenProps) {
  const { letterSizes: ownLetterSizes, ...ownFlatWords } = ownWords ?? {}
  const words = useWords('articleScreen', englishWords, ownFlatWords)
  const letterSizes: Record<ArticleLetterSize, string> = {
    small: words.letterSizeSmall,
    normal: words.letterSizeNormal,
    large: words.letterSizeLarge,
    huge: words.letterSizeHuge,
    ...ownLetterSizes,
  }
  const looks = useLooks(describeLooks)
  const [letterSize, setLetterSize] = useState(defaultLetterSize)
  const [areSizesOpen, setAreSizesOpen] = useState(false)
  // Someone who scrolls back up doesn't finish the same article twice.
  const finishedTitle = useRef<string | null>(null)

  const wordCount = countWords(parts.map(readPartText))

  const [minutesLeft, setMinutesLeft] = useState(
    countMinutesLeft({ wordCount, readShare: 0 }),
  )

  let firstPartId: string | undefined

  if (firstPart != null) {
    firstPartId = `${firstPart}`
  }

  const place = useReadingPlace({
    firstPartId,
    onPartChange: function tellPart(partId) {
      onPartChange?.(Number(partId))
    },
    onRead: function countDown(readShare) {
      const nextMinutesLeft = countMinutesLeft({ wordCount, readShare })

      if (nextMinutesLeft == minutesLeft) {
        return
      }

      setMinutesLeft(nextMinutesLeft)

      if (nextMinutesLeft == 0 && finishedTitle.current != title) {
        finishedTitle.current = title
        onFinish?.()
      }
    },
  })

  let timeLeft = words.minutesLeft(minutesLeft)

  if (minutesLeft == 0) {
    timeLeft = words.finished
  }

  function changeLetterSize(nextLetterSize: ArticleLetterSize) {
    if (nextLetterSize == letterSize) {
      return
    }

    place.holdPlace()
    setLetterSize(nextLetterSize)
    onLetterSizeChange?.(nextLetterSize)
  }

  return (
    <ScreenReadingFrame
      action={
        <LetterSizeButton
          isOpen={areSizesOpen}
          label={words.letterSize}
          onPress={function changeOpen() {
            setAreSizesOpen(areSizesOpen == false)
          }}
        />
      }
      backLabel={words.back}
      insets={insets}
      panel={
        areSizesOpen && (
          <LetterSizes
            chosen={letterSize}
            labels={letterSizes}
            onChoose={changeLetterSize}
          />
        )
      }
      place={place}
      style={style}
      whereAmI={
        <MovingNumber usualEffect="roll" style={looks.timeLeft}>
          {timeLeft}
        </MovingNumber>
      }
      onBack={onBack}
    >
      <Text accessibilityRole="header" style={looks.title}>
        {title}
      </Text>
      {line != null && <Text style={looks.line}>{line}</Text>}

      {(author != null || publishedOn != null) && (
        <View style={looks.author}>
          {author?.picture}
          <View>
            {author != null && (
              <Text style={looks.authorName}>{author.name}</Text>
            )}
            {publishedOn != null && (
              <Text style={looks.published}>{publishedOn}</Text>
            )}
          </View>
        </View>
      )}

      {picture != null && <View style={looks.picture}>{picture}</View>}

      <View style={looks.parts}>
        {parts.map(function showPart(part, partNumber) {
          const partId = `${partNumber}`

          return (
            <View
              key={partId}
              ref={function keepPart(partView) {
                place.keepPart(partId, partView)
              }}
            >
              <Part letterSize={letterSize} part={part} />
            </View>
          )
        })}
      </View>

      {next != null && <Next label={words.next} next={next} />}
    </ScreenReadingFrame>
  )
}

function readPartText(part: ArticlePart): string {
  if (part.kind == 'picture') {
    return part.line ?? ''
  }

  return part.text
}

interface PartProps {
  part: ArticlePart
  letterSize: ArticleLetterSize
}

function Part({ part, letterSize }: PartProps) {
  const looks = useLooks(describeLooks)

  const sizeLooks = {
    small: looks.lettersSmall,
    normal: looks.lettersNormal,
    large: looks.lettersLarge,
    huge: looks.lettersHuge,
  }

  switch (part.kind) {
    case 'paragraph':
      return (
        <Text
          selectable={true}
          style={[looks.paragraph, sizeLooks[letterSize]]}
        >
          {part.text}
        </Text>
      )

    case 'heading':
      return (
        <Text accessibilityRole="header" style={looks.heading}>
          {part.text}
        </Text>
      )

    case 'quote':
      return <Text style={looks.quote}>{part.text}</Text>

    case 'picture':
      return (
        <View style={looks.pictureInside}>
          {part.picture}
          {part.line != null && (
            <Text style={looks.pictureLine}>{part.line}</Text>
          )}
        </View>
      )
  }
}

interface LetterSizeButtonProps {
  label: string
  isOpen: boolean
  onPress: () => void
}

function LetterSizeButton({ label, isOpen, onPress }: LetterSizeButtonProps) {
  const looks = useLooks(describeLooks)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ expanded: isOpen }}
      aria-expanded={isOpen}
      style={looks.sizeButton}
      onPress={onPress}
    >
      <Text allowFontScaling={false} style={looks.sizeButtonSmall}>
        A
      </Text>
      <Text allowFontScaling={false} style={looks.sizeButtonLarge}>
        A
      </Text>
    </Pressable>
  )
}

interface LetterSizesProps {
  chosen: ArticleLetterSize
  labels: Record<ArticleLetterSize, string>
  onChoose: (letterSize: ArticleLetterSize) => void
}

// Each letter stands there in the size it gives, so nobody has to try them all.
function LetterSizes({ chosen, labels, onChoose }: LetterSizesProps) {
  const looks = useLooks(describeLooks)

  const sizeLooks = {
    small: looks.lettersSmall,
    normal: looks.lettersNormal,
    large: looks.lettersLarge,
    huge: looks.lettersHuge,
  }

  return (
    <Entrance preset="fade" style={looks.sizes}>
      <View accessibilityRole="radiogroup" style={looks.sizesInside}>
        {letterSizeOrder.map(function showSize(letterSize) {
          const isChosen = letterSize == chosen

          return (
            <Pressable
              accessibilityLabel={labels[letterSize]}
              accessibilityRole="radio"
              accessibilityState={{ checked: isChosen }}
              aria-checked={isChosen}
              key={letterSize}
              style={looks.size}
              onPress={function choose() {
                onChoose(letterSize)
              }}
            >
              <Text
                style={[
                  looks.sizeLetter,
                  sizeLooks[letterSize],
                  isChosen && looks.sizeLetterChosen,
                ]}
              >
                A
              </Text>
              <View
                style={[looks.sizeLine, isChosen && looks.sizeLineChosen]}
              />
            </Pressable>
          )
        })}
      </View>
    </Entrance>
  )
}

interface NextProps {
  label: string
  next: NextArticle
}

function Next({ label, next }: NextProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)

  const isRightToLeft = useRightToLeft()
  let nextArrow: IconName = 'chevron-right'

  if (isRightToLeft) {
    nextArrow = 'chevron-left'
  }

  function pickNextLook({ pressed }: PressableStateCallbackType) {
    return [looks.next, pressed && looks.pressed]
  }

  return (
    <Pressable
      accessibilityRole="button"
      style={pickNextLook}
      onPress={next.onOpen}
    >
      <Text style={looks.nextLabel}>{label}</Text>

      <View style={looks.nextRow}>
        <View style={looks.nextWords}>
          <Text style={looks.nextTitle}>{next.title}</Text>
          {next.line != null && (
            <Text style={looks.published}>{next.line}</Text>
          )}
        </View>

        {next.picture != null && (
          <View style={looks.nextPicture}>{next.picture}</View>
        )}

        <Icon
          color={design.mutedForeground}
          height={20}
          name={nextArrow}
          width={20}
        />
      </View>
    </Pressable>
  )
}

const TOUCH_SIDE = 44

// Letters with feet lead the eye along a long line.
const READING_LETTERS = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'ui-serif, Georgia, serif',
})

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    timeLeft: {
      color: design.mutedForeground,
      fontSize: 15,
      fontVariant: ['tabular-nums'],
      fontWeight: '500',
      lineHeight: 20,
    },
    title: {
      color: design.foreground,
      fontSize: 34,
      fontWeight: '700',
      letterSpacing: -1,
      lineHeight: 40,
    },
    line: {
      marginTop: 12,
      color: design.mutedForeground,
      fontSize: 18,
      lineHeight: 26,
    },
    author: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      marginTop: 20,
    },
    authorName: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 20,
    },
    published: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
    },
    picture: {
      overflow: 'hidden',
      marginTop: 24,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
    },
    parts: {
      gap: 22,
      marginTop: 28,
    },
    paragraph: {
      color: design.foreground,
      fontFamily: READING_LETTERS,
    },
    lettersSmall: {
      fontSize: 16,
      lineHeight: 26,
    },
    lettersNormal: {
      fontSize: 19,
      lineHeight: 31,
    },
    lettersLarge: {
      fontSize: 23,
      lineHeight: 36,
    },
    lettersHuge: {
      fontSize: 28,
      lineHeight: 42,
    },
    heading: {
      marginTop: 14,
      color: design.foreground,
      fontSize: 22,
      fontWeight: '700',
      letterSpacing: -0.4,
      lineHeight: 28,
    },
    quote: {
      paddingVertical: 14,
      color: design.foreground,
      fontFamily: READING_LETTERS,
      fontSize: 27,
      fontStyle: 'italic',
      letterSpacing: -0.4,
      lineHeight: 36,
    },
    pictureInside: {
      gap: 10,
    },
    pictureLine: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
    },
    sizeButton: {
      minWidth: TOUCH_SIDE,
      height: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'baseline',
      justifyContent: 'center',
      gap: 1,
      paddingTop: 9,
    },
    sizeButtonSmall: {
      color: design.foreground,
      fontSize: 14,
      fontWeight: '600',
    },
    sizeButtonLarge: {
      color: design.foreground,
      fontSize: 21,
      fontWeight: '600',
    },
    sizes: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      borderBottomWidth: 1,
      borderColor: design.border,
      backgroundColor: design.background,
    },
    sizesInside: {
      width: '100%',
      maxWidth: 440,
      alignSelf: 'center',
      flexDirection: 'row',
      paddingHorizontal: 24,
    },
    size: {
      flex: 1,
      height: 72,
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: 8,
    },
    sizeLetter: {
      color: design.mutedForeground,
      fontFamily: READING_LETTERS,
    },
    sizeLetterChosen: {
      color: design.foreground,
    },
    sizeLine: {
      width: 28,
      height: 2,
      backgroundColor: design.transparent,
    },
    sizeLineChosen: {
      backgroundColor: design.primaryInk,
    },
    next: {
      gap: 8,
      marginTop: 48,
      paddingTop: 20,
      borderTopWidth: 1,
      borderColor: design.border,
    },
    nextLabel: {
      color: design.mutedForeground,
      fontSize: 14,
      fontWeight: '500',
      lineHeight: 20,
    },
    nextRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 16,
    },
    nextWords: {
      flex: 1,
      gap: 4,
    },
    nextTitle: {
      color: design.foreground,
      fontSize: 20,
      fontWeight: '700',
      letterSpacing: -0.4,
      lineHeight: 26,
    },
    nextPicture: {
      overflow: 'hidden',
      width: 72,
      height: 72,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
    },
    pressed: {
      opacity: 0.6,
    },
  })

  return looks
}

prepareLooks(describeLooks)
