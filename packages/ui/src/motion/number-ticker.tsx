import { useState } from 'react'
import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { useLocale } from '../design/locale'
import { Text } from '../words-and-labels/text'
import { DigitReel } from './digit-reel'
import {
  MovingNumber,
  type NumberEffect,
  pickPhoneDirection,
} from './moving-number'

export type NumberTickerSize = 'sm' | 'md' | 'lg'

interface NumberTickerProps {
  value: number
  format?: (value: number) => string
  numberEffect?: NumberEffect
  size?: NumberTickerSize
  style?: StyleProp<ViewStyle>
}

interface RollingNumberProps {
  value: number
  text: string
  rowHeight: number
  letterStyle: StyleProp<TextStyle>
}

interface NumberPiece {
  place: number
  character: string
  isDigit: boolean
}

export function NumberTicker({
  value,
  format,
  numberEffect = 'roll',
  size = 'md',
  style,
}: NumberTickerProps) {
  const styles = useStyles(createStyles)
  const writeInLanguage = useNumberWriter()
  const design = useDesign()
  const { fontScale } = useWindowDimensions()

  // The font grows with the phone's text size here, and not by itself, so a row
  // of the reel is always exactly as high as its digit.
  const fontSize = Math.round(pickFontSize(size, design) * fontScale)
  const rowHeight = Math.round(fontSize * LINE_HEIGHT_SHARE)
  const letterStyle = [styles.letters, { fontSize, lineHeight: rowHeight }]
  const writeNumber = format ?? writeInLanguage
  const text = writeNumber(value)

  if (numberEffect == 'roll') {
    return (
      <View style={[styles.frame, style]}>
        <RollingNumber
          letterStyle={letterStyle}
          rowHeight={rowHeight}
          text={text}
          value={value}
        />
      </View>
    )
  }

  return (
    <View style={[styles.frame, style]}>
      <MovingNumber
        accessibilityLiveRegion="polite"
        allowFontScaling={false}
        effect={numberEffect}
        numberOfLines={1}
        style={letterStyle}
      >
        {text}
      </MovingNumber>
    </View>
  )
}

function RollingNumber({
  value,
  text,
  rowHeight,
  letterStyle,
}: RollingNumberProps) {
  const styles = useStyles(createStyles)
  const [change, setChange] = useState({
    value,
    isRising: true,
    hasChanged: false,
  })

  if (Object.is(change.value, value) == false) {
    setChange({ value, isRising: value > change.value, hasChanged: true })
  }

  function showPiece(piece: NumberPiece) {
    if (piece.isDigit) {
      return (
        <DigitReel
          digit={Number(piece.character)}
          isHurried={false}
          isRising={change.isRising}
          key={piece.place}
          letterStyle={letterStyle}
          milliseconds={ROLL_MILLISECONDS}
          rowHeight={rowHeight}
          startsAtZero={change.hasChanged}
        />
      )
    }

    return (
      <Text allowFontScaling={false} key={piece.place} style={letterStyle}>
        {piece.character}
      </Text>
    )
  }

  return (
    <>
      <View
        aria-hidden
        dir="ltr"
        style={[
          styles.pieces,
          { height: rowHeight },
          pickPhoneDirection('ltr'),
        ]}
      >
        {splitIntoPieces(text).map(showPiece)}
      </View>

      <Text
        accessibilityLiveRegion="polite"
        allowFontScaling={false}
        numberOfLines={1}
        style={[letterStyle, styles.spokenText]}
      >
        {text}
      </Text>
    </>
  )
}

const ROLL_MILLISECONDS = 700
const LINE_HEIGHT_SHARE = 1.2

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      alignSelf: 'flex-start',
    },
    pieces: {
      flexDirection: 'row',
      userSelect: 'none',
    },
    letters: {
      color: design.foreground,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      includeFontPadding: false,
    },
    spokenText: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      color: design.transparent,
    },
  })

  return styles
}

function pickFontSize(size: NumberTickerSize, design: Design): number {
  switch (size) {
    case 'sm':
      return design.bodySize

    case 'md':
      return design.pageTitleSize

    case 'lg':
      return design.pageTitleSize * 1.6
  }
}

// Places count from the end, so the ones stay the ones when the number grows.
export function splitIntoPieces(text: string): NumberPiece[] {
  const characters = Array.from(text)

  return characters.map(function describePiece(character, position) {
    return {
      place: characters.length - position,
      character,
      isDigit: '0123456789'.includes(character),
    }
  })
}

// Writes a number in the language of the app: 48,250 or 48.250. The digits stay
// 0 to 9, because the reels have no others.
export function useNumberWriter(): (value: number) => string {
  const locale = useLocale()

  return function writeInLanguage(value) {
    return value.toLocaleString(locale, {
      numberingSystem: 'latn',
      maximumFractionDigits: 20,
    })
  }
}

export function writeWithCommas(value: number): string {
  if (value < 0) {
    return `-${writeWithCommas(-value)}`
  }

  const [wholePart = '', decimals] = String(value).split('.')
  const wholeDigits = Array.from(wholePart)

  const groupedDigits = wholeDigits.map(function addComma(digit, position) {
    const digitsLeft = wholeDigits.length - position

    if (position > 0 && digitsLeft % 3 == 0) {
      return `,${digit}`
    }

    return digit
  })

  const wholeText = groupedDigits.join('')

  if (decimals == null) {
    return wholeText
  }

  return `${wholeText}.${decimals}`
}

prepareStyles(createStyles)
