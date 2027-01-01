// How a number ticker works. How it looks is in number-ticker.tsx.
import { useState } from 'react'
import {
  type StyleProp,
  StyleSheet,
  type TextStyle,
  useWindowDimensions,
  View,
  type ViewStyle,
} from 'react-native'

import { useLocale } from '../../design/locale'
import { pickPhoneDirection } from '../../device/phone-direction'
import { Text } from '../../words-and-labels/text/text'
import { DigitReel } from '../digit-reel'
import { MovingNumber, type NumberEffect } from '../moving-number/moving-number'

export type NumberTickerSize = 'sm' | 'md' | 'lg'

export interface NumberTickerProps {
  value: number
  format?: (value: number) => string
  numberEffect?: NumberEffect
  size?: NumberTickerSize
  style?: StyleProp<ViewStyle>
}

interface NumberTickerRootProps extends NumberTickerProps {
  numberEffect: NumberEffect
  frameStyle: StyleProp<ViewStyle>
  letterStyle: StyleProp<TextStyle>
  // The text a screen reader reads while the reels roll. It is not seen.
  spokenStyle: StyleProp<TextStyle>
  fontSizes: Record<NumberTickerSize, number>
  // How high a row is, as a share of the font size.
  lineHeightShare: number
  rollMilliseconds: number
}

interface RollingNumberProps {
  value: number
  text: string
  rowHeight: number
  rollMilliseconds: number
  letterStyle: StyleProp<TextStyle>
  spokenStyle: StyleProp<TextStyle>
}

interface NumberPiece {
  place: number
  character: string
  isDigit: boolean
}

export function NumberTickerRoot({
  value,
  format,
  numberEffect,
  size = 'md',
  style,
  frameStyle,
  letterStyle,
  spokenStyle,
  fontSizes,
  lineHeightShare,
  rollMilliseconds,
}: NumberTickerRootProps) {
  const writeInLanguage = useNumberWriter()
  const { fontScale } = useWindowDimensions()

  // The font grows with the phone's text size here, and not by itself, so a row
  // of the reel is always exactly as high as its digit.
  const fontSize = Math.round(fontSizes[size] * fontScale)
  const rowHeight = Math.round(fontSize * lineHeightShare)
  const sizedLetterStyle = [letterStyle, { fontSize, lineHeight: rowHeight }]
  const writeNumber = format ?? writeInLanguage
  const text = writeNumber(value)

  if (numberEffect == 'roll') {
    return (
      <View style={[frameStyle, style]}>
        <RollingNumber
          letterStyle={sizedLetterStyle}
          rollMilliseconds={rollMilliseconds}
          rowHeight={rowHeight}
          spokenStyle={spokenStyle}
          text={text}
          value={value}
        />
      </View>
    )
  }

  return (
    <View style={[frameStyle, style]}>
      <MovingNumber
        accessibilityLiveRegion="polite"
        allowFontScaling={false}
        effect={numberEffect}
        numberOfLines={1}
        style={sizedLetterStyle}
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
  rollMilliseconds,
  letterStyle,
  spokenStyle,
}: RollingNumberProps) {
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
          milliseconds={rollMilliseconds}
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
        style={[letterStyle, spokenStyle]}
      >
        {text}
      </Text>
    </>
  )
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

const styles = StyleSheet.create({
  pieces: {
    flexDirection: 'row',
    userSelect: 'none',
  },
})
