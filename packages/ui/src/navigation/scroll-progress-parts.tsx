import {
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useEffectEvent,
  useId,
  useRef,
  useState,
} from 'react'
import {
  Pressable,
  ScrollView,
  type StyleProp,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import type { EntrancePreset } from '../motion/entrance'
import { ScrollProgressLine } from './scroll-progress-line'
import { ScrollProgressList } from './scroll-progress-list'
import type { ReadSection } from './scroll-progress-rules'
import {
  type ScrollProgressTrack,
  useReadingNow,
  useScrollProgress,
} from './scroll-progress-track'
import {
  englishScrollProgressWords,
  type ScrollProgressWords,
} from './scroll-progress-words'

export type ScrollProgressVariant = 'line' | 'bar' | 'ring'

export interface ScrollProgressProps {
  // From useScrollProgress, where no group is around it.
  track?: ScrollProgressTrack
  variant?: ScrollProgressVariant
  onSectionChange?: (title: string) => void
  words?: Partial<ScrollProgressWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

const SharedTrack = createContext<ScrollProgressTrack | null>(null)

interface ScrollProgressGroupProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

// Around the line and the text, so they know each other.
export function ScrollProgressGroup({
  children,
  style,
}: ScrollProgressGroupProps) {
  const track = useScrollProgress()

  return (
    <SharedTrack value={track}>
      <View style={style}>{children}</View>
    </SharedTrack>
  )
}

function useTrack(passedTrack: ScrollProgressTrack | undefined) {
  const groupTrack = useContext(SharedTrack)
  const track = passedTrack ?? groupTrack

  if (track == null) {
    throw new Error(
      'ScrollProgress needs a ScrollProgressGroup around it, or a track from useScrollProgress',
    )
  }

  return track
}

// The words and the track, and news for the app when the section changes.
export function useScrollProgressParts({
  track: passedTrack,
  onSectionChange,
  words: passedWords,
}: ScrollProgressProps) {
  const words = useWords(
    'scrollProgress',
    englishScrollProgressWords,
    passedWords,
  )
  const track = useTrack(passedTrack)

  useSectionNews(track, onSectionChange)

  return { track, words }
}

function useSectionNews(
  track: ScrollProgressTrack,
  onSectionChange: ((title: string) => void) | undefined,
) {
  const { sections, sectionId } = useReadingNow(track)
  const lastId = useRef<string | null>(null)

  const tellSection = useEffectEvent(function tellSection() {
    // The first one is no news, someone only opened the page.
    if (lastId.current != null) {
      onSectionChange?.(findSection(sections, sectionId).title)
    }

    lastId.current = sectionId
  })

  useEffect(
    function followSection() {
      if (sectionId != null) {
        tellSection()
      }
    },
    [sectionId],
  )
}

export interface ScrollProgressPartProps {
  track: ScrollProgressTrack
  words: ScrollProgressWords
}

export function SpokenProgressLine({ track, words }: ScrollProgressPartProps) {
  const { percent } = useReadingNow(track)
  const percentWords = writePercent(words, percent)

  return (
    <View
      accessibilityLabel={words.progress}
      accessibilityRole="progressbar"
      accessible
      aria-valuemax={100}
      aria-valuemin={0}
      aria-valuenow={percent}
      aria-valuetext={percentWords}
    >
      <ScrollProgressLine track={track} />
    </View>
  )
}

interface ListButtonProps extends ScrollProgressPartProps {
  children: ReactNode
  spokenLabel: string
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
}

// A button that opens the list of all sections.
function ListButton({
  track,
  words,
  children,
  spokenLabel,
  style,
  pressedStyle,
}: ListButtonProps) {
  const buttonRef = useRef<ViewInstance>(null)
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <Pressable
        accessibilityLabel={spokenLabel}
        accessibilityRole="button"
        aria-expanded={isOpen}
        aria-haspopup="menu"
        ref={buttonRef}
        style={function pickButtonLook({ pressed }) {
          return [style, pressed && pressedStyle]
        }}
        onPress={function openList() {
          setIsOpen(true)
        }}
      >
        {children}
      </Pressable>

      <ScrollProgressList
        buttonRef={buttonRef}
        isOpen={isOpen}
        track={track}
        words={words}
        onClose={function closeList() {
          setIsOpen(false)
        }}
      />
    </>
  )
}

export interface SectionNow {
  number: number
  count: number
  title: string
}

interface SectionListButtonProps extends ScrollProgressPartProps {
  showContent: (section: SectionNow) => ReactNode
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
}

// Without sections it only keeps its room.
export function SectionListButton({
  track,
  words,
  showContent,
  style,
  pressedStyle,
}: SectionListButtonProps) {
  const { sections, sectionId } = useReadingNow(track)
  const { number, title } = findSection(sections, sectionId)
  const count = sections.length

  if (count == 0) {
    return <View style={style} />
  }

  return (
    <ListButton
      track={track}
      words={words}
      spokenLabel={`${title}, ${writePlace(words, number, count)}`}
      style={style}
      pressedStyle={pressedStyle}
    >
      {showContent({ number, count, title })}
    </ListButton>
  )
}

interface RingListButtonProps extends ScrollProgressPartProps {
  ring: ReactNode
  // What stands in the ring: without sections, and with them.
  topSign: ReactNode
  showNumber: (number: number) => ReactNode
  style: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
}

// With sections it opens their list, without them it goes back to the top.
export function RingListButton({
  track,
  words,
  ring,
  topSign,
  showNumber,
  style,
  pressedStyle,
}: RingListButtonProps) {
  const isMotionReduced = useReducedMotion()
  const { isMeasured, sections, sectionId, percent } = useReadingNow(track)
  const { number, title } = findSection(sections, sectionId)
  const percentWords = writePercent(words, percent)

  if (sections.length == 0) {
    return (
      <Pressable
        accessibilityLabel={`${words.toTheTop}, ${percentWords}`}
        accessibilityRole="button"
        style={function pickButtonLook({ pressed }) {
          return [style, pressed && pressedStyle]
        }}
        onPress={function goToTheTop() {
          track.jumpToTop(isMotionReduced == false)
        }}
      >
        {ring}
        {/* Not before, or it would turn into a number a moment later. */}
        {isMeasured && topSign}
      </Pressable>
    )
  }

  const place = writePlace(words, number, sections.length)

  return (
    <ListButton
      track={track}
      words={words}
      spokenLabel={`${title}, ${place}, ${percentWords}`}
      style={style}
      pressedStyle={pressedStyle}
    >
      {ring}
      {showNumber(number)}
    </ListButton>
  )
}

interface ScrollProgressViewProps {
  track?: ScrollProgressTrack
  children: ReactNode
  // For a screen reader. The keyboard can then scroll it as well.
  label?: string
  contentStyle?: StyleProp<ViewStyle>
  style?: StyleProp<ViewStyle>
}

// The text that is read. Only the line and the ring follow the scroll, so
// nothing in here is drawn again.
export function ScrollProgressView({
  track: passedTrack,
  children,
  label,
  contentStyle,
  style,
}: ScrollProgressViewProps) {
  const track = useTrack(passedTrack)

  function rememberPage(view: ViewInstance | null) {
    track.keepPage(view)
  }

  return (
    <SharedTrack value={track}>
      <ScrollView
        {...track.listProps}
        {...describeLabel(label)}
        nestedScrollEnabled
        style={style}
      >
        <View collapsable={false} ref={rememberPage} style={contentStyle}>
          {children}
        </View>
      </ScrollView>
    </SharedTrack>
  )
}

function describeLabel(label: string | undefined) {
  if (label == null) {
    return {}
  }

  return {
    'aria-label': label,
    role: 'group' as const,
    tabIndex: 0 as const,
  }
}

interface ScrollSectionProps {
  // Its name in the list of sections. The section draws its own heading.
  title: string
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

export function ScrollSection({ title, children, style }: ScrollSectionProps) {
  const track = useContext(SharedTrack)
  const id = useId()
  const viewRef = useRef<ViewInstance>(null)

  if (track == null) {
    throw new Error('ScrollSection must sit inside ScrollProgressView')
  }

  const { forgetSection, keepSection, measureSection } = track

  useEffect(
    function joinTrack() {
      keepSection(id, title, viewRef.current)
      measureSection(id)

      return function leaveTrack() {
        keepSection(id, title, null)
        forgetSection(id)
      }
    },
    [forgetSection, id, keepSection, measureSection, title],
  )

  return (
    <View
      collapsable={false}
      ref={viewRef}
      style={style}
      onLayout={function measureAgain() {
        measureSection(id)
      }}
    >
      {children}
    </View>
  )
}

function findSection(
  sections: readonly ReadSection[],
  sectionId: string | null,
) {
  const place = sections.findIndex(function isCurrent({ id }) {
    return id == sectionId
  })
  const shownPlace = Math.max(0, place)

  return {
    number: shownPlace + 1,
    title: sections[shownPlace]?.title ?? '',
  }
}

function writePlace(words: ScrollProgressWords, number: number, count: number) {
  return words.sectionNow
    .replace('{number}', `${number}`)
    .replace('{count}', `${count}`)
}

function writePercent(words: ScrollProgressWords, percent: number) {
  return words.percentRead.replace('{percent}', `${percent}`)
}
