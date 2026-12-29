import { type ReactNode, useEffect, useState } from 'react'
import {
  AccessibilityInfo,
  Platform,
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
import type { SharedWords } from '../design/language'
import { Text } from '../design/text'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { Entrance } from '../motion/entrance'
import { countMinutesLeft, countWords } from './reading-time'
import { ScreenButton } from './screen-button'
import type { ScreenInsets } from './screen-frame'
import { ScreenReadingFrame } from './screen-reading-frame'
import { useReadingPlace } from './use-reading-place'

export interface LegalSection {
  id: string
  title: string
  // The whole section in one plain sentence.
  short: string
  paragraphs: readonly string[]
  // Different since this person last agreed.
  changed?: boolean
}

export interface LegalWords extends Pick<SharedWords, 'back'> {
  contents: string
  closeContents: string
  updated: (updatedOn: string) => string
  shortVersion: string
  fullText: string
  minutes: (minutes: number) => string
  // Say which of the two versions counts.
  whatCounts: string
  whatCountsInShort: string
  changed: string
  ask: string
  accept: string
  failed: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    legalScreen: LegalWords
  }
}

const englishWords = {
  contents: 'Contents',
  updated(updatedOn: string) {
    return `Updated ${updatedOn}`
  },
  shortVersion: 'In short',
  fullText: 'Full text',
  minutes(minutes: number) {
    return `${minutes} min`
  },
  whatCounts:
    'Every part starts with what it means in plain words. The text below it is what counts.',
  whatCountsInShort:
    'This is only a summary, and the full text is what counts. Press a part to read all of it.',
  changed: 'Changed',
  ask: 'Ask us about this',
  accept: 'I agree',
  failed: "We couldn't save that. Check your connection and try again.",
  // Only heard, with a screen reader.
  closeContents: 'Close contents',
}

const NO_INSETS: ScreenInsets = { top: 0, bottom: 0 }

type LegalVersion = 'short' | 'full'

interface LegalScreenProps {
  title: string
  // Written the way people read a date, such as 3 December 2026.
  updatedOn: string
  sections: readonly LegalSection[]
  defaultVersion?: LegalVersion
  // The section to open at: the one from onSectionChange last time, or one a link points to.
  firstSectionId?: string
  words?: Partial<LegalWords>
  insets?: ScreenInsets
  style?: StyleProp<ViewStyle>
  onAccept?: (() => ScreenAnswer | Promise<ScreenAnswer>) | undefined
  onSectionChange?: ((sectionId: string) => void) | undefined
  onAsk?: (() => void) | undefined
  onBack?: (() => void) | undefined
}

