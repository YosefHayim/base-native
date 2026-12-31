import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/touchmade'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { ChevronLeftIcon } from '../../icons/single/chevron-left-glyph'
import { ChevronRightIcon } from '../../icons/single/chevron-right-glyph'
import { Text } from '../../words-and-labels/text/text'
import {
  type BreadcrumbProps,
  BreadcrumbTrail,
  CrumbHere,
  CrumbLink,
  type CrumbPlace,
} from './parts'

export function Breadcrumb({ style, ...settings }: BreadcrumbProps) {
  const styles = useStyles(createStyles)

  return (
    <BreadcrumbTrail
      {...settings}
      style={[styles.trail, style]}
      lineStyle={styles.line}
      rulerStyle={styles.ruler}
      crumbStyle={styles.crumb}
      renderCrumb={function showCrumb(place, onPress) {
        return <CrumbOnLine key={place.crumb.id} {...place} onPress={onPress} />
      }}
      renderMeasured={function showMeasuredCrumb({
        crumb,
        hasArrow,
        isThisPage,
      }) {
        return (
          <>
            {hasArrow && <NextMark />}
            <CrumbWords isThisPage={isThisPage} label={crumb.label} />
          </>
        )
      }}
    />
  )
}

interface CrumbOnLineProps extends CrumbPlace {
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

  if (isThisPage) {
    return (
      <CrumbHere
        style={[styles.crumb, styles.thisCrumb, isAtEdge && styles.atEdge]}
      >
        {hasArrow && <NextMark />}
        <CrumbWords isThisPage label={crumb.label} />
      </CrumbHere>
    )
  }

  return (
    <View style={[styles.crumb, isAtEdge && styles.atEdge]}>
      {hasArrow && <NextMark />}
      <CrumbLink
        onPress={function goToPage() {
          onPress(crumb.id)
        }}
      >
        {function showWords({ pressed }) {
          return (
            <CrumbWords
              isPressed={pressed}
              isThisPage={false}
              label={crumb.label}
            />
          )
        }}
      </CrumbLink>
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

// The arrow between two pages points the way the words are read.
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
