import { useId } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, {
  Defs,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { mixColors } from '../design/mix-colors'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Text } from '../words-and-labels/text'
import type { SeatedStamp, StampLanding } from './passport-stamps-book'
import {
  drawPaperRosette,
  drawPaperWaves,
  PAPER_HEIGHT,
  PAPER_WIDTH,
} from './passport-stamps-drawing'
import { mixInk } from './passport-stamps-ink'
import { StampMark } from './passport-stamps-mark'
import type { PassportStamp } from './passport-stamps-rules'

interface PassportPageProps {
  title: string
  pageNumber: number
  seatedStamps: readonly SeatedStamp[]
  // A page whose stamps were all taken away is bare, but the book isn't empty.
  isBookEmpty: boolean
  landings: readonly StampLanding[]
  chosenId: string | null
  emptyWords: string
  disabled: boolean
  onStampPress: (stamp: PassportStamp) => void
  onTouchPaper: () => void
  onLandingEnd: (stampId: string) => void
}

export function PassportPage({
  title,
  pageNumber,
  seatedStamps,
  isBookEmpty,
  landings,
  chosenId,
  emptyWords,
  disabled,
  onStampPress,
  onTouchPaper,
  onLandingEnd,
}: PassportPageProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.page}>
      <PaperPrint />

      <View style={styles.heading}>
        <Text numberOfLines={1} style={styles.title}>
          {title}
        </Text>
        <Text style={styles.pageNumber}>{pageNumber}</Text>
      </View>

      {isBookEmpty && (
        <View style={styles.emptyPlace}>
          <Text style={styles.emptyWords}>{emptyWords}</Text>
        </View>
      )}

      {seatedStamps.map(function placeStamp({ stamp, seat }) {
        const ownLanding = landings.find(function isOfStamp(landing) {
          return landing.stampId == stamp.id
        })
        const isChosen = chosenId == stamp.id

        return (
          <StampMark
            disabled={disabled}
            isChosen={isChosen}
            isFaded={chosenId != null && isChosen == false}
            key={stamp.id}
            landsAfter={ownLanding?.landsAfter}
            onLandingEnd={onLandingEnd}
            onPress={onStampPress}
            onTouchPaper={onTouchPaper}
            seat={seat}
            stamp={stamp}
          />
        )
      })}
    </View>
  )
}

// The fine two-color print of a passport, the thread that holds the pages, and
// the shade where the page bends into the back of the book.
function PaperPrint() {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const drawingId = `paper-${useId().replaceAll(':', '')}`
  const blue = mixInk('blue', design)
  const red = mixInk('red', design)
  const green = mixInk('green', design)
  const paper = mixColors({
    from: design.card,
    to: design.secondary,
    share: 0.55,
  })

  return (
    <View
      aria-hidden
      style={[styles.print, isRightToLeft && styles.printFromTheRight]}
    >
      <Svg
        height="100%"
        preserveAspectRatio="none"
        viewBox={`0 0 ${PAPER_WIDTH} ${PAPER_HEIGHT}`}
        width="100%"
      >
        <Defs>
          <LinearGradient id={`${drawingId}-iris`} x1="0" x2="1" y1="0" y2="1">
            <Stop offset={0} stopColor={blue} />
            <Stop offset={0.5} stopColor={red} />
            <Stop offset={1} stopColor={green} />
          </LinearGradient>
          <RadialGradient id={`${drawingId}-glow`}>
            <Stop offset={0} stopColor={red} stopOpacity={0.1} />
            <Stop offset={1} stopColor={red} stopOpacity={0} />
          </RadialGradient>
          <LinearGradient id={`${drawingId}-bend`} x1="0" x2="1" y1="0" y2="0">
            <Stop offset={0} stopColor={SHADE} stopOpacity={0.34} />
            <Stop offset={0.25} stopColor={SHADE} stopOpacity={0.12} />
            <Stop offset={1} stopColor={SHADE} stopOpacity={0} />
          </LinearGradient>
        </Defs>

        <Rect fill={paper} height={PAPER_HEIGHT} width={PAPER_WIDTH} />
        <Rect
          fill={`url(#${drawingId}-glow)`}
          height={PAPER_HEIGHT}
          width={PAPER_WIDTH}
        />
        <Path
          d={PAPER_WAVES}
          fill="none"
          opacity={0.2}
          stroke={`url(#${drawingId}-iris)`}
          strokeWidth={4.5}
        />
        <Path
          d={PAPER_ROSETTE}
          fill="none"
          opacity={0.17}
          stroke={`url(#${drawingId}-iris)`}
          strokeWidth={4.5}
        />
        <Rect
          fill={`url(#${drawingId}-bend)`}
          height={PAPER_HEIGHT}
          width={260}
        />
        <Path
          d={`M34 60V${PAPER_HEIGHT - 60}`}
          opacity={0.5}
          stroke={design.foreground}
          strokeDasharray="70 46"
          strokeLinecap="round"
          strokeWidth={7}
        />
      </Svg>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    page: {
      width: '100%',
      height: '100%',
      borderStartStartRadius: 3,
      borderEndStartRadius: 3,
      borderStartEndRadius: 11,
      borderEndEndRadius: 11,
    },
    print: {
      ...StyleSheet.absoluteFill,
      overflow: 'hidden',
      borderTopLeftRadius: 3,
      borderBottomLeftRadius: 3,
      borderTopRightRadius: 11,
      borderBottomRightRadius: 11,
    },
    printFromTheRight: {
      transform: [{ scaleX: -1 }],
    },
    heading: {
      position: 'absolute',
      top: 9,
      start: 22,
      end: 14,
      flexDirection: 'row',
      justifyContent: 'space-between',
      gap: 12,
    },
    title: {
      flexShrink: 1,
      color: design.mutedForeground,
      fontSize: 11,
      fontWeight: '600',
      lineHeight: 14,
    },
    pageNumber: {
      color: design.mutedForeground,
      fontSize: 11,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: 14,
    },
    // The open middle of the print, which lies a little below the page's own.
    emptyPlace: {
      ...StyleSheet.absoluteFill,
      top: '5%',
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyWords: {
      maxWidth: '27%',
      color: design.mutedForeground,
      fontSize: 14,
      fontWeight: '500',
      lineHeight: 19,
      textAlign: 'center',
    },
  })

  return styles
}

const PAPER_WAVES = drawPaperWaves()
const PAPER_ROSETTE = drawPaperRosette()

// A shadow is dark in every design.
const SHADE = '#000000'

prepareStyles(createStyles)
