import { type ReactNode, useEffect, useState } from 'react'
import {
  AccessibilityInfo,
  Platform,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { Text } from '../words-and-labels/text'
import { LegalContents, LegalContentsButton } from './legal-contents'
import { type LegalWords, useLegalWords } from './legal-screen-words'
import { type LegalSection, LegalSections } from './legal-sections'
import { type LegalVersion, LegalVersions } from './legal-versions'
import { ScreenButton } from './screen-button'
import { NO_INSETS, type ScreenInsets } from './screen-insets'
import { ScreenReadingFrame } from './screen-reading-frame'
import { useReadingPlace } from './use-reading-place'

export type { LegalWords } from './legal-screen-words'
export type { LegalSection } from './legal-sections'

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
  words: passedWords,
  insets = NO_INSETS,
  style,
  onAccept,
  onSectionChange,
  onAsk,
  onBack,
}: LegalScreenProps) {
  const words = useLegalWords(passedWords)
  const styles = useStyles(createStyles)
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
          style={[styles.problem, problem == null && styles.noProblem]}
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

  // Inside the frame, each element is one area. To take one out, delete it.
  return (
    <ScreenReadingFrame
      backLabel={words.back}
      footer={footer}
      insets={insets}
      panel={
        isContentsOpen && (
          <LegalContents
            currentSectionId={place.currentPartId}
            sections={sections}
            words={passedWords}
            onOpen={openSection}
          />
        )
      }
      place={place}
      style={style}
      whereAmI={
        <LegalContentsButton
          open={isContentsOpen}
          whereAmI={currentSection?.title}
          words={passedWords}
          onPress={function changeContents() {
            setIsContentsOpen(isContentsOpen == false)
          }}
        />
      }
      onBack={onBack}
    >
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <Text style={styles.updated}>{words.updated(updatedOn)}</Text>

      <LegalVersions
        sections={sections}
        version={version}
        words={passedWords}
        onChange={changeVersion}
      />

      <LegalSections
        keepPart={place.keepPart}
        sections={sections}
        version={version}
        words={passedWords}
        onReadInFull={readInFull}
      />

      {onAsk != null && (
        <View style={styles.ask}>
          <ScreenButton label={words.ask} variant="outline" onPress={onAsk} />
        </View>
      )}
    </ScreenReadingFrame>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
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
  })

  return styles
}

prepareStyles(createStyles)