// Terms, a privacy policy, or any other text that people agree to.
export function LegalScreen({
  title,
  updatedOn,
  sections,
  defaultVersion = 'full',
  firstSectionId,
  words: ownWords,
  insets = NO_INSETS,
  style,
  onAccept,
  onSectionChange,
  onAsk,
  onBack,
}: LegalScreenProps) {
  const words = useWords('legalScreen', englishWords, ownWords)
  const looks = useLooks(describeLooks)
  const [version, setVersion] = useState<LegalVersion>(defaultVersion)
  const [isContentsOpen, setIsContentsOpen] = useState(false)
  const { isSending, problem, send } = useScreenSend(words.failed)

  const place = useReadingPlace({
    firstPartId: firstSectionId,
    onPartChange: onSectionChange,
  })

  const currentSection = sections.find(function isCurrent(section) {
    return section.id == place.currentPartId
  })

  let whereAmI = words.contents

  if (currentSection != null) {
    whereAmI = currentSection.title
  }

  useEffect(
    function sayProblem() {
      // The other systems read a changed message by themselves.
      if (problem != null && Platform.OS == 'ios') {
        AccessibilityInfo.announceForAccessibility(problem.message)
      }
    },
    [problem],
  )

  function changeVersion(nextVersion: LegalVersion) {
    if (nextVersion == version) {
      return
    }

    if (currentSection != null) {
      place.holdPlace(currentSection.id)
    }

    setVersion(nextVersion)
  }

  function readInFull(sectionId: string) {
    place.holdPlace(sectionId)
    setVersion('full')
  }

  function openSection(sectionId: string) {
    setIsContentsOpen(false)
    place.jumpTo(sectionId)
  }

  function accept() {
    if (onAccept != null) {
      send(onAccept)
    }
  }

  let footer: ReactNode = null

  if (onAccept != null) {
    footer = (
      <>
        <Text
          accessibilityLiveRegion="polite"
          style={[looks.problem, problem == null && looks.noProblem]}
        >
          {problem?.message}
        </Text>
        <ScreenButton
          isWaiting={isSending}
          label={words.accept}
          onPress={accept}
        />
      </>
    )
  }

  let whatCounts = words.whatCounts

  if (version == 'short') {
    whatCounts = words.whatCountsInShort
  }

  return (
    <ScreenReadingFrame
      backLabel={words.back}
      footer={footer}
      insets={insets}
      panel={
        isContentsOpen && (
          <Contents
            changedLabel={words.changed}
            currentSectionId={place.currentPartId}
            sections={sections}
            onOpen={openSection}
          />
        )
      }
      place={place}
      style={style}
      whereAmI={
        <ContentsButton
          closeLabel={words.closeContents}
          isOpen={isContentsOpen}
          openLabel={words.contents}
          whereAmI={whereAmI}
          onPress={function changeContents() {
            setIsContentsOpen(isContentsOpen == false)
          }}
        />
      }
      onBack={onBack}
    >
      <Text accessibilityRole="header" style={looks.title}>
        {title}
      </Text>
      <Text style={looks.updated}>{words.updated(updatedOn)}</Text>

      <VersionTabs
        sections={sections}
        version={version}
        words={words}
        onChange={changeVersion}
      />

      <Text style={looks.whatCounts}>{whatCounts}</Text>

      {sections.map(function showSection(section, position) {
        return (
          <Section
            changedLabel={words.changed}
            isFull={version == 'full'}
            key={section.id}
            number={position + 1}
            partRef={function keepSection(sectionView) {
              place.keepPart(section.id, sectionView)
            }}
            section={section}
            onReadInFull={readInFull}
          />
        )
      })}

      {onAsk != null && (
        <View style={looks.ask}>
          <ScreenButton label={words.ask} variant="outline" onPress={onAsk} />
        </View>
      )}
    </ScreenReadingFrame>
  )
}

interface VersionTabsProps {
  sections: readonly LegalSection[]
  version: LegalVersion
  words: LegalWords
  onChange: (version: LegalVersion) => void
}

// Both versions say how long they take, so nobody has to guess.
function VersionTabs({ sections, version, words, onChange }: VersionTabsProps) {
  const looks = useLooks(describeLooks)

  const shortTexts = sections.map(function pickShort(section) {
    return section.short
  })

  const fullTexts = sections.flatMap(function pickFull(section) {
    return [section.short, ...section.paragraphs]
  })

  const shortMinutes = countMinutesLeft({
    wordCount: countWords(shortTexts),
    readShare: 0,
  })

  const fullMinutes = countMinutesLeft({
    wordCount: countWords(fullTexts),
    readShare: 0,
  })

  return (
    <View accessibilityRole="tablist" style={looks.tabs}>
      <VersionTab
        isChosen={version == 'full'}
        label={words.fullText}
        minutes={words.minutes(fullMinutes)}
        onPress={function chooseFull() {
          onChange('full')
        }}
      />
      <VersionTab
        isChosen={version == 'short'}
        label={words.shortVersion}
        minutes={words.minutes(shortMinutes)}
        onPress={function chooseShort() {
          onChange('short')
        }}
      />
    </View>
  )
}

