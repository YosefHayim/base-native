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
  type PressableStateCallbackType,
  ScrollView,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import { ScrollProgressLine } from './scroll-progress-line'
import { ScrollProgressList } from './scroll-progress-list'
import { ScrollProgressRing } from './scroll-progress-ring'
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

export {
  type ScrollProgressTrack,
  useScrollProgress,
} from './scroll-progress-track'

export type ScrollProgressVariant = 'line' | 'bar' | 'ring'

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

interface ScrollProgressProps {
  // From useScrollProgress, where no group is around it.
  track?: ScrollProgressTrack
  variant?: ScrollProgressVariant
  onSectionChange?: (title: string) => void
  words?: Partial<ScrollProgressWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

export function ScrollProgress({
  track: passedTrack,
  variant = 'line',
  onSectionChange,
  words: passedWords,
  style,
  entrance,
}: ScrollProgressProps) {
  const looks = useLooks(describeLooks)
  const words = useWords(
    'scrollProgress',
    englishScrollProgressWords,
    passedWords,
  )
  const track = useTrack(passedTrack)

  useSectionNews(track, onSectionChange)

  if (variant == 'ring') {
    return (
      <Entrance preset={entrance} style={[looks.ring, style]}>
        <RingButton track={track} words={words} />
      </Entrance>
    )
  }

  return (
    <Entrance preset={entrance} style={[looks.line, style]}>
      <Line track={track} words={words} />
      {variant == 'bar' && <SectionButton track={track} words={words} />}
    </Entrance>
  )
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

interface PartProps {
  track: ScrollProgressTrack
  words: ScrollProgressWords
}

function Line({ track, words }: PartProps) {
  const { percent } = useReadingNow(track)
  const percentWords = writePercent(words, percent)

  return (
    <View
      accessibilityLabel={words.progress}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: percent }}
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

// The name of the section someone reads. Opens the list of all of them.
function SectionButton({ track, words }: PartProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)
  const buttonRef = useRef<ViewInstance>(null)
  const [isOpen, setIsOpen] = useState(false)
  const { sections, sectionId } = useReadingNow(track)
  const { number, title } = findSection(sections, sectionId)

  if (sections.length == 0) {
    return <View style={looks.sectionButton} />
  }

  function pickButtonLook({ pressed }: PressableStateCallbackType) {
    return [looks.sectionButton, pressed && looks.pressed]
  }

  return (
    <>
      <Pressable
        accessibilityLabel={`${title}, ${writePlace(words, number, sections.length)}`}
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        ref={buttonRef}
        style={pickButtonLook}
        onPress={function openList() {
          setIsOpen(true)
        }}
      >
        <Text numberOfLines={1} style={looks.sectionTitle}>
          {title}
        </Text>
        <Text style={looks.sectionCount}>{`${number}/${sections.length}`}</Text>
        <Icon
          color={design.mutedForeground}
          height={16}
          name="chevron-down"
          width={16}
        />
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

// With sections it opens their list, without them it goes back to the top.
function RingButton({ track, words }: PartProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const buttonRef = useRef<ViewInstance>(null)
  const [isOpen, setIsOpen] = useState(false)
  const { isMeasured, sections, sectionId, percent } = useReadingNow(track)
  const { number, title } = findSection(sections, sectionId)
  const percentWords = writePercent(words, percent)

  function pickButtonLook({ pressed }: PressableStateCallbackType) {
    return [looks.ringButton, pressed && looks.pressed]
  }

  if (sections.length == 0) {
    return (
      <Pressable
        accessibilityLabel={`${words.toTheTop}, ${percentWords}`}
        accessibilityRole="button"
        style={pickButtonLook}
        onPress={function goToTheTop() {
          track.jumpToTop(isMotionReduced == false)
        }}
      >
        <ScrollProgressRing track={track} />
        {/* Not before, or it would turn into a number a moment later. */}
        {isMeasured && <UpArrow />}
      </Pressable>
    )
  }

  const place = writePlace(words, number, sections.length)

  return (
    <>
      <Pressable
        accessibilityLabel={`${title}, ${place}, ${percentWords}`}
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        ref={buttonRef}
        style={pickButtonLook}
        onPress={function openList() {
          setIsOpen(true)
        }}
      >
        <ScrollProgressRing track={track} />
        <Text allowFontScaling={false} style={looks.ringNumber}>
          {number}
        </Text>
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

function UpArrow() {
  const design = useDesign()

  return (
    <Icon color={design.foreground} height={18} name="arrow-up" width={18} />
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

const TOUCH_SIDE = 44

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    line: {
      alignSelf: 'stretch',
    },
    ring: {
      alignSelf: 'flex-start',
    },
    sectionButton: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    sectionTitle: {
      flex: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    sectionCount: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontVariant: ['tabular-nums'],
    },
    ringButton: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: TOUCH_SIDE / 2,
    },
    ringNumber: {
      color: design.foreground,
      fontSize: 14,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
    },
    pressed: {
      opacity: 0.6,
    },
  })

  return looks
}

prepareLooks(describeLooks)
