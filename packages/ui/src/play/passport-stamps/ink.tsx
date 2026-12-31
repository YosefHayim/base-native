import { useId, useMemo } from 'react'
import { Platform } from 'react-native'
import Svg, {
  Circle,
  Defs,
  G,
  LinearGradient,
  Mask,
  Path,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg'
import type { Design } from '../design/design'
import { useDesign, useLanguage } from '../design/design-provider'
import { mixColors } from '../design/mix-colors'
import { readTraitShare } from '../people/avatar-traits'
import {
  drawBareSpecks,
  drawRingDots,
  drawStars,
  listThinInk,
  placeRingLetters,
  RING_FONT_SIZE,
  STAMP_FORMS,
  STAMP_SHEET,
} from './passport-stamps-drawing'
import {
  canStandInRing,
  fitWords,
  type InkColor,
  measureLetter,
  type PassportStamp,
  pickInk,
  pickShape,
} from './passport-stamps-rules'

interface StampInkProps {
  stamp: PassportStamp
}

interface PrintedWordsProps {
  words: string
  ink: string
  y: number
  width: number
  largest: number
  mostLines: 1 | 2
}

// What the rubber leaves on the paper: the frame, the words, and ink that is
// thinner here and there.
export function StampInk({ stamp }: StampInkProps) {
  const design = useDesign()
  const { locale } = useLanguage()
  // A paint address breaks on the colons that useId puts in.
  const drawingId = `stamp-${useId().replaceAll(':', '')}`
  const { id } = stamp

  const wear = useMemo(
    function drawWear() {
      return {
        specks: drawBareSpecks(id),
        thinInk: listThinInk(id),
        // The side that was pressed less.
        lightSide: Math.round(readTraitShare(id, 'side') * 360),
      }
    },
    [id],
  )

  const shape = pickShape(stamp)
  const form = STAMP_FORMS[shape]
  const ink = mixInk(pickInk(stamp), design)
  const place = stamp.place.toLocaleUpperCase(locale)
  const region = (stamp.region ?? '').toLocaleUpperCase(locale)
  const date = stamp.date.toLocaleUpperCase(locale)
  const isRegionInRing = shape == 'circle' && canStandInRing(region)
  let ringWords = ''

  if (isRegionInRing) {
    ringWords = region
  }

  return (
    <Svg
      height="100%"
      viewBox={`0 0 ${STAMP_SHEET} ${STAMP_SHEET}`}
      width="100%"
    >
      <Defs>
        <RadialGradient id={`${drawingId}-patch`}>
          <Stop offset={0} stopColor={DARK} stopOpacity={0.5} />
          <Stop offset={1} stopColor={DARK} stopOpacity={0} />
        </RadialGradient>
        <LinearGradient
          gradientTransform={`rotate(${wear.lightSide} 0.5 0.5)`}
          id={`${drawingId}-side`}
        >
          <Stop offset={0.1} stopColor={DARK} stopOpacity={0.4} />
          <Stop offset={0.6} stopColor={DARK} stopOpacity={0} />
        </LinearGradient>
        <Mask
          height={STAMP_SHEET}
          id={`${drawingId}-wear`}
          maskUnits="userSpaceOnUse"
          width={STAMP_SHEET}
          x={0}
          y={0}
        >
          <Rect fill={LIGHT} height={STAMP_SHEET} width={STAMP_SHEET} />
          <Rect
            fill={`url(#${drawingId}-side)`}
            height={STAMP_SHEET}
            width={STAMP_SHEET}
          />
          {wear.thinInk.map(function drawPatch({ x, y, radius }) {
            return (
              <Circle
                cx={x}
                cy={y}
                fill={`url(#${drawingId}-patch)`}
                key={`${x} ${y}`}
                r={radius}
              />
            )
          })}
          <Path d={wear.specks} fill={DARK} opacity={0.9} />
        </Mask>
      </Defs>

      <Path
        d={form.outside}
        fill="none"
        opacity={0.2}
        stroke={ink}
        strokeWidth={2}
        x={1.3}
        y={0.9}
      />

      <G mask={`url(#${drawingId}-wear)`}>
        <Path
          d={form.outside}
          fill={ink}
          fillOpacity={0.05}
          stroke={ink}
          strokeLinejoin="round"
          strokeWidth={2.6}
        />
        <Path
          d={form.inside}
          fill="none"
          stroke={ink}
          strokeLinejoin="round"
          strokeWidth={1}
        />
        <Path d={form.dateLines} stroke={ink} strokeWidth={0.9} />

        {shape == 'circle' && <Ring ink={ink} words={ringWords} />}
        {region == '' && <Path d={drawStars(form.region.y)} fill={ink} />}
        {isRegionInRing == false && (
          <PrintedWords
            {...form.region}
            ink={ink}
            mostLines={1}
            words={region}
          />
        )}

        <PrintedWords {...form.place} ink={ink} mostLines={2} words={place} />
        <PrintedWords {...form.date} ink={ink} mostLines={1} words={date} />
      </G>
    </Svg>
  )
}

function PrintedWords({
  words,
  ink,
  y,
  width,
  largest,
  mostLines,
}: PrintedWordsProps) {
  const stampFont = useStampFont()

  const { lines, fontSize } = fitWords(words, {
    width,
    largest,
    smallest: largest * 0.42,
    mostLines,
  })
  const firstMiddle = y - ((lines.length - 1) * fontSize) / 2

  return lines.map(function printLine(line, index) {
    return (
      <SvgText
        fill={ink}
        fontSize={fontSize}
        {...stampFont}
        fontWeight="800"
        key={line}
        textAnchor="middle"
        x={60}
        y={firstMiddle + index * fontSize + fontSize * CAPITALS_BELOW_MIDDLE}
      >
        {line}
      </SvgText>
    )
  })
}

function Ring({ words, ink }: { words: string; ink: string }) {
  const stampFont = useStampFont()
  const ringLetters = placeRingLetters(words, measureLetter)

  return (
    <>
      <Path d={drawRingDots(ringLetters)} fill={ink} />
      {ringLetters.map(function printLetter({ letter, turn }) {
        return (
          <SvgText
            fill={ink}
            {...stampFont}
            fontSize={RING_FONT_SIZE}
            fontWeight="800"
            key={turn}
            textAnchor="middle"
            transform={`rotate(${turn} 60 60)`}
            x={60}
            y={16.4}
          >
            {letter}
          </SvgText>
        )
      })}
    </>
  )
}

// The font of the design. Without one a phone picks its own, and only the web
// has to be told.
function useStampFont(): { fontFamily?: string } {
  const { font } = useDesign()

  if (typeof font == 'string') {
    return { fontFamily: font }
  }

  if (font != null) {
    return { fontFamily: font.bold }
  }

  if (Platform.OS == 'web') {
    return { fontFamily: 'system-ui, sans-serif' }
  }

  return {}
}

// Stamp ink is dark on light paper, and glows a little on dark paper.
export function mixInk(inkColor: InkColor, design: Design): string {
  if (inkColor == 'brand') {
    return design.primaryInk
  }

  return mixColors({ from: INKS[inkColor], to: design.foreground, share: 0.28 })
}

const INKS: Record<Exclude<InkColor, 'brand'>, string> = {
  blue: '#2f57d0',
  red: '#d4272f',
  green: '#14845a',
  violet: '#8038c4',
}

// From the middle of a capital to the line it stands on.
const CAPITALS_BELOW_MIDDLE = 0.36

// In a mask light stays and dark goes away, in every design.
const LIGHT = '#ffffff'
const DARK = '#000000'