interface VersionTabProps {
  isChosen: boolean
  label: string
  minutes: string
  onPress: () => void
}

function VersionTab({ isChosen, label, minutes, onPress }: VersionTabProps) {
  const looks = useLooks(describeLooks)

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: isChosen }}
      aria-selected={isChosen}
      style={[looks.tab, isChosen && looks.tabChosen]}
      onPress={onPress}
    >
      <Text style={[looks.tabLabel, isChosen && looks.tabLabelChosen]}>
        {label}
      </Text>
      <Text style={looks.tabMinutes}>{minutes}</Text>
    </Pressable>
  )
}

interface SectionProps {
  section: LegalSection
  number: number
  isFull: boolean
  changedLabel: string
  partRef: (sectionView: ViewInstance | null) => void
  onReadInFull: (sectionId: string) => void
}

function Section({
  section,
  number,
  isFull,
  changedLabel,
  partRef,
  onReadInFull,
}: SectionProps) {
  const looks = useLooks(describeLooks)

  const heading = (
    <>
      <View style={looks.sectionHeading}>
        <Text style={looks.sectionNumber}>{number}</Text>
        <Text accessibilityRole="header" style={looks.sectionTitle}>
          {section.title}
        </Text>
        {section.changed && <Text style={looks.changed}>{changedLabel}</Text>}
      </View>
      <Text style={looks.short}>{section.short}</Text>
    </>
  )

  function pickSectionLook({ pressed }: PressableStateCallbackType) {
    return [looks.sectionShort, pressed && looks.pressed]
  }

  if (isFull == false) {
    return (
      <View ref={partRef}>
        <Pressable
          accessibilityRole="button"
          style={pickSectionLook}
          onPress={function openInFull() {
            onReadInFull(section.id)
          }}
        >
          {heading}
        </Pressable>
      </View>
    )
  }

  return (
    <View ref={partRef} style={looks.sectionFull}>
      {heading}

      <View style={looks.paragraphs}>
        {section.paragraphs.map(function showParagraph(paragraph) {
          return (
            <Text key={paragraph} selectable={true} style={looks.paragraph}>
              {paragraph}
            </Text>
          )
        })}
      </View>
    </View>
  )
}

interface ContentsButtonProps {
  isOpen: boolean
  whereAmI: string
  openLabel: string
  closeLabel: string
  onPress: () => void
}

// Says which part is on the screen. A press shows all of them.
function ContentsButton({
  isOpen,
  whereAmI,
  openLabel,
  closeLabel,
  onPress,
}: ContentsButtonProps) {
  const design = useDesign()
  const looks = useLooks(describeLooks)

  let label = openLabel
  let shownWords = whereAmI
  let signName: 'chevron-down' | 'chevron-up' = 'chevron-down'

  if (isOpen) {
    label = closeLabel
    shownWords = openLabel
    signName = 'chevron-up'
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ expanded: isOpen }}
      aria-expanded={isOpen}
      style={looks.contentsButton}
      onPress={onPress}
    >
      <Text numberOfLines={1} style={looks.contentsButtonWords}>
        {shownWords}
      </Text>
      <Icon
        color={design.mutedForeground}
        height={16}
        name={signName}
        width={16}
      />
    </Pressable>
  )
}

interface ContentsProps {
  sections: readonly LegalSection[]
  currentSectionId: string | null
  changedLabel: string
  onOpen: (sectionId: string) => void
}

