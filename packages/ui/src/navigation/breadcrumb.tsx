import { useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useWords } from '../hooks/use-words'
import { ChevronLeftIcon } from '../icons/single/chevron-left-glyph'
import { ChevronRightIcon } from '../icons/single/chevron-right-glyph'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  type Crumb,
  EARLIER_PAGES_WIDTH,
  EarlierPages,
} from './breadcrumb-earlier'
import { countFoldedCrumbs, guessFoldedCrumbs } from './breadcrumb-fold'
import {
  type BreadcrumbWords,
  englishBreadcrumbWords,
} from './breadcrumb-words'

interface BreadcrumbProps {
  // From the first page to this one, so the last is where people are.
  crumbs: readonly Crumb[]
  onCrumbPress?: (id: string) => void
  words?: SomeWords<BreadcrumbWords>
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

function ignorePress() {}

export function Breadcrumb({
  crumbs,
  onCrumbPress = ignorePress,
  words: passedWords,
  style,
  entrance,
}: BreadcrumbProps) {
  const styles = useStyles(createStyles)
  const words = useWords('breadcrumb', englishBreadcrumbWords, passedWords)
  const [roomWidth, setRoomWidth] = useState(0)
  const [widths, setWidths] = useState<Readonly<Record<string, number>>>({})
  const foldedCount = countFolded()
  const shownCrumbs = crumbs.slice(foldedCount)

  function countFolded() {
    const crumbWidths: number[] = []

    for (const [position, crumb] of crumbs.entries()) {
      const width = widths[writeCrumbKey(crumb, position)]

      if (width == null || roomWidth == 0) {
        return guessFoldedCrumbs(crumbs.length)
      }

      crumbWidths.push(width)
    }

    return countFoldedCrumbs({
      crumbWidths,
      roomWidth,
      foldButtonWidth: EARLIER_PAGES_WIDTH,
    })
  }

  function rememberRoom(event: LayoutChangeEvent) {
    setRoomWidth(event.nativeEvent.layout.width)
  }

  function rememberWidth(crumbKey: string, width: number) {
    setWidths(function addWidth(knownWidths) {
      return { ...knownWidths, [crumbKey]: Math.ceil(width) }
    })
  }

  return (
    <Entrance preset={entrance} style={[styles.trail, style]}>
      <View
        accessibilityLabel={words.breadcrumb}
        aria-label={words.breadcrumb}
        onLayout={rememberRoom}
        role="navigation"
        style={styles.line}
      >
        <EarlierPages
          crumbs={crumbs}
          foldedCount={foldedCount}
          onCrumbPress={onCrumbPress}
        />

        {shownCrumbs.map(function showCrumb(crumb, position) {
          return (
            <CrumbOnLine
              crumb={crumb}
              hasArrow={position > 0}
              isAtEdge={position == 0 && foldedCount == 0}
              isThisPage={position == shownCrumbs.length - 1}
              key={crumb.id}
              onPress={onCrumbPress}
            />
          )
        })}
      </View>

      <View
        accessibilityElementsHidden
        aria-hidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        style={styles.ruler}
      >
        {crumbs.map(function measureCrumb(crumb, position) {
          const crumbKey = writeCrumbKey(crumb, position)

          return (
            <View
              key={crumbKey}
              onLayout={function rememberCrumb(event: LayoutChangeEvent) {
                rememberWidth(crumbKey, event.nativeEvent.layout.width)
              }}
              style={styles.crumb}
            >
              {position > 0 && <NextMark />}
              <CrumbWords
                isThisPage={position == crumbs.length - 1}
                label={crumb.label}
              />
            </View>
          )
        })}
      </View>
    </Entrance>
  )
}

// Another name, and the last place with its heavier letters, change the width.
function writeCrumbKey(crumb: Crumb, position: number): string {
  return `${position} ${crumb.id} ${crumb.label}`
}

interface CrumbOnLineProps {
  crumb: Crumb
  hasArrow: boolean
  // Its first letter then stands exactly where the page's words start.
  isAtEdge: boolean
  isThisPage: boolean
  onPress: (id: string) => void
}

function CrumbOnLine({
  crumb,
  hasArrow,
  isAtEdge,
  isThisPage,
  onPress,
}: CrumbOnLineProps) {
  const styles = useStyles(createStyles)

  function goToPage() {
    onPress(crumb.id)
  }

  if (isThisPage) {
    return (
      <View
        aria-current="page"
        style={[styles.crumb, styles.thisCrumb, isAtEdge && styles.atEdge]}
      >
        {hasArrow && <NextMark />}
        <CrumbWords isThisPage label={crumb.label} />
      </View>
    )
  }

  return (
    <View style={[styles.crumb, isAtEdge && styles.atEdge]}>
      {hasArrow && <NextMark />}
      <Pressable accessibilityRole="link" onPress={goToPage}>
        {function showWords({ pressed }) {
          return (
            <CrumbWords
              isPressed={pressed}
              isThisPage={false}
              label={crumb.label}
            />
          )
        }}
      </Pressable>
    </View>
  )
}

interface CrumbWordsProps {
  label: string
  isThisPage: boolean
  isPressed?: boolean
}

function CrumbWords({ label, isThisPage, isPressed = false }: CrumbWordsProps) {
  const styles = useStyles(createStyles)

  return (
    <Text
      numberOfLines={1}
      style={[
        styles.words,
        isThisPage && styles.wordsHere,
        isPressed && styles.wordsPressed,
      ]}
    >
      {label}
    </Text>
  )
}

function NextMark() {
  const design = useDesign()
  const isRightToLeft = useRightToLeft()

  if (isRightToLeft) {
    return <ChevronLeftIcon color={design.mutedForeground} width={14} />
  }

  return <ChevronRightIcon color={design.mutedForeground} width={14} />
}

const LINE_HEIGHT = 44

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    trail: {
      alignSelf: 'stretch',
      minWidth: 0,
    },
    line: {
      flexDirection: 'row',
      alignItems: 'center',
      minHeight: LINE_HEIGHT,
    },
    crumb: {
      flexDirection: 'row',
      alignItems: 'center',
      flexShrink: 0,
    },
    // A name longer than the whole line ends in dots.
    thisCrumb: {
      flexShrink: 1,
    },
    atEdge: {
      marginStart: -design.captionGap,
    },
    // Out of sight, it tells how wide every page would like to be.
    ruler: {
      position: 'absolute',
      start: 0,
      top: 0,
      height: 0,
      width: '100%',
      flexDirection: 'row',
      overflow: 'hidden',
      opacity: 0,
    },
    words: {
      flexShrink: 1,
      paddingHorizontal: design.captionGap,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: LINE_HEIGHT,
    },
    wordsHere: {
      color: design.foreground,
      fontWeight: '600',
    },
    wordsPressed: {
      color: design.foreground,
    },
  })

  return styles
}

prepareStyles(createStyles)
