import { useState } from 'react'
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { TextField } from 'touchmade/text-field'

import copy from '@/copy/design-editor.json'
import { docsColors } from '@/docs/theme/docs-colors'

import { canStillBecomeBrand, readBrand } from './brand-text'
import { RowTitle } from './choices/row-title'
import { usePlayCount } from './choices/use-play-count'
import { useReplay } from './choices/use-replay'

interface BrandChoiceProps {
  brand: string | null
  // What the kit does with a color that can hardly be seen.
  adjustedLine: string
  onChoose: (brand: string | null) => void
}

interface SwatchProps {
  name: string
  color: string | null
  isChosen: boolean
  onChoose: (brand: string | null) => void
}

// Letters that are not a color yet stay in the field, and the design stays.
interface UnfinishedBrand {
  typedText: string
  brandBefore: string | null
}

export function BrandChoice({
  brand,
  adjustedLine,
  onChoose,
}: BrandChoiceProps) {
  const styles = useStyles(createStyles)
  const [unfinished, setUnfinished] = useState<UnfinishedBrand | null>(null)

  const fieldText = readFieldText(brand, unfinished)
  const isUnreadable = canStillBecomeBrand(fieldText) == false

  function handleSwatchChoose(chosenBrand: string | null) {
    setUnfinished(null)
    onChoose(chosenBrand)
  }

  function handleType(typedText: string) {
    const typedBrand = readBrand(typedText)

    if (typedBrand == null) {
      setUnfinished({ typedText, brandBefore: brand })

      return
    }

    setUnfinished(null)
    onChoose(typedBrand)
  }

  return (
    <View style={styles.row}>
      <RowTitle chosenId={brand ?? ''} icon="palette" title={copy.colorTitle} />

      <View style={styles.choice}>
        <View aria-label={copy.colorTitle} role="group" style={styles.swatches}>
          <Swatch
            color={null}
            isChosen={brand == null}
            name={copy.blackAndWhite}
            onChoose={handleSwatchChoose}
          />

          {copy.brands.map(function showBrand(preset) {
            return (
              <Swatch
                color={preset.color}
                isChosen={brand == preset.color}
                key={preset.color}
                name={preset.name}
                onChoose={handleSwatchChoose}
              />
            )
          })}
        </View>

        <TextField
          entrance="none"
          invalid={isUnreadable}
          label={copy.ownColorLabel}
          placeholder={copy.ownColorHint}
          value={fieldText}
          onChangeText={handleType}
        />

        {isUnreadable && (
          <Text accessibilityLiveRegion="polite" style={styles.problem}>
            {copy.ownColorProblem}
          </Text>
        )}

        {adjustedLine != '' && <Text style={styles.line}>{adjustedLine}</Text>}
      </View>
    </View>
  )
}

function Swatch({ name, color, isChosen, onChoose }: SwatchProps) {
  const styles = useStyles(createStyles)
  const { playCount, playOnce } = usePlayCount(false)
  const progress = useReplay(playCount, 420)
  const scale = progress.interpolate({
    inputRange: [0, 0.45, 1],
    outputRange: [1, 1.22, 1],
  })

  function handlePress() {
    onChoose(color)
  }

  return (
    <Pressable
      accessibilityLabel={name}
      accessibilityRole="button"
      aria-pressed={isChosen}
      style={[styles.swatch, isChosen && styles.chosenSwatch]}
      onHoverIn={playOnce}
      onPress={handlePress}
    >
      <Animated.View
        style={[
          styles.paint,
          { transform: [{ scale }] },
          color != null && { backgroundColor: color },
        ]}
      />
    </Pressable>
  )
}

function readFieldText(
  brand: string | null,
  unfinished: UnfinishedBrand | null,
) {
  if (unfinished != null && unfinished.brandBefore == brand) {
    return unfinished.typedText
  }

  if (brand == null) {
    return ''
  }

  return brand
}

const SWATCH_SIDE = 30
const PAINT_SIDE = 22
const SWATCH_GAP = 14

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    choice: {
      flex: 1,
      minWidth: 0,
      gap: 10,
      paddingTop: 4,
      // The field is as wide as the row of pictures below, so it needs air.
      paddingBottom: 12,
    },
    swatches: {
      maxWidth: SWATCH_SIDE * 6 + SWATCH_GAP * 5,
      flexDirection: 'row',
      flexWrap: 'wrap',
      columnGap: SWATCH_GAP,
      rowGap: 2,
    },
    swatch: {
      width: SWATCH_SIDE,
      height: SWATCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 2,
      borderColor: design.transparent,
      borderRadius: SWATCH_SIDE / 2,
    },
    chosenSwatch: {
      borderColor: design.foreground,
    },
    paint: {
      width: PAINT_SIDE,
      height: PAINT_SIDE,
      borderWidth: 1,
      borderColor: docsColors.hairline,
      borderRadius: PAINT_SIDE / 2,
      backgroundColor: design.foreground,
    },
    problem: {
      color: design.destructiveInk,
      fontSize: 12,
    },
    line: {
      color: design.mutedForeground,
      fontSize: 12,
      lineHeight: 17,
    },
  })

  return styles
}

prepareStyles(createStyles)