function Contents({
  sections,
  currentSectionId,
  changedLabel,
  onOpen,
}: ContentsProps) {
  const looks = useLooks(describeLooks)

  function pickRowLook({ pressed }: PressableStateCallbackType) {
    return [looks.contentsRow, pressed && looks.pressed]
  }

  return (
    <Entrance preset="fade" style={looks.contents}>
      <ScrollView contentContainerStyle={looks.contentsList}>
        {sections.map(function showRow(section, position) {
          const isCurrent = section.id == currentSectionId
          let spokenTitle = section.title

          if (section.changed) {
            spokenTitle = `${section.title}, ${changedLabel}`
          }

          return (
            <Pressable
              accessibilityLabel={spokenTitle}
              accessibilityRole="button"
              accessibilityState={{ selected: isCurrent }}
              key={section.id}
              style={pickRowLook}
              onPress={function openSection() {
                onOpen(section.id)
              }}
            >
              <Text style={looks.contentsNumber}>{position + 1}</Text>
              <Text
                style={[
                  looks.contentsTitle,
                  isCurrent && looks.contentsTitleCurrent,
                ]}
              >
                {section.title}
              </Text>
              {section.changed && (
                <Text style={looks.changed}>{changedLabel}</Text>
              )}
            </Pressable>
          )
        })}
      </ScrollView>
    </Entrance>
  )
}

const TOUCH_SIDE = 44

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    title: {
      color: design.foreground,
      fontSize: 30,
      fontWeight: '700',
      letterSpacing: -0.8,
      lineHeight: 36,
    },
    updated: {
      marginTop: 8,
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
    },
    tabs: {
      flexDirection: 'row',
      gap: 24,
      marginTop: 20,
      borderBottomWidth: 1,
      borderColor: design.border,
    },
    tab: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      marginBottom: -1,
      borderBottomWidth: 2,
      borderColor: design.transparent,
    },
    tabChosen: {
      borderColor: design.primaryInk,
    },
    tabLabel: {
      color: design.mutedForeground,
      fontSize: 15,
      fontWeight: '600',
    },
    tabLabelChosen: {
      color: design.foreground,
    },
    tabMinutes: {
      color: design.mutedForeground,
      fontSize: 13,
      fontVariant: ['tabular-nums'],
    },
    whatCounts: {
      marginTop: 16,
      marginBottom: 12,
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
    },
    sectionFull: {
      paddingTop: 24,
      paddingBottom: 20,
    },
    sectionShort: {
      paddingVertical: 16,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
    },
    sectionHeading: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 10,
    },
    sectionNumber: {
      color: design.mutedForeground,
      fontSize: 15,
      fontVariant: ['tabular-nums'],
      lineHeight: 21,
    },
    sectionTitle: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: 15,
      fontWeight: '500',
      lineHeight: 21,
    },
    changed: {
      color: design.primaryInk,
      fontSize: 13,
      fontWeight: '600',
    },
    short: {
      marginTop: 6,
      color: design.foreground,
      fontSize: 20,
      fontWeight: '600',
      letterSpacing: -0.3,
      lineHeight: 27,
    },
    paragraphs: {
      gap: 12,
      marginTop: 14,
    },
    paragraph: {
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 24,
    },
    pressed: {
      opacity: 0.6,
    },
    ask: {
      marginTop: 20,
    },
    problem: {
      color: design.destructiveInk,
      fontSize: 14,
      lineHeight: 19,
      textAlign: 'center',
    },
    noProblem: {
      display: 'none',
    },
    contentsButton: {
      minHeight: TOUCH_SIDE,
      maxWidth: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingHorizontal: 8,
    },
    contentsButtonWords: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
    },
    contents: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.background,
    },
    contentsList: {
      width: '100%',
      maxWidth: 560,
      alignSelf: 'center',
      paddingVertical: 12,
      paddingHorizontal: 24,
    },
    contentsRow: {
      minHeight: 52,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
    },
    contentsNumber: {
      width: 20,
      color: design.mutedForeground,
      fontSize: 15,
      fontVariant: ['tabular-nums'],
    },
    contentsTitle: {
      flex: 1,
      color: design.foreground,
      fontSize: 16,
      lineHeight: 22,
    },
    contentsTitleCurrent: {
      fontWeight: '700',
    },
  })

  return looks
}

prepareLooks(describeLooks)
